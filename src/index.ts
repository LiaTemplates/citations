const { Cite } = require('@citation-js/core')
// Load plugins
require('@citation-js/plugin-bibtex')
require('@citation-js/plugin-doi')
require('@citation-js/plugin-csl')

// Inject CSS for citation output styling.
// - Adds vertical spacing between bibliography entries so they don't run together.
// - Fixes the Vancouver/numeric styles: .csl-left-margin (the "[1]" number) and
//   .csl-right-inline (the entry text) are block-level by default, which stacks
//   them vertically. flex layout puts them side by side on the same line.
;(function injectCitationStyles() {
  const style = document.createElement('style')
  style.textContent = `
    .csl-bib-body .csl-entry {
      margin-bottom: 0.75em;
      line-height: 1.5;
    }
    .csl-bib-body .csl-entry:has(.csl-left-margin) {
      display: flex;
      align-items: baseline;
      gap: 0.25em;
    }
    .csl-bib-body .csl-left-margin {
      flex-shrink: 0;
    }
  `
  document.head.appendChild(style)
})()

// Defined here so it is available before any @onload block runs.
window['bibliographyLoad'] = (url: string) => {
  fetch(url)
    .then((response) => response.text())
    .then((content) => {
      window['bibliography'] = new Cite(content)
    })
}

// The 'ieee' style is not bundled in @citation-js/plugin-csl (only 'apa',
// 'vancouver', 'harvard1' are). Fetch it from the official CSL styles repo
// and register it, then expose window.Cite. All macros poll for window.Cite,
// so they will automatically wait for ieee to be ready before rendering.
fetch('https://raw.githubusercontent.com/citation-style-language/styles/master/ieee.csl')
  .then((r) => r.text())
  .then((xml) => {
    Cite.plugins.config.get('@csl').templates.add('ieee', xml)
    window['Cite'] = Cite
  })
  .catch(() => {
    // If the fetch fails (e.g. offline), expose Cite anyway.
    // ieee references will silently fall back to apa.
    window['Cite'] = Cite
  })

