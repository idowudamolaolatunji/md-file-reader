import { useState, useCallback, useRef, useEffect } from 'react'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import {
  IconMarkdown,
  IconUpload,
  IconClipboard,
  IconCopy,
  IconTrash,
  IconEye,
  IconCheck,
  IconFileCheck,
  IconFileText,
} from '@tabler/icons-react'

function renderMd(src: string): string {
  if (!src) return ''
  const raw = marked.parse(src) as string
  return DOMPurify.sanitize(raw, {
    ADD_ATTR: ['target', 'rel'],
    FORBID_TAGS: ['script', 'style'],
  })
}

function wordCount(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0
}

export default function App() {
  const [md, setMd] = useState('')
  const [filename, setFilename] = useState('')
  const [pasteMode, setPasteMode] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [copied, setCopied] = useState(false)
  const [splitPct, setSplitPct] = useState(50)
  const [resizing, setResizing] = useState(false)

  const fileRef = useRef<HTMLInputElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const mainRef = useRef<HTMLElement>(null)

  const html = renderMd(md)
  const chars = md.length
  const words = wordCount(md)

  // Force all preview links to open in a new tab
  useEffect(() => {
    previewRef.current?.querySelectorAll('a[href]').forEach((a) => {
      a.setAttribute('target', '_blank')
      a.setAttribute('rel', 'noopener noreferrer')
    })
  }, [html])

  const loadFile = useCallback((file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      setMd(e.target?.result as string)
      setFilename(file.name)
    }
    reader.readAsText(file)
  }, [])

  const onFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) loadFile(file)
    e.target.value = ''
  }

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(true)
  }

  const onDragLeave = (e: React.DragEvent) => {
    if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) {
      setDragging(false)
    }
  }

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragging(false)
      const file = e.dataTransfer.files[0]
      if (file && /\.(md|txt)$/i.test(file.name)) loadFile(file)
    },
    [loadFile],
  )

  const handleCopy = async () => {
    if (!md) return
    await navigator.clipboard.writeText(md)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleClear = () => {
    setMd('')
    setFilename('')
  }

  return (
    <div className={`flex flex-col h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 ${resizing ? 'select-none cursor-col-resize' : ''}`}>
      {/* ── Toolbar ─────────────────────────────────────────────── */}
      <header className="flex items-center gap-2 px-4 h-12 flex-shrink-0 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 z-10">

        {/* Brand */}
        <div className="flex items-center gap-2 min-w-0">
          <IconMarkdown size={20} className="text-blue-600 dark:text-blue-400 flex-shrink-0" />
          <span className="font-semibold text-sm hidden sm:block">MD Reader</span>
          {filename && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full border max-w-[160px] truncate bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400">
              <IconFileText size={11} className="flex-shrink-0" />
              {filename}
            </span>
          )}
        </div>

        {/* Stats */}
        <div className="flex-1 text-center text-xs tabular-nums text-gray-400 dark:text-gray-500">
          {md ? `${chars.toLocaleString()} chars · ${words.toLocaleString()} words` : null}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5">
          {/* Paste toggle */}
          <button
            onClick={() => setPasteMode((p) => !p)}
            className={[
              'inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md border transition-colors cursor-pointer',
              pasteMode
                ? 'bg-blue-600 border-blue-600 text-white hover:bg-blue-700 hover:border-blue-700'
                : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-blue-500 hover:text-blue-600 dark:hover:border-blue-500 dark:hover:text-blue-400',
            ].join(' ')}
          >
            <IconClipboard size={14} />
            <span>Paste</span>
          </button>

          {/* Copy source */}
          <button
            onClick={handleCopy}
            disabled={!md}
            title={copied ? 'Copied!' : 'Copy source'}
            className={[
              'inline-flex items-center justify-center w-8 h-8 rounded-md border transition-colors cursor-pointer',
              'disabled:opacity-40 disabled:cursor-not-allowed',
              copied
                ? 'border-green-500 text-green-600 bg-green-50 dark:bg-green-950/40 dark:border-green-600 dark:text-green-400'
                : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30 dark:hover:border-blue-500 dark:hover:text-blue-400',
            ].join(' ')}
          >
            {copied ? <IconCheck size={15} /> : <IconCopy size={15} />}
          </button>

          {/* Clear */}
          <button
            onClick={handleClear}
            disabled={!md}
            title="Clear"
            className="inline-flex items-center justify-center w-8 h-8 rounded-md border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-red-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 dark:hover:border-red-500 dark:hover:text-red-400"
          >
            <IconTrash size={15} />
          </button>
        </div>
      </header>

      {/* ── Panels ──────────────────────────────────────────────── */}
      <main
        ref={mainRef}
        className="flex flex-col sm:flex-row flex-1 overflow-hidden"
        style={{ '--split': `${splitPct}%` } as React.CSSProperties}
      >

        {/* Left — input */}
        <div className="panel-left relative flex-1 min-w-0 min-h-0">
          {pasteMode ? (
            <textarea
              value={md}
              onChange={(e) => {
                setMd(e.target.value)
                if (filename) setFilename('')
              }}
              placeholder="Paste your Markdown here…"
              spellCheck={false}
              autoFocus
              className="absolute inset-0 w-full h-full p-5 resize-none border-none outline-none bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 font-mono text-sm leading-relaxed placeholder:text-gray-400 dark:placeholder:text-gray-600"
            />
          ) : (
            <div
              onDrop={onDrop}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onClick={() => fileRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && fileRef.current?.click()}
              className={[
                'absolute inset-0 flex flex-col items-center justify-center gap-3.5 p-8 cursor-pointer select-none border-2 border-dashed transition-colors',
                dragging
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/20'
                  : 'border-transparent hover:border-blue-300 dark:hover:border-blue-700 hover:bg-gray-50 dark:hover:bg-gray-900/60',
              ].join(' ')}
            >
              <input
                ref={fileRef}
                type="file"
                accept=".md,.txt"
                onChange={onFileInput}
                className="hidden"
              />

              {md && !dragging ? (
                <>
                  <IconFileCheck size={40} className="text-blue-500 dark:text-blue-400" />
                  <div className="text-center">
                    <p className="font-medium text-sm text-gray-700 dark:text-gray-200">{filename || 'File loaded'}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Drop another file or click to replace</p>
                  </div>
                </>
              ) : (
                <>
                  <IconUpload
                    size={44}
                    className={`transition-colors ${dragging ? 'text-blue-500' : 'text-gray-200 dark:text-gray-700'}`}
                  />
                  <div className="text-center">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Drop a{' '}
                      <strong className="text-gray-700 dark:text-gray-200">.md</strong>
                      {' '}or{' '}
                      <strong className="text-gray-700 dark:text-gray-200">.txt</strong>
                      {' '}file here
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">or click to browse</p>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Draggable divider (desktop) */}
        <div
          onPointerDown={(e) => {
            e.preventDefault()
            e.currentTarget.setPointerCapture(e.pointerId)
            setResizing(true)
          }}
          onPointerMove={(e) => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
            if (!mainRef.current) return
            const { left, width } = mainRef.current.getBoundingClientRect()
            const pct = ((e.clientX - left) / width) * 100
            setSplitPct(Math.min(Math.max(pct, 15), 85))
          }}
          onPointerUp={(e) => {
            e.currentTarget.releasePointerCapture(e.pointerId)
            setResizing(false)
          }}
          onPointerCancel={(e) => {
            e.currentTarget.releasePointerCapture(e.pointerId)
            setResizing(false)
          }}
          className={[
            'hidden sm:flex items-center justify-center flex-shrink-0 w-2 cursor-col-resize select-none group transition-colors',
            resizing
              ? 'bg-blue-100 dark:bg-blue-900/40'
              : 'bg-gray-200 dark:bg-gray-800 hover:bg-blue-100 dark:hover:bg-blue-900/30',
          ].join(' ')}
        >
          <div className={`flex flex-col gap-[3px] transition-opacity ${resizing ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className="block w-[3px] h-[3px] rounded-full bg-blue-400 dark:bg-blue-500" />
            ))}
          </div>
        </div>
        {/* Static horizontal divider (mobile) */}
        <div className="sm:hidden h-px flex-shrink-0 bg-gray-200 dark:bg-gray-800" />

        {/* Right — preview */}
        <div className="panel-right relative flex-1 min-w-0 min-h-0 overflow-y-auto">
          {md ? (
            <div
              ref={previewRef}
              className="prose dark:prose-invert prose-sm sm:prose-base max-w-none p-8 sm:p-10"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-8 text-center">
              <IconEye size={52} className="text-gray-100 dark:text-gray-800" />
              <p className="text-sm text-gray-400 dark:text-gray-600">Preview will appear here</p>
              <span className="text-xs text-gray-300 dark:text-gray-700">
                Upload a file or switch to paste mode
              </span>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
