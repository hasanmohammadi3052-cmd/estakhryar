import type { Metadata } from 'next';
import ProductExplorer from '@/components/ProductExplorer';

export const metadata: Metadata = {
  title: 'محصولات',
  description:
    'کاتالوگ کامل تجهیزات ساخت استخر و محصولات نگهداری آب استخر در استخریار',
};

export default function ProductsPage() {
  return (
    <>
      <div className="container page-head">
        <h1>محصولات استخریار</h1>
        <p>
          کالای اورجینال با گارانتی معتبر؛ انتخاب دسته‌بندی برای مشاهده
          محصولات هر گروه
        </p>
      </div>
      <section className="section">
        <div className="container">
          <ProductExplorer />
        </div>
      </section>
    </>
  );
}
