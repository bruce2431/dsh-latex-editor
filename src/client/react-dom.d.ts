/**
 * react-dom 的最小类型声明：运行时由 dsh 浏览器模块表提供，
 * 本地不装 @types/react-dom。
 */
declare module 'react-dom' {
  import type { ReactNode } from 'react'

  export function createPortal(children: ReactNode, container: Element | DocumentFragment): ReactNode
}
