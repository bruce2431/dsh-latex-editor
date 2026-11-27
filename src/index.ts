/**
 * dsh-LaTexEditor node 半。
 *
 * 插件自包含：LaTeX 卡片（静态前端 + Python 后端 + 便携 Python + 便携 MiKTeX）
 * 随插件发布在 `<插件>/card/pdf/`，不依赖任何工作区里的 .claude/preview。
 * 工作区只作为「书稿根」（--root）：同一份卡片为不同工作区的 .tex 书稿服务。
 *
 *   - GET /latex-editor/workspaces  列出工作区（供选择书稿根）；
 *   - GET /latex-editor/backend?workspace=<id>  拉起该工作区的后端并返回 URL；
 *   - GET /latex-editor/books?workspace=<id>    代取 /api/books（绕开跨域）。
 *
 * 后端由 card/pdf/backend/runtime/python.exe 拉起（缺失时回落系统 python），
 * 端口自动挑选，探活 /pdf/index.html 后缓存。
 */
import { spawn, type ChildProcess } from 'node:child_process'
import { createWriteStream, existsSync, mkdirSync, renameSync, statSync, unlinkSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { createServer } from 'node:net'
import { dirname, join } from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { fileURLToPath } from 'node:url'

interface WebServer {
  register(route: {
    kind: 'exact' | 'prefix'
    path: string
    handler: (req: IncomingMessage, res: ServerResponse) => void | Promise<void>
  }): () => void
}

interface Workspace {
  id: string
  path: string
  title: string
  sessionIds?: readonly string[]
}

interface WorkspaceRegistry {
  list(): Workspace[]
  get(id: string): Workspace | undefined
}

interface HostContext {
  webServer: WebServer
  workspaceRegistry: WorkspaceRegistry
  effect(callback: () => () => void, label?: string): void
}

export const name = '@bruce2431/dsh-latex-editor'

export const inject = ['webServer', 'workspaceRegistry']

/** 插件自带卡片根：<插件>/card/pdf（本文件在 <插件>/lib 下）。 */
const PLUGIN_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
const CARD_ROOT = join(PLUGIN_DIR, 'card', 'pdf')
const BACKEND_DIR = join(CARD_ROOT, 'backend')
const BACKEND_SCRIPT = join(BACKEND_DIR, 'server.py')

/** 便携 MiKTeX 不在 npm 包里：首次启动下载官方安装器，按 --portable 解到 tex/。 */
const TEX_DIR = join(BACKEND_DIR, 'tex')
const TEX_BIN_DIR = join(TEX_DIR, 'texmfs', 'install', 'miktex', 'bin', 'x64')
const XELATEX = join(TEX_BIN_DIR, 'xelatex.exe')
const TEX_INSTALLER = join(BACKEND_DIR, 'tex-setup.exe')
const TEX_INSTALLER_URL =
  process.env.DSH_LATEX_TEX_URL ??
  'https://mirrors.mit.edu/CTAN/systems/win32/miktex/setup/windows-x64/basic-miktex-25.12-x64.exe'

interface Backend {
  child: ChildProcess
  port: number
  url: string
  stderr: string[]
  ready: Promise<string>
}

/** HMR 后模块级 Map 会重建，子进程却还在：状态挂 globalThis 复用。 */
const STATE_KEY = '@codeagent/dsh-latex-editor/state'

interface PluginState {
  backends: Map<string, Backend>
  pending: Map<string, Promise<Backend>>
  texSetup: Promise<void> | null
  texError: string
  shuttingDown: boolean
}

function state(): PluginState {
  const g = globalThis as unknown as Record<string, unknown>
  let s = g[STATE_KEY] as PluginState | undefined
  if (!s) {
    s = { backends: new Map(), pending: new Map(), texSetup: null, texError: '', shuttingDown: false }
    g[STATE_KEY] = s
  }
  return s
}

/** 下载官方 MiKTeX 安装器并按便携模式解到 tex/；已装好则直接返回。 */
function ensureTex(): Promise<void> {
  const s = state()
  if (existsSync(XELATEX)) return Promise.resolve()
  if (process.platform !== 'win32') {
    return Promise.reject(new Error('便携 MiKTeX 仅支持 Windows；其它平台请自行安装 MiKTeX 并把 texmfs 放进 card/pdf/backend/tex'))
  }
  if (s.texSetup !== null) return s.texSetup
  const promise = setupTex(s).finally(() => {
    s.texSetup = null
  })
  s.texSetup = promise
  return promise
}

async function setupTex(s: PluginState): Promise<void> {
  s.texError = ''
  try {
    const installer = await ensureInstaller()
    await runInstaller(installer)
    if (!existsSync(XELATEX)) throw new Error('MiKTeX 安装结束但缺少 xelatex.exe')
    const initexmf = join(TEX_BIN_DIR, 'initexmf.exe')
    if (existsSync(initexmf)) {
      await new Promise<void>((resolve) => {
        const child = spawn(initexmf, ['--set-config-value=[MPM]AutoInstall=1'], {
          windowsHide: true,
          stdio: 'ignore',
        })
        child.on('exit', () => resolve())
        child.on('error', () => resolve())
      })
    }
    try {
      unlinkSync(installer)
    } catch {
      // 安装器留在磁盘上无影响
    }
  } catch (error) {
    s.texError = errorMessage(error)
    throw error
  }
}

async function ensureInstaller(): Promise<string> {
  if (existsSync(TEX_INSTALLER) && statSync(TEX_INSTALLER).size > 100_000_000) return TEX_INSTALLER
  const part = `${TEX_INSTALLER}.part`
  const res = await fetch(TEX_INSTALLER_URL)
  if (!res.ok || res.body === null) {
    throw new Error(`下载 MiKTeX 安装器失败：HTTP ${res.status}（${TEX_INSTALLER_URL}）`)
  }
  mkdirSync(BACKEND_DIR, { recursive: true })
  const body = res.body as unknown as import('node:stream/web').ReadableStream
  await pipeline(Readable.fromWeb(body), createWriteStream(part))
  renameSync(part, TEX_INSTALLER)
  return TEX_INSTALLER
}

function runInstaller(installer: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(installer, [`--portable=${TEX_DIR}`, '--unattended', '--private'], {
      windowsHide: true,
      stdio: 'ignore',
    })
    const timer = setTimeout(() => {
      try {
        child.kill()
      } catch {
        // 已退出
      }
      reject(new Error('MiKTeX 安装超时（20 分钟）'))
    }, 20 * 60 * 1000)
    child.on('exit', (code) => {
      clearTimeout(timer)
      if (code === 0) resolve()
      else reject(new Error(`MiKTeX 安装器退出码 ${String(code)}`))
    })
    child.on('error', (error) => {
      clearTimeout(timer)
      reject(error)
    })
  })
}

