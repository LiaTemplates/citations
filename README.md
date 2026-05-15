<!--

author:  Sebastian Zug; André Dietrich
email:   LiaScript@web.de
version: 0.0.6
edit:    true
comment: This is a simple plugin for embedding bibtex based references in LiaScript materials.



script: dist/index.js

@onload
// bibliographyLoad is defined in dist/index.js and is available immediately.
// Call it here if you want to pre-load a global .bib file and set the default style, e.g.:
// window.citationStyle = "ieee"
// window.bibliographyLoad("https://raw.githubusercontent.com/LiaTemplates/citations/main/bibtex.bib")
@end

@ref
<script run-once modify="false">
let refRetries = 0
function cite() {
  if (!window.Cite) {
    setTimeout(cite, 100)
    return
  }

  if (!window.bibliography) {
    if (++refRetries < 50) {
      setTimeout(cite, 100)
      return
    }
    send.lia("No global bibliography defined")
    return
  }

  const bib = structuredClone(window.bibliography)
  bib.format = window.bibliography.format
  bib.data = bib.data.filter((e) => e.id == "@0")

  send.lia("HTML:" + bib.format('citation', {
    format: 'html',
    template: window.citationStyle || 'harvard1',
    lang: 'en-US'
  }))
}

cite()
"LIA: wait"
</script>
@end

@bibliography.global
<script run-once modify="false">
let globalBibRetries = 0
function cite() {
  if (!window.Cite) {
    setTimeout(cite, 100)
    return
  }

  if (!window.bibliography) {
    if (++globalBibRetries < 50) {
      setTimeout(cite, 100)
      return
    }
    send.lia("No global bibliography defined")
    return
  }

  send.lia("HTML:" + window.bibliography.format('bibliography', {
    format: 'html',
    template: window.citationStyle || 'harvard1',
    lang: 'en-US'
  }))
}

cite()
"LIA: wait"
</script>
@end

@bibliography.global.style
<script run-once modify="false">
let globalBibRetries = 0
function cite() {
  if (!window.Cite) {
    setTimeout(cite, 100)
    return
  }

  if (!window.bibliography) {
    if (++globalBibRetries < 50) {
      setTimeout(cite, 100)
      return
    }
    send.lia("No global bibliography defined")
    return
  }

  send.lia("HTML:" + window.bibliography.format('bibliography', {
    format: 'html',
    template: `@0`,
    lang: 'en-US'
  }))
}

cite()
"LIA: wait"
</script>
@end

@cite: @cite.style(harvard1,```@0```)

@cite.style
<script run-once modify="false">
function cite() {
  if (!window.Cite) {
    setTimeout(cite, 100)
    return
  }

  const example = new Cite(`@1`)

  let output = example.format('citation', {
    format: 'html',
    template: `@0`,
    lang: 'en-US'
  })

  let url = `@1`.match(/url\s*=\s*\{([^\}]+)/)
  if (url && url.length > 1) 
  {
      output = `<a href="${url[1]}" target="blank_">${output}</a>`
  }

  send.lia("HTML:"+output)
}

cite()
"LIA: wait"
</script>
@end

@bibliography: @bibliography.style(harvard1,```@0```)

@bibliography.style
<script run-once modify="false">
function cite() {
  if (!window.Cite) {
    setTimeout(cite, 100)
    return
  }

  const example = new Cite(`@1`)

  let output = example.format('bibliography', {
    format: 'html',
    template: `@0`,
    lang: 'en-US'
  })

  let url = `@1`.match(/url\s*=\s*\{([^\}]+)/)
  if (url && url.length > 1) 
  {
      output = `<a href="${url[1]}" target="blank_">${output}</a>`
  }

  send.lia("HTML:"+output)
}

cite()
"LIA: wait"
</script>
@end

@bibliography.link: @bibliography.link.style(harvard1,@0)

@bibliography.link.style
<script run-once modify="false">
function cite() {
  if (!window.Cite) {
    setTimeout(cite, 100)
    return
  }

  fetch(`@1`)
  .then((response) => {
    return response.text();
  })
  .then((content) => {
    const citation = new Cite(content)
    const output = citation.format('bibliography', {
      format: 'html',
      template: `@0`,
      lang: 'en-US'
    })
    send.html(output);
  })
}

cite()
"LIA: wait"
</script>
@end

-->

# Embedded BibTeX Citations

    --{{0}}--
This plugin supports the use of BibTeX-based references. References can be specified directly inside a LiaScript document as a fenced code block, loaded from a remote URL, or looked up by DOI — and rendered in any of the four supported citation styles.

