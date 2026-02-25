import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { generateInsights } from '@/lib/gemini';

export async function POST(req: Request) {
    const session = await auth();
    if (!session?.user?.id) {
        return new Response(JSON.stringify({ error: 'UNAUTHORIZED' }), {
            status: 401,
            headers: { 'content-type': 'application/json' },
        });
    }

    try {
        const { searchParams } = new URL(req.url);
        const month = searchParams.get('month');
        const year = searchParams.get('year');

        if (!month || !year) {
            return new Response(JSON.stringify({ error: 'MONTH_AND_YEAR_REQUIRED' }), {
                status: 400,
                headers: { 'content-type': 'application/json' },
            });
        }

        const mNum = parseInt(month, 10);
        const yNum = parseInt(year, 10);

        const monthStart = new Date(yNum, mNum - 1, 1);
        const monthEnd = new Date(yNum, mNum, 1);

        const invoices = await prisma.invoice.findMany({
            where: {
                userId: session.user.id,
                status: 'completed',
                invoiceDate: {
                    gte: monthStart,
                    lt: monthEnd,
                },
            },
            include: {
                items: true,
            },
        });

        if (invoices.length === 0) {
            return new Response(JSON.stringify({
                error: 'NO_DATA',
                message: 'Seçili ay için analiz edilecek fatura bulunamadı.'
            }), {
                status: 200,
                headers: { 'content-type': 'application/json' },
            });
        }

        const insights = await generateInsights(
            invoices.map(inv => ({
                merchantName: inv.merchantName,
                total: inv.total,
                category: inv.category,
                invoiceDate: inv.invoiceDate,
                items: inv.items.map(it => ({
                    name: it.name,
                    totalPrice: it.totalPrice,
                    category: it.category
                }))
            })),
            month,
            year
        );

        return new Response(JSON.stringify({ insights }), {
            status: 200,
            headers: { 'content-type': 'application/json' },
        });
    } catch (e) {
        const msg = e instanceof Error ? e.message : 'INSIGHTS_FAILED';
        return new Response(JSON.stringify({ error: msg }), {
            status: 500,
            headers: { 'content-type': 'application/json' },
        });
    }
}
