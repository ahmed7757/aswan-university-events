import { NextResponse } from 'next/server'
import { randomUUID } from 'node:crypto'
import { AuthError, requireActor } from '@/server/auth/actor'
import { createCoverReceipt, isCoverReceiptConfigured } from '@/server/uploads/cover-receipt'
import { uploadCover } from '@/server/uploads/cloudinary'
import { adminErrorResponse, handleAdminRouteError } from '@/server/http/errors'


const MAX_FILE_SIZE = 5 * 1024 * 1024
const privateHeaders = { 'Cache-Control': 'no-store' }

function errorResponse(code: string, message: string, status: number) {
  return adminErrorResponse(code, message, status, privateHeaders)
}

function hasSignature(bytes: Uint8Array, type: string) {
  if (type === 'image/jpeg') {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
  }

  if (type === 'image/png') {
    return bytes.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((value, index) => bytes[index] === value)
  }

  return type === 'image/webp' && bytes.length >= 12 &&
    Buffer.from(bytes.slice(0, 4)).toString('ascii') === 'RIFF' &&
    Buffer.from(bytes.slice(8, 12)).toString('ascii') === 'WEBP'
}

export async function POST(request: Request) {
  try {
    const actor = await requireActor(['PLATFORM_ADMIN', 'FACULTY_OFFICER'])

    if (actor.role === 'FACULTY_OFFICER' && !actor.facultyId) {
      throw new AuthError(403, 'غير مسموح')
    }

    const formData = await request.formData()
    const files = formData.getAll('file')

    if (files.length !== 1 || !(files[0] instanceof File)) {
      return errorResponse('VALIDATION_ERROR', 'يرجى اختيار صورة واحدة', 400)
    }

    const file = files[0]
    const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])

    if (!allowedTypes.has(file.type)) {
      return errorResponse('VALIDATION_ERROR', 'نوع الصورة غير مدعوم', 400)
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return errorResponse('VALIDATION_ERROR', 'يجب ألا يتجاوز حجم الصورة 5 ميجابايت', 400)
    }

    const buffer = Buffer.from(await file.arrayBuffer())

    if (!hasSignature(buffer, file.type)) {
      return errorResponse('VALIDATION_ERROR', 'محتوى الصورة غير صالح', 400)
    }

    if (!isCoverReceiptConfigured()) {
      return errorResponse('UPLOAD_UNAVAILABLE', 'إيصال رفع الصورة غير مهيأ حالياً', 503)
    }

    const uploaded = await uploadCover(buffer, randomUUID())

    if (!uploaded) {
      return errorResponse('UPLOAD_UNAVAILABLE', 'رفع الصور غير مهيأ حالياً', 503)
    }

    const receipt = createCoverReceipt({
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
      userId: actor.id,
      facultyId: (actor.role === 'FACULTY_OFFICER' ? actor.facultyId : String(formData.get('facultyId') || '')) ?? '',
    })

    if (!receipt) {
      return errorResponse('UPLOAD_UNAVAILABLE', 'إيصال رفع الصورة غير مهيأ حالياً', 503)
    }

    return NextResponse.json({ receipt }, { headers: privateHeaders })
  } catch (error) {
    return handleAdminRouteError(error, {
      headers: privateHeaders,
      logMessage: 'Error uploading cover:',
      unexpected: { code: 'UPLOAD_FAILED', message: 'تعذر رفع الصورة', status: 502 },
    })
  }
}
