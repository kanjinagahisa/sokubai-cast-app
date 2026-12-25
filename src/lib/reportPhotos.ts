// 使うときに読み込む形（import()）にすると、アプリの更新前から開いたままの画面で
// 部品のファイルが見つからず、写真の表示も送信も失敗する。最初にまとめて読み込む
import * as storage from 'firebase/storage'
import { app, isFirebaseConfigured } from './firebase'

/** 実績レポートに付けるイベント画像と、出勤のときの到着写真。
 *  本番は Firebase Storage、デモはこの端末のブラウザ内（IndexedDB）に保存する */
export interface ReportPhoto {
  id: string
  blob: Blob
  /** 画面に出すための data: URL */
  url: string
}

export const MAX_REPORT_PHOTOS = 5
const MAX_SIDE = 1600

function readAsUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

/** 長い辺を1600pxまでに縮めたJPEGにする。描き直すので、撮影場所などの付加情報も消える */
export async function prepareReportPhoto(file: Blob): Promise<ReportPhoto> {
  const image = new Image()
  image.src = await readAsUrl(file)
  await image.decode()
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))
  const context = canvas.getContext('2d')
  if (!context) throw new Error('canvas が使えません')
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', 0.82),
  )
  if (!blob) throw new Error('画像を変換できません')
  return { id: crypto.randomUUID(), blob, url: await readAsUrl(blob) }
}

function photoDb<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T> | void,
): Promise<T | undefined> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('sokubai-cast-photos', 1)
    open.onupgradeneeded = () => open.result.createObjectStore('photos')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      const tx = db.transaction('photos', mode)
      const request = run(tx.objectStore('photos'))
      tx.oncomplete = () => {
        db.close()
        resolve(request?.result)
      }
      tx.onabort = () => {
        db.close()
        reject(tx.error)
      }
    }
  })
}

function storageRef(path: string) {
  const bucket = storage.getStorage(app!)
  if (import.meta.env.DEV && import.meta.env.VITE_FIREBASE_EMULATORS)
    storage.connectStorageEmulator(bucket, '127.0.0.1', 9199)
  return storage.ref(bucket, path)
}

/** 保存して、レポートに記録する保存先の一覧を返す。1枚でも失敗したら例外になる */
export async function saveReportPhotos(
  castId: string,
  reportId: string,
  photos: ReportPhoto[],
  /** arrival: 到着の写真。あとから本人が消せない（storage.rules） */
  folder: 'evidence' | 'arrival' = 'evidence',
): Promise<string[]> {
  const files = photos.map((photo) => ({
    path: `${folder}/${castId}/${reportId}/${photo.id}.jpg`,
    photo,
  }))
  if (isFirebaseConfigured) {
    await Promise.all(
      files.map(async ({ path, photo }) => {
        await storage.uploadBytes(storageRef(path), photo.blob, {
          contentType: 'image/jpeg',
        })
      }),
    )
  } else if (files.length > 0) {
    await photoDb('readwrite', (store) => {
      for (const { path, photo } of files) store.put(photo.url, path)
    })
  }
  return files.map((f) => f.path)
}

export async function loadReportPhoto(path: string): Promise<string> {
  if (isFirebaseConfigured) {
    return storage.getDownloadURL(storageRef(path))
  }
  const url = await photoDb<string>('readonly', (store) => store.get(path))
  if (!url) throw new Error('この端末に画像がありません')
  return url
}

export async function removeReportPhotos(paths: string[]): Promise<void> {
  if (paths.length === 0) return
  if (isFirebaseConfigured) {
    await Promise.all(
      paths.map(async (path) => {
        await storage.deleteObject(storageRef(path))
      }),
    )
    return
  }
  await photoDb('readwrite', (store) => {
    for (const path of paths) store.delete(path)
  })
}

export async function clearDemoPhotos(): Promise<void> {
  await photoDb('readwrite', (store) => {
    store.clear()
  })
}
