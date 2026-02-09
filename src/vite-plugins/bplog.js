import fsPath from 'path'
import fs from 'fs'
import convertImages from 'picture-converter'
import {copyDir, extend} from './bplog-utils.js'
import {devModeFileHandler, bundleMdConverter} from './bplog-md.js'
import {getArgValue, setStartJsBuildStamp, getBuildStamp} from './vite-utils.js'
import {getAnalyticsCode} from './vite-plugin-analytics.js'
import {render} from 'micromustache'

const MANIFEST_FILE = 'manifest.json'
const appVersion = '2026.2.1'
const Device = `<span class="iphone">iPhone</span><span class="ipad">iPad</span>`
const UserCircle = '<svg width="24" height="24" viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg"><rect width="256" height="256" fill="none"/><circle cx="128" cy="128" r="96" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"/><circle cx="128" cy="120" r="40" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"/><path d="M63.8,199.37a72,72,0,0,1,128.4,0" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"/></svg>'

export function getLangFromArgs() {
  return getArgValue('lang') || 'en'
}

export function bplog(lang) {
  let messages
  let config

  function isBuild() {
    return config?.command === 'build'
  }

  return {
    name: 'bplog-plugin',

    configResolved(resolvedConfig) {
      config = resolvedConfig
      const messagesFile = fsPath.resolve(resolvedConfig.root, `src/messages/index_${lang}.json`)
      messages = JSON.parse(fs.readFileSync(messagesFile, 'utf-8'))
    },

    transformIndexHtml(html) {
      return setStartJsBuildStamp(html)
    },

    buildStart() {
      if (isBuild()) {
        try {
          const manifestFile = createManifestFile(messages)
          this.emitFile(manifestFile)
        }
        catch (err) {
          throw new Error('Failed to emit asset file, possibly a naming conflict?');
        }
      }
    },

    configureServer(server) {
      server.middlewares.use(devModeFileHandler(mdConverterOptions()))
    },

    async generateBundle() {
      if (isBuild()) {
        const fileFilter = (filename, isDir) => {
          return isDir && filename.length === 2 ? filename === lang : true
        }
        await copyDir('public', config.build.outDir, bundleMdConverter(mdConverterOptions()), fileFilter)
        await convertImages(`${config.build.outDir}/${lang}`)
      }
    },
  }
}

function mdConverterOptions() {
  return {getAttrs, docRenderer}
}

function extractDocType(pathItems) {
  const docItem = pathItems[1]
  return docItem.startsWith('about.') ? 'about' : docItem
}

function getAttrs(path) {
  const pathItems = path.split('/')
  const lang = pathItems[0]
  const docType = extractDocType(pathItems)
  return {lang, docType}
}

function docRenderer(template, content, title, Navigation, isBuild, {lang, docType}) {
  const aboutTags = docType === 'about' ?
    {appVersion, appBuild: isBuild ? getBuildStamp() : 'DEV'} :
    {}
  const tagValues = extend({Device, UserCircle}, aboutTags)
  const contentProcessor = html => render(html, tagValues)
  const [Content, Title] = [contentProcessor(content), title]
  const analytics = isBuild ? getAnalyticsCode() : ''
  return render(template, {lang, Navigation, Content, Title, analytics})
}

function createManifestFile(messages) {
  const manifestContent = fs.readFileSync(`public/${MANIFEST_FILE}`, 'utf-8')
  const manifest = JSON.parse(manifestContent)
  manifest.name = messages.Title
  manifest.short_name = messages.ShortName
  return {
    type: 'asset',
    source: JSON.stringify(manifest),
    fileName: MANIFEST_FILE,
  }
}