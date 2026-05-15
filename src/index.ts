const { Cite } = require('@citation-js/core')
// Load plugins
require('@citation-js/plugin-bibtex')
require('@citation-js/plugin-doi')
require('@citation-js/plugin-csl')

window['Cite'] = Cite
