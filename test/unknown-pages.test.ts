import { describe, it, expect, afterAll } from 'vitest'
import { setup, fetch } from '@nuxt/test-utils/e2e'
import { rm } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const openPage = (path: string) => fetch(path, { headers: { accept: 'text/html' }, redirect: 'manual' })

describe('Anonymous page requests in an app with pages', async () => {
  await setup({
    rootDir: fileURLToPath(new URL('./fixtures/pages', import.meta.url)),
  })

  afterAll(() => rm('./_pages-test', { force: true }))

  it('answers 404 with the error page of the app when no page matches', async () => {
    const response = await openPage('/no-such-page')

    expect(response.status).toBe(404)
    expect(await response.text()).toContain('host app error page: 404')
  })

  it('redirects a protected page to login', async () => {
    const response = await openPage('/account')

    expect(response.status).toBe(302)
    expect(response.headers.get('location')).toBe('/login')
  })

  it('serves a whitelisted page', async () => {
    const response = await openPage('/about')

    expect(response.status).toBe(200)
    expect(await response.text()).toContain('about page')
  })

  it('serves a whitelisted catch-all page', async () => {
    const response = await openPage('/docs/any/thing')

    expect(response.status).toBe(200)
    expect(await response.text()).toContain('docs catch-all page')
  })

  it('answers 401 for a protected or unknown API route', async () => {
    expect((await openPage('/api/nuxt-users')).status).toBe(401)
    expect((await openPage('/api/no-such-endpoint')).status).toBe(401)
  })
})
