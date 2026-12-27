import React, { useState } from 'react';
import { Package, Eye } from 'lucide-react';
export default function Categories({ products, onTab }) {
    const categories = [
        ...new Set(products.map(p => p.category).filter(Boolean))
    ].map(name => ({
        name,
        items: products.filter(p => p.category === name)
    }));
    return (<section className="admin-categories">

            <div className="admin-heading">

                <div>
                    <h1>Product categories</h1>
                    <p>Browse categories used by marketplace sellers.</p>
                </div>

                <span className="category-total">
                    {categories.length} categories
                </span>

            </div>

            <div className="admin-card">

                {categories.map(category => (<div className="admin-category-row" key={category.name}>

                        <div className="admin-category-icon">
                            <Package size={22}/>
                        </div>

                        <div className="admin-category-info">

                            <strong>{category.name}</strong>

                            <small>
                                {category.items.length} {category.items.length === 1
                ? 'product'
                : 'products'}
                            </small>

                        </div>

                        <button type="button" className="admin-category-action" title="View products" aria-label={`View products in ${category.name}`} onClick={() => onTab('Products')}>
                            <Eye size={18}/>
                        </button>

                    </div>))}

                {!categories.length && (<div className="admin-category-empty">

                        <Package size={36}/>

                        <strong>No categories yet</strong>

                        <p>
                            Categories will appear when sellers
                            add products.
                        </p>

                    </div>)}

            </div>

        </section>);
}
