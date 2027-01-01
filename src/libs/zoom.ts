interface SourceSize {
  width: number
  height: number
}

interface ActiveZoom {
  image: HTMLImageElement
  clone: HTMLImageElement
  overlay: HTMLDivElement
  borderRadius: string
  cleanup: () => void
  timer?: number
  closing: boolean
}

const scrollOffset = 40
const transitionClass =
  'transition-[transform,border-radius] duration-300 ease-[cubic-bezier(0.2,0,0.2,1)]'
const zoomClass = `cursor-zoom-in ${transitionClass}`
const openedClass = 'cursor-zoom-out will-change-transform z-999'
const overlayClass =
  'image-zoom-overlay fixed inset-0 z-999 cursor-zoom-out bg-black/50 opacity-0 transition-opacity duration-300'

let activeZoom: ActiveZoom | undefined
let initialized = false

const zoomSourceCache = new Map<string, Promise<boolean>>()

const preloadZoomSource = (image: HTMLImageElement): Promise<boolean> => {
  const src = image.getAttribute('src')
  if (!src) {
    return Promise.resolve(false)
  }

  const url = new URL(src, document.baseURI).href
  if (url === image.currentSrc) {
    return Promise.resolve(false)
  }

  const cached = zoomSourceCache.get(url)
  if (cached) {
    return cached
  }

  const promise = new Promise<boolean>(resolve => {
    const loader = new Image()
    loader.onload = () => {
      loader.decode().then(
        () => resolve(true),
        () => resolve(true),
      )
    }
    loader.onerror = () => {
      zoomSourceCache.delete(url)
      resolve(false)
    }
    loader.src = url
  })

  zoomSourceCache.set(url, promise)

  return promise
}

const getSourceSize = (image: HTMLImageElement): SourceSize => {
  const attributeWidth = Number(image.getAttribute('width'))
  const attributeHeight = Number(image.getAttribute('height'))
  if (attributeWidth > 0 && attributeHeight > 0) {
    return { width: attributeWidth, height: attributeHeight }
  }

  const { naturalWidth, naturalHeight, currentSrc } = image
  const fallback = { width: naturalWidth, height: naturalHeight }
  const srcset = image.getAttribute('srcset')

  if (!srcset || !currentSrc || !naturalWidth || !naturalHeight) {
    return fallback
  }

  const descriptor = srcset
    .split(',')
    .map(entry => entry.trim().split(/\s+/))
    .find(([url]) => new URL(url, document.baseURI).href === currentSrc)?.[1]

  const width = descriptor?.endsWith('w')
    ? Number.parseFloat(descriptor)
    : descriptor?.endsWith('x')
      ? naturalWidth * Number.parseFloat(descriptor)
      : undefined

  if (!width) {
    return fallback
  }

  return {
    width,
    height: Math.round((naturalHeight * width) / naturalWidth),
  }
}

const getTransform = (image: HTMLImageElement, rect: DOMRect): string => {
  const source = getSourceSize(image)
  const { clientWidth, clientHeight } = document.documentElement
  const widthScale =
    Math.min(Math.max(rect.width, source.width), clientWidth) / rect.width
  const heightScale =
    Math.min(Math.max(rect.height, source.height), clientHeight) / rect.height
  const scale = Math.min(widthScale, heightScale)
  const x = clientWidth / 2 - (rect.left + rect.width / 2)
  const y = clientHeight / 2 - (rect.top + rect.height / 2)

  return `translate3d(${x}px, ${y}px, 0) scale(${scale})`
}

const addListeners = (scrollY: number, close: () => void): (() => void) => {
  const handleKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      close()
    }
  }

  const handleScroll = (): void => {
    if (Math.abs(window.scrollY - scrollY) > scrollOffset) {
      close()
    }
  }

  const handleResize = (): void => {
    close()
  }

  const handleTouchStart = (event: TouchEvent): void => {
    if (event.touches.length > 1) {
      close()
    }
  }

  document.addEventListener('keydown', handleKeydown)
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('resize', handleResize)
  document.addEventListener('touchstart', handleTouchStart, { passive: true })

  return (): void => {
    document.removeEventListener('keydown', handleKeydown)
    window.removeEventListener('scroll', handleScroll)
    window.removeEventListener('resize', handleResize)
    document.removeEventListener('touchstart', handleTouchStart)
  }
}

