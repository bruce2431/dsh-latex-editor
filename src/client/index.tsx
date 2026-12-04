/**
 * dsh-LaTexEditor client 半：左侧栏全局面板（`sidebar.panellist` 图标 + `main` 键位面板）。
 *
 * 面板两态——首页目录页（书稿卡片网格）→ 项目页（下沉编辑区 + PDF 预览列）。
 * 编辑区读写 `<书稿>/<texName>`（/latex-editor/read|write），
 * PDF 预览复用插件自带卡片 card/pdf 的 iframe。
 *
 * 约束：除 React 与 dsh 浏览器模块表内的公开模块（react-dom、
 * @deepseek-ai/dsh-client-ui-primitives）外，不 import dsh Client 内部包；
 * 样式走 styles.ts 字符串；只用主题别名 token。
 */
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentType,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { IconChevronDownOutlineRegular } from '@deepseek-ai/dsh-client-ui-primitives'
import { styles } from './styles'

// ---------------- 类型（结构化子集，不依赖 dsh 包） ----------------

interface SlotRegistration {
  name: string
  id?: string
  key?: string
  order?: number
  label?: string | (() => string)
  children?: Record<string, { kind: 'single' | 'keyed' | 'list' | 'chain'; scope?: 'root' | 'session' | 'session-maybe' }>
  inject?: () => Record<string, unknown>
}

interface SlotsService {
  inject(name: string, register: () => unknown): () => void
  register(options: SlotRegistration, component: unknown): unknown
}

interface SessionReference {
  readonly sessionId: string
  release(): void
}

interface SessionSummary {
  id: string
  title?: string
  displayTitle: string
  cwd?: string
  origin?: string
  running: boolean
  blank: boolean
  updatedAt: number
  retainedBy?: Record<string, number>
}

interface SessionListState {
  ids: string[]
  byId: Record<string, SessionSummary>
  phase: string
}

interface WorkspaceViewItem {
  workspaceId: string
  path: string
  title: string
  sessionIds: readonly string[]
}

interface WorkspaceSnapshot {
  items: readonly WorkspaceViewItem[]
  archivedSessionIds: readonly string[]
}

interface SessionsService {
  retain(target: string, options: { source: string; signal?: AbortSignal }): SessionReference
  create(opts?: { workspaceId?: string; cwd?: string }): Promise<string>
}

interface SessionProviderProps {
  session: SessionReference | undefined
  empty?: () => ReactNode
  children: ReactNode
}

type UseSessionsHook = <T>(selector: (state: SessionListState) => T) => T
type UseWorkspacesHook = <T>(selector: (state: WorkspaceSnapshot) => T) => T

interface MainSlotProps {
  renderSlot?: (key: string, owner: Record<string, unknown>) => ReactNode
  SessionProvider?: ComponentType<SessionProviderProps>
  useSessions?: UseSessionsHook
  useWorkspaces?: UseWorkspacesHook
  sessionsService?: SessionsService
}

interface LatexConversationSlotProps {
  sessionId: string
  expanded?: boolean
  useSession: <T>(
    selector: (s: {
      blank: boolean
      awaitingFirstTurn: boolean
      running: boolean
      promptAttempted: boolean
      openState: string
    }) => T,
  ) => T
  useConversation: <T>(selector: (s: { activeTargets: ReadonlySet<unknown> }) => T) => T
  useSessions: UseSessionsHook
  renderFactorySlot: (
    name: string,
    props: Record<string, unknown>,
    opts?: { slots?: Record<string, ComponentType<Record<string, unknown>>> },
  ) => ReactNode
}

interface ClientContext {
  slots: SlotsService
  sessions: SessionsService
  effect(fn: () => void | (() => void), label?: string): void
}

export const inject = ['slots', 'sessions']

const PANEL_ID = 'latex-editor'
const CONV_SLOT = 'latex-editor.conversation'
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
type PreviewCard = 'pdf' | 'log'