/** 便携 runtime 在 card/pdf/backend/runtime；缺失时回落系统 python。 */
function pickPython(): string {
  const exe = process.platform === 'win32' ? 'python.exe' : 'python3'
  const portable = join(BACKEND_DIR, 'runtime', exe)
  if (existsSync(portable)) return portable
  return process.platform === 'win32' ? 'python' : 'python3'
}

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = createServer()
    srv.unref()
    srv.once('error', reject)
    srv.listen(0, '127.0.0.1', () => {
      const address = srv.address()
      const port = typeof address === 'object' && address !== null ? address.port : 0
      srv.close(() => resolve(port))
    })
  })
}

async function waitForHttp(url: string, timeoutMs: number): Promise<boolean> {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url)
      if (res.ok) return true
    } catch {
      // 还没起来：继续轮询
    }
    await new Promise((resolve) => setTimeout(resolve, 400))
  }
  return false
}

function startBackend(ws: Workspace): Backend {
  const python = pickPython()
  const record: Backend = {
    child: undefined as unknown as ChildProcess,
    port: 0,
    url: '',
    stderr: [],
    ready: Promise.resolve(''),
  }
  record.ready = (async () => {
    if (!existsSync(BACKEND_SCRIPT)) {
      throw new Error(`插件卡片后端缺失：${BACKEND_SCRIPT}`)
    }
    await ensureTex()
    const chosen = await freePort()
    record.port = chosen
    record.url = `http://127.0.0.1:${chosen}`
    const child = spawn(
      python,
      ['-B', 'server.py', '--port', String(chosen), '--root', ws.path, '--no-open'],
      {
        cwd: BACKEND_DIR,
        windowsHide: true,
        stdio: ['ignore', 'ignore', 'pipe'],
        env: {
          ...process.env,
          PYTHONUTF8: '1',
          PYTHONIOENCODING: 'utf-8',
        },
      },
    )
    record.child = child
    child.stderr?.setEncoding('utf8')
    child.stderr?.on('data', (chunk: string) => {
      record.stderr.push(chunk)
      if (record.stderr.length > 200) record.stderr.shift()
    })
    child.on('exit', () => {
      const s = state()
      if (s.backends.get(ws.id) === record) s.backends.delete(ws.id)
    })
    child.on('error', (error) => {
      record.stderr.push(String(error))
    })
    const ok = await waitForHttp(`${record.url}/pdf/index.html`, 60_000)
    if (!ok) {
      try {
        child.kill()
      } catch {
        // 已经退出
      }
      throw new Error(
        `LaTeX 后端未就绪（${python}）：${record.stderr.join('').slice(-800) || '无输出'}`,
      )
    }
    return record.url
  })()
  state().backends.set(ws.id, record)
  return record
}

