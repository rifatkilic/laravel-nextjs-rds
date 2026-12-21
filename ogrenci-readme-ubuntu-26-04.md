# Öğrenci README — Ubuntu 26.04 — Laravel + Next.js + RDS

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
- PHP 8.5 (Ubuntu 26.04 varsayılan sürümü)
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

---

# Laboratuvar Notu: EC2 Üzerinde Yayına Alma

Bu bölüm Ubuntu 26.04 çalışan tek bir EC2 sunucusu için hazırlanmıştır. Ubuntu 26.04 varsayılan olarak PHP 8.5 kullandığı için paketler sürümsüz `php-*` adlarıyla kurulacaktır.

Yayın mimarisi:

```text
akcakent.com      → Nginx → Next.js (127.0.0.1:3000)
api.akcakent.com  → Nginx → Laravel (PHP-FPM)
Laravel           → AWS RDS MySQL (3306)
```

Komutlarda geçen aşağıdaki değerleri kendi AWS bilgilerinizle değiştirin:

```text
EC2_IP
RDS_ENDPOINT
RDS_KULLANICI
RDS_PAROLASI
```

## 1. Elastic IP ve DNS

AWS Console üzerinde EC2 sunucusuna bir Elastic IP bağlayın:

1. EC2 → Elastic IP addresses
2. Allocate Elastic IP address
3. Actions → Associate Elastic IP address
4. Kullanılan EC2 sunucusunu seçin

Domain yönetim panelinde aşağıdaki DNS kayıtlarını oluşturun:

| Tür | İsim | Değer |
| --- | --- | --- |
| A | `@` | `EC2_IP` |
| A | `www` | `EC2_IP` |
| A | `api` | `EC2_IP` |

Kayıtları kontrol edin:

```powershell
nslookup akcakent.com
nslookup api.akcakent.com
```

İki alan adı da EC2 Elastic IP adresini göstermelidir.

## 2. Security Group kuralları

EC2 Security Group inbound kuralları:

| Tür | Port | Kaynak |
| --- | ---: | --- |
| SSH | 22 | Öğrencinin kendi IP adresi |
| HTTP | 80 | `0.0.0.0/0` |
| HTTPS | 443 | `0.0.0.0/0` |

RDS Security Group inbound kuralı:

| Tür | Port | Kaynak |
| --- | ---: | --- |
| MySQL/Aurora | 3306 | EC2'nin Security Group'u |

`3000`, `3306` ve PHP-FPM portlarını internete açmayın. EC2 ve RDS aynı VPC içerisinde olmalıdır. RDS ekranındaki **Actions → Set up EC2 connection** seçeneği de kullanılabilir.

## 3. EC2'ye SSH ile bağlanma

Windows PowerShell:

```powershell
ssh -i "C:\YOL\sunucu-key.pem" ubuntu@EC2_IP
```

Örnek:

```powershell
ssh -i "C:\Users\Student\Downloads\akcakent.pem" ubuntu@18.192.10.20
```

Bu noktadan sonraki komutlar EC2 terminalinde çalıştırılır.

## 4. Sunucu paketlerini kurma

```bash
sudo apt update
sudo apt upgrade -y
sudo timedatectl set-timezone Europe/Istanbul
```

Nginx, PHP ve MySQL istemcisini kurun:

```bash
sudo apt install -y nginx git unzip curl mysql-client php-fpm php-cli php-common php-mysql php-curl php-mbstring php-xml php-bcmath php-zip php-intl
```

Kontrol edin:

```bash
php -v
sudo systemctl enable --now php8.5-fpm
sudo systemctl status php8.5-fpm --no-pager
sudo systemctl status nginx --no-pager
```

## 5. Composer kurulumu

```bash
cd /tmp
curl -sS https://getcomposer.org/installer -o composer-setup.php
sudo php composer-setup.php \
  --install-dir=/usr/local/bin \
  --filename=composer
composer --version
```

## 6. Node.js kurulumu

```bash
cd /tmp
curl -fsSL https://deb.nodesource.com/setup_22.x -o nodesource_setup.sh
sudo -E bash nodesource_setup.sh
sudo apt install -y nodejs
node --version
npm --version
```

