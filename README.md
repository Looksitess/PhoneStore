# PhoneStore — магазин телефонов

Основа интерфейса импортирована из Atelier (автор: Tahir Mehmood):
https://github.com/TahirPK007/ecommerce-store

В исходном README автор обозначает проект как MIT. Файл LICENSE добавлен с сохранением авторства.

## ВАЖНО: этап переноса

Этот код пока является исходной заготовкой. Он **не готов к публикации и приёму заказов**.

- Не запускайте SQL-файлы из папки `supabase/`: они описывают чужую схему.
- Не добавляйте Stripe-ключи и не включайте оплату Stripe.
- Не используйте этот branch как production.
- Существующая база PhoneStore должна быть сохранена: `products`, `categories`, `product_images`, `orders`, `order_items`, `profiles` и связанные таблицы.
- Дальше адаптируются запросы и типы под существующую схему, украинский язык, гривну, телефоны и LiqPay test.

## Технологии

Next.js 14, TypeScript, Tailwind CSS, Supabase.

## Локальный запуск

После адаптации:
```bash
npm install
npm run dev
```

Для развёртывания нужен хостинг Next.js (например, Vercel). GitHub Pages не поддерживает серверные маршруты Next.js.

## Авторство и лицензия

Исходный проект Atelier — Tahir Mehmood. README исходного репозитория указывает лицензию MIT. См. файл LICENSE.
