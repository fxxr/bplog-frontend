import fs from 'fs'
import fsa from 'fs/promises'

export function bool(valueInObj) {
  return Boolean(Object.values(valueInObj)[0])
}

export function extend(obj, props) {
  const values = Object.entries(props)
  if (values.length === 0) {
    return obj
  }
  else {
    let res = {...obj}
    for (const [key, value] of values) {
      if (value !== null && value !== undefined) {
        res = {...res, [key]: value}
      }
    }
    return res
  }
}

export async function copyDir(srcDir, destDir, fileHandler, fileFilter = () => true) {
  await fsa.mkdir(destDir, {recursive: true})
  for (const file of await fsa.readdir(srcDir)) {
    const srcFile = `${srcDir}/${file}`
    if (srcFile === destDir) {
      continue
    }
    const destFile = `${destDir}/${file}`
    const stat = fs.statSync(srcFile)
    const isDir = stat.isDirectory()
    if (fileFilter(file, isDir)) {
      if (isDir) {
        await copyDir(srcFile, destFile, fileHandler)
      }
      else {
        const handled = await fileHandler(srcFile, destFile)
        if (!handled) {
          await fsa.copyFile(srcFile, destFile)
        }
      }
    }
  }
}