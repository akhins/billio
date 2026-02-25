import { prisma } from '@/lib/db';
import { hash } from 'bcryptjs';

export async function POST(req: Request) {
    const contentType = req.headers.get('content-type') || '';

    let name: string | null = null;
    let email: string | null = null;
    let password: string | null = null;

    if (contentType.includes('application/json')) {
        const body = await req.json();
        name = body?.name ? String(body.name) : null;
        email = body?.email ? String(body.email) : null;
        password = body?.password ? String(body.password) : null;
    } else {
        const form = await req.formData();
        name = form.get('name') ? String(form.get('name')) : null;
        email = form.get('email') ? String(form.get('email')) : null;
        password = form.get('password') ? String(form.get('password')) : null;
    }

    if (!email || !password) {
        return new Response(JSON.stringify({ error: 'Email ve şifre zorunlu' }), {
            status: 400,
            headers: { 'content-type': 'application/json' },
        });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
        return new Response(JSON.stringify({ error: 'Bu email zaten kayıtlı' }), {
            status: 409,
            headers: { 'content-type': 'application/json' },
        });
    }

    const passwordHash = await hash(password, 10);

    await prisma.user.create({
        data: {
            email,
            passwordHash,
            name,
        },
    });

    return new Response(null, {
        status: 302,
        headers: { location: '/login' },
    });
}
