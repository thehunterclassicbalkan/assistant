// static.thehunter.com vise ne radi, pa se slike uzimaju iz Wayback arhive.
(() => {
  const OLD = 'https://static.thehunter.com/'
  const NEW = 'https://web.archive.org/web/2025id_/' + OLD
  const swap = (s) => s.replace(/(^|["'(])https:\/\/static\.thehunter\.com\//g, '$1' + NEW)
  const fix = (el) => {
    for (const name of ['src', 'style']) {
      const value = el.getAttribute(name)
      if (value && value.includes(OLD)) {
        const next = swap(value)
        if (next !== value) el.setAttribute(name, next)
      }
    }
  }
  new MutationObserver((changes) => {
    for (const c of changes) {
      if (c.type === 'attributes') fix(c.target)
      else for (const n of c.addedNodes) {
        if (n.nodeType !== 1) continue
        fix(n)
        n.querySelectorAll('[src],[style]').forEach(fix)
      }
    }
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['src', 'style'] })
})()