This LiaScript plugin uses the [Citation.js](https://citation.js.org/) implementation of L. G. Willighagen. Many thanks for his great work!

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
  import: https://raw.githubusercontent.com/LiaTemplates/citations/refs/heads/main/README.md
  ```

  or a tagged version:

  ```text
  import: https://raw.githubusercontent.com/LiaTemplates/citations/refs/tags/0.0.6/README.md
  ```

- Copy the macro definitions from this document's header into your own project

- Clone this repository on GitHub

## Citation styles

Four citation styles are supported. Pass the style name as the first argument to any `.style()` macro variant.

| Style name | Description | Typical use |
|------------|-------------|-------------|
| `harvard1` | Harvard author-date *(default)* | Humanities, social sciences |
| `apa`      | American Psychological Association | Psychology, education |
| `vancouver`| Vancouver / ICMJE numeric | Medicine, life sciences |
| `ieee`     | IEEE numeric | Engineering, computer science |

The same DOI rendered in each style:

`harvard1` (default): @bibliography.style(harvard1, 10.5281/zenodo.1005176)

`apa`: @bibliography.style(apa, 10.5281/zenodo.1005176)

`vancouver`: @bibliography.style(vancouver, 10.5281/zenodo.1005176)

`ieee`: @bibliography.style(ieee, 10.5281/zenodo.1005176)

## Macros overview

| Macro | Input | Output |
|-------|-------|--------|
| `@cite(...)` | DOI or inline BibTeX block | Short inline citation |
| `@cite.style(style, ...)` | style + DOI or BibTeX | Short inline citation in chosen style |
| `@bibliography(...)` | DOI or inline BibTeX block | Full bibliography entry |
| `@bibliography.style(style, ...)` | style + DOI or BibTeX | Full entry in chosen style |
| `@bibliography.link(url)` | URL to a `.bib` file | Full bibliography from remote file |
| `@bibliography.link.style(style)(url)` | style + URL to a `.bib` file | Full bibliography from remote file in chosen style |
| `@ref(key)` | BibTeX key from the global bibliography | Short inline citation from pre-loaded `.bib` |
| `@bibliography.global` | *(no argument)* | Full bibliography of all pre-loaded entries |
| `@bibliography.global.style(style)` | style name | Full bibliography of all pre-loaded entries in chosen style |

## Usage examples

### `@cite` — short inline citation

The `@cite` macro produces a compact inline reference such as *(Johnson, 2019)* or *[1]*. When a `url` field is present in the BibTeX, the output is wrapped in a hyperlink.

**Syntax:**

```` markdown
```bibtex @cite
@book{...}
```

```bibtex @cite.style(ieee)
@book{...}
```
````

**Live examples — all four styles:**

`harvard1` (default):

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

`vancouver`:

```bibtex @cite.style(vancouver)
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

### `@bibliography` — full bibliography entry

The `@bibliography` macro renders a complete formatted reference. Multiple BibTeX entries in one block are all rendered. When a `url` field is present, the entry is wrapped in a hyperlink.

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

**Live examples — all four styles with two entries:**

`harvard1` (default):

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
  title     = {The {\TeX} Book},
  publisher = {Addison-Wesley Professional}
}
```

`apa`:

```bibtex @bibliography.style(apa)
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
  title     = {The {\TeX} Book},
  publisher = {Addison-Wesley Professional}
}
```

`vancouver`:

```bibtex @bibliography.style(vancouver)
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
  title     = {The {\TeX} Book},
  publisher = {Addison-Wesley Professional}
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
  title     = {The {\TeX} Book},
  publisher = {Addison-Wesley Professional}
}
```

### `@bibliography.link` — load from a remote `.bib` file

The `@bibliography.link` macro fetches a `.bib` file from a URL and renders all entries as a formatted bibliography.

**Syntax:**

```markdown
@[bibliography.link](https://example.com/refs.bib)

@[bibliography.link.style(ieee)](https://example.com/refs.bib)
```

**Live examples using the bundled `bibtex.bib`:**

`harvard1` (default):

@[bibliography.link](./bibtex.bib)

---

`ieee`:

@[bibliography.link.style(ieee)](./bibtex.bib)

---

`apa`:

@[bibliography.link.style(apa)](./bibtex.bib)

---

`vancouver`:

@[bibliography.link.style(vancouver)](./bibtex.bib)

### `@ref` — cite from a pre-loaded global bibliography

Use `@ref` when your course pre-loads a shared `.bib` file via `window.bibliographyLoad(url)` in the `@onload` block. You can then cite any entry by its BibTeX key anywhere in the document.

**Setup** (in your course header's `@onload`):

```javascript
@onload
window.citationStyle = "ieee"  // optional: sets the default style for @ref and @bibliography.global
window.bibliographyLoad("https://raw.githubusercontent.com/LiaTemplates/citations/main/bibtex.bib")
@end
```

**Usage:**

```markdown
@ref(dietrich2019liascript)
```

**Live example** (requires the global bibliography to be loaded):

@ref(dietrich2019liascript)

### `@bibliography.global` — render the entire pre-loaded bibliography

Use `@bibliography.global` to render all entries from the globally pre-loaded `.bib` file at once. It uses the same `window.bibliography` set by `window.bibliographyLoad(url)` and respects `window.citationStyle` for the default style.

**Usage:**

```markdown
@bibliography.global

@bibliography.global.style(ieee)
```

**Live example** (requires the global bibliography to be loaded):

@bibliography.global