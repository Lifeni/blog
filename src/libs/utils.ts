import type { Article } from '@src/content'

export const groupArticlesByYear = (
  articles: Article[],
): {
  year: number
  articles: Article[]
}[] => {
  const groups: Record<number, Article[]> = {}

  articles.forEach(article => {
    const year = article.date.created.getFullYear()
    if (!groups[year]) {
      groups[year] = []
    }
    groups[year].push(article)
  })

  return Object.entries(groups)
    .map(([year, articles]) => ({
      year: parseInt(year),
      articles: articles.sort(
        (a, b) => b.date.created.getTime() - a.date.created.getTime(),
      ),
    }))
    .sort((a, b) => b.year - a.year)
}
