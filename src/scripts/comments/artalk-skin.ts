/** Artalk 评论区皮肤增强：仿 Twikoo 输入框标签 + 字数统计。 */
export function enhanceArtalkSkin(root: ParentNode = document): void {
  const editor = root.querySelector<HTMLElement>('.atk-main-editor');
  if (!editor || editor.dataset.skinEnhanced === 'true') return;
  editor.dataset.skinEnhanced = 'true';

  // 面板锚定到左下角图标栏（.atk-bottom-left），紧贴图标上方浮出。
  // 不放 textareaWrap（overflow:hidden 会裁掉）；不放 editor（top:100% 会掉到编辑区下方很远）。
  const textareaWrap = editor.querySelector<HTMLElement>('.atk-textarea-wrap');
  const iconBar = editor.querySelector<HTMLElement>('.atk-bottom-left');
  const panel = editor.querySelector<HTMLElement>('.atk-plug-panel-wrap');
  const panelHost = iconBar ?? editor;
  if (panel && panel.parentElement !== panelHost) {
    panelHost.appendChild(panel);
  }

  // 本地兜底表情：后端表情包未返回时仍保证表情按钮可用
  window.setTimeout(() => {
    const emojiBox = editor.querySelector<HTMLElement>('.atk-editor-plug-emoticons');
    if (!emojiBox || emojiBox.dataset.localEmoji === '1') return;
    if (emojiBox.querySelector('.atk-item')) return;
    emojiBox.dataset.localEmoji = '1';
    const grpWrap = document.createElement('div');
    grpWrap.className = 'atk-grp-wrap';
    const grp = document.createElement('div');
    grp.className = 'atk-grp';
    grp.dataset.index = '0';
    grp.dataset.grpName = '颜表情';
    grp.dataset.type = 'emoticon';
    grp.dataset.localFallback = '1';
    ['😀', '😂', '🥰', '😍', '🤩', '😎', '🤔', '😭', '👍', '👏', '🎉', '❤️', '🔥', '✨', '🌸', '🍀'].forEach((text) => {
      const item = document.createElement('span');
      item.className = 'atk-item';
      item.title = text;
      item.textContent = text;
      grp.appendChild(item);
    });
    grpWrap.appendChild(grp);
    emojiBox.appendChild(grpWrap);
  }, 3000);

  // 点选表情插入输入框（原生未处理时兜底；避免与原生重复插入）
  const emojiBoxEl = editor.querySelector<HTMLElement>('.atk-editor-plug-emoticons');
  const textareaEl = editor.querySelector<HTMLTextAreaElement>('.atk-textarea');
  if (emojiBoxEl && textareaEl && !emojiBoxEl.dataset.clickBound) {
    emojiBoxEl.dataset.clickBound = '1';
    emojiBoxEl.addEventListener(
      'click',
      (e) => {
        const item = (e.target as HTMLElement).closest<HTMLElement>('.atk-item');
        if (!item || !textareaEl) return;
        const brenCode = item.dataset.brenCode;
        const text = brenCode ? `:${brenCode}:` : (item.textContent?.trim() ?? '');
        if (!text) return;
        e.stopPropagation();
        const before = textareaEl.value;
        const pos = textareaEl.selectionStart ?? before.length;
        textareaEl.value = `${before.slice(0, pos)}${text}${before.slice(pos)}`;
        textareaEl.dispatchEvent(new Event('input', { bubbles: true }));
        textareaEl.focus();
        textareaEl.setSelectionRange(pos + text.length, pos + text.length);
      },
      true,
    );
  }

  // 表情从 CDN 加载约需 3 秒，固定高度浮框在加载期是纯黑空框。
  // 显示占位文字，分组渲染后移除，避免用户以为"卡住了"。
  let phTimer = 0;
  const syncEmojiPlaceholder = () => {
    const wrapEl = editor.querySelector<HTMLElement>('.atk-editor-plug-emoticons');
    if (!wrapEl) return;
    const hasGroups = wrapEl.querySelector('.atk-grp');
    const ph = wrapEl.querySelector('.atk-emoji-loading-ph');
    if (hasGroups) {
      if (ph) ph.remove();
      if (phTimer) { window.clearInterval(phTimer); phTimer = 0; }
      return;
    }
    if (!ph) {
      const el = document.createElement('div');
      el.className = 'atk-emoji-loading-ph';
      el.textContent = '表情加载中…';
      wrapEl.appendChild(el);
    }
    if (!phTimer) {
      phTimer = window.setInterval(syncEmojiPlaceholder, 300);
    }
  };
  window.setTimeout(syncEmojiPlaceholder, 200);
  editor.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>('.atk-plug-btn');
    if (btn && btn.querySelector('i')?.getAttribute('aria-label') === '表情') {
      window.setTimeout(syncEmojiPlaceholder, 120);
    }
  }, true);

  // MD（预览）按钮交互重做：
  //   hover 图标 → 显示提示浮框；点击 → MD 常亮 + 提示浮框消失 + 聚焦输入框。
  // Artalk 原生把预览当普通 toggle，这里在 capture 阶段拦截，避免第二次点击又弹出。
  if (textareaEl && !editor.dataset.mdFocusBound) {
    editor.dataset.mdFocusBound = '1';
    const getMdBtn = () =>
      Array.from(editor.querySelectorAll<HTMLElement>('.atk-plug-btn')).find((b) => {
        const lbl = b.querySelector('i')?.getAttribute('aria-label') || '';
        return lbl === '预览' || lbl === 'Markdown';
      });
    const getPanel = () => editor.querySelector<HTMLElement>('.atk-plug-panel-wrap');
    const showMdHint = () => {
      const panel = getPanel();
      if (!panel) return;
      // 强制切到预览子面板：表情隐藏、预览显示
      const emo = panel.querySelector<HTMLElement>('.atk-editor-plug-emoticons');
      const prev = panel.querySelector<HTMLElement>('.atk-editor-plug-preview');
      emo?.style.setProperty('display', 'none', 'important');
      prev?.style.setProperty('display', 'block', 'important');
      // 提示常显：hover 期间不自动淡出，鼠标移出 MD 图标时整个面板会隐藏
      const hint = panel.querySelector<HTMLElement>('.atk-md-hint');
      if (hint) {
        window.clearTimeout(Number(editor.dataset.mdHintTimer || 0));
        hint.classList.remove('atk-md-hint-gone');
      }
      panel.style.removeProperty('display');
    };
    const hideMdHint = () => {
      const panel = getPanel();
      if (panel) panel.style.setProperty('display', 'none', 'important');
    };
    // hover 显示提示；离开图标且未点时常亮则隐藏
    editor.addEventListener(
      'mouseover',
      (e) => {
        const btn = getMdBtn();
        if (!btn) return;
        if (btn.contains(e.target as Node) && btn.dataset.mdActive !== '1') showMdHint();
      },
      true,
    );
    editor.addEventListener(
      'mouseout',
      (e) => {
        const btn = getMdBtn();
        if (!btn) return;
        const to = (e as MouseEvent).relatedTarget as Node | null;
        if (btn.contains(e.target as Node) && !btn.contains(to) && btn.dataset.mdActive !== '1') {
          hideMdHint();
        }
      },
      true,
    );
    // 点击：拦截原生，MD 常亮、提示消失、聚焦输入框
    editor.addEventListener(
      'click',
      (e) => {
        const btn = getMdBtn();
        if (!btn || !btn.contains(e.target as Node)) return;
        e.preventDefault();
        e.stopPropagation();
        // toggle：已常亮则退出 Markdown 格式，否则进入常亮
        if (btn.dataset.mdActive === '1') {
          btn.dataset.mdActive = '0';
          btn.classList.remove('active');
          hideMdHint();
        } else {
          btn.dataset.mdActive = '1';
          btn.classList.add('active');
          editor.querySelector('.atk-md-hint')?.classList.add('atk-md-hint-gone');
          hideMdHint();
        }
        window.setTimeout(() => textareaEl.focus(), 30);
      },
      true,
    );
    // 点其它插件按钮：清除 MD 常亮
    editor.addEventListener('click', (e) => {
      const btn = getMdBtn();
      if (!btn || btn.contains(e.target as Node)) return;
      if ((e.target as HTMLElement).closest('.atk-plug-btn')) {
        btn.dataset.mdActive = '0';
        btn.classList.remove('active');
      }
    });
  }

  // 长颜文字单独标记，避免放大后溢出（后端表情异步注入也能覆盖）
  const markEmojiItems = () => {
    editor.querySelectorAll<HTMLElement>('.atk-plug-panel-wrap .atk-item').forEach((el) => {
      const text = el.textContent?.trim() ?? '';
      el.classList.toggle('atk-item--text', [...text].length > 2);
    });
  };
  markEmojiItems();
  new MutationObserver(markEmojiItems).observe(editor, {
    childList: true,
    subtree: true,
    characterData: true,
  });

  // 分类栏去线 + 胶囊间距：Artalk 运行时重要样式会覆盖 CSS，这里用 inline important 锁定
  const fixSwitcher = () => {
    const sw = editor.querySelector<HTMLElement>('.atk-grp-switcher');
    if (!sw || sw.dataset.skinFixed === '1') return;
    sw.dataset.skinFixed = '1';
    sw.style.setProperty('gap', '6px', 'important');
    sw.style.setProperty('border', '0', 'important');
    sw.style.setProperty('border-bottom', '0', 'important');
    sw.style.setProperty('box-shadow', 'none', 'important');
    // 左右滑动箭头：分类超出宽度时显示，点击滚动分类栏
    const box = sw.parentElement;
    if (box && !box.querySelector('.atk-swipe-arrows')) {
      const arrows = document.createElement('div');
      arrows.className = 'atk-swipe-arrows';
      const arrowSvg = (dir: 'left' | 'right') =>
        `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${dir === 'left' ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6'}"/></svg>`;
      const left = document.createElement('button');
      left.type = 'button';
      left.className = 'atk-swipe-arrow atk-swipe-left';
      left.setAttribute('aria-label', '向左滑动分类');
      left.innerHTML = arrowSvg('left');
      const right = document.createElement('button');
      right.type = 'button';
      right.className = 'atk-swipe-arrow atk-swipe-right';
      right.setAttribute('aria-label', '向右滑动分类');
      right.innerHTML = arrowSvg('right');
      left.addEventListener('click', (e) => { e.stopPropagation(); sw.scrollBy({ left: -140, behavior: 'smooth' }); });
      right.addEventListener('click', (e) => { e.stopPropagation(); sw.scrollBy({ left: 140, behavior: 'smooth' }); });
      arrows.append(left, right);
      box.appendChild(arrows);
    }
  };

  // 新增「十年之约-B人」分类：20 个官方表情，图片走官方 CDN
  const BREN_STICKERS = [
    ['bren_smug', '嘚瑟'], ['bren_smirk', '猥琐笑'], ['bren_melon', '吃瓜'],
    ['bren_lieflat', '摆烂'], ['bren_speechless', '无语'], ['bren_peek', '暗中观察'],
    ['bren_hello', '你好'], ['bren_ok', 'OK'], ['bren_received', '收到'],
    ['bren_like', '点赞'], ['bren_heart', '比心'], ['bren_cc', 'CC攻击你'],
    ['bren_friendlink', '友链一下'], ['bren_rss', 'RSS蹲你'], ['bren_updated', '更新了速来'],
    ['bren_wip', '装修中，勿催更'], ['bren_newtheme', '主题换了，文章没写'],
    ['bren_403', '403'], ['bren_wormhole', '虫洞串门'], ['bren_renew', '人可以鸽，域名得续'],
  ] as const;
  const BREN_CDN = 'https://www.foreverblog.cn/stickers/bren/v1/';
  const ensureBrenGroup = () => {
    const emojiBox = editor.querySelector<HTMLElement>('.atk-editor-plug-emoticons');
    const wrap = emojiBox?.querySelector<HTMLElement>('.atk-grp-wrap');
    if (!emojiBox || !wrap || emojiBox.querySelector('[data-bren="1"]')) return;
    let sw = emojiBox.querySelector<HTMLElement>('.atk-grp-switcher');
    // 后端未返回表情配置时 Artalk 不生成切换器，这里自建一个（含颜表情 + B人）
    if (!sw) {
      sw = document.createElement('div');
      sw.className = 'atk-grp-switcher';
      const firstGrp = wrap.querySelector<HTMLElement>('.atk-grp');
      const baseTab = document.createElement('span');
      baseTab.dataset.index = '0';
      baseTab.textContent = firstGrp?.dataset.grpName || '颜表情';
      baseTab.classList.add('active');
      sw.appendChild(baseTab);
      emojiBox.insertBefore(sw, wrap);
    }
    const grp = document.createElement('div');
    grp.className = 'atk-grp';
    grp.dataset.index = '98';
    grp.dataset.grpName = '十年之约-B人';
    grp.dataset.type = 'emoticon';
    grp.dataset.bren = '1';
    grp.classList.add('is-hidden');
    BREN_STICKERS.forEach(([code, alt]) => {
      const item = document.createElement('span');
      item.className = 'atk-item atk-item--bren';
      item.title = alt;
      item.dataset.brenCode = code;
      const img = document.createElement('img');
      img.src = `${BREN_CDN}${code}.webp`;
      img.alt = alt;
      img.loading = 'lazy';
      item.appendChild(img);
      grp.appendChild(item);
    });
    wrap.appendChild(grp);
    const tab = document.createElement('span');
    tab.dataset.index = '98';
    tab.dataset.bren = '1';
    tab.textContent = '十年之约-B人';
    sw.appendChild(tab);
  };

  // 新增「常规」分类：一组标准 emoji，置于颜表情之前
  const REGULAR_EMOJI = ['😀', '😁', '🤩', '😍', '😎', '🥰', '😭', '👍', '👏', '🎉', '❤️', '🔥', '✨', '🌸', '🍀'];
  const ensureRegularGroup = () => {
    const sw = editor.querySelector<HTMLElement>('.atk-grp-switcher');
    const wrap = editor.querySelector<HTMLElement>('.atk-grp-wrap');
    if (!sw || !wrap || !wrap.querySelector('.atk-grp') || sw.querySelector('[data-regular="1"]')) return;
    const grp = document.createElement('div');
    grp.className = 'atk-grp';
    grp.dataset.index = '99';
    grp.dataset.grpName = '常规';
    grp.dataset.type = 'emoticon';
    grp.dataset.regular = '1';
    grp.classList.add('is-hidden');
    REGULAR_EMOJI.forEach((text) => {
      const item = document.createElement('span');
      item.className = 'atk-item';
      item.title = text;
      item.textContent = text;
      grp.appendChild(item);
    });
    wrap.insertBefore(grp, wrap.firstChild);
    const tab = document.createElement('span');
    tab.dataset.index = '99';
    tab.dataset.regular = '1';
    tab.textContent = '常规';
    sw.insertBefore(tab, sw.firstChild);
  };
  // 接管分类切换：按 data-index 显示对应分组，避免原生逻辑不识别新增分组
  // 绑定到 editor（面板异步渲染，初始化时尚不存在）
  if (!editor.dataset.switchDelegated) {
    editor.dataset.switchDelegated = '1';
    editor.addEventListener(
      'click',
      (e) => {
        const tab = (e.target as HTMLElement).closest<HTMLElement>('.atk-grp-switcher span[data-index]');
        if (!tab || !editor.contains(tab)) return;
        const idx = tab.dataset.index;
        if (!idx) return;
        const sw = tab.parentElement;
        if (!sw) return;
        e.preventDefault();
        e.stopPropagation();
        sw.querySelectorAll<HTMLElement>('span[data-index]').forEach((s) => {
          s.classList.toggle('active', s === tab);
        });
        editor.querySelectorAll<HTMLElement>('.atk-editor-plug-emoticons .atk-grp').forEach((g) => {
          // 用 class 控制显隐，避免与网格布局的 display:grid !important 冲突
          g.classList.toggle('is-hidden', g.dataset.index !== idx);
        });
      },
      true,
    );
  }

  // 统一分类栏：Artalk 后端表情延迟渲染时可能生成第二套 switcher，
  // 与自建的那套叠成两行。把所有 tab 按 data-index 合并到第一套，移除其余。
  const unifySwitchers = () => {
    const emojiBox = editor.querySelector<HTMLElement>('.atk-editor-plug-emoticons');
    if (!emojiBox) return;
    const switches = Array.from(emojiBox.querySelectorAll<HTMLElement>('.atk-grp-switcher'));
    if (switches.length < 2) return;
    const primary = switches[0];
    const seen = new Set(Array.from(primary.children).map((c) => (c as HTMLElement).dataset.index));
    switches.slice(1).forEach((sw) => {
      Array.from(sw.children).forEach((child) => {
        const el = child as HTMLElement;
        const idx = el.dataset.index;
        if (idx && seen.has(idx)) return;
        if (idx) seen.add(idx);
        primary.appendChild(el);
      });
      sw.remove();
    });
  };

  // 分类切换：仅当前分组参与 flex 布局，其它分组保持隐藏
  const syncGroups = () => {
    unifySwitchers();
    fixSwitcher();
    ensureRegularGroup();
    ensureBrenGroup();
    // 后端表情加载后移除本地兜底分组，避免重复
    const fallback = editor.querySelector<HTMLElement>('.atk-grp[data-local-fallback="1"]');
    const realGroups = editor.querySelectorAll<HTMLElement>('.atk-grp:not([data-local-fallback="1"])');
    if (fallback && realGroups.length) {
      if (!fallback.classList.contains('is-hidden')) {
        realGroups.forEach((g) => g.classList.toggle('is-hidden', g !== realGroups[0]));
        realGroups.forEach((g) => g.classList.toggle('active', g === realGroups[0]));
        editor.querySelectorAll<HTMLElement>('.atk-grp-switcher span[data-index]').forEach((s, i) => {
          s.classList.toggle('active', i === 0);
        });
      }
      fallback.remove();
    }
    // 同步 Artalk 原生 inline display 到 class（新分组初始隐藏由 is-hidden 控制）
    editor.querySelectorAll<HTMLElement>('.atk-editor-plug-emoticons .atk-grp').forEach((g) => {
      if (g.style.display === 'none') g.classList.add('is-hidden');
      g.classList.toggle('is-active-grp', !g.classList.contains('is-hidden'));
    });
    // 分类栏溢出时显示左右滑动箭头
    const sw = editor.querySelector<HTMLElement>('.atk-grp-switcher');
    const arrows = editor.querySelector<HTMLElement>('.atk-swipe-arrows');
    if (sw && arrows) {
      if (sw.dataset.scrollBound !== '1') {
        sw.dataset.scrollBound = '1';
        sw.addEventListener('scroll', () => {
          const of = sw.scrollWidth - sw.clientWidth > 4;
          arrows.querySelector('.atk-swipe-left')?.classList.toggle('atk-swipe-show', of && sw.scrollLeft > 2);
          arrows.querySelector('.atk-swipe-right')?.classList.toggle('atk-swipe-show', of && sw.scrollLeft + sw.clientWidth < sw.scrollWidth - 2);
        }, { passive: true });
      }
      const overflow = sw.scrollWidth - sw.clientWidth > 4;
      arrows.querySelector('.atk-swipe-left')?.classList.toggle('atk-swipe-show', overflow && sw.scrollLeft > 2);
      arrows.querySelector('.atk-swipe-right')?.classList.toggle('atk-swipe-show', overflow && sw.scrollLeft + sw.clientWidth < sw.scrollWidth - 2);
    }
  };
  syncGroups();
  new MutationObserver(syncGroups).observe(editor, {
    attributes: true,
    attributeFilter: ['style'],
    childList: true,
    subtree: true,
  });
  // 表情面板异步渲染较晚，轮询兜底确保 B人分组一定能注入
  let brenTry = 0;
  const brenTimer = window.setInterval(() => {
    syncGroups();
    if (editor.querySelector('.atk-grp[data-bren="1"]') || ++brenTry > 60) {
      window.clearInterval(brenTimer);
    }
  }, 250);

  // 面板贴着图标栏浮出，上方空间够就向上、不够就向下，避免固定高度时被视口裁掉。
  // 高度由 CSS 固定，这里只切换方向 class，不改高度，保证切换分类不跳变。
  const placePanel = () => {
    const bar = editor.querySelector<HTMLElement>('.atk-bottom-left');
    const panelEl = editor.querySelector<HTMLElement>('.atk-plug-panel-wrap');
    if (!bar || !panelEl) return;
    const top = bar.getBoundingClientRect().top;
    const need = 205 + 12; // 固定高度 + 间距
    panelEl.classList.toggle('atk-panel-up', top >= need);
  };
  document.addEventListener('click', () => {
    window.setTimeout(placePanel, 60);
    window.setTimeout(placePanel, 350);
  });
  window.addEventListener('resize', placePanel);
  const panelEl0 = editor.querySelector<HTMLElement>('.atk-plug-panel-wrap');
  if (panelEl0) new ResizeObserver(placePanel).observe(panelEl0);

  // 输入框标签：用 data-label 供 CSS ::before 显示「昵称/邮箱/网址」
  const fields: Array<[string, string, string]> = [
    ['.atk-name', '昵称', '必填'],
    ['.atk-email', '邮箱', '必填'],
    ['.atk-link', '网址', '选填'],
  ];
  fields.forEach(([sel, label, ph]) => {
    const input = editor.querySelector<HTMLInputElement>(sel);
    if (!input || input.parentElement?.classList.contains('atk-field-wrap')) return;
    // input 不支持伪元素，包一层 wrapper 用 ::before 显示加粗标签
    const wrap = document.createElement('span');
    wrap.className = 'atk-field-wrap';
    wrap.dataset.label = label;
    input.parentNode?.insertBefore(wrap, input);
    wrap.appendChild(input);
    input.placeholder = ph;
  });

  // 面板浮层化后，点击面板外的空白处应收起面板（Artalk 原生不响应外部点击）。
  // 直接隐藏面板，不再用 trigger.click() 反切第一个按钮（那会导致再点别的按钮时状态错乱）。
  if (!editor.dataset.panelOutsideBound) {
    editor.dataset.panelOutsideBound = 'true';
    const hidePanel = () => {
      // 清除 MD 常亮态（点外部即退出 MD 模式）
      const mdBtn = Array.from(editor.querySelectorAll<HTMLElement>('.atk-plug-btn')).find((b) => {
        const lbl = b.querySelector('i')?.getAttribute('aria-label') || '';
        return lbl === '预览' || lbl === 'Markdown';
      });
      if (mdBtn?.dataset.mdActive === '1') {
        mdBtn.dataset.mdActive = '0';
        mdBtn.classList.remove('active');
      }
      // 让 Artalk 原生 toggle 关闭当前按钮；MD 已被拦截，直接隐藏面板
      const activeBtn = editor.querySelector<HTMLElement>('.atk-plug-btn.active');
      if (activeBtn && activeBtn !== mdBtn) activeBtn.click();
      else {
        const p = editor.querySelector<HTMLElement>('.atk-plug-panel-wrap');
        if (p) p.style.setProperty('display', 'none', 'important');
      }
    };
    document.addEventListener(
      'click',
      (e) => {
        const panel = editor.querySelector<HTMLElement>('.atk-plug-panel-wrap');
        if (!panel || !panel.offsetHeight) return;
        const target = e.target as HTMLElement;
        // 插件按钮与面板内部都不视为外部点击
        if (target.closest('#post-comment .atk-plug-btn')) return;
        if (panel.contains(target)) return;
        hidePanel();
      },
      true,
    );
  }

  // Markdown 预览面板：Artalk 原预览需输入框有内容才渲染，空时是白板。
  // 水印式语法示例注入到 panel-wrap（Artalk 会重写 preview 内容，放里面会被清掉）。
  const ensureMdHint = () => {
    const wrapEl = editor.querySelector<HTMLElement>('.atk-plug-panel-wrap');
    if (!wrapEl || wrapEl.querySelector('.atk-md-hint')) return;
    const hint = document.createElement('div');
    hint.className = 'atk-md-hint';
    hint.setAttribute('aria-hidden', 'true');
    hint.innerHTML =
      '<div class="atk-md-hint-title">Markdown 快捷写法</div>' +
      '<div class="atk-md-hint-row"><code>**粗体**</code><span>粗体</span><code>*斜体*</code><span>斜体</span></div>' +
      '<div class="atk-md-hint-row"><code>`行内代码`</code><span>代码</span><code>&gt; 引用</code><span>引用</span></div>' +
      '<div class="atk-md-hint-row"><code>[文字](链接)</code><span>超链接</span><code>![](图片地址)</code><span>图片</span></div>' +
      '<div class="atk-md-hint-row"><code>- 列表项</code><span>列表</span><code>``` 代码块 ```</code><span>代码块</span></div>' +
      '<div class="atk-md-hint-foot">在上方输入框书写，预览会实时显示在这里</div>';
    wrapEl.appendChild(hint);
  };
  ensureMdHint();
  let mdTry = 0;
  const mdTimer = window.setInterval(() => {
    ensureMdHint();
    if (editor.querySelector('.atk-md-hint') || ++mdTry > 40) window.clearInterval(mdTimer);
  }, 250);
  const textareaEl2 = editor.querySelector<HTMLTextAreaElement>('.atk-textarea');
  if (textareaEl2) {
    const dismissHint = () => {
      const h = editor.querySelector<HTMLElement>('.atk-md-hint');
      if (h) h.classList.add('atk-md-hint-gone');
    };
    // 仅真正输入内容时淡出；点 MD 自动聚焦不应让示例立刻消失
    textareaEl2.addEventListener('input', dismissHint);
  }

  // 字数统计：在文本框右下角显示「N/500」
  const wrap = editor.querySelector<HTMLElement>('.atk-textarea-wrap');
  const textarea = editor.querySelector<HTMLTextAreaElement>('.atk-textarea');
  if (wrap && textarea) {
    // 右上角水印图标：大尺寸、部分溢出裁切、浅灰低透明，不挡右下角字数统计
    if (!wrap.querySelector('.atk-watermark')) {
      const wm = document.createElement('span');
      wm.className = 'atk-watermark';
      wm.setAttribute('aria-hidden', 'true');
      wm.innerHTML = '<svg t="1797683034207" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="12964"><path d="M768 554.666667a42.666667 42.666667 0 0 1-42.666667-42.666667 213.333333 213.333333 0 1 0-28.586666 106.666667A126.08 126.08 0 0 0 768 640a128 128 0 0 0 128-128 384 384 0 1 0-112.426667 271.573333l-60.586666-60.586666A298.666667 298.666667 0 1 1 810.666667 512a42.666667 42.666667 0 0 1-42.666667 42.666667z m-256 85.333333a128 128 0 1 1 128-128 128 128 0 0 1-128 128z" p-id="12965" fill="currentColor"></path></svg>';
      wrap.appendChild(wm);
    }
    const counter = document.createElement('span');
    counter.className = 'atk-char-count';
    counter.textContent = '0/500';
    wrap.appendChild(counter);
    const max = textarea.maxLength > 0 ? textarea.maxLength : 500;
    const update = () => {
      counter.textContent = `${textarea.value.length}/${max}`;
    };
    textarea.addEventListener('input', update);
    update();
  }
}
