# Private contact form deployment

The React page posts to `/api/contact.php`. The endpoint sends mail through authenticated SMTP. The recipient and SMTP password are stored outside `public_html`; they are not in the browser bundle or site manager.

1. On Hostinger, create or choose a mailbox for sending. Check its SMTP settings under **Emails → Manage → Connect Apps & Devices**.
2. Create a `super-contact` directory beside `public_html`. Upload `composer.json` and `composer.lock` there, then run `composer install --no-dev --optimize-autoloader` in that directory. If SSH Composer is unavailable, run that command locally and upload the resulting `vendor` directory.
3. Copy `config.example.php` to `super-contact/config.php` and enter the SMTP mailbox credentials and the private recipient. Never upload this config to `public_html` or commit it.
4. Upload `api/contact.php` to `public_html/api/contact.php`, alongside the Vite `dist` contents. Keep the PHP file when deploying future builds.
5. Visit `/api/contact.php`; it should return `{"available":true}`. Send a test message with and without an attachment and confirm both reach the private recipient. Only then announce the form as live.

If the site remains on Vercel, this PHP endpoint cannot execute there. The form remains disabled until it is moved to PHP hosting or a Vercel backend is configured.
