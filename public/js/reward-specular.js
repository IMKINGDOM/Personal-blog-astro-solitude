/* 打赏弹窗镜面流光边框 —— 复刻 SpecularButton 视觉：白色高光沿圆角边框流动，
   鼠标靠近时增强。Canvas 2D 沿圆角矩形路径绘制，稳定可见。参数沿用用户调用值。 */
(function () {
  'use strict';

  var PAD = 24;
  var S = {
    radius: 18, shineFade: 34, thickness: 1.2,
    idleIntensity: 0.35, speed: 0.35, proximity: 250
  };

  function init() {
    var panel = document.querySelector('#reward-modal .reward-modal__panel');
    var canvas = document.querySelector('#reward-modal .reward-specular-canvas');
    var modal = document.querySelector('#reward-modal');
    if (!panel || !canvas || !modal || canvas.dataset.specReady) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var view = { w: 1, h: 1, ratio: 1 };
    var pointer = { x: 0, y: 0, known: false };
    var state = { spot: 0.12, level: S.idleIntensity, press: 0, hover: false };
    var raf = 0, last = 0;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function measure() {
      var rect = panel.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var ratio = Math.min(window.devicePixelRatio || 1, 2);
      view.w = rect.width; view.h = rect.height; view.ratio = ratio;
      canvas.width = Math.round((rect.width + PAD * 2) * ratio);
      canvas.height = Math.round((rect.height + PAD * 2) * ratio);
      canvas.style.width = (rect.width + PAD * 2) + 'px';
      canvas.style.height = (rect.height + PAD * 2) + 'px';
    }

    function rimPoint(t, w, h, r) {
      var p = (t % 1 + 1) % 1;
      var ix = w / 2 - r, iy = h / 2 - r;
      var sx = 2 * ix, sy = 2 * iy, arc = Math.PI * r / 2;
      var total = 2 * sx + 2 * sy + 4 * arc, s = p * total;
      if (s <= sx) return [w / 2 - ix + s, 0];
      s -= sx;
      if (s <= arc) { var a = -Math.PI / 2 + s / r; return [w / 2 + ix + r * Math.cos(a), h / 2 - iy + r * Math.sin(a)]; }
      s -= arc;
      if (s <= sy) return [w, h / 2 - iy + s];
      s -= sy;
      if (s <= arc) { var b = s / r; return [w / 2 + ix + r * Math.cos(b), h / 2 + iy + r * Math.sin(b)]; }
      s -= arc;
      if (s <= sx) return [w / 2 + ix - s, h];
      s -= sx;
      if (s <= arc) { var c = Math.PI / 2 + s / r; return [w / 2 - ix + r * Math.cos(c), h / 2 + iy + r * Math.sin(c)]; }
      s -= arc;
      if (s <= sy) return [0, h / 2 + iy - s];
      s -= sy;
      var d = Math.PI + s / r;
      return [w / 2 - ix + r * Math.cos(d), h / 2 - iy + r * Math.sin(d)];
    }

    function roundRectPath(c, x, y, w, h, r) {
      c.moveTo(x + r, y);
      c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
      c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
      c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y);
      c.closePath();
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.scale(view.ratio, view.ratio);
      var w = view.w, h = view.h, ox = PAD, oy = PAD;
      var r = Math.min(S.radius, w / 2, h / 2);
      var intensity = state.level + state.press * 0.8;

      ctx.beginPath();
      roundRectPath(ctx, ox, oy, w, h, r);
      ctx.strokeStyle = 'rgba(120,120,130,0.32)';
      ctx.lineWidth = 1;
      ctx.stroke();

      var headW = 0.014 + S.shineFade / 360 / 2;
      // 连续路径 + 分段重叠 butt 端点，消除线段接缝
      ctx.lineCap = 'butt';
      ctx.lineJoin = 'round';
      var segs = 180, overlap = 0.5;
      for (var i = 0; i < segs; i++) {
        var u0 = i / segs, u1 = (i + 1) / segs + overlap / segs;
        var t0 = state.spot - headW + headW * 2 * u0;
        var t1 = state.spot - headW + headW * 2 * u1;
        var rel = Math.min(1, Math.abs(u0 - 0.5) * 2);
        var alpha = Math.pow(1 - rel, 1.4) * intensity;
        if (alpha < 0.003) continue;
        var a = rimPoint(t0, w, h, r), bp = rimPoint(t1, w, h, r);
        ctx.beginPath();
        ctx.moveTo(ox + a[0], oy + a[1]);
        ctx.lineTo(ox + bp[0], oy + bp[1]);
        ctx.strokeStyle = 'rgba(255,255,255,' + alpha.toFixed(3) + ')';
        ctx.lineWidth = S.thickness * (0.75 + (1 - rel) * 0.9);
        ctx.stroke();
      }

      var backT = (state.spot + 0.5) % 1;
      for (var j = 0; j < 90; j++) {
        var v0 = j / 90, v1 = (j + 1) / 90 + 0.5 / 90;
        var u0 = backT - headW + headW * 2 * v0, u1 = backT - headW + headW * 2 * v1;
        var relB = Math.min(1, Math.abs(v0 - 0.5) * 2);
        var alphaB = Math.pow(1 - relB, 1.4) * intensity * 0.7;
        if (alphaB < 0.003) continue;
        var pa = rimPoint(u0, w, h, r), pb = rimPoint(u1, w, h, r);
        ctx.beginPath();
        ctx.moveTo(ox + pa[0], oy + pa[1]);
        ctx.lineTo(ox + pb[0], oy + pb[1]);
        ctx.strokeStyle = 'rgba(255,255,255,' + alphaB.toFixed(3) + ')';
        ctx.lineWidth = S.thickness * (0.75 + (1 - relB) * 0.9);
        ctx.stroke();
      }

      var hp = rimPoint(state.spot, w, h, r);
      var gx = ox + hp[0], gy = oy + hp[1];
      var grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, 12);
      grad.addColorStop(0, 'rgba(255,255,255,' + (0.08 * intensity).toFixed(3) + ')');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(gx, gy, 12, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    function targetSpot() {
      if (!pointer.known || !state.hover) return null;
      var rect = panel.getBoundingClientRect();
      var x = (pointer.x - rect.left) / rect.width;
      var y = 1 - (pointer.y - rect.top) / rect.height;
      var dx = Math.max(Math.abs(x - 0.5) - 0.5, 0) * rect.width;
      var dy = Math.max(Math.abs(y - 0.5) - 0.5, 0) * rect.height;
      if (Math.hypot(dx, dy) > S.proximity) return null;
      if (y > x && y > 1 - x) return 0.25;
      if (y < x && y < 1 - x) return 0.75;
      return x > 0.5 ? 0.5 : 0;
    }

    function frame(now) {
      var dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;
      var ts = targetSpot();
      if (!reduce && ts === null) state.spot = (state.spot + S.speed * dt * 0.12) % 1;
      else if (ts !== null) state.spot += (ts - state.spot) * (1 - Math.exp(-dt * 6));
      var tl = state.hover ? 1 : S.idleIntensity;
      state.level += (tl - state.level) * (1 - Math.exp(-dt * 6));
      state.press *= Math.exp(-dt * 5);
      draw();
      raf = requestAnimationFrame(frame);
    }
    function wake() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }

    panel.addEventListener('pointerenter', function () { state.hover = true; wake(); });
    panel.addEventListener('pointerleave', function () { state.hover = false; pointer.known = false; wake(); });
    panel.addEventListener('pointerdown', function () { state.press = 1; wake(); });
    window.addEventListener('pointermove', function (e) {
      pointer.x = e.clientX; pointer.y = e.clientY; pointer.known = true;
    }, { passive: true });

    var obs = new MutationObserver(function () { if (!modal.hidden) { measure(); wake(); } });
    obs.observe(modal, { attributes: true, attributeFilter: ['hidden'] });
    var ro = new ResizeObserver(function () { measure(); });
    ro.observe(panel);

    canvas.dataset.specReady = '1';
    measure(); wake();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  document.addEventListener('astro:page-load', init);
})();
