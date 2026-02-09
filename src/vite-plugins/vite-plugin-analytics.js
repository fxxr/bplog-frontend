import {fileExists, getEnvValue, makeVirtualIds} from './vite-utils.js'
import fsPath from 'path'
import fs from 'fs'
import {render} from 'micromustache'

export function enableAnalytics() {
  const [analyticsId, resolvedAnalyticsId] = makeVirtualIds('analytics')
  let config

  function isBuild() {
    return config?.command === 'build'
  }

  return {
    name: 'analytics-plugin',

    configResolved(resolvedConfig) {
      config = resolvedConfig
    },

    resolveId(id) {
      if (id === analyticsId) {
        return resolvedAnalyticsId
      }
    },

    load(id) {
      if (id === resolvedAnalyticsId) {
        const url = 'page'
        const title = 'title'
        const fn = isBuild() ? render(getAnalyticsHit(), {url, title} ) : ''
        return `export function hit(page, title) { ${fn} }`
      }
    },

    transformIndexHtml(html) {
      const analytics = isBuild() ? getAnalyticsCode(true) : ''
      return html.replaceAll('{{analytics}}', analytics)
    },
  }
}

export function getAnalyticsCode(isSpa) {
  return readAnalyticsFile('code', isSpa)
}

export function getAnalyticsHit() {
  return readAnalyticsFile('hit')
}

function readAnalyticsFile(kind, isSpa) {
  const name = getEnvValue('ANALYTICS')
  const dir = getEnvValue('ANALYTICS_DIR')
  const analyticsFile = fsPath.join(dir, getAnalyticsFileName(name, kind, isSpa))
  if (name && fileExists(analyticsFile)) {
    return fs.readFileSync(analyticsFile, {encoding: 'utf-8'})
  }
  return ''
}

function getAnalyticsFileName(name, kind, isSpa) {
  switch (kind) {
    case 'code': return `${name}${isSpa ? '_spa' : ''}.html`
    case 'hit': return `${name}.hit`
    default: throw new Error(`Unknown analytics kind ${kind}`)
  }
}