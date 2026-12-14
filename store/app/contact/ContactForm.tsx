'use client';

import { useState } from 'react';

export default function ContactForm() {
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className="contact-card">
        <h3>✅ درخواست شما ثبت شد</h3>
        <p>
          کارشناسان استخریار در سریع‌ترین زمان ممکن با شما تماس
          می‌گیرند. متشکریم!
        </p>
      </div>
    );
  }

  return (
    <form
      className="contact-card contact-form"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
    >
      <h3>فرم درخواست مشاوره و خرید</h3>
      <div>
        <label htmlFor="name">نام و نام خانوادگی</label>
        <input id="name" required placeholder="مثلاً علی رضایی" />
      </div>
      <div>
        <label htmlFor="phone">شماره تماس</label>
        <input
          id="phone"
          required
          type="tel"
          inputMode="tel"
          placeholder="۰۹۱۲۰۰۰۰۰۰۰"
        />
      </div>
      <div>
        <label htmlFor="message">توضیحات (نوع محصول یا پروژه)</label>
        <textarea
          id="message"
          rows={4}
          placeholder="مثلاً برای استخر ۸ در ۴ متر، فیلتر و پمپ مناسب نیاز دارم."
        />
      </div>
      <button type="submit" className="btn btn-teal">
        ارسال درخواست
      </button>
    </form>
  );
}
