import {render} from 'micromustache'
import fsPath from 'path'
import fs from 'fs'

export default function localize(lang) {
  let messages
  let config

  return {
    name: 'localization-plugin',

    configResolved(resolvedConfig) {
      config = resolvedConfig
      const messagesFile = fsPath.resolve(resolvedConfig.root, `src/messages/index_${lang}.json`)
      messages = JSON.parse(fs.readFileSync(messagesFile, 'utf-8'))
    },

    transformIndexHtml(html) {
      const localizedImagePaths = injectLangToImages(html, lang)
      return render(localizedImagePaths, messages)
    }
  }
}

function injectLangToImages(html) {
  return html.replaceAll(/"(images\/)/g, '"/{{lang}}/$1')
}