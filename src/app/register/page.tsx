import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function RegisterPage() {
    const session = await auth();
    if (session?.user) {
        redirect('/dashboard');
    }

    return (
        <div className="animate" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 150px)' }}>
            <section className="card glow" style={{ maxWidth: 480, width: '100%', position: 'relative' }}>
                {/* Decorative gradient blur */}
                <div style={{ position: 'absolute', top: -60, left: -60, width: 160, height: 160, background: 'var(--accent-gradient)', borderRadius: '50%', opacity: 0.06, filter: 'blur(50px)', pointerEvents: 'none' }} />

                <div className="cardBody" style={{ position: 'relative' }}>
                    <div style={{ textAlign: 'center', marginBottom: 32 }}>
                        <div className="float" style={{ fontSize: '3rem', marginBottom: 12 }}>🚀</div>
                        <h1 className="title" style={{ fontSize: '2.2rem', marginBottom: '0.5rem' }}>Hesap Oluştur</h1>
                        <p className="subtitle" style={{ margin: '0 auto' }}>Fatura.ai dünyasına hoş geldiniz.</p>
                    </div>

                    <form
                        method="post"
                        action="/api/register"
                        className="stack"
                    >
                        <div className="field">
                            <span className="label">Ad Soyad</span>
                            <input className="input" name="name" type="text" placeholder="John Doe" autoComplete="name" />
                        </div>

                        <div className="field">
                            <span className="label">Email Adresi</span>
                            <input className="input" name="email" type="email" placeholder="ornek@email.com" autoComplete="email" required />
                        </div>

                        <div className="field">
                            <span className="label">Şifre</span>
                            <input className="input" name="password" type="password" placeholder="••••••••" autoComplete="new-password" minLength={6} required />
                        </div>

                        <button className="btn btnPrimary" type="submit" style={{ marginTop: '0.5rem', padding: '14px' }}>Kayıt Ol →</button>
                    </form>

                    <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.875rem' }}>
                        <span style={{ color: 'color-mix(in srgb, var(--foreground) 50%, transparent)' }}>Zaten hesabınız var mı? </span>
                        <a className="link" href="/login" style={{ fontWeight: 700 }}>Giriş yap</a>
                    </div>
                </div>
            </section>
        </div>
    );
}