interface SourceMark {
  l0: number
  l1: number
  msg: string
}

interface BookItem {
  name: string
  texName: string
  pdf: { exists: boolean; fresh: boolean; mtime: number }
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

function pathMatchesBook(targetPath: string, currentBook: string): boolean {
  if (currentBook === '') return false
  if (targetPath === '') return true
  const norm = targetPath.replace(/\\/g, '/').replace(/^\/+/, '')
  return norm === currentBook || norm.startsWith(`${currentBook}/`)
}

function normalizeDirPath(p: string | undefined): string {
  if (p === undefined || p === '') return ''
  const norm = p.replace(/\\/g, '/').replace(/\/+$/, '')
  if (/^[A-Za-z]:($|\/)/.test(norm) || norm.startsWith('//')) {
    return norm.toLowerCase()
  }
  return norm
}

function sessionDisplayName(session: SessionSummary): string {
  if (typeof session.title === 'string' && session.title.trim() !== '') return session.title
  if (session.blank) return '新会话'
  return session.displayTitle || session.id
}

function parseMarks(raw: unknown): SourceMark[] {
  if (!Array.isArray(raw)) return []
  const out: SourceMark[] = []
  for (const item of raw) {
    const rec = asRecord(item)
    if (rec === null) continue
    const l0 = typeof rec.l0 === 'number' ? Math.floor(rec.l0) : Number.parseInt(String(rec.l0 ?? ''), 10)
    const l1 = typeof rec.l1 === 'number' ? Math.floor(rec.l1) : Number.parseInt(String(rec.l1 ?? ''), 10)
    if (!Number.isFinite(l0) || l0 < 1) continue
    out.push({
      l0,
      l1: Number.isFinite(l1) && l1 >= l0 ? l1 : l0,
      msg: typeof rec.msg === 'string' ? rec.msg : '',
    })
  }
  return out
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

// ---------------- 内嵌 dsh 输入栏与小对话窗口 ----------------

function CollapsedViews(): ReactNode {
  return null
}

function FixedChatConversationView(props: Record<string, unknown>): ReactNode {
  const renderSlot = props.renderSlot as ((key: string, owner: Record<string, unknown>) => ReactNode) | undefined
  if (typeof renderSlot !== 'function') return null
  return <>{renderSlot('conversation.session', { view: 'chat' })}</>
}

function LatexConversationSlotPanel({ expanded = false, renderFactorySlot }: LatexConversationSlotProps): ReactNode {
  // 收起/展开都走同一套非 hero 布局：输入栏固定在底部，位置与收起态完全一致
  return renderFactorySlot(
    'conversation.content',
    { variant: 'embedded', phase: 'active', hero: false },
    { slots: { views: expanded ? FixedChatConversationView : CollapsedViews } },
  )
}

// ---------------- 输入栏内的会话下拉（占用 dsh 的 conversation.input.left 槽） ----------------

interface DockSnapshot {
  sessionId: string
  workspacePath: string
  expanded: boolean
}

interface DockActions {
  select(sessionId: string): void
  create(expand: boolean): Promise<void>
}

const EMPTY_DOCK: DockSnapshot = { sessionId: '', workspacePath: '', expanded: false }
let dockSnapshot: DockSnapshot = EMPTY_DOCK
let dockActions: DockActions | null = null
const dockListeners = new Set<() => void>()

function getDockSnapshot(): DockSnapshot {
  return dockSnapshot
}

function subscribeDock(listener: () => void): () => void {
  dockListeners.add(listener)
  return () => {
    dockListeners.delete(listener)
  }
}

function setDockSnapshot(next: DockSnapshot): void {
  if (
    next.sessionId === dockSnapshot.sessionId &&
    next.workspacePath === dockSnapshot.workspacePath &&
    next.expanded === dockSnapshot.expanded
  ) {
    return
  }
  dockSnapshot = next
  for (const listener of dockListeners) listener()
}

function setDockActions(actions: DockActions | null): void {
  dockActions = actions
}

function collectWorkspaceSessions(
  state: SessionListState,
  archived: ReadonlySet<string>,
  targetDir: string,
): SessionSummary[] {
  if (targetDir === '') return []
  const list: SessionSummary[] = []
  for (const id of state.ids) {
    const s = state.byId[id]
    if (s === undefined) continue
    if (s.origin === 'subagent') continue
    if (archived.has(s.id)) continue
    if (normalizeDirPath(s.cwd) !== targetDir) continue
    list.push(s)
  }
  list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
  return list
}

interface InputLeftSlotProps {
  sessionId?: string
  useSessions?: UseSessionsHook
  useWorkspaces?: UseWorkspacesHook
}

/** 占用 `conversation.input.left`：只在 LaTeX 面板的会话输入栏里渲染会话选择器。 */
interface MenuPlacement {
  left: number
  bottom: number
  width: number
}

function LatexInputSessionControl(props: InputLeftSlotProps): ReactNode {
  const useSessions = props.useSessions as UseSessionsHook
  const useWorkspaces = props.useWorkspaces as UseWorkspacesHook
  const sessionsState = useSessions((s) => s)
  const archivedSessionIds = useWorkspaces((w) => w.archivedSessionIds)
  const snapshot = useSyncExternalStore(subscribeDock, getDockSnapshot, getDockSnapshot)
  const [open, setOpen] = useState(false)
  const [placement, setPlacement] = useState<MenuPlacement | null>(null)
  const [creating, setCreating] = useState(false)
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const menuRef = useRef<HTMLDivElement | null>(null)

  const archivedSet = useMemo(() => new Set(archivedSessionIds), [archivedSessionIds])
  const targetDir = normalizeDirPath(snapshot.workspacePath)
  // 与 dsh 会话列表一致：空会话只展示当前这一个，其余占位不列
  const sessions = useMemo(
    () =>
      collectWorkspaceSessions(sessionsState, archivedSet, targetDir).filter(
        (s) => !s.blank || s.id === snapshot.sessionId,
      ),
    [sessionsState, archivedSet, targetDir, snapshot.sessionId],
  )

  useEffect(() => {
    if (!open) return

    function place(): void {
      const anchor = wrapRef.current
      if (anchor === null) return
      const rect = anchor.getBoundingClientRect()
      if (rect.width === 0 && rect.height === 0) return
      const width = Math.min(280, Math.max(200, window.innerWidth * 0.78))
      const left = Math.min(Math.max(8, rect.left), Math.max(8, window.innerWidth - width - 8))
      setPlacement({ left, bottom: window.innerHeight - rect.top + 10, width })
    }

    function onPointerDown(event: globalThis.PointerEvent): void {
      const target = event.target
      if (!(target instanceof Node)) return
      const anchor = wrapRef.current
      const menu = menuRef.current
      if ((anchor !== null && anchor.contains(target)) || (menu !== null && menu.contains(target))) return
      setOpen(false)
    }

    function onKeyDown(event: globalThis.KeyboardEvent): void {
      if (event.key === 'Escape') setOpen(false)
    }

    place()
    window.addEventListener('resize', place)
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  useEffect(() => {
    setOpen(false)
  }, [snapshot.sessionId])

  if (snapshot.sessionId === '' || props.sessionId !== snapshot.sessionId) return null

  const activeSession = sessionsState.byId[snapshot.sessionId]
  const label = activeSession !== undefined ? sessionDisplayName(activeSession) : '会话'
  const actions = dockActions

  return (
    <div className="le-chat-slot" ref={wrapRef}>
      <button
        type="button"
        className="le-chat-chip"
        aria-haspopup="listbox"
        aria-expanded={open}
        title={`选择发送到哪个会话（仅限 ${snapshot.workspacePath}）`}
        onClick={() => {
          setOpen((v) => !v)
        }}
      >
        {activeSession?.running && <span className="le-chat-running" aria-hidden="true" />}
        <span className="le-chat-session-label">{label}</span>
        <span className={open ? 'le-chat-caret le-chat-caret-open' : 'le-chat-caret'} aria-hidden="true">
          <IconChevronDownOutlineRegular size={14} />
        </span>
      </button>
      {open &&
        placement !== null &&
        createPortal(
          <div
            ref={menuRef}
            className="le-chat-dropdown"
            role="listbox"
            style={{
              position: 'fixed',
              left: placement.left,
              bottom: placement.bottom,
              width: placement.width,
              maxWidth: 'none',
            }}
          >
            <div className="le-chat-dropdown-list">
              {sessions.length === 0 ? (
                <div className="le-chat-dropdown-empty">当前目录暂无会话</div>
              ) : (
                sessions.map((item) => {
                  const isSelected = item.id === snapshot.sessionId
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      className={`le-chat-dropdown-item${isSelected ? ' selected' : ''}`}
                      onClick={() => {
                        setOpen(false)
                        actions?.select(item.id)
                      }}
                    >
                      {item.running && <span className="le-chat-running" aria-hidden="true" />}
                      <span className="le-chat-dropdown-title">{sessionDisplayName(item)}</span>
                      <span className="le-chat-dropdown-meta">{isSelected ? '当前' : formatAge(item.updatedAt)}</span>
                    </button>
                  )
                })
              )}
            </div>
            <div className="le-chat-dropdown-foot">
              <button
                type="button"
                className="le-chat-dropdown-item"
                disabled={creating || actions === null}
                onClick={() => {
                  if (actions === null) return
                  setOpen(false)
                  setCreating(true)
                  void actions.create(snapshot.expanded).catch(() => {}).finally(() => {
                    setCreating(false)
                  })
                }}
              >
                <span className="le-chat-dropdown-title">{creating ? '新建会话中…' : '+ 新建该目录会话'}</span>
              </button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}

// 展开窗口默认高度；拖到「两倍底栏高度」以下即折叠
const DEFAULT_CHAT_HEIGHT = 560

interface LatexChatDockProps {
  workspaceId: string
  workspacePath: string
  sessionsService: SessionsService
  renderSlot: (key: string, owner: Record<string, unknown>) => ReactNode
  SessionProvider: ComponentType<SessionProviderProps>
  useSessions: UseSessionsHook
  useWorkspaces: UseWorkspacesHook
}

function LatexChatDock({
  workspaceId,
  workspacePath,
  sessionsService,
  renderSlot,
  SessionProvider,
  useSessions,
  useWorkspaces,
}: LatexChatDockProps): JSX.Element {
  const sessionsState = useSessions((s) => s)
  const archivedSessionIds = useWorkspaces((w) => w.archivedSessionIds)
  const [selectedByWorkspace, setSelectedByWorkspace] = useState<Record<string, string>>({})
  const [expanded, setExpanded] = useState(false)
  const [chatHeight, setChatHeight] = useState(DEFAULT_CHAT_HEIGHT)
  const resizeRef = useRef<{ startY: number; startHeight: number; minHeight: number } | null>(null)
  const [creating, setCreating] = useState(false)
  const creatingRef = useRef(false)
  const [createError, setCreateError] = useState('')
  const [retained, setRetained] = useState<{ sessionId: string; ref: SessionReference } | null>(null)
  const actionRef = useRef<Pick<DockActions, 'select' | 'create'>>({
    select: () => {},
    create: () => Promise.resolve(),
  })

  const targetDir = normalizeDirPath(workspacePath)
  const archivedSet = useMemo(() => new Set(archivedSessionIds), [archivedSessionIds])

  const matchingSessions = useMemo(
    () => collectWorkspaceSessions(sessionsState, archivedSet, targetDir),
    [sessionsState, archivedSet, targetDir],
  )

  const explicitSessionId = selectedByWorkspace[workspaceId] ?? ''
  const activeSession = useMemo(() => {
    if (explicitSessionId !== '') {
      const hit = matchingSessions.find((s) => s.id === explicitSessionId)
      if (hit !== undefined) return hit
    }
    const mainActive = matchingSessions.find((s) => (s.retainedBy?.mainView ?? 0) > 0)
    if (mainActive !== undefined) return mainActive
    const nonBlank = matchingSessions.find((s) => !s.blank)
    return nonBlank ?? matchingSessions[0]
  }, [explicitSessionId, matchingSessions])

  const activeSessionId = activeSession?.id ?? ''

  // 按选中会话 retain / release，确保作用域内 dsh 输入栏与对话窗口拥有有效 SessionReference。
  useEffect(() => {
    if (activeSessionId === '') {
      setRetained(null)
      return
    }
    const ac = new AbortController()
    const ref = sessionsService.retain(activeSessionId, { source: 'latexEditor', signal: ac.signal })
    setRetained({ sessionId: activeSessionId, ref })
    return () => {
      ac.abort()
      ref.release()
      setRetained((cur) => (cur?.ref === ref ? null : cur))
    }
  }, [sessionsService, activeSessionId])

  // 切换工作区时清掉旧的创建错误
  useEffect(() => {
    setCreateError('')
  }, [workspaceId])

  // 把当前选中的会话/展开态发布给输入栏里的会话选择器
  useEffect(() => {
    setDockSnapshot({ sessionId: activeSessionId, workspacePath, expanded })
    return () => {
      setDockSnapshot(EMPTY_DOCK)
    }
  }, [activeSessionId, workspacePath, expanded])

  // 选择器在模块级槽里，动作通过稳定引用转给本组件
  actionRef.current = {
    select: (id) => {
      setSelectedByWorkspace((prev) => ({ ...prev, [workspaceId]: id }))
    },
    create: (expand) => createWorkspaceSession(expand),
  }

  useEffect(() => {
    setDockActions({
      select: (id) => {
        actionRef.current.select(id)
      },
      create: (expand) => actionRef.current.create(expand),
    })
    return () => {
      setDockActions(null)
    }
  }, [])

  async function createWorkspaceSession(expandAfter: boolean): Promise<void> {
    if (creatingRef.current || workspacePath === '') return
    // 已有空会话时直接复用，避免反复点「新建」堆出占位会话
    const blank = matchingSessions.find((s) => s.blank)
    if (blank !== undefined) {
      setSelectedByWorkspace((prev) => ({ ...prev, [workspaceId]: blank.id }))
      if (expandAfter) setExpanded(true)
      return
    }
    creatingRef.current = true
    setCreating(true)
    setCreateError('')
    try {
      const newId = await sessionsService.create({ workspaceId, cwd: workspacePath })
      setSelectedByWorkspace((prev) => ({ ...prev, [workspaceId]: newId }))
      if (expandAfter) setExpanded(true)
    } catch (error) {
      setCreateError(errorText(error))
    } finally {
      creatingRef.current = false
      setCreating(false)
    }
  }

  function handleBodyClick(event: MouseEvent<HTMLDivElement>): void {
    if (expanded) return
    const target = event.target
    if (!(target instanceof Element)) return
    if (
      target.closest(
        'button, a, input, select, textarea, [role="button"], [role="menuitem"], [role="option"], [data-composer-overlay]',
      ) !== null
    ) {
      return
    }
    if (target.closest('[data-composer-card]') !== null) {
      setExpanded(true)
    }
  }

  const activeReference = retained !== null && retained.sessionId === activeSessionId ? retained.ref : undefined

  function onResizeStart(event: ReactPointerEvent<HTMLDivElement>): void {
    event.preventDefault()
    const win = event.currentTarget.parentElement
    const startHeight = win !== null ? win.getBoundingClientRect().height : chatHeight
    // 折叠阈值 = 两倍底栏高度（底栏 = dsh 输入框卡片 + 4px 净空）
    const card = win?.querySelector('[data-composer-card]')
    const cardHeight = card instanceof HTMLElement ? card.getBoundingClientRect().height : 0
    const minHeight = cardHeight > 0 ? cardHeight * 2 + 8 : 224
    resizeRef.current = { startY: event.clientY, startHeight, minHeight }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function onResizeMove(event: ReactPointerEvent<HTMLDivElement>): void {
    const drag = resizeRef.current
    if (drag === null) return
    const next = drag.startHeight + (drag.startY - event.clientY)
    if (next <= drag.minHeight) {
      resizeRef.current = null
      setExpanded(false)
      return
    }
    const ed = event.currentTarget.parentElement?.parentElement
    const max = ed !== null && ed !== undefined ? ed.getBoundingClientRect().height - 8 : next
    setChatHeight(Math.min(next, max))
  }

  function onResizeEnd(event: ReactPointerEvent<HTMLDivElement>): void {
    resizeRef.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  return (
    <div
      className={expanded ? 'le-chat-window' : 'le-chat-dock'}
      style={expanded ? { height: chatHeight } : undefined}
    >
      {expanded && (
        <div
          className="le-chat-resize"
          role="separator"
          aria-orientation="horizontal"
          aria-label="拖动调整对话窗口高度"
          onPointerDown={onResizeStart}
          onPointerMove={onResizeMove}
          onPointerUp={onResizeEnd}
          onPointerCancel={onResizeEnd}
        />
      )}
      {expanded && (
        <button
          type="button"
          className="le-chat-collapse"
          title="收起为底部输入栏"
          aria-label="收起为底部输入栏"
          onClick={() => {
            setExpanded(false)
          }}
        >
          <IconChevronDownOutlineRegular size={16} />
        </button>
      )}

      {createError !== '' && <div className="le-note error">创建会话失败：{createError}</div>}

      <div className="le-chat-body" onClick={handleBodyClick}>
        {activeSessionId === '' ? (
          <div
            className="le-chat-empty-bar"
            role="button"
            tabIndex={0}
            onClick={() => {
              void createWorkspaceSession(true)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                void createWorkspaceSession(true)
              }
            }}
          >
            <span>当前目录暂无会话，点击新建并开始对话</span>
            <span className="le-btn le-sm le-primary">{creating ? '创建中…' : '+ 新建会话'}</span>
          </div>
        ) : (
          <SessionProvider
            session={activeReference}
            empty={() => <div className="le-note">正在连接会话…</div>}
          >
            {renderSlot(CONV_SLOT, { expanded })}
          </SessionProvider>
        )}
      </div>
    </div>
  )
}

// ---------------- 入口 1：主面板 ----------------

function MainPanel(props: MainSlotProps): JSX.Element {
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
  const [activeCard, setActiveCard] = useState<PreviewCard>('pdf')
  const [hasCompileError, setHasCompileError] = useState(false)
  const [marks, setMarks] = useState<SourceMark[]>([])
  const workspaceIdRef = useRef(workspaceId)
  const bodyRef = useRef<HTMLDivElement | null>(null)
  const gutterRef = useRef<HTMLDivElement | null>(null)
  const editorRef = useRef<HTMLTextAreaElement | null>(null)
  const markLayerRef = useRef<HTMLDivElement | null>(null)
  const frameRef = useRef<HTMLIFrameElement | null>(null)
  const pendingCardInitRef = useRef<{ card: PreviewCard; payload: Record<string, unknown> } | null>(null)
  const initSentRef = useRef(false)
  workspaceIdRef.current = workspaceId
  const previewWidthRef = useRef(previewWidth)
  previewWidthRef.current = previewWidth
  const activeCardRef = useRef(activeCard)
  activeCardRef.current = activeCard
  const bookRef = useRef(book)
  bookRef.current = book
  const fileRef = useRef(file)
  fileRef.current = file
  const sourceRef = useRef(source)
  sourceRef.current = source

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

  // 进入项目：读该书稿主 .tex 源码，并复位卡片与报错标记。
  useEffect(() => {
    setActiveCard('pdf')
    setHasCompileError(false)
    setMarks([])
    pendingCardInitRef.current = null
    initSentRef.current = false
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

  function dispatchCardInit(): void {
    if (initSentRef.current) return
    const frameWin = frameRef.current?.contentWindow
    if (frameWin == null) return
    const card = activeCardRef.current
    const pending = pendingCardInitRef.current
    const currentBook = bookRef.current
    const payload =
      pending !== null && pending.card === card
        ? pending.payload
        : currentBook !== ''
          ? { book: currentBook, path: `${currentBook}/${fileRef.current || 'main.tex'}` }
          : {}
    initSentRef.current = true
    try {
      frameWin.postMessage({ type: 'floria-wk-card-init', card, payload }, '*')
    } catch {
      // 帧已卸载
    }
  }

  function switchPreviewCard(next: PreviewCard, payload?: Record<string, unknown>): void {
    const currentBook = bookRef.current
    const initPayload =
      payload ??
      (currentBook === '' ? {} : { book: currentBook, path: `${currentBook}/${fileRef.current || 'main.tex'}` })
    pendingCardInitRef.current = { card: next, payload: initPayload }
    if (next === activeCardRef.current) {
      initSentRef.current = false
      dispatchCardInit()
      return
    }
    initSentRef.current = false
    setActiveCard(next)
  }

  function jumpToLine(rawLine: number): void {
    const el = editorRef.current
    if (el === null || !Number.isFinite(rawLine) || rawLine < 1) return
    const lines = sourceRef.current.split('\n')
    const target = Math.min(Math.max(1, Math.floor(rawLine)), lines.length)
    let startOffset = 0
    for (let i = 0; i < target - 1; i++) {
      startOffset += lines[i].length + 1
    }
    const endOffset = startOffset + lines[target - 1].length
    el.focus()
    el.setSelectionRange(startOffset, endOffset)
    const lineHeight = 21
    const padTop = 10
    const y = padTop + (target - 1) * lineHeight
    const nextTop = Math.max(0, y - el.clientHeight / 2 + lineHeight / 2)
    el.scrollTop = nextTop
    if (gutterRef.current !== null) gutterRef.current.scrollTop = nextTop
    if (markLayerRef.current !== null) markLayerRef.current.scrollTop = nextTop
  }

  // 卡片桥（pdf / log ↔ 宿主）：切卡（floria-wk-card-switch）、就绪初始化（ready）、跳行（src-open）、标红（src-mark）。
  useEffect(() => {
    function onMessage(event: MessageEvent): void {
      const frameWin = frameRef.current?.contentWindow
      if (frameWin == null || event.source !== frameWin) return
      const data = asRecord(event.data)
      if (data === null) return

      if (data.type === 'floria-wk-card-switch') {
        const target = data.card === 'log' ? 'log' : data.card === 'pdf' ? 'pdf' : null
        if (target === null) return
        if (target === 'log') setHasCompileError(true)
        switchPreviewCard(target, asRecord(data.payload) ?? undefined)
        return
      }

      if (data.type !== 'floria-pv-event') return
      const ev = typeof data.ev === 'string' ? data.ev : ''
      if (ev === 'ready') {
        dispatchCardInit()
        return
      }
      if (ev === 'src-open') {
        const targetPath = typeof data.path === 'string' ? data.path : ''
        if (!pathMatchesBook(targetPath, bookRef.current)) return
        const line = typeof data.line === 'number' ? data.line : Number(data.line)
        if (Number.isFinite(line) && line >= 1) jumpToLine(line)
        return
      }
      if (ev === 'src-mark') {
        const targetPath = typeof data.path === 'string' ? data.path : ''
        if (!pathMatchesBook(targetPath, bookRef.current)) return
        const nextMarks = parseMarks(data.marks)
        setMarks(nextMarks)
        setHasCompileError(nextMarks.length > 0)
      }
    }
    window.addEventListener('message', onMessage)
    return () => {
      window.removeEventListener('message', onMessage)
    }
  }, [])

  const selected = workspaces?.find((item) => item.id === workspaceId)
  const current = books.find((item) => item.name === book)
  const inProject = book !== '' && current !== undefined
  const cardSrc =
    backendUrl === '' || book === ''
      ? ''
      : activeCard === 'log'
        ? `${backendUrl}/log/index.html`
        : `${backendUrl}/pdf/index.html#/p/${encodeURIComponent(book)}`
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
    const top = event.currentTarget.scrollTop
    if (gutterRef.current !== null) gutterRef.current.scrollTop = top
    if (markLayerRef.current !== null) markLayerRef.current.scrollTop = top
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
                <div className="le-code-wrap">
                  <div className="le-marks" ref={markLayerRef} aria-hidden="true">
                    <div className="le-marks-inner" style={{ height: lineCount * 21 + 40 }}>
                      {marks.map((mark, index) => (
                        <div
                          key={`${mark.l0}-${mark.l1}-${index}`}
                          className="le-mark-line"
                          style={{
                            top: 10 + (mark.l0 - 1) * 21,
                            height: Math.max(1, mark.l1 - mark.l0 + 1) * 21,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  <textarea
                    ref={editorRef}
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
              </div>
              {loadState === 'error' && (
                <div className="le-statusbar error" title={loadError}>
                  读取源码失败：{loadError}
                </div>
              )}
              {selected !== undefined &&
                props.sessionsService !== undefined &&
                props.renderSlot !== undefined &&
                props.SessionProvider !== undefined &&
                props.useSessions !== undefined &&
                props.useWorkspaces !== undefined && (
                  <LatexChatDock
                    workspaceId={selected.id}
                    workspacePath={selected.path}
                    sessionsService={props.sessionsService}
                    renderSlot={props.renderSlot}
                    SessionProvider={props.SessionProvider}
                    useSessions={props.useSessions}
                    useWorkspaces={props.useWorkspaces}
                  />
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
                ref={frameRef}
                key={cardSrc}
                className="le-frame"
                title={activeCard === 'log' ? `${current.name} 编译日志` : `${current.name} PDF`}
                src={cardSrc}
                onLoad={() => {
                  dispatchCardInit()
                }}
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

/** 注册左侧栏面板（图标 + 主面板 + 内嵌会话槽）；幂等由 slots.inject 负责。 */
export function apply(ctx: ClientContext): void {
  if (typeof document === 'undefined') return
  installStyles(ctx)

  function MainPanelEntry(slotProps: MainSlotProps): JSX.Element {
    return <MainPanel {...slotProps} sessionsService={ctx.sessions} />
  }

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
        children: {
          [CONV_SLOT]: { kind: 'single', scope: 'session' },
        },
      },
      MainPanelEntry,
    ),
  )

  ctx.slots.inject(CONV_SLOT, () =>
    ctx.slots.register(
      {
        name: CONV_SLOT,
      },
      LatexConversationSlotPanel,
    ),
  )

  // 会话选择器挂进 dsh 输入栏保留的工具行槽位（左组），只在 LaTeX 面板的输入栏里出现。
  ctx.slots.inject('conversation.input.left', () =>
    ctx.slots.register(
      {
        name: 'conversation.input.left',
        id: 'latex-editor.session-select',
      },
      LatexInputSessionControl,
    ),
  )
}
