import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ProductCard from '@/components/ProductCard';
import {
  categoryName,
  formatPrice,
  getProduct,
  products,
} from '@/lib/products';

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const product = getProduct(params.slug);
  if (!product) return { title: 'محصول یافت نشد' };
  return {
    title: product.name,
    description: product.shortDesc,
  };
}

export default function ProductPage({
  params,
}: {
  params: { slug: string };
}) {
  const product = getProduct(params.slug);
  if (!product) notFound();

  const related = products
    .filter((p) => p.category === product.category && p.slug !== product.slug)
    .slice(0, 4);

  return (
    <>
      <div className="container breadcrumb">
        <Link href="/">خانه</Link> /{' '}
        <Link href="/products">محصولات</Link> /{' '}
        <Link href={`/products?cat=${product.category}`}>
          {categoryName(product.category)}
        </Link>{' '}
        / {product.name}
      </div>

      <section className="section">
        <div className="container">
          <div className="detail">
            <div className="detail-visual">{product.icon}</div>
            <div>
              <span className="product-cat">
                {categoryName(product.category)}
              </span>
              <h1>{product.name}</h1>
              <p className="detail-desc">{product.description}</p>
              <div className="detail-price">
                {product.price ? formatPrice(product.price) : 'تماس بگیرید'}
              </div>
              <Link href="/contact" className="btn btn-teal">
                استعلام موجودی و خرید
              </Link>
              <ul className="feature-list">
                {product.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </div>
          </div>

          <table className="spec-table">
            <caption>مشخصات فنی</caption>
            <tbody>
              {product.specs.map((spec) => (
                <tr key={spec.label}>
                  <th>{spec.label}</th>
                  <td>{spec.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-head">
              <h2>محصولات مرتبط</h2>
            </div>
            <div className="product-grid">
              {related.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
