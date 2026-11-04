export type Article = {
  name: string
  description: string
  subtitle?: string
  id: string
  cover?: {
    description: string
    path: ImageMetadata
  }
  license: string
  date: {
    created: Date
    updated: Date
  }
  draft?: boolean
}

export type Archive = Article

export type Story = Article & {
  articles?: string[]
}

export type Moment = {
  name: string
  date: Date
  camera: string
  location: string
  path: ImageMetadata
}
