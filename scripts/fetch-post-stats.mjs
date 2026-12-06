// 构建期拉取文章统计快照：从轻量服务器 API 读取 Artalk 的 PV/评论数，
// 生成 src/data/post-stats.json，让文章页首屏就有真实数字（不等前端 fetch）。
import { readdir, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const postsDir = join(root, 'src/content/posts');
const API = 'https://api.step-forward.cn/stats/api/stats'; // 自建 HTTPS 反代，构建期也能拉到真实快照
const OUT = join(root, 'src/data/post-stats.json');

const files = (await readdir(postsDir)).filter((f) => /\.mdx?$/.test(f));
const result = {};

for (const file of files) {
  const text = await (await import('node:fs/promises')).readFile(join(postsDir, file), 'utf8');
  const slug = /^slug:\s*['"]?([^\s'"]+)/m.exec(text)?.[1] ?? file.replace(/\.mdx?$/, '');
  const page = `/p/${slug}/`;
  try {
    const res = await fetch(`${API}?page=${encodeURIComponent(page)}`);
    if (!res.ok) continue;
    const data = await res.json();
    if (typeof data.views === 'number') {
      result[page] = { views: data.views, comments: data.comments ?? 0 };
    }
  } catch {
    // 服务器不可达时跳过，构建仍继续（前端 fetch 会兜底）
  }
}

await writeFile(OUT, JSON.stringify(result, null, 2) + '\n', 'utf8');
console.log(`[post-stats] wrote ${Object.keys(result).length} entries to src/data/post-stats.json`);
