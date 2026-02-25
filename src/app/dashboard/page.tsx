import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import DashboardClient, { type DashboardInvoice } from './DashboardClient';

function parsePositiveInt(v: string | undefined, fallback: number) {
    const n = v ? parseInt(v, 10) : NaN;
    return Number.isFinite(n) && n > 0 ? n : fallback;
}

export default async function DashboardPage({
    searchParams,
}: {
    searchParams?: Promise<{ month?: string; year?: string }>;
}) {
    const params = await searchParams;
    const session = await auth();

    if (!session?.user) {
        redirect('/login?callbackUrl=%2Fdashboard');
    }

    const userId = session.user.id;

    const now = new Date();
    const selectedMonth = parsePositiveInt(params?.month, now.getMonth() + 1);
    const selectedYear = parsePositiveInt(params?.year, now.getFullYear());

    const monthStart = new Date(selectedYear, selectedMonth - 1, 1);
    const monthEnd = new Date(selectedYear, selectedMonth, 1);

    const completedWhere = {
        userId,
        status: 'completed',
        invoiceDate: {
            gte: monthStart,
            lt: monthEnd,
        },
    } as const;

    const yearStart = new Date(selectedYear, 0, 1);
    const yearEnd = new Date(selectedYear + 1, 0, 1);

    const [invoiceCount, sumAgg, byCategoryAgg, byMerchantAgg, recentAgg, yearInvoices, monthItems, needsReviewCount] = await Promise.all([
        prisma.invoice.count({ where: completedWhere }),
        prisma.invoice.aggregate({
            where: completedWhere,
            _sum: { total: true },
        }),
        prisma.invoice.groupBy({
            by: ['category'],
            where: completedWhere,
            _sum: { total: true },
            orderBy: { _sum: { total: 'desc' } },
        }),
        prisma.invoice.groupBy({
            by: ['merchantName'],
            where: completedWhere,
            _sum: { total: true },
            orderBy: { _sum: { total: 'desc' } },
        }),
        prisma.invoice.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: 10,
            select: {
                id: true,
                merchantName: true,
                invoiceDate: true,
                total: true,
                currency: true,
                category: true,
                status: true,
                needsReview: true,
            },
        }),
        prisma.invoice.findMany({
            where: {
                userId,
                status: 'completed',
                invoiceDate: {
                    gte: yearStart,
                    lt: yearEnd,
                },
            },
            select: {
                invoiceDate: true,
                total: true,
                category: true,
            },
        }),
        prisma.invoiceItem.findMany({
            where: {
                invoice: {
                    userId,
                    status: 'completed',
                    invoiceDate: {
                        gte: monthStart,
                        lt: monthEnd,
                    },
                },
            },
            select: {
                name: true,
                totalPrice: true,
            },
        }),
        prisma.invoice.count({
            where: {
                userId,
                needsReview: true,
                status: 'completed'
            }
        })
    ]);

    const totalSpend = sumAgg._sum.total ?? 0;
    const currency = recentAgg.find((r) => r.currency)?.currency ?? 'TRY';

    const byCategory = byCategoryAgg
        .map((row) => ({
            name: row.category || 'Diğer',
            value: row._sum.total ?? 0,
        }))
        .filter((x) => x.value > 0);

    const byMerchant = byMerchantAgg
        .map((row) => ({
            name: row.merchantName || 'Bilinmiyor',
            value: row._sum.total ?? 0,
        }))
        .filter((x) => x.value > 0);

    const recent: DashboardInvoice[] = recentAgg.map((inv) => ({
        id: inv.id,
        merchantName: inv.merchantName,
        invoiceDate: inv.invoiceDate ? inv.invoiceDate.toISOString().slice(0, 10) : null,
        total: inv.total,
        currency: inv.currency,
        category: inv.category,
        status: inv.status,
        needsReview: inv.needsReview,
    }));

    const monthLabels = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
    const monthTotals = Array.from({ length: 12 }, () => 0);
    for (const inv of yearInvoices) {
        if (!inv.invoiceDate) continue;
        const m = inv.invoiceDate.getMonth();
        monthTotals[m] += inv.total ?? 0;
    }
    const trend = monthTotals.map((value, idx) => ({ month: monthLabels[idx], value }));

    // Top items (selected month)
    const itemTotals = new Map<string, number>();
    for (const it of monthItems) {
        const key = (it.name || '').trim().toLowerCase();
        if (!key) continue;
        const prev = itemTotals.get(key) ?? 0;
        itemTotals.set(key, prev + (it.totalPrice ?? 0));
    }
    const topItems = Array.from(itemTotals.entries())
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 10);

    // Category trend (selected year)
    const categoryYearTotals = new Map<string, number>();
    for (const inv of yearInvoices) {
        const cat = (inv.category || 'Diğer').trim();
        const prev = categoryYearTotals.get(cat) ?? 0;
        categoryYearTotals.set(cat, prev + (inv.total ?? 0));
    }
    const topCategories = Array.from(categoryYearTotals.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([cat]) => cat);

    const categoryTrend = monthLabels.map((m) => {
        const row: Record<string, string | number> = { month: m };
        for (const c of topCategories) row[c] = 0;
        row['Diğer'] = 0;
        return row;
    });

    for (const inv of yearInvoices) {
        if (!inv.invoiceDate) continue;
        const monthIdx = inv.invoiceDate.getMonth();
        const cat = (inv.category || 'Diğer').trim();
        const bucket = topCategories.includes(cat) ? cat : 'Diğer';
        const prev = Number(categoryTrend[monthIdx][bucket] || 0);
        categoryTrend[monthIdx][bucket] = prev + (inv.total ?? 0);
    }

    return (
        <div className="animate">
            <header style={{ marginBottom: 32 }}>
                <h1 className="title" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Dashboard</h1>
                <p className="subtitle">Hoş geldin, <span style={{ color: 'var(--foreground)', fontWeight: 700 }}>{session.user.name || session.user.email}</span></p>
            </header>

            <DashboardClient
                currency={currency}
                totalSpend={totalSpend}
                invoiceCount={invoiceCount}
                needsReviewCount={needsReviewCount}
                byCategory={byCategory}
                byMerchant={byMerchant}
                trend={trend}
                topItems={topItems}
                categoryTrend={categoryTrend as ({ month: string } & Record<string, number>)[]}
                selectedMonth={selectedMonth}
                selectedYear={selectedYear}
                recent={recent}
            />
        </div>
    );
}
