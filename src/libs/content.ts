import dayjs from '@libs/dayjs'
import { getCollection } from 'astro:content'
import type { CollectionEntry } from 'astro:content'
import type { Article, Moment, Story } from '@src/content'

const isVisible = (draft?: boolean): boolean => import.meta.env.DEV || !draft
const isArchived = (entry: CollectionEntry<'文章'>): boolean =>
  entry.id.startsWith('存档/')

export const getArticleEntries = async (): Promise<
  CollectionEntry<'文章'>[]
> => {
  const articles = await getCollection('文章')
  return articles.filter(
    entry => !isArchived(entry) && isVisible(entry.data.draft),
  )
}

export const getArchiveEntries = async (): Promise<
  CollectionEntry<'文章'>[]
> => {
  const archives = await getCollection('文章')
  return archives.filter(
    entry => isArchived(entry) && isVisible(entry.data.draft),
  )
}

export const getStoryEntries = async (): Promise<CollectionEntry<'专题'>[]> => {
  const stories = await getCollection('专题')
  return stories.filter(({ data }) => isVisible(data.draft))
}

export const getMomentEntries = async (): Promise<CollectionEntry<'时刻'>[]> =>
  getCollection('时刻')

export const getHomeArticles = async (): Promise<Article[]> => {
  const hiddenArticleIds = new Set(
    (await getStories())
      .filter(story => !story.index)
      .flatMap(story => story.articles ?? []),
  )
  return (await getArticleEntries())
    .filter(({ data }) => !hiddenArticleIds.has(data.id))
    .map(entry => ({ ...entry.data, archived: false }))
    .sort((a, b) => dayjs(b.date.created).unix() - dayjs(a.date.created).unix())
}

export const getTimelineArticles = async (): Promise<Article[]> =>
  (await getCollection('文章'))
    .filter(({ data }) => isVisible(data.draft))
    .map(entry => ({ ...entry.data, archived: isArchived(entry) }))
    .sort((a, b) => dayjs(b.date.created).unix() - dayjs(a.date.created).unix())

export const getStories = async (): Promise<Story[]> =>
  (await getStoryEntries())
    .map(({ data }) => data)
    .sort((a, b) => dayjs(b.date.updated).unix() - dayjs(a.date.updated).unix())

export const getMoments = async (): Promise<Moment[]> =>
  (await getMomentEntries())
    .map(({ data }) => data)
    .sort((a, b) => dayjs(b.date).unix() - dayjs(a.date).unix())

export const getStoryArticlesMap = async (
  stories: Story[],
): Promise<Map<string, Article[]>> => {
  const articles = (await getCollection('文章')).filter(({ data }) =>
    isVisible(data.draft),
  )
  return new Map(
    stories.map(story => [
      story.id,
      articles
        .filter(({ data }) => (story.articles ?? []).includes(data.id))
        .sort(
          (a, b) =>
            dayjs(b.data.date.created).unix() -
            dayjs(a.data.date.created).unix(),
        )
        .map(entry => ({
          ...entry.data,
          archived: isArchived(entry),
        })),
    ]),
  )
}

export const getStoryArticles = async (story: Story): Promise<Article[]> =>
  (await getStoryArticlesMap([story])).get(story.id) ?? []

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
        (a, b) => dayjs(b.date.created).unix() - dayjs(a.date.created).unix(),
      ),
    }))
    .sort((a, b) => b.year - a.year)
}
