import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'استخریار | فروشگاه تجهیزات استخر و نگهداری آب',
    template: '%s | استخریار',
  },
  description:
    'فروش تخصصی تجهیزات ساخت استخر و محصولات نگهداری آب استخر؛ پمپ، فیلتر، روشنایی، مواد شیمیایی تصفیه و مشاوره تخصصی ساخت استخر.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css"
        />
      </head>
      <body>
        <header className="site-header">
          <div className="container header-inner">
            <Link href="/" className="brand">
              <span className="brand-logo">🏊</span>
              <span className="brand-text">
                <span className="brand-name">استخریار</span>
                <span className="brand-sub">
                  تجهیزات و نگهداری استخر
                </span>
              </span>
            </Link>
            <nav className="main-nav">
              <Link href="/">خانه</Link>
              <Link href="/products">محصولات</Link>
              <Link href="/services">خدمات ساخت</Link>
              <Link href="/contact">تماس با ما</Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          <div className="container footer-grid">
            <div>
              <div className="brand">
                <span className="brand-logo">🏊</span>
                <span className="brand-text">
                  <span className="brand-name">استخریار</span>
                </span>
              </div>
              <p className="footer-desc">
                فروشگاه تخصصی تجهیزات ساخت استخر و محصولات نگهداری آب؛
                همراه شما از طراحی و ساخت تا نگهداری همیشگی استخر.
              </p>
            </div>
            <div>
              <h4>دسترسی سریع</h4>
              <ul>
                <li>
                  <Link href="/products?cat=construction">
                    تجهیزات ساخت استخر
                  </Link>
                </li>
                <li>
                  <Link href="/products?cat=maintenance">
                    محصولات نگهداری آب
                  </Link>
                </li>
                <li>
                  <Link href="/services">خدمات ساخت و نگهداری</Link>
                </li>
                <li>
                  <Link href="/contact">تماس با ما</Link>
                </li>
              </ul>
            </div>
            <div>
              <h4>تماس</h4>
              <ul>
                <li>☎️ ۰۲۱-۹۱۰۰۰۰۰۰</li>
                <li>📱 ۰۹۱۲-۰۰۰-۰۰۰۰</li>
                <li>📍 تهران، خیابان اصلی، پلاک ۱۲</li>
                <li>🕘 شنبه تا پنجشنبه، ۹ تا ۱۸</li>
              </ul>
            </div>
          </div>
          <div className="container footer-bottom">
            © تمامی حقوق برای استخریار محفوظ است.
          </div>
        </footer>
      </body>
    </html>
  );
}
