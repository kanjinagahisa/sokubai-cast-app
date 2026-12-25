import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ImagePlus, X } from 'lucide-react'
import {
  loadReportPhoto,
  MAX_REPORT_PHOTOS,
  prepareReportPhoto,
  type ReportPhoto,
} from '../lib/reportPhotos'
import './ReportPhotos.css'

/** イベント画像を付ける欄。ボタンで選ぶ・貼り付け（Ctrl+V）・ドラッグの3通りで入れられる */
export function ReportPhotoPicker({
  photos,
  onChange,
}: {
  photos: ReportPhoto[]
  onChange: (update: (photos: ReportPhoto[]) => ReportPhoto[]) => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [message, setMessage] = useState('')
  const room = MAX_REPORT_PHOTOS - photos.length

  async function add(files: File[]) {
    if (busy || files.length === 0) return
    if (room <= 0) {
      setMessage(`画像は${MAX_REPORT_PHOTOS}枚までです`)
      return
    }
    setBusy(true)
    setMessage('')
    const results = await Promise.allSettled(
      files.slice(0, room).map(prepareReportPhoto),
    )
    const added = results.flatMap((r) =>
      r.status === 'fulfilled' ? [r.value] : [],
    )
    onChange((current) => [...current, ...added].slice(0, MAX_REPORT_PHOTOS))
    const notes = []
    if (added.length < results.length)
      notes.push(
        `${results.length - added.length}件は読み込めませんでした。JPEGかPNGの写真で試してください`,
      )
    if (files.length > room) notes.push(`画像は${MAX_REPORT_PHOTOS}枚までです`)
    setMessage(notes.join('。'))
    setBusy(false)
  }

  const addRef = useRef(add)
  useEffect(() => {
    addRef.current = add
  })
  useEffect(() => {
    function onPaste(e: ClipboardEvent) {
      const files = [...(e.clipboardData?.files ?? [])].filter((f) =>
        f.type.startsWith('image/'),
      )
      // 文字といっしょにコピーされた画像（表計算など）は、文字の貼り付けを優先する
      if (files.length === 0 || e.clipboardData?.getData('text/plain')) return
      e.preventDefault()
      void addRef.current(files)
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [])

  return (
    <div
      className="report-photos"
      data-dragging={dragging}
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        void add([...e.dataTransfer.files])
      }}
    >
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          void add([...(e.target.files ?? [])])
          e.target.value = ''
        }}
      />
      <button
        type="button"
        className="report-photos-add"
        disabled={busy || room <= 0}
        onClick={() => input.current?.click()}
      >
        <ImagePlus className="h-5 w-5 shrink-0" />
        {busy ? '読み込んでいます…' : 'イベント画像を貼り付け'}
        <span>
          {photos.length}/{MAX_REPORT_PHOTOS}枚
        </span>
      </button>
      <p className="report-photos-hint">
        ボタンで選ぶほか、コピーした画像の貼り付け（Ctrl+V）やドラッグでも入ります
      </p>
      {photos.length > 0 && (
        <ul>
          {photos.map((photo, i) => (
            <li key={photo.id}>
              <PhotoThumb url={photo.url} label={`イベント画像 ${i + 1}`} />
              <button
                type="button"
                className="report-photos-remove"
                aria-label={`イベント画像 ${i + 1} を外す`}
                onClick={() => {
                  setMessage('')
                  onChange((current) =>
                    current.filter((p) => p.id !== photo.id),
                  )
                }}
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {message && (
        <p className="report-photos-message" role="alert">
          {message}
        </p>
      )}
    </div>
  )
}

/** 保存してある画像。提出履歴、運営の承認画面、勤怠で使う */
export function ReportPhotoList({
  paths = [],
  label = 'イベント画像',
}: {
  paths?: string[]
  label?: string
}) {
  if (paths.length === 0) return null
  return (
    <ul className="report-photos mt-2">
      {paths.map((path, i) => (
        <li key={path}>
          <SavedPhoto
            path={path}
            label={paths.length > 1 ? `${label} ${i + 1}` : label}
          />
        </li>
      ))}
    </ul>
  )
}

function SavedPhoto({ path, label }: { path: string; label: string }) {
  const [url, setUrl] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let alive = true
    loadReportPhoto(path).then(
      (value) => alive && setUrl(value),
      () => alive && setFailed(true),
    )
    return () => {
      alive = false
    }
  }, [path])
  if (url) return <PhotoThumb url={url} label={label} />
  return (
    <span className="report-photos-empty">
      {failed ? '表示できません' : '読み込み中'}
    </span>
  )
}

export function PhotoThumb({ url, label }: { url: string; label: string }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  return (
    <>
      <button
        type="button"
        className="report-photos-thumb"
        aria-label={`${label} を大きく見る`}
        onClick={() => setOpen(true)}
      >
        <img src={url} alt={label} />
      </button>
      {open &&
        createPortal(
          <div
            className="report-photos-view"
            role="dialog"
            aria-modal="true"
            aria-label={label}
            onClick={() => setOpen(false)}
          >
            <img src={url} alt={label} />
            <button type="button" autoFocus>
              とじる
            </button>
          </div>,
          document.body,
        )}
    </>
  )
}
