window.__ModuleLoader__.load({
	id: "@codeagent/dsh-latex-editor",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		// src/client/styles.ts
		/**
		* dsh-LaTexEditor client 样式（字符串注入，不落 .css 文件）。
		*
		* 只使用 dsh 主题别名 token（--dsw-alias-*），跟随明暗主题；
		* 类名统一 le- 前缀，避免与宿主或其它插件冲突。
		* 布局：首页 = 项目卡片网格；项目页 = 下沉编辑区 | 拖拽分界 | PDF 预览列。
		*/
		const styles = `
.le-root {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
}

.le-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}

.le-title {
  margin-right: 4px;
  font-size: 16px;
  font-weight: 600;
}

.le-spacer {
  flex: 1;
}

.le-select {
  height: 28px;
  max-width: 240px;
  padding: 0 6px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font: inherit;
}

.le-btn {
  height: 28px;
  padding: 0 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  cursor: pointer;
  white-space: nowrap;
}

.le-btn:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover);
}

.le-btn:active:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-active);
}

.le-btn:disabled {
  opacity: 0.5;
  cursor: default;
}

.le-btn.le-sm {
  height: 24px;
  padding: 0 8px;
  border-radius: 6px;
  font-size: 12px;
}

.le-btn.le-primary {
  border-color: transparent;
  background: var(--dsw-alias-label-primary);
  color: var(--dsw-alias-bg-base);
}

.le-btn.le-primary:hover:not(:disabled) {
  background: var(--dsw-alias-label-primary);
  opacity: 0.88;
}

.le-back {
  height: 28px;
  padding: 0 9px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 7px;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
  white-space: nowrap;
}

.le-back:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}

.le-crumb {
  font-weight: 600;
  white-space: nowrap;
}

.le-crumb-sub {
  min-width: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.le-save {
  max-width: 220px;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.le-save.dirty {
  color: #d79a34;
}

.le-save.error {
  color: #c94f4f;
}

.le-dot {
  flex: none;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--dsw-alias-label-secondary);
}

.le-dot.ok {
  background: #3fa76a;
}

.le-dot.stale {
  background: #d79a34;
}

.le-dot.todo {
  background: #a3a3a3;
}

/* ---------- 首页：项目网格 ---------- */

.le-home {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.le-search {
  height: 28px;
  width: 220px;
  max-width: 30vw;
  padding: 0 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font: inherit;
  outline: none;
}

.le-search:focus {
  border-color: var(--dsw-alias-label-secondary);
}

.le-search::placeholder {
  color: var(--dsw-alias-label-secondary);
}

.le-create {
  display: flex;
  align-items: center;
  gap: 6px;
}

.le-create-input {
  width: 180px;
}

.le-grid {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  align-content: start;
  gap: 14px;
  padding: 10px 14px 16px;
  overflow: auto;
}

.le-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  min-width: 0;
  padding: 6px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.le-card-thumb {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  aspect-ratio: 4 / 3;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px;
  background: var(--dsw-alias-bg-base);
  transition: border-color 0.12s ease, background 0.12s ease;
}

.le-card:hover .le-card-thumb {
  border-color: var(--dsw-alias-border-l2);
  background: var(--dsw-alias-interactive-bg-hover);
}

.le-card-name {
  max-width: 100%;
  overflow: hidden;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.le-card-meta {
  display: flex;
  align-items: center;
  gap: 5px;
  max-width: 100%;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.le-home-foot {
  padding: 2px 14px 10px;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ---------- 项目页：下沉编辑区 + PDF 预览列 ---------- */

.le-proj {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.le-proj-body {
  flex: 1;
  min-height: 0;
  display: flex;
  padding: 10px 12px 12px;
}

.le-pane {
  display: flex;
  flex-direction: column;
  min-height: 0;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 12px;
  background: var(--dsw-alias-bg-base);
  box-shadow: inset 0 1px 4px rgba(0, 0, 0, 0.06);
  overflow: hidden;
}

/* 下沉区：无边框，靠内阴影与背景下沉 */
.le-editor {
  flex: 1;
  min-width: 0;
  border: 0;
  border-radius: 10px;
  background: var(--dsw-alias-bg-base);
  box-shadow: inset 0 2px 14px rgba(0, 0, 0, 0.14), inset 0 -1px 0 rgba(255, 255, 255, 0.03);
}

.le-preview {
  flex: none;
  min-width: 0;
  background: #fff;
}

.le-drag {
  position: relative;
  flex: none;
  width: 14px;
  cursor: col-resize;
  touch-action: none;
}

.le-drag::after {
  content: '';
  position: absolute;
  top: 14px;
  bottom: 14px;
  left: 6px;
  width: 2px;
  border-radius: 1px;
  background: var(--dsw-alias-border-l1);
  transition: background 0.12s ease;
}

.le-drag:hover::after,
.le-drag.dragging::after {
  background: var(--dsw-alias-label-secondary);
}

.le-proj-body.dragging {
  cursor: col-resize;
  user-select: none;
}

/* 拖拽中 iframe 不再吞指针，事件始终回到分界条 */
.le-proj-body.dragging .le-preview iframe {
  pointer-events: none;
}

.le-tabbar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}

.le-tab {
  padding: 3px 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 6px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  white-space: nowrap;
}

.le-dirty {
  color: #d79a34;
}

.le-code {
  flex: 1;
  min-height: 0;
  display: flex;
  overflow: hidden;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 13px;
  line-height: 21px;
}

.le-gutter {
  flex: none;
  padding: 10px 8px 10px 10px;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  text-align: right;
  opacity: 0.6;
  user-select: none;
}

.le-gutter pre {
  margin: 0;
  font: inherit;
  line-height: inherit;
}

.le-text {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 10px 12px 10px 8px;
  border: 0;
  outline: none;
  resize: none;
  background: transparent;
  color: inherit;
  font: inherit;
  line-height: inherit;
  white-space: pre;
  overflow: auto;
  tab-size: 2;
}

.le-text::placeholder {
  color: var(--dsw-alias-label-secondary);
}

.le-statusbar {
  flex: none;
  max-height: 96px;
  padding: 6px 10px;
  overflow: auto;
  border-top: 1px solid var(--dsw-alias-border-l1);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  white-space: pre-wrap;
  word-break: break-word;
}

.le-statusbar.ok {
  color: #3fa76a;
}

.le-statusbar.error {
  color: #c94f4f;
}

.le-frame {
  width: 100%;
  height: 100%;
  border: 0;
  background: #fff;
}

/* ---------- 通用 ---------- */

.le-note {
  padding: 8px 14px;
  color: var(--dsw-alias-label-secondary);
  line-height: 1.6;
}

.le-note.error {
  color: #c94f4f;
}

.le-empty {
  margin: auto;
  max-width: 560px;
  padding: 28px 24px;
  color: var(--dsw-alias-label-secondary);
  line-height: 1.8;
  text-align: center;
}

.le-empty-title {
  margin-bottom: 8px;
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  font-weight: 600;
}

.le-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
`;
		// src/client/index.tsx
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
		const inject = ["slots"];
		const PANEL_ID = "latex-editor";
		const STYLE_ATTR = "data-plugin-css";
		const STYLE_ID = "dsh-latex-editor";
		const STORE_KEY = "dsh-latex-editor:workspace";
		const PREVIEW_KEY = "dsh-latex-editor:preview-width";
		function errorText(error) {
			return error instanceof Error ? error.message : String(error);
		}
		function readStoredWorkspace() {
			try {
				return window.localStorage.getItem(STORE_KEY) ?? "";
			} catch {
				return "";
			}
		}
		function storeWorkspace(id) {
			try {
				window.localStorage.setItem(STORE_KEY, id);
			} catch {}
		}
		function readStoredPreview() {
			try {
				const raw = window.localStorage.getItem(PREVIEW_KEY);
				const n = raw === null ? NaN : Number(raw);
				return Number.isFinite(n) && n >= 24 && n <= 72 ? n : 50;
			} catch {
				return 50;
			}
		}
		function storePreview(width) {
			try {
				window.localStorage.setItem(PREVIEW_KEY, String(Math.round(width)));
			} catch {}
		}
		function asRecord(value) {
			if (value === null || typeof value !== "object" || Array.isArray(value)) return null;
			return value;
		}
		/** /api/books 顶层是数组；结构演进时也接受 {books|items|list|data|value} 包裹。 */
		function pickBookArray(data, depth) {
			if (depth > 3) return [];
			if (Array.isArray(data)) return data;
			const record = asRecord(data);
			if (record === null) return [];
			for (const key of [
				"books",
				"items",
				"list",
				"data",
				"value"
			]) {
				const hit = pickBookArray(record[key], depth + 1);
				if (hit.length > 0) return hit;
			}
			return [];
		}
		function parseBooks(data) {
			const out = [];
			for (const entry of pickBookArray(data, 0)) {
				const record = asRecord(entry);
				if (record === null) continue;
				const name = typeof record.name === "string" ? record.name : "";
				if (name === "") continue;
				const pdf = asRecord(record.pdf);
				out.push({
					name,
					texName: typeof record.texName === "string" ? record.texName : "",
					pdf: {
						exists: pdf?.exists === true,
						fresh: pdf?.fresh === true,
						mtime: typeof pdf?.mtime === "number" ? pdf.mtime : 0
					}
				});
			}
			return out;
		}
		function bookTitle(book) {
			const parts = book.name.split("/");
			return parts[parts.length - 1] || book.name;
		}
		function bookStatus(book) {
			if (!book.pdf.exists) return {
				text: "未编译",
				cls: "todo"
			};
			if (!book.pdf.fresh) return {
				text: "待重编",
				cls: "stale"
			};
			return {
				text: "已编译",
				cls: "ok"
			};
		}
		function formatAge(mtime) {
			if (!mtime) return "";
			const diff = Date.now() - mtime;
			if (diff < 6e4) return "刚刚";
			const minutes = Math.floor(diff / 6e4);
			if (minutes < 60) return `${minutes} 分钟前`;
			const hours = Math.floor(minutes / 60);
			if (hours < 24) return `${hours} 小时前`;
			const days = Math.floor(hours / 24);
			if (days < 30) return `${days} 天前`;
			const months = Math.floor(days / 30);
			if (months < 12) return `${months} 个月前`;
			return `${Math.floor(months / 12)} 年前`;
		}
		async function readJson(response) {
			let body = null;
			try {
				body = await response.json();
			} catch {
				body = null;
			}
			if (!response.ok) {
				const message = body !== null && typeof body === "object" && typeof body.error === "string" ? String(body.error) : `HTTP ${response.status}`;
				throw new Error(message);
			}
			if (body === null || typeof body !== "object") throw new Error("后端返回了非 JSON 响应");
			return body;
		}
		function getJson(url) {
			return fetch(url).then(readJson);
		}
		function postJson(url, payload) {
			return fetch(url, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload)
			}).then(readJson);
		}
		function PanelIcon(props) {
			const size = typeof props.size === "number" ? props.size : 20;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 24 24",
				width: size,
				height: size,
				fill: "none",
				stroke: "currentColor",
				strokeWidth: 1.6,
				strokeLinecap: "round",
				strokeLinejoin: "round",
				style: {
					display: "block",
					opacity: props.active === false ? .75 : 1
				},
				"aria-hidden": true,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
						x: "4",
						y: "3",
						width: "16",
						height: "18",
						rx: "2.5"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M8 8.5h8" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 8.5V16" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M10 16h4" })
				]
			});
		}
		function FolderGlyph() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 64 64",
				width: "64",
				height: "64",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					d: "M6 17a4 4 0 0 1 4-4h13l6 6h25a4 4 0 0 1 4 4v26a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z",
					fill: "#57a7f5"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					d: "M6 23a4 4 0 0 1 4-4h44a4 4 0 0 1 4 4v26a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z",
					fill: "#7cc0fb"
				})]
			});
		}
		function DocGlyph() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 64 64",
				width: "58",
				height: "58",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
					x: "13",
					y: "6",
					width: "38",
					height: "52",
					rx: "3",
					fill: "#ffffff",
					stroke: "#d5d9df"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("g", {
					stroke: "#bcc2ca",
					strokeWidth: "2",
					strokeLinecap: "round",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M20 15h24M20 21h24M20 27h18M20 33h24M20 39h20M20 45h13" })
				})]
			});
		}
		function MainPanel() {
			const [workspaces, setWorkspaces] = (0, react.useState)(null);
			const [workspaceId, setWorkspaceId] = (0, react.useState)(() => readStoredWorkspace());
			const [phase, setPhase] = (0, react.useState)("loading");
			const [error, setError] = (0, react.useState)("");
			const [backendUrl, setBackendUrl] = (0, react.useState)("");
			const [books, setBooks] = (0, react.useState)([]);
			const [book, setBook] = (0, react.useState)("");
			const [search, setSearch] = (0, react.useState)("");
			const [creating, setCreating] = (0, react.useState)(false);
			const [createName, setCreateName] = (0, react.useState)("");
			const [createBusy, setCreateBusy] = (0, react.useState)(false);
			const [createError, setCreateError] = (0, react.useState)("");
			const [retryToken, setRetryToken] = (0, react.useState)(0);
			const [source, setSource] = (0, react.useState)("");
			const [file, setFile] = (0, react.useState)("");
			const [dirty, setDirty] = (0, react.useState)(false);
			const [loadState, setLoadState] = (0, react.useState)("idle");
			const [loadError, setLoadError] = (0, react.useState)("");
			const [saveState, setSaveState] = (0, react.useState)("idle");
			const [saveError, setSaveError] = (0, react.useState)("");
			const [previewWidth, setPreviewWidth] = (0, react.useState)(() => readStoredPreview());
			const workspaceIdRef = (0, react.useRef)(workspaceId);
			const bodyRef = (0, react.useRef)(null);
			const gutterRef = (0, react.useRef)(null);
			workspaceIdRef.current = workspaceId;
			const previewWidthRef = (0, react.useRef)(previewWidth);
			previewWidthRef.current = previewWidth;
			(0, react.useEffect)(() => {
				let cancelled = false;
				(async () => {
					try {
						const body = await getJson("/latex-editor/workspaces");
						const items = (Array.isArray(body.workspaces) ? body.workspaces : []).map((item) => {
							const record = item;
							return {
								id: String(record.id ?? ""),
								title: String(record.title ?? record.id ?? ""),
								path: String(record.path ?? "")
							};
						});
						if (cancelled) return;
						setWorkspaces(items);
						if (body.cardReady !== true) {
							setError("插件自带的卡片后端缺失（card/pdf/backend/server.py）");
							setPhase("error");
							return;
						}
						if (items.length === 0) {
							setWorkspaceId("");
							setPhase("empty");
							return;
						}
						const current = workspaceIdRef.current;
						if (!items.some((item) => item.id === current)) setWorkspaceId(items[0].id);
					} catch (error) {
						if (cancelled) return;
						setWorkspaces([]);
						setError(errorText(error));
						setPhase("error");
					}
				})();
				return () => {
					cancelled = true;
				};
			}, [retryToken]);
			(0, react.useEffect)(() => {
				if (workspaceId === "") {
					setBackendUrl("");
					setBooks([]);
					setBook("");
					return;
				}
				storeWorkspace(workspaceId);
				let cancelled = false;
				setPhase("loading");
				setError("");
				setBackendUrl("");
				setBooks([]);
				setBook("");
				(async () => {
					const ws = encodeURIComponent(workspaceId);
					const backend = await getJson(`/latex-editor/backend?workspace=${ws}`);
					const url = typeof backend.url === "string" ? backend.url : "";
					if (url === "") throw new Error("后端未返回 URL");
					let list = [];
					try {
						list = parseBooks(await getJson(`/latex-editor/books?workspace=${ws}`));
					} catch {}
					if (cancelled) return;
					setBackendUrl(url);
					setBooks(list);
					setPhase("ready");
				})().catch((error) => {
					if (cancelled) return;
					setError(errorText(error));
					setPhase("error");
				});
				return () => {
					cancelled = true;
				};
			}, [workspaceId, retryToken]);
			(0, react.useEffect)(() => {
				if (book === "" || workspaceId === "") {
					setSource("");
					setFile("");
					setDirty(false);
					return;
				}
				let cancelled = false;
				setLoadState("loading");
				setLoadError("");
				setDirty(false);
				setSaveState("idle");
				(async () => {
					const data = await getJson(`/latex-editor/read?workspace=${encodeURIComponent(workspaceId)}&book=${encodeURIComponent(book)}`);
					if (cancelled) return;
					setSource(typeof data.text === "string" ? data.text : "");
					setFile(typeof data.texName === "string" && data.texName !== "" ? data.texName : "main.tex");
					setLoadState("idle");
				})().catch((error) => {
					if (cancelled) return;
					const message = errorText(error);
					setLoadError(message === "HTTP 404" ? "读取接口未就绪：重启 dsh web 后再试" : message);
					setLoadState("error");
				});
				return () => {
					cancelled = true;
				};
			}, [book, workspaceId]);
			const selected = workspaces?.find((item) => item.id === workspaceId);
			const current = books.find((item) => item.name === book);
			const inProject = book !== "" && current !== void 0;
			const cardSrc = backendUrl === "" || book === "" ? "" : `${backendUrl}/pdf/index.html#/p/${encodeURIComponent(book)}`;
			const keyword = search.trim().toLowerCase();
			const visibleBooks = keyword === "" ? books : books.filter((item) => item.name.toLowerCase().includes(keyword));
			const lineCount = source === "" ? 1 : source.split("\n").length;
			const numbers = Array.from({ length: lineCount }, (_, index) => String(index + 1)).join("\n");
			async function refreshBooks() {
				if (workspaceId === "") return;
				try {
					setBooks(parseBooks(await getJson(`/latex-editor/books?workspace=${encodeURIComponent(workspaceId)}`)));
				} catch {}
			}
			async function saveSource() {
				if (book === "" || file === "") return true;
				if (!dirty) return true;
				setSaveState("saving");
				setSaveError("");
				try {
					const body = await postJson("/latex-editor/write", {
						workspace: workspaceId,
						book,
						file,
						content: source
					});
					if (body.ok !== true) throw new Error(typeof body.error === "string" ? body.error : "保存失败");
					setDirty(false);
					setSaveState("saved");
					return true;
				} catch (error) {
					setSaveState("error");
					setSaveError(errorText(error));
					return false;
				}
			}
			async function createBook() {
				const name = createName.trim();
				if (name === "" || createBusy) return;
				setCreateBusy(true);
				setCreateError("");
				try {
					const body = await postJson("/latex-editor/newbook", {
						workspace: workspaceId,
						name
					});
					if (body.ok !== true) throw new Error(typeof body.error === "string" ? body.error : "新建失败");
					setCreateName("");
					setCreating(false);
					await refreshBooks();
				} catch (error) {
					setCreateError(errorText(error));
				} finally {
					setCreateBusy(false);
				}
			}
			function leaveProject() {
				if (dirty) saveSource();
				setBook("");
			}
			function syncScroll(event) {
				const gutter = gutterRef.current;
				if (gutter !== null) gutter.scrollTop = event.currentTarget.scrollTop;
			}
			function handleEditorKey(event) {
				if ((event.ctrlKey || event.metaKey) && (event.key === "s" || event.key === "S")) {
					event.preventDefault();
					saveSource();
					return;
				}
				if (event.key === "Tab") {
					event.preventDefault();
					const el = event.currentTarget;
					const start = el.selectionStart;
					const end = el.selectionEnd;
					const next = `${source.slice(0, start)}  ${source.slice(end)}`;
					setSource(next);
					setDirty(true);
					window.requestAnimationFrame(() => {
						el.selectionStart = el.selectionEnd = start + 2;
					});
				}
			}
			const dragRef = (0, react.useRef)(null);
			const [dragging, setDragging] = (0, react.useState)(false);
			function dragStart(event) {
				if (event.button !== 0) return;
				event.preventDefault();
				const body = bodyRef.current;
				if (body === null) return;
				const rect = body.getBoundingClientRect();
				if (rect.width <= 0) return;
				try {
					event.currentTarget.setPointerCapture(event.pointerId);
				} catch {}
				dragRef.current = {
					startX: event.clientX,
					startWidth: previewWidth,
					width: rect.width
				};
				setDragging(true);
			}
			function dragMove(event) {
				const drag = dragRef.current;
				if (drag === null) return;
				const dx = event.clientX - drag.startX;
				if (Math.abs(dx) < 3) return;
				const pct = Math.min(72, Math.max(24, drag.startWidth - dx / drag.width * 100));
				setPreviewWidth(pct);
			}
			function dragEnd(event) {
				if (dragRef.current === null) return;
				dragRef.current = null;
				setDragging(false);
				storePreview(previewWidthRef.current);
				try {
					event.currentTarget.releasePointerCapture(event.pointerId);
				} catch {}
			}
			const saveLabel = saveState === "saving" ? "保存中…" : saveState === "error" ? `保存失败：${saveError}` : dirty ? "未保存" : saveState === "saved" ? "已保存" : "";
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "le-root",
				children: [
					inProject ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "le-head",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "le-title",
								children: "你的项目"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "le-crumb-sub",
								children: [books.length, " 篇书稿"]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "le-spacer" }),
							creating ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "le-create",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										autoFocus: true,
										className: "le-search le-create-input",
										value: createName,
										placeholder: "项目名",
										disabled: createBusy,
										onChange: (event) => {
											setCreateName(event.target.value);
											setCreateError("");
										},
										onKeyDown: (event) => {
											if (event.key === "Enter") createBook();
											if (event.key === "Escape") {
												setCreating(false);
												setCreateName("");
												setCreateError("");
											}
										}
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: "le-btn le-primary",
										disabled: createBusy || createName.trim() === "",
										onClick: () => {
											createBook();
										},
										children: createBusy ? "创建中…" : "创建"
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: "le-btn",
										disabled: createBusy,
										onClick: () => {
											setCreating(false);
											setCreateName("");
											setCreateError("");
										},
										children: "取消"
									})
								]
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								className: "le-search",
								value: search,
								placeholder: "搜索项目",
								onChange: (event) => {
									setSearch(event.target.value);
								}
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "le-btn le-primary",
								onClick: () => {
									setCreating(true);
								},
								children: "+ 新建"
							})] }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
								className: "le-select",
								value: workspaceId,
								onChange: (event) => {
									setWorkspaceId(event.target.value);
								},
								disabled: workspaces === null || workspaces.length === 0,
								title: "选择 LaTeX 书稿所在的工作区（作为后端 --root）",
								children: [
									workspaces === null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: "",
										children: "加载中…"
									}),
									workspaces !== null && workspaces.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: "",
										children: "无可用工作区"
									}),
									(workspaces ?? []).map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: item.id,
										children: item.title
									}, item.id))
								]
							})
						]
					}),
					phase === "empty" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "le-empty",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "le-empty-title",
							children: "没有可用工作区"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: "先在 dsh 里创建一个工作区；卡片与后端已随插件自带。" })]
					}),
					phase === "error" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "le-note error",
						children: [
							"启动失败：",
							error,
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "le-btn",
								style: { marginTop: 8 },
								onClick: () => {
									setRetryToken((n) => n + 1);
								},
								children: "重试"
							}) })
						]
					}),
					phase === "loading" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "le-note",
						children: "正在准备 LaTeX 后端：首次运行会下载并安装便携 MiKTeX（约 142 MB），可能需要几分钟，之后直接可用。"
					}),
					phase === "ready" && inProject && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "le-proj",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: `le-proj-body${dragging ? " dragging" : ""}`,
							ref: bodyRef,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "le-pane le-editor",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "le-tabbar",
											children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: "le-btn le-sm",
													title: "返回目录",
													onClick: leaveProject,
													children: "← 目录"
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
													className: "le-tab",
													title: current.name,
													children: [file || current.texName || "main.tex", dirty && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: "le-dirty",
														children: " ●"
													})]
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "le-spacer" }),
												saveLabel !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: `le-save ${saveState} ${dirty ? "dirty" : ""}`,
													title: saveState === "error" ? saveError : "",
													children: saveLabel
												})
											]
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "le-code",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
												className: "le-gutter",
												ref: gutterRef,
												children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", { children: numbers })
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
												className: "le-text",
												value: source,
												spellCheck: false,
												wrap: "off",
												placeholder: loadState === "loading" ? "读取源码…" : "",
												onChange: (event) => {
													setSource(event.target.value);
													setDirty(true);
													setSaveState("idle");
												},
												onScroll: (event) => {
													syncScroll(event);
												},
												onKeyDown: (event) => {
													handleEditorKey(event);
												}
											})]
										}),
										loadState === "error" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "le-statusbar error",
											title: loadError,
											children: ["读取源码失败：", loadError]
										})
									]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: `le-drag${dragging ? " dragging" : ""}`,
									role: "separator",
									"aria-orientation": "vertical",
									"aria-valuenow": Math.round(previewWidth),
									onPointerDown: (event) => {
										dragStart(event);
									},
									onPointerMove: (event) => {
										dragMove(event);
									},
									onPointerUp: (event) => {
										dragEnd(event);
									},
									onPointerCancel: (event) => {
										dragEnd(event);
									}
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "le-pane le-preview",
									style: { width: `${previewWidth}%` },
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("iframe", {
										className: "le-frame",
										title: `${current.name} PDF`,
										src: cardSrc
									}, cardSrc)
								})
							]
						})
					}),
					phase === "ready" && !inProject && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "le-home",
						children: [
							createError !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "le-note error",
								children: createError
							}),
							visibleBooks.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "le-empty",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "le-empty-title",
									children: books.length === 0 ? "这个工作区里还没有书稿" : "没有匹配的项目"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: books.length === 0 ? "书稿 = 含 .tex 的子目录（自动识别 main.tex）。点「+ 新建」造一个。" : "换个关键词再搜。" })]
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "le-grid",
								children: visibleBooks.map((item) => {
									const status = bookStatus(item);
									return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "le-card",
										title: item.name,
										onClick: () => {
											setBook(item.name);
										},
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "le-card-thumb",
												children: item.pdf.exists ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DocGlyph, {}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FolderGlyph, {})
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "le-card-name",
												children: bookTitle(item)
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: "le-card-meta",
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: `le-dot ${status.cls}` }),
													status.text,
													item.pdf.mtime > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: ["· ", formatAge(item.pdf.mtime)] })
												]
											})
										]
									}, item.name);
								})
							}),
							selected !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "le-home-foot",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "le-mono",
									children: selected.path
								})
							})
						]
					})
				]
			});
		}
		function installStyles(ctx) {
			ctx.effect(() => {
				const existing = document.querySelector(`style[${STYLE_ATTR}="${STYLE_ID}"]`);
				const tag = existing ?? document.createElement("style");
				tag.setAttribute(STYLE_ATTR, STYLE_ID);
				tag.setAttribute("data-plugin", "@codeagent/dsh-latex-editor");
				if (tag.textContent !== "\n.le-root {\n  display: flex;\n  flex-direction: column;\n  height: 100%;\n  min-height: 0;\n  background: var(--dsw-alias-bg-base);\n  color: var(--dsw-alias-label-primary);\n  font-size: 13px;\n}\n\n.le-head {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 8px;\n  padding: 10px 14px;\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n}\n\n.le-title {\n  margin-right: 4px;\n  font-size: 16px;\n  font-weight: 600;\n}\n\n.le-spacer {\n  flex: 1;\n}\n\n.le-select {\n  height: 28px;\n  max-width: 240px;\n  padding: 0 6px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 6px;\n  background: transparent;\n  color: inherit;\n  font: inherit;\n}\n\n.le-btn {\n  height: 28px;\n  padding: 0 10px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 7px;\n  background: transparent;\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  cursor: pointer;\n  white-space: nowrap;\n}\n\n.le-btn:hover:not(:disabled) {\n  background: var(--dsw-alias-interactive-bg-hover);\n}\n\n.le-btn:active:not(:disabled) {\n  background: var(--dsw-alias-interactive-bg-active);\n}\n\n.le-btn:disabled {\n  opacity: 0.5;\n  cursor: default;\n}\n\n.le-btn.le-sm {\n  height: 24px;\n  padding: 0 8px;\n  border-radius: 6px;\n  font-size: 12px;\n}\n\n.le-btn.le-primary {\n  border-color: transparent;\n  background: var(--dsw-alias-label-primary);\n  color: var(--dsw-alias-bg-base);\n}\n\n.le-btn.le-primary:hover:not(:disabled) {\n  background: var(--dsw-alias-label-primary);\n  opacity: 0.88;\n}\n\n.le-back {\n  height: 28px;\n  padding: 0 9px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 7px;\n  background: transparent;\n  color: inherit;\n  font: inherit;\n  cursor: pointer;\n  white-space: nowrap;\n}\n\n.le-back:hover {\n  background: var(--dsw-alias-interactive-bg-hover);\n}\n\n.le-crumb {\n  font-weight: 600;\n  white-space: nowrap;\n}\n\n.le-crumb-sub {\n  min-width: 0;\n  overflow: hidden;\n  color: var(--dsw-alias-label-secondary);\n  font-size: 12px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.le-save {\n  max-width: 220px;\n  overflow: hidden;\n  color: var(--dsw-alias-label-secondary);\n  font-size: 12px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.le-save.dirty {\n  color: #d79a34;\n}\n\n.le-save.error {\n  color: #c94f4f;\n}\n\n.le-dot {\n  flex: none;\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  background: var(--dsw-alias-label-secondary);\n}\n\n.le-dot.ok {\n  background: #3fa76a;\n}\n\n.le-dot.stale {\n  background: #d79a34;\n}\n\n.le-dot.todo {\n  background: #a3a3a3;\n}\n\n/* ---------- 首页：项目网格 ---------- */\n\n.le-home {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n}\n\n.le-search {\n  height: 28px;\n  width: 220px;\n  max-width: 30vw;\n  padding: 0 10px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 8px;\n  background: transparent;\n  color: inherit;\n  font: inherit;\n  outline: none;\n}\n\n.le-search:focus {\n  border-color: var(--dsw-alias-label-secondary);\n}\n\n.le-search::placeholder {\n  color: var(--dsw-alias-label-secondary);\n}\n\n.le-create {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n\n.le-create-input {\n  width: 180px;\n}\n\n.le-grid {\n  flex: 1;\n  min-height: 0;\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));\n  align-content: start;\n  gap: 14px;\n  padding: 10px 14px 16px;\n  overflow: auto;\n}\n\n.le-card {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 6px;\n  min-width: 0;\n  padding: 6px;\n  border: 0;\n  border-radius: 10px;\n  background: transparent;\n  color: inherit;\n  font: inherit;\n  cursor: pointer;\n}\n\n.le-card-thumb {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: 100%;\n  aspect-ratio: 4 / 3;\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: 10px;\n  background: var(--dsw-alias-bg-base);\n  transition: border-color 0.12s ease, background 0.12s ease;\n}\n\n.le-card:hover .le-card-thumb {\n  border-color: var(--dsw-alias-border-l2);\n  background: var(--dsw-alias-interactive-bg-hover);\n}\n\n.le-card-name {\n  max-width: 100%;\n  overflow: hidden;\n  font-weight: 500;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.le-card-meta {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  max-width: 100%;\n  overflow: hidden;\n  color: var(--dsw-alias-label-secondary);\n  font-size: 12px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.le-home-foot {\n  padding: 2px 14px 10px;\n  overflow: hidden;\n  color: var(--dsw-alias-label-secondary);\n  font-size: 12px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n/* ---------- 项目页：下沉编辑区 + PDF 预览列 ---------- */\n\n.le-proj {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n}\n\n.le-proj-body {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  padding: 10px 12px 12px;\n}\n\n.le-pane {\n  display: flex;\n  flex-direction: column;\n  min-height: 0;\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: 12px;\n  background: var(--dsw-alias-bg-base);\n  box-shadow: inset 0 1px 4px rgba(0, 0, 0, 0.06);\n  overflow: hidden;\n}\n\n/* 下沉区：无边框，靠内阴影与背景下沉 */\n.le-editor {\n  flex: 1;\n  min-width: 0;\n  border: 0;\n  border-radius: 10px;\n  background: var(--dsw-alias-bg-base);\n  box-shadow: inset 0 2px 14px rgba(0, 0, 0, 0.14), inset 0 -1px 0 rgba(255, 255, 255, 0.03);\n}\n\n.le-preview {\n  flex: none;\n  min-width: 0;\n  background: #fff;\n}\n\n.le-drag {\n  position: relative;\n  flex: none;\n  width: 14px;\n  cursor: col-resize;\n  touch-action: none;\n}\n\n.le-drag::after {\n  content: '';\n  position: absolute;\n  top: 14px;\n  bottom: 14px;\n  left: 6px;\n  width: 2px;\n  border-radius: 1px;\n  background: var(--dsw-alias-border-l1);\n  transition: background 0.12s ease;\n}\n\n.le-drag:hover::after,\n.le-drag.dragging::after {\n  background: var(--dsw-alias-label-secondary);\n}\n\n.le-proj-body.dragging {\n  cursor: col-resize;\n  user-select: none;\n}\n\n/* 拖拽中 iframe 不再吞指针，事件始终回到分界条 */\n.le-proj-body.dragging .le-preview iframe {\n  pointer-events: none;\n}\n\n.le-tabbar {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 6px 10px;\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n}\n\n.le-tab {\n  padding: 3px 10px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: 6px;\n  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;\n  font-size: 12px;\n  white-space: nowrap;\n}\n\n.le-dirty {\n  color: #d79a34;\n}\n\n.le-code {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  overflow: hidden;\n  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;\n  font-size: 13px;\n  line-height: 21px;\n}\n\n.le-gutter {\n  flex: none;\n  padding: 10px 8px 10px 10px;\n  overflow: hidden;\n  color: var(--dsw-alias-label-secondary);\n  text-align: right;\n  opacity: 0.6;\n  user-select: none;\n}\n\n.le-gutter pre {\n  margin: 0;\n  font: inherit;\n  line-height: inherit;\n}\n\n.le-text {\n  flex: 1;\n  min-width: 0;\n  height: 100%;\n  padding: 10px 12px 10px 8px;\n  border: 0;\n  outline: none;\n  resize: none;\n  background: transparent;\n  color: inherit;\n  font: inherit;\n  line-height: inherit;\n  white-space: pre;\n  overflow: auto;\n  tab-size: 2;\n}\n\n.le-text::placeholder {\n  color: var(--dsw-alias-label-secondary);\n}\n\n.le-statusbar {\n  flex: none;\n  max-height: 96px;\n  padding: 6px 10px;\n  overflow: auto;\n  border-top: 1px solid var(--dsw-alias-border-l1);\n  color: var(--dsw-alias-label-secondary);\n  font-size: 12px;\n  white-space: pre-wrap;\n  word-break: break-word;\n}\n\n.le-statusbar.ok {\n  color: #3fa76a;\n}\n\n.le-statusbar.error {\n  color: #c94f4f;\n}\n\n.le-frame {\n  width: 100%;\n  height: 100%;\n  border: 0;\n  background: #fff;\n}\n\n/* ---------- 通用 ---------- */\n\n.le-note {\n  padding: 8px 14px;\n  color: var(--dsw-alias-label-secondary);\n  line-height: 1.6;\n}\n\n.le-note.error {\n  color: #c94f4f;\n}\n\n.le-empty {\n  margin: auto;\n  max-width: 560px;\n  padding: 28px 24px;\n  color: var(--dsw-alias-label-secondary);\n  line-height: 1.8;\n  text-align: center;\n}\n\n.le-empty-title {\n  margin-bottom: 8px;\n  color: var(--dsw-alias-label-primary);\n  font-size: 14px;\n  font-weight: 600;\n}\n\n.le-mono {\n  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;\n}\n") tag.textContent = styles;
				if (existing === null) document.head.appendChild(tag);
				return () => {
					tag.remove();
				};
			}, "dsh-latex-editor: styles");
		}
		/** 注册左侧栏面板（图标 + 主面板）；幂等由 slots.inject 负责。 */
		function apply(ctx) {
			if (typeof document === "undefined") return;
			installStyles(ctx);
			ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
				name: "sidebar.panellist",
				id: PANEL_ID,
				order: 30,
				label: () => "LaTeX 编辑器"
			}, PanelIcon));
			ctx.slots.inject("main", () => ctx.slots.register({
				name: "main",
				key: PANEL_ID
			}, MainPanel));
		}
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});
