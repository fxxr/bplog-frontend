import {makeVirtualIds} from './vite-utils.js'

export function availableLocales(lang) {
  const [availableLocalesId, resolvedAvailableLocalesId] = makeVirtualIds('availableLocales')

  return {
    name: 'locales-plugin',

    resolveId(id) {
      if (id === availableLocalesId) {
        return resolvedAvailableLocalesId
      }
    },

    load(id) {
      if (id === resolvedAvailableLocalesId) {
        const locales = lang === 'ru' ? `['ru']` : `['en', 'en-US', 'en-GB']`
        return `export const availableLocales = ${locales}`
      }
    },
  }
}