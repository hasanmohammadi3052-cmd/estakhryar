import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'خدمات ساخت استخر',
  description:
    'خدمات تخصصی طراحی، ساخت، بازسازی و نگهداری استخر در استخریار',
};

const services = [
  {
    icon: '📐',
    title: 'طراحی و مهندسی استخر',
    desc: 'طراحی سه‌بعدی استخر متناسب با فضای شما؛ انتخاب نوع استخر (بتنی، پیش‌ساخته، اسپا)، سیستم تصفیه و تجهیزات متناسب با کاربری.',
  },
  {
    icon: '🏗️',
    title: 'اجرای کامل ساخت استخر',
    desc: 'از خاک‌برداری و پی‌ریزی تا آب‌بندی، لوله‌کشی، نصب تجهیزات و آب‌اندازی نهایی؛ اجرای استاندارد با تیم فنی مجرب.',
  },
  {
    icon: '🔄',
    title: 'بازسازی و به‌روزرسانی',
    desc: 'بازسازی استخرهای فرسوده، تعویض سیستم تصفیه، نورپردازی جدید و ارتقای تجهیزات به فناوری‌های روز و کم‌مصرف.',
  },
  {
    icon: '🧰',
    title: 'نگهداری دوره‌ای',
    desc: 'قرارداد نگهداری ماهانه شامل کنترل کیفیت آب، شست‌وشوی فیلترها، تنظیم شیمی آب و سرویس تجهیزات؛ آبی همیشه زلال و سالم.',
  },
];

const steps = [
  {
    title: 'مشاوره و بازدید اولیه',
    desc: 'کارشناسان ما فضای شما را بازدید و نیازسنجی می‌کنند؛ رایگان و بدون تعهد.',
  },
  {
    title: 'طراحی و پیش‌فاکتور',
    desc: 'طرح سه‌بعدی استخر به‌همراه لیست کامل تجهیزات و برآورد شفاف هزینه.',
  },
  {
    title: 'اجرا و نصب تجهیزات',
    desc: 'اجرای مرحله‌به‌مرحله با تیم فنی و کالای اورجینال، طبق زمان‌بندی توافق‌شده.',
  },
  {
    title: 'تحویل و آموزش نگهداری',
    desc: 'آب‌اندازی، بالانس اولیه آب و آموزش کامل نگهداری به شما یا عقد قرارداد نگهداری.',
  },
];

export default function ServicesPage() {
  return (
    <>
      <div className="container page-head">
        <h1>خدمات ساخت و نگهداری استخر</h1>
        <p>از ایده تا آب‌اندازی؛ و از آب‌اندازی تا همیشه</p>
      </div>

      <section className="section">
        <div className="container">
          <div className="svc-grid">
            {services.map((svc) => (
              <div key={svc.title} className="svc-card">
                <span className="cat-icon">{svc.icon}</span>
                <h3>{svc.title}</h3>
                <p>{svc.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>مسیر همکاری</h2>
            <p>چهار قدم ساده تا استخر رویایی شما</p>
          </div>
          <div className="steps">
            {steps.map((step) => (
              <div key={step.title} className="step">
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta">
            <h2>آماده شروع هستید؟</h2>
            <p>همین امروز مشاوره رایگان دریافت کنید.</p>
            <Link href="/contact" className="btn btn-primary">
              تماس با کارشناسان
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
