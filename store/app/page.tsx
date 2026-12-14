import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import { categories, products } from '@/lib/products';

const stats = [
  { num: '+۵۰۰', label: 'پروژه استخر اجرا‌شده' },
  { num: '+۱۵', label: 'سال تجربه تخصصی' },
  { num: '+۲۰۰', label: 'کالای اورجینال' },
  { num: '۲۴/۷', label: 'پشتیبانی فنی' },
];

export default function HomePage() {
  const featured = products.filter((p) => p.badge).slice(0, 4);

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <span className="hero-badge">
            🏗️ تخصص ما: ساخت و نگهداری استخر
          </span>
          <h1>
            هر آنچه برای ساخت و نگهداری استخر نیاز دارید،
            <br />
            در یک مجموعه تخصصی
          </h1>
          <p>
            از پمپ و فیلتر و روشنایی تا مواد شیمیایی تصفیه آب؛ کالای
            اورجینال با گارانتی معتبر، مشاوره فنی رایگان و ارسال به
            سراسر کشور.
          </p>
          <div className="hero-actions">
            <Link href="/products" className="btn btn-primary">
              مشاهده محصولات
            </Link>
            <Link href="/services" className="btn btn-outline">
              خدمات ساخت استخر
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="stats">
            {stats.map((s) => (
              <div key={s.label} className="stat">
                <div className="stat-num">{s.num}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>دسته‌بندی محصولات</h2>
            <p>
              دو دنیای تخصصی استخریار: تجهیزات فنی ساخت استخر و محصولات
              نگهداری آب
            </p>
          </div>
          <div className="cat-grid">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/products?cat=${cat.id}`}
                className="cat-card"
              >
                <span className="cat-icon">{cat.icon}</span>
                <h3>{cat.name}</h3>
                <span className="cat-tagline">{cat.tagline}</span>
                <p>{cat.description}</p>
                <span className="cat-link">
                  مشاهده محصولات ←
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>محصولات منتخب</h2>
            <p>پرفروش‌ترین و جدیدترین کالاهای استخریار</p>
          </div>
          <div className="product-grid">
            {featured.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 32 }}>
            <Link href="/products" className="btn btn-teal">
              مشاهده همه محصولات
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta">
            <h2>پروژه استخر دارید؟ مشاوره رایگان بگیرید</h2>
            <p>
              کارشناسان ما برای انتخاب تجهیزات مناسب استخر شما کنارشان
              هستند؛ از متراژ و نوع استخر تا بودجه و زمان‌بندی.
            </p>
            <Link href="/contact" className="btn btn-primary">
              درخواست مشاوره
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
