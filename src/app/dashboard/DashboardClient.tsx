'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

export type DashboardInvoice = {
    id: string;
    merchantName: string | null;
    invoiceDate: string | null;
    total: number | null;
    currency: string;
    category: string | null;
    status: string;
    needsReview: boolean;
};

export default function DashboardClient({
    currency,
    totalSpend,
    invoiceCount,
    needsReviewCount,
    byCategory,
    byMerchant,
    trend,
    topItems,
    categoryTrend,
    selectedMonth,
    selectedYear,
    recent,
}: {
    currency: string;
    totalSpend: number;
    invoiceCount: number;
    needsReviewCount: number;
    byCategory: { name: string; value: number }[];
    byMerchant: { name: string; value: number }[];
    trend: { month: string; value: number }[];
    topItems: { name: string; value: number }[];
    categoryTrend: ({ month: string } & Record<string, number>)[];
    selectedMonth: number;
    selectedYear: number;
    recent: DashboardInvoice[];
}) {
    const router = useRouter();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [dragging, setDragging] = useState(false);

    // AI Insights state
    const [insights, setInsights] = useState<string | null>(null);
    const [loadingInsights, setLoadingInsights] = useState(false);

    const topMerchants = useMemo(() => byMerchant.slice(0, 8), [byMerchant]);
    const topItemsDisplay = useMemo(() => topItems.slice(0, 10), [topItems]);

    const categoryKeys = useMemo(() => {
        const first = categoryTrend[0];
        if (!first) return [];
        return Object.keys(first).filter((k) => k !== 'month');
    }, [categoryTrend]);

    const palette = ['#6366f1', '#a855f7', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899'];

    const monthOptions = [
        { value: 1, label: 'Ocak' },
        { value: 2, label: 'Şubat' },
        { value: 3, label: 'Mart' },
        { value: 4, label: 'Nisan' },
        { value: 5, label: 'Mayıs' },
        { value: 6, label: 'Haziran' },
        { value: 7, label: 'Temmuz' },
        { value: 8, label: 'Ağustos' },
        { value: 9, label: 'Eylül' },
        { value: 10, label: 'Ekim' },
        { value: 11, label: 'Kasım' },
        { value: 12, label: 'Aralık' },
    ];

    function updateFilter(nextMonth: number, nextYear: number) {
        const qp = new URLSearchParams();
        qp.set('month', String(nextMonth));
        qp.set('year', String(nextYear));
        router.push(`/dashboard?${qp.toString()}`);
    }

    async function onUpload(file: File) {
        setBusy(true);
        setError(null);
        try {
            const fd = new FormData();
            fd.set('file', file);

            const res = await fetch('/api/invoices/upload', {
                method: 'POST',
                body: fd,
            });

            const payload = await res.json().catch(() => null);
            if (!res.ok) {
                const msg = payload?.error || payload?.message || 'UPLOAD_FAILED';
                throw new Error(String(msg));
            }
            router.refresh();
        } catch (e) {
            setError(e instanceof Error ? e.message : 'UPLOAD_FAILED');
        } finally {
            setBusy(false);
        }
    }

    async function generateAIInsights() {
        setLoadingInsights(true);
        setError(null);
        try {
            const res = await fetch(`/api/insights?month=${selectedMonth}&year=${selectedYear}`, {
                method: 'POST',
            });
            const data = await res.json();
            if (data.error) {
                if (data.error === 'NO_DATA') {
                    setInsights('Analiz edilecek fatura bulunamadı.');
                } else {
                    throw new Error(data.error);
                }
            } else {
                setInsights(data.insights);
            }
        } catch (e) {
            setError('AI önerileri oluşturulamadı. Lütfen daha sonra tekrar deneyin.');
        } finally {
            setLoadingInsights(false);
        }
    }

    return (
        <div className="stack" style={{ gap: 32 }}>
            {/* KPI Section */}
            <div className="statsGrid">
                <div className="card statCard animate" style={{ animationDelay: '0.1s' }}>
                    <div style={{ fontSize: '1.8rem', marginBottom: 4 }}>💰</div>
                    <div className="statLabel">Toplam Harcama</div>
                    <div className="statValue" style={{ color: 'var(--accent)' }}>{totalSpend.toFixed(2)} {currency}</div>
                </div>
                <div className="card statCard animate" style={{ animationDelay: '0.15s' }}>
                    <div style={{ fontSize: '1.8rem', marginBottom: 4 }}>🧾</div>
                    <div className="statLabel">Fatura Sayısı</div>
                    <div className="statValue">{invoiceCount}</div>
                </div>
                <div className="card statCard animate" style={{ animationDelay: '0.2s' }}>
                    <div style={{ fontSize: '1.8rem', marginBottom: 4 }}>📊</div>
                    <div className="statLabel">Ortalama Harcama</div>
                    <div className="statValue">{(invoiceCount > 0 ? totalSpend / invoiceCount : 0).toFixed(2)}</div>
                </div>
                <div className="card statCard animate" style={{ animationDelay: '0.25s' }}>
                    <div style={{ fontSize: '1.8rem', marginBottom: 4 }}>🔍</div>
                    <div className="statLabel">Kontrol Gereken</div>
                    <div className="statValue" style={{ color: needsReviewCount > 0 ? 'var(--warning)' : 'var(--success)' }}>{needsReviewCount}</div>
                </div>
            </div>

            <div className="hero" style={{ alignItems: 'stretch' }}>
                <section className="card animate" style={{ animationDelay: '0.3s' }}>
                    <div className="cardBody stack" style={{ height: '100%', justifyContent: 'space-between' }}>
                        <div>
                            <div style={{ fontWeight: 800, fontSize: '1.2rem', marginBottom: '1rem' }}>☁️ Fatura Yükle</div>
                            <div
                                className={`dropZone ${dragging ? 'dropZoneActive' : ''}`}
                                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                                onDragLeave={() => setDragging(false)}
                                onDrop={(e) => {
                                    e.preventDefault();
                                    setDragging(false);
                                    const f = e.dataTransfer.files?.[0];
                                    if (f) void onUpload(f);
                                }}
                                onClick={() => document.getElementById('fileInput')?.click()}
                            >
                                <div className="float" style={{ fontSize: '2.5rem', marginBottom: '1rem', position: 'relative', zIndex: 1 }}>
                                    {busy ? '⏳' : '📤'}
                                </div>
                                <div style={{ fontWeight: 700, position: 'relative', zIndex: 1 }}>{busy ? 'Yükleniyor...' : 'Tıklayın veya Sürükleyin'}</div>
                                <div className="subtitle" style={{ fontSize: '0.82rem', position: 'relative', zIndex: 1 }}>JPG, PNG veya WebP</div>
                                <input
                                    id="fileInput"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    disabled={busy}
                                    onChange={(e) => {
                                        const f = e.target.files?.[0];
                                        if (f) void onUpload(f);
                                        e.currentTarget.value = '';
                                    }}
                                    style={{ display: 'none' }}
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="alert alertError">{error}</div>
                        )}

                        <div className="row" style={{ gap: 12 }}>
                            <div className="field" style={{ flex: 1 }}>
                                <span className="label">Filtrele (Ay)</span>
                                <select
                                    className="input"
                                    value={selectedMonth}
                                    onChange={(e) => updateFilter(parseInt(e.target.value, 10), selectedYear)}
                                >
                                    {monthOptions.map((m) => (
                                        <option key={m.value} value={m.value}>{m.label}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="field" style={{ flex: 1 }}>
                                <span className="label">Yıl</span>
                                <input
                                    className="input"
                                    type="number"
                                    value={selectedYear}
                                    onChange={(e) => {
                                        const v = parseInt(e.target.value || '0', 10);
                                        if (v > 1900 && v < 2100) updateFilter(selectedMonth, v);
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </section>

                <section className="card animate" style={{ animationDelay: '0.35s' }}>
                    <div className="cardBody stack">
                        <div className="row" style={{ justifyContent: 'space-between' }}>
                            <div style={{ fontWeight: 800, fontSize: '1.2rem' }}>🧠 AI Analiz & Öneriler</div>
                            <button
                                className="btn btnPrimary"
                                style={{ padding: '8px 18px', fontSize: '0.85rem' }}
                                onClick={generateAIInsights}
                                disabled={loadingInsights || busy}
                            >
                                {loadingInsights ? <><span className="spinner" /> Analiz Ediliyor...</> : '✨ Yenile'}
                            </button>
                        </div>

                        <div className="insightPanel">
                            {insights ? (
                                <div style={{ whiteSpace: 'pre-wrap' }}>{insights}</div>
                            ) : (
                                <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: 'color-mix(in srgb, var(--foreground) 40%, transparent)' }}>
                                    {loadingInsights ? (
                                        <div className="stack" style={{ gap: 10 }}>
                                            <div className="pulse" style={{ fontSize: '2rem' }}>🧠</div>
                                            <div>AI harcamalarınızı analiz ediyor...</div>
                                        </div>
                                    ) : (
                                        <div className="stack" style={{ gap: 8 }}>
                                            <div style={{ fontSize: '2rem' }}>💡</div>
                                            <div>Aylık harcama alışkanlıklarınız için AI önerileri oluşturun.</div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            </div>

            <div className="hero">
                <section className="card chartCard animate" style={{ animationDelay: '0.4s' }}>
                    <div className="cardBody">
                        <div style={{ fontWeight: 800, fontSize: '1.2rem', marginBottom: '1.5rem' }}>📈 Aylık Trend ({selectedYear})</div>
                        <div style={{ height: 300 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={trend}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} vertical={false} />
                                    <XAxis dataKey="month" stroke="var(--foreground)" opacity={0.4} axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                                    <YAxis stroke="var(--foreground)" opacity={0.4} axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                                    <Tooltip
                                        contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', backdropFilter: 'blur(10px)' }}
                                        itemStyle={{ color: 'var(--accent)' }}
                                    />
                                    <Line type="monotone" dataKey="value" stroke="url(#lineGradient)" strokeWidth={3} dot={{ r: 5, fill: 'var(--accent)', strokeWidth: 2, stroke: 'var(--background)' }} activeDot={{ r: 7, strokeWidth: 0, fill: 'var(--accent-light)' }} />
                                    <defs>
                                        <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                                            <stop offset="0%" stopColor="#6366f1" />
                                            <stop offset="100%" stopColor="#a855f7" />
                                        </linearGradient>
                                    </defs>
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </section>

                <section className="card chartCard animate" style={{ animationDelay: '0.45s' }}>
                    <div className="cardBody">
                        <div style={{ fontWeight: 800, fontSize: '1.2rem', marginBottom: '1.5rem' }}>🥧 Kategori Dağılımı</div>
                        <div style={{ height: 300 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={byCategory} dataKey="value" nameKey="name" innerRadius={65} outerRadius={100} paddingAngle={4} stroke="none">
                                        {byCategory.map((_, index) => (
                                            <Bar key={`cell-${index}`} fill={palette[index % palette.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', backdropFilter: 'blur(10px)' }} />
                                    <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '0.85rem' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </section>
            </div>

            <section className="card animate" style={{ animationDelay: '0.5s' }}>
                <div className="cardBody">
                    <div className="row" style={{ justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                        <div style={{ fontWeight: 800, fontSize: '1.2rem' }}>🕐 Son İşlemler</div>
                        <Link className="btn btnPrimary" href="/invoices" style={{ padding: '6px 18px', fontSize: '0.85rem' }}>Tümünü Gör →</Link>
                    </div>
                    {recent.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                            <div className="float" style={{ fontSize: '2.5rem', marginBottom: 12 }}>📭</div>
                            <div style={{ fontWeight: 600, color: 'color-mix(in srgb, var(--foreground) 40%, transparent)' }}>Henüz fatura yüklenmedi.</div>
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
                                    {recent.map((inv) => (
                                        <tr key={inv.id}>
                                            <td style={{ fontWeight: 700 }}>
                                                <Link href={`/invoices/${inv.id}`} className="link">{inv.merchantName || 'Bilinmiyor'}</Link>
                                            </td>
                                            <td>
                                                {inv.category ? (
                                                    <span className="badge" style={{ background: 'var(--muted-2)' }}>{inv.category}</span>
                                                ) : '—'}
                                            </td>
                                            <td>{inv.invoiceDate || '—'}</td>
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
