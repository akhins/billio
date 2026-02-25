import { writeFile, mkdir, unlink } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';
const MAX_FILE_SIZE = (parseInt(process.env.MAX_FILE_SIZE_MB || '10') || 10) * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

export interface UploadResult {
    fileRef: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
    base64: string;
}

export interface UploadError {
    error: string;
    code: 'FILE_TOO_LARGE' | 'INVALID_TYPE' | 'UPLOAD_FAILED';
}

export async function saveUpload(
    file: File
): Promise<UploadResult | UploadError> {
    // Validate type
    if (!ALLOWED_TYPES.includes(file.type)) {
        return {
            error: `Desteklenmeyen dosya formatı: ${file.type}. Desteklenen formatlar: JPG, PNG, WebP, PDF`,
            code: 'INVALID_TYPE',
        };
    }

    // Validate size
    if (file.size > MAX_FILE_SIZE) {
        return {
            error: `Dosya boyutu çok büyük (${(file.size / 1024 / 1024).toFixed(1)} MB). Maksimum: ${MAX_FILE_SIZE / 1024 / 1024} MB`,
            code: 'FILE_TOO_LARGE',
        };
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = buffer.toString('base64');

    // Generate unique filename
    const ext = path.extname(file.name) || '.jpg';
    const uniqueName = `${uuidv4()}${ext}`;
    const uploadDir = path.resolve(UPLOAD_DIR);

    if (!existsSync(uploadDir)) {
        await mkdir(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, uniqueName);

    try {
        await writeFile(filePath, buffer);
    } catch {
        return {
            error: 'Dosya kaydedilemedi. Lütfen tekrar deneyin.',
            code: 'UPLOAD_FAILED',
        };
    }

    return {
        fileRef: uniqueName,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        base64,
    };
}

export async function deleteUpload(fileRef: string): Promise<void> {
    const filePath = path.join(path.resolve(UPLOAD_DIR), fileRef);
    try {
        if (existsSync(filePath)) {
            await unlink(filePath);
        }
    } catch {
        console.error(`Failed to delete file: ${fileRef}`);
    }
}

export function getFilePath(fileRef: string): string {
    return path.join(path.resolve(UPLOAD_DIR), fileRef);
}
