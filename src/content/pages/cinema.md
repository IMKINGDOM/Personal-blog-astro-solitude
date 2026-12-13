---
title: 影中镜像
slug: cinema
type: page
description: 影中镜像——以光影为镜，记录看过的每一部电影。
comment: true
aside: false
---

<header class="author-content author-content-item single sharePage cm-header">
  <img class="cm-cover" src="/img/cinema/banner/film1.jpg" alt="" aria-hidden="true" />
  <div class="card-content">
    <div class="author-content-item-tips">银幕为镜，故事为影，记录银幕相逢，撷取片刻触动</div>
    <h1 class="author-content-item-title">影中镜像</h1>
    <div class="content-bottom"><div class="tips cm-sign">STEP 跬步</div></div>
  </div>
</header>

<div class="cm-grid">

  <article class="cm-card">
    <a class="cm-poster" href="https://movie.douban.com/subject/36828393/" target="_blank" rel="noopener noreferrer" title="豆瓣：野兽之心">
      <img src="/img/cinema/heart-of-the-beast.jpg" alt="野兽之心 海报" loading="lazy" />
      <span class="cm-poster-hint">豆瓣 ⤴</span>
    </a>
    <div class="cm-body">
      <a class="cm-title" href="https://movie.douban.com/subject/36828393/" target="_blank" rel="noopener noreferrer">野兽之心 <span>Heart of the Beast</span></a>
      <div class="cm-meta">2026 · 大卫·阿耶 · 布拉德·皮特</div>
      <div class="cm-rating">
        <span class="cm-rate-label">IMDb 评分</span>
        <span class="cm-stars" style="--fill:70%">★★★★★</span>
        <span class="cm-score">7.0</span>
      </div>
      <div class="cm-rating">
        <span class="cm-rate-label">豆瓣评分</span>
        <span class="cm-stars" style="--fill:73%">★★★★★</span>
        <span class="cm-score">7.3</span>
      </div>
      <p class="cm-quote"><span class="cm-quote-text">一人一狗，在荒野里把战争的伤口慢慢舔愈；最动人的不是求生，是彼此不肯放弃。</span><span class="cm-quote-sign">—— AI 影评（2026/12/13）</span></p>
      <div class="cm-card-footer">
        <a class="cm-comment-link" href="#post-comment" title="前往评论区"><i class="solitude fas fa-comments"></i></a>
        <span class="cm-capsule">观影后感</span>
      </div>
    </div>
  </article>

  <article class="cm-card">
    <a class="cm-poster" href="https://movie.douban.com/subject/37068446/" target="_blank" rel="noopener noreferrer" title="豆瓣：生化危机：爆发夜">
      <img src="/img/cinema/resident-evil.jpg" alt="生化危机：爆发夜 海报" loading="lazy" />
      <span class="cm-poster-hint">豆瓣 ⤴</span>
    </a>
    <div class="cm-body">
      <a class="cm-title" href="https://movie.douban.com/subject/37068446/" target="_blank" rel="noopener noreferrer">生化危机：爆发夜 <span>Resident Evil</span></a>
      <div class="cm-meta">2026 · 扎克·克雷格 · 奥斯汀·艾布拉姆斯</div>
      <div class="cm-rating">
        <span class="cm-rate-label">IMDb 评分</span>
        <span class="cm-stars" style="--fill:70%">★★★★★</span>
        <span class="cm-score">7.0</span>
      </div>
      <div class="cm-rating">
        <span class="cm-rate-label">豆瓣评分</span>
        <span class="cm-stars" style="--fill:73%">★★★★★</span>
        <span class="cm-score">7.3</span>
      </div>
      <p class="cm-quote"><span class="cm-quote-text">一个速递员误入沦陷的浣熊市，浣熊市的雨夜里，活下去本身就是对恐怖最好的回应。</span><span class="cm-quote-sign">—— AI 影评（2026/12/12）</span></p>
      <div class="cm-card-footer">
        <a class="cm-comment-link" href="#post-comment" title="前往评论区"><i class="solitude fas fa-comments"></i></a>
        <span class="cm-capsule">观影后感</span>
      </div>
    </div>
  </article>

</div>

<script>
// 与微言琐记一致：每次刷新随机展示一张 banner，页面内不自动切换
(function () {
  var IMGS = [
    '/img/cinema/banner/film1.jpg',
    '/img/cinema/banner/film2.jpg',
    '/img/cinema/banner/film3.jpg',
    '/img/cinema/banner/film4.jpg',
    '/img/cinema/banner/film5.jpg'
  ];
  function pick() {
    var img = document.querySelector('.cm-header .cm-cover');
    if (!img || img.dataset.cmReady) return;
    img.dataset.cmReady = '1';
    img.src = IMGS[Math.floor(Math.random() * IMGS.length)];
  }
  document.addEventListener('astro:page-load', pick);
  document.addEventListener('DOMContentLoaded', pick);
  if (document.readyState !== 'loading') pick();
})();
</script>
