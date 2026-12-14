'use client';

import { useEffect, useMemo, useState } from 'react';
import ProductCard from './ProductCard';
import { categories, products } from '@/lib/products';

type Filter = 'all' | 'construction' | 'maintenance';

const validFilters: Filter[] = ['all', 'construction', 'maintenance'];

export default function ProductExplorer({
  initialFilter = 'all',
}: {
  initialFilter?: Filter;
}) {
  const [filter, setFilter] = useState<Filter>(initialFilter);

  useEffect(() => {
    const cat = new URLSearchParams(window.location.search).get('cat');
    if (cat && validFilters.includes(cat as Filter)) {
      setFilter(cat as Filter);
    }
  }, []);

  const filtered = useMemo(
    () =>
      filter === 'all'
        ? products
        : products.filter((p) => p.category === filter),
    [filter],
  );

  const chips: { id: Filter; label: string }[] = [
    { id: 'all', label: 'همه محصولات' },
    ...categories.map((c) => ({
      id: c.id as Filter,
      label: c.name,
    })),
  ];

  return (
    <>
      <div className="filter-bar">
        {chips.map((chip) => (
          <button
            key={chip.id}
            className={`chip ${filter === chip.id ? 'active' : ''}`}
            onClick={() => setFilter(chip.id)}
          >
            {chip.label}
          </button>
        ))}
      </div>
      <div className="product-grid">
        {filtered.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
    </>
  );
}
