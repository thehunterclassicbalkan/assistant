// Slike se prvo traze u public/images/items na main grani.
// Ako slike tamo nema, uzima se original (za static.thehunter.com arhivska kopija).
(() => {
  const DIR = 'https://raw.githubusercontent.com/thehunterclassicbalkan/assistant/main/public/images/items/'
  const HOSTS = /^https:\/\/(static\.thehunter\.com|static\.wikia\.nocookie\.net|i\.postimg\.cc)\//
  const ANIMALS = /^(alpine_ibex|arctic_fox|axis_deer|banteng|bighorn_sheep|bison|black_bear|blacktail_deer|bobcat|brown_bear|canada_goose|cottontail_rabbit|coyote|dall_sheep|european_rabbit|fallow_deer|feral_goat|feral_hog|grizzly_bear|lynx_eurasian|magpie_goose|mallard|moose|mule_deer|pheasant|polar_bear|ptarmigan_rock|puma|red_deer|red_fox|red_kangaroo|reindeer|rocky_mountain_elk|roe_deer|roosevelt_elk|rusa_deer|sambar_deer|sitka_deer|snow_goose|snowshoe_hare|turkey|water_buffalo|whitetail_deer|wild_boar|wolf|wood_grouse)\.png$|_(male|female)_/i
  // adrese u folderima, redom kojim se probaju
  const local = (url) => {
    const p = url.split('?')[0].split('/').filter(Boolean)
    let name = p[p.length - 1]
    if (name === 'tenpoint.png') name = p[p.length - 2] + '_' + name
    const first = ANIMALS.test(name) ? 'zivotinje/' : url.includes('/img/items/') ? 'oruzja/' : 'misije/'
    const dirs = new Set([first, 'oruzja/', 'oprema/', 'zivotinje/', 'misije/', ''])
    return [...dirs].map((d) => DIR + d + name)
  }
  const backup = (url) =>
    url.startsWith('https://static.thehunter.com/') ? 'https://web.archive.org/web/2025id_/' + url : url
  const fix = (el) => {
    const src = el.getAttribute('src')
    if (el.tagName === 'IMG' && src && HOSTS.test(src) && src !== el.dataset.backup) {
      el.dataset.backup = backup(src)
      el.queue = [...local(src), el.dataset.backup]
      el.setAttribute('src', el.queue.shift())
    }
    const style = el.getAttribute('style')
    if (style && !style.includes(DIR)) {
      const next = style.replace(/url\((["']?)(https:\/\/[^"')]+)\1\)/g, (all, q, url) =>
        HOSTS.test(url) ? [...local(url), backup(url)].map((u) => `url("${u}")`).join(', ') : all)
      if (next !== style) el.setAttribute('style', next)
    }
  }
  document.addEventListener('error', (e) => {
    const el = e.target
    if (el.tagName === 'IMG' && el.queue?.length && el.src.startsWith(DIR)) el.setAttribute('src', el.queue.shift())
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
