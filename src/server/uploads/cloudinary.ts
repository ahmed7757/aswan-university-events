import 'server-only'
import { v2 as cloudinary } from 'cloudinary'
import { parseServerEnv } from '@/lib/env'

export const COVER_UPLOAD_FOLDER = 'aswan-university-events/covers'

type CloudinaryConfig = {
  cloud_name: string
  api_key: string
  api_secret: string
}

export function getCloudinaryConfig(): CloudinaryConfig | null {
  if (
    !process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
    !process.env.CLOUDINARY_API_KEY?.trim() &&
    !process.env.CLOUDINARY_API_SECRET?.trim()
  ) {
    return null
  }

  // Partial configuration fails here naming the missing keys, not values.
  const env = parseServerEnv()
  const cloud_name = env.CLOUDINARY_CLOUD_NAME!
  const api_key = env.CLOUDINARY_API_KEY!
  const api_secret = env.CLOUDINARY_API_SECRET!

  return { cloud_name, api_key, api_secret }
}

export function configureCloudinary(): CloudinaryConfig | null {
  const config = getCloudinaryConfig()

  if (config) {
    cloudinary.config(config)
  }

  return config
}

export function uploadCover(buffer: Buffer, publicId: string) {
  const config = configureCloudinary()

  if (!config) {
    return null
  }

  return new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: COVER_UPLOAD_FOLDER,
        public_id: publicId,
        resource_type: 'image',
        overwrite: false,
        invalidate: false,
      },
      (error, result) => {
        if (error || !result?.secure_url || !result.public_id) {
          reject(error ?? new Error('Cloudinary returned an incomplete upload result'))
          return
        }

        resolve({ secure_url: result.secure_url, public_id: result.public_id })
      },
    )

    stream.end(buffer)
  })
}
