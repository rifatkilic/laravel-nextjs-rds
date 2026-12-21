# Laravel Next.js RDS — Akçakent Haber Frontend Demo

Öğrenciler için hazırlanmış, responsive Next.js haber portalı arayüz demosu.

## Özellikler

- Modern haber portalı ana sayfası
- Manşet, gündem ve haber kartları
- Eğitim, kampüs, kültür-sanat ve spor içerikleri
- Mobil, tablet ve masaüstü uyumlu tasarım
- “Kullanıcı Oluştur” modal formu
- Demo kayıt başarı bildirimi

> Form yalnızca arayüz demosudur. Girilen bilgiler bir API'ye veya veritabanına gönderilmez.

## Gereksinimler

- Node.js 20 veya üzeri
- npm 10 veya üzeri

Sürümleri kontrol etmek için:

```bash
node --version
npm --version
```

## Kurulum

Projeyi klonlayın:

```bash
git clone https://github.com/rifatkilic/laravel-nextjs-rds.git
cd laravel-nextjs-rds
```

Bağımlılıkları kurun:

```bash
npm install
```

Geliştirme sunucusunu başlatın:

```bash
npm run dev
```

Tarayıcıda aşağıdaki adresi açın:

```text
http://localhost:3000
```

## Production build

```bash
npm run build
npm run start
```

Production sunucusu varsayılan olarak `http://localhost:3000` adresinde çalışır.

## Proje yapısı

```text
app/
  globals.css    Genel tasarım ve responsive stiller
  layout.tsx     Sayfa iskeleti ve metadata
  page.tsx       Haber portalı ve kullanıcı formu
next.config.mjs  Next.js görsel ayarları
package.json     Bağımlılıklar ve npm komutları
```
