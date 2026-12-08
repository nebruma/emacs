<p align="center"><img src="https://raw.githubusercontent.com/nebruma/.github/main/assets/logo.svg" width="96" alt="Nebruma logo" /></p>

# Nebruma for Emacs

A dark, vibrant space colour scheme for [GNU Emacs](https://www.gnu.org/software/emacs/) ≥ 27.1, with a light flavour. Covers core UI faces, classic `font-lock` and Emacs 29+ tree-sitter (`treesit`) faces, `diff`, `magit`, `org-mode`, `dired`, `vertico`, `corfu`, `company`, `orderless`, `flycheck`, `flymake`, `rainbow-delimiters` and ANSI terminal colours.

| Flavour | Appearance | Theme name |
| --- | --- | --- |
| **Nebruma Dark** | dark (default) | `nebruma-dark` |
| **Nebruma Light** | light | `nebruma-light` |

## Install

### Manual (`git clone`)

```sh
git clone https://github.com/nebruma/emacs ~/.local/share/nebruma/emacs
```

```elisp
(add-to-list 'load-path "~/.local/share/nebruma/emacs")
(add-to-list 'custom-theme-load-path "~/.local/share/nebruma/emacs")

(load-theme 'nebruma-dark :no-confirm)
;; or: (load-theme 'nebruma-light :no-confirm)
```

### Emacs 29+ (`package-vc-install`)

```elisp
(use-package nebruma-theme
  :vc (:url "https://github.com/nebruma/emacs" :rev :newest)
  :config
  (load-theme 'nebruma-dark :no-confirm))
```

### Customisation

```elisp
(setq nebruma-italic-comments t
      nebruma-italic-keywords t
      nebruma-italic-parameters t)
```

## Develop

```sh
npm install
npm run build   # regenerate nebruma-theme.el, nebruma-dark-theme.el and nebruma-light-theme.el
npm test        # validate Elisp syntax, balanced parentheses and face coverage
```

## Licence

MIT
