import sharp from 'sharp'
import type { ImageMetadata } from 'astro'

export const cardWidths = [320, 400, 512, 640, 750, 828, 1080, 1280, 1668, 2048]

export const coverScale = 1.17

const placeholderCache = new Map<string, Promise<string | undefined>>()

const createPlaceholder = async (
  fsPath: string,
): Promise<string | undefined> => {
  try {
    const buffer = await sharp(fsPath)
      .resize({ width: 160 })
      .blur(7)
      .avif({ quality: 60 })
      .toBuffer()

    return `data:image/avif;base64,${buffer.toString('base64')}`
  } catch {
    return undefined
  }
}

export const getImagePlaceholder = async (
  src: ImageMetadata,
): Promise<string | undefined> => {
  const { format, fsPath } = src as ImageMetadata & { fsPath?: string }

  if (format === 'svg' || !fsPath) {
    return undefined
  }

  const cached = placeholderCache.get(fsPath)
  if (cached) {
    return cached
  }

  const placeholder = createPlaceholder(fsPath)
  placeholderCache.set(fsPath, placeholder)

  return placeholder
}
