import { dirname, isAbsolute, relative, resolve, sep } from 'node:path'
import ts from 'typescript'

const promotedComponents = {
  'chrome-glyph': ['ChromeGlyph'],
  'footer-apron': ['FooterApron'],
  'footer-edge-falloff': ['FooterEdgeFalloff'],
  glyphs: ['Glyph', 'GlyphName', 'PlanetGlyph', 'SignGlyph', 'AspectGlyph'],
  'head-edge-falloff': ['HeadEdgeFalloff'],
  'moon-crescent-glyph': ['MoonCrescentGlyph'],
  pressable: ['Pressable'],
  'quiet-action': ['QuietAction'],
  'sheet-grabber': ['SheetGrabber'],
  stepper: ['Stepper'],
  switch: ['Switch', 'SwitchProps'],
  'theme-provider': ['ThemeContext', 'ThemeProvider', 'byScheme', 'ThemeValue'],
  'weather-glyph': ['WeatherGlyph', 'WeatherGlyphKey'],
} as const

type ModuleReference = {
  specifier: string
  importedNames: readonly string[]
  position: number
}

export type BoundaryViolation = {
  line: number
  message: string
}

const isInside = (path: string, root: string): boolean =>
  path === root || path.startsWith(`${root}${sep}`)

const collectModuleReferences = (source: ts.SourceFile): ModuleReference[] => {
  const references: ModuleReference[] = []
  const visit = (node: ts.Node) => {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const bindings = node.importClause?.namedBindings
      const importedNames = bindings && ts.isNamedImports(bindings)
        ? bindings.elements.map((element) => element.propertyName?.text ?? element.name.text)
        : bindings && ts.isNamespaceImport(bindings) ? ['*'] : []
      references.push({ specifier: node.moduleSpecifier.text, importedNames, position: node.getStart(source) })
    } else if (ts.isExportDeclaration(node) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      const importedNames = node.exportClause && ts.isNamedExports(node.exportClause)
        ? node.exportClause.elements.map((element) => element.propertyName?.text ?? element.name.text)
        : ['*']
      references.push({ specifier: node.moduleSpecifier.text, importedNames, position: node.getStart(source) })
    } else if (ts.isCallExpression(node)) {
      const isModuleCall = node.expression.kind === ts.SyntaxKind.ImportKeyword
        || (ts.isIdentifier(node.expression) && node.expression.text === 'require')
        || (ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === 'mock')
      const first = node.arguments[0]
      if (isModuleCall && first && ts.isStringLiteral(first)) {
        references.push({ specifier: first.text, importedNames: [], position: node.getStart(source) })
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return references
}

export const findUiBoundaryViolations = (
  filePath: string,
  sourceText: string,
  repositoryRoot: string,
): BoundaryViolation[] => {
  const mobileSource = resolve(repositoryRoot, 'apps/mobile/src')
  const commonComponents = resolve(mobileSource, 'common/components')
  const uiSource = resolve(repositoryRoot, 'packages/ui/src')
  const inMobile = isInside(filePath, mobileSource)
  const inUi = isInside(filePath, uiSource)
  if (!inMobile && !inUi) return []

  const source = ts.createSourceFile(filePath, sourceText, ts.ScriptTarget.Latest, true)
  const violations: BoundaryViolation[] = []
  for (const reference of collectModuleReferences(source)) {
    const { specifier, importedNames, position } = reference
    const resolvedTarget = specifier.startsWith('.') || isAbsolute(specifier)
      ? resolve(dirname(filePath), specifier)
      : null
    const line = source.getLineAndCharacterOfPosition(position).line + 1

    if (inMobile && specifier.startsWith('@tides/ui/src/')) {
      violations.push({ line, message: 'Import @tides/ui through its public exports' })
    }

    if (inUi && (specifier.startsWith('@tides/mobile')
      || (resolvedTarget !== null && isInside(resolvedTarget, resolve(repositoryRoot, 'apps/mobile'))))) {
      violations.push({ line, message: '@tides/ui must not import apps/mobile' })
    }

    if (!inMobile || resolvedTarget === null || !isInside(resolvedTarget, commonComponents)) continue
    const targetWithinCommon = relative(commonComponents, resolvedTarget)
    const firstSegment = targetWithinCommon.split(sep)[0]
    if (firstSegment in promotedComponents) {
      violations.push({ line, message: `Import ${firstSegment} from @tides/ui` })
      continue
    }
    const isBarrel = targetWithinCommon === '' || /^index(?:\.[cm]?[jt]sx?)?$/.test(targetWithinCommon)
    if (!isBarrel) continue
    const promotedNames: string[] = Object.values(promotedComponents).flat()
    if (importedNames.some((name) => name === '*' || promotedNames.includes(name))) {
      violations.push({ line, message: 'Import promoted components from @tides/ui' })
    }
  }
  return violations
}
