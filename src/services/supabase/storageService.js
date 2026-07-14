import imageCompression from 'browser-image-compression'
import { requireSupabase } from './client'

async function compressImage(file) {
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') return file
  try {
    return await imageCompression(file, {
      maxSizeMB: 1.2,
      maxWidthOrHeight: 1600,
      useWebWorker: true,
    })
  } catch {
    return file
  }
}

export const storageService = {
  async upload(bucket, file, pathPrefix = '') {
    const sb = requireSupabase()
    const compressed = await compressImage(file)
    const ext = compressed.name.split('.').pop() || 'jpg'
    const path = `${pathPrefix}${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
    const { error } = await sb.storage.from(bucket).upload(path, compressed, {
      cacheControl: '3600',
      upsert: false,
      contentType: compressed.type,
    })
    if (error) throw error
    const { data } = sb.storage.from(bucket).getPublicUrl(path)
    return { path, url: data.publicUrl }
  },

  async uploadMany(bucket, files, pathPrefix = '') {
    const results = []
    for (const file of files) {
      results.push(await this.upload(bucket, file, pathPrefix))
    }
    return results
  },

  async remove(bucket, path) {
    const sb = requireSupabase()
    const { error } = await sb.storage.from(bucket).remove([path])
    if (error) throw error
  },

  async replace(bucket, oldPath, file, pathPrefix = '') {
    if (oldPath) {
      try {
        await this.remove(bucket, oldPath)
      } catch {
        /* ignore missing */
      }
    }
    return this.upload(bucket, file, pathPrefix)
  },
}
