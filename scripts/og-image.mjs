// Gera public/og.png (1200×630, capa do link no LinkedIn/WhatsApp) a partir de scripts/og.html, com o Chrome instalado.
// Uso: npm run og.
import { execFileSync } from 'node:child_process'
import { existsSync, rmSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chrome } from './chrome.mjs'

const out = resolve('public/og.png')
rmSync(out, { force: true })
execFileSync(chrome, [
  '--headless=new',
  '--hide-scrollbars',
  '--force-device-scale-factor=1',
  '--window-size=1200,630',
  `--screenshot=${out}`,
  pathToFileURL(resolve('scripts/og.html')).href,
])
if (!existsSync(out)) throw new Error(`Chrome não gerou ${out}`)
console.log(`${out} (${Math.round(statSync(out).size / 1024)} KB)`)
