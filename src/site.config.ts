import { defineSolitudeConfig } from './lib/config';

export default defineSolitudeConfig({
  site: 'https://blog.step-forward.cn',
  title: "STEP 跬步·Nick's Blog",
  description: '立志于远方的一抹斜杠\n无论是工作 还是生活\n热情都来自于汲取新的养分\n最终又归于一些小小的创作',
  locale: 'zh-CN',
  timeZone: 'Asia/Shanghai',
  hasCJKLanguage: true,
  author: { name: 'STEP 跬步' },
  menus: [
    {
      name: '文章',
      children: [
        { name: '素笺拾墨', url: '/archives/', icon: 'icon-file-description' },
        { name: '墨痕分卷', url: '/categories/', icon: 'icon-list-details' },
        { name: '卷列寻章', url: '/tags/', icon: 'icon-tag' },
      ],
    },
    {
      name: '探索',
      children: [
        { name: '浮光拾瞬', url: '/gallery/', icon: 'icon-filters' },
        { name: '步履鸿迹', url: '/footprints/', icon: 'icon-map-pin' },
        { name: '阅序拾遗', url: '/reading/', icon: 'icon-book' },
        { name: '影中镜像', url: '/cinema/', icon: '/img/icons/film.svg' },
      ],
    },
    {
      name: '我的',
      children: [
        { name: '一隅片言', url: '/about/', icon: 'icon-user' },
        { name: '器以载光', url: '/equipment/', icon: 'icon-apps' },
        { name: '微言琐记', url: '/brevity/', icon: 'icon-messages' },
      ],
    },
    {
      name: '友链',
      children: [
        { name: '时光之约', url: '/time-pact/', icon: '/img/icons/hourglass.svg' },
        { name: '客至留声', url: '/guest-voice/', icon: '/img/icons/message-dots.svg' },
        { name: '别院灯火', url: '/links/', icon: '/img/icons/bulb.svg' },
      ],
    },
  ],
  theme: {
    site: {
      name: { class: 'text', custom: 'STEP 跬步' },
      icon: '/img/logo-favicon.png',
    },
    // 首屏加载过渡：全屏 loader + 顶部进度条（参照時光博客的 Anzhiyu 加载层）
    loading: { fullpage: true, pace: true },
    lightbox: 'fancybox',
    nav: {
      group: {
        项目: [
          {
            name: '主站Galaxy',
            url: 'https://www.step-forward.cn/',
            icon: '/img/logo-favicon.png',
          },
          {
            name: '跬步博客',
            url: 'https://github.com/IMKINGDOM/Personal-blog-astro-solitude',
            icon: '/img/logo.svg',
          },
          {
            name: '更新日志',
            url: '/changelog/',
            icon: '/img/icons/menu-changelog-esc.png',
          },
        ],
      },
    },
    hometop: {
      banner: {
        title: '以文字记录，以跬步前行',
        desc: '一个基于 Astro 的博客，收录指南、示例与内容组件。',
      },
    },
    aside: {
      home: { noSticky: 'about,wechat,date', Sticky: 'allInfo,heatmap' },
      post: { noSticky: 'about,wechat,date', Sticky: 'newestPost,allInfo,heatmap' },
      page: { noSticky: 'about,wechat,date', Sticky: 'newestPost,allInfo,heatmap' },
      my_card: {
        description: '一抹斜杠 直指星辰',
        content: '立志于远方的一抹斜杠\n无论是工作 还是生活\n热情都来自于汲取新的养分\n最终又归于一些小小的创作\n立于此方小天地\n执笔万里饮长风\n若问有何可取处\n尽在文字山海中',
        state: {
          morning: '早上好，愿你今日顺遂',
          noon: '中午好，记得稍作休息',
          afternoon: '下午好，继续保持热爱',
          night: '晚上好，静享文字时光',
          goodnight: '夜深了，早点休息',
        },
        witty_words: [
          '一抹斜杠，直指星辰',
          '笔墨为刃，此地为驿',
          '山不来见我，我自去见山',
          '读万卷书，行万里路',
          '执笔万里饮长风',
        ],
        information: [
          {
            name: 'GitHub',
            url: 'https://github.com/IMKINGDOM/Personal-blog-astro-solitude',
            icon: 'fab fa-github',
          },
        ],
      },
    },
    footer: {
      information: {
        left: [
          {
            name: 'GitHub',
            url: 'https://github.com/IMKINGDOM/Personal-blog-astro-solitude',
            icon: 'fab fa-github',
          },
        ],
        right: [{ name: 'RSS', url: '/index.xml', icon: 'fas fa-rss' }],
      },
      links: [
        { name: '订阅', url: '/rss/' },
        { name: '留言', url: '/message/' },
        { name: '反馈', url: '/feedback/' },
        { name: '举报', url: '/report/' },
        { name: '声明', url: '/statement/' },
      ],
      beian: [{ name: '苏ICP备2026094195号-1', url: 'https://beian.miit.gov.cn/', icon: '/img/icons/icp-beian-color.png' }],
      group: {
        探索: [
          { name: '文章', url: '/archives/' },
          { name: '分类', url: '/categories/' },
        ],
        关于: [
          { name: 'STEP 跬步', url: '/about/' },
          { name: '友链', url: '/links/' },
        ],
        协议: [
          { name: '隐私协议', url: '/privacy/' },
          { name: '版权协议', url: '/copyright/' },
        ],
        星驰: [{ name: '博客社群', url: '#' }],
      },
    },
    capsule: { enable: false, id: '7298728834454061071', type: 'playlist', server: 'qishui' },
    // 评论：Artalk 自建后端，经 api.step-forward.cn/artalk 的 HTTPS 反代访问（全员可用，无混合内容警告）
    comment: { use: 'artalk', lazyload: true },
    artalk: {
      server: 'https://api.step-forward.cn/artalk',
      site: 'STEP 跬步',
      option: {
        placeholder: '请友善发言，勿发布违法违规或广告内容。举报入口在页脚。\n山高路远，下一次再见已不知何时，留下些文字吧，不要让此地荒芜 (つ﹏⊂)',
        noComment: '授人玫瑰，手有余香',
      },
    },
    cdn: {
      artalk: 'https://cdn.jsdelivr.net/npm/artalk@2.10.1/dist/Artalk.js',
      artalk_css: 'https://cdn.jsdelivr.net/npm/artalk@2.10.1/dist/Artalk.css',
    },
    post: {
      meta: { locate: false },
      covercolor: { enable: true, mode: 'local' },
    },
    brevity: { enable: true },
    keyboard: {
      enable: true,
      list: [
        { modifier: 'shift', key: 'D', action: 'toggleTheme' },
        { modifier: 'mod', key: 'F', action: 'openSearch' },
        { modifier: 'shift', key: 'K', action: 'toggleKeyboard' },
      ],
    },
    search: { tags: ['Astro', '跬步', 'MDX'], local: { preload: true } },
    pwa: { enable: true },
  },
});
