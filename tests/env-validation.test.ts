declare const describe: any
declare const it: any
declare const expect: any

import { getAuthSecret, parsePublicEnv, parseServerEnv } from '@/lib/env'

const runtimeEnv = {
  NODE_ENV: 'production',
  DB_URL: 'postgresql://user:placeholder@localhost:5432/db',
  NEXTAUTH_SECRET: 'placeholder-secret',
}

describe('server environment validation', () => {
  it('accepts the required runtime variables', () => {
    const env = parseServerEnv(runtimeEnv)
    expect(env.DB_URL).toBe(runtimeEnv.DB_URL)
    expect(env.authSecret).toBe('placeholder-secret')
  })

  it('accepts the AUTH_SECRET alias', () => {
    const { NEXTAUTH_SECRET, ...rest } = runtimeEnv
    const env = parseServerEnv({ ...rest, AUTH_SECRET: 'alias-secret' })
    expect(env.authSecret).toBe('alias-secret')
    expect(getAuthSecret({ AUTH_SECRET: 'alias-secret' })).toBe('alias-secret')
    expect(getAuthSecret({ NEXTAUTH_SECRET: 'primary', AUTH_SECRET: 'alias' })).toBe('primary')
  })

  it('names missing required keys without leaking values', () => {
    let message = ''
    try {
      parseServerEnv({ NODE_ENV: 'production', NEXTAUTH_SECRET: 'do-not-print-me' })
    } catch (error) {
      message = error instanceof Error ? error.message : String(error)
    }
    expect(message).toContain('DB_URL')
    expect(message).not.toContain('do-not-print-me')
  })

  it('requires DIRECT_URL only in build context', () => {
    expect(() => parseServerEnv(runtimeEnv, 'runtime')).not.toThrow()
    expect(() => parseServerEnv(runtimeEnv, 'build')).toThrow(/DIRECT_URL/)
    expect(() =>
      parseServerEnv({ ...runtimeEnv, DIRECT_URL: runtimeEnv.DB_URL }, 'build'),
    ).not.toThrow()
  })

  it('rejects partial Cloudinary configuration naming the missing keys', () => {
    expect(() =>
      parseServerEnv({ ...runtimeEnv, CLOUDINARY_CLOUD_NAME: 'demo' }),
    ).toThrow(/CLOUDINARY_API_KEY/)
    expect(() =>
      parseServerEnv({
        ...runtimeEnv,
        CLOUDINARY_CLOUD_NAME: 'demo',
        CLOUDINARY_API_KEY: 'key',
        CLOUDINARY_API_SECRET: 'secret',
      }),
    ).not.toThrow()
  })

  it('keeps the public schema empty of server variables', () => {
    expect(parsePublicEnv({})).toEqual({})
  })
})
