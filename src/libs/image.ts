import sharp from 'sharp'
import type { ImageMetadata } from 'astro'

const placeholderCache = new Map<string, Promise<string | undefined>>()

const createPlaceholder = async (
  fsPath: string,
): Promise<string | undefined> => {
  try {
    const buffer = await sharp(fsPath)
      .resize({ width: 64 })
      .blur(3)
      .webp({ quality: 65 })
      .toBuffer()

    return `data:image/webp;base64,${buffer.toString('base64')}`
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
