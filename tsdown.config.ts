/**
 * dsh-LaTexEditor tsdown 配置。
 *
 * node 半：普通 ESM host 插件（lib/index.js）。
 * client 半：closure-factory bundle（lib/client.js）——dsh module loader 的加载格式：
 *   window.__ModuleLoader__.load({ id, factory: (require) => { ... return module.exports } })
 * React / react/jsx-runtime 由浏览器模块表提供，故 external 掉。
 */
import type { UserConfig } from 'tsdown'

const PLUGIN_ID = '@bruce2431/dsh-latex-editor'

const host: UserConfig = {
  name: PLUGIN_ID,
  entry: ['src/index.ts'],
  outDir: 'lib',
  format: ['esm'],
  platform: 'node',
  target: 'es2024',
  fixedExtension: false,
  dts: false,
  clean: false,
}

const client: UserConfig = {
  name: `${PLUGIN_ID}/client`,
  entry: { client: 'src/client/index.tsx' },
  outDir: 'lib',
  format: ['cjs'],
  platform: 'browser',
  target: 'es2024',
  fixedExtension: false,
  dts: false,
  clean: false,
  external: ['react', 'react/jsx-runtime', 'react-dom', '@deepseek-ai/dsh-client-ui-primitives'],
  outputOptions: {
    entryFileNames: 'client.js',
    banner: `window.__ModuleLoader__.load({ id: ${JSON.stringify(PLUGIN_ID)}, factory: (require) => {`,
    footer: 'return module.exports; } });',
    intro: 'var module = { exports: {} }; var exports = module.exports;',
  },
}

export default [host, client]
