import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { fillDesignDoc } from './design-doc-tables'

const DESIGN_DOC_PATH = fileURLToPath(new URL('../DESIGN.md', import.meta.url).href)

writeFileSync(DESIGN_DOC_PATH, fillDesignDoc(readFileSync(DESIGN_DOC_PATH, 'utf8')))
