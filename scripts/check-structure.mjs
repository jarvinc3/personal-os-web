#!/usr/bin/env node
import { readdirSync, readFileSync, statSync } from "node:fs"
import { basename, join, relative, sep } from "node:path"

const SOURCE_ROOT = join(process.cwd(), "src")
const MODULES_ROOT = join(SOURCE_ROOT, "modules")
const FINANCE_ROOT = join(MODULES_ROOT, "finance")
const MAX_DIRECT_FILES = 25
const UI_DIRECTORY_EXCEPTION = "src/shared/components/ui"
const GALLERY_DIRECTORIES = new Set([
  "card-gallery",
  "chart-gallery",
  "ui-gallery",
])

const ROOT_DIRECTORIES = new Set([
  "screens",
  "layout",
  "components",
  "hooks",
  "lib",
  "types",
  "constants",
  "context",
  // Infraestructura propia de un módulo: providers de notificaciones y el
  // adaptador de Supabase de auth.
  "providers",
  "services",
])

const PROHIBITED_DIRECTORIES = new Set([
  "utils",
  "helpers",
  "__tests__",
  "mock",
])

const SCREEN_FILE_PATTERN = /^[a-z0-9-]+-screen\.tsx$/
const SCREEN_SPEC_PATTERN = /^[a-z0-9-]+-screen\.spec\.tsx?$/
const SCREEN_EXPORT_PATTERN =
  /export (?:default )?function [A-Za-z0-9_]*Screen\b/g
const SHEET_FILE_PATTERN = /-sheet\.tsx$/
const SHEET_TAG_PATTERN = /<(?:Sheet|Drawer)(?=[\s>])/g
const TYPES_FILE_PATTERN = /\.types\.tsx?$/
const TYPES_SPEC_PATTERN = /\.types\.spec\.tsx?$/
const TYPES_DIRECTORY_NAME = "types"

const SHEET_TAG_EXCEPTIONS = [
  "src/shared/components/ui/",
  "src/modules/galleries/ui-gallery/catalog/demos/",
  "src/modules/galleries/ui-gallery/catalog/entries/",
]

// Dos ramas del mismo sheet (espera y contenido), nunca dos a la vez.
const MULTIPLE_SHEET_ROOTS_ALLOWED = new Set([
  "src/modules/intelligence/components/review/review-focus-sheet.tsx",
])

// Pruebas que cruzan varios archivos o datos sin un compañero del mismo nombre.
const ORPHAN_SPEC_EXCEPTIONS = new Set([
  "src/config/security-headers.spec.ts",
  "src/modules/finance/shared/lib/money/money-presentation.spec.ts",
  "src/modules/finance/shared/lib/planning/budgets-rest.spec.ts",
  "src/modules/finance/shared/lib/query/finance-lookup-query.spec.ts",
  "src/modules/finance/shared/lib/query/infinite-list-query.spec.ts",
  "src/modules/finance/shared/lib/query/no-legacy-migrate.spec.ts",
  // Su carpeta ya está en el máximo de archivos directos.
  "src/modules/finance/transactions/components/current-month-jump-button.spec.ts",
  "src/modules/finance/transactions/components/instrument-movements-filter-sheet.spec.ts",
  "src/modules/finance/transactions/components/ledger-date-status-field.spec.ts",
  "src/modules/finance/transactions/components/use-timeline-scroll.spec.ts",
  "src/modules/galleries/lib/search.spec.ts",
  "src/modules/galleries/lib/sections.spec.ts",
  "src/modules/galleries/lib/variants.spec.ts",
  "src/modules/help/constants/content.spec.ts",
  "src/modules/keep-awake/lib/timer-display.spec.ts",
  "src/modules/settings/components/usage/usage-copy.spec.ts",
  "src/shared/appearance/appearance-styles.spec.ts",
  "src/shared/constants/landing.spec.ts",
])

const problems = []

function reportProblem(message) {
  problems.push(message)
}