function ensureBackend(ws: Workspace): Promise<Backend> {
  const s = state()
  if (s.shuttingDown) return Promise.reject(new Error('插件已卸载'))

  const existing = s.backends.get(ws.id)
  if (existing) {
    return existing.ready.then(
      () => {
        if (existing.child.exitCode === null) return existing
        s.backends.delete(ws.id)
        return launch(ws)
      },
      () => {
        s.backends.delete(ws.id)
        return launch(ws)
      },
    )
  }
  return launch(ws)
}

function launch(ws: Workspace): Promise<Backend> {
  const s = state()
  const inflight = s.pending.get(ws.id)
  if (inflight !== undefined) return inflight
  const record = startBackend(ws)
  const promise: Promise<Backend> = record.ready.then(
    () => record,
    (error) => {
      s.pending.delete(ws.id)
      throw error
    },
  )
  s.pending.set(ws.id, promise)
  // 清理挂在不带 catch 的派生 Promise 上会在 Node 24 触发未处理拒绝并退出进程。
  promise.then(
    () => s.pending.delete(ws.id),
    () => s.pending.delete(ws.id),
  )
  return promise
}

function sendJson(res: ServerResponse, code: number, body: unknown): void {
  const data = JSON.stringify(body)
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(data),
    'Cache-Control': 'no-cache',
  })
  res.end(data)
}

function queryParam(req: IncomingMessage, key: string): string | null {
  const raw = req.url ?? ''
  const q = raw.indexOf('?')
  if (q === -1) return null
  return new URLSearchParams(raw.slice(q + 1)).get(key)
}

function method(req: IncomingMessage): string {
  return (req.method ?? 'GET').toUpperCase()
}

function resolveWorkspace(ctx: HostContext, req: IncomingMessage, res: ServerResponse): Workspace | null {
  const id = queryParam(req, 'workspace')
  if (id === null || id === '') {
    sendJson(res, 400, { ok: false, error: '缺少 workspace 参数' })
    return null
  }
  return workspaceFromId(ctx, id, res)
}

function workspaceFromId(ctx: HostContext, id: string, res: ServerResponse): Workspace | null {
  const ws = ctx.workspaceRegistry.get(id)
  if (ws === undefined) {
    sendJson(res, 404, { ok: false, error: `workspace 不存在：${id}` })
    return null
  }
  return ws
}

function readRequestBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer) => chunks.push(chunk))
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function parseJsonBody(text: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(text)
    return value !== null && typeof value === 'object' && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : null
  } catch {
    return null
  }
}

