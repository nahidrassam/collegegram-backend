## نصب Docker

برای اجرای دیتابیس MySQL به Docker نیاز دارید.

### ویندوز

**پیش‌نیازها**

- ویندوز ۱۰ یا ۱۱ نسخه‌ی ۶۴ بیتی
- فعال بودن Virtualization: در Task Manager به تب Performance بروید و CPU را انتخاب کنید. جلوی Virtualization باید `Enabled` نوشته شده باشد. اگر `Disabled` بود، آن را از تنظیمات BIOS فعال کنید (Intel VT-x یا AMD-V/SVM).

**۱. نصب WSL 2**

PowerShell را با دسترسی Administrator باز کنید و این دستور را بزنید:

```bash
wsl --install
```

بعد از نصب، سیستم را restart کنید. اگر WSL از قبل نصب است، فقط آن را به‌روز کنید:

```bash
wsl --update
```

**۲. نصب Docker Desktop**

1. فایل نصب Docker Desktop for Windows را از سایت رسمی Docker دانلود کنید: https://docs.docker.com/desktop/setup/install/windows-install/
2. فایل نصب را اجرا کنید و گزینه‌ی **Use WSL 2 instead of Hyper-V** را فعال نگه دارید.
3. بعد از پایان نصب، سیستم را restart کنید.

**۳. اجرای Docker Desktop**

1. Docker Desktop را از منوی Start باز کنید.
2. شرایط استفاده را قبول کنید. ساختن حساب کاربری یا ورود به آن لازم نیست و می‌توانید این مرحله را رد کنید (Skip).
3. صبر کنید تا پایین پنجره عبارت سبز **Engine running** را ببینید.

> هر بار قبل از کار با پروژه، Docker Desktop باید باز باشد.

**۴. بررسی نصب**

```bash
docker --version
docker compose version
docker info
```

اگر هر سه دستور بدون خطا جواب دادند، Docker آماده است.

### macOS

Docker Desktop for Mac را از https://docs.docker.com/desktop/setup/install/mac-install/ دانلود کنید. نسخه‌ای را انتخاب کنید که با پردازنده‌ی سیستم‌تان جور است (Apple Silicon یا Intel). بعد از نصب، آن را باز کنید و از مرحله‌ی ۴ بالا ادامه دهید.

#

## جهت بالا آمدن دیتا بیس کار های زیر را انجام دهید

```bash
    npm install
    cp .env.example .env        # و نوشتن پسورد در آن
    docker compose up -d
```

در فایل .env برای password میتوانید یک pass دلخواه انتخاب کنید

با نصب داکر نیازی به نصب دستی mysql و ایجاد دیتابیس ندارید، این کار توسط داکر انجام میشود

#

### بعد از بالا آمدن دیتابیس انجام دهید:

```bash
    npx prisma generate #ساخت PrismaClient
    npx prisma migrate deploy     # ساخت جدول‌ها در دیتابیس
    npm run dev #جهت تست کار کردن سرور و ارتباط بین دیتابیس و سرور
```

#

### دستورات دیگر داکر در ترمینال که ممکن است به کارتان بیاید:

```bash
    docker compose up -d      # بالا آوردن MySQL در پس‌زمینه
    docker compose ps         # دیدن وضعیت (باید running باشد)
    docker compose logs mysql # دیدن لاگ‌ها اگر بالا نیامد
    docker compose down       # خاموش کردن (داده‌ها می‌مانند)
    docker compose down -v    # خاموش کردن و پاک کردن کامل داده‌ها
```

#

هنگام push کردن توجه داشته باشید که .env باید در gitignore باشد تا password فاش نشود
