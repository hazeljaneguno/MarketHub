import addresses from './routes/addresses.js';
import uploads from './services/uploads.js';
import 'dotenv/config';

import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import rateLimit from 'express-rate-limit';

import api from './routes/api.js';
import control, {publishSeasonal} from './routes/control.js';
import messenger from './messenger/routes.js';
import { attachMessenger } from './messenger/socket.js';
import { User } from './models/index.js';


/* ========================================
   1. ENVIRONMENT CONFIGURATION
======================================== */

const PORT = Number(process.env.PORT || 5000);

const MONGODB_URI = process.env.MONGODB_URI?.trim();

const JWT_SECRET = process.env.JWT_SECRET;

const CLIENT_URL =
    process.env.CLIENT_URL || 'http://localhost:5173';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;


/* ========================================
   2. VALIDATE ENVIRONMENT
======================================== */

if (!MONGODB_URI) {
    console.error(
        'ERROR: MONGODB_URI is missing in server/.env'
    );

    process.exit(1);
}

if (
    !MONGODB_URI.startsWith('mongodb://') &&
    !MONGODB_URI.startsWith('mongodb+srv://')
) {
    console.error(
        'ERROR: Invalid MongoDB connection string'
    );

    process.exit(1);
}

if (!JWT_SECRET || JWT_SECRET.length < 24) {
    console.error(
        'ERROR: JWT_SECRET must contain at least 24 characters'
    );

    process.exit(1);
}


/* ========================================
   3. INITIALIZE EXPRESS
======================================== */

const app = express();

const server = createServer(app);

const allowedOrigins = CLIENT_URL
    .split(',')
    .map(origin => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);


/* ========================================
   4. MIDDLEWARE
======================================== */

app.use(
    cors({
        origin: allowedOrigins
    })
);

app.use((req,res,next)=>req.path.startsWith('/api/messenger')?next():express.json({limit:'100kb'})(req,res,next));


/* ========================================
   5. RATE LIMITING
======================================== */

const authLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,

    message: {
        error: 'Too many attempts. Please try again later.'
    }
});

app.use('/api/login', authLimiter);

app.use('/api/register', authLimiter);
app.use('/api/auth/google', authLimiter);


/* ========================================
   6. SOCKET.IO
======================================== */

const io = new Server(server, {
    cors: {
        origin: allowedOrigins,
        methods: ['GET', 'POST']
    }
});

app.set('io', io);


/* ========================================
   7. SOCKET AUTHENTICATION
======================================== */

io.use(async (socket, next) => {

    try {

        const token = socket.handshake.auth?.token;

        if (!token) {
            return next(new Error('Unauthorized'));
        }

        const decoded = jwt.verify(
            token,
            JWT_SECRET
        );

        if (!decoded.sub) {
            return next(new Error('Unauthorized'));
        }

        const account=await User.findById(decoded.sub);
        if(!account?.approved||(decoded.ver||0)!==(account.tokenVersion||0))return next(new Error("Unauthorized"));
        socket.user = String(decoded.sub);

        next();

    } catch {

        next(new Error('Unauthorized'));

    }

});


/* ========================================
   8. SOCKET CONNECTION
======================================== */

attachMessenger(io);


/* ========================================
   9. HEALTH CHECK
======================================== */

app.get('/health', (req, res) => {

    const connected =
        mongoose.connection.readyState === 1;

    res.status(connected ? 200 : 503).json({

        ok: connected,

        application: 'MarketHub',

        database: connected
            ? 'connected'
            : 'disconnected'

    });

});


/* ========================================
   10. API ROUTES
======================================== */

app.use('/api/messenger', express.json({limit:'2mb'}), messenger);
app.use('/api/uploads', uploads);
app.use('/api', control);
app.use('/api', addresses);
app.use('/api', api);


/* ========================================
   11. NOT FOUND
======================================== */

app.use((req, res) => {

    res.status(404).json({

        error: 'Route not found'

    });

});


/* ========================================
   12. GLOBAL ERROR HANDLER
======================================== */

app.use((error, req, res, next) => {

    if (res.headersSent) {
        return next(error);
    }

    console.error(
        'Request error:',
        error.message
    );

    const status =
        error.status ||
        (error.code === 11000 ? 409 : 500);

    res.status(status).json({

        error: error.code === 11000
            ? 'Record already exists'
            : status < 500
                ? error.message
                : 'Request failed'

    });

});


/* ========================================
   13. CONNECT MONGODB
======================================== */

async function connectDatabase() {

    console.log('Connecting to MongoDB...');

    await mongoose.connect(MONGODB_URI, {

        serverSelectionTimeoutMS: 15000

    });

    console.log('MongoDB connected successfully');

    console.log(
        'Database:',
        mongoose.connection.name
    );

}


/* ========================================
   14. INITIALIZE ADMIN ACCOUNT
======================================== */

async function initializeAdmin() {

    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {

        console.warn(
            'Admin credentials are not configured'
        );

        return;

    }

    const email = ADMIN_EMAIL
        .trim()
        .toLowerCase();

    const existingAdmin = await User.findOne({
        email
    });

    if (existingAdmin) {

        if (existingAdmin.role !== 'admin') {

            console.warn(
                'ADMIN_EMAIL belongs to a non-admin account'
            );

            return;

        }

        const passwordMatches = await bcrypt.compare(
            ADMIN_PASSWORD,
            existingAdmin.password
        );

        if (!passwordMatches) {

            console.warn(
                'Admin exists, but ADMIN_PASSWORD does not match'
            );

            return;

        }

        console.log(
            'Admin account ready - password verified'
        );

        return;

    }

    const hashedPassword = await bcrypt.hash(
        ADMIN_PASSWORD,
        12
    );

    await User.create({

        name: 'Administrator',

        email,

        password: hashedPassword,

        role: 'admin',

        approved: true

    });

    console.log(
        'Administrator account created successfully'
    );

}


/* ========================================
   15. START SERVER
======================================== */

async function startServer() {

    try {

        await connectDatabase();

        await initializeAdmin();
        let seasonalBusy=false;
        const seasonalTick=async()=>{if(seasonalBusy)return;seasonalBusy=true;try{await publishSeasonal(io)}catch(e){console.error("Seasonal greeting:",e.message)}finally{seasonalBusy=false}};
        void seasonalTick();
        setInterval(seasonalTick,15000).unref();

        server.listen(PORT, () => {

            console.log('');
            console.log('================================');
            console.log('       MARKETHUB BACKEND');
            console.log('================================');
            console.log(`Port: ${PORT}`);
            console.log(`API: http://localhost:${PORT}`);
            console.log('Allowed origins:', allowedOrigins);
            console.log('Status: Running');
            console.log('================================');

        });

    } catch (error) {

        console.error(
            'Backend startup failed:',
            error.message
        );

        process.exit(1);

    }

}

server.on('error', error => {

    console.error(
        'Server error:',
        error.message
    );

    process.exit(1);

});

startServer();