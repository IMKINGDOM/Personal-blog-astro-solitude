---
title: 时光之约
type: links
description: 不为流量写的博客，值得被人好好读。
data: links-empty
banner: true
comment: false
---

<div class="fb-badge-card">
  <a class="fb-badge-link" href="https://www.foreverblog.cn/blog/7755.html" target="_blank" rel="noopener noreferrer" title="我在十年之约的成员页">
    <span class="fb-badge-logo-wrap">
      <img class="fb-badge-logo fb-badge-logo--light" src="/img/foreverblog/logo_v2_black.png" alt="" />
      <img class="fb-badge-logo fb-badge-logo--dark" src="/img/foreverblog/logo_v2_light.png" alt="" />
    </span>
    <span class="fb-badge-text">
      <span class="fb-slogan">
        <span class="fb-slogan-line">不为流量写的博客</span>
        <span class="fb-slogan-line">值得被人<em>好好读</em></span>
      </span>
    </span>
    <strong class="fb-badge-label">十年之约 · 在约博客</strong>
  </a>
  <a class="fb-wormhole" href="https://www.foreverblog.cn/go.html" target="_blank" rel="noopener noreferrer" title="虫洞 · 随机访问十年之约成员博客">
    <img class="fb-wormhole-img fb-wormhole-img--light" src="/img/foreverblog/wormhole_v2_dark.webp" alt="" />
    <img class="fb-wormhole-img fb-wormhole-img--dark" src="/img/foreverblog/wormhole_v2_light.webp" alt="" />
  </a>
</div>

<div class="bm-badge-card">
  <a class="bm-badge-link" href="https://bimoji.cn/blogs/01ma9q9w1y1ykgykbpdvgpw3tb" target="_blank" rel="noopener noreferrer" title="笔墨迹 · 在约博客">
    <span class="bm-logo-wrap">
      <img class="bm-logo-icon" src="/img/bimoji/bimoji-icon.png" alt="" />
      <img class="bm-logo-word" src="/img/bimoji/bimoji-wordmark.png" alt="" />
    </span>
    <span class="bm-slogan">让写下的文字，被更多人看见。</span>
    <strong class="bm-label">笔墨迹 · 在约博客</strong>
  </a>
  <a class="bm-random" href="https://bimoji.cn/random.html" target="_blank" rel="noopener noreferrer" title="随机访问笔墨迹加入博客">
    <img class="bm-meteor" src="/img/bimoji/bimoji-meteor.svg" alt="" />
  </a>
</div>

