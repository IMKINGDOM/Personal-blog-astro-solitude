import { Solitude } from '../core/api';
import { lifecycle } from '../core/lifecycle';
import type { CommentProvider } from '../types';
import { commentText, setStatus } from './shared';
import { enhanceArtalkSkin } from './artalk-skin';
export const initializeOtherProviders = async (enabled: CommentProvider[]) => {
  const cdn = Solitude.config.cdn || {};
  const signal = lifecycle.signal;
  for (const provider of enabled.filter((p) => p !== 'valine')) {
    const selector = {
      twikoo: '#twikoo',
      waline: '#waline-wrap',
      artalk: '#artalk-wrap',
      giscus: '.giscus-comment',
    }[provider as 'twikoo' | 'waline' | 'artalk' | 'giscus'];
    const mount = document.querySelector<HTMLElement>(selector);
    if (!mount || mount.dataset.initialized === 'true') continue;
    if (
      Solitude.config.comment.lazyload &&
      mount.dataset.lazyReady !== 'true' &&
      'IntersectionObserver' in window
    ) {
      if (mount.dataset.observing === 'true') continue;
      mount.dataset.observing = 'true';
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            observer.disconnect();
            mount.dataset.lazyReady = 'true';
            void initializeOtherProviders([provider]);
          }
        },
        { rootMargin: '200px' },
      );
      observer.observe(mount);
      Solitude.onPageCleanup(() => observer.disconnect());
      continue;
    }
    mount.dataset.initialized = 'true';
    try {
      const config = Solitude.config[provider] || {};
      if (provider === 'giscus') {
        const config = Solitude.config.giscus;
        const script = document.createElement('script');
        script.src = 'https://giscus.app/client.js';
        script.async = true;
        script.crossOrigin = 'anonymous';
        const attributes = {
          repo: config.repo,
          'repo-id': config.repo_id,
          'category-id': config.category_id,
          mapping: config.mapping || 'pathname',
          theme:
            document.documentElement.dataset.theme === 'dark'
              ? config.theme.dark
              : config.theme.light,
          lang: document.documentElement.lang,
          'reactions-enabled': '1',
          'emit-metadata': '0',
          'input-position': 'top',
          ...config.option,
        };
        for (const [name, value] of Object.entries(attributes))
          script.setAttribute(`data-${name}`, String(value));
        mount.append(script);
        Solitude.onPageCleanup(() => mount.replaceChildren());
        continue;
      }
      if (provider === 'waline' && cdn.waline_css)
        await Solitude.loadStyle(cdn.waline_css);
      if (provider === 'artalk' && cdn.artalk_css)
        await Solitude.loadStyle(cdn.artalk_css);
      await Solitude.loadScript(cdn[provider]);
      if (signal.aborted || !mount.isConnected) continue;
      const options: Record<string, unknown> = {
        ...config,
        ...config.option,
        el: selector,
        path: location.pathname,
      };
      delete options.option;
      let instance: { destroy?(): void } | undefined;
      if (provider === 'twikoo') instance = await window.twikoo!.init(options);
      if (provider === 'waline') instance = window.Waline!.init(options);
      if (provider === 'artalk') {
        instance = window.Artalk!.init({
          darkMode:
            document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
          ...options,
          pageKey: location.pathname,
          pageTitle: document.title,
        });
        // 侧栏通知中心是挂在 body 下的跨域 iframe，按本站日夜同步 darkMode
        const syncSidebarTheme = () => {
          const iframe = document.querySelector<HTMLIFrameElement>(
            '.atk-layer-wrap .atk-sidebar-iframe-wrap iframe',
          );
          if (!iframe?.src.includes('/sidebar/')) return;
          const url = new URL(iframe.src);
          const dark = document.documentElement.dataset.theme === 'dark' ? '1' : '0';
          if (url.searchParams.get('darkMode') !== dark) {
            url.searchParams.set('darkMode', dark);
            iframe.src = url.toString();
          }
        };
        const themeObserver = new MutationObserver(syncSidebarTheme);
        themeObserver.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['data-theme'],
        });
        const openSidebarSync = (e: MouseEvent) => {
          if (!(e.target as HTMLElement | null)?.closest?.('[data-action="open-sidebar"]')) return;
          window.setTimeout(syncSidebarTheme, 80);
          window.setTimeout(syncSidebarTheme, 400);
        };
        document.addEventListener('click', openSidebarSync, true);
        Solitude.onPageCleanup(() => {
          themeObserver.disconnect();
          document.removeEventListener('click', openSidebarSync, true);
        });
        // 兜底：本地登录态失效时，Artalk 会带 x-artalk-guest 头请求，
        // 触发 CORS 预检失败并显示 "Artalk Error"。检测到该错误且本地确有 token 时，
        // 仅清除本地登录态并重载一次（不动服务器评论数据）。
        const RECOVER_KEY = 'artalk-token-recovered-at';
        let recoverChecks = 0;
        const recoverTimer = window.setInterval(() => {
          if (++recoverChecks > 80) {
            window.clearInterval(recoverTimer);
            return;
          }
          const layer = mount.querySelector<HTMLElement>('.atk-error-layer');
          if (!layer || !/Failed to fetch|Failed to load comments|TypeError/i.test(layer.textContent || '')) return;
          let hasToken = false;
          try {
            const raw = localStorage.getItem('ArtalkUser');
            hasToken = !!(raw && JSON.parse(raw)?.token);
          } catch {}
          if (!hasToken) return;
          const last = Number(sessionStorage.getItem(RECOVER_KEY) || 0);
          if (Date.now() - last < 10000) return;
          sessionStorage.setItem(RECOVER_KEY, String(Date.now()));
          localStorage.removeItem('ArtalkUser');
          window.clearInterval(recoverTimer);
          location.reload();
        }, 250);
        Solitude.onPageCleanup(() => window.clearInterval(recoverTimer));
        // Artalk 异步渲染编辑器，等 DOM 就绪后套用仿 Twikoo 皮肤
        const applySkin = () => enhanceArtalkSkin(mount);
        applySkin();
        const skinTimer = window.setInterval(() => {
          applySkin();
          if (mount.querySelector('.atk-main-editor')) window.clearInterval(skinTimer);
        }, 100);
        // 待审提示：铃铛警示图标 + 雅致文案 + 移到评论正文下方（Artalk 默认 prepend 在正文上方）
        const PENDING_TEXT = '笺言待渡，独呈君目，劳卿静候！';
        const PENDING_ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 17h-11a4 4 0 0 0 2 -3v-3a7 7 0 0 1 4 -6a2 2 0 1 1 4 0a7 7 0 0 1 4 6v1.5" /><path d="M9 17v1a3 3 0 0 0 6 0v-1" /><path d="M19 16v3" /><path d="M19 22v.01" /></svg>`;
        // 空评论态：在「授人玫瑰，手有余香」下方附一行更小的温和提示
        const ETIQUETTE_TEXT = '愿每一次落笔，皆存温和与真诚。倘有不妥之处，可移步页脚举报栏相告。';
        const enhanceCommentExtras = () => {
          mount
            .querySelectorAll<HTMLElement>('.atk-comment > .atk-main > .atk-body > .atk-pending')
            .forEach((pending) => {
              if (pending.dataset.enhanced !== '1') {
                pending.innerHTML = `${PENDING_ICON}<span>${PENDING_TEXT}</span>`;
                pending.dataset.enhanced = '1';
              }
              const content = pending.parentElement?.querySelector(':scope > .atk-content');
              if (content && content.nextElementSibling !== pending) {
                content.after(pending);
              }
            });
          const wrap = mount.querySelector<HTMLElement>('.atk-list-comments-wrap');
          const noComment = wrap?.querySelector<HTMLElement>(':scope > .atk-list-no-comment');
          if (wrap && noComment && !wrap.querySelector(':scope > .comment-etiquette-tip')) {
            const tip = document.createElement('p');
            tip.className = 'comment-etiquette-tip';
            tip.textContent = ETIQUETTE_TEXT;
            noComment.after(tip);
          }
        };
        enhanceCommentExtras();
        const pendingObserver = new MutationObserver(enhanceCommentExtras);
        pendingObserver.observe(mount, { childList: true, subtree: true });
        Solitude.onPageCleanup(() => pendingObserver.disconnect());
      }
      if (signal.aborted) instance?.destroy?.();
      else Solitude.onPageCleanup(() => instance?.destroy?.());
    } catch {
      if (signal.aborted || !mount.isConnected) continue;
      mount.dataset.initialized = 'false';
      setStatus(
        mount,
        commentText('error', 'Unable to load comments'),
        'error',
      );
    }
  }
};
