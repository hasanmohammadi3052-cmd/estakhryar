import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container page-head" style={{ paddingBlock: '80px' }}>
      <h1>۴۰۴ — صفحه پیدا نشد</h1>
      <p>صفحه‌ای که دنبال آن بودید وجود ندارد یا جابه‌جا شده است.</p>
      <p>
        <Link href="/" className="btn btn-teal">
          بازگشت به خانه
        </Link>
      </p>
    </div>
  );
}
