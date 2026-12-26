import { readFileSync, writeFileSync } from 'node:fs'

const dir = new URL('.', import.meta.url)
const read = (name) => readFileSync(new URL(name, dir), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
const baseline = read('baseline.compact.json').trim()

const prefix = read('pieces/prefix.js').replace(/\s+$/, '') + '\n'
const data = read('pieces/data.js').replace('__BASELINE_JSON__', baseline).replace(/\s+$/, '') + '\n'
const family = read('pieces/family.js').replace(/\s+$/, '') + '\n'
const middle = read('pieces/middle.js').replace(/\s+$/, '') + '\n'
const swarm = read('pieces/swarm.js').replace(/\s+$/, '') + '\n'
const components = read('pieces/components.js').replace(/\s+$/, '') + '\n'
const cssBase = read('pieces/css.js').replace(/\s+$/, '')
const cssExtra = read('pieces/css-extra.css').replace(/\s+$/, '')
if (!cssBase.endsWith('`')) throw new Error('css.js should end with a backtick')
const css = cssBase.slice(0, -1) + '\n' + cssExtra + '\n`'
let tail = read('pieces/tail.js').replace(/\s+$/, '') + '\n'

const debugHook = `
    if (typeof window !== 'undefined' && window.__DSMC_DEBUG__) {
      window.__DSMC_DEBUG_API__ = {
        decodeBaseline,
        normalizePayload,
        buildBenchView,
        buildEntryMetrics,
        createMetric,
        buildModelGuide,
        resolveProfile,
        MODEL_PROFILES,
        ADVISOR_SCENARIOS,
        recommendModels,
        familyKeyOf,
        formatContext,
        modalityRows,
        siblingModels,
        normModelKey,
        flattenGroups,
        entryLookupKeys,
        buildCompareRows,
        buildEstimate,
        resolveBrandKey,
        classifyEntry,
        companyOf,
        buildCompanyFolders,
        buildPlatformFolders,
        buildBrandFolders,
        buildFolderSections,
        buildSections,
        ScoreBadge,
        ModelRow,
        ModelDetail,
        ModelAdvisor,
        ModelCompare,
        Icon,
        BrandMark,
        AtlasModelSelect,
        SWARM_BRIDGE,
        SwarmPanel,
        SwarmModelPicker,
        resetSwarmPanelCache,
        getSwarmPanelCache,
        runSwarmNavTransition,
        buildDutyTablePayload,
        canonicalDutyTable,
        parseRuntimeInputs,
        cleanCustomRoleId,
      }
    }

`
if (!tail.includes('    return {\n      inject: [\'slots\'],')) {
  throw new Error('tail.js anchor not found')
}
tail = tail.replace('    return {\n      inject: [\'slots\'],', debugHook + '    return {\n      inject: [\'slots\'],')

const out = [prefix, data, family, middle, swarm, components, css, '', tail].join('\n')
const target = new URL('../client.js', dir)
writeFileSync(target, out)
console.log('assembled client.js bytes', Buffer.byteLength(out), 'lines', out.split('\n').length)