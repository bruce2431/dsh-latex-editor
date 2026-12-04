window.__ModuleLoader__.load({
	id: "@bruce2431/dsh-latex-editor",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_dom = require("react-dom");
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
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
  position: relative;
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
  position: relative;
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
  background: var(--dsw-alias-bg-base);
}

.le-cardbar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
}

.le-cardtab {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 24px;
  padding: 0 10px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}

.le-cardtab:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}

.le-cardtab.active {
  border-color: var(--dsw-alias-border-l1);
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
  font-weight: 500;
}

.le-card-errdot {
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #c94f4f;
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

.le-code-wrap {
  position: relative;
  flex: 1;
  min-width: 0;
  height: 100%;
  overflow: hidden;
}

.le-marks {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.le-marks-inner {
  position: relative;
  width: 100%;
}

.le-mark-line {
  position: absolute;
  left: 0;
  right: 0;
  background: rgba(201, 79, 79, 0.14);
  border-left: 2px solid #c94f4f;
}

.le-text {
  position: relative;
  z-index: 1;
  width: 100%;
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
  flex: 1;
  min-height: 0;
  width: 100%;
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

/* ---------- 编辑区内底部 dsh 输入栏与小对话窗口 ---------- */

/* 输入栏形态：不加任何背景/边框，只露出 dsh 原生输入栏本身 */
.le-chat-dock {
  position: relative;
  z-index: 20;
  flex: none;
  display: flex;
  flex-direction: column;
  padding: 0 4px 4px;
}

/* 展开态：底部通栏面板盖在编辑区上，输入栏与收起时同一位置同一宽度 */
.le-chat-window {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
  display: flex;
  flex-direction: column;
  max-height: calc(100% - 8px);
  padding: 0 4px 4px;
  border-radius: 12px 12px 0 0;
  background: var(--dsw-alias-bg-base);
  box-shadow: 0 -10px 34px rgba(0, 0, 0, 0.3);
}

/* 顶部拖动条：上下拖调整高度，拖到阈值以下折叠 */
.le-chat-resize {
  flex: none;
  height: 10px;
  margin-top: -2px;
  cursor: ns-resize;
  touch-action: none;
}

.le-chat-resize::after {
  content: '';
  display: block;
  width: 44px;
  height: 3px;
  margin: 3px auto 0;
  border-radius: 2px;
  background: var(--dsw-alias-border-l2);
  opacity: 0;
  transition: opacity 0.15s var(--ds-ease-in-out, ease-in-out);
}

.le-chat-resize:hover::after {
  opacity: 1;
}

/* 窗口右上角的收起箭头（线型 chevron） */
.le-chat-collapse {
  position: absolute;
  top: 12px;
  right: 10px;
  z-index: 5;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}

.le-chat-collapse:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}

.le-chat-body {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.le-chat-dock .le-chat-body {
  flex: none;
  --dsh-composer-side-clearance: 0px;
  --dsh-composer-card-max-width: 100%;
}

.le-chat-window .le-chat-body {
  flex: 1;
  border-radius: 0 0 12px 12px;
  /* 不裁剪：输入栏工具行里的会话下拉要浮到窗口之上 */
  overflow: visible;
  --dsh-composer-side-clearance: 0px;
  --dsh-composer-card-max-width: 100%;
}

/* 注册进 dsh 输入栏工具行的会话选择器 */
.le-chat-slot {
  position: relative;
  display: inline-flex;
  min-width: 0;
}

.le-chat-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: 200px;
  height: 28px;
  padding: 0 8px;
  border: 0;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
}

.le-chat-chip:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}

.le-chat-session-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.le-chat-caret {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--dsw-alias-label-secondary);
  transition: transform 0.15s var(--ds-ease-in-out, ease-in-out);
}

.le-chat-caret-open {
  transform: rotate(180deg);
}

.le-chat-dropdown {
  position: absolute;
  left: 0;
  z-index: 900;
  display: flex;
  flex-direction: column;
  width: 280px;
  max-width: min(320px, 78vw);
  max-height: 240px;
  padding: 4px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 10px;
  background: var(--dsw-alias-bg-elevated, var(--dsw-alias-bg-base));
  box-shadow: var(--dsw-elevation-soft, 0 8px 24px rgba(0, 0, 0, 0.2));
}

.le-chat-dropdown-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.le-chat-dropdown-item {
  display: flex;
  align-items: center;
  gap: 7px;
  width: 100%;
  padding: 6px 8px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  text-align: left;
  cursor: pointer;
}

.le-chat-dropdown-item:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}

.le-chat-dropdown-item.selected {
  background: var(--dsw-alias-interactive-bg-active);
  font-weight: 500;
}

.le-chat-dropdown-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.le-chat-dropdown-meta {
  flex: none;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
}

.le-chat-dropdown-empty {
  padding: 10px 8px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  text-align: center;
}

.le-chat-dropdown-foot {
  margin-top: 4px;
  padding-top: 4px;
  border-top: 1px solid var(--dsw-alias-border-l1);
}

.le-chat-empty-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 12px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 12px;
  background: var(--dsw-specific-input-major, var(--dsw-alias-bg-base));
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  cursor: pointer;
}

.le-chat-empty-bar:hover {
  border-color: var(--dsw-alias-label-secondary);
}

