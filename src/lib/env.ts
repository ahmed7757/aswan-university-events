import { z } from 'zod'

/**
 * Environment validation for the variables the code and Prisma actually read.
 *
 * Server variables must never be exposed to the browser: nothing here is
 * prefixed with NEXT_PUBLIC_, and the public schema is intentionally empty
 * because no public variables are read today. Add public variables to
 * `publicEnvSchema` explicitly if that changes.
 *
 * Build-time vs runtime: `next build` and Prisma generate/migrate evaluate
 * the Prisma schema, so build context also requires DIRECT_URL. At runtime
 * only DB_URL and an auth secret are required; Cloudinary and the cover
 * receipt secret gate optional upload features and stay optional, but a
 * partially configured Cloudinary trio is a configuration error.
 *
 * Error messages name the missing keys only, never their values.
 */

const nonEmpty = z.string().trim().min(1)

const cloudinaryKeys = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'] as const

const serverEnvSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    DB_URL: nonEmpty,
    DIRECT_URL: nonEmpty.optional(),
    // Auth secret aliases: NEXTAUTH_SECRET wins, AUTH_SECRET is the fallback.
    NEXTAUTH_SECRET: nonEmpty.optional(),
    AUTH_SECRET: nonEmpty.optional(),
    CLOUDINARY_CLOUD_NAME: nonEmpty.optional(),
    CLOUDINARY_API_KEY: nonEmpty.optional(),
    CLOUDINARY_API_SECRET: nonEmpty.optional(),
    COVER_RECEIPT_SECRET: nonEmpty.optional(),
  })
  .superRefine((env, context) => {
    if (!env.NEXTAUTH_SECRET && !env.AUTH_SECRET) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['NEXTAUTH_SECRET'],
        message: 'NEXTAUTH_SECRET (or its AUTH_SECRET alias) is required',
      })
    }

    const presentCloudinaryKeys = cloudinaryKeys.filter((key) => env[key])
    if (presentCloudinaryKeys.length > 0 && presentCloudinaryKeys.length < cloudinaryKeys.length) {
      for (const key of cloudinaryKeys) {
        if (!env[key]) {
          context.addIssue({
            code: z.ZodIssueCode.custom,
            path: [key],
            message: `${key} is required when Cloudinary uploads are configured`,
          })
        }
      }
    }
  })
  .transform((env) => ({
    ...env,
    authSecret: env.NEXTAUTH_SECRET ?? env.AUTH_SECRET,
  }))

export type ServerEnv = z.infer<typeof serverEnvSchema>

const publicEnvSchema = z.object({})

export type PublicEnv = z.infer<typeof publicEnvSchema>

export function parsePublicEnv(source: Record<string, string | undefined> = {}): PublicEnv {
  return publicEnvSchema.parse(source)
}

export type EnvContext = 'runtime' | 'build'

export function parseServerEnv(
  source: Record<string, string | undefined> = process.env,
  context: EnvContext = 'runtime',
): ServerEnv {
  const result = serverEnvSchema.safeParse(source)
  const missing: string[] = []

  if (!result.success) {
    for (const issue of result.error.issues) {
      const key = String(issue.path[0] ?? 'environment')
      if (!missing.includes(key)) missing.push(key)
    }
  }

  if (context === 'build' && !source.DIRECT_URL?.trim() && !missing.includes('DIRECT_URL')) {
    missing.push('DIRECT_URL')
  }

  if (missing.length > 0 || !result.success) {
    throw new Error(
      `Missing or invalid required environment variable(s): ${missing.join(', ')}. ` +
        'See .env.example for the expected keys.',
    )
  }

  return result.data
}

let cachedServerEnv: ServerEnv | undefined

export function getServerEnv(): ServerEnv {
  cachedServerEnv ??= parseServerEnv()
  return cachedServerEnv
}

/**
 * Fail fast at server startup with a clear, value-free message. Skipped
 * during `next build` (build inputs are validated in build context) and in
 * tests, which run against fixtures.
 */
export function assertRuntimeEnv(): void {
  if (process.env.NEXT_PHASE === 'phase-production-build') return
  if (process.env.NODE_ENV === 'test') return
  getServerEnv()
}

/** Auth secret with the supported aliases, without forcing full validation. */
export function getAuthSecret(
  source: Record<string, string | undefined> = process.env,
): string | undefined {
  return source.NEXTAUTH_SECRET?.trim() || source.AUTH_SECRET?.trim() || undefined
}
