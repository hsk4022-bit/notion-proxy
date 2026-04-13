const NOTION_API = 'https://api.notion.com';
const ALLOWED_ORIGIN = 'https://hsk4022-bit.github.io';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Notion-Version');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  const notionPath = req.url.replace(/^\/api\/notion/, '');
  if (!notionPath.startsWith('/v1/')) {
    return res.status(404).json({ error: 'Not found' });
  }

  const notionUrl = `${NOTION_API}${notionPath}`;

  const notionRes = await fetch(notionUrl, {
    method: req.method,
    headers: {
      'Authorization': req.headers['authorization'] || '',
      'Notion-Version': req.headers['notion-version'] || '2022-06-28',
      'Content-Type': 'application/json',
    },
    body: req.method === 'GET' ? undefined : JSON.stringify(req.body),
  });

  const data = await notionRes.json();
  return res.status(notionRes.status).json(data);
}
