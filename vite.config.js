import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react-swc'
import postcssNesting from 'postcss-nesting'
import treatJsFilesAsJsx from './src/vite-plugins/vite-plugin-js-as-jsx.js'
import {getLangFromArgs, bplog} from './src/vite-plugins/bplog.js'
import {availableLocales} from './src/vite-plugins/vite-plugin-locales.js'
import {enableAnalytics} from './src/vite-plugins/vite-plugin-analytics.js'
import localize from './src/vite-plugins/vite-plugin-localization.js'

const lang = getLangFromArgs()
const reactCompiler = {
  babel: {
    plugins: [
      ['babel-plugin-react-compiler', {target: '18'}]
    ]
  }
}

export default defineConfig({
  base: '/',
  css: {
    postcss: {
      plugins: [
        postcssNesting
      ],
    },
  },
  plugins: [
    availableLocales(lang),
    enableAnalytics(),
    localize(lang),
    bplog(lang),
    treatJsFilesAsJsx(),
    react(reactCompiler),
  ],

  optimizeDeps: {
    force: true,
    esbuildOptions: {
      loader: {
        '.js': 'jsx'
      },
    },
  },

  build: {
    outDir: `dist_${lang}`,
    copyPublicDir: false, // copying in mdConverter plugin
    commonjsOptions: {
      strictRequires: true
    },

    /* Uncomment to disable minification
    minify: false,
    terserOptions: {
      compress: false,
      mangle: false,
    },*/

    rollupOptions: {
      output: {
        manualChunks(id) {
          const libs = ['pdfmake', 'echarts', 'js-joda', 'i18next', 'tanstack', 'floating-ui', 'phosphor-icons', 'react-dom']
          for (const lib of libs) {
            if (id.includes(lib)) {
              return lib
            }
          }
        },
      },
    }
  }
})