.le-chat-running {
  flex: none;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--dsw-alias-state-business-primary, #3fa76a);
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
		* 约束：除 React 与 dsh 浏览器模块表内的公开模块（react-dom、
		* @deepseek-ai/dsh-client-ui-primitives）外，不 import dsh Client 内部包；
		* 样式走 styles.ts 字符串；只用主题别名 token。
		*/
		const inject = ["slots", "sessions"];
		const PANEL_ID = "latex-editor";
		const CONV_SLOT = "latex-editor.conversation";
		const STYLE_ATTR = "data-plugin-css";
		const STYLE_ID = "dsh-latex-editor";
		const STORE_KEY = "dsh-latex-editor:workspace";
		const PREVIEW_KEY = "dsh-latex-editor:preview-width";
		function errorText(error) {
			return error instanceof Error ? error.message : String(error);
		}
		function pathMatchesBook(targetPath, currentBook) {
			if (currentBook === "") return false;
			if (targetPath === "") return true;
			const norm = targetPath.replace(/\\/g, "/").replace(/^\/+/, "");
			return norm === currentBook || norm.startsWith(`${currentBook}/`);
		}
		function normalizeDirPath(p) {
			if (p === void 0 || p === "") return "";
			const norm = p.replace(/\\/g, "/").replace(/\/+$/, "");
			if (/^[A-Za-z]:($|\/)/.test(norm) || norm.startsWith("//")) return norm.toLowerCase();
			return norm;
		}
		function sessionDisplayName(session) {
			if (typeof session.title === "string" && session.title.trim() !== "") return session.title;
			if (session.blank) return "新会话";
			return session.displayTitle || session.id;
		}
		function parseMarks(raw) {
			if (!Array.isArray(raw)) return [];
			const out = [];
			for (const item of raw) {
				const rec = asRecord(item);
				if (rec === null) continue;
				const l0 = typeof rec.l0 === "number" ? Math.floor(rec.l0) : Number.parseInt(String(rec.l0 ?? ""), 10);
				const l1 = typeof rec.l1 === "number" ? Math.floor(rec.l1) : Number.parseInt(String(rec.l1 ?? ""), 10);
				if (!Number.isFinite(l0) || l0 < 1) continue;
				out.push({
					l0,
					l1: Number.isFinite(l1) && l1 >= l0 ? l1 : l0,
					msg: typeof rec.msg === "string" ? rec.msg : ""
				});
			}
			return out;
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
		function CollapsedViews() {
			return null;
		}
		function FixedChatConversationView(props) {
			const renderSlot = props.renderSlot;
			if (typeof renderSlot !== "function") return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(react_jsx_runtime.Fragment, { children: renderSlot("conversation.session", { view: "chat" }) });
		}
		function LatexConversationSlotPanel({ expanded = false, renderFactorySlot }) {
			return renderFactorySlot("conversation.content", {
				variant: "embedded",
				phase: "active",
				hero: false
			}, { slots: { views: expanded ? FixedChatConversationView : CollapsedViews } });
		}
		const EMPTY_DOCK = {
			sessionId: "",
			workspacePath: "",
			expanded: false
		};
		let dockSnapshot = EMPTY_DOCK;
		let dockActions = null;
		const dockListeners = /* @__PURE__ */ new Set();
		function getDockSnapshot() {
			return dockSnapshot;
		}
		function subscribeDock(listener) {
			dockListeners.add(listener);
			return () => {
				dockListeners.delete(listener);
			};
		}
		function setDockSnapshot(next) {
			if (next.sessionId === dockSnapshot.sessionId && next.workspacePath === dockSnapshot.workspacePath && next.expanded === dockSnapshot.expanded) return;
			dockSnapshot = next;
			for (const listener of dockListeners) listener();
		}
		function setDockActions(actions) {
			dockActions = actions;
		}
		function collectWorkspaceSessions(state, archived, targetDir) {
			if (targetDir === "") return [];
			const list = [];
			for (const id of state.ids) {
				const s = state.byId[id];
				if (s === void 0) continue;
				if (s.origin === "subagent") continue;
				if (archived.has(s.id)) continue;
				if (normalizeDirPath(s.cwd) !== targetDir) continue;
				list.push(s);
			}
			list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
			return list;
		}
		function LatexInputSessionControl(props) {
			const useSessions = props.useSessions;
			const useWorkspaces = props.useWorkspaces;
			const sessionsState = useSessions((s) => s);
			const archivedSessionIds = useWorkspaces((w) => w.archivedSessionIds);
			const snapshot = (0, react.useSyncExternalStore)(subscribeDock, getDockSnapshot, getDockSnapshot);
			const [open, setOpen] = (0, react.useState)(false);
			const [placement, setPlacement] = (0, react.useState)(null);
			const [creating, setCreating] = (0, react.useState)(false);
			const wrapRef = (0, react.useRef)(null);
			const menuRef = (0, react.useRef)(null);
			const archivedSet = (0, react.useMemo)(() => new Set(archivedSessionIds), [archivedSessionIds]);
			const targetDir = normalizeDirPath(snapshot.workspacePath);
			const sessions = (0, react.useMemo)(() => collectWorkspaceSessions(sessionsState, archivedSet, targetDir).filter((s) => !s.blank || s.id === snapshot.sessionId), [
				sessionsState,
				archivedSet,
				targetDir,
				snapshot.sessionId
			]);
			(0, react.useEffect)(() => {
				if (!open) return;
				function place() {
					const anchor = wrapRef.current;
					if (anchor === null) return;
					const rect = anchor.getBoundingClientRect();
					if (rect.width === 0 && rect.height === 0) return;
					const width = Math.min(280, Math.max(200, window.innerWidth * .78));
					const left = Math.min(Math.max(8, rect.left), Math.max(8, window.innerWidth - width - 8));
					setPlacement({
						left,
						bottom: window.innerHeight - rect.top + 10,
						width
					});
				}
				function onPointerDown(event) {
					const target = event.target;
					if (!(target instanceof Node)) return;
					const anchor = wrapRef.current;
					const menu = menuRef.current;
					if (anchor !== null && anchor.contains(target) || menu !== null && menu.contains(target)) return;
					setOpen(false);
				}
				function onKeyDown(event) {
					if (event.key === "Escape") setOpen(false);
				}
				place();
				window.addEventListener("resize", place);
				window.addEventListener("pointerdown", onPointerDown);
				window.addEventListener("keydown", onKeyDown);
				return () => {
					window.removeEventListener("resize", place);
					window.removeEventListener("pointerdown", onPointerDown);
					window.removeEventListener("keydown", onKeyDown);
				};
			}, [open]);
			(0, react.useEffect)(() => {
				setOpen(false);
			}, [snapshot.sessionId]);
			if (snapshot.sessionId === "" || props.sessionId !== snapshot.sessionId) return null;
			const activeSession = sessionsState.byId[snapshot.sessionId];
			const label = activeSession !== void 0 ? sessionDisplayName(activeSession) : "会话";
			const actions = dockActions;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "le-chat-slot",
				ref: wrapRef,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "le-chat-chip",
					"aria-haspopup": "listbox",
					"aria-expanded": open,
					title: `选择发送到哪个会话（仅限 ${snapshot.workspacePath}）`,
					onClick: () => {
						setOpen((v) => !v);
					},
					children: [
						activeSession?.running && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "le-chat-running",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "le-chat-session-label",
							children: label
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: open ? "le-chat-caret le-chat-caret-open" : "le-chat-caret",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutlineRegular, { size: 14 })
						})
					]
				}), open && placement !== null && (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					ref: menuRef,
					className: "le-chat-dropdown",
					role: "listbox",
					style: {
						position: "fixed",
						left: placement.left,
						bottom: placement.bottom,
						width: placement.width,
						maxWidth: "none"
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "le-chat-dropdown-list",
						children: sessions.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "le-chat-dropdown-empty",
							children: "当前目录暂无会话"
						}) : sessions.map((item) => {
							const isSelected = item.id === snapshot.sessionId;
							return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "option",
								"aria-selected": isSelected,
								className: `le-chat-dropdown-item${isSelected ? " selected" : ""}`,
								onClick: () => {
									setOpen(false);
									actions?.select(item.id);
								},
								children: [
									item.running && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "le-chat-running",
										"aria-hidden": "true"
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "le-chat-dropdown-title",
										children: sessionDisplayName(item)
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "le-chat-dropdown-meta",
										children: isSelected ? "当前" : formatAge(item.updatedAt)
									})
								]
							}, item.id);
						})
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "le-chat-dropdown-foot",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "le-chat-dropdown-item",
							disabled: creating || actions === null,
							onClick: () => {
								if (actions === null) return;
								setOpen(false);
								setCreating(true);
								actions.create(snapshot.expanded).catch(() => {}).finally(() => {
									setCreating(false);
								});
							},
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "le-chat-dropdown-title",
								children: creating ? "新建会话中…" : "+ 新建该目录会话"
							})
						})
					})]
				}), document.body)]
			});
		}
		const DEFAULT_CHAT_HEIGHT = 560;
		function LatexChatDock({ workspaceId, workspacePath, sessionsService, renderSlot, SessionProvider, useSessions, useWorkspaces }) {
			const sessionsState = useSessions((s) => s);
			const archivedSessionIds = useWorkspaces((w) => w.archivedSessionIds);
			const [selectedByWorkspace, setSelectedByWorkspace] = (0, react.useState)({});
			const [expanded, setExpanded] = (0, react.useState)(false);
			const [chatHeight, setChatHeight] = (0, react.useState)(DEFAULT_CHAT_HEIGHT);
			const resizeRef = (0, react.useRef)(null);
			const [creating, setCreating] = (0, react.useState)(false);
			const creatingRef = (0, react.useRef)(false);
			const [createError, setCreateError] = (0, react.useState)("");
			const [retained, setRetained] = (0, react.useState)(null);
			const actionRef = (0, react.useRef)({
				select: () => {},
				create: () => Promise.resolve()
			});
			const targetDir = normalizeDirPath(workspacePath);
			const archivedSet = (0, react.useMemo)(() => new Set(archivedSessionIds), [archivedSessionIds]);
			const matchingSessions = (0, react.useMemo)(() => collectWorkspaceSessions(sessionsState, archivedSet, targetDir), [
				sessionsState,
				archivedSet,
				targetDir
			]);
			const explicitSessionId = selectedByWorkspace[workspaceId] ?? "";
			const activeSessionId = (0, react.useMemo)(() => {
				if (explicitSessionId !== "") {
					const hit = matchingSessions.find((s) => s.id === explicitSessionId);
					if (hit !== void 0) return hit;
				}
				const mainActive = matchingSessions.find((s) => (s.retainedBy?.mainView ?? 0) > 0);
				if (mainActive !== void 0) return mainActive;
				return matchingSessions.find((s) => !s.blank) ?? matchingSessions[0];
			}, [explicitSessionId, matchingSessions])?.id ?? "";
			(0, react.useEffect)(() => {
				if (activeSessionId === "") {
					setRetained(null);
					return;
				}
				const ac = new AbortController();
				const ref = sessionsService.retain(activeSessionId, {
					source: "latexEditor",
					signal: ac.signal
				});
				setRetained({
					sessionId: activeSessionId,
					ref
				});
				return () => {
					ac.abort();
					ref.release();
					setRetained((cur) => cur?.ref === ref ? null : cur);
				};
			}, [sessionsService, activeSessionId]);
			(0, react.useEffect)(() => {
				setCreateError("");
			}, [workspaceId]);
			(0, react.useEffect)(() => {
				setDockSnapshot({
					sessionId: activeSessionId,
					workspacePath,
					expanded
				});
				return () => {
					setDockSnapshot(EMPTY_DOCK);
				};
			}, [
				activeSessionId,
				workspacePath,
				expanded
			]);
			actionRef.current = {
				select: (id) => {
					setSelectedByWorkspace((prev) => ({
						...prev,
						[workspaceId]: id
					}));
				},
				create: (expand) => createWorkspaceSession(expand)
			};
			(0, react.useEffect)(() => {
				setDockActions({
					select: (id) => {
						actionRef.current.select(id);
					},
					create: (expand) => actionRef.current.create(expand)
				});
				return () => {
					setDockActions(null);
				};
			}, []);
			async function createWorkspaceSession(expandAfter) {
				if (creatingRef.current || workspacePath === "") return;
				const blank = matchingSessions.find((s) => s.blank);
				if (blank !== void 0) {
					setSelectedByWorkspace((prev) => ({
						...prev,
						[workspaceId]: blank.id
					}));
					if (expandAfter) setExpanded(true);
					return;
				}
				creatingRef.current = true;
				setCreating(true);
				setCreateError("");
				try {
					const newId = await sessionsService.create({
						workspaceId,
						cwd: workspacePath
					});
					setSelectedByWorkspace((prev) => ({
						...prev,
						[workspaceId]: newId
					}));
					if (expandAfter) setExpanded(true);
				} catch (error) {
					setCreateError(errorText(error));
				} finally {
					creatingRef.current = false;
					setCreating(false);
				}
			}
			function handleBodyClick(event) {
				if (expanded) return;
				const target = event.target;
				if (!(target instanceof Element)) return;
				if (target.closest("button, a, input, select, textarea, [role=\"button\"], [role=\"menuitem\"], [role=\"option\"], [data-composer-overlay]") !== null) return;
				if (target.closest("[data-composer-card]") !== null) setExpanded(true);
			}
			const activeReference = retained !== null && retained.sessionId === activeSessionId ? retained.ref : void 0;
			function onResizeStart(event) {
				event.preventDefault();
				const win = event.currentTarget.parentElement;
				const startHeight = win !== null ? win.getBoundingClientRect().height : chatHeight;
				const card = win?.querySelector("[data-composer-card]");
				const cardHeight = card instanceof HTMLElement ? card.getBoundingClientRect().height : 0;
				const minHeight = cardHeight > 0 ? cardHeight * 2 + 8 : 224;
				resizeRef.current = {
					startY: event.clientY,
					startHeight,
					minHeight
				};
				event.currentTarget.setPointerCapture(event.pointerId);
			}
			function onResizeMove(event) {
				const drag = resizeRef.current;
				if (drag === null) return;
				const next = drag.startHeight + (drag.startY - event.clientY);
				if (next <= drag.minHeight) {
					resizeRef.current = null;
					setExpanded(false);
					return;
				}
				const ed = event.currentTarget.parentElement?.parentElement;
				const max = ed !== null && ed !== void 0 ? ed.getBoundingClientRect().height - 8 : next;
				setChatHeight(Math.min(next, max));
			}
			function onResizeEnd(event) {
				resizeRef.current = null;
				if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
			}
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: expanded ? "le-chat-window" : "le-chat-dock",
				style: expanded ? { height: chatHeight } : void 0,
				children: [
					expanded && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "le-chat-resize",
						role: "separator",
						"aria-orientation": "horizontal",
						"aria-label": "拖动调整对话窗口高度",
						onPointerDown: onResizeStart,
						onPointerMove: onResizeMove,
						onPointerUp: onResizeEnd,
						onPointerCancel: onResizeEnd
					}),
					expanded && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: "le-chat-collapse",
						title: "收起为底部输入栏",
						"aria-label": "收起为底部输入栏",
						onClick: () => {
							setExpanded(false);
						},
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutlineRegular, { size: 16 })
					}),
					createError !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "le-note error",
						children: ["创建会话失败：", createError]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "le-chat-body",
						onClick: handleBodyClick,
						children: activeSessionId === "" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "le-chat-empty-bar",
							role: "button",
							tabIndex: 0,
							onClick: () => {
								createWorkspaceSession(true);
							},
							onKeyDown: (event) => {
								if (event.key === "Enter" || event.key === " ") {
									event.preventDefault();
									createWorkspaceSession(true);
								}
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "当前目录暂无会话，点击新建并开始对话" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "le-btn le-sm le-primary",
								children: creating ? "创建中…" : "+ 新建会话"
							})]
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SessionProvider, {
							session: activeReference,
							empty: () => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "le-note",
								children: "正在连接会话…"
							}),
							children: renderSlot(CONV_SLOT, { expanded })
						})
					})
				]
			});
		}
		function MainPanel(props) {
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
			const [activeCard, setActiveCard] = (0, react.useState)("pdf");
			const [hasCompileError, setHasCompileError] = (0, react.useState)(false);
			const [marks, setMarks] = (0, react.useState)([]);
			const workspaceIdRef = (0, react.useRef)(workspaceId);
			const bodyRef = (0, react.useRef)(null);
			const gutterRef = (0, react.useRef)(null);
			const editorRef = (0, react.useRef)(null);
			const markLayerRef = (0, react.useRef)(null);
			const frameRef = (0, react.useRef)(null);
			const pendingCardInitRef = (0, react.useRef)(null);
			const initSentRef = (0, react.useRef)(false);
			workspaceIdRef.current = workspaceId;
			const previewWidthRef = (0, react.useRef)(previewWidth);
			previewWidthRef.current = previewWidth;
			const activeCardRef = (0, react.useRef)(activeCard);
			activeCardRef.current = activeCard;
			const bookRef = (0, react.useRef)(book);
			bookRef.current = book;
			const fileRef = (0, react.useRef)(file);
			fileRef.current = file;
			const sourceRef = (0, react.useRef)(source);
			sourceRef.current = source;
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
				setActiveCard("pdf");
				setHasCompileError(false);
				setMarks([]);
				pendingCardInitRef.current = null;
				initSentRef.current = false;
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
			function dispatchCardInit() {
				if (initSentRef.current) return;
				const frameWin = frameRef.current?.contentWindow;
				if (frameWin == null) return;
				const card = activeCardRef.current;
				const pending = pendingCardInitRef.current;
				const currentBook = bookRef.current;
				const payload = pending !== null && pending.card === card ? pending.payload : currentBook !== "" ? {
					book: currentBook,
					path: `${currentBook}/${fileRef.current || "main.tex"}`
				} : {};
				initSentRef.current = true;
				try {
					frameWin.postMessage({
						type: "floria-wk-card-init",
						card,
						payload
					}, "*");
				} catch {}
			}
			function switchPreviewCard(next, payload) {
				const currentBook = bookRef.current;
				const initPayload = payload ?? (currentBook === "" ? {} : {
					book: currentBook,
					path: `${currentBook}/${fileRef.current || "main.tex"}`
				});
				pendingCardInitRef.current = {
					card: next,
					payload: initPayload
				};
				if (next === activeCardRef.current) {
					initSentRef.current = false;
					dispatchCardInit();
					return;
				}
				initSentRef.current = false;
				setActiveCard(next);
			}
			function jumpToLine(rawLine) {
				const el = editorRef.current;
				if (el === null || !Number.isFinite(rawLine) || rawLine < 1) return;
				const lines = sourceRef.current.split("\n");
				const target = Math.min(Math.max(1, Math.floor(rawLine)), lines.length);
				let startOffset = 0;
				for (let i = 0; i < target - 1; i++) startOffset += lines[i].length + 1;
				const endOffset = startOffset + lines[target - 1].length;
				el.focus();
				el.setSelectionRange(startOffset, endOffset);
				const lineHeight = 21;
				const y = 10 + (target - 1) * lineHeight;
				const nextTop = Math.max(0, y - el.clientHeight / 2 + lineHeight / 2);
				el.scrollTop = nextTop;
				if (gutterRef.current !== null) gutterRef.current.scrollTop = nextTop;
				if (markLayerRef.current !== null) markLayerRef.current.scrollTop = nextTop;
			}
			(0, react.useEffect)(() => {
				function onMessage(event) {
					const frameWin = frameRef.current?.contentWindow;
					if (frameWin == null || event.source !== frameWin) return;
					const data = asRecord(event.data);
					if (data === null) return;
					if (data.type === "floria-wk-card-switch") {
						const target = data.card === "log" ? "log" : data.card === "pdf" ? "pdf" : null;
						if (target === null) return;
						if (target === "log") setHasCompileError(true);
						switchPreviewCard(target, asRecord(data.payload) ?? void 0);
						return;
					}
					if (data.type !== "floria-pv-event") return;
					const ev = typeof data.ev === "string" ? data.ev : "";
					if (ev === "ready") {
						dispatchCardInit();
						return;
					}
					if (ev === "src-open") {
						if (!pathMatchesBook(typeof data.path === "string" ? data.path : "", bookRef.current)) return;
						const line = typeof data.line === "number" ? data.line : Number(data.line);
						if (Number.isFinite(line) && line >= 1) jumpToLine(line);
						return;
					}
					if (ev === "src-mark") {
						if (!pathMatchesBook(typeof data.path === "string" ? data.path : "", bookRef.current)) return;
						const nextMarks = parseMarks(data.marks);
						setMarks(nextMarks);
						setHasCompileError(nextMarks.length > 0);
					}
				}
				window.addEventListener("message", onMessage);
				return () => {
					window.removeEventListener("message", onMessage);
				};
			}, []);
			const selected = workspaces?.find((item) => item.id === workspaceId);
			const current = books.find((item) => item.name === book);
			const inProject = book !== "" && current !== void 0;
			const cardSrc = backendUrl === "" || book === "" ? "" : activeCard === "log" ? `${backendUrl}/log/index.html` : `${backendUrl}/pdf/index.html#/p/${encodeURIComponent(book)}`;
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
				const top = event.currentTarget.scrollTop;
				if (gutterRef.current !== null) gutterRef.current.scrollTop = top;
				if (markLayerRef.current !== null) markLayerRef.current.scrollTop = top;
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
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: "le-code-wrap",
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
													className: "le-marks",
													ref: markLayerRef,
													"aria-hidden": "true",
													children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
														className: "le-marks-inner",
														style: { height: lineCount * 21 + 40 },
														children: marks.map((mark, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
															className: "le-mark-line",
															style: {
																top: 10 + (mark.l0 - 1) * 21,
																height: Math.max(1, mark.l1 - mark.l0 + 1) * 21
															}
														}, `${mark.l0}-${mark.l1}-${index}`))
													})
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
													ref: editorRef,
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
											})]
										}),
										loadState === "error" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "le-statusbar error",
											title: loadError,
											children: ["读取源码失败：", loadError]
										}),
										selected !== void 0 && props.sessionsService !== void 0 && props.renderSlot !== void 0 && props.SessionProvider !== void 0 && props.useSessions !== void 0 && props.useWorkspaces !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LatexChatDock, {
											workspaceId: selected.id,
											workspacePath: selected.path,
											sessionsService: props.sessionsService,
											renderSlot: props.renderSlot,
											SessionProvider: props.SessionProvider,
											useSessions: props.useSessions,
											useWorkspaces: props.useWorkspaces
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
										ref: frameRef,
										className: "le-frame",
										title: activeCard === "log" ? `${current.name} 编译日志` : `${current.name} PDF`,
										src: cardSrc,
										onLoad: () => {
											dispatchCardInit();
										}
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
				tag.setAttribute("data-plugin", "@bruce2431/dsh-latex-editor");
				if (tag.textContent !== "\n.le-root {\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  height: 100%;\n  min-height: 0;\n  background: var(--dsw-alias-bg-base);\n  color: var(--dsw-alias-label-primary);\n  font-size: 13px;\n}\n\n.le-head {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 8px;\n  padding: 10px 14px;\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n}\n\n.le-title {\n  margin-right: 4px;\n  font-size: 16px;\n  font-weight: 600;\n}\n\n.le-spacer {\n  flex: 1;\n}\n\n.le-select {\n  height: 28px;\n  max-width: 240px;\n  padding: 0 6px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 6px;\n  background: transparent;\n  color: inherit;\n  font: inherit;\n}\n\n.le-btn {\n  height: 28px;\n  padding: 0 10px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 7px;\n  background: transparent;\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  cursor: pointer;\n  white-space: nowrap;\n}\n\n.le-btn:hover:not(:disabled) {\n  background: var(--dsw-alias-interactive-bg-hover);\n}\n\n.le-btn:active:not(:disabled) {\n  background: var(--dsw-alias-interactive-bg-active);\n}\n\n.le-btn:disabled {\n  opacity: 0.5;\n  cursor: default;\n}\n\n.le-btn.le-sm {\n  height: 24px;\n  padding: 0 8px;\n  border-radius: 6px;\n  font-size: 12px;\n}\n\n.le-btn.le-primary {\n  border-color: transparent;\n  background: var(--dsw-alias-label-primary);\n  color: var(--dsw-alias-bg-base);\n}\n\n.le-btn.le-primary:hover:not(:disabled) {\n  background: var(--dsw-alias-label-primary);\n  opacity: 0.88;\n}\n\n.le-back {\n  height: 28px;\n  padding: 0 9px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 7px;\n  background: transparent;\n  color: inherit;\n  font: inherit;\n  cursor: pointer;\n  white-space: nowrap;\n}\n\n.le-back:hover {\n  background: var(--dsw-alias-interactive-bg-hover);\n}\n\n.le-crumb {\n  font-weight: 600;\n  white-space: nowrap;\n}\n\n.le-crumb-sub {\n  min-width: 0;\n  overflow: hidden;\n  color: var(--dsw-alias-label-secondary);\n  font-size: 12px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.le-save {\n  max-width: 220px;\n  overflow: hidden;\n  color: var(--dsw-alias-label-secondary);\n  font-size: 12px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.le-save.dirty {\n  color: #d79a34;\n}\n\n.le-save.error {\n  color: #c94f4f;\n}\n\n.le-dot {\n  flex: none;\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  background: var(--dsw-alias-label-secondary);\n}\n\n.le-dot.ok {\n  background: #3fa76a;\n}\n\n.le-dot.stale {\n  background: #d79a34;\n}\n\n.le-dot.todo {\n  background: #a3a3a3;\n}\n\n/* ---------- 首页：项目网格 ---------- */\n\n.le-home {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n}\n\n.le-search {\n  height: 28px;\n  width: 220px;\n  max-width: 30vw;\n  padding: 0 10px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 8px;\n  background: transparent;\n  color: inherit;\n  font: inherit;\n  outline: none;\n}\n\n.le-search:focus {\n  border-color: var(--dsw-alias-label-secondary);\n}\n\n.le-search::placeholder {\n  color: var(--dsw-alias-label-secondary);\n}\n\n.le-create {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n\n.le-create-input {\n  width: 180px;\n}\n\n.le-grid {\n  flex: 1;\n  min-height: 0;\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));\n  align-content: start;\n  gap: 14px;\n  padding: 10px 14px 16px;\n  overflow: auto;\n}\n\n.le-card {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 6px;\n  min-width: 0;\n  padding: 6px;\n  border: 0;\n  border-radius: 10px;\n  background: transparent;\n  color: inherit;\n  font: inherit;\n  cursor: pointer;\n}\n\n.le-card-thumb {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: 100%;\n  aspect-ratio: 4 / 3;\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: 10px;\n  background: var(--dsw-alias-bg-base);\n  transition: border-color 0.12s ease, background 0.12s ease;\n}\n\n.le-card:hover .le-card-thumb {\n  border-color: var(--dsw-alias-border-l2);\n  background: var(--dsw-alias-interactive-bg-hover);\n}\n\n.le-card-name {\n  max-width: 100%;\n  overflow: hidden;\n  font-weight: 500;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.le-card-meta {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  max-width: 100%;\n  overflow: hidden;\n  color: var(--dsw-alias-label-secondary);\n  font-size: 12px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.le-home-foot {\n  padding: 2px 14px 10px;\n  overflow: hidden;\n  color: var(--dsw-alias-label-secondary);\n  font-size: 12px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n/* ---------- 项目页：下沉编辑区 + PDF 预览列 ---------- */\n\n.le-proj {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n}\n\n.le-proj-body {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  padding: 10px 12px 12px;\n}\n\n.le-pane {\n  display: flex;\n  flex-direction: column;\n  min-height: 0;\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: 12px;\n  background: var(--dsw-alias-bg-base);\n  box-shadow: inset 0 1px 4px rgba(0, 0, 0, 0.06);\n  overflow: hidden;\n}\n\n/* 下沉区：无边框，靠内阴影与背景下沉 */\n.le-editor {\n  position: relative;\n  flex: 1;\n  min-width: 0;\n  border: 0;\n  border-radius: 10px;\n  background: var(--dsw-alias-bg-base);\n  box-shadow: inset 0 2px 14px rgba(0, 0, 0, 0.14), inset 0 -1px 0 rgba(255, 255, 255, 0.03);\n}\n\n.le-preview {\n  flex: none;\n  min-width: 0;\n  background: var(--dsw-alias-bg-base);\n}\n\n.le-cardbar {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  padding: 6px 10px;\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-base);\n  color: var(--dsw-alias-label-primary);\n}\n\n.le-cardtab {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  height: 24px;\n  padding: 0 10px;\n  border: 1px solid transparent;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary);\n  font: inherit;\n  font-size: 12px;\n  cursor: pointer;\n  white-space: nowrap;\n}\n\n.le-cardtab:hover {\n  background: var(--dsw-alias-interactive-bg-hover);\n  color: var(--dsw-alias-label-primary);\n}\n\n.le-cardtab.active {\n  border-color: var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-interactive-bg-hover);\n  color: var(--dsw-alias-label-primary);\n  font-weight: 500;\n}\n\n.le-card-errdot {\n  flex: none;\n  width: 6px;\n  height: 6px;\n  border-radius: 50%;\n  background: #c94f4f;\n}\n\n.le-drag {\n  position: relative;\n  flex: none;\n  width: 14px;\n  cursor: col-resize;\n  touch-action: none;\n}\n\n.le-drag::after {\n  content: '';\n  position: absolute;\n  top: 14px;\n  bottom: 14px;\n  left: 6px;\n  width: 2px;\n  border-radius: 1px;\n  background: var(--dsw-alias-border-l1);\n  transition: background 0.12s ease;\n}\n\n.le-drag:hover::after,\n.le-drag.dragging::after {\n  background: var(--dsw-alias-label-secondary);\n}\n\n.le-proj-body.dragging {\n  cursor: col-resize;\n  user-select: none;\n}\n\n/* 拖拽中 iframe 不再吞指针，事件始终回到分界条 */\n.le-proj-body.dragging .le-preview iframe {\n  pointer-events: none;\n}\n\n.le-tabbar {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 6px 10px;\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n}\n\n.le-tab {\n  padding: 3px 10px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: 6px;\n  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;\n  font-size: 12px;\n  white-space: nowrap;\n}\n\n.le-dirty {\n  color: #d79a34;\n}\n\n.le-code {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  overflow: hidden;\n  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;\n  font-size: 13px;\n  line-height: 21px;\n}\n\n.le-gutter {\n  flex: none;\n  padding: 10px 8px 10px 10px;\n  overflow: hidden;\n  color: var(--dsw-alias-label-secondary);\n  text-align: right;\n  opacity: 0.6;\n  user-select: none;\n}\n\n.le-gutter pre {\n  margin: 0;\n  font: inherit;\n  line-height: inherit;\n}\n\n.le-code-wrap {\n  position: relative;\n  flex: 1;\n  min-width: 0;\n  height: 100%;\n  overflow: hidden;\n}\n\n.le-marks {\n  position: absolute;\n  inset: 0;\n  overflow: hidden;\n  pointer-events: none;\n}\n\n.le-marks-inner {\n  position: relative;\n  width: 100%;\n}\n\n.le-mark-line {\n  position: absolute;\n  left: 0;\n  right: 0;\n  background: rgba(201, 79, 79, 0.14);\n  border-left: 2px solid #c94f4f;\n}\n\n.le-text {\n  position: relative;\n  z-index: 1;\n  width: 100%;\n  height: 100%;\n  padding: 10px 12px 10px 8px;\n  border: 0;\n  outline: none;\n  resize: none;\n  background: transparent;\n  color: inherit;\n  font: inherit;\n  line-height: inherit;\n  white-space: pre;\n  overflow: auto;\n  tab-size: 2;\n}\n\n.le-text::placeholder {\n  color: var(--dsw-alias-label-secondary);\n}\n\n.le-statusbar {\n  flex: none;\n  max-height: 96px;\n  padding: 6px 10px;\n  overflow: auto;\n  border-top: 1px solid var(--dsw-alias-border-l1);\n  color: var(--dsw-alias-label-secondary);\n  font-size: 12px;\n  white-space: pre-wrap;\n  word-break: break-word;\n}\n\n.le-statusbar.ok {\n  color: #3fa76a;\n}\n\n.le-statusbar.error {\n  color: #c94f4f;\n}\n\n.le-frame {\n  flex: 1;\n  min-height: 0;\n  width: 100%;\n  border: 0;\n  background: #fff;\n}\n\n/* ---------- 通用 ---------- */\n\n.le-note {\n  padding: 8px 14px;\n  color: var(--dsw-alias-label-secondary);\n  line-height: 1.6;\n}\n\n.le-note.error {\n  color: #c94f4f;\n}\n\n.le-empty {\n  margin: auto;\n  max-width: 560px;\n  padding: 28px 24px;\n  color: var(--dsw-alias-label-secondary);\n  line-height: 1.8;\n  text-align: center;\n}\n\n.le-empty-title {\n  margin-bottom: 8px;\n  color: var(--dsw-alias-label-primary);\n  font-size: 14px;\n  font-weight: 600;\n}\n\n.le-mono {\n  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;\n}\n\n/* ---------- 编辑区内底部 dsh 输入栏与小对话窗口 ---------- */\n\n/* 输入栏形态：不加任何背景/边框，只露出 dsh 原生输入栏本身 */\n.le-chat-dock {\n  position: relative;\n  z-index: 20;\n  flex: none;\n  display: flex;\n  flex-direction: column;\n  padding: 0 4px 4px;\n}\n\n/* 展开态：底部通栏面板盖在编辑区上，输入栏与收起时同一位置同一宽度 */\n.le-chat-window {\n  position: absolute;\n  left: 0;\n  right: 0;\n  bottom: 0;\n  z-index: 40;\n  display: flex;\n  flex-direction: column;\n  max-height: calc(100% - 8px);\n  padding: 0 4px 4px;\n  border-radius: 12px 12px 0 0;\n  background: var(--dsw-alias-bg-base);\n  box-shadow: 0 -10px 34px rgba(0, 0, 0, 0.3);\n}\n\n/* 顶部拖动条：上下拖调整高度，拖到阈值以下折叠 */\n.le-chat-resize {\n  flex: none;\n  height: 10px;\n  margin-top: -2px;\n  cursor: ns-resize;\n  touch-action: none;\n}\n\n.le-chat-resize::after {\n  content: '';\n  display: block;\n  width: 44px;\n  height: 3px;\n  margin: 3px auto 0;\n  border-radius: 2px;\n  background: var(--dsw-alias-border-l2);\n  opacity: 0;\n  transition: opacity 0.15s var(--ds-ease-in-out, ease-in-out);\n}\n\n.le-chat-resize:hover::after {\n  opacity: 1;\n}\n\n/* 窗口右上角的收起箭头（线型 chevron） */\n.le-chat-collapse {\n  position: absolute;\n  top: 12px;\n  right: 10px;\n  z-index: 5;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 24px;\n  height: 24px;\n  padding: 0;\n  border: 0;\n  border-radius: var(--dsw-radius-sm, 6px);\n  background: transparent;\n  color: var(--dsw-alias-label-secondary);\n  cursor: pointer;\n}\n\n.le-chat-collapse:hover {\n  background: var(--dsw-alias-interactive-bg-hover);\n  color: var(--dsw-alias-label-primary);\n}\n\n.le-chat-body {\n  display: flex;\n  flex-direction: column;\n  min-width: 0;\n  min-height: 0;\n}\n\n.le-chat-dock .le-chat-body {\n  flex: none;\n  --dsh-composer-side-clearance: 0px;\n  --dsh-composer-card-max-width: 100%;\n}\n\n.le-chat-window .le-chat-body {\n  flex: 1;\n  border-radius: 0 0 12px 12px;\n  /* 不裁剪：输入栏工具行里的会话下拉要浮到窗口之上 */\n  overflow: visible;\n  --dsh-composer-side-clearance: 0px;\n  --dsh-composer-card-max-width: 100%;\n}\n\n/* 注册进 dsh 输入栏工具行的会话选择器 */\n.le-chat-slot {\n  position: relative;\n  display: inline-flex;\n  min-width: 0;\n}\n\n.le-chat-chip {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  max-width: 200px;\n  height: 28px;\n  padding: 0 8px;\n  border: 0;\n  border-radius: var(--dsw-radius-sm, 6px);\n  background: transparent;\n  color: var(--dsw-alias-label-secondary);\n  font: inherit;\n  font-size: 13px;\n  line-height: 20px;\n  cursor: pointer;\n}\n\n.le-chat-chip:hover {\n  background: var(--dsw-alias-interactive-bg-hover);\n  color: var(--dsw-alias-label-primary);\n}\n\n.le-chat-session-label {\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.le-chat-caret {\n  flex: none;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  color: var(--dsw-alias-label-secondary);\n  transition: transform 0.15s var(--ds-ease-in-out, ease-in-out);\n}\n\n.le-chat-caret-open {\n  transform: rotate(180deg);\n}\n\n.le-chat-dropdown {\n  position: absolute;\n  left: 0;\n  z-index: 900;\n  display: flex;\n  flex-direction: column;\n  width: 280px;\n  max-width: min(320px, 78vw);\n  max-height: 240px;\n  padding: 4px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 10px;\n  background: var(--dsw-alias-bg-elevated, var(--dsw-alias-bg-base));\n  box-shadow: var(--dsw-elevation-soft, 0 8px 24px rgba(0, 0, 0, 0.2));\n}\n\n.le-chat-dropdown-list {\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n}\n\n.le-chat-dropdown-item {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  width: 100%;\n  padding: 6px 8px;\n  border: 0;\n  border-radius: 7px;\n  background: transparent;\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  font-size: 12px;\n  text-align: left;\n  cursor: pointer;\n}\n\n.le-chat-dropdown-item:hover {\n  background: var(--dsw-alias-interactive-bg-hover);\n}\n\n.le-chat-dropdown-item.selected {\n  background: var(--dsw-alias-interactive-bg-active);\n  font-weight: 500;\n}\n\n.le-chat-dropdown-title {\n  flex: 1;\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.le-chat-dropdown-meta {\n  flex: none;\n  color: var(--dsw-alias-label-secondary);\n  font-size: 11px;\n}\n\n.le-chat-dropdown-empty {\n  padding: 10px 8px;\n  color: var(--dsw-alias-label-secondary);\n  font-size: 12px;\n  text-align: center;\n}\n\n.le-chat-dropdown-foot {\n  margin-top: 4px;\n  padding-top: 4px;\n  border-top: 1px solid var(--dsw-alias-border-l1);\n}\n\n.le-chat-empty-bar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  padding: 9px 12px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 12px;\n  background: var(--dsw-specific-input-major, var(--dsw-alias-bg-base));\n  color: var(--dsw-alias-label-secondary);\n  font-size: 13px;\n  cursor: pointer;\n}\n\n.le-chat-empty-bar:hover {\n  border-color: var(--dsw-alias-label-secondary);\n}\n\n.le-chat-running {\n  flex: none;\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  background: var(--dsw-alias-state-business-primary, #3fa76a);\n}\n") tag.textContent = styles;
				if (existing === null) document.head.appendChild(tag);
				return () => {
					tag.remove();
				};
			}, "dsh-latex-editor: styles");
		}
		/** 注册左侧栏面板（图标 + 主面板 + 内嵌会话槽）；幂等由 slots.inject 负责。 */
		function apply(ctx) {
			if (typeof document === "undefined") return;
			installStyles(ctx);
			function MainPanelEntry(slotProps) {
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MainPanel, {
					...slotProps,
					sessionsService: ctx.sessions
				});
			}
			ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
				name: "sidebar.panellist",
				id: PANEL_ID,
				order: 30,
				label: () => "LaTeX 编辑器"
			}, PanelIcon));
			ctx.slots.inject("main", () => ctx.slots.register({
				name: "main",
				key: PANEL_ID,
				children: { [CONV_SLOT]: {
					kind: "single",
					scope: "session"
				} }
			}, MainPanelEntry));
			ctx.slots.inject(CONV_SLOT, () => ctx.slots.register({ name: CONV_SLOT }, LatexConversationSlotPanel));
			ctx.slots.inject("conversation.input.left", () => ctx.slots.register({
				name: "conversation.input.left",
				id: "latex-editor.session-select"
			}, LatexInputSessionControl));
		}
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});