## 7. Projeyi GitHub'dan indirme

```bash
sudo mkdir -p /var/www/akcakent
sudo chown ubuntu:www-data /var/www/akcakent

git clone https://github.com/rifatkilic/laravel-nextjs-rds.git \
  /var/www/akcakent

cd /var/www/akcakent
ls -la
```

`backend`, `frontend` ve `README.md` görünmelidir.

## 8. EC2'den RDS bağlantısını test etme

```bash
mysql \
  -h RDS_ENDPOINT \
  -P 3306 \
  -u RDS_KULLANICI \
  -p
```

Parola sorulduğunda RDS parolasını girin. MySQL ekranında:

```sql
CREATE DATABASE IF NOT EXISTS akcakent
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

SHOW DATABASES;
EXIT;
```

Bağlantı zaman aşımına uğrarsa VPC ve RDS Security Group `3306` kuralını kontrol edin.

## 9. Laravel backend kurulumu

```bash
cd /var/www/akcakent/backend

composer install \
  --no-dev \
  --optimize-autoloader \
  --no-interaction

cp .env.example .env
nano .env
```

`.env` içindeki ilgili alanları düzenleyin:

```dotenv
APP_NAME="Akcakent API"
APP_ENV=production
APP_KEY=
APP_DEBUG=false
APP_URL=https://api.akcakent.com

DB_CONNECTION=mysql
DB_HOST=RDS_ENDPOINT
DB_PORT=3306
DB_DATABASE=akcakent
DB_USERNAME=RDS_KULLANICI
DB_PASSWORD="RDS_PAROLASI"

FRONTEND_URL=https://akcakent.com
FRONTEND_WWW_URL=https://www.akcakent.com
FRONTEND_LOCAL_URL=http://localhost:3000

SESSION_DRIVER=database
CACHE_STORE=database
QUEUE_CONNECTION=database
```

Nano'da kaydetmek için `Ctrl+O`, `Enter`, `Ctrl+X` tuşlarını kullanın.

Uygulama anahtarını ve veritabanı tablolarını oluşturun:

```bash
php artisan key:generate
php artisan migrate:status
php artisan migrate --force
```

İzinleri ayarlayın:

```bash
sudo chown -R ubuntu:www-data /var/www/akcakent/backend
sudo find /var/www/akcakent/backend -type f -exec chmod 644 {} \;
sudo find /var/www/akcakent/backend -type d -exec chmod 755 {} \;
sudo chmod -R 775 \
  /var/www/akcakent/backend/storage \
  /var/www/akcakent/backend/bootstrap/cache
```

Production önbelleklerini oluşturun:

```bash
php artisan optimize:clear
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan route:list --path=students
```

Route listesinde `POST api/v1/students` görünmelidir.

## 10. Next.js frontend kurulumu

```bash
cd /var/www/akcakent/frontend
cp .env.example .env.production
nano .env.production
```

İçerik:

```dotenv
NEXT_PUBLIC_API_URL=https://api.akcakent.com/api/v1
```

`NEXT_PUBLIC_API_URL` build sırasında frontend paketine yazıldığı için `.env.production` dosyası build'den önce oluşturulmalıdır.

```bash
npm ci
npm run build
```

## 11. Next.js systemd servisi

Önce npm yolunu kontrol edin:

```bash
which npm
```

Genellikle `/usr/bin/npm` döner. Servis dosyasını oluşturun:

```bash
sudo nano /etc/systemd/system/akcakent-frontend.service
```

İçerik:

```ini
[Unit]
Description=Akcakent Next.js Frontend
After=network.target

[Service]
Type=simple
User=ubuntu
Group=www-data
WorkingDirectory=/var/www/akcakent/frontend
Environment=NODE_ENV=production
Environment=PORT=3000
ExecStart=/usr/bin/npm run start
Restart=always
RestartSec=5
TimeoutStopSec=30

[Install]
WantedBy=multi-user.target
```

