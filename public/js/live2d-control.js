/* LIVE2D 角色挂件开关（本地自托管 l2d-widget + 本地模型，零外网依赖）
   开关 = html.no-live2d 反向类 + localStorage['live2d']，模式照搬 glass-control.js。 */
(function () {
  'use strict';
  var KEY = 'live2d';
  var root = document.documentElement;
  var BTN_IDS = ['rightsideLive2d'];
  var TOGGLE_SEL = '#rightsideLive2d';
  // 挂件实现已替换为 Gantzert & Felixander（Cubism + pixi），由 GantzertWidget.astro 提供
  var MODEL = '/live2d/gantzert/runtime/Gantzert_Felixander.model3.json';

  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function isOn() { var v = read(KEY); return v === 'on' || (v === null && false); } // 默认关
  function paint(on) {
    for (var i = 0; i < BTN_IDS.length; i++) {
      var b = document.getElementById(BTN_IDS[i]);
      if (b) b.classList.toggle('on', on);
    }
  }
  function toast(text) {
    try {
      if (window.Solitude && typeof window.Solitude.snackbarShow === 'function') {
        window.Solitude.snackbarShow(text, false, 2000);
      }
    } catch (e) {}
  }
  function start() {
    var g = window.GantzertWidget;
    if (g && typeof g.show === 'function') g.show();
    else {
      // 组件脚本可能尚未就绪，等它挂上来
      var tries = 0;
      var timer = setInterval(function () {
        g = window.GantzertWidget;
        if (g && typeof g.show === 'function') { clearInterval(timer); g.show(); }
        else if (++tries > 30) clearInterval(timer);
      }, 200);
    }
  }
  function stop() {
    var g = window.GantzertWidget;
    if (g && typeof g.hide === 'function') g.hide();
  }
  function apply(on) {
    root.classList.toggle('no-live2d', !on);
    paint(on);
    if (on) start(); else stop();
  }
  function set(on, persist) {
    apply(on);
    if (persist !== false) write(KEY, on ? 'on' : 'off');
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (!t.closest(TOGGLE_SEL)) return;
    e.preventDefault();
    e.stopPropagation();
    var next = !isOn();
    set(next);
    toast(next ? '已开启 LIVE2D 角色' : '已关闭 LIVE2D 角色');
  }, true);

  function syncUI() {
    var on = isOn();
    root.classList.toggle('no-live2d', !on);
    paint(on);
  }
  document.addEventListener('pjax:complete', syncUI);
  document.addEventListener('pageshow', syncUI);
  document.addEventListener('astro:page-load', function () {
    if (isOn()) start();
  });
  window.QuiLive2D = { isOn: isOn, set: set, apply: apply, sync: syncUI };
  syncUI();
})();
