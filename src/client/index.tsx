/**
 * dsh-LaTexEditor client 半：左侧栏全局面板（`sidebar.panellist` 图标 + `main` 键位面板）。
 *
 * 面板两态——首页目录页（书稿卡片网格）→ 项目页（下沉编辑区 + PDF 预览列）。
 * 编辑区读写 `<书稿>/<texName>`（/latex-editor/read|write），
 * PDF 预览复用插件自带卡片 card/pdf 的 iframe。
 *
 * 约束：不 import 任何 dsh Client 内部包，React / react/jsx-runtime 由
 * 浏览器模块表提供；样式走 styles.ts 字符串；只用主题别名 token。
 */
import { useEffect, useRef, useState } from 'react'
import { styles } from './styles'

// ---------------- 类型（结构化子集，不依赖 dsh 包） ----------------

interface SlotRegistration {
  name: string
  id?: string
  key?: string
  order?: number
  label?: string | (() => string)
  inject?: () => Record<string, unknown>
}

interface SlotsService {
  inject(name: string, register: () => unknown): () => void
  register(options: SlotRegistration, component: unknown): unknown
}

interface ClientContext {
  slots: SlotsService
  effect(fn: () => void | (() => void), label?: string): void
}

export const inject = ['slots']

const PANEL_ID = 'latex-editor'
const STYLE_ATTR = 'data-plugin-css'
const STYLE_ID = 'dsh-latex-editor'
const STORE_KEY = 'dsh-latex-editor:workspace'
const PREVIEW_KEY = 'dsh-latex-editor:preview-width'

// ---------------- 数据 ----------------

interface WorkspaceItem {
  id: string
  title: string
  path: string
}

type Phase = 'loading' | 'ready' | 'error' | 'empty'

interface BookItem {
  name: string
  texName: string
  pdf: { exists: boolean; fresh: boolean; mtime: number }
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

function readStoredWorkspace(): string {
  try {
    return window.localStorage.getItem(STORE_KEY) ?? ''
  } catch {
    return ''
  }
}

function storeWorkspace(id: string): void {
  try {
    window.localStorage.setItem(STORE_KEY, id)
  } catch {
    // 隐私模式 / 存储被禁：仅本会话内存态
  }
}

function readStoredPreview(): number {
  try {
    const raw = window.localStorage.getItem(PREVIEW_KEY)
    const n = raw === null ? NaN : Number(raw)
    return Number.isFinite(n) && n >= 24 && n <= 72 ? n : 50
  } catch {
    return 50
  }
}

function storePreview(width: number): void {
  try {
    window.localStorage.setItem(PREVIEW_KEY, String(Math.round(width)))
  } catch {
    // 忽略
  }
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null
  return value as Record<string, unknown>
}

/** /api/books 顶层是数组；结构演进时也接受 {books|items|list|data|value} 包裹。 */
function pickBookArray(data: unknown, depth: number): unknown[] {
  if (depth > 3) return []
  if (Array.isArray(data)) return data
  const record = asRecord(data)
  if (record === null) return []
  for (const key of ['books', 'items', 'list', 'data', 'value']) {
    const hit = pickBookArray(record[key], depth + 1)
    if (hit.length > 0) return hit
  }
  return []
}

function parseBooks(data: unknown): BookItem[] {
  const out: BookItem[] = []
  for (const entry of pickBookArray(data, 0)) {
    const record = asRecord(entry)
    if (record === null) continue
    const name = typeof record.name === 'string' ? record.name : ''
    if (name === '') continue
    const pdf = asRecord(record.pdf)
    out.push({
      name,
      texName: typeof record.texName === 'string' ? record.texName : '',
      pdf: {
        exists: pdf?.exists === true,
        fresh: pdf?.fresh === true,
        mtime: typeof pdf?.mtime === 'number' ? pdf.mtime : 0,
      },
    })
  }
  return out
}

function bookTitle(book: BookItem): string {
  const parts = book.name.split('/')
  return parts[parts.length - 1] || book.name
}

function bookStatus(book: BookItem): { text: string; cls: string } {
  if (!book.pdf.exists) return { text: '未编译', cls: 'todo' }
  if (!book.pdf.fresh) return { text: '待重编', cls: 'stale' }
  return { text: '已编译', cls: 'ok' }
}

function formatAge(mtime: number): string {
  if (!mtime) return ''
  const diff = Date.now() - mtime
  if (diff < 60_000) return '刚刚'
  const minutes = Math.floor(diff / 60_000)
  if (minutes < 60) return `${minutes} 分钟前`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} 小时前`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days} 天前`
  const months = Math.floor(days / 30)
  if (months < 12) return `${months} 个月前`
  return `${Math.floor(months / 12)} 年前`
}

