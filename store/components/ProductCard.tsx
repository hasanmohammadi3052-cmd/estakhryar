import Link from 'next/link';
import { formatPrice, type Product } from '@/lib/products';

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/products/${product.slug}`} className="product-card">
      <div className="product-visual">
        {product.badge && (
          <span className="product-badge">{product.badge}</span>
        )}
        {product.icon}
      </div>
      <div className="product-body">
        <span className="product-cat">{product.shortDesc}</span>
        <h3 className="product-name">{product.name}</h3>
        <span className="product-price">
          {product.price ? formatPrice(product.price) : 'تماس بگیرید'}
        </span>
      </div>
    </Link>
  );
}
