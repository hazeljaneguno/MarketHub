import React, {
    useEffect,
    useRef,
    useState
} from 'react';

import {
    Camera,
    ImagePlus,
    LoaderCircle,
    AlertCircle
} from 'lucide-react';

import { uploadImage } from '../services/api';

import './image-upload.css';


/* ========================================
   1. IMAGE CONFIGURATION
======================================== */

const MAX_SIZE = 10 * 1000 * 1000;

const UPLOAD_LIMIT = 1000000;

const ALLOWED_TYPES = [
    'image/jpeg',
    'image/png',
    'image/webp'
];


/* ========================================
   2. AUTOMATIC IMAGE COMPRESSION
======================================== */

async function compressImage(file, kind) {

    const bitmap = await createImageBitmap(file);

    try {

        const maxDimension =
            kind === 'avatar' ? 512 : 1600;

        const scale = Math.min(
            1,
            maxDimension / Math.max(
                bitmap.width,
                bitmap.height
            )
        );

        const canvas = document.createElement('canvas');

        canvas.width = Math.max(
            1,
            Math.round(bitmap.width * scale)
        );

        canvas.height = Math.max(
            1,
            Math.round(bitmap.height * scale)
        );

        const context = canvas.getContext('2d');

        if (!context) {
            throw new Error('Unable to process image.');
        }

        context.drawImage(
            bitmap,
            0,
            0,
            canvas.width,
            canvas.height
        );


        /* COMPRESS UNTIL BELOW SERVER LIMIT */

        let quality = 0.9;

        while (quality >= 0.3) {

            const blob = await new Promise(
                (resolve, reject) => {

                    canvas.toBlob(
                        result => result
                            ? resolve(result)
                            : reject(
                                new Error(
                                    'Image compression failed.'
                                )
                            ),
                        'image/webp',
                        quality
                    );

                }
            );

            if (blob.size <= UPLOAD_LIMIT) {

                const extension =
                    blob.type === 'image/webp'
                        ? 'webp'
                        : 'png';

                return new File(
                    [blob],
                    `optimized.${extension}`,
                    {
                        type: blob.type
                    }
                );

            }

            quality -= 0.1;

        }

        throw new Error(
            'Unable to compress this image. Please choose a smaller photo.'
        );

    } finally {

        bitmap.close();

    }

}


/* ========================================
   3. IMAGE UPLOAD COMPONENT
======================================== */

export default function ImageUpload({

    initial = '',
    kind = 'product',
    onUploaded

}) {

    const [url, setUrl] = useState(initial);

    const [busy, setBusy] = useState(false);

    const [error, setError] = useState('');

    const inputRef = useRef(null);

    const uploadingRef = useRef(false);

    const isAvatar = kind === 'avatar';


    /* ========================================
       4. SYNCHRONIZE EXISTING IMAGE
    ======================================== */

    useEffect(() => {

        setUrl(initial);

    }, [initial]);


    /* ========================================
       5. OPEN FILE PICKER
    ======================================== */

    function chooseImage() {

        if (uploadingRef.current) return;

        inputRef.current?.click();

    }


    /* ========================================
       6. HANDLE IMAGE UPLOAD
    ======================================== */

    async function handleUpload(event) {

        const input = event.currentTarget;

        const file = input.files?.[0];

        if (!file || uploadingRef.current) return;

        setError('');


        /* VALIDATE FILE TYPE */

        if (!ALLOWED_TYPES.includes(file.type)) {

            setError(
                'Please choose a JPG, PNG or WebP image.'
            );

            input.value = '';

            return;

        }


        /* VALIDATE FILE SIZE */

        if (file.size > MAX_SIZE) {

            setError(
                'Maximum image size is 10 MB.'
            );

            input.value = '';

            return;

        }


        uploadingRef.current = true;

        setBusy(true);


        /* PREVENT FORM SUBMISSION DURING UPLOAD */

        const form = input.closest('form');

        const buttons = [

            ...(form?.querySelectorAll(
                'button:not([type]), button[type="submit"]'
            ) || [])

        ].filter(button => !button.disabled);

        buttons.forEach(button => {
            button.disabled = true;
        });


        try {

            /* OPTIMIZE IMAGE */

            const optimized = await compressImage(
                file,
                kind
            );


            /* UPLOAD TO CLOUDINARY THROUGH API */

            const value = await uploadImage(
                optimized,
                kind
            );


            /* UPDATE IMAGE */

            setUrl(value);

            await onUploaded?.(value);

        } catch (err) {

            setError(
                err.message || 'Unable to upload image.'
            );

        } finally {

            uploadingRef.current = false;

            setBusy(false);

            input.value = '';

            buttons.forEach(button => {
                button.disabled = false;
            });

        }

    }


    /* ========================================
       7. IMAGE UPLOAD INTERFACE
    ======================================== */

    return (

        <div
            className={`mh-upload ${
                isAvatar
                    ? 'mh-upload-avatar'
                    : 'mh-upload-product'
            }`}
            aria-busy={busy}
        >

            {/* FORM IMAGE VALUE */}

            <input
                type="hidden"
                name="image"
                value={url}
            />


            {/* IMAGE PREVIEW */}

            <div className="mh-upload-preview">

                {url ? (

                    <img
                        src={url}
                        alt={
                            isAvatar
                                ? 'Profile picture'
                                : 'Image preview'
                        }
                    />

                ) : (

                    <div className="mh-upload-placeholder">

                        {isAvatar
                            ? <Camera size={30} />
                            : <ImagePlus size={36} />
                        }

                    </div>

                )}


                {/* PROFILE CAMERA BUTTON */}

                {isAvatar && (

                    <button
                        type="button"
                        className="mh-upload-camera"
                        onClick={chooseImage}
                        disabled={busy}
                        title="Change profile picture"
                        aria-label="Change profile picture"
                    >

                        <Camera size={15} />

                    </button>

                )}

            </div>


            {/* HIDDEN FILE INPUT */}

            <input
                ref={inputRef}
                className="mh-upload-input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={busy}
                onChange={handleUpload}
                aria-label="Choose image"
            />


            {/* CUSTOM UPLOAD BUTTON */}

            <button
                type="button"
                className="mh-upload-button"
                onClick={chooseImage}
                disabled={busy}
            >

                {busy ? (

                    <LoaderCircle
                        size={18}
                        className="mh-upload-spinner"
                    />

                ) : isAvatar ? (

                    <Camera size={18} />

                ) : (

                    <ImagePlus size={18} />

                )}

                <span>

                    {busy
                        ? 'Optimizing and uploading...'
                        : isAvatar
                            ? 'Change photo'
                            : url
                                ? 'Replace image'
                                : 'Choose image'
                    }

                </span>

            </button>


            {/* FILE INFORMATION */}

            <small className="mh-upload-hint">

                JPG, PNG, WebP · Maximum 10 MB

            </small>

            <small className="mh-upload-hint">

                Images are automatically optimized.

            </small>


            {/* UPLOAD ERROR */}

            {error && (

                <div
                    className="mh-upload-error"
                    role="alert"
                >

                    <AlertCircle size={17} />

                    <span>{error}</span>

                </div>

            )}

        </div>

    );

}