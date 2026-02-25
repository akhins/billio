<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js" />
  <img src="https://img.shields.io/badge/Gemini_AI-Powered-4285F4?style=for-the-badge&logo=google&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma" />
  <img src="https://img.shields.io/badge/SQLite-Database-003B57?style=for-the-badge&logo=sqlite" />
</p>

<h1 align="center">🧾 Billio — AI-Powered Invoice Intelligence</h1>

<p align="center">
  <b>Fatura ve fiş fotoğraflarınızı yükleyin, AI otomatik olarak verileri çıkarsın, harcamalarınızı akıllıca yönetin.</b>
</p>

<p align="center">
  <a href="#-özellikler">Özellikler</a> •
  <a href="#-ekran-görüntüleri">Ekran Görüntüleri</a> •
  <a href="#%EF%B8%8F-teknoloji-yığını">Teknoloji</a> •
  <a href="#-kurulum">Kurulum</a> •
  <a href="#-kullanım">Kullanım</a> •
  <a href="#-proje-yapısı">Yapı</a> •
  <a href="#-lisans">Lisans</a>
</p>

---

## ✨ Özellikler

| Özellik | Açıklama |
|---------|----------|
| 🤖 **AI Destekli Çıkarım** | Google Gemini AI ile fişlerden ürün, fiyat, KDV ve toplam tutar otomatik çıkarma |
| 📊 **Görsel Dashboard** | Aylık trend grafikleri, kategori pasta grafikleri, merchant bar grafikleri |
| 💡 **AI Tasarruf Önerileri** | Harcama alışkanlıklarınıza özel Türkçe AI analiz ve tasarruf önerileri |
| 📸 **Sürükle & Bırak Yükleme** | Drag-and-drop ile kolay fatura yükleme (JPG, PNG, WebP) |
| 🏷️ **Otomatik Kategorilendirme** | Gıda, ulaşım, giyim, sağlık vb. kategorilere otomatik sınıflandırma |
| 🔍 **Akıllı Arama & Filtreleme** | Mağaza, kategori, tarih ve durum bazında filtreleme |
| 🔒 **Güvenli Kimlik Doğrulama** | NextAuth.js + bcrypt ile güvenli kullanıcı yönetimi |
| 📱 **Responsive Tasarım** | Mobil, tablet ve masaüstü uyumlu premium dark UI |
| 🎨 **Premium Animasyonlar** | Glassmorphism, micro-interactions, floating effects, gradient glow |

---

## 🖥️ Ekran Görüntüleri

### Ana Sayfa
- Animasyonlu hero bölümü + kayan market fişi efekti
- Yatay kayan özellik şeridi (marquee ticker)
- "Nasıl Çalışır?" 3-adım süreci
- Kullanıcı yorumları ve SSS

### Dashboard
- 4 KPI stat kartı (toplam harcama, fatura sayısı, ortalama, kontrol gereken)
- Aylık trend çizgi grafiği + kategori pasta grafiği
- AI analiz paneli + sürükle-bırak yükleme alanı
- Son işlemler tablosu

### Fatura Detay
- AI güven skoru ilerleme çubuğu
- Kalem detayları tablosu
- Ham OCR metin görüntüleme

---

## ⚙️ Teknoloji Yığını

```
Frontend     → Next.js 16 (App Router) + React 19 + TypeScript
Styling      → Vanilla CSS (Dark-first, glassmorphism, 10+ keyframe animations)
Charts       → Recharts
Backend      → Next.js API Routes (Route Handlers)
AI Engine    → Google Gemini AI (gemini-2.0-flash)
Database     → SQLite + Prisma ORM
Auth         → NextAuth.js v5 (Credentials provider + bcrypt)
```

---

## 🚀 Kurulum

### Gereksinimler

