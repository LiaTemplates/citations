const { Cite, plugins } = require('@citation-js/core')
require('@citation-js/plugin-bibtex')
require('@citation-js/plugin-doi')
require('@citation-js/plugin-csl')

const csl = plugins.config.get('@csl')

// Bundled with @citation-js/plugin-csl: styles apa, vancouver, harvard1 and
// locales en-US, de-DE, fr-FR, es-ES, nl-NL. Everything else is fetched on
// first use from the official CSL repositories (all send CORS headers).
const STYLE_REPO = 'https://raw.githubusercontent.com/citation-style-language/styles/master/'
const LOCALE_REPO = 'https://raw.githubusercontent.com/citation-style-language/locales/master/'

// Styling for the generated citations and bibliographies.
// - Numeric styles (ieee, vancouver, nature, ...) render the number in
//   .csl-left-margin and the text in .csl-right-inline, both block level by
//   default; a grid puts them side by side with all texts aligned.
// - Hanging indent for all other (author-date) styles.
;(function injectCitationStyles() {
  const style = document.createElement('style')
  style.textContent = `
    .lia-bibliography .csl-bib-body { margin: 0.5em 0; }
    .lia-bibliography .csl-entry {
      margin-bottom: 0.75em;
      line-height: 1.5;
      overflow-wrap: anywhere;
    }
    .lia-bibliography .csl-entry:has(> .csl-left-margin) {
      display: grid;
      grid-template-columns: minmax(2.5em, max-content) 1fr;
      column-gap: 0.5em;
    }
    .lia-bibliography .csl-entry:not(:has(> .csl-left-margin)) {
      padding-left: 2em;
      text-indent: -2em;
    }
    .lia-bibliography .csl-left-margin { text-align: right; }
    .lia-bibliography .csl-right-inline, .lia-bibliography .csl-block { display: inline; }
    .lia-bibliography .csl-entry:has(> .csl-left-margin) > .csl-right-inline { display: block; }
    .lia-bibliography .csl-indent { margin-left: 2em; }
    .lia-citation a, .lia-bibliography a { overflow-wrap: anywhere; }
    .lia-citation-error {
      border: 1px dashed #d32f2f;
      border-radius: 0.25em;
      padding: 0 0.3em;
      font-size: 0.9em;
    }
    .lia-citation-error::before { content: "⚠ "; color: #d32f2f; }
  `
  document.head.appendChild(style)
})()

const settings = () => ({
  style: String(window['citationStyle'] || 'harvard1'),
  lang: String(window['citationLocale'] || 'en-US'),
})

async function fetchText(url: string): Promise<string> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}: ${url}`)
  return response.text()
}

// A dependent style only points to its parent style ("independent-parent").
async function resolveDependent(xml: string): Promise<string> {
  const link = xml.match(/<link\b[^>]*rel="independent-parent"[^>]*>/)
  if (!link) return xml
  const href = link[0].match(/href="([^"]+)"/)
  if (!href) return xml
  return fetchText(STYLE_REPO + href[1].split('/').pop() + '.csl')
}

async function fetchStyle(name: string): Promise<string> {
  if (/^https?:\/\//.test(name)) return resolveDependent(await fetchText(name))

  if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`Invalid citation style "${name}"`)

  let xml: string
  try {
    xml = await fetchText(STYLE_REPO + name + '.csl')
  } catch {
    try {
      xml = await fetchText(STYLE_REPO + 'dependent/' + name + '.csl')
    } catch {
      throw new Error(`Unknown citation style "${name}" (see https://www.zotero.org/styles)`)
    }
  }
  return resolveDependent(xml)
}

const pendingStyles: Record<string, Promise<string>> = {}

// "default" (or nothing) selects window.citationStyle, see the shortcut macros
function loadStyle(name?: string): Promise<string> {
  name = (name || '').trim()
  if (!name || name === 'default') name = settings().style
  if (csl.styles.has(name)) return Promise.resolve(name)

  if (!pendingStyles[name]) {
    pendingStyles[name] = fetchStyle(name)
      .then((xml) => {
        csl.styles.add(name, xml)
        return name as string
      })
      .catch((e) => {
        delete pendingStyles[name as string]
        throw e
      })
  }
  return pendingStyles[name]
}

const pendingLocales: Record<string, Promise<string>> = {}

