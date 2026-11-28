// 本地网易云代理 —— 读取 .env.local 的 Cookie，提供与 Meting 兼容的接口
// 输出格式与 api.injahow.cn/meting 一致，前端只需把 API 地址切到本地即可。
// Cookie 只在本机进程内存中使用，不写入代码、不进 Git、不随静态站部署。
import { readFileSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const envPath = resolve(root, '.env.local');

function loadEnv(path) {
  const out = {};
  if (!existsSync(path)) return out;
  for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const s = line.trim();
    if (!s || s.startsWith('#')) continue;
    const i = s.indexOf('=');
    if (i < 0) continue;
    out[s.slice(0, i).trim()] = s.slice(i + 1).trim();
  }
  return out;
}

const env = loadEnv(envPath);
const cookie = env.NETEASE_COOKIE;
if (!cookie || cookie.includes('在这里粘贴')) {
  console.error('[netease-proxy] 未配置 Cookie：复制 .env.local.example 为 .env.local 并填入 NETEASE_COOKIE');
  process.exit(1);
}

const LISTEN_PORT = 3100;
const API_BASE = (env.NETEASE_API_BASE || 'http://127.0.0.1:3000').replace(/\/$/, '');

async function api(path, params = {}) {
  const url = new URL(API_BASE + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  const res = await fetch(url, {
    headers: { Cookie: cookie, Referer: 'https://music.163.com' },
  });
  return res.json();
}

function toMeting(song) {
  const id = song.id;
  return {
    name: song.name || '',
    artist: (song.ar || song.artists || []).map((a) => a.name).join(' / '),
    url: 'http://127.0.0.1:' + LISTEN_PORT + '/meting/?server=netease&type=url&id=' + id,
    pic: 'http://127.0.0.1:' + LISTEN_PORT + '/meting/?server=netease&type=pic&id=' + id,
    lrc: 'http://127.0.0.1:' + LISTEN_PORT + '/meting/?server=netease&type=lrc&id=' + id,
  };
}

const server = createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const u = new URL(req.url, 'http://localhost');
  if (u.pathname !== '/meting' && u.pathname !== '/meting/' && u.pathname !== '/') {
    res.writeHead(404); res.end('not found'); return;
  }
  const type = u.searchParams.get('type') || 'playlist';
  const id = u.searchParams.get('id');
  try {
    if (type === 'playlist') {
      const json = await api('/playlist/detail', { id });
      const songs = json.result?.tracks || json.playlist?.tracks || [];
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(songs.map(toMeting)));
    } else if (type === 'url') {
      const json = await api('/song/url', { id, br: 320000 });
      const d = json.data?.[0];
      const url = d?.url;
      if (!url) { res.writeHead(404); res.end('no url'); return; }
      res.writeHead(302, { Location: url });
      res.end();
    } else if (type === 'pic') {
      const json = await api('/song/detail', { ids: id });
      const pic = json.songs?.[0]?.al?.picUrl || '';
      res.writeHead(302, { Location: pic });
      res.end();
    } else if (type === 'lrc') {
      const json = await api('/lyric', { id });
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(json.lrc?.lyric || '');
    } else {
      res.writeHead(400); res.end('bad type');
    }
  } catch (e) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(String(e && e.message ? e.message : e));
  }
});

server.listen(LISTEN_PORT, '127.0.0.1', () => {
  console.log('[netease-proxy] 就绪：http://127.0.0.1:' + LISTEN_PORT + '/meting/?server=netease&type=playlist&id=' + env.NETEASE_PLAYLIST_ID);
  console.log('[netease-proxy] 依赖本地 NeteaseCloudMusicApi（' + API_BASE + '），请先启动它。');
});
