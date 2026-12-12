---
title: 客至留声
slug: guest-voice
type: page
description: 客至留声——凡到访此地的朋友，皆可在此留下只言片语。
banner: true
comment: true
aside: false
---

<header class="author-content author-content-item single sharePage gv-header">
  <img class="gv-cover" src="/img/guest-voice/cat.jpg" alt="" aria-hidden="true" />
  <div class="card-content">
    <div class="author-content-item-tips">清风拂过 亦有涟漪</div>
    <h1 class="author-content-item-title">客至留声</h1>
    <div class="content-bottom"><div class="tips gv-sign">STEP 跬步</div></div>
  </div>
</header>

<div class="gv-guide-card">
  <p class="gv-guide-lead">山水有相逢，文字可留声。停留片刻，留下你的声音——</p>
  <ul class="gv-guide-list">
    <li><span class="gv-guide-mark">✦</span><strong>读后所感</strong><span class="gv-guide-desc">对某篇文章的看法与共鸣</span></li>
    <li><span class="gv-guide-mark">✦</span><strong>改进建议</strong><span class="gv-guide-desc">让这座小站变得更好的点子</span></li>
    <li><span class="gv-guide-mark">✦</span><strong>问题反馈</strong><span class="gv-guide-desc">体验中遇到的 bug 与瑕疵</span></li>
    <li><span class="gv-guide-mark">✦</span><strong>一句问候</strong><span class="gv-guide-desc">路过的招呼，同样珍贵</span></li>
  </ul>
</div>

<script>
// 与微言琐记一致：每次刷新随机选一张，页面内不自动轮播
(function () {
  var IMGS = [
    '/img/guest-voice/cat.jpg',
    '/img/guest-voice/robot.jpg',
    '/img/guest-voice/superman.jpg',
    '/img/guest-voice/astronaut.jpg',
    '/img/guest-voice/painting.jpg'
  ];
  function pick() {
    var img = document.querySelector('.gv-header .gv-cover');
    if (!img || img.dataset.gvReady) return;
    img.dataset.gvReady = '1';
    img.src = IMGS[Math.floor(Math.random() * IMGS.length)];
  }
  document.addEventListener('astro:page-load', pick);
  document.addEventListener('DOMContentLoaded', pick);
  if (document.readyState !== 'loading') pick();
})();
</script>