function loadLocale(lang?: string): Promise<string> {
  lang = (lang || '').trim() || settings().lang
  if (csl.locales.has(lang)) return Promise.resolve(lang)

  if (!pendingLocales[lang]) {
    pendingLocales[lang] = fetchText(LOCALE_REPO + 'locales-' + lang + '.xml')
      .then((xml) => {
        csl.locales.add(lang, xml)
        return lang as string
      })
      .catch(() => {
        console.warn(`citations: unknown locale "${lang}", using en-US`)
        return 'en-US'
      })
  }
  return pendingLocales[lang]
}

// ---------------------------------------------------------------------------
// Global bibliography (used by @ref and @bibliography.global)

let globalUrl: string | null = null
let globalBibliography: Promise<any> | null = null

function bibliographyLoad(url: string): Promise<any> {
  if (url === globalUrl && globalBibliography) return globalBibliography

  globalUrl = url
  globalBibliography = fetchText(url)
    .then((content) => Cite.async(content))
    .then((cite) => {
      window['bibliography'] = cite
      return cite
    })
  return globalBibliography
}

// The bibliography is normally loaded in @onload, before any slide renders.
// When it is loaded from a slide instead, give it a moment to show up.
async function getGlobalBibliography(): Promise<any> {
  for (let i = 0; !globalBibliography && i < 50; i++) {
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
  if (!globalBibliography) {
    throw new Error('No global bibliography loaded, call window.bibliographyLoad(url) in @onload')
  }
  return globalBibliography
}

// ---------------------------------------------------------------------------
// Rendering

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
}

const newTab = (html: string) => html.replace(/<a href=/g, '<a target="_blank" rel="noopener" href=')

function entryLink(entry: any): string | null {
  if (entry.URL) return entry.URL
  if (entry.DOI) return 'https://doi.org/' + entry.DOI
  return null
}

async function formatCitation(cite: any, styleName: string, ids?: string[]): Promise<string> {
  const [style, lang] = await Promise.all([loadStyle(styleName), loadLocale()])
  const all = cite.data.map((e: any) => e.id)
  const entry = ids || all

  for (const id of entry) {
    if (!all.includes(id)) throw new Error(`Unknown reference "${id}"`)
  }

  // Numeric styles: citing every entry first numbers them in the same order
  // as the bibliography, instead of starting with [1] for every citation.
  // Only there: other styles would switch to subsequent forms ("Ibid.").
  const numeric = /citation-number/.test(csl.styles.get(style))
  let html = cite.format('citation', {
    format: 'html',
    style,
    lang,
    entry,
    citationsPre: numeric ? all.map((id: string) => [id]) : [],
  })

  if (entry.length === 1) {
    const link = entryLink(cite.data.find((e: any) => e.id === entry[0]))
    if (link) html = `<a href="${escapeHtml(link)}" target="_blank" rel="noopener">${html}</a>`
  }
  return `<span class="lia-citation">${html}</span>`
}

async function formatBibliography(cite: any, styleName: string): Promise<string> {
  const [style, lang] = await Promise.all([loadStyle(styleName), loadLocale()])
  const html = cite.format('bibliography', {
    format: 'html',
    style,
    lang,
    hyperlinks: true,
  })
  return `<div class="lia-bibliography">${newTab(html)}</div>`
}

function render(send: any, job: () => Promise<string>) {
  job()
    .then((html) => send.lia('HTML:' + html))
    .catch((e) => {
      console.warn('citations:', e)
      send.lia(`HTML:<span class="lia-citation-error">${escapeHtml(e.message || String(e))}</span>`)
    })
}

const LiaCitations = {
  loadStyle,
  loadLocale,
  bibliographyLoad,

  // input: BibTeX, DOI(s) or any other input Citation.js understands
  cite: (send: any, style: string, input: string) =>
    render(send, async () => formatCitation(await Cite.async(input.trim()), style)),

  bibliography: (send: any, style: string, input: string) =>
    render(send, async () => formatBibliography(await Cite.async(input.trim()), style)),

  link: (send: any, style: string, url: string) =>
    render(send, async () => formatBibliography(await Cite.async(await fetchText(url.trim())), style)),

  // keys: one or more BibTeX keys, separated by ";" or whitespace
  ref: (send: any, style: string, keys: string) =>
    render(send, async () =>
      formatCitation(await getGlobalBibliography(), style, keys.split(/[;\s]+/).filter(Boolean))
    ),

  global: (send: any, style: string) =>
    render(send, async () => formatBibliography(await getGlobalBibliography(), style)),
}

window['LiaCitations'] = LiaCitations
window['bibliographyLoad'] = bibliographyLoad
window['Cite'] = Cite
