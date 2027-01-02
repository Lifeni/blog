import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'
import type { ImageFunction } from 'astro:content'

const articleSchema = (image: ImageFunction) =>
  z.object({
    name: z.string(),
    subtitle: z.string().optional(),
    description: z.string(),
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
    pattern: ['文章/**/*.{md,mdx}', '存档/**/*.{md,mdx}'],
    base: './src/content',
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
      index: z.boolean().default(true),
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
      location: z.string(),
      path: image(),
      camera: z.string(),
      ai: z.boolean().optional(),
    }),
})

export const collections = {
  文章: articles,
  专题: stories,
  时刻: moments,
}
