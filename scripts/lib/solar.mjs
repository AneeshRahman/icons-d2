// Compatibility shim: the loader now handles several icon sets (./icon-sets.mjs). `loadSolar()` returns the Solar set
// with the same fields as before (icons, styles, source, banner, root, set, info, setVersion).
import { loadSet, root } from './icon-sets.mjs'

export * from './icon-sets.mjs'

/** @deprecated Use loadSet('solar') or loadSets(). */
export const loadSolar = () => ({ ...loadSet('solar'), root })
