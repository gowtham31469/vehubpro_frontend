// Shrink photos in the browser before uploading them.
//
// Phone cameras produce 3–12 MB photos at 4000+ px, but the backend accepts
// at most 2 MB per image (BRANDING_MAX_UPLOAD_BYTES), and the web server in
// front of it may cap the whole request lower still. Desktop uploads tend to
// be small already, so this mostly matters on mobile. Re-encoding to JPEG also
// turns formats the server rejects (e.g. HEIC, when the browser can decode it)
// into one it accepts.

const MAX_DIMENSION = 2000
const TARGET_MAX_BYTES = 1.8 * 1024 * 1024 // stay safely under the 2 MB server cap
const SERVER_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const QUALITY_STEPS = [0.85, 0.75, 0.65, 0.55]

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Could not read image'))
    }
    img.src = url
  })
}

async function decodeImage(file) {
  // createImageBitmap is faster and honours EXIF rotation via imageOrientation;
  // fall back to an <img> (which also applies EXIF rotation in modern browsers).
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' })
    } catch {
      /* fall through */
    }
  }
  return loadImageElement(file)
}

function canvasToBlob(canvas, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
}

function jpegName(name) {
  const base = (name || 'photo').replace(/\.[^.]+$/, '') || 'photo'
  return `${base}.jpg`
}

/**
 * Returns a File that's safe to upload: the original when it's already a
 * small jpg/png/webp, otherwise a resized JPEG. If the browser can't decode
 * the image at all, the original is returned so the server can still give a
 * proper validation message.
 */
export async function prepareImageForUpload(file) {
  if (!file || !file.type?.startsWith('image/')) return file
  if (SERVER_TYPES.includes(file.type) && file.size <= TARGET_MAX_BYTES) return file

  let source
  try {
    source = await decodeImage(file)
  } catch {
    return file
  }

  const width = source.width || source.naturalWidth
  const height = source.height || source.naturalHeight
  if (!width || !height) return file
  const scale = Math.min(1, MAX_DIMENSION / Math.max(width, height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) return file
  // JPEG has no transparency — paint white first so transparent PNGs don't turn black.
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height)
  if (typeof source.close === 'function') source.close()

  let blob = null
  for (const quality of QUALITY_STEPS) {
    blob = await canvasToBlob(canvas, quality)
    if (blob && blob.size <= TARGET_MAX_BYTES) break
  }
  if (!blob) return file

  return new File([blob], jpegName(file.name), { type: 'image/jpeg', lastModified: Date.now() })
}

export function prepareImagesForUpload(files) {
  return Promise.all(Array.from(files || []).map((f) => prepareImageForUpload(f)))
}