function toRepoPath(absolutePath) {
  return relative(process.cwd(), absolutePath).split(sep).join("/")
}

function collectTree(directory) {
  const files = []
  const directories = []
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const fullPath = join(directory, entry.name)
    if (!entry.isDirectory()) {
      files.push(fullPath)
      continue
    }
    const childTree = collectTree(fullPath)
    directories.push(fullPath, ...childTree.directories)
    files.push(...childTree.files)
  }
  return { files, directories }
}

function checkScreens(files) {
  for (const file of files) {
    const repoPath = toRepoPath(file)
    const name = basename(file)
    const insideScreens = repoPath.split("/").includes("screens")
    if (SCREEN_FILE_PATTERN.test(name) && !insideScreens) {
      reportProblem(
        `${repoPath}: las screens de ruta viven en una carpeta screens/`
      )
      continue
    }
    if (!insideScreens) {
      continue
    }
    if (!SCREEN_FILE_PATTERN.test(name) && !SCREEN_SPEC_PATTERN.test(name)) {
      reportProblem(
        `${repoPath}: screens/ solo contiene *-screen.tsx y su spec`
      )
      continue
    }
    if (!SCREEN_FILE_PATTERN.test(name)) {
      continue
    }
    const source = readFileSync(file, "utf8")
    const routeExports = source.match(SCREEN_EXPORT_PATTERN)?.length ?? 0
    if (routeExports !== 1) {
      reportProblem(
        `${repoPath}: una screen exporta exactamente un componente *Screen (hoy ${routeExports})`
      )
    }
  }
}

function checkModuleRoot(directory, { isFinanceRoot, extraDirectories }) {
  const repoDirectory = toRepoPath(directory)
  const entries = readdirSync(directory, { withFileTypes: true })
  for (const entry of entries) {
    if (entry.isFile()) {
      if (entry.name !== "index.ts") {
        reportProblem(
          `${repoDirectory}/${entry.name}: la raíz del módulo solo admite index.ts`
        )
      }
      continue
    }
    if (isFinanceRoot) {
      continue
    }
    if (extraDirectories?.has(entry.name)) {
      continue
    }
    if (!ROOT_DIRECTORIES.has(entry.name)) {
      reportProblem(
        `${repoDirectory}/${entry.name}/: carpeta no permitida en la raíz de un módulo`
      )
    }
  }
}

function checkCapabilities() {
  const modules = readdirSync(MODULES_ROOT, { withFileTypes: true }).filter(
    (entry) => entry.isDirectory()
  )
  checkModuleRoot(FINANCE_ROOT, { isFinanceRoot: true })
  for (const moduleEntry of modules) {
    if (moduleEntry.name === "finance") {
      continue
    }
    const moduleDirectory = join(MODULES_ROOT, moduleEntry.name)
    checkModuleRoot(moduleDirectory, {
      isFinanceRoot: false,
      extraDirectories:
        moduleEntry.name === "galleries" ? GALLERY_DIRECTORIES : undefined,
    })
  }
  const capabilities = readdirSync(FINANCE_ROOT, {
    withFileTypes: true,
  }).filter((entry) => entry.isDirectory())
  for (const capabilityEntry of capabilities) {
    if (
      capabilityEntry.name === "shared" ||
      capabilityEntry.name === "layout"
    ) {
      continue
    }
    const capabilityDirectory = join(FINANCE_ROOT, capabilityEntry.name)
    checkModuleRoot(capabilityDirectory, { isFinanceRoot: false })
    if (
      !statSync(join(capabilityDirectory, "index.ts"), {
        throwIfNoEntry: false,
      })
    ) {
      reportProblem(
        `${toRepoPath(capabilityDirectory)}: toda capability de finance necesita index.ts`
      )
    }
  }
}

