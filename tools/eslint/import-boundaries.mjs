import { dirname, isAbsolute, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = fileURLToPath(new URL('../../', import.meta.url))
const aliases = [
  ['#layers/core', 'layers/core'],
  ['#layers/listings', 'layers/listings'],
  ['#infrastructure', 'infrastructure'],
  ['#server', 'server'],
  ['~~', '.'],
  ['@@', '.'],
  ['~', 'app'],
  ['@', 'app'],
]
// The product is the `listings` layer; it shares only the `core` layer (root, layouts, the UI kit).
// The UI kit knows nothing else. Server and infrastructure code never import the client; what the
// client and the server share (the page addresses) lives in `layers/listings/shared` ("contracts")
// and imports nothing but itself.
const allowed = {
  common: ['common', 'ui', 'infrastructure'],
  contracts: ['contracts'],
  infrastructure: ['infrastructure'],
  listings: ['listings', 'common', 'ui', 'contracts', 'infrastructure'],
  server: ['server', 'contracts', 'infrastructure'],
  ui: ['ui'],
}
const noClient = ['server', 'infrastructure', 'contracts']
// Exports of external modules that may be imported from '#imports'.
const moduleExports = new Set([
  'defineBreadcrumb',
  'defineQuestion',
  'defineWebPage',
  'defineWebSite',
  'useGtag',
  'useLocaleHead',
  'useLocalePath',
  'useSchemaOrg',
  'useSwitchLocalePath',
])

function area(filename) {
  const parts = relative(projectRoot, filename).replaceAll('\\', '/').split('/')
  if (parts[0] === 'server') {
    return 'server'
  }
  if (parts[0] === 'infrastructure') {
    return 'infrastructure'
  }
  if (parts[0] !== 'layers') {
    return undefined
  }
  const [, layer, folder, section] = parts
  if (layer === 'core') {
    return folder === 'app' && section === 'ui' ? 'ui' : 'common'
  }
  if (layer === 'listings' && folder === 'shared') {
    return 'contracts'
  }
  return layer === 'listings' ? layer : undefined
}

function localPath(source, filename) {
  for (const [alias, directory] of aliases) {
    if (source === alias || source.startsWith(`${alias}/`)) {
      return resolve(projectRoot, directory, source.slice(alias.length + 1))
    }
  }
  if (source.startsWith('.')) {
    return resolve(dirname(filename), source)
  }
  return isAbsolute(source) ? source : undefined
}

export default {
  create(context) {
    const from = area(context.filename)
    if (!from) {
      return {}
    }

    function inspect(node, source, specifiers = []) {
      if (typeof source?.value !== 'string') {
        context.report({ messageId: 'dynamic', node })
        return
      }
      const value = source.value
      if (
        noClient.includes(from) &&
        (value === '#app' || value.startsWith('#app/') || value === 'nuxt/app')
      ) {
        context.report({ data: { from, to: 'Nuxt client runtime' }, messageId: 'boundary', node })
        return
      }
      if (value === '#imports' || value === '#components') {
        const client = !noClient.includes(from)
        const explicit =
          client &&
          specifiers.length > 0 &&
          specifiers.every((specifier) => {
            if (specifier.type !== 'ImportSpecifier') {
              return false
            }
            const name = specifier.imported.name ?? specifier.imported.value
            return value === '#imports'
              ? from !== 'ui' && moduleExports.has(name)
              : /^Nuxt[A-Z]/.test(name) || name === 'ClientOnly'
          })
        if (!explicit) {
          context.report({ messageId: 'registry', node })
        }
        return
      }
      const to = (() => {
        const target = localPath(value, context.filename)
        return target && area(target)
      })()
      if (to && !allowed[from].includes(to)) {
        context.report({ data: { from, to }, messageId: 'boundary', node })
      }
    }

    return {
      CallExpression(node) {
        if (node.callee.type === 'Identifier' && node.callee.name === 'require') {
          inspect(node, node.arguments[0])
        }
        if (node.callee.type === 'Identifier' && node.callee.name === 'resolveComponent') {
          context.report({ messageId: 'registry', node })
        }
      },
      ExportAllDeclaration: (node) => inspect(node, node.source),
      ExportNamedDeclaration: (node) => node.source && inspect(node, node.source),
      ImportDeclaration: (node) => inspect(node, node.source, node.specifiers),
      ImportExpression: (node) => inspect(node, node.source),
      TSExternalModuleReference: (node) => inspect(node, node.expression),
      TSImportType: (node) => inspect(node, node.source ?? node.argument?.literal ?? node.argument),
    }
  },
  meta: {
    messages: {
      boundary: '{{from}} cannot import {{to}}. Move shared code to an allowed common module.',
      dynamic: 'Use a literal module path so its import boundary can be validated.',
      registry:
        'Import dependencies from their files; registries are only for Nuxt built-ins and external module exports.',
    },
    schema: [],
    type: 'problem',
  },
}