async function readJson(response: Response): Promise<Record<string, unknown>> {
  let body: unknown = null
  try {
    body = await response.json()
  } catch {
    body = null
  }
  if (!response.ok) {
    const message =
      body !== null && typeof body === 'object' && typeof (body as Record<string, unknown>).error === 'string'
        ? String((body as Record<string, unknown>).error)
        : `HTTP ${response.status}`
    throw new Error(message)
  }
  if (body === null || typeof body !== 'object') throw new Error('后端返回了非 JSON 响应')
  return body as Record<string, unknown>
}

function getJson(url: string): Promise<Record<string, unknown>> {
  return fetch(url).then(readJson)
}

function postJson(url: string, payload: unknown): Promise<Record<string, unknown>> {
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).then(readJson)
}

// ---------------- 入口 1：左侧栏图标 ----------------

interface PanelIconProps {
  size?: number
  active?: boolean
}

function PanelIcon(props: PanelIconProps): JSX.Element {
  const size = typeof props.size === 'number' ? props.size : 20
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ display: 'block', opacity: props.active === false ? 0.75 : 1 }}
      aria-hidden={true}
    >
      <rect x="4" y="3" width="16" height="18" rx="2.5" />
      <path d="M8 8.5h8" />
      <path d="M12 8.5V16" />
      <path d="M10 16h4" />
    </svg>
  )
}

// ---------------- 图标 ----------------

function FolderGlyph(): JSX.Element {
  return (
    <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
      <path d="M6 17a4 4 0 0 1 4-4h13l6 6h25a4 4 0 0 1 4 4v26a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z" fill="#57a7f5" />
      <path d="M6 23a4 4 0 0 1 4-4h44a4 4 0 0 1 4 4v26a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z" fill="#7cc0fb" />
    </svg>
  )
}

function DocGlyph(): JSX.Element {
  return (
    <svg viewBox="0 0 64 64" width="58" height="58" aria-hidden="true">
      <rect x="13" y="6" width="38" height="52" rx="3" fill="#ffffff" stroke="#d5d9df" />
      <g stroke="#bcc2ca" strokeWidth="2" strokeLinecap="round">
        <path d="M20 15h24M20 21h24M20 27h18M20 33h24M20 39h20M20 45h13" />
      </g>
    </svg>
  )
}

// ---------------- 入口 1：主面板 ----------------