<style>
  .fb-badge-card {
    position: relative;
    margin: 1.2rem 0;
    border-radius: 14px;
    overflow: hidden;
  }
  .fb-badge-link {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 420px;
    padding: 24px 28px 44px;
    border-radius: 14px;
    text-decoration: none;
    background-color: transparent;
    background-position: center 46%;
    background-size: cover;
    background-repeat: no-repeat;
    transition: transform .25s ease;
  }
  /* 官网 I-83 双屏图：默认暗夜版，日间版由 data-theme=light 覆盖 */
  .fb-badge-link { background-image: url('/img/foreverblog/I-83-d.webp'); }
  html[data-theme="light"] .fb-badge-link {
    background-image: url('/img/foreverblog/I-83-l.webp');
  }
  /* 暗夜加薄暗化层保证白字可读；日间浅图不加暗化，用深色字 */
  .fb-badge-link::before {
    content: '';
    position: absolute; inset: 0; z-index: 0;
    background: linear-gradient(90deg, rgba(10,12,16,.60) 0%, rgba(10,12,16,.30) 50%, rgba(10,12,16,.12) 100%);
    pointer-events: none;
  }
  html[data-theme="light"] .fb-badge-link::before { background: none; }
  .fb-badge-link:hover { transform: translateY(-2px); }

  /* 左上角标识：日间黑字版，夜间白字版 */
  .fb-badge-logo-wrap {
    position: absolute; left: 28px; top: 24px;
    z-index: 1; display: block; width: 150px;
  }
  .fb-badge-logo { display: block; width: 100%; height: auto; }
  .fb-badge-logo--light { display: block !important; }
  .fb-badge-logo--dark { display: none !important; }
  html[data-theme="dark"] .fb-badge-logo--light { display: none !important; }
  html[data-theme="dark"] .fb-badge-logo--dark { display: block !important; }

  /* 文字块：卡片正中，日间深色字 / 夜间白字 */
  .fb-badge-text {
    position: relative; z-index: 1;
    display: flex; flex-direction: column; align-items: center; gap: 12px;
    text-align: center;
  }
  /* 左下角标题：与左上角标识左端对齐 */
  .fb-badge-label {
    position: absolute; left: 28px; bottom: 16px; z-index: 1;
    font-size: 13px; font-weight: 700;
    color: #1b1c24 !important;
    text-shadow: 0 1px 6px rgba(255,255,255,.5);
  }
  /* 官网 slogan 版式：两行衬线体，末三字加粗 + 橙色下划线 */
  .fb-slogan {
    font-family: var(--efu-font-family-serif, Georgia, 'Songti SC', serif);
    font-size: clamp(28px, 3.4vw, 46px);
    line-height: 1.25;
    font-weight: 400;
    color: #1b1c24 !important;
  }
  .fb-slogan-line { display: block; white-space: nowrap; }
  .fb-slogan em {
    font-weight: 900; font-style: normal;
    position: relative; white-space: nowrap;
  }
  .fb-slogan em::after {
    content: '';
    position: absolute; left: 0; right: 0; bottom: .02em;
    height: .045em;
    background: #fd721c;
  }
  html[data-theme="dark"] .fb-badge-label,
  html[data-theme="dark"] .fb-slogan { color: #ffffff !important; text-shadow: 0 2px 12px rgba(0,0,0,.7); }

  /* 右下角虫洞标识 */
  .fb-wormhole {
    position: absolute; right: 20px; bottom: 14px; z-index: 2;
    display: block; width: 118px; line-height: 0;
  }
  .fb-wormhole-img { display: block; width: 100%; height: auto; }
  .fb-wormhole-img--dark { display: none !important; }
  html[data-theme="dark"] .fb-wormhole-img--light { display: none !important; }
  html[data-theme="dark"] .fb-wormhole-img--dark { display: block !important; }

  /* ===== 笔墨迹卡片：仿十年之约版式 ===== */
  .bm-badge-card {
    position: relative;
    margin: 1.2rem 0;
    border-radius: 14px;
    overflow: hidden;
  }
  .bm-badge-link {
    position: relative;
    display: block;
    min-height: 220px;
    padding: 24px 28px 44px;
    border-radius: 14px;
    text-decoration: none;
    background: transparent;
    transition: transform .25s ease;
  }
  /* 背景透明，与十年之约卡片一致（露出页面底） */
  .bm-badge-link:hover { transform: translateY(-2px); }
  .bm-logo-wrap {
    position: absolute; left: 28px; top: 24px; z-index: 1;
    display: flex; align-items: center; gap: 14px;
    width: max-content;
  }
  .bm-logo-icon { display: block; width: 56px; height: 56px; max-width: none !important; flex: none; border-radius: 0 !important; object-fit: contain !important; }
  .bm-logo-word { display: block; width: 175px; height: auto; max-width: none !important; flex: none; border-radius: 0 !important; object-fit: contain !important; }
  /* 左下角标题：与左上标识左端对齐 */
  .bm-label {
    position: absolute; left: 28px; bottom: 16px; z-index: 1;
    font-size: 13px; font-weight: 700;
    color: #1b1c24 !important;
    text-shadow: 0 1px 6px rgba(255,255,255,.6);
  }
  html[data-theme="dark"] .bm-label { color: #ffffff !important; text-shadow: 0 2px 12px rgba(0,0,0,.7); }
  /* 中间 slogan：官网原文，衬线体居中 */
  .bm-slogan {
    position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
    z-index: 1; white-space: nowrap;
    font-family: var(--efu-font-family-serif, Georgia, 'Songti SC', serif);
    font-size: clamp(28px, 3.4vw, 46px);
    line-height: 1.25; font-weight: 400;
    color: #1b1c24 !important;
    text-shadow: 0 1px 6px rgba(255,255,255,.6);
  }
  html[data-theme="dark"] .bm-slogan { color: #ffffff !important; text-shadow: 0 2px 12px rgba(0,0,0,.7); }
  /* 右下角随机访问流星标识 */
  .bm-random {
    position: absolute; right: 20px; bottom: 14px; z-index: 2;
    display: block; width: 128px; line-height: 0;
  }
  .bm-meteor { display: block; width: 100%; height: auto; }

  @media (max-width: 768px) {
    .bm-badge-link { min-height: 240px; padding: 20px 16px 56px; }
    .bm-logo-wrap { left: 16px; top: 20px; gap: 10px; }
    .bm-logo-icon { width: 44px; height: 44px; border-radius: 0 !important; }
    .bm-logo-word { width: 140px; border-radius: 0 !important; }
    .bm-label { left: 16px; bottom: 12px; font-size: 12px; }
    .bm-slogan { font-size: 20px; white-space: normal; text-align: center; width: 88%; }
    .bm-random { width: 104px; right: 14px; bottom: 12px; }
  }

  @media (max-width: 768px) {
    .fb-badge-link { min-height: 320px; flex-direction: column; padding: 20px 16px 56px; }
    .fb-badge-logo-wrap { position: relative; left: auto; top: auto; transform: none; width: 130px; margin-bottom: 4px; }
    .fb-slogan { font-size: 26px; }
    .fb-badge-label { left: 16px; top: auto; bottom: 12px; font-size: 12px; }
    .fb-wormhole { width: 100px; right: 14px; bottom: 12px; }
  }
</style>
