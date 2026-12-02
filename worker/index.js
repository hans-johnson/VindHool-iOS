// VindHool 网页入口：Basic Auth + 静态资源
// 账号密码来自 Worker secrets BASIC_USER / BASIC_PASS（由 GitHub Actions 写入）

const REALM = 'VindHool';

function unauthorized() {
  return new Response('Authentication required', {
    status: 401,
    headers: { 'WWW-Authenticate': `Basic realm="${REALM}", charset="UTF-8"` },
  });
}

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i += 1) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}

export default {
  async fetch(request, env) {
    if (!env.BASIC_USER || !env.BASIC_PASS) {
      return new Response('Worker 未配置 BASIC_USER / BASIC_PASS', { status: 500 });
    }
    const expected = `Basic ${btoa(`${env.BASIC_USER}:${env.BASIC_PASS}`)}`;
    if (!safeEqual(request.headers.get('Authorization') || '', expected)) return unauthorized();

    const res = await env.ASSETS.fetch(request);
    const headers = new Headers(res.headers);
    headers.set('Cache-Control', 'no-store');
    headers.set('X-Robots-Tag', 'noindex, nofollow');
    headers.set('X-Content-Type-Options', 'nosniff');
    return new Response(res.body, { status: res.status, headers });
  },
};