Servisi başlatın:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now akcakent-frontend
sudo systemctl status akcakent-frontend --no-pager
curl -I http://127.0.0.1:3000
```

## 12. Frontend Nginx ayarı

```bash
sudo nano /etc/nginx/sites-available/akcakent.com
```

İçerik:

```nginx
server {
    listen 80;
    listen [::]:80;

    server_name akcakent.com www.akcakent.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;

        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";

        proxy_read_timeout 60s;
        proxy_send_timeout 60s;
    }
}
```

## 13. Laravel API Nginx ayarı

```bash
sudo nano /etc/nginx/sites-available/api.akcakent.com
```

İçerik:

```nginx
server {
    listen 80;
    listen [::]:80;

    server_name api.akcakent.com;
    root /var/www/akcakent/backend/public;
    index index.php;
    charset utf-8;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location = /favicon.ico {
        access_log off;
        log_not_found off;
    }

    location = /robots.txt {
        access_log off;
        log_not_found off;
    }

    location ~ ^/index\.php(/|$) {
        fastcgi_pass unix:/run/php/php8.5-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
        fastcgi_hide_header X-Powered-By;
    }

    location ~ \.php$ {
        return 404;
    }

    location ~ /\.(?!well-known).* {
        deny all;
    }
}
```

PHP socket adını kontrol etmek için:

```bash
ls -la /run/php/
```

Ubuntu 26.04'te beklenen socket `php8.5-fpm.sock` dosyasıdır. `ls -la /run/php/` çıktısı farklıysa Nginx yapılandırmasını gerçek socket adına göre değiştirin.

## 14. Nginx sitelerini etkinleştirme

```bash
sudo ln -s \
  /etc/nginx/sites-available/akcakent.com \
  /etc/nginx/sites-enabled/akcakent.com

sudo ln -s \
  /etc/nginx/sites-available/api.akcakent.com \
  /etc/nginx/sites-enabled/api.akcakent.com

sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
```

HTTP kontrolü:

```bash
curl -I http://akcakent.com
curl -I http://api.akcakent.com/up
```

## 15. HTTPS/SSL kurulumu

DNS kayıtları EC2'yi göstermeden Certbot çalıştırmayın. Cloudflare kullanılıyorsa sertifika alınırken `akcakent.com`, `www` ve `api` kayıtlarını geçici olarak **DNS only** (gri bulut) yapın. EC2'de IPv6 yapılandırılmadıysa bu alan adlarına ait `AAAA` kayıtlarını kaldırın.

DNS kontrolü:

```bash
sudo apt install -y dnsutils
dig +short akcakent.com A
dig +short www.akcakent.com A
dig +short www.akcakent.com AAAA
dig +short api.akcakent.com A
```

`A` sorguları EC2 Elastic IP adresini göstermelidir. EC2'de IPv6 yoksa `AAAA` sorgusu boş dönmelidir.

```bash
sudo apt install -y certbot python3-certbot-nginx
```

Domain adında ters bölü kullanmadan frontend sertifikasını alın:

```bash
sudo certbot --nginx -d akcakent.com -d www.akcakent.com
```

API sertifikası:

```bash
sudo certbot --nginx -d api.akcakent.com
```

Otomatik yenileme testi:

```bash
sudo certbot renew --dry-run
```

Sertifika alındıktan sonra Cloudflare proxy yeniden açılabilir. Cloudflare SSL/TLS modu **Full (strict)** olmalıdır.

HTTPS kontrolü:

```bash
curl -I https://akcakent.com
curl -I https://api.akcakent.com/up
```

## 16. Canlı API testi

```bash
curl -i \
  -X POST \
  https://api.akcakent.com/api/v1/students \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "Origin: https://akcakent.com" \
  -d '{
    "first_name": "Canlı",
    "last_name": "Test",
    "email": "canli-test@example.com",
    "phone": "05550000000"
  }'
```

Başarılı cevap durum kodu `201 Created` olmalıdır.

## 17. RDS kaydını kontrol etme

```bash
mysql \
  -h RDS_ENDPOINT \
  -P 3306 \
  -u RDS_KULLANICI \
  -p \
  akcakent
```

MySQL içerisinde:

```sql
SELECT
  id,
  first_name,
  last_name,
  email,
  phone,
  created_at
FROM students
ORDER BY id DESC
LIMIT 20;
```

Test kaydını silmek için:

```sql
DELETE FROM students
WHERE email = 'canli-test@example.com';

