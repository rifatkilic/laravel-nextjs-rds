# Laravel + Next.js + RDS — Akçakent

Akçakent öğrenci kayıt uygulaması iki ayrı alan adıyla çalışır:

- Frontend: `https://akcakent.com` — Next.js
- Backend API: `https://api.akcakent.com` — Laravel
- Veritabanı: AWS RDS MySQL

Formdan gönderilen ad, soyad, e-posta ve telefon bilgileri Laravel API üzerinden RDS'deki `students` tablosuna kaydedilir.

## Proje yapısı

```text
frontend/   Next.js haber portalı ve öğrenci formu
backend/    Laravel API, Student modeli ve migration
```

## Gereksinimler

- Node.js 20+
- npm 10+
- PHP 8.3+
- Composer 2+
- MySQL 8 veya AWS RDS MySQL

## Projeyi indirme

```bash
git clone https://github.com/rifatkilic/laravel-nextjs-rds.git
cd laravel-nextjs-rds
```

## Backend kurulumu

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Windows PowerShell'de kopyalama komutu:

```powershell
Copy-Item .env.example .env
```

`backend/.env` dosyasındaki RDS alanlarını gerçek bilgilerle doldurun:

```dotenv
APP_ENV=production
APP_DEBUG=false
APP_URL=https://api.akcakent.com

DB_CONNECTION=mysql
DB_HOST=RDS_ENDPOINT.rds.amazonaws.com
DB_PORT=3306
DB_DATABASE=akcakent
DB_USERNAME=RDS_KULLANICI_ADI
DB_PASSWORD=RDS_PAROLASI

FRONTEND_URL=https://akcakent.com
FRONTEND_WWW_URL=https://www.akcakent.com
FRONTEND_LOCAL_URL=http://localhost:3000
```

Migration'ı çalıştırın:

```bash
php artisan migrate
php artisan serve
```

Yerel API adresi `http://127.0.0.1:8000` olur.

## Frontend kurulumu

Yeni terminal açın:

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Windows PowerShell'de:

```powershell
Copy-Item .env.example .env.local
```

Local geliştirme için `frontend/.env.local`:

```dotenv
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api/v1
```

Canlı ortam için:

```dotenv
NEXT_PUBLIC_API_URL=https://api.akcakent.com/api/v1
```

Frontend `http://localhost:3000` adresinde açılır.

## Test ve build

```bash
cd backend
php artisan test
```

```bash
cd frontend
npm run build
npm run start
```

## API

Öğrenci kayıt endpoint'i:

```http
POST https://api.akcakent.com/api/v1/students
Content-Type: application/json
Accept: application/json
```

Örnek veri:

```json
{
  "first_name": "Ayşe",
  "last_name": "Yılmaz",
  "email": "ayse@example.com",
  "phone": "05550000000"
}
```

## Güvenlik

`backend/.env` ve `frontend/.env.local` GitHub'a gönderilmez. Gerçek RDS parolasını `.env.example`, README veya kaynak koda yazmayın.
