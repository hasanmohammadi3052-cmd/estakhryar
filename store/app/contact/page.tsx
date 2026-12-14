import type { Metadata } from 'next';
import ContactForm from './ContactForm';

export const metadata: Metadata = {
  title: 'تماس با ما',
  description:
    'راه‌های ارتباط با استخریار؛ مشاوره خرید تجهیزات استخر و درخواست خدمات ساخت',
};

export default function ContactPage() {
  return (
    <>
      <div className="container page-head">
        <h1>تماس با ما</h1>
        <p>برای مشاوره خرید، استعلام قیمت و خدمات ساخت در دسترس هستیم</p>
      </div>

      <section className="section">
        <div className="container contact-grid">
          <div className="contact-card">
            <h3>اطلاعات تماس</h3>
            <ul className="contact-list">
              <li>☎️ <span>تلفن فروشگاه: ۰۲۱-۹۱۰۰۰۰۰۰</span></li>
              <li>📱 <span>موبایل و واتس‌اپ: ۰۹۱۲-۰۰۰-۰۰۰۰</span></li>
              <li>📍 <span>تهران، خیابان اصلی، پلاک ۱۲</span></li>
              <li>🕘 <span>شنبه تا پنجشنبه، ۹ صبح تا ۶ عصر</span></li>
              <li>✉️ <span>info@estakhryar.example</span></li>
            </ul>
            <p style={{ color: 'var(--muted)', fontSize: 14 }}>
              پاسخگویی در واتس‌اپ و تلگرام به‌صورت تمام‌وقت انجام
              می‌شود؛ برای استعلام سریع قیمت، پیام دهید.
            </p>
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  );
}
