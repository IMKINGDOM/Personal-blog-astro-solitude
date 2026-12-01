// ============================================================
// Liquid Glass — 按元素宽高比匹配的 SVG 折射滤镜（根治"内部方框"）
// Based on https://github.com/shuding/liquid-glass by Shu Ding
//
// 旧版用一张 256×256 正方形贴图拉伸到所有元素，圆角被拉成椭圆，
// 在卡片内部勾出矩形轮廓（用户看到的"方框"）。
// 新版：按宽高比分桶，每桶生成一张"比例与元素一致"的贴图，
// 圆角在像素空间保持正圆，折射带贴合元素真实轮廓，方框消失。
// 对外接口不变：注入 filter id="liquid-glass-N"，并把 --glass-blur
// 升级为 url(#liquid-glass-N) + blur + saturate。
// JS 未加载或不支持时 CSS 回退普通 blur+saturate 毛玻璃。
// ============================================================

(function () {
  'use strict';

  var SVG_ID = 'lg-svg-defs';
  var MAP_SHORT = 160;        // 贴图短边分辨率
  var SCALE = 0.12;           // 折射强度
  var CORNER_RATIO = 0.08;    // 圆角占短边比例
  var BAND_RATIO = 0.05;      // 折射带占短边比例
  // 宽高比分桶：覆盖竖栏(0.25)到宽胶囊(6)
  var BUCKETS = [0.25, 0.4, 0.6, 0.85, 1.1, 1.45, 2.0, 2.8, 4.0, 6.0];

  // 应用玻璃的元素选择器（与 custom.css 中 --glass-blur 的位置一致）
  var GLASS_SEL = [
    '#aside-content .card-widget',
    '.recent-post-item',
    '.home-center-content',
    '#rightside .rs_show',
    '#rightside .rs_hide',
    '#rightMenu',
    '#nav .menus_items .menus_item .menus_item_child',
    '#page-header #nav #blog_name',
    '#page-header #nav #nav-right',
    '.back-home-button .back-menu-list-groups'
  ].join(',');

  function smoothStep(a, b, t) {
    t = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function vecLen(x, y) { return Math.sqrt(x * x + y * y); }
  function roundedRectSDF(x, y, w, h, r) {
    var qx = Math.abs(x) - w + r;
    var qy = Math.abs(y) - h + r;
    return Math.min(Math.max(qx, qy), 0) + vecLen(Math.max(qx, 0), Math.max(qy, 0)) - r;
  }

  // 按指定宽高比生成贴图：贴图本身比例 = 元素比例，圆角在像素空间为正圆
  function generateMap(aspect) {
    var short = MAP_SHORT;
    var w = aspect >= 1 ? Math.round(short * aspect) : short;
    var h = aspect >= 1 ? short : Math.round(short / aspect);
    // 限制最大边，避免极端比例生成超大 canvas
    var MAX = 900;
    if (w > MAX) { h = Math.round(h * MAX / w); w = MAX; }
    if (h > MAX) { w = Math.round(w * MAX / h); h = MAX; }

    var canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    var ctx = canvas.getContext('2d');
    var data = new Uint8ClampedArray(w * h * 4);
    var raw = new Float32Array(w * h * 2);
    var maxScale = 0;

    var hw = w / 2, hh = h / 2;
    var r = CORNER_RATIO * short;
    var band = BAND_RATIO * short;

    for (var py = 0; py < h; py++) {
      for (var px = 0; px < w; px++) {
        var p = py * w + px;
        var dist = roundedRectSDF(px - hw, py - hh, hw - r, hh - r, r);
        var disp = smoothStep(0, -band, dist);
        var scaled = smoothStep(0, 1, disp);
        var dx = (px - hw) * scaled + hw - px;
        var dy = (py - hh) * scaled + hh - py;
        if (Math.abs(dx) > maxScale) maxScale = Math.abs(dx);
        if (Math.abs(dy) > maxScale) maxScale = Math.abs(dy);
        raw[p * 2] = dx;
        raw[p * 2 + 1] = dy;
      }
    }

    maxScale = Math.max(maxScale, 1) * 0.5;
    for (var j = 0; j < data.length; j += 4) {
      var k = (j / 4) * 2;
      data[j] = Math.round((raw[k] / maxScale + 0.5) * 255);
      data[j + 1] = Math.round((raw[k + 1] / maxScale + 0.5) * 255);
      data[j + 2] = 0;
      data[j + 3] = 255;
    }
    ctx.putImageData(new ImageData(data, w, h), 0, 0);
    return canvas.toDataURL();
  }

  function filterId(i) { return 'liquid-glass-' + i; }

  function buildSVG() {
    var svgNS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNS, 'svg');
    svg.id = SVG_ID;
    svg.setAttribute('xmlns', svgNS);
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;';

    for (var i = 0; i < BUCKETS.length; i++) {
      var url = generateMap(BUCKETS[i]);
      var filter = document.createElementNS(svgNS, 'filter');
      filter.setAttribute('id', filterId(i));
      filter.setAttribute('filterUnits', 'objectBoundingBox');
      filter.setAttribute('primitiveUnits', 'objectBoundingBox');
      filter.setAttribute('colorInterpolationFilters', 'sRGB');
      filter.setAttribute('x', '0%'); filter.setAttribute('y', '0%');
      filter.setAttribute('width', '100%'); filter.setAttribute('height', '100%');

      var feImage = document.createElementNS(svgNS, 'feImage');
      feImage.setAttribute('x', '0%'); feImage.setAttribute('y', '0%');
      feImage.setAttribute('width', '100%'); feImage.setAttribute('height', '100%');
      feImage.setAttribute('preserveAspectRatio', 'none');
      feImage.setAttribute('result', 'map');
      feImage.setAttribute('href', url);
      feImage.setAttributeNS('http://www.w3.org/1999/xlink', 'href', url);

      var feDisp = document.createElementNS(svgNS, 'feDisplacementMap');
      feDisp.setAttribute('in', 'SourceGraphic');
      feDisp.setAttribute('in2', 'map');
      feDisp.setAttribute('xChannelSelector', 'R');
      feDisp.setAttribute('yChannelSelector', 'G');
      feDisp.setAttribute('scale', SCALE.toString());

      filter.appendChild(feImage);
      filter.appendChild(feDisp);
      svg.appendChild(filter);
    }
    document.body.appendChild(svg);
  }

  function nearestBucket(ratio) {
    var best = 0, bestD = Infinity;
    for (var i = 0; i < BUCKETS.length; i++) {
      var d = Math.abs(Math.log(ratio / BUCKETS[i])); // 用对数距离，比例感知更均匀
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  // 给每个玻璃元素按其实际宽高比分配对应滤镜（inline 变量优先级最高）
  function assign() {
    var els = document.querySelectorAll(GLASS_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      var idx = nearestBucket(r.width / r.height);
      var blur = 'url(#' + filterId(idx) + ') blur(6px) saturate(1.5)';
      if (el.__lgBlur !== blur) {
        el.style.setProperty('--glass-blur', blur);
        el.__lgBlur = blur;
      }
    }
  }

  function activateFallback() {
    // 全局兜底值（元素未分配到时用中间桶）
    var mid = nearestBucket(1.4);
    document.documentElement.style.setProperty(
      '--glass-blur', 'url(#' + filterId(mid) + ') blur(6px) saturate(1.5)'
    );
  }

  function init() {
    if (!document.getElementById(SVG_ID)) buildSVG();
    activateFallback();
    assign();

    var timer = null;
    window.addEventListener('resize', function () {
      clearTimeout(timer);
      timer = setTimeout(assign, 180);
    }, { passive: true });

    // PJAX / Astro 切页后重新分配（新元素没有 inline 变量）
    ['astro:page-load', 'pjax:complete', 'glass:change'].forEach(function (evt) {
      document.addEventListener(evt, function () { setTimeout(assign, 60); });
    });

    if (window.console && console.log) {
      console.log('[liquid-glass] ' + BUCKETS.length + ' ratio-matched filters injected');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
