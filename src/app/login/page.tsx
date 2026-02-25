import { signIn } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';

export default async function LoginPage({
    searchParams,
}: {
    searchParams?: { error?: string; callbackUrl?: string };
}) {
    const session = await auth();
    if (session?.user) {
        redirect('/dashboard');
    }

    const error = searchParams?.error;
    const callbackUrl = searchParams?.callbackUrl;

    return (
        <div className="animate" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 150px)' }}>
            <section className="card glow" style={{ maxWidth: 480, width: '100%', position: 'relative' }}>
                {/* Decorative gradient blur */}
                <div style={{ position: 'absolute', top: -60, right: -60, width: 160, height: 160, background: 'var(--accent-gradient)', borderRadius: '50%', opacity: 0.06, filter: 'blur(50px)', pointerEvents: 'none' }} />

                <div className="cardBody" style={{ position: 'relative' }}>
                    <div style={{ textAlign: 'center', marginBottom: 32 }}>
                        <div className="float" style={{ fontSize: '3rem', marginBottom: 12 }}>🔐</div>
                        <h1 className="title" style={{ fontSize: '2.2rem', marginBottom: '0.5rem' }}>Geri Geldiniz</h1>
                        <p className="subtitle" style={{ margin: '0 auto' }}>Fatura.ai hesabınıza giriş yapın.</p>
                    </div>

                    {error && (
                        <div className="alert alertError" style={{ marginBottom: '1.5rem' }}>
                            <span>⚠️</span> Email veya şifre hatalı. Lütfen tekrar deneyin.
                        </div>
                    )}

                    <form
                        action={async (formData) => {
                            'use server';
                            const email = String(formData.get('email') || '');
                            const password = String(formData.get('password') || '');
                            const cb = String(formData.get('callbackUrl') || '');
                            const redirectTo = cb && cb !== 'null' && cb !== 'undefined' ? cb : '/dashboard';

                            try {
                                await signIn('credentials', {
                                    email,
                                    password,
                                    redirectTo,
                                });
                            } catch {
                                const qp = new URLSearchParams({ error: 'CredentialsSignin' });
                                if (cb) qp.set('callbackUrl', cb);
                                redirect(`/login?${qp.toString()}`);
                            }
                        }}
                        className="stack"
                    >
                        <input type="hidden" name="callbackUrl" value={callbackUrl || ''} />
                        <div className="field">
                            <span className="label">Email Adresi</span>
                            <input className="input" name="email" type="email" placeholder="ornek@email.com" autoComplete="email" required />
                        </div>

                        <div className="field">
                            <span className="label">Şifre</span>
                            <input className="input" name="password" type="password" placeholder="••••••••" autoComplete="current-password" required />
                        </div>

                        <button className="btn btnPrimary" type="submit" style={{ marginTop: '0.5rem', padding: '14px' }}>Giriş Yap →</button>
                    </form>

                    <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.875rem' }}>
                        <span style={{ color: 'color-mix(in srgb, var(--foreground) 50%, transparent)' }}>Hesabınız yok mu? </span>
                        <a className="link" href="/register" style={{ fontWeight: 700 }}>Hemen kayıt olun</a>
                    </div>
                </div>
            </section>
        </div>
    );
}
