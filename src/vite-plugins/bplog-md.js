import fs from 'fs'
import fsa from 'fs/promises'
import fsPath from 'path'

import rehypeStringify from 'rehype-stringify'
import {defListHastHandlers, remarkDefinitionList} from 'remark-definition-list'
import remarkAttrs from 'remark-attrs'
import remarkPicture from 'remark-picture'
import remarkToc from 'remark-gen-toc'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import {unified} from 'unified'
import {bool} from './bplog-utils.js'
import {processIncludesSync} from 'md-compose'
import sharp from 'sharp'


const adaptiveMedia = {
  mobile: {
    urlTemplate: '{dir}mobile/{basename}.{ext}',
    query: '(max-width: 480px)',
    pixelDensity: 2
  },
  desktop: {
    urlTemplate: '{basepath}.{ext}',
    query: '(min-width: 481px)',
    pixelDensity: 2
  }
}

function pictureOptions(mdDir) {
  return {
    pixelDensity: 2,
    imageToPicture: (image, convert) => {
      if (image.url.startsWith('images/')) {
        const imageRelPath = image.url.substring('images/'.length)
        const localMobileImageFile = fsPath.join(mdDir, `images/mobile/${imageRelPath}`)
        if (fileExists(localMobileImageFile)) {
          return convert({media: adaptiveMedia})
        }
      }
      return convert()
    }
  }
}

function getRemarkProcessor(mdDir) {
  return unified()
    .use(remarkParse)
    .use(remarkToc, {maxDepth: 3})
    .use(remarkAttrs)
    .use(remarkPicture, pictureOptions(mdDir))
    .use(remarkDefinitionList)
    .use(remarkRehype, {
      allowDangerousHtml: true,
      handlers: {...dataAwareDefListHandlers()}
    })
    .use(rehypeStringify)
}

function replaceFileEnding(file, ending, replacement) {
  const i = file.lastIndexOf(ending)
  return i === -1 ? file : file.substring(0, i) + replacement
}

function devConvertMdFile(mdFile, options, res) {
  const html = convertMd(mdFile, bool({isBuild: false}), options)
  if (html) {
    res.writeHead(200, {'Content-Type': 'text/html'})
    res.end(html)
  }
  else {
    res.writeHead(500, {'Content-Type': 'application/json'})
    res.end(JSON.stringify({error: `Failed to convert md file '${mdFile}'`}))
  }
}

async function downscaleImageFile(fileUrl) {
  const originalFile = 'public' + replaceFileEnding(fileUrl, '-1x.png', '.png')
  try {
    return await downscaleImage(originalFile)
  }
  catch (err) {
    console.error(err.message)
  }
}

export function devModeFileHandler(mdConverterOptions) {
  return async (req, res, next) => {
    const fileUrl = req.url
    const urlEndsWith =  ending => fileUrl.endsWith(ending) || fileUrl.includes(`${ending}?`)
    if (fileUrl !== '/index.html' && urlEndsWith('.html')) {
      const mdFile = 'public' + replaceFileEnding(fileUrl, '.html', '.md')
      devConvertMdFile(mdFile, mdConverterOptions, res)
    }
    else if (urlEndsWith('.avif')) {
      const localFile = `public${fileUrl}`
      if (!fileExists(localFile)) {
        const localPngFile = localFile.replace('.avif', '.png')
        if (fileExists(localPngFile)) {
          const avif = sharp(localPngFile).avif()
          res.setHeader('Content-Type', 'image/avif')
          res.end(await avif.toBuffer())
        }
      }
      else {
        next()
      }
    }
    else if (urlEndsWith('-1x.png')) {
      const requestedFile = `public${fileUrl}`
      if (!fileExists(requestedFile)) {
        try {
          const resized = await downscaleImageFile(fileUrl)
          const data = await resized.toBuffer()
          res.setHeader('Content-Type', 'image/png')
          res.end(data)
        }
        catch (err) {
          res.writeHead(404, {'Content-Type': 'application/json'})
          res.end(JSON.stringify({error: err.message}))
        }
      }
    }
    else {
      next()
    }
  }
}

async function downscaleImage(originalFile) {
  const originalImage = sharp(originalFile)
  const metadata = await originalImage.metadata()
  const halfWidth = Math.round(metadata.width / 2)
  return originalImage.resize(halfWidth).sharpen().png()
}

export function bundleMdConverter(options) {
  const remarkProcessors = {}
  return async (src, dest) => {
    if (src.endsWith('.md')) {
      const mdFileDir = fsPath.dirname(src)
      remarkProcessors[mdFileDir] ??= getRemarkProcessor(mdFileDir)
      const html = convertMd(src, bool({isBuild: true}), options, remarkProcessors[mdFileDir])
      if (html) {
        const destHtmlFile = dest.substring(0, dest.lastIndexOf('.md')) + '.html'
        await fsa.writeFile(destHtmlFile, html, {encoding: 'utf-8'})
      }
      return true
    }
    return false
  }
}

function fileExists(path) {
  const stat = fs.statSync(path, {throwIfNoEntry: false})
  return stat && stat.isFile()
}

function convertMd(mdFile, isBuild, options, remarkProcessor) {
  if (fileExists(mdFile)) {
    const {getAttrs, mdProcessor = a => a, docRenderer} = options
    const path = mdFile.substring('public/'.length)
    const mdFileDir = fsPath.dirname(mdFile)
    const remarkProc = remarkProcessor ?? getRemarkProcessor(mdFileDir)
    const attrs = getAttrs(path)
    const {docType, lang, customTemplate} = attrs
    const template = customTemplate ?? getTemplate(docType)
    // const md = fs.readFileSync(mdFile, 'utf8')
    const md = processIncludesSync(mdFile)
    const {value} = remarkProc.processSync(mdProcessor(md))
    const content = String(value)
    // const content = getMarkdownIt().render(mdProcessor(md), {mdFileDir})
    const navSnippetFile = `public/${lang}/snippets/nav.html`
    const nav = fs.readFileSync(navSnippetFile, 'utf8')
    return docRenderer(template, content, extractTitle(content), nav, isBuild, attrs)
  }
}

function getTemplate(docType) {
  const specialTemplate = `./src/templates/${docType}.html`
  const defaultTemplate = `./src/templates/default.html`
  const template = fileExists(specialTemplate) ? specialTemplate : defaultTemplate
  return fs.readFileSync(template, 'utf8')
}

function extractTitle(html) {
  const match = /<h[12]>(.*?)<\/h[12]>/.exec(html)
  if (match) {
    const [, title] = match
    return title
  }
}

export function dataAwareDefListHandlers() {
  const applyData = (handler) => (state, node, parent) => {
    const result = handler(state, node, parent)
    return state.applyData(node, result)
  }
  return {
    defList: applyData(defListHastHandlers.defList),
    defListTerm: applyData(defListHastHandlers.defListTerm),
    defListDescription: applyData(defListHastHandlers.defListDescription)
  }
}