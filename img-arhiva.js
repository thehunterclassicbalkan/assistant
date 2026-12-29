// Slike se prvo traze u public/images/items na main grani.
// Ako slike tamo nema, uzima se original (za static.thehunter.com arhivska kopija).
(() => {
  const DIR = 'https://raw.githubusercontent.com/thehunterclassicbalkan/assistant/main/public/images/items/'
  const HOSTS = /^https:\/\/(static\.thehunter\.com|static\.wikia\.nocookie\.net|i\.postimg\.cc)\//
  const local = (url) => {
    const p = url.split('?')[0].split('/').filter(Boolean)
    let name = p[p.length - 1]
    if (name === 'tenpoint.png') name = p[p.length - 2] + '_' + name
    return DIR + name
  }
  const backup = (url) =>
    url.startsWith('https://static.thehunter.com/') ? 'https://web.archive.org/web/2025id_/' + url : url
  const fix = (el) => {
    const src = el.getAttribute('src')
    if (el.tagName === 'IMG' && src && HOSTS.test(src) && src !== el.dataset.backup) {
      el.dataset.backup = backup(src)
      el.setAttribute('src', local(src))
    }
    const style = el.getAttribute('style')
    if (style && !style.includes(DIR)) {
      const next = style.replace(/url\((["']?)(https:\/\/[^"')]+)\1\)/g, (all, q, url) =>
        HOSTS.test(url) ? `url("${local(url)}"), url("${backup(url)}")` : all)
      if (next !== style) el.setAttribute('style', next)
    }
  }
  document.addEventListener('error', (e) => {
    const el = e.target
    if (el.tagName === 'IMG' && el.dataset.backup && el.src.startsWith(DIR)) el.setAttribute('src', el.dataset.backup)
  }, true)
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