function MainPanel(): JSX.Element {
  const [workspaces, setWorkspaces] = useState<WorkspaceItem[] | null>(null)
  const [workspaceId, setWorkspaceId] = useState<string>(() => readStoredWorkspace())
  const [phase, setPhase] = useState<Phase>('loading')
  const [error, setError] = useState('')
  const [backendUrl, setBackendUrl] = useState('')
  const [books, setBooks] = useState<BookItem[]>([])
  const [book, setBook] = useState('')
  const [search, setSearch] = useState('')
  const [creating, setCreating] = useState(false)
  const [createName, setCreateName] = useState('')
  const [createBusy, setCreateBusy] = useState(false)
  const [createError, setCreateError] = useState('')
  const [retryToken, setRetryToken] = useState(0)
  const [source, setSource] = useState('')
  const [file, setFile] = useState('')
  const [dirty, setDirty] = useState(false)
  const [loadState, setLoadState] = useState<'idle' | 'loading' | 'error'>('idle')
  const [loadError, setLoadError] = useState('')
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [saveError, setSaveError] = useState('')
  const [previewWidth, setPreviewWidth] = useState<number>(() => readStoredPreview())
  const workspaceIdRef = useRef(workspaceId)
  const bodyRef = useRef<HTMLDivElement | null>(null)
  const gutterRef = useRef<HTMLDivElement | null>(null)
  workspaceIdRef.current = workspaceId
  const previewWidthRef = useRef(previewWidth)
  previewWidthRef.current = previewWidth

  // 工作区列表：当前选中失效时回落第一个。
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const body = await getJson('/latex-editor/workspaces')
        const raw = Array.isArray(body.workspaces) ? (body.workspaces as unknown[]) : []
        const items = raw.map((item) => {
          const record = item as Record<string, unknown>
          return {
            id: String(record.id ?? ''),
            title: String(record.title ?? record.id ?? ''),
            path: String(record.path ?? ''),
          }
        })
        if (cancelled) return
        setWorkspaces(items)
        if (body.cardReady !== true) {
          setError('插件自带的卡片后端缺失（card/pdf/backend/server.py）')
          setPhase('error')
          return
        }
        if (items.length === 0) {
          setWorkspaceId('')
          setPhase('empty')
          return
        }
        const current = workspaceIdRef.current
        if (!items.some((item) => item.id === current)) {
          setWorkspaceId(items[0].id)
        }
      } catch (error) {
        if (cancelled) return
        setWorkspaces([])
        setError(errorText(error))
        setPhase('error')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [retryToken])

  // 后端 + 书单：选中的 workspace 变化或手动刷新时重新拉起，并回到目录页。
  useEffect(() => {
    if (workspaceId === '') {
      setBackendUrl('')
      setBooks([])
      setBook('')
      return
    }
    storeWorkspace(workspaceId)
    let cancelled = false
    setPhase('loading')
    setError('')
    setBackendUrl('')
    setBooks([])
    setBook('')
    ;(async () => {
      const ws = encodeURIComponent(workspaceId)
      const backend = await getJson(`/latex-editor/backend?workspace=${ws}`)
      const url = typeof backend.url === 'string' ? backend.url : ''
      if (url === '') throw new Error('后端未返回 URL')
      let list: BookItem[] = []
      try {
        list = parseBooks(await getJson(`/latex-editor/books?workspace=${ws}`))
      } catch {
        // 书单失败不阻断编辑器本身；卡片内部仍可自行加载
      }
      if (cancelled) return
      setBackendUrl(url)
      setBooks(list)
      setPhase('ready')
    })().catch((error) => {
      if (cancelled) return
      setError(errorText(error))
      setPhase('error')
    })
    return () => {
      cancelled = true
    }
  }, [workspaceId, retryToken])

  // 进入项目：读该书稿主 .tex 源码。
  useEffect(() => {
    if (book === '' || workspaceId === '') {
      setSource('')
      setFile('')
      setDirty(false)
      return
    }
    let cancelled = false
    setLoadState('loading')
    setLoadError('')
    setDirty(false)
    setSaveState('idle')
    ;(async () => {
      const ws = encodeURIComponent(workspaceId)
      const data = await getJson(`/latex-editor/read?workspace=${ws}&book=${encodeURIComponent(book)}`)
      if (cancelled) return
      setSource(typeof data.text === 'string' ? data.text : '')
      setFile(typeof data.texName === 'string' && data.texName !== '' ? data.texName : 'main.tex')
      setLoadState('idle')
    })().catch((error) => {
      if (cancelled) return
      const message = errorText(error)
      setLoadError(message === 'HTTP 404' ? '读取接口未就绪：重启 dsh web 后再试' : message)
      setLoadState('error')
    })
    return () => {
      cancelled = true
    }
  }, [book, workspaceId])

  const selected = workspaces?.find((item) => item.id === workspaceId)
  const current = books.find((item) => item.name === book)
  const inProject = book !== '' && current !== undefined
  const cardSrc =
    backendUrl === '' || book === '' ? '' : `${backendUrl}/pdf/index.html#/p/${encodeURIComponent(book)}`
  const keyword = search.trim().toLowerCase()
  const visibleBooks = keyword === '' ? books : books.filter((item) => item.name.toLowerCase().includes(keyword))
  const lineCount = source === '' ? 1 : source.split('\n').length
  const numbers = Array.from({ length: lineCount }, (_, index) => String(index + 1)).join('\n')

  async function refreshBooks(): Promise<void> {
    if (workspaceId === '') return
    try {
      setBooks(parseBooks(await getJson(`/latex-editor/books?workspace=${encodeURIComponent(workspaceId)}`)))
    } catch {
      // 书单刷新失败保持原样
    }
  }

  async function saveSource(): Promise<boolean> {
    if (book === '' || file === '') return true
    if (!dirty) return true
    setSaveState('saving')
    setSaveError('')
    try {
      const body = await postJson('/latex-editor/write', {
        workspace: workspaceId,
        book,
        file,
        content: source,
      })
      if (body.ok !== true) throw new Error(typeof body.error === 'string' ? body.error : '保存失败')
      setDirty(false)
      setSaveState('saved')
      return true
    } catch (error) {
      setSaveState('error')
      setSaveError(errorText(error))
      return false
    }
  }

  async function createBook(): Promise<void> {
    const name = createName.trim()
    if (name === '' || createBusy) return
    setCreateBusy(true)
    setCreateError('')
    try {
      const body = await postJson('/latex-editor/newbook', { workspace: workspaceId, name })
      if (body.ok !== true) throw new Error(typeof body.error === 'string' ? body.error : '新建失败')
      setCreateName('')
      setCreating(false)
      await refreshBooks()
    } catch (error) {
      setCreateError(errorText(error))
    } finally {
      setCreateBusy(false)
    }
  }

  function leaveProject(): void {
    if (dirty) void saveSource()
    setBook('')
  }

  function syncScroll(event: { currentTarget: HTMLTextAreaElement }): void {
    const gutter = gutterRef.current
    if (gutter !== null) gutter.scrollTop = event.currentTarget.scrollTop
  }

  function handleEditorKey(event: { key: string; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; preventDefault(): void; currentTarget: HTMLTextAreaElement }): void {
    if ((event.ctrlKey || event.metaKey) && (event.key === 's' || event.key === 'S')) {
      event.preventDefault()
      void saveSource()
      return
    }
    if (event.key === 'Tab') {
      event.preventDefault()
      const el = event.currentTarget
      const start = el.selectionStart
      const end = el.selectionEnd
      const next = `${source.slice(0, start)}  ${source.slice(end)}`
      setSource(next)
      setDirty(true)
      window.requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + 2
      })
    }
  }

  // 拖拽用 pointer capture：指针移进 iframe/textarea 后事件仍回到分界条，
  // 否则进入 iframe 的那一瞬 window 监听就收不到 move，宽度卡死。
  const dragRef = useRef<{ startX: number; startWidth: number; width: number } | null>(null)
  const [dragging, setDragging] = useState(false)

  function dragStart(event: {
    preventDefault(): void
    clientX: number
    button: number
    pointerId: number
    currentTarget: HTMLElement
  }): void {
    if (event.button !== 0) return
    event.preventDefault()
    const body = bodyRef.current
    if (body === null) return
    const rect = body.getBoundingClientRect()
    if (rect.width <= 0) return
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // 某些环境不支持捕获：退回普通指针流
    }
    dragRef.current = { startX: event.clientX, startWidth: previewWidth, width: rect.width }
    setDragging(true)
  }

  function dragMove(event: { clientX: number }): void {
    const drag = dragRef.current
    if (drag === null) return
    const dx = event.clientX - drag.startX
    if (Math.abs(dx) < 3) return // 按下不立刻改宽：越过 3px 才进入拖拽
    const pct = Math.min(72, Math.max(24, drag.startWidth - (dx / drag.width) * 100))
    setPreviewWidth(pct)
  }

  function dragEnd(event: { pointerId: number; currentTarget: HTMLElement }): void {
    if (dragRef.current === null) return
    dragRef.current = null
    setDragging(false)
    storePreview(previewWidthRef.current)
    try {
      event.currentTarget.releasePointerCapture(event.pointerId)
    } catch {
      // 已释放
    }
  }

  const saveLabel =
    saveState === 'saving'
      ? '保存中…'
      : saveState === 'error'
        ? `保存失败：${saveError}`
        : dirty
          ? '未保存'
          : saveState === 'saved'
            ? '已保存'
            : ''

  return (
    <div className="le-root">
      {inProject ? null : (
        <div className="le-head">
          <span className="le-title">你的项目</span>
          <span className="le-crumb-sub">{books.length} 篇书稿</span>
          <span className="le-spacer" />
          {creating ? (
            <span className="le-create">
              <input
                autoFocus={true}
                className="le-search le-create-input"
                value={createName}
                placeholder="项目名"
                disabled={createBusy}
                onChange={(event) => {
                  setCreateName(event.target.value)
                  setCreateError('')
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') void createBook()
                  if (event.key === 'Escape') {
                    setCreating(false)
                    setCreateName('')
                    setCreateError('')
                  }
                }}
              />
              <button
                type="button"
                className="le-btn le-primary"
                disabled={createBusy || createName.trim() === ''}
                onClick={() => {
                  void createBook()
                }}
              >
                {createBusy ? '创建中…' : '创建'}
              </button>
              <button
                type="button"
                className="le-btn"
                disabled={createBusy}
                onClick={() => {
                  setCreating(false)
                  setCreateName('')
                  setCreateError('')
                }}
              >
                取消
              </button>
            </span>
          ) : (
            <>
              <input
                className="le-search"
                value={search}
                placeholder="搜索项目"
                onChange={(event) => {
                  setSearch(event.target.value)
                }}
              />
              <button
                type="button"
                className="le-btn le-primary"
                onClick={() => {
                  setCreating(true)
                }}
              >
                + 新建
              </button>
            </>
          )}
          <select
            className="le-select"
            value={workspaceId}
            onChange={(event) => {
              setWorkspaceId(event.target.value)
            }}
            disabled={workspaces === null || workspaces.length === 0}
            title="选择 LaTeX 书稿所在的工作区（作为后端 --root）"
          >
            {workspaces === null && <option value="">加载中…</option>}
            {workspaces !== null && workspaces.length === 0 && <option value="">无可用工作区</option>}
            {(workspaces ?? []).map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </div>
      )}

      {phase === 'empty' && (
        <div className="le-empty">
          <div className="le-empty-title">没有可用工作区</div>
          <div>先在 dsh 里创建一个工作区；卡片与后端已随插件自带。</div>
        </div>
      )}

      {phase === 'error' && (
        <div className="le-note error">
          启动失败：{error}
          <div>
            <button
              type="button"
              className="le-btn"
              style={{ marginTop: 8 }}
              onClick={() => {
                setRetryToken((n) => n + 1)
              }}
            >
              重试
            </button>
          </div>
        </div>
      )}

      {phase === 'loading' && (
        <div className="le-note">正在准备 LaTeX 后端：首次运行会下载并安装便携 MiKTeX（约 142 MB），可能需要几分钟，之后直接可用。</div>
      )}

      {phase === 'ready' && inProject && (
        <div className="le-proj">
          <div className={`le-proj-body${dragging ? ' dragging' : ''}`} ref={bodyRef}>
            <div className="le-pane le-editor">
              <div className="le-tabbar">
                <button type="button" className="le-btn le-sm" title="返回目录" onClick={leaveProject}>
                  ← 目录
                </button>
                <span className="le-tab" title={current.name}>
                  {file || current.texName || 'main.tex'}
                  {dirty && <span className="le-dirty"> ●</span>}
                </span>
                <span className="le-spacer" />
                {saveLabel !== '' && (
                  <span className={`le-save ${saveState} ${dirty ? 'dirty' : ''}`} title={saveState === 'error' ? saveError : ''}>
                    {saveLabel}
                  </span>
                )}
              </div>
              <div className="le-code">
                <div className="le-gutter" ref={gutterRef}>
                  <pre>{numbers}</pre>
                </div>
                <textarea
                  className="le-text"
                  value={source}
                  spellCheck={false}
                  wrap="off"
                  placeholder={loadState === 'loading' ? '读取源码…' : ''}
                  onChange={(event) => {
                    setSource(event.target.value)
                    setDirty(true)
                    setSaveState('idle')
                  }}
                  onScroll={(event) => {
                    syncScroll(event)
                  }}
                  onKeyDown={(event) => {
                    handleEditorKey(event)
                  }}
                />
              </div>
              {loadState === 'error' && (
                <div className="le-statusbar error" title={loadError}>
                  读取源码失败：{loadError}
                </div>
              )}
            </div>
            <div
              className={`le-drag${dragging ? ' dragging' : ''}`}
              role="separator"
              aria-orientation="vertical"
              aria-valuenow={Math.round(previewWidth)}
              onPointerDown={(event) => {
                dragStart(event)
              }}
              onPointerMove={(event) => {
                dragMove(event)
              }}
              onPointerUp={(event) => {
                dragEnd(event)
              }}
              onPointerCancel={(event) => {
                dragEnd(event)
              }}
            />
            <div className="le-pane le-preview" style={{ width: `${previewWidth}%` }}>
              <iframe
                key={cardSrc}
                className="le-frame"
                title={`${current.name} PDF`}
                src={cardSrc}
              />
            </div>
          </div>
        </div>
      )}

      {phase === 'ready' && !inProject && (
        <div className="le-home">
          {createError !== '' && <div className="le-note error">{createError}</div>}

          {visibleBooks.length === 0 ? (
            <div className="le-empty">
              <div className="le-empty-title">{books.length === 0 ? '这个工作区里还没有书稿' : '没有匹配的项目'}</div>
              <div>
                {books.length === 0
                  ? '书稿 = 含 .tex 的子目录（自动识别 main.tex）。点「+ 新建」造一个。'
                  : '换个关键词再搜。'}
              </div>
            </div>
          ) : (
            <div className="le-grid">
              {visibleBooks.map((item) => {
                const status = bookStatus(item)
                return (
                  <button
                    key={item.name}
                    type="button"
                    className="le-card"
                    title={item.name}
                    onClick={() => {
                      setBook(item.name)
                    }}
                  >
                    <span className="le-card-thumb">{item.pdf.exists ? <DocGlyph /> : <FolderGlyph />}</span>
                    <span className="le-card-name">{bookTitle(item)}</span>
                    <span className="le-card-meta">
                      <span className={`le-dot ${status.cls}`} />
                      {status.text}
                      {item.pdf.mtime > 0 && <span>· {formatAge(item.pdf.mtime)}</span>}
                    </span>
                  </button>
                )
              })}
            </div>
          )}

          {selected !== undefined && (
            <div className="le-home-foot">
              <span className="le-mono">{selected.path}</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ---------------- 样式 ----------------

function installStyles(ctx: ClientContext): void {
  ctx.effect(() => {
    const existing = document.querySelector<HTMLStyleElement>(`style[${STYLE_ATTR}="${STYLE_ID}"]`)
    const tag = existing ?? document.createElement('style')
    tag.setAttribute(STYLE_ATTR, STYLE_ID)
    tag.setAttribute('data-plugin', '@bruce2431/dsh-latex-editor')
    if (tag.textContent !== styles) tag.textContent = styles
    if (existing === null) document.head.appendChild(tag)
    return () => {
      tag.remove()
    }
  }, 'dsh-latex-editor: styles')
}

// ---------------- 入口 ----------------

/** 注册左侧栏面板（图标 + 主面板）；幂等由 slots.inject 负责。 */
export function apply(ctx: ClientContext): void {
  if (typeof document === 'undefined') return
  installStyles(ctx)

  ctx.slots.inject('sidebar.panellist', () =>
    ctx.slots.register(
      {
        name: 'sidebar.panellist',
        id: PANEL_ID,
        order: 30,
        label: () => 'LaTeX 编辑器',
      },
      PanelIcon,
    ),
  )

  ctx.slots.inject('main', () =>
    ctx.slots.register(
      {
        name: 'main',
        key: PANEL_ID,
      },
      MainPanel,
    ),
  )
}
