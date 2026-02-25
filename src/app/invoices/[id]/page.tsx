import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';

import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';

export default async function InvoiceDetailPage({
    params,
}: {
    params: { id: string };
}) {
    const session = await auth();
    if (!session?.user?.id) redirect('/login');

    const inv = await prisma.invoice.findFirst({
        where: { id: params.id, userId: session.user.id },
        include: { items: { orderBy: { totalPrice: 'desc' } } },
    });

    if (!inv) notFound();

    const formattedDate = inv.invoiceDate ? inv.invoiceDate.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Bilinmiyor';

    const fileUrl = inv.fileRef ? `/api/invoices/file?ref=${inv.fileRef}` : null;

    // Confidence bar
    const confidence = inv.confidence ?? 0;
    const confPercent = Math.round(confidence * 100);
    const confColor = confPercent >= 80 ? 'var(--success)' : confPercent >= 50 ? 'var(--warning)' : 'var(--danger)';

    return (
        <div className="animate">
            <header style={{ marginBottom: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
                <div>
                    <h1 className="title" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{inv.merchantName || 'Fatura Detayı'}</h1>
                    <p className="subtitle">{formattedDate} • {inv.category || 'Kategorize edilmemiş'}</p>
                </div>
                <div className="row" style={{ gap: 12 }}>
                    <Link className="btn" href="/invoices">← Listeye Dön</Link>
                    {fileUrl && (
                        <a className="btn btnPrimary" href={fileUrl} target="_blank" rel="noreferrer">📄 Görüntüle</a>
                    )}
                </div>
            </header>

            {inv.needsReview && (
                <div className="alert alertError animate" style={{ marginBottom: 32, animationDelay: '0.1s' }}>
                    <span style={{ fontSize: '1.5rem' }}>⚠️</span>
                    <div>
                        <div style={{ fontWeight: 800 }}>Kontrol Gerekli</div>
                        <div style={{ opacity: 0.8, fontSize: '0.85rem' }}>AI verileri çıkarırken bazı alanlardan emin olamadı. Lütfen kontrol edin.</div>
                    </div>
                </div>
            )}

            <div className="hero" style={{ alignItems: 'stretch', marginBottom: 32 }}>
                <section className="card animate" style={{ animationDelay: '0.15s' }}>
                    <div className="cardBody stack">
                        <div style={{ fontWeight: 800, fontSize: '1.2rem' }}>📋 Fatura Bilgileri</div>
                        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            <div className="field">
                                <span className="label">İşletme</span>
                                <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>{inv.merchantName || '—'}</div>
                            </div>
                            <div className="field">
                                <span className="label">Kategori</span>
                                <div>{inv.category ? <span className="badge" style={{ background: 'var(--muted-2)' }}>{inv.category}</span> : '—'}</div>
                            </div>
                            <div className="field">
                                <span className="label">Tarih</span>
                                <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>{formattedDate}</div>
                            </div>
                            <div className="field">
                                <span className="label">Toplam Tutar</span>
                                <div style={{ fontSize: '1.3rem', fontWeight: 900, color: 'var(--accent)' }}>{(inv.total ?? 0).toFixed(2)} {inv.currency}</div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="card animate" style={{ animationDelay: '0.25s' }}>
                    <div className="cardBody stack">
                        <div style={{ fontWeight: 800, fontSize: '1.2rem' }}>🧾 Vergi & Detay</div>
                        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            <div className="field">
                                <span className="label">KDV Toplamı</span>
                                <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>{(inv.tax ?? 0).toFixed(2)} {inv.currency}</div>
                            </div>
                            <div className="field">
                                <span className="label">Para Birimi</span>
                                <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>{inv.currency}</div>
                            </div>
                            <div className="field">
                                <span className="label">Durum</span>
                                <div>
                                    <span className={`badge ${inv.status === 'completed' ? (inv.needsReview ? 'badgeWarning' : 'badgeSuccess') : 'badgeDanger'}`}>
                                        {inv.status === 'completed' ? (inv.needsReview ? 'Kontrol Gerek' : 'Tamamlandı') : inv.status}
                                    </span>
                                </div>
                            </div>
                            <div className="field">
                                <span className="label">AI Güven Skoru</span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <div style={{ flex: 1, height: 8, background: 'var(--muted-2)', borderRadius: 999, overflow: 'hidden' }}>
                                        <div style={{ width: `${confPercent}%`, height: '100%', background: confColor, borderRadius: 999, transition: 'width 1s ease' }} />
                                    </div>
                                    <span style={{ fontWeight: 800, fontSize: '0.85rem', color: confColor }}>{confPercent}%</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            <section className="card animate" style={{ animationDelay: '0.35s' }}>
                <div className="cardBody">
                    <div style={{ fontWeight: 800, fontSize: '1.2rem', marginBottom: '1.5rem' }}>🛒 Kalem Detayları</div>
                    {inv.items.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                            <div className="float" style={{ fontSize: '2.5rem', marginBottom: 12 }}>📭</div>
                            <div style={{ fontWeight: 600, color: 'color-mix(in srgb, var(--foreground) 40%, transparent)' }}>Kalem bilgisi bulunamadı.</div>
                        </div>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table>
                                <thead>
                                    <tr>
                                        <th>Ürün/Hizmet</th>
                                        <th>Kategori</th>
                                        <th style={{ textAlign: 'right' }}>Miktar</th>
                                        <th style={{ textAlign: 'right' }}>Birim Fiyat</th>
                                        <th style={{ textAlign: 'right' }}>Toplam</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {inv.items.map((it) => (
                                        <tr key={it.id}>
                                            <td style={{ fontWeight: 700 }}>{it.name}</td>
                                            <td>
                                                <span className="badge" style={{ background: 'var(--muted-2)' }}>{it.category || '—'}</span>
                                            </td>
                                            <td style={{ textAlign: 'right' }}>{(it.qty ?? 1).toFixed(0)}</td>
                                            <td style={{ textAlign: 'right' }}>{(it.unitPrice ?? 0).toFixed(2)}</td>
                                            <td style={{ textAlign: 'right', fontWeight: 800 }}>{(it.totalPrice ?? 0).toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </section>

            {inv.rawText && (
                <section className="card animate" style={{ marginTop: 32, animationDelay: '0.45s' }}>
                    <div className="cardBody">
                        <div style={{ fontWeight: 800, fontSize: '1.2rem', marginBottom: '1rem' }}>📝 Ham Metin (OCR)</div>
                        <pre style={{
                            background: 'var(--muted)',
                            padding: '20px',
                            borderRadius: '12px',
                            fontSize: '0.8rem',
                            whiteSpace: 'pre-wrap',
                            maxHeight: '300px',
                            overflowY: 'auto',
                            color: 'color-mix(in srgb, var(--foreground) 70%, transparent)',
                            border: '1px solid var(--border)',
                        }}>
                            {inv.rawText}
                        </pre>
                    </div>
                </section>
            )}
        </div>
    );
}
