// Cloudflare Worker: 代理 DeepSeek（OpenAI 兼容），Key 存 Worker 环境变量，不进前端代码
// 部署：在干净目录放本文件 + wrangler.toml，wrangler deploy；
//       Secret：wrangler secret put DEEPSEEK_API_KEY 或 Dashboard → Variables and Secrets。
// 前端 POST 到本 Worker 根路径即可（路径无关）；上游固定为 DeepSeek 兼容端点。


/* ---------- RAG：从站点自建知识库取城市点位，注入系统提示 ---------- */
const KB_URL_DEFAULT = 'https://yinliangan46-web.github.io/lvyou-wangzhan/ai/kb.json';
let kbCache = { at: 0, data: null };

async function getKB(env) {
  if (kbCache.data && Date.now() - kbCache.at < 6 * 3600 * 1000) return kbCache.data;
  try {
    const r = await fetch(env.KB_URL || KB_URL_DEFAULT, { cf: { cacheTtl: 3600, cacheEverything: true } });
    if (!r.ok) return kbCache.data;
    const d = await r.json();
    kbCache = { at: Date.now(), data: d };
    return d;
  } catch (e) { return kbCache.data; }
}

function ragContext(kb, text) {
  if (!kb || !kb.cities || !text) return '';
  const hit = kb.cities.filter(c => text.indexOf(c.c) >= 0).slice(0, 3);
  if (!hit.length) return '';
  let out = '【本站知识库（站点自建数据，优先于你的记忆；票价、开放时间、库存等易变信息不确定时写“以官方公示为准”，不要编造）】\n';
  hit.forEach(c => {
    out += '- 城市：' + c.c + (c.k ? '（' + c.k + '）' : '') +
           '；建议停留：' + (c.d || '待定') +
           '；标签：' + (c.t || []).join('/') +
           '；重点点位：' + (c.p || []).join('、') + '\n';
    const nm = (kb.nights || []).filter(n => n.c === c.c).slice(0, 5);
    if (nm.length) out += '  夜市/小吃街：' + nm.map(n => n.n).join('、') + '\n';
  });
  return out;
}

const DEFAULT_UPSTREAM = 'https://api.deepseek.com/chat/completions';
const DEFAULT_MODEL = 'deepseek-chat';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Max-Age': '86400',
};

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: Object.assign({}, CORS, { 'Content-Type': 'application/json' }),
  });
}

export default {
  async fetch(request, env) {
    env = env || {};

    if (request.method === 'OPTIONS') {
      return new Response('', { headers: CORS });
    }

    const serverKey = env.DEEPSEEK_API_KEY || env.API_KEY || '';

    // 探活：GET 返回是否已配置后端 Key（复刻旧站点代理契约）
    if (request.method === 'GET') {
      if (serverKey) return json({ configured: true });
      return json({ configured: false, error: '未配置 DEEPSEEK_API_KEY' }, 503);
    }

    if (request.method !== 'POST') {
      return json({ error: '只支持 POST 请求' }, 405);
    }

    let body;
    try {
      body = await request.json();
    } catch (e) {
      return json({ error: 'JSON 解析失败' }, 400);
    }

    // 去掉前端携带的 provider 字段（上游不认）
    delete body.provider;

    // 模型归一：前端传 auto/空 时用默认 DeepSeek 模型；也可用环境变量 DEEPSEEK_MODEL 覆盖
    if (!body.model || body.model === 'auto') {
      body.model = env.DEEPSEEK_MODEL || DEFAULT_MODEL;
    }

    // RAG：把用户问题里出现的城市，映射成站点自建的点位与夜市清单，拼进 system
    try {
      let userText = '';
      (body.messages || []).forEach(function (m) {
        if (m && m.role === 'user') userText += (typeof m.content === 'string' ? m.content : '');
      });
      const rag = ragContext(await getKB(env), userText);
      if (rag) {
        const sys = (body.messages || []).find(function (m) { return m && m.role === 'system'; });
        if (sys) sys.content = String(sys.content || '') + '\n\n' + rag;
        else if (Array.isArray(body.messages)) body.messages.unshift({ role: 'system', content: rag });
      }
    } catch (e) {}

    // Key 优先取前端 Authorization 头；否则用 Worker 环境变量里的 Key（推荐，前端零暴露）
    const authHeader = request.headers.get('Authorization') || '';
    const headers = { 'Content-Type': 'application/json' };
    if (authHeader) headers.Authorization = authHeader;
    else if (serverKey) headers.Authorization = 'Bearer ' + serverKey;

    // 允许用 ?target= 覆盖上游完整地址（默认 DeepSeek 兼容端点）
    const url = new URL(request.url);
    const upstream = url.searchParams.get('target') || DEFAULT_UPSTREAM;

    try {
      const upstreamRes = await fetch(upstream, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(body),
      });
      const upstreamText = await upstreamRes.text();
      return new Response(upstreamText, {
        status: upstreamRes.status,
        headers: Object.assign({}, CORS, {
          'Content-Type': upstreamRes.headers.get('Content-Type') || 'application/json',
        }),
      });
    } catch (err) {
      return json({ error: String((err && err.message) || err) }, 500);
    }
  },
};
