import type { Article } from '@src/content'

export const linkProps = (href: string): { target?: '_blank'; rel?: string } =>
  href.startsWith('http')
    ? { target: '_blank', rel: 'nofollow noopener noreferrer' }
    : {}

export const getArticleHref = (article: Article): string =>
  `/${article.archived ? 'archives' : 'articles'}/${article.id}`