EXIT;
```

## 18. Tarayıcı testi

1. `https://akcakent.com` adresini açın.
2. Sağ üstteki **Kullanıcı Oluştur** butonuna basın.
3. Ad, soyad, e-posta ve telefon bilgilerini girin.
4. **Kaydı Tamamla** butonuna basın.
5. Başarı mesajını kontrol edin.
6. RDS üzerinde `SELECT` sorgusuyla kaydı doğrulayın.

## 19. Log ve hata kontrolü

Next.js logları:

```bash
sudo journalctl -u akcakent-frontend -f
```

Laravel logları:

```bash
sudo tail -f /var/www/akcakent/backend/storage/logs/laravel.log
```

Nginx logları:

```bash
sudo tail -f /var/log/nginx/error.log
```

PHP-FPM logları:

```bash
sudo journalctl -u php8.5-fpm -f
```

Servis durumları:

```bash
sudo systemctl status nginx --no-pager
sudo systemctl status php8.5-fpm --no-pager
sudo systemctl status akcakent-frontend --no-pager
```

## 20. Yeni sürüm yayınlama

GitHub'a yeni kod gönderildikten sonra EC2 üzerinde:

```bash
cd /var/www/akcakent
git pull origin main
```

Backend güncellemesi:

```bash
cd /var/www/akcakent/backend

composer install \
  --no-dev \
  --optimize-autoloader \
  --no-interaction

php artisan migrate --force
php artisan optimize:clear
php artisan config:cache
php artisan route:cache
php artisan view:cache

sudo systemctl reload php8.5-fpm
```

Frontend güncellemesi:

```bash
cd /var/www/akcakent/frontend
npm ci
npm run build
sudo systemctl restart akcakent-frontend
```

Son kontrol:

```bash
sudo systemctl status akcakent-frontend --no-pager
curl -I https://akcakent.com
curl -I https://api.akcakent.com/up
```

## 21. Ubuntu 26.04 / PHP 8.5 sorun giderme

### `Unable to locate package php8.3-fpm`

Ubuntu 26.04 varsayılan olarak PHP 8.5 kullanır. `php8.3-*` paketlerini kurmaya çalışmayın. Doğru kurulum:

```bash
sudo apt update
sudo apt install -y nginx git unzip curl mysql-client php-fpm php-cli php-common php-mysql php-curl php-mbstring php-xml php-bcmath php-zip php-intl
```

Kontrol:

```bash
php -v
sudo systemctl enable --now php8.5-fpm
sudo systemctl status php8.5-fpm --no-pager
ls -la /run/php/
```

Beklenen socket:

```text
/run/php/php8.5-fpm.sock
```

### Certbot `522` veya `unauthorized` hatası

`522`, Cloudflare'ın EC2 origin sunucusuna ulaşamadığını gösterir. Şu sırayı uygulayın:

1. Cloudflare DNS kayıtlarını geçici olarak **DNS only** yapın.
2. `A` kayıtlarının EC2 Elastic IP adresini gösterdiğini doğrulayın.
3. EC2'de IPv6 yoksa ilgili `AAAA` kayıtlarını kaldırın.
4. EC2 Security Group üzerinde `80` ve `443` portlarını açın.
5. Nginx'in port 80 üzerinde çalıştığını kontrol edin.

```bash
sudo nginx -t
sudo systemctl restart nginx
sudo ss -lntp | grep -E ':80|:443'
curl -I -H "Host: akcakent.com" http://127.0.0.1
curl -I -H "Host: www.akcakent.com" http://127.0.0.1
```

Certbot komutunda `www\.akcakent.com` yazmayın. Doğru komut:

```bash
sudo certbot --nginx -d akcakent.com -d www.akcakent.com
```

### Öğrenci kaydında `Failed to fetch` ve API `502 Bad Gateway`

Tarayıcıdaki `Failed to fetch`, çoğunlukla API'nin `502` dönmesinin veya tarayıcının CORS nedeniyle cevabı okuyamamasının sonucudur. Önce PHP-FPM ve Nginx arasındaki bağlantıyı kontrol edin.

PHP-FPM durumu:

```bash
sudo systemctl status php8.5-fpm --no-pager
sudo systemctl enable --now php8.5-fpm
ls -la /run/php/
```

