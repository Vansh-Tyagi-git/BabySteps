import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Router } from 'express'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const versionFile = path.resolve(__dirname, '../../app-version.json')

function readVersionInfo() {
  let fileData = {}
  try {
    if (fs.existsSync(versionFile)) {
      fileData = JSON.parse(fs.readFileSync(versionFile, 'utf8'))
    }
  } catch {
    fileData = {}
  }

  return {
    latestVersion: process.env.APP_LATEST_VERSION || fileData.latestVersion || '1.0.0',
    latestBuild: Number(process.env.APP_LATEST_BUILD ?? fileData.latestBuild ?? 1),
    minSupportedBuild: Number(
      process.env.APP_MIN_BUILD ?? fileData.minSupportedBuild ?? 1,
    ),
    apkUrl: process.env.APP_APK_URL || fileData.apkUrl || '',
    releaseNotes:
      process.env.APP_RELEASE_NOTES ||
      fileData.releaseNotes ||
      'Bug fixes and improvements.',
    forceUpdate:
      process.env.APP_FORCE_UPDATE !== undefined
        ? process.env.APP_FORCE_UPDATE === 'true'
        : Boolean(fileData.forceUpdate),
  }
}

export function createAppVersionRouter() {
  const router = Router()

  router.get('/version', (_req, res) => {
    res.json(readVersionInfo())
  })

  return router
}
