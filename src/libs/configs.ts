export const sites = {
  main: {
    name: '记录干杯',
    description: '欢迎来到「记录干杯」，在这里记录下一些回忆，做点有趣的事。',
    color: '#F8D800',
    favicon: '/favicon.svg',
  },
  dev: {
    name: '代码可行',
    description: '这里有一些做过的开源项目。',
    color: '#03A9F4',
    favicon: '/dev/favicon.svg',
    github: 'Lifeni',
  },
  lab: {
    name: '时间之外',
    description: '在这里做一些有意思的东西。',
    color: '#F44336',
    favicon: '/lab/favicon.svg',
  },
  server: {
    name: '越过长城',
    description:
      'Across the Great Wall we can reach every corner of the world.',
    color: '#28C76F',
    favicon: '/server/favicon.svg',
  },
} as const

export const pages = [
  {
    name: '文章',
    href: '/',
    icon: ['ri:book-fill', 'ri:book-open-fill'],
    id: 'articles',
  },
  {
    name: '专题',
    href: '/stories',
    icon: ['ri:chat-3-fill', 'ri:chat-thread-fill'],
    id: 'stories',
  },
  {
    name: '存档',
    href: '/archives',
    icon: ['ri:folder-3-fill', 'ri:folder-open-fill'],
    id: 'archives',
  },
  {
    name: '时刻',
    href: '/moments',
    icon: ['ri:camera-fill', 'ri:film-fill'],
    id: 'moments',
  },
]

export const travellings = {
  name: '开往',
  href: 'https://www.travellings.cn/go.html',
  avatar: '/friends/travellings.svg',
}

export const up = {
  name: '回到顶部',
  href: '#up',
  icon: 'ri:triangle-fill',
}

export const apps = [
  {
    name: '应用',
    items: [
      { name: '记录干杯', href: '/', avatar: '/favicon.svg' },
      { name: '代码可行', href: '/dev', avatar: '/dev/favicon.svg' },
      { name: '时间之外', href: '/lab', avatar: '/lab/favicon.svg' },
      { name: '越过长城', href: '/server', avatar: '/server/favicon.svg' },
      {
        name: '随意链接',
        href: 'https://iokl.link',
        avatar: '/apps/iokl.link.svg',
      },
      {
        name: '数据有限',
        href: 'https://file.lifeni.life',
        avatar: '/apps/file.lifeni.life.svg',
      },
    ],
  },
  {
    name: '朋友',
    items: [
      {
        name: 'Nanako',
        href: 'https://web.archive.org/web/20240226171341/https://tanakarino.cn/',
        avatar: '/friends/Nanako.webp',
      },
      {
        name: 'bluebonnet27',
        href: 'https://bluebonnet27.github.io/',
        avatar: '/friends/bluebonnet27.webp',
      },
      {
        name: 'GluttonK',
        href: 'https://blog.csdn.net/GluttonK/',
        avatar: '/friends/GluttonK.webp',
      },
      {
        name: 'Wumbuk',
        href: 'https://blog.csdn.net/qq_48081868/',
        avatar: '/friends/Wumbuk.webp',
      },
      {
        name: '朝花夕拾',
        href: 'https://shenshijiu.com/',
        avatar: '/friends/朝花夕拾.webp',
      },
      {
        name: 'ss967',
        href: 'https://web.archive.org/web/20231001045610/https://ssblog.top/',
        avatar: '/friends/ss967.webp',
      },
      {
        name: 'Bakapiano',
        href: 'https://bakapiano.github.io/',
        avatar: '/friends/Bakapiano.webp',
      },
      travellings,
    ],
  },
  {
    name: '网站',
    items: [
      {
        name: '网上邻居',
        href: 'https://life.lifeni.life',
        avatar: '/apps/life.lifeni.life.svg',
      },
      {
        name: '那年夏天',
        href: 'https://the-algorithm.dist.run/',
        avatar: '/apps/the-algorithm.dist.run.svg',
      },
    ],
  },
]

export const links = [
  [
    {
      name: '由「又拍云」提供 CDN 加速与云储存服务',
      href: 'https://www.upyun.com/?utm_source=lianmeng&utm_medium=referral',
    },
  ],
  [
    { name: '鲁ICP备19006085号', href: 'https://beian.miit.gov.cn' },
    {
      name: '鲁公网安备37132102371392号',
      href: 'http://www.beian.gov.cn/portal/registerSystemInfo?recordcode=37132102371392',
    },
  ],
]

const archiveIds = [
  '2024-02-29',
  'algorithm-sudoku',
  'before-coding',
  'change-the-world',
  'cloud-server',
  'cmd-scp',
  'code-snippets',
  'cookies-issue',
  'deploy-with-github-actions',
  'es-features',
  'github-actions-example',
  'hello-boinc',
  'install-arch-linux',
  'install-rime',
  'java-restful-server',
  'js-deep-clone',
  'js-object-intl',
  'js-size-position',
  'learn-javascript',
  'missing-semester',
  'node-proxy',
  'ssh-to-docker',
  'steve-jobs',
  'this-website',
  'translate-callback-hell',
  'use-docker',
  'use-git',
  'use-git-flow',
  'windows-config',
]

export const redirects = {
  '/article/bye-2023': '/articles/bye-2023',
  '/story/bye-2024': '/articles/bye-2024',
  '/articles/update-2026-01': '/articles/update-2026',
  ...Object.fromEntries(
    archiveIds.map(id => [`/article/${id}`, `/archives/${id}`]),
  ),
}