Nginx'in kullandığı socket:

```bash
sudo grep -R "fastcgi_pass" /etc/nginx/sites-enabled/
```

Ubuntu 26.04 için şu değer kullanılmalıdır:

```nginx
fastcgi_pass unix:/run/php/php8.5-fpm.sock;
```

`php8.3-fpm.sock` görünüyorsa API yapılandırmasını düzeltin:

```bash
sudo nano /etc/nginx/sites-available/api.akcakent.com
```

Doğru PHP bölümü:

```nginx
location ~ ^/index\.php(/|$) {
    fastcgi_pass unix:/run/php/php8.5-fpm.sock;
    fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
    include fastcgi_params;
    fastcgi_hide_header X-Powered-By;
}
```

Yapılandırmayı kontrol edip servisleri yenileyin:

```bash
sudo nginx -t
sudo systemctl restart php8.5-fpm
sudo systemctl reload nginx
```

Önce Cloudflare'ı atlayarak Laravel health endpoint'ini test edin:

```bash
curl -i -H "Host: api.akcakent.com" http://127.0.0.1/up
```

Beklenen cevap `200 OK` olmalıdır. Ardından dış alan adını test edin:

```bash
curl -i https://api.akcakent.com/up
```

`/up` isteği hâlâ `502` dönüyorsa Nginx logunu inceleyin:

```bash
sudo tail -n 100 /var/log/nginx/error.log
```

`connect() to unix:/run/php/php8.3-fpm.sock failed` görülürse socket hâlâ yanlıştır. `Permission denied while connecting to upstream` görülürse kullanıcı ve socket izinlerini kontrol edin:

```bash
ls -la /run/php/php8.5-fpm.sock
grep "^user" /etc/nginx/nginx.conf
grep -E "^(user|group|listen.owner|listen.group|listen.mode)" /etc/php/8.5/fpm/pool.d/www.conf
```

Beklenen PHP-FPM değerleri:

```ini
user = www-data
group = www-data
listen.owner = www-data
listen.group = www-data
listen.mode = 0660
```

`/up` çalışıyor fakat öğrenci kaydı başarısız oluyorsa PHP bağlantısı düzelmiştir; Laravel/RDS kontrol edilmelidir:

```bash
cd /var/www/akcakent/backend
php artisan optimize:clear
php artisan migrate:status
php artisan config:cache
sudo systemctl restart php8.5-fpm
sudo tail -n 100 storage/logs/laravel.log
```

Canlı kayıt testi:

```bash
curl -i -X POST https://api.akcakent.com/api/v1/students \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "Origin: https://akcakent.com" \
  -d '{
    "first_name": "Test",
    "last_name": "Ogrenci",
    "email": "test-ogrenci@example.com",
    "phone": "05550000000"
  }'
```

Beklenen sonuç `201 Created` durum kodudur.

### Frontend eski API adresini kullanıyorsa

```bash
cd /var/www/akcakent/frontend
nano .env.production
```

Doğru değer:

```dotenv
NEXT_PUBLIC_API_URL=https://api.akcakent.com/api/v1
```

`NEXT_PUBLIC_` değerleri build sırasında yazıldığı için değişiklikten sonra yeniden build alın:

```bash
npm run build
sudo systemctl restart akcakent-frontend
```

## Öğrenci teslim kontrol listesi

- [ ] `akcakent.com` HTTPS ile açılıyor.
- [ ] `api.akcakent.com/up` başarılı cevap veriyor.
- [ ] Nginx API ayarında `/run/php/php8.5-fpm.sock` kullanılıyor.
- [ ] `php8.5-fpm` servisi çalışıyor.
- [ ] Öğrenci kayıt formu hata vermeden tamamlanıyor.
- [ ] Kayıt RDS `students` tablosunda görünüyor.
- [ ] EC2 Security Group yalnızca `22`, `80` ve `443` portlarını açıyor.
- [ ] RDS `3306` portu yalnızca EC2 Security Group'una açık.
- [ ] `APP_DEBUG=false` olarak ayarlı.
- [ ] Gerçek `.env` dosyaları GitHub'a gönderilmemiş.