function strField(body: Record<string, unknown>, key: string): string {
  const value = body[key]
  return typeof value === 'string' ? value : ''
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

export function apply(ctx: HostContext): void {
  state().shuttingDown = false

  ctx.effect(
    () =>
      ctx.webServer.register({
        kind: 'exact',
        path: '/latex-editor/workspaces',
        handler: async (req, res) => {
          if (method(req) !== 'GET') {
            sendJson(res, 405, { ok: false, error: 'method not allowed' })
            return
          }
          const list = ctx.workspaceRegistry.list().map((ws) => ({
            id: ws.id,
            title: ws.title,
            path: ws.path,
          }))
          sendJson(res, 200, { ok: true, workspaces: list, cardReady: existsSync(BACKEND_SCRIPT) })
        },
      }),
    'dsh-latex-editor: workspaces',
  )

  ctx.effect(
    () =>
      ctx.webServer.register({
        kind: 'exact',
        path: '/latex-editor/setup',
        handler: async (req, res) => {
          if (method(req) !== 'GET') {
            sendJson(res, 405, { ok: false, error: 'method not allowed' })
            return
          }
          const s = state()
          sendJson(res, 200, {
            ok: true,
            ready: existsSync(XELATEX),
            busy: s.texSetup !== null,
            error: s.texError,
          })
        },
      }),
    'dsh-latex-editor: setup',
  )

  ctx.effect(
    () =>
      ctx.webServer.register({
        kind: 'exact',
        path: '/latex-editor/backend',
        handler: async (req, res) => {
          if (method(req) !== 'GET') {
            sendJson(res, 405, { ok: false, error: 'method not allowed' })
            return
          }
          const ws = resolveWorkspace(ctx, req, res)
          if (ws === null) return
          try {
            const backend = await ensureBackend(ws)
            sendJson(res, 200, { ok: true, url: backend.url })
          } catch (error) {
            sendJson(res, 500, { ok: false, error: errorMessage(error) })
          }
        },
      }),
    'dsh-latex-editor: backend',
  )

  ctx.effect(
    () =>
      ctx.webServer.register({
        kind: 'exact',
        path: '/latex-editor/books',
        handler: async (req, res) => {
          if (method(req) !== 'GET') {
            sendJson(res, 405, { ok: false, error: 'method not allowed' })
            return
          }
          const ws = resolveWorkspace(ctx, req, res)
          if (ws === null) return
          try {
            const backend = await ensureBackend(ws)
            const upstream = await fetch(`${backend.url}/api/books`)
            const data: unknown = await upstream.json()
            sendJson(res, upstream.status, data)
          } catch (error) {
            sendJson(res, 500, { ok: false, error: errorMessage(error) })
          }
        },
      }),
    'dsh-latex-editor: books',
  )

  ctx.effect(
    () =>
      ctx.webServer.register({
        kind: 'exact',
        path: '/latex-editor/read',
        handler: async (req, res) => {
          if (method(req) !== 'GET') {
            sendJson(res, 405, { ok: false, error: 'method not allowed' })
            return
          }
          const ws = resolveWorkspace(ctx, req, res)
          if (ws === null) return
          const book = queryParam(req, 'book') ?? ''
          if (book === '') {
            sendJson(res, 400, { ok: false, error: '缺少 book 参数' })
            return
          }
          try {
            const backend = await ensureBackend(ws)
            const upstream = await fetch(`${backend.url}/api/read?book=${encodeURIComponent(book)}`)
            const data: unknown = await upstream.json()
            sendJson(res, upstream.status, data)
          } catch (error) {
            sendJson(res, 500, { ok: false, error: errorMessage(error) })
          }
        },
      }),
    'dsh-latex-editor: read',
  )

  ctx.effect(
    () =>
      ctx.webServer.register({
        kind: 'exact',
        path: '/latex-editor/write',
        handler: async (req, res) => {
          if (method(req) !== 'POST') {
            sendJson(res, 405, { ok: false, error: 'method not allowed' })
            return
          }
          const body = parseJsonBody(await readRequestBody(req))
          if (body === null) {
            sendJson(res, 400, { ok: false, error: '请求体不是 JSON 对象' })
            return
          }
          const ws = workspaceFromId(ctx, strField(body, 'workspace'), res)
          if (ws === null) return
          try {
            const backend = await ensureBackend(ws)
            const upstream = await fetch(`${backend.url}/api/write`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                book: strField(body, 'book'),
                file: strField(body, 'file'),
                content: strField(body, 'content'),
              }),
            })
            const data: unknown = await upstream.json()
            sendJson(res, upstream.status, data)
          } catch (error) {
            sendJson(res, 500, { ok: false, error: errorMessage(error) })
          }
        },
      }),
    'dsh-latex-editor: write',
  )

  ctx.effect(
    () =>
      ctx.webServer.register({
        kind: 'exact',
        path: '/latex-editor/compile',
        handler: async (req, res) => {
          if (method(req) !== 'POST') {
            sendJson(res, 405, { ok: false, error: 'method not allowed' })
            return
          }
          const body = parseJsonBody(await readRequestBody(req))
          if (body === null) {
            sendJson(res, 400, { ok: false, error: '请求体不是 JSON 对象' })
            return
          }
          const ws = workspaceFromId(ctx, strField(body, 'workspace'), res)
          if (ws === null) return
          try {
            const backend = await ensureBackend(ws)
            const upstream = await fetch(`${backend.url}/api/compile`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ book: strField(body, 'book') }),
            })
            const data: unknown = await upstream.json()
            sendJson(res, upstream.status, data)
          } catch (error) {
            sendJson(res, 500, { ok: false, error: errorMessage(error) })
          }
        },
      }),
    'dsh-latex-editor: compile',
  )

  ctx.effect(
    () =>
      ctx.webServer.register({
        kind: 'exact',
        path: '/latex-editor/newbook',
        handler: async (req, res) => {
          if (method(req) !== 'POST') {
            sendJson(res, 405, { ok: false, error: 'method not allowed' })
            return
          }
          const body = parseJsonBody(await readRequestBody(req))
          if (body === null) {
            sendJson(res, 400, { ok: false, error: '请求体不是 JSON 对象' })
            return
          }
          const ws = workspaceFromId(ctx, strField(body, 'workspace'), res)
          if (ws === null) return
          try {
            const backend = await ensureBackend(ws)
            const upstream = await fetch(`${backend.url}/api/newbook`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ name: strField(body, 'name') }),
            })
            const data: unknown = await upstream.json()
            sendJson(res, upstream.status, data)
          } catch (error) {
            sendJson(res, 500, { ok: false, error: errorMessage(error) })
          }
        },
      }),
    'dsh-latex-editor: newbook',
  )

  ctx.effect(
    () => () => {
      const s = state()
      s.shuttingDown = true
      s.pending.clear()
      for (const record of s.backends.values()) {
        try {
          record.child.kill()
        } catch {
          // 已退出
        }
      }
      s.backends.clear()
    },
    'dsh-latex-editor: backends',
  )
}