function checkProhibitedDirectories(directories) {
  for (const directory of directories) {
    const name = basename(directory)
    if (PROHIBITED_DIRECTORIES.has(name)) {
      reportProblem(
        `${toRepoPath(directory)}/: prohibida la carpeta ${name}/ en src/`
      )
    }
  }
}

function checkDirectFileCount(directories) {
  for (const directory of directories) {
    const repoPath = toRepoPath(directory)
    if (repoPath === UI_DIRECTORY_EXCEPTION) {
      continue
    }
    const directFiles = readdirSync(directory, { withFileTypes: true }).filter(
      (entry) => entry.isFile() && /\.(ts|tsx)$/.test(entry.name)
    )
    if (directFiles.length > MAX_DIRECT_FILES) {
      reportProblem(
        `${repoPath}/: ${directFiles.length} archivos directos; el máximo es ${MAX_DIRECT_FILES}`
      )
    }
  }
}

function hasSiblingSource(specPath) {
  const base = specPath.replace(/\.spec\.tsx?$/, "")
  return (
    statSync(`${base}.ts`, { throwIfNoEntry: false }) !== undefined ||
    statSync(`${base}.tsx`, { throwIfNoEntry: false }) !== undefined
  )
}

function checkOrphanSpecs(files) {
  for (const file of files) {
    if (!/\.spec\.tsx?$/.test(file)) {
      continue
    }
    const repoPath = toRepoPath(file)
    if (hasSiblingSource(file) || ORPHAN_SPEC_EXCEPTIONS.has(repoPath)) {
      continue
    }
    reportProblem(
      `${repoPath}: el spec no tiene X.ts ni X.tsx al lado (agrégalo a la lista documentada del script si es intencional)`
    )
  }
}

function isSheetException(repoPath) {
  return SHEET_TAG_EXCEPTIONS.some((prefix) => repoPath.startsWith(prefix))
}

function checkSheets(files) {
  for (const file of files) {
    if (!file.endsWith(".tsx") || file.endsWith(".spec.tsx")) {
      continue
    }
    const repoPath = toRepoPath(file)
    if (isSheetException(repoPath)) {
      continue
    }
    const tagCount =
      readFileSync(file, "utf8").match(SHEET_TAG_PATTERN)?.length ?? 0
    if (tagCount === 0) {
      continue
    }
    if (!SHEET_FILE_PATTERN.test(file)) {
      reportProblem(
        `${repoPath}: renderiza un Sheet/Drawer y debe llamarse *-sheet.tsx`
      )
      continue
    }
    if (tagCount > 1 && !MULTIPLE_SHEET_ROOTS_ALLOWED.has(repoPath)) {
      reportProblem(
        `${repoPath}: un archivo *-sheet.tsx renderiza un solo Sheet/Drawer (hoy ${tagCount})`
      )
    }
  }
}

function checkTypes(files) {
  for (const file of files) {
    const repoPath = toRepoPath(file)
    if (!repoPath.split("/").includes(TYPES_DIRECTORY_NAME)) {
      continue
    }
    const name = basename(file)
    if (TYPES_FILE_PATTERN.test(name) || TYPES_SPEC_PATTERN.test(name)) {
      continue
    }
    reportProblem(
      `${repoPath}: los archivos dentro de types/ llevan sufijo .types.ts`
    )
  }
}

const sourceTree = collectTree(SOURCE_ROOT)
const tree = {
  files: sourceTree.files,
  directories: [SOURCE_ROOT, ...sourceTree.directories],
}
checkScreens(tree.files)
checkCapabilities()
checkProhibitedDirectories(tree.directories)
checkDirectFileCount(tree.directories)
checkOrphanSpecs(tree.files)
checkSheets(tree.files)
checkTypes(tree.files)

if (problems.length > 0) {
  for (const problem of problems) {
    process.stderr.write(`check-structure: ${problem}\n`)
  }
  process.stderr.write(`check-structure: ${problems.length} problema(s)\n`)
  process.exit(1)
}

process.stdout.write("check-structure: estructura en orden\n")
