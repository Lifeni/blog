import type { CollectionEntry } from 'astro:content'

export type Article = CollectionEntry<'文章'>['data'] & {
  archived?: boolean
}
export type Story = CollectionEntry<'专题'>['data']
export type Moment = CollectionEntry<'时刻'>['data']
