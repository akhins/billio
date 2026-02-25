import { auth } from '@/lib/auth';
import { categorizeInvoice } from '@/lib/categorizer';
import { prisma } from '@/lib/db';
import { extractInvoice } from '@/lib/gemini';
import { saveUpload } from '@/lib/uploader';

export async function POST(req: Request) {
    const session = await auth();
    if (!session?.user?.id) {
        return new Response(JSON.stringify({ error: 'UNAUTHORIZED' }), {
            status: 401,
            headers: { 'content-type': 'application/json' },
        });
    }

    const form = await req.formData();
    const file = form.get('file');

    if (!(file instanceof File)) {
        return new Response(JSON.stringify({ error: 'FILE_REQUIRED' }), {
            status: 400,
            headers: { 'content-type': 'application/json' },
        });
    }

    if (file.type === 'application/pdf') {
        return new Response(JSON.stringify({ error: 'PDF_NOT_SUPPORTED_YET' }), {
            status: 400,
            headers: { 'content-type': 'application/json' },
        });
    }

    const created = await prisma.invoice.create({
        data: {
            userId: session.user.id,
            status: 'processing',
            fileName: file.name,
            fileSize: file.size,
            mimeType: file.type,
        },
        select: { id: true },
    });

    try {
        const uploadRes = await saveUpload(file);
        if ('code' in uploadRes) {
            await prisma.invoice.update({
                where: { id: created.id },
                data: {
                    status: 'failed',
                    errorMessage: uploadRes.error,
                },
            });

            return new Response(JSON.stringify(uploadRes), {
                status: 400,
                headers: { 'content-type': 'application/json' },
            });
        }

        const extracted = await extractInvoice(uploadRes.base64, uploadRes.mimeType);
        const category = categorizeInvoice(extracted.merchantName, extracted.items);

        const invoiceDate = extracted.invoiceDate ? new Date(extracted.invoiceDate) : null;

        await prisma.invoice.update({
            where: { id: created.id },
            data: {
                status: 'completed',
                merchantName: extracted.merchantName,
                invoiceDate,
                currency: extracted.currency || 'TRY',
                total: extracted.total,
                tax: extracted.tax,
                paymentMethod: extracted.paymentMethod,
                category,
                confidence: extracted.confidence,
                rawText: extracted.rawText,
                parsedJson: JSON.stringify(extracted),
                needsReview: extracted.needsReview,
                fileRef: uploadRes.fileRef,
                fileName: uploadRes.fileName,
                fileSize: uploadRes.fileSize,
                mimeType: uploadRes.mimeType,
            },
        });

        if (extracted.items.length > 0) {
            await prisma.invoiceItem.createMany({
                data: extracted.items.map((it) => ({
                    invoiceId: created.id,
                    name: it.name,
                    qty: it.qty,
                    unitPrice: it.unitPrice,
                    totalPrice: it.totalPrice,
                    confidence: it.confidence,
                })),
            });
        }

        return new Response(
            JSON.stringify({
                id: created.id,
                status: 'completed',
                needsReview: extracted.needsReview,
                confidence: extracted.confidence,
            }),
            {
                status: 200,
                headers: { 'content-type': 'application/json' },
            }
        );
    } catch (e) {
        const msg = e instanceof Error ? e.message : 'UNKNOWN_ERROR';
        await prisma.invoice.update({
            where: { id: created.id },
            data: {
                status: 'failed',
                errorMessage: msg,
            },
        });

        return new Response(JSON.stringify({ error: msg }), {
            status: 500,
            headers: { 'content-type': 'application/json' },
        });
    }
}
