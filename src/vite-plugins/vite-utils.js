import fs from 'fs'

let buildStamp

export function makeVirtualIds(id) {
  const virtualId = `virtual:${id}`
  const resolvedId = '\0' + virtualId
  return [virtualId, resolvedId]
}

export function getArgValue(name) {
  const argPrefix = `--${name}=`
  return process.argv.find(a => a.startsWith(argPrefix))?.substring(argPrefix.length)
}

export function getEnvValue(name) {
  return process.env[name]
}

export function fileExists(path) {
  const stat = fs.statSync(path, {throwIfNoEntry: false})
  return stat?.isFile()
}

export function getBuildStamp() {
  return buildStamp ??= new Date().toISOString().replaceAll(/[-T:]/g, '').substring(2, 12)
}

export function setStartJsBuildStamp(html) {
  const bs = '?bs=' + getBuildStamp()
  return html.replaceAll(/(start\.js)/g, '$1' + bs)
}