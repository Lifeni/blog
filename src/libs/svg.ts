import { readFile } from 'node:fs/promises'
import path from 'node:path'

const svgCache = new Map<string, Promise<string>>()

const readSvg = (src: string): Promise<string> =>
  readFile(path.join(process.cwd(), 'public', src.replace(/^\//, '')), 'utf8')

export const getSvg = (src: string): Promise<string> => {
  const cached = svgCache.get(src)
  if (cached) return cached
  const svg = readSvg(src)
  svgCache.set(src, svg)
  return svg
}
