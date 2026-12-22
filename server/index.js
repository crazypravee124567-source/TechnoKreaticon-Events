import { handleApi } from './api.js'

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (pathname.startsWith('/api/')) return handleApi(request, env.DB)
    if (pathname.startsWith('/assets/') || pathname.startsWith('/media/') || pathname.startsWith('/licenses/') || pathname === '/icon.svg') {
      return env.ASSETS?.fetch(request) ?? new Response(null, { status: 404 })
    }
    const known = ['/', '/events', '/about', '/home', '/agenda', '/venue', '/contact', '/faqs'].includes(pathname.replace(/\/$/, '') || '/')
    return new Response(globalThis.__SUMMIT_HTML__, {
      status: known ? 200 : 404,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Cache-Control': 'no-cache',
      },
    })
  },
}