const closeZoom = (): void => {
  const zoom = activeZoom
  if (!zoom || zoom.closing) {
    return
  }

  zoom.closing = true
  zoom.cleanup()

  const finish = (): void => {
    if (activeZoom !== zoom) {
      return
    }

    if (zoom.timer !== undefined) {
      window.clearTimeout(zoom.timer)
    }
    zoom.clone.removeEventListener('transitionend', handleTransitionEnd)
    activeZoom = undefined
    zoom.clone.remove()
    zoom.overlay.remove()
  }

  const handleTransitionEnd = (event: TransitionEvent): void => {
    if (event.target === zoom.clone && event.propertyName === 'transform') {
      finish()
    }
  }

  const duration = Number.parseFloat(
    window.getComputedStyle(zoom.clone).transitionDuration,
  )
  const timeout = (Number.isFinite(duration) ? duration : 0.3) * 1000 + 100

  zoom.clone.addEventListener('transitionend', handleTransitionEnd)
  zoom.timer = window.setTimeout(finish, timeout)
  zoom.overlay.classList.replace('opacity-100', 'opacity-0')
  zoom.clone.style.transform = ''
  zoom.clone.style.borderRadius = zoom.borderRadius
}

const upgradeZoomSource = (zoom: ActiveZoom): void => {
  const src = zoom.image.getAttribute('src')
  if (!src) {
    return
  }

  const url = new URL(src, document.baseURI).href
  if (url === zoom.image.currentSrc) {
    return
  }

  void preloadZoomSource(zoom.image).then(ready => {
    if (!ready || activeZoom !== zoom || zoom.closing) {
      return
    }
    zoom.clone.src = url
  })
}

const openZoom = (image: HTMLImageElement): void => {
  if (activeZoom || !image.complete || !image.naturalWidth) {
    return
  }

  const rect = image.getBoundingClientRect()
  if (!rect.width || !rect.height) {
    return
  }

  const { scrollX, scrollY } = window
  const transform = getTransform(image, rect)
  const clone = image.cloneNode(false) as HTMLImageElement
  const overlay = document.createElement('div')
  const borderRadius = window.getComputedStyle(image).borderRadius

  clone.removeAttribute('id')
  clone.removeAttribute('style')
  clone.removeAttribute('srcset')
  clone.removeAttribute('sizes')
  clone.removeAttribute('alt')
  clone.removeAttribute('title')
  clone.removeAttribute('data-fade')
  clone.removeAttribute('loading')
  clone.setAttribute('aria-hidden', 'true')
  clone.setAttribute('decoding', 'sync')
  clone.classList.remove('image-zoom')
  clone.classList.remove(...zoomClass.split(' '))
  clone.classList.add(...transitionClass.split(' '))
  clone.classList.add(...openedClass.split(' '))
  clone.src = image.currentSrc || image.src

  clone.style.position = 'absolute'
  clone.style.top = `${rect.top + scrollY}px`
  clone.style.left = `${rect.left + scrollX}px`
  clone.style.width = `${rect.width}px`
  clone.style.height = `${rect.height}px`
  clone.style.maxWidth = 'none'
  clone.style.maxHeight = 'none'
  clone.style.margin = '0'
  clone.style.borderRadius = borderRadius
  clone.style.transformOrigin = 'center'
  clone.style.transform = ''

  overlay.className = overlayClass
  document.body.appendChild(overlay)
  document.body.appendChild(clone)

  void clone.offsetWidth

  const zoom: ActiveZoom = {
    image,
    clone,
    overlay,
    borderRadius,
    cleanup: (): void => {},
    closing: false,
  }

  activeZoom = zoom
  zoom.cleanup = addListeners(scrollY, closeZoom)
  overlay.addEventListener('click', closeZoom)

  overlay.classList.replace('opacity-0', 'opacity-100')
  clone.style.transform = transform
  clone.style.borderRadius = '0'
  upgradeZoomSource(zoom)
}

const resetZoom = (): void => {
  const zoom = activeZoom
  if (!zoom) {
    return
  }

  zoom.cleanup()
  if (zoom.timer !== undefined) {
    window.clearTimeout(zoom.timer)
  }
  activeZoom = undefined
  zoom.clone.remove()
  zoom.overlay.remove()
}

const prepareImages = (): void => {
  document.querySelectorAll<HTMLImageElement>('.image-zoom').forEach(image => {
    image.classList.add(...zoomClass.split(' '))
  })
}

const handleClick = (event: MouseEvent): void => {
  const target = event.target
  if (!(target instanceof Element)) {
    return
  }

  if (activeZoom) {
    if (target === activeZoom.overlay || target === activeZoom.clone) {
      closeZoom()
    }
    return
  }

  if (target instanceof HTMLImageElement && target.matches('.image-zoom')) {
    openZoom(target)
  }
}

const preloadTarget = (event: Event): void => {
  const target = event.target
  if (target instanceof HTMLImageElement && target.matches('.image-zoom')) {
    void preloadZoomSource(target)
  }
}

export const initZoom = (): void => {
  if (initialized) {
    return
  }

  initialized = true
  document.addEventListener('click', handleClick)
  document.addEventListener('pointerover', preloadTarget)
  document.addEventListener('touchstart', preloadTarget, { passive: true })
  document.addEventListener('astro:page-load', prepareImages)
  document.addEventListener('astro:before-swap', resetZoom)
  prepareImages()
}