- **Node.js** ≥ 18.x
- **Google Gemini API Key** ([Google AI Studio](https://aistudio.google.com/app/apikey)'dan alabilirsiniz)

### Adımlar

```bash
# 1. Repoyu klonlayın
git clone https://github.com/akhins/billio.git
cd billio

# 2. Bağımlılıkları yükleyin
npm install

# 3. .env dosyasını oluşturun
cp .env.example .env   # veya aşağıdaki değişkenleri .env dosyasına ekleyin
```

#### `.env` dosyası:

```env
# Gemini AI
GEMINI_API_KEY=your_gemini_api_key_here

# NextAuth
AUTH_SECRET=your-secret-key-here    # openssl rand -base64 32

# Database
DATABASE_URL=file:./dev.db
```

```bash
# 4. Veritabanını oluşturun
npx prisma db push

# 5. Geliştirme sunucusunu başlatın
npm run dev
```

🎉 **http://localhost:3000** adresinden uygulamayı açın!

---

## 📖 Kullanım

1. **Kayıt Olun** — `/register` sayfasından hesap oluşturun
2. **Fatura Yükleyin** — Dashboard'dan fotoğraf sürükleyin veya tıklayıp seçin
3. **AI Analiz Etsin** — Gemini AI fişi otomatik olarak analiz eder (~3 saniye)
4. **Raporları Görün** — Dashboard'dan aylık trendleri ve kategori dağılımını takip edin
5. **AI Önerileri Alın** — "AI Analiz & Öneriler" panelinden kişisel tasarruf önerileri oluşturun

---

## 📁 Proje Yapısı

```
billio/
├── prisma/
│   └── schema.prisma          # Veritabanı şeması
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/           # NextAuth API rotası
│   │   │   ├── insights/       # AI analiz & öneriler endpoint'i
│   │   │   ├── invoices/       # Fatura yükleme API'si
│   │   │   └── register/       # Kullanıcı kayıt API'si
│   │   ├── dashboard/          # Dashboard sayfası + istemci bileşeni
│   │   ├── invoices/           # Fatura listesi + detay sayfaları
│   │   ├── login/              # Giriş sayfası
│   │   ├── register/           # Kayıt sayfası
│   │   ├── globals.css         # Premium tasarım sistemi
│   │   ├── layout.tsx          # Ana layout + navbar
│   │   └── page.tsx            # Landing page
│   └── lib/
│       ├── auth.ts             # NextAuth yapılandırması
│       ├── db.ts               # Prisma istemci
│       └── gemini.ts           # Gemini AI entegrasyonu
├── uploads/                    # Yüklenen faturalar (gitignore)
├── .env                        # Ortam değişkenleri (gitignore)
└── package.json
```

---

## 🔑 API Endpoints

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| `POST` | `/api/register` | Yeni kullanıcı kaydı |
| `POST` | `/api/invoices/upload` | Fatura fotoğrafı yükleme + AI analizi |
| `POST` | `/api/insights` | AI harcama analizi ve tasarruf önerileri |
| `GET`  | `/api/auth/[...nextauth]` | NextAuth kimlik doğrulama |

---

## 🎨 Tasarım Özellikleri

- **Dark-first Premium UI** — Deep midnight navy arka plan, indigo/violet gradient aksanlar
- **Glassmorphism** — Yarı saydam blur efektli kartlar
- **10+ Animasyon** — fadeInScale, slideIn, float, pulse, shimmer, glow, marquee, receiptScroll
- **Hover Micro-interactions** — Kartlarda lift + glow, butonlarda bounce, badge'lerde scale
- **Responsive** — 768px breakpoint ile mobil uyumlu grid yapısı

---

## 🤝 Katkıda Bulunma

1. Fork edin
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Değişikliklerinizi commit edin (`git commit -m 'feat: add amazing feature'`)
4. Branch'e push edin (`git push origin feature/amazing-feature`)
5. Pull Request açın

---

## 📄 Lisans

Bu proje [MIT](LICENSE) lisansı altında lisanslanmıştır.

---

<p align="center">
  <b>Billio</b> ile harcamalarınızı kontrol altına alın. 🚀<br/>
  <sub>Powered by Gemini AI</sub>
</p>
