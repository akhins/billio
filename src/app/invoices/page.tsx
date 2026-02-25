import Link from 'next/link';
import { redirect } from 'next/navigation';

import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';

import { Prisma } from '@prisma/client';

export default async function InvoicesPage({
    searchParams,
}: {
    searchParams?: Promise<{ q?: string; status?: string }>;
}) {
    const session = await auth();
    if (!session?.user?.id) redirect('/login');

    const sp = await searchParams;
    const query = (sp?.q || '').trim();
    const status = (sp?.status || '').trim();

    const where: Prisma.InvoiceWhereInput = {
        userId: session.user.id,
    };

    if (query) {
        where.OR = [
            { merchantName: { contains: query } },
            { category: { contains: query } },
        ];
    }

    if (status) {
        if (status === 'review') {
            where.needsReview = true;
            where.status = 'completed';
        } else {
            where.status = status as any;
        }
    }

    const invoices = await prisma.invoice.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: 100,
    });

    return (
        <div className="animate">
            <header style={{ marginBottom: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
                <div>
                    <h1 className="title" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
                        📋 Faturalarım
                    </h1>
                    <p className="subtitle">Tüm yüklenen belgeler ve extraction sonuçları.</p>
                </div>
                <Link className="btn btnPrimary" href="/dashboard">← Dashboard</Link>
            </header>

            <section className="card animate" style={{ marginBottom: 32, animationDelay: '0.1s' }}>
                <div className="cardBody">
                    <form className="row" style={{ gap: 16 }}>
                        <div className="field" style={{ flex: 3 }}>
                            <span className="label">🔍 Arama</span>
                            <input
                                className="input"
                                name="q"
                                defaultValue={query}
                                placeholder="Mağaza veya kategori..."
                            />
                        </div>
                        <div className="field" style={{ flex: 1 }}>
                            <span className="label">Durum</span>
                            <select className="input" name="status" defaultValue={status}>
                                <option value="">Tümü</option>
                                <option value="completed">Tamamlandı</option>
                                <option value="review">Kontrol Gerek</option>
                                <option value="processing">İşleniyor</option>
                                <option value="failed">Başarısız</option>
                            </select>
                        </div>
                        <div className="field" style={{ display: 'flex', alignItems: 'flex-end' }}>
                            <button className="btn btnPrimary" type="submit">Filtrele</button>
                        </div>
                    </form>
                </div>
            </section>

            <section className="card animate" style={{ animationDelay: '0.2s' }}>
                <div className="cardBody">
                    {invoices.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                            <div className="float" style={{ fontSize: '3rem', marginBottom: 16 }}>📭</div>
                            <div style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: 8 }}>Fatura bulunamadı</div>
                            <p className="subtitle" style={{ fontSize: '0.9rem', margin: '0 auto' }}>Filtreleri değiştirin veya yeni bir fatura yükleyin.</p>
                        </div>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table>
                                <thead>
                                    <tr>
                                        <th>İşletme</th>
                                        <th>Kategori</th>
                                        <th>Tarih</th>
                                        <th>Tutar</th>
                                        <th>Durum</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {invoices.map((inv) => (
                                        <tr key={inv.id}>
                                            <td style={{ fontWeight: 700 }}>
                                                <Link className="link" href={`/invoices/${inv.id}`}>
                                                    {inv.merchantName || 'Bilinmiyor'}
                                                </Link>
                                            </td>
                                            <td>
                                                {inv.category ? (
                                                    <span className="badge" style={{ background: 'var(--muted-2)' }}>{inv.category}</span>
                                                ) : '—'}
                                            </td>
                                            <td>{inv.invoiceDate ? inv.invoiceDate.toLocaleDateString('tr-TR') : '—'}</td>
                                            <td style={{ fontWeight: 800 }}>{(inv.total ?? 0).toFixed(2)} {inv.currency}</td>
                                            <td>
                                                {inv.status === 'completed' ? (
                                                    inv.needsReview ? (
                                                        <span className="badge badgeWarning">Kontrol Gerek</span>
                                                    ) : (
                                                        <span className="badge badgeSuccess">Tamamlandı</span>
                                                    )
                                                ) : inv.status === 'processing' ? (
                                                    <span className="badge" style={{ background: 'var(--muted-2)' }}>İşleniyor</span>
                                                ) : (
                                                    <span className="badge badgeDanger">Başarısız</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
