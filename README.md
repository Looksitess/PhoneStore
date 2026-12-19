# PhoneStore

Початковий адаптивний сайт магазину смартфонів.

## Уже додано
- Головна сторінка та адаптивний дизайн.
- Каталог з пошуком, категоріями та сортуванням.
- Кошик у браузері.
- Підключення каталогу до таблиць Supabase: categories, products, product_images.
- У базі вже налаштоване публічне читання лише активних категорій і товарів.

## Підключення Supabase
1. Відкрий проєкт: https://supabase.com/dashboard/project/qqkyfshavxsvcsgqpwcr
2. Перейди в Project Settings → API Keys.
3. Скопіюй саме Publishable key.
4. Встав його в SUPABASE_PUBLISHABLE_KEY у файлі config.js.

Не вставляй у фронтенд service_role або secret key.

## Товари
Додавай категорії в categories, смартфони в products (is_active = true), фото — в product_images. Зараз каталог порожній.

## Оплата
Edge Function liqpay-test вже розгорнута в тестовому режимі, але ще не пройдена наскрізна перевірка. Кнопка оформления заказа пока отключена до проверки авторизации, политик заказов и sandbox callback. Реальные ключи в GitHub не добавлять.

## GitHub Pages
В Settings → Pages выбери Deploy from a branch, branch main, folder /(root), затем Save.
После публикации адрес: https://looksitess.github.io/PhoneStore/