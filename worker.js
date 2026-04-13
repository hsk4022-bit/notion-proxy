/**
 * Notion API Proxy — Cloudflare Worker
 * PROMO STUDIO용 CORS 프록시
 */

const NOTION_API = 'https://api.notion.com';
const ALLOWED_ORIGIN = 'https://hsk4022-bit.github.io';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, Notion-Version',
  'Access-Control-Max-Age': '86400',
};

export default {
  async fetch(request) {
    // Preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);

    // /notion/* → Notion API로 포워딩
    const notionPath = url.pathname.replace(/^\/notion/, '');
    if (!notionPath.startsWith('/v1/')) {
      return new Response('Not found', { status: 404, headers: CORS_HEADERS });
    }

    const notionUrl = `${NOTION_API}${notionPath}${url.search}`;

    const notionReq = new Request(notionUrl, {
      method: request.method,
      headers: {
        'Authorization': request.headers.get('Authorization') || '',
        'Notion-Version': request.headers.get('Notion-Version') || '2022-06-28',
        'Content-Type': 'application/json',
      },
      body: ['GET', 'HEAD'].includes(request.method) ? undefined : request.body,
    });

    const notionRes = await fetch(notionReq);
    const body = await notionRes.text();

    return new Response(body, {
      status: notionRes.status,
      headers: {
        ...CORS_HEADERS,
        'Content-Type': 'application/json',
      },
    });
  },
};
