import type { ImageFunction } from 'astro:content'
import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const articleSchema = (image: ImageFunction) =>
  z.object({
    name: z.string(),
    description: z.string(),
    subtitle: z.string().optional(),
    id: z.string(),
    cover: z
      .object({
        description: z.string(),
        path: image(),
      })
      .optional(),
    license: z.string().default('CC-BY-SA-4.0'),
    date: z.object({
      created: z.date(),
      updated: z.date(),
    }),
    draft: z.boolean().optional(),
  })

const articles = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/文章',
  }),
  schema: ({ image }) => articleSchema(image),
})

const archives = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/存档',
  }),
  schema: ({ image }) => articleSchema(image),
})

const stories = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/专题',
  }),
  schema: ({ image }) =>
    articleSchema(image).extend({
      articles: z.array(z.string()).optional(),
    }),
})

const moments = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/时刻',
  }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      date: z.date(),
      camera: z.string(),
      location: z.string(),
      path: image(),
    }),
})

export const collections = {
  文章: articles,
  存档: archives,
  专题: stories,
  时刻: moments,
}
