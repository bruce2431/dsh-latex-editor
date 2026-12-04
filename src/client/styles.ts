/**
 * dsh-LaTexEditor client 样式（字符串注入，不落 .css 文件）。
 *
 * 只使用 dsh 主题别名 token（--dsw-alias-*），跟随明暗主题；
 * 类名统一 le- 前缀，避免与宿主或其它插件冲突。
 * 布局：首页 = 项目卡片网格；项目页 = 下沉编辑区 | 拖拽分界 | PDF 预览列。
 */
export const styles = `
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
`
