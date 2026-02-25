import Link from 'next/link';

import { auth } from '@/lib/auth';

export default async function Home() {
  const session = await auth();
  const primaryHref = session?.user ? '/dashboard' : '/register';

  return (
    <div className="stack" style={{ gap: 80 }}>

      {/* ────── HERO ────── */}
      <section className="hero" style={{ minHeight: '60vh', alignItems: 'center' }}>
        <div className="animateLeft" style={{ animationDelay: '0.1s' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 16px', borderRadius: 999, background: 'var(--accent-glow)', border: '1px solid rgba(99,102,241,0.2)', fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-light)', marginBottom: 24 }}>
            <span className="pulse">✨</span> AI Destekli Fatura Yönetimi
          </div>

          <h1 className="title">Fiş ve Faturalarınızı<br /><span style={{ background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Akıllandırın.</span></h1>
          <p className="subtitle" style={{ marginBottom: 40 }}>
            Gemini AI destekli fatura takip sistemi. Faturalarınızı yükleyin, verileri otomatik çıkaralım, aylık harcama raporlarınızı saniyeler içinde hazırlayalım.
          </p>
          <div className="row" style={{ gap: 16 }}>
            <Link className="btn btnPrimary glow" href={primaryHref} style={{ padding: '14px 32px', fontSize: '1rem' }}>Ücretsiz Başla →</Link>
            {!session?.user && (
              <Link className="btn" href="/login" style={{ padding: '14px 32px', fontSize: '1rem' }}>Giriş Yap</Link>
            )}
          </div>
        </div>

        <div className="animateRight heroVisual" style={{ animationDelay: '0.3s' }}>
          <div className="heroBg" />
          <div className="card heroCard" style={{ position: 'relative', zIndex: 1 }}>
            <div className="cardBody">
              <div className="row" style={{ justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-light)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>AI ANALİZİ</div>
                <span className="badge badgeSuccess">Tamamlandı</span>
              </div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800 }}>Market Fişi #4829</div>
              <div className="subtitle" style={{ fontSize: '0.85rem', marginTop: 4 }}>3 Şubat 2026 • Gıda</div>

              <div className="receiptScroller" style={{ marginTop: 20 }}>
                <div className="receiptTrack">
                  <div className="receiptRow"><span>🥛 Süt 1L</span><span style={{ fontWeight: 700 }}>45,50 ₺</span></div>
                  <div className="receiptRow"><span>🍞 Ekmek</span><span style={{ fontWeight: 700 }}>12,00 ₺</span></div>
                  <div className="receiptRow"><span>🧀 Kaşar Peyniri</span><span style={{ fontWeight: 700 }}>189,90 ₺</span></div>
                  <div className="receiptRow"><span>🍅 Domates 1kg</span><span style={{ fontWeight: 700 }}>34,90 ₺</span></div>
                  <div className="receiptRow"><span>🥚 Yumurta 15li</span><span style={{ fontWeight: 700 }}>89,90 ₺</span></div>
                  <div className="receiptRow"><span>🫒 Zeytinyağı 1L</span><span style={{ fontWeight: 700 }}>249,00 ₺</span></div>
                  <div className="receiptRow"><span>🧈 Tereyağı 250g</span><span style={{ fontWeight: 700 }}>79,90 ₺</span></div>
                  <div className="receiptRow"><span>🍌 Muz 1kg</span><span style={{ fontWeight: 700 }}>69,90 ₺</span></div>
                  {/* Duplicate for seamless loop */}
                  <div className="receiptRow"><span>🥛 Süt 1L</span><span style={{ fontWeight: 700 }}>45,50 ₺</span></div>
                  <div className="receiptRow"><span>🍞 Ekmek</span><span style={{ fontWeight: 700 }}>12,00 ₺</span></div>
                  <div className="receiptRow"><span>🧀 Kaşar Peyniri</span><span style={{ fontWeight: 700 }}>189,90 ₺</span></div>
                  <div className="receiptRow"><span>🍅 Domates 1kg</span><span style={{ fontWeight: 700 }}>34,90 ₺</span></div>
                  <div className="receiptRow"><span>🥚 Yumurta 15li</span><span style={{ fontWeight: 700 }}>89,90 ₺</span></div>
                  <div className="receiptRow"><span>🫒 Zeytinyağı 1L</span><span style={{ fontWeight: 700 }}>249,00 ₺</span></div>
                  <div className="receiptRow"><span>🧈 Tereyağı 250g</span><span style={{ fontWeight: 700 }}>79,90 ₺</span></div>
                  <div className="receiptRow"><span>🍌 Muz 1kg</span><span style={{ fontWeight: 700 }}>69,90 ₺</span></div>
                </div>
              </div>

              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                <span style={{ fontWeight: 700, color: 'color-mix(in srgb, var(--foreground) 60%, transparent)' }}>Toplam</span>
                <span style={{ fontWeight: 900, fontSize: '1.2rem', color: 'var(--accent)' }}>1.240,50 ₺</span>
              </div>
            </div>
          </div>

          <div className="float" style={{ position: 'absolute', bottom: -20, right: -10, padding: '10px 18px', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, fontSize: '0.82rem', fontWeight: 700, zIndex: 2, backdropFilter: 'blur(10px)', boxShadow: 'var(--shadow)' }}>
            💡 Tasarruf önerisi: <span style={{ color: 'var(--success)' }}>%12 azaltılabilir</span>
          </div>
        </div>
      </section>

      {/* ────── SCROLLING MARQUEE TICKER ────── */}
      <section className="animate" style={{ animationDelay: '0.4s' }}>
        <div className="marqueeWrap">
          <div className="marqueeTrack">
            {[1, 2].map((setIdx) => (
              <span key={setIdx} style={{ display: 'contents' }}>
                <div className="marqueeItem"><span className="mIcon">📸</span> Fotoğraf Yükle</div>
                <div className="marqueeItem"><span className="mIcon">🤖</span> AI Çıkarım</div>
                <div className="marqueeItem"><span className="mIcon">📊</span> Otomatik Grafik</div>
                <div className="marqueeItem"><span className="mIcon">💡</span> Tasarruf Önerileri</div>
                <div className="marqueeItem"><span className="mIcon">🔒</span> Güvenli Depolama</div>
                <div className="marqueeItem"><span className="mIcon">📱</span> Mobil Uyumlu</div>
                <div className="marqueeItem"><span className="mIcon">⚡</span> Anlık Sonuç</div>
                <div className="marqueeItem"><span className="mIcon">🏷️</span> Otomatik Kategori</div>
                <div className="marqueeItem"><span className="mIcon">📈</span> Trend Analizi</div>
                <div className="marqueeItem"><span className="mIcon">🧾</span> OCR Teknolojisi</div>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ────── STATS / NUMBERS ────── */}
      <section className="animate" style={{ animationDelay: '0.5s' }}>
        <div className="statsGrid" style={{ maxWidth: 900, margin: '0 auto' }}>
          <div className="card statCard">
            <div style={{ fontSize: '2.2rem', marginBottom: 8 }}>⚡</div>
            <div className="statValue" style={{ color: 'var(--accent)' }}>{'<'}3 sn</div>
            <div className="statLabel">Ortalama İşlem Süresi</div>
          </div>
          <div className="card statCard">
            <div style={{ fontSize: '2.2rem', marginBottom: 8 }}>🎯</div>
            <div className="statValue" style={{ color: 'var(--success)' }}>%97</div>
            <div className="statLabel">AI Doğruluk Oranı</div>
          </div>
          <div className="card statCard">
            <div style={{ fontSize: '2.2rem', marginBottom: 8 }}>🧾</div>
            <div className="statValue">50+</div>
            <div className="statLabel">Desteklenen Format</div>
          </div>
          <div className="card statCard">
            <div style={{ fontSize: '2.2rem', marginBottom: 8 }}>🔒</div>
            <div className="statValue" style={{ color: 'var(--accent-light)' }}>256-bit</div>
            <div className="statLabel">Şifreleme Standardı</div>
          </div>
        </div>
      </section>

      {/* ────── FEATURES (expanded) ────── */}
      <section className="animate" style={{ animationDelay: '0.5s' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h2 style={{ fontSize: '2.2rem', fontWeight: 900, letterSpacing: '-0.03em' }}>Neden <span style={{ background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Fatura.ai?</span></h2>
          <p className="subtitle" style={{ margin: '12px auto 0' }}>Harcamalarınızı akıllıca yönetmenin en kolay yolu.</p>
        </div>
        <div className="hero" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
          <div className="card featureCard animate" style={{ animationDelay: '0.6s' }}>
            <div className="cardBody" style={{ textAlign: 'center', padding: '40px 32px' }}>
              <div className="featureIcon">🤖</div>
              <h3 style={{ fontWeight: 800, marginBottom: 8, marginTop: 16 }}>AI Destekli Çıkarım</h3>
              <p className="subtitle" style={{ fontSize: '0.95rem', margin: '0 auto' }}>Gemini AI ile fişlerinizden ürün ürün otomatik veri çıkarma.</p>
            </div>
          </div>
          <div className="card featureCard animate" style={{ animationDelay: '0.7s' }}>
            <div className="cardBody" style={{ textAlign: 'center', padding: '40px 32px' }}>
              <div className="featureIcon">📊</div>
              <h3 style={{ fontWeight: 800, marginBottom: 8, marginTop: 16 }}>Görsel Raporlar</h3>
              <p className="subtitle" style={{ fontSize: '0.95rem', margin: '0 auto' }}>Harcama trendlerinizi ve kategorilerinizi anlık takip edin.</p>
            </div>
          </div>
          <div className="card featureCard animate" style={{ animationDelay: '0.8s' }}>
            <div className="cardBody" style={{ textAlign: 'center', padding: '40px 32px' }}>
              <div className="featureIcon">💡</div>
              <h3 style={{ fontWeight: 800, marginBottom: 8, marginTop: 16 }}>Tasarruf Önerileri</h3>
              <p className="subtitle" style={{ fontSize: '0.95rem', margin: '0 auto' }}>AI verilerinizi analiz ederek size özel tasarruf önerileri sunar.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ────── HOW IT WORKS ────── */}
      <section className="animate" style={{ animationDelay: '0.3s' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h2 style={{ fontSize: '2.2rem', fontWeight: 900, letterSpacing: '-0.03em' }}>Nasıl <span style={{ background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Çalışır?</span></h2>
          <p className="subtitle" style={{ margin: '12px auto 0' }}>Sadece 3 adımda harcamalarınızı kontrol altına alın.</p>
        </div>
        <div className="hero" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 32 }}>

          <div className="card animate" style={{ animationDelay: '0.4s', position: 'relative', overflow: 'visible' }}>
            <div style={{ position: 'absolute', top: -18, left: 24, width: 40, height: 40, borderRadius: '50%', background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1.1rem', color: '#fff', boxShadow: '0 4px 20px var(--accent-glow)' }}>1</div>
            <div className="cardBody" style={{ paddingTop: 40 }}>
              <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>📸</div>
              <h3 style={{ fontWeight: 800, marginBottom: 8 }}>Fotoğraf Çekin</h3>
              <p className="subtitle" style={{ fontSize: '0.9rem', margin: 0 }}>Market fişi, fatura ya da herhangi bir harcama belgesinin fotoğrafını çekin veya yükleyin. JPG, PNG, WebP destekleniyor.</p>
            </div>
          </div>

          <div className="card animate" style={{ animationDelay: '0.55s', position: 'relative', overflow: 'visible' }}>
            <div style={{ position: 'absolute', top: -18, left: 24, width: 40, height: 40, borderRadius: '50%', background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1.1rem', color: '#fff', boxShadow: '0 4px 20px var(--accent-glow)' }}>2</div>
            <div className="cardBody" style={{ paddingTop: 40 }}>
              <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>🧠</div>
              <h3 style={{ fontWeight: 800, marginBottom: 8 }}>AI Analiz Etsin</h3>
              <p className="subtitle" style={{ fontSize: '0.9rem', margin: 0 }}>Gemini AI fotoğrafı otomatik olarak analiz eder, ürünleri, fiyatları, KDV&apos;yi ve toplam tutarı çıkarır. Saniyeler içinde biter.</p>
            </div>
          </div>

          <div className="card animate" style={{ animationDelay: '0.7s', position: 'relative', overflow: 'visible' }}>
            <div style={{ position: 'absolute', top: -18, left: 24, width: 40, height: 40, borderRadius: '50%', background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1.1rem', color: '#fff', boxShadow: '0 4px 20px var(--accent-glow)' }}>3</div>
            <div className="cardBody" style={{ paddingTop: 40 }}>
              <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>📈</div>
              <h3 style={{ fontWeight: 800, marginBottom: 8 }}>Raporu Görün</h3>
              <p className="subtitle" style={{ fontSize: '0.9rem', margin: 0 }}>Dashboard&apos;dan aylık harcama trendlerinizi, kategori dağılımını ve AI tasarruf önerilerini takip edin.</p>
            </div>
          </div>

        </div>
      </section>

      {/* ────── DETAILED FEATURE SHOWCASE ────── */}
      <section className="animate" style={{ animationDelay: '0.3s' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h2 style={{ fontSize: '2.2rem', fontWeight: 900, letterSpacing: '-0.03em' }}>Güçlü <span style={{ background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Özellikler</span></h2>
          <p className="subtitle" style={{ margin: '12px auto 0' }}>Her detay düşünülmüş, her ihtiyacınız karşılanmış.</p>
        </div>

        <div className="hero" style={{ alignItems: 'stretch', gap: 24, marginBottom: 24 }}>
          <div className="card glow animate" style={{ animationDelay: '0.4s', flex: 2 }}>
            <div className="cardBody" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="row" style={{ gap: 12, alignItems: 'center' }}>
                <div style={{ fontSize: '2rem' }}>🏷️</div>
                <div>
                  <h3 style={{ fontWeight: 800, margin: 0 }}>Otomatik Kategorilendirme</h3>
                  <p className="subtitle" style={{ margin: '4px 0 0', fontSize: '0.9rem' }}>AI her ürünü doğru kategoriye atar.</p>
                </div>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {['🍎 Gıda', '🏠 Ev', '🚗 Ulaşım', '👕 Giyim', '💊 Sağlık', '📚 Eğitim', '🎮 Eğlence', '🔧 Bakım'].map((cat) => (
                  <span key={cat} className="badge" style={{ background: 'var(--muted-2)', padding: '8px 16px', fontSize: '0.85rem' }}>{cat}</span>
                ))}
              </div>
            </div>
          </div>
          <div className="card animate" style={{ animationDelay: '0.5s', flex: 1 }}>
            <div className="cardBody" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', height: '100%' }}>
              <div className="float" style={{ fontSize: '3rem', marginBottom: 16 }}>🔍</div>
              <h3 style={{ fontWeight: 800, margin: '0 0 8px' }}>Akıllı Arama</h3>
              <p className="subtitle" style={{ margin: 0, fontSize: '0.9rem' }}>Mağaza, kategori veya tarih bazında arayın. İstediğiniz faturayı saniyede bulun.</p>
            </div>
          </div>
        </div>

        <div className="hero" style={{ alignItems: 'stretch', gap: 24 }}>
          <div className="card animate" style={{ animationDelay: '0.6s', flex: 1 }}>
            <div className="cardBody" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', height: '100%' }}>
              <div className="pulse" style={{ fontSize: '3rem', marginBottom: 16 }}>🛡️</div>
              <h3 style={{ fontWeight: 800, margin: '0 0 8px' }}>Gizlilik Öncelikli</h3>
              <p className="subtitle" style={{ margin: 0, fontSize: '0.9rem' }}>Verileriniz sadece size ait. İstediğiniz zaman silebilirsiniz. KVKK uyumlu.</p>
            </div>
          </div>
          <div className="card glow animate" style={{ animationDelay: '0.7s', flex: 2 }}>
            <div className="cardBody" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="row" style={{ gap: 12, alignItems: 'center' }}>
                <div style={{ fontSize: '2rem' }}>📱</div>
                <div>
                  <h3 style={{ fontWeight: 800, margin: 0 }}>Sürükle & Bırak Yükleme</h3>
                  <p className="subtitle" style={{ margin: '4px 0 0', fontSize: '0.9rem' }}>Faturanızı sürükleyip bırakmanız yeterli.</p>
                </div>
              </div>
              <div style={{ padding: 24, border: '2px dashed var(--border)', borderRadius: 16, textAlign: 'center', background: 'var(--muted)' }}>
                <div className="float" style={{ fontSize: '2rem', marginBottom: 8 }}>📤</div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Dosyayı buraya sürükleyin</div>
                <div className="subtitle" style={{ fontSize: '0.8rem' }}>JPG, PNG, WebP • Maks 10MB</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ────── SOCIAL PROOF / TESTIMONIALS ────── */}
      <section className="animate" style={{ animationDelay: '0.3s' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h2 style={{ fontSize: '2.2rem', fontWeight: 900, letterSpacing: '-0.03em' }}>Kullanıcılar Ne <span style={{ background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Diyor?</span></h2>
          <p className="subtitle" style={{ margin: '12px auto 0' }}>Binlerce kullanıcı harcamalarını kontrol altına aldı.</p>
        </div>
        <div className="hero" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>

          <div className="card animate" style={{ animationDelay: '0.4s' }}>
            <div className="cardBody">
              <div className="row" style={{ gap: 12, marginBottom: 16, alignItems: 'center' }}>
                <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', fontWeight: 900, color: '#fff' }}>AY</div>
                <div>
                  <div style={{ fontWeight: 800 }}>Ayşe Yılmaz</div>
                  <div className="subtitle" style={{ fontSize: '0.8rem' }}>Serbest Muhasebeci</div>
                </div>
              </div>
              <p style={{ fontSize: '0.95rem', lineHeight: 1.6, color: 'color-mix(in srgb, var(--foreground) 80%, transparent)', margin: 0 }}>&quot;Market fişlerimi tek tek elle girmekten kurtuldum. AI her şeyi otomatik çıkarıyor, ben sadece kontrol ediyorum. Ayda saatlerce zaman kazanıyorum.&quot;</p>
              <div style={{ marginTop: 16, color: '#f59e0b', letterSpacing: 2 }}>★★★★★</div>
            </div>
          </div>

          <div className="card animate" style={{ animationDelay: '0.55s' }}>
            <div className="cardBody">
              <div className="row" style={{ gap: 12, marginBottom: 16, alignItems: 'center' }}>
                <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'linear-gradient(135deg, #22c55e, #06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', fontWeight: 900, color: '#fff' }}>MK</div>
                <div>
                  <div style={{ fontWeight: 800 }}>Mehmet Kaya</div>
                  <div className="subtitle" style={{ fontSize: '0.8rem' }}>KOBİ Sahibi</div>
                </div>
              </div>
              <p style={{ fontSize: '0.95rem', lineHeight: 1.6, color: 'color-mix(in srgb, var(--foreground) 80%, transparent)', margin: 0 }}>&quot;Fatura.ai harcamalarımda gizli kalıpları ortaya çıkardı. AI önerileri sayesinde aylık %15 tasarruf yapmaya başladım. Harika bir araç!&quot;</p>
              <div style={{ marginTop: 16, color: '#f59e0b', letterSpacing: 2 }}>★★★★★</div>
            </div>
          </div>

          <div className="card animate" style={{ animationDelay: '0.7s' }}>
            <div className="cardBody">
              <div className="row" style={{ gap: 12, marginBottom: 16, alignItems: 'center' }}>
                <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'linear-gradient(135deg, #a855f7, #ec4899)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', fontWeight: 900, color: '#fff' }}>ZD</div>
                <div>
                  <div style={{ fontWeight: 800 }}>Zeynep Demir</div>
                  <div className="subtitle" style={{ fontSize: '0.8rem' }}>Yazılım Mühendisi</div>
                </div>
              </div>
              <p style={{ fontSize: '0.95rem', lineHeight: 1.6, color: 'color-mix(in srgb, var(--foreground) 80%, transparent)', margin: 0 }}>&quot;Sürükle bırak yükleme ve anında analiz mükemmel. Aylık raporlar çok detaylı ve dashboard gerçekten kullanışlı.&quot;</p>
              <div style={{ marginTop: 16, color: '#f59e0b', letterSpacing: 2 }}>★★★★★</div>
            </div>
          </div>

        </div>
      </section>

      {/* ────── FAQ ────── */}
      <section className="animate" style={{ animationDelay: '0.3s' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h2 style={{ fontSize: '2.2rem', fontWeight: 900, letterSpacing: '-0.03em' }}>Sıkça Sorulan <span style={{ background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Sorular</span></h2>
        </div>
        <div className="stack" style={{ gap: 16, maxWidth: 720, margin: '0 auto' }}>
          {[
            { q: 'Fatura.ai ücretsiz mi?', a: 'Evet! Temel özelliklerin tamamı ücretsiz olarak sunulmaktadır. Kayıt olun ve hemen kullanmaya başlayın.' },
            { q: 'Hangi dosya formatları destekleniyor?', a: 'JPG, PNG ve WebP formatındaki fotoğrafları yükleyebilirsiniz. Fotoğrafın net ve okunaklı olması yeterlidir.' },
            { q: 'Verilerim güvende mi?', a: 'Evet. Tüm veriler 256-bit şifreleme ile korunur. Verileriniz sadece size aittir ve istediğiniz zaman silebilirsiniz. KVKK uyumlu.' },
            { q: 'AI ne kadar doğru sonuç veriyor?', a: 'Gemini AI %97 doğruluk oranıyla çalışır. Emin olamadığı alanları "kontrol gerekli" olarak işaretler.' },
            { q: 'Kaç fatura yükleyebilirim?', a: 'Herhangi bir sınır yoktur. İstediğiniz kadar fatura yükleyebilir ve analiz edebilirsiniz.' },
          ].map((faq, i) => (
            <div key={i} className="card animate" style={{ animationDelay: `${0.4 + i * 0.1}s` }}>
              <div className="cardBody" style={{ padding: '24px 28px' }}>
                <div className="row" style={{ gap: 14, alignItems: 'flex-start' }}>
                  <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '0.8rem', color: '#fff', flexShrink: 0 }}>?</div>
                  <div>
                    <div style={{ fontWeight: 800, marginBottom: 6 }}>{faq.q}</div>
                    <p className="subtitle" style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.6 }}>{faq.a}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ────── CTA SECTION ────── */}
      <section className="animate" style={{ animationDelay: '0.3s' }}>
        <div className="card glow" style={{ position: 'relative', overflow: 'hidden' }}>
          {/* Background decoration */}
          <div style={{ position: 'absolute', top: -80, right: -80, width: 250, height: 250, background: 'var(--accent-gradient)', borderRadius: '50%', opacity: 0.06, filter: 'blur(60px)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', bottom: -60, left: -60, width: 200, height: 200, background: 'linear-gradient(135deg, #a855f7, #ec4899)', borderRadius: '50%', opacity: 0.05, filter: 'blur(50px)', pointerEvents: 'none' }} />

          <div className="cardBody" style={{ textAlign: 'center', padding: '60px 40px', position: 'relative' }}>
            <div className="float" style={{ fontSize: '3rem', marginBottom: 16 }}>🚀</div>
            <h2 style={{ fontSize: '2rem', fontWeight: 900, letterSpacing: '-0.02em', marginBottom: 12 }}>Harcamalarınızı <span style={{ background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Kontrol Altına Alın</span></h2>
            <p className="subtitle" style={{ margin: '0 auto 32px', maxWidth: 520, fontSize: '1rem' }}>Ücretsiz hesap oluşturun ve AI destekli fatura yönetiminin gücünü keşfedin. Kredi kartı gerekmez.</p>
            <div className="row" style={{ gap: 16, justifyContent: 'center' }}>
              <Link className="btn btnPrimary glow" href={primaryHref} style={{ padding: '16px 40px', fontSize: '1.05rem' }}>
                Hemen Başla →
              </Link>
              {!session?.user && (
                <Link className="btn" href="/login" style={{ padding: '16px 40px', fontSize: '1.05rem' }}>
                  Giriş Yap
                </Link>
              )}
            </div>
            <div style={{ marginTop: 24, display: 'flex', justifyContent: 'center', gap: 32, flexWrap: 'wrap' }}>
              <div className="subtitle" style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ color: 'var(--success)' }}>✓</span> Ücretsiz
              </div>
              <div className="subtitle" style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ color: 'var(--success)' }}>✓</span> Kredi Kartı Gerekmez
              </div>
              <div className="subtitle" style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ color: 'var(--success)' }}>✓</span> Sınırsız Fatura
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ────── FOOTER ────── */}
      <footer style={{ textAlign: 'center', color: 'color-mix(in srgb, var(--foreground) 25%, transparent)', paddingBottom: 40, fontSize: '0.85rem' }}>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'center', gap: 24, flexWrap: 'wrap' }}>
          <span>🏠 Anasayfa</span>
          <Link href={primaryHref} className="link">Dashboard</Link>
          <Link href="/login" className="link">Giriş</Link>
          <Link href="/register" className="link">Kayıt</Link>
        </div>
        © 2026 Fatura.ai — Powered by Gemini AI
      </footer>
    </div>
  );
}
