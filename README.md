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

## Доставка Новою поштою
- У кошику покупець обирає місто, відділення або поштомат через API Нової пошти.
- Запити проходять через Supabase Edge Function `nova-poshta-address`.
- API-ключ зберігається лише в секретах Edge Functions як `NOVA_POSHTA_API_KEY`; не додавайте його до GitHub або браузерного коду.
- Для ввімкнення пошуку додайте секрет у Supabase Dashboard → Edge Functions → Secrets.
- Замовлення зберігає назву міста/відділення та їхні Ref у полі `orders.delivery_address`.

## Оплата
Оплату тимчасово пропущено за домовленістю. Замовлення створюється без переходу до LiqPay; метод оплати встановлюється як післяплата/узгодження з магазином.

## GitHub Pages
В Settings → Pages выбери Deploy from a branch, branch main, folder /(root), затем Save.
После публикации адрес: https://looksitess.github.io/PhoneStore/

## Відновлення пароля адміністратора
- На сторінці `admin.html` натисніть «Забули пароль?» і вкажіть email адміністратора.
- У Supabase Dashboard → Authentication → URL Configuration додайте до Redirect URLs адресу `https://atelier-adaptation.vercel.app/admin.html`.
- Посилання з листа повертає на сторінку входу магазину, де можна задати новий пароль. Не надсилайте пароль або токени в чат.
