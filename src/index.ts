const { Cite } = require('@citation-js/core')
// Load plugins
require('@citation-js/plugin-bibtex')
require('@citation-js/plugin-doi')
require('@citation-js/plugin-csl')

window['Cite'] = Cite

// Defined here (not in @onload) so it is available as soon as dist/index.js
// loads, before any @onload block runs — including those of importing courses.
window['bibliographyLoad'] = (url: string) => {
  fetch(url)
    .then((response) => response.text())
    .then((content) => {
      window['bibliography'] = new Cite(content)
    })
}
