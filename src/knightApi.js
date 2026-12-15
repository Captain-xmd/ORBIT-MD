// KnightBot API client (https://knightbotapi.stream). Used as the FIRST source for YouTube audio/video,
// Spotify and TikTok. The older methods (yt-dlp, ytdl-core, tikwm) stay as fallbacks if it fails.

const BASE = (process.env.KNIGHT_API_URL || 'https://knightbotapi.stream').replace(/\/$/, '')
const KEY = process.env.KNIGHT_API_KEY || 'knight'
const ROUTES = {
  audio: process.env.KNIGHT_AUDIO_ROUTE || '/api/download/ytaudio',
  video: process.env.KNIGHT_VIDEO_ROUTE || '/api/download/ytvideo', // check the YouTube MP4 route in the playground
  spotify: process.env.KNIGHT_SPOTIFY_ROUTE || '/api/spotify',
  tiktok: process.env.KNIGHT_TIKTOK_ROUTE || '/api/download/tiktok'
}

const isHttp = (v) => typeof v === 'string' && /^https?:\/\//i.test(v)
const PAGE_URL = /(^|\.)youtu\.?be|open\.spotify\.com/i // the original page link, not a file
const PREFER = ['download', 'download_url', 'downloadUrl', 'nowm', 'no_watermark', 'video', 'play', 'mp3', 'mp4', 'audio', 'url', 'link']
const SKIP = { audio: /thumb|cover|image|avatar|photo/i, video: /thumb|cover|image|avatar|photo|music|audio|author/i }

function findLink(result, kind, source) {
  const skip = kind === 'audio' ? SKIP.audio : SKIP.video
  const ok = (v) => isHttp(v) && v !== source && !PAGE_URL.test(new URL(v).hostname + new URL(v).pathname)
  const scan = (obj) => {
    if (!obj || typeof obj !== 'object') return null
    for (const k of PREFER) if (ok(obj[k])) return obj[k]
    for (const [k, v] of Object.entries(obj)) if (!skip.test(k) && ok(v)) return v
    return null
  }
  const top = scan(result)
  if (top) return top
  for (const [k, v] of Object.entries(result ?? {})) {
    if (skip.test(k)) continue
    const hit = Array.isArray(v) ? v.map(scan).find(Boolean) : scan(v)
    if (hit) return hit
  }
  return null
}

async function call(route, url, kind, extra = {}) {
  const q = new URLSearchParams({ apikey: KEY, ...extra, url })
  const r = await fetch(`${BASE}${route}?${q}`, { signal: AbortSignal.timeout(45_000) })
  let j
  try { j = await r.json() } catch { throw new Error(`KnightBot answered ${r.status} (not JSON)`) }
  if (!r.ok || j.success === false || (j.status && j.status !== 200)) throw new Error(j.error || j.message || `KnightBot refused (${r.status})`)
  const result = j.result ?? j.data ?? {}
  const link = findLink(result, kind, url)
  if (!link) throw new Error('KnightBot returned no download link')
  return { title: result.title || result.name || '', link }
}

export const knightAudio = (url) => call(ROUTES.audio, url, 'audio', { format: '128kbps' })
export const knightVideo = (url) => call(ROUTES.video, url, 'video')
export const knightSpotify = (url) => call(ROUTES.spotify, url, 'audio')
export const knightTiktok = (url) => call(ROUTES.tiktok, url, 'video')

/** Download a file link into a Buffer. Refuses anything bigger than maxMB. */
export async function fetchBuffer(link, maxMB = 60) {
  const r = await fetch(link, { signal: AbortSignal.timeout(120_000), redirect: 'follow' })
  if (!r.ok) throw new Error(`Download link answered ${r.status}`)
  const len = Number(r.headers.get('content-length') || 0)
  if (len > maxMB * 1024 * 1024) throw new Error('That file is too large to send. Pick something shorter.')
  const buf = Buffer.from(await r.arrayBuffer())
  if (buf.length > maxMB * 1024 * 1024) throw new Error('That file is too large to send. Pick something shorter.')
  if (buf.length < 10_000) throw new Error('Download link returned an empty file')
  return buf
}
