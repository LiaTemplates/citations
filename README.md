<!--

author:  Sebastian Zug; André Dietrich
email:   LiaScript@web.de
version: 0.0.7
edit:    true
comment: Embed BibTeX and DOI based citations and bibliographies in LiaScript, in any of the 10,000+ CSL citation styles.

script: dist/index.js

attribute: [Citation.js](https://citation.js.org) by Lars G. Willighagen
           is licensed under [MIT](https://github.com/citation-js/citation-js/blob/main/LICENSE.md)

attribute: Citation styles from the [CSL project](https://citationstyles.org)
           are licensed under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)

@onload
// window.LiaCitations, window.bibliographyLoad and window.Cite are defined in
// dist/index.js. Set the defaults and load a global .bib file in the @onload
// of your own course, e.g.:
//
// window.citationStyle  = "ieee"   // default: harvard1
// window.citationLocale = "de-DE"  // default: en-US
// window.bibliographyLoad("https://raw.githubusercontent.com/LiaTemplates/citations/main/bibtex.bib")
@end

@cite: @cite.style(default,```@0```)

@cite.style
<script run-once modify="false">
window.LiaCitations.cite(send, `@'0`, `@'1`)
"LIA: wait"
</script>
@end

@bibliography: @bibliography.style(default,```@0```)

@bibliography.style
<script run-once modify="false">
window.LiaCitations.bibliography(send, `@'0`, `@'1`)
"LIA: wait"
</script>
@end

@bibliography.link: @bibliography.link.style(default,@0)

@bibliography.link.style
<script run-once modify="false">
window.LiaCitations.link(send, `@'0`, `@'1`)
"LIA: wait"
</script>
@end

@bibliography.load
<script run-once modify="false">
window.bibliographyLoad(`@'0`)
  .then(() => send.lia("LIA: stop"))
  .catch((e) => send.lia("HTML:<span class='lia-citation-error'>Could not load bibliography</span>"))
"LIA: wait"
</script>
@end

@ref: @ref.style(default,@0)

@ref.style
<script run-once modify="false">
window.LiaCitations.ref(send, `@'0`, `@'1`)
"LIA: wait"
</script>
@end

@bibliography.global: @bibliography.global.style(default)

@bibliography.global.style
<script run-once modify="false">
window.LiaCitations.global(send, `@'0`)
"LIA: wait"
</script>
@end

-->

# Embedded BibTeX Citations

    --{{0}}--
This template embeds citations and bibliographies in LiaScript courses. References are given as BibTeX inside the course, looked up by DOI, or loaded from a remote `.bib` file, and rendered in any citation style of the Citation Style Language project.

This template embeds citations and bibliographies in LiaScript courses. References can be written as BibTeX directly in the course, looked up by DOI or loaded from a `.bib` file, and rendered in any of the 10,000+ citation styles of the [Citation Style Language](https://citationstyles.org) project (APA, Harvard, IEEE, Chicago, MLA, DIN 1505-2, Nature, …).

It uses [Citation.js](https://citation.js.org/) by L. G. Willighagen. Many thanks for his great work!

@bibliography(10.5281/zenodo.1005176)

**Try it on LiaScript:**

https://liascript.github.io/course/?https://raw.githubusercontent.com/LiaTemplates/citations/main/README.md

**Source on GitHub:**

https://github.com/LiaTemplates/citations

    --{{1}}--
There are three ways to use this template. The easiest is the import statement. You can also copy the macro definitions directly into your document header, or clone and adapt the project.

      {{1}}
- Import the latest version:

  ```text
  import: https://raw.githubusercontent.com/LiaTemplates/citations/main/README.md
  ```

  or a tagged version:

  ```text
  import: https://raw.githubusercontent.com/LiaTemplates/citations/0.0.7/README.md
  ```

- Copy the macro definitions from this document's header into your own project
  (keep the `script:` line, pointing to the `dist/index.js` of this repository)

- Clone this repository on GitHub

## Citation styles

Every macro has a `.style` variant that takes the style name as first argument. The shortcut macros without `.style` use the course default, which is `harvard1` unless your course sets `window.citationStyle` (see section "Settings").

Three styles are built in and work offline:

| Style name  | Description                        | Typical use                   |
| ----------- | ---------------------------------- | ----------------------------- |
| `harvard1`  | Harvard author-date *(default)*    | Humanities, social sciences   |
| `apa`       | American Psychological Association | Psychology, education         |
| `vancouver` | Vancouver / ICMJE numeric          | Medicine, life sciences       |

**Any other style** is loaded on first use from the [official CSL style repository](https://github.com/citation-style-language/styles). Use the file name of the style without `.csl`, as listed in the [Zotero style repository](https://www.zotero.org/styles) (the last part of the style's URL). Journal styles that only point to a parent style ("dependent" styles) are resolved automatically. Some popular ones:

| Style name                                    | Description                                |
| --------------------------------------------- | ------------------------------------------ |
| `ieee`                                        | IEEE numeric (engineering, CS)             |
| `chicago-author-date`                         | Chicago Manual of Style, author-date       |
| `modern-language-association`                 | MLA (literature, languages)                |
| `din-1505-2`                                  | German DIN 1505-2                          |
| `nature`                                      | Nature (superscript numbers)               |
| `springer-lecture-notes-in-computer-science`  | Springer LNCS                              |
| `acm-sig-proceedings`                         | ACM SIG proceedings                        |
| `elsevier-harvard`                            | Elsevier Harvard                           |

You can also pass the URL of your own `.csl` file as style name.

The same DOI rendered in different styles:

`harvard1`: @bibliography.style(harvard1, 10.5281/zenodo.1005176)

`apa`: @bibliography.style(apa, 10.5281/zenodo.1005176)

`vancouver`: @bibliography.style(vancouver, 10.5281/zenodo.1005176)

`ieee`: @bibliography.style(ieee, 10.5281/zenodo.1005176)

`chicago-author-date`: @bibliography.style(chicago-author-date, 10.5281/zenodo.1005176)

`modern-language-association`: @bibliography.style(modern-language-association, 10.5281/zenodo.1005176)

`din-1505-2`: @bibliography.style(din-1505-2, 10.5281/zenodo.1005176)

`nature`: @bibliography.style(nature, 10.5281/zenodo.1005176)

An unknown style name shows an error instead of a reference:

`no-such-style`: @bibliography.style(no-such-style, 10.5281/zenodo.1005176)

## Settings

Set the default style and the language of the generated texts ("and", "edited by", "available at", …) in the `@onload` block of your course header:

```html
<!--
import: https://raw.githubusercontent.com/LiaTemplates/citations/main/README.md

@onload
window.citationStyle  = "ieee"    // default: harvard1
window.citationLocale = "de-DE"   // default: en-US
@end
-->
```

`en-US`, `de-DE`, `fr-FR`, `es-ES` and `nl-NL` are built in. Any other [CSL locale](https://github.com/citation-style-language/locales) such as `de-AT`, `it-IT` or `pt-BR` is loaded on first use.

## Macros overview

| Macro                                       | Input                                 | Output                                        |
| ------------------------------------------- | ------------------------------------- | --------------------------------------------- |
| `@cite(...)`                                | DOI or BibTeX code block              | Short inline citation                         |
| `@cite.style(style, ...)`                   | style + DOI or BibTeX                 | Short inline citation in that style           |
| `@bibliography(...)`                        | DOI or BibTeX code block              | Full bibliography entries                     |
| `@bibliography.style(style, ...)`           | style + DOI or BibTeX                 | Full entries in that style                    |
| `@[bibliography.link](url)`                 | URL of a `.bib` file                  | Full bibliography of the file                 |
| `@[bibliography.link.style(style)](url)`    | style + URL of a `.bib` file          | Full bibliography of the file in that style   |
| `@[bibliography.load](url)`                 | URL of a `.bib` file                  | Loads the global bibliography from a slide    |
| `@ref(key)`                                 | BibTeX key(s) of the global `.bib`    | Short inline citation                         |
| `@ref.style(style, key)`                    | style + BibTeX key(s)                 | Short inline citation in that style           |
| `@bibliography.global`                      | –                                     | Full bibliography of the global `.bib`        |
| `@bibliography.global.style(style)`         | style                                 | Same, in that style                           |

Citations of a single reference link to its URL or DOI; DOIs and URLs in bibliographies are links as well.

## Usage examples

### `@cite` — short inline citation

The `@cite` macro produces a compact inline reference such as *(Johnson, 2019)* or *[1]*. Each code block is numbered on its own, so numeric styles always start with *[1]*; use `@ref` for numbering across a course.

**Syntax:**

```` markdown
```bibtex @cite
@book{...}
```

```bibtex @cite.style(ieee)
@book{...}
```

@cite(10.5281/zenodo.1005176)
````

**Live examples:**

`default` (harvard1):

```bibtex @cite
@book{johnson2019book,
  title     = {The Complete Guide to Examples},
  author    = {Johnson, Emily},
  year      = {2019},
  publisher = {Academic Press},
  address   = {New York},
  url       = {https://doi.org/10.1000/conf.2021.123}
}
```

`apa`:

```bibtex @cite.style(apa)
@book{johnson2019book,
  title     = {The Complete Guide to Examples},
  author    = {Johnson, Emily},
  year      = {2019},
  publisher = {Academic Press},
  address   = {New York},
  url       = {https://doi.org/10.1000/conf.2021.123}
}
```

`ieee`:

```bibtex @cite.style(ieee)
@book{johnson2019book,
  title     = {The Complete Guide to Examples},
  author    = {Johnson, Emily},
  year      = {2019},
  publisher = {Academic Press},
  address   = {New York},
  url       = {https://doi.org/10.1000/conf.2021.123}
}
```

By DOI, in the middle of a sentence: Citation.js @cite(10.5281/zenodo.1005176) renders the references of this template.

### `@bibliography` — full bibliography entry

The `@bibliography` macro renders complete formatted references. All entries of a code block are rendered and sorted as the style requires. LaTeX accents such as `{\"o}` or `{\'e}` are converted.

**Syntax:**

```` markdown
```bibtex @bibliography
@book{...}
```

```bibtex @bibliography.style(ieee)
@book{...}
@article{...}
```
````

**Live examples:**

`default` (harvard1):

```bibtex @bibliography
@book{johnson2019book,
  title     = {The Complete Guide to Examples},
  author    = {Johnson, Emily},
  year      = {2019},
  publisher = {Academic Press},
  address   = {New York},
  url       = {https://doi.org/10.1000/conf.2021.123}
}

@book{texbook,
  author    = {Donald E. Knuth},
  year      = {1986},
  title     = {The {TeX}book},
  publisher = {Addison-Wesley Professional}
}

@article{mueller2020,
  author    = {M{\"u}ller, J{\"o}rg and Andr{\'e}, Fran{\c{c}}ois},
  title     = {Umlauts and Accents in {BibTeX}},
  journal   = {Journal of Examples},
  volume    = {12},
  number    = {3},
  pages     = {45--67},
  year      = {2020},
  doi       = {10.1000/example.2020.42}
}
```

`ieee`:

```bibtex @bibliography.style(ieee)
@book{johnson2019book,
  title     = {The Complete Guide to Examples},
  author    = {Johnson, Emily},
  year      = {2019},
  publisher = {Academic Press},
  address   = {New York},
  url       = {https://doi.org/10.1000/conf.2021.123}
}

@book{texbook,
  author    = {Donald E. Knuth},
  year      = {1986},
  title     = {The {TeX}book},
  publisher = {Addison-Wesley Professional}
}

@article{mueller2020,
  author    = {M{\"u}ller, J{\"o}rg and Andr{\'e}, Fran{\c{c}}ois},
  title     = {Umlauts and Accents in {BibTeX}},
  journal   = {Journal of Examples},
  volume    = {12},
  number    = {3},
  pages     = {45--67},
  year      = {2020},
  doi       = {10.1000/example.2020.42}
}
```

### `@bibliography.link` — load from a remote `.bib` file

The `@bibliography.link` macro fetches a `.bib` file and renders all entries. Relative URLs are resolved against the course.

**Syntax:**

```markdown
@[bibliography.link](https://example.com/refs.bib)

@[bibliography.link.style(ieee)](https://example.com/refs.bib)
```

**Live examples using the bundled `bibtex.bib`:**

`default` (harvard1):

@[bibliography.link](./bibtex.bib)

---

`ieee`:

@[bibliography.link.style(ieee)](./bibtex.bib)

### `@ref` — cite from a global bibliography

Load one shared `.bib` file for the whole course and cite its entries by BibTeX key anywhere in the course. Numeric styles are numbered in the order of the global bibliography, so `@ref` and `@bibliography.global` match.

@[bibliography.load](./bibtex.bib)

**Setup** in the `@onload` block of your course header (recommended, works on every slide):

```html
<!--
import: https://raw.githubusercontent.com/LiaTemplates/citations/main/README.md

@onload
window.bibliographyLoad("https://example.com/refs.bib")
@end
-->
```

or from a slide, with a relative URL: `@[bibliography.load](./refs.bib)`. This works only once that slide has been shown, so put it on the slide that uses `@ref`.

**Usage:**

```markdown
LiaScript @ref(dietrich2019liascript) is used in many
courses @ref(BaurSpeiser2025;SpeiserBaurSedlmair2024).

@ref.style(ieee,dietrich2019liascript)
```

Separate several keys with `;`.

**Live examples:**

LiaScript @ref(dietrich2019liascript) is used in many courses @ref(BaurSpeiser2025;SpeiserBaurSedlmair2024).

IEEE: LiaScript @ref.style(ieee,dietrich2019liascript) is used in many courses @ref.style(ieee,BaurSpeiser2025;SpeiserBaurSedlmair2024).

Unknown key: @ref(doesNotExist)

### `@bibliography.global` — the whole global bibliography

Renders all entries of the global `.bib` file, loaded as described for `@ref`.

@[bibliography.load](./bibtex.bib)

**Usage:**

```markdown
@bibliography.global

@bibliography.global.style(ieee)
```

**Live example** (`ieee`):

@bibliography.global.style(ieee)

## Implementation

The macros only call `window.LiaCitations`, defined in [`src/index.ts`](https://github.com/LiaTemplates/citations/blob/main/src/index.ts) and bundled to `dist/index.js` with `npm run build`.

```html
script: dist/index.js

@cite: @cite.style(default,```@0```)

@cite.style
<script run-once modify="false">
window.LiaCitations.cite(send, `@'0`, `@'1`)
"LIA: wait"
</script>
@end

@bibliography: @bibliography.style(default,```@0```)

@bibliography.style
<script run-once modify="false">
window.LiaCitations.bibliography(send, `@'0`, `@'1`)
"LIA: wait"
</script>
@end

...
```
