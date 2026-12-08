// Generates GNU Emacs theme files (nebruma-theme.el, nebruma-dark-theme.el, nebruma-light-theme.el) from @nebruma/palette.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { theme, flavorList, version, mix } from "@nebruma/palette";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Build the resolved palette alist for one flavour (every colour derived from @nebruma/palette). */
function buildPaletteMap(f) {
  const c = f.colors;
  const s = f.state;
  const ui = f.ui;
  const sx = f.syntax;
  const tint = (hex, t) => mix(c.base, hex, t);

  const entries = {
    ...c,
    // Semantic UI & syntax aliases
    accent: ui.accent,
    cursorline: ui.cursorline,
    selection: ui.selection,
    search: ui.search,
    "line-nr": ui.line_nr,
    "line-nr-active": ui.line_nr_active,
    border: ui.border,
    "float-bg": ui.float,
    // Semantic state colours
    error: s.error,
    warn: s.warn,
    info: s.info,
    hint: s.hint,
    ok: s.ok,
    added: s.added,
    changed: s.changed,
    removed: s.removed,
    // Syntax role colours
    "syn-keyword": sx.keyword,
    "syn-control": sx.control,
    "syn-flow": sx.flow,
    "syn-exception": sx.exception,
    "syn-function": sx.function,
    "syn-type": sx.type,
    "syn-param": sx.param,
    "syn-string": sx.string,
    "syn-escape": sx.escape,
    "syn-number": sx.number,
    "syn-constant": sx.constant,
    "syn-property": sx.property,
    "syn-builtin": sx.builtin,
    "syn-operator": sx.operator,
    "syn-punct": sx.punct,
    "syn-comment": sx.comment,
    "syn-variable": sx.variable,
    "syn-meta": sx.meta,
    "syn-heading": sx.heading,
    "syn-link": sx.link,
    // Computed tints (no hardcoded hex values)
    "search-bg": tint(ui.search, 0.28),
    "match-bg": tint(c.nova, 0.2),
    "diff-add-bg": tint(s.added, 0.14),
    "diff-add-refine": tint(s.added, 0.28),
    "diff-del-bg": tint(s.removed, 0.14),
    "diff-del-refine": tint(s.removed, 0.28),
    "diff-chg-bg": tint(c.ion, 0.14),
    "diff-chg-refine": tint(c.ion, 0.28),
    "err-bg": tint(s.error, 0.16),
    "warn-bg": tint(s.warn, 0.16),
    "info-bg": tint(s.info, 0.16),
    "hint-bg": tint(s.hint, 0.16),
  };

  f.ansi.forEach((hex, idx) => {
    entries[`ansi-${idx}`] = hex;
  });

  return entries;
}

function formatPaletteAlist(id, map) {
  const lines = Object.entries(map).map(([k, v]) => `      (${k} . "${v}")`);
  return `    (${id}\n${lines.join("\n")})`;
}

function buildCoreThemeFile() {
  const paletteBlocks = flavorList.map((f) => formatPaletteAlist(f.id, buildPaletteMap(f))).join("\n");

  return `;;; nebruma-theme.el --- Nebruma colour scheme for Emacs -*- lexical-binding: t; -*-

;; Copyright (C) 2026 Nebruma contributors
;; Author: ${theme.author}
;; Version: ${version}
;; Package-Requires: ((emacs "27.1"))
;; Keywords: faces, themes
;; URL: https://github.com/${theme.org}/emacs
;; SPDX-License-Identifier: ${theme.license}

;;; Commentary:

;; Shared colour definitions and face specifications for the Nebruma Dark
;; and Nebruma Light Emacs themes.  Generated from @nebruma/palette v${version}.

;;; Code:

(defgroup nebruma nil
  "Options for the Nebruma colour scheme."
  :group 'faces
  :prefix "nebruma-")

(defcustom nebruma-italic-comments t
  "Render comments in italics when non-nil."
  :type 'boolean
  :group 'nebruma)

(defcustom nebruma-italic-keywords t
  "Render declaration keywords in italics when non-nil."
  :type 'boolean
  :group 'nebruma)

(defcustom nebruma-italic-parameters t
  "Render function parameters and markup attributes in italics when non-nil."
  :type 'boolean
  :group 'nebruma)

(defconst nebruma-palettes
  '(
${paletteBlocks}
    )
  "Resolved colour palettes for every Nebruma flavour.")

(defun nebruma-color (flavor key)
  "Look up KEY in Nebruma FLAVOR palette."
  (cdr (assq key (cdr (assq flavor nebruma-palettes)))))

(defun nebruma-apply-theme (theme-name flavor)
  "Apply Nebruma FLAVOR faces and variables to THEME-NAME."
  (let* ((class '((class color) (min-colors 89)))
         (p (cdr (assq flavor nebruma-palettes)))
         (c (lambda (k) (cdr (assq k p))))
         (comment-slant (if nebruma-italic-comments 'italic 'normal))
         (keyword-slant (if nebruma-italic-keywords 'italic 'normal))
         (param-slant (if nebruma-italic-parameters 'italic 'normal))
         ;; Neutrals
         (crust (funcall c 'crust))
         (mantle (funcall c 'mantle))
         (base (funcall c 'base))
         (surface0 (funcall c 'surface0))
         (surface1 (funcall c 'surface1))
         (surface2 (funcall c 'surface2))
         (overlay0 (funcall c 'overlay0))
         (overlay1 (funcall c 'overlay1))
         (comment (funcall c 'comment))
         (subtext (funcall c 'subtext))
         (text (funcall c 'text))
         (bright (funcall c 'bright))
         ;; Palette hues
         (mars (funcall c 'mars))
         (flare (funcall c 'flare))
         (nova (funcall c 'nova))
         (sun (funcall c 'sun))
         (mint (funcall c 'mint))
         (comet (funcall c 'comet))
         (sky (funcall c 'sky))
         (ion (funcall c 'ion))
         (lavender (funcall c 'lavender))
         (nebula (funcall c 'nebula))
         (plasma (funcall c 'plasma))
         (pink (funcall c 'pink))
         ;; Semantic UI & state
         (accent (funcall c 'accent))
         (cursorline (funcall c 'cursorline))
         (selection (funcall c 'selection))
         (search (funcall c 'search))
         (line-nr (funcall c 'line-nr))
         (line-nr-active (funcall c 'line-nr-active))
         (border (funcall c 'border))
         (float-bg (funcall c 'float-bg))
         (err (funcall c 'error))
         (warn (funcall c 'warn))
         (info (funcall c 'info))
         (hint (funcall c 'hint))
         (ok (funcall c 'ok))
         (added (funcall c 'added))
         (changed (funcall c 'changed))
         (removed (funcall c 'removed))
         ;; Syntax roles
         (syn-keyword (funcall c 'syn-keyword))
         (syn-control (funcall c 'syn-control))
         (syn-flow (funcall c 'syn-flow))
         (syn-exception (funcall c 'syn-exception))
         (syn-function (funcall c 'syn-function))
         (syn-type (funcall c 'syn-type))
         (syn-param (funcall c 'syn-param))
         (syn-string (funcall c 'syn-string))
         (syn-escape (funcall c 'syn-escape))
         (syn-number (funcall c 'syn-number))
         (syn-constant (funcall c 'syn-constant))
         (syn-property (funcall c 'syn-property))
         (syn-builtin (funcall c 'syn-builtin))
         (syn-operator (funcall c 'syn-operator))
         (syn-punct (funcall c 'syn-punct))
         (syn-comment (funcall c 'syn-comment))
         (syn-variable (funcall c 'syn-variable))
         (syn-meta (funcall c 'syn-meta))
         (syn-heading (funcall c 'syn-heading))
         (syn-link (funcall c 'syn-link))
         ;; Computed tints
         (search-bg (funcall c 'search-bg))
         (match-bg (funcall c 'match-bg))
         (diff-add-bg (funcall c 'diff-add-bg))
         (diff-add-refine (funcall c 'diff-add-refine))
         (diff-del-bg (funcall c 'diff-del-bg))
         (diff-del-refine (funcall c 'diff-del-refine))
         (diff-chg-bg (funcall c 'diff-chg-bg))
         (diff-chg-refine (funcall c 'diff-chg-refine))
         (err-bg (funcall c 'err-bg))
         (warn-bg (funcall c 'warn-bg))
         ;; ANSI 16
         (ansi0 (funcall c 'ansi-0))
         (ansi1 (funcall c 'ansi-1))
         (ansi2 (funcall c 'ansi-2))
         (ansi3 (funcall c 'ansi-3))
         (ansi4 (funcall c 'ansi-4))
         (ansi5 (funcall c 'ansi-5))
         (ansi6 (funcall c 'ansi-6))
         (ansi7 (funcall c 'ansi-7))
         (ansi8 (funcall c 'ansi-8))
         (ansi9 (funcall c 'ansi-9))
         (ansi10 (funcall c 'ansi-10))
         (ansi11 (funcall c 'ansi-11))
         (ansi12 (funcall c 'ansi-12))
         (ansi13 (funcall c 'ansi-13))
         (ansi14 (funcall c 'ansi-14))
         (ansi15 (funcall c 'ansi-15)))

    (custom-theme-set-faces
     theme-name

     ;; Core UI
     \`(default ((,class (:foreground ,text :background ,base))))
     \`(cursor ((,class (:background ,text :foreground ,base))))
     \`(fringe ((,class (:background ,base :foreground ,overlay0))))
     \`(region ((,class (:background ,selection :extend t))))
     \`(secondary-selection ((,class (:background ,surface1 :extend t))))
     \`(highlight ((,class (:background ,surface1))))
     \`(hl-line ((,class (:background ,cursorline :extend t))))
     \`(shadow ((,class (:foreground ,overlay1))))
     \`(minibuffer-prompt ((,class (:foreground ,accent :weight bold))))
     \`(vertical-border ((,class (:foreground ,surface1))))
     \`(window-divider ((,class (:foreground ,surface1))))
     \`(window-divider-first-pixel ((,class (:foreground ,surface1))))
     \`(window-divider-last-pixel ((,class (:foreground ,surface1))))
     \`(link ((,class (:foreground ,syn-link :underline t))))
     \`(link-visited ((,class (:foreground ,lavender :underline t))))
     \`(button ((,class (:foreground ,syn-link :underline t))))
     \`(header-line ((,class (:background ,mantle :foreground ,subtext))))
     \`(tooltip ((,class (:background ,float-bg :foreground ,text))))
     \`(menu ((,class (:background ,mantle :foreground ,subtext :inverse-video nil))))
     \`(tty-menu-enabled-face ((,class (:background ,float-bg :foreground ,text))))
     \`(tty-menu-disabled-face ((,class (:background ,float-bg :foreground ,overlay1))))
     \`(tty-menu-selected-face ((,class (:background ,selection :foreground ,bright))))
     \`(trailing-whitespace ((,class (:background ,err-bg))))
     \`(escape-glyph ((,class (:foreground ,syn-escape))))
     \`(homoglyph ((,class (:foreground ,warn))))
     \`(nobreak-space ((,class (:foreground ,surface2 :underline t))))
     \`(error ((,class (:foreground ,err :weight bold))))
     \`(warning ((,class (:foreground ,warn :weight bold))))
     \`(success ((,class (:foreground ,ok :weight bold))))
     \`(match ((,class (:foreground ,text :background ,search-bg :weight bold))))
     \`(lazy-highlight ((,class (:foreground ,text :background ,search-bg))))
     \`(show-paren-match ((,class (:foreground ,nova :background ,match-bg :weight bold))))
     \`(show-paren-mismatch ((,class (:foreground ,crust :background ,err :weight bold))))
     \`(completions-common-part ((,class (:foreground ,nova :weight bold))))
     \`(completions-first-difference ((,class (:foreground ,accent :weight bold))))

     ;; Line numbers
     \`(line-number ((,class (:foreground ,line-nr :background ,base))))
     \`(line-number-current-line ((,class (:foreground ,line-nr-active :background ,cursorline :weight bold))))

     ;; Mode line & tabs
     \`(mode-line ((,class (:foreground ,subtext :background ,mantle :box (:line-width 1 :color ,surface1)))))
     \`(mode-line-inactive ((,class (:foreground ,overlay1 :background ,crust :box (:line-width 1 :color ,surface0)))))
     \`(mode-line-buffer-id ((,class (:foreground ,text :weight bold))))
     \`(mode-line-emphasis ((,class (:foreground ,accent :weight bold))))
     \`(mode-line-highlight ((,class (:background ,surface1))))
     \`(tab-bar ((,class (:background ,crust :foreground ,comment))))
     \`(tab-bar-tab ((,class (:background ,base :foreground ,text :weight bold))))
     \`(tab-bar-tab-inactive ((,class (:background ,mantle :foreground ,comment))))
     \`(tab-line ((,class (:background ,crust :foreground ,comment))))
     \`(tab-line-tab ((,class (:background ,mantle :foreground ,subtext))))
     \`(tab-line-tab-current ((,class (:background ,base :foreground ,text :weight bold))))
     \`(tab-line-tab-inactive ((,class (:background ,mantle :foreground ,comment))))

     ;; Search
     \`(isearch ((,class (:foreground ,crust :background ,search :weight bold))))
     \`(isearch-fail ((,class (:foreground ,crust :background ,err :weight bold))))
     \`(query-replace ((,class (:foreground ,crust :background ,mars :weight bold))))

     ;; Font-lock & Emacs 29+ tree-sitter faces
     \`(font-lock-comment-face ((,class (:foreground ,syn-comment :slant ,comment-slant))))
     \`(font-lock-comment-delimiter-face ((,class (:foreground ,syn-comment :slant ,comment-slant))))
     \`(font-lock-doc-face ((,class (:foreground ,syn-comment :slant ,comment-slant))))
     \`(font-lock-doc-markup-face ((,class (:foreground ,syn-meta :slant ,comment-slant))))
     \`(font-lock-keyword-face ((,class (:foreground ,syn-keyword :slant ,keyword-slant))))
     \`(font-lock-builtin-face ((,class (:foreground ,syn-builtin))))
     \`(font-lock-constant-face ((,class (:foreground ,syn-constant))))
     \`(font-lock-function-name-face ((,class (:foreground ,syn-function :weight normal))))
     \`(font-lock-function-call-face ((,class (:foreground ,syn-function :weight normal))))
     \`(font-lock-variable-name-face ((,class (:foreground ,syn-variable))))
     \`(font-lock-variable-use-face ((,class (:foreground ,syn-variable))))
     \`(font-lock-type-face ((,class (:foreground ,syn-type))))
     \`(font-lock-string-face ((,class (:foreground ,syn-string))))
     \`(font-lock-escape-face ((,class (:foreground ,syn-escape))))
     \`(font-lock-regexp-face ((,class (:foreground ,syn-escape))))
     \`(font-lock-regexp-grouping-backslash ((,class (:foreground ,syn-escape))))
     \`(font-lock-regexp-grouping-construct ((,class (:foreground ,syn-escape))))
     \`(font-lock-number-face ((,class (:foreground ,syn-number))))
     \`(font-lock-operator-face ((,class (:foreground ,syn-operator))))
     \`(font-lock-property-name-face ((,class (:foreground ,syn-property))))
     \`(font-lock-property-use-face ((,class (:foreground ,syn-property))))
     \`(font-lock-punctuation-face ((,class (:foreground ,syn-punct))))
     \`(font-lock-bracket-face ((,class (:foreground ,syn-punct))))
     \`(font-lock-delimiter-face ((,class (:foreground ,syn-punct))))
     \`(font-lock-misc-punctuation-face ((,class (:foreground ,syn-escape))))
     \`(font-lock-preprocessor-face ((,class (:foreground ,syn-meta))))
     \`(font-lock-negation-char-face ((,class (:foreground ,syn-exception))))
     \`(font-lock-warning-face ((,class (:foreground ,warn :weight bold))))
     \`(treesit-explorer-field-name ((,class (:foreground ,syn-property))))
     \`(treesit-explorer-anonymous-node ((,class (:foreground ,syn-comment :slant ,comment-slant))))

     ;; Diff
     \`(diff-added ((,class (:foreground ,added :background ,diff-add-bg :extend t))))
     \`(diff-removed ((,class (:foreground ,removed :background ,diff-del-bg :extend t))))
     \`(diff-changed ((,class (:foreground ,changed :background ,diff-chg-bg :extend t))))
     \`(diff-refine-added ((,class (:foreground ,added :background ,diff-add-refine :weight bold))))
     \`(diff-refine-removed ((,class (:foreground ,removed :background ,diff-del-refine :weight bold))))
     \`(diff-refine-changed ((,class (:foreground ,changed :background ,diff-chg-refine :weight bold))))
     \`(diff-header ((,class (:foreground ,lavender :background ,surface0 :extend t))))
     \`(diff-file-header ((,class (:foreground ,lavender :background ,surface0 :weight bold :extend t))))
     \`(diff-hunk-header ((,class (:foreground ,comment :background ,mantle :slant ,comment-slant :extend t))))
     \`(diff-indicator-added ((,class (:foreground ,added :background ,diff-add-bg :weight bold))))
     \`(diff-indicator-removed ((,class (:foreground ,removed :background ,diff-del-bg :weight bold))))
     \`(diff-indicator-changed ((,class (:foreground ,changed :background ,diff-chg-bg :weight bold))))
     \`(diff-context ((,class (:foreground ,subtext))))
     \`(diff-nonexistent ((,class (:foreground ,overlay1))))

     ;; Magit
     \`(magit-section-heading ((,class (:foreground ,nova :weight bold))))
     \`(magit-section-highlight ((,class (:background ,cursorline :extend t))))
     \`(magit-branch-local ((,class (:foreground ,sky))))
     \`(magit-branch-remote ((,class (:foreground ,mint))))
     \`(magit-branch-current ((,class (:foreground ,sky :weight bold :box (:line-width 1 :color ,sky)))))
     \`(magit-tag ((,class (:foreground ,nova))))
     \`(magit-hash ((,class (:foreground ,comment))))
     \`(magit-dimmed ((,class (:foreground ,overlay1))))
     \`(magit-filename ((,class (:foreground ,text))))
     \`(magit-diff-added ((,class (:foreground ,added :background ,diff-add-bg :extend t))))
     \`(magit-diff-added-highlight ((,class (:foreground ,added :background ,diff-add-refine :extend t))))
     \`(magit-diff-removed ((,class (:foreground ,removed :background ,diff-del-bg :extend t))))
     \`(magit-diff-removed-highlight ((,class (:foreground ,removed :background ,diff-del-refine :extend t))))
     \`(magit-diff-context ((,class (:foreground ,subtext :background ,base :extend t))))
     \`(magit-diff-context-highlight ((,class (:foreground ,text :background ,cursorline :extend t))))
     \`(magit-diff-hunk-heading ((,class (:foreground ,comment :background ,surface0 :extend t))))
     \`(magit-diff-hunk-heading-highlight ((,class (:foreground ,text :background ,surface1 :weight bold :extend t))))
     \`(magit-diff-file-heading ((,class (:foreground ,lavender :weight bold :extend t))))
     \`(magit-diff-file-heading-highlight ((,class (:foreground ,lavender :background ,surface0 :weight bold :extend t))))
     \`(magit-diff-lines-heading ((,class (:foreground ,crust :background ,accent :extend t))))
     \`(magit-diffstat-added ((,class (:foreground ,added))))
     \`(magit-diffstat-removed ((,class (:foreground ,removed))))
     \`(magit-log-author ((,class (:foreground ,pink))))
     \`(magit-log-date ((,class (:foreground ,comment))))
     \`(magit-log-graph ((,class (:foreground ,overlay1))))
     \`(magit-blame-heading ((,class (:foreground ,subtext :background ,surface0))))
     \`(magit-bisect-good ((,class (:foreground ,ok))))
     \`(magit-bisect-bad ((,class (:foreground ,err))))
     \`(magit-bisect-skip ((,class (:foreground ,warn))))

     ;; Org-mode
     \`(org-level-1 ((,class (:foreground ,nova :weight bold))))
     \`(org-level-2 ((,class (:foreground ,lavender :weight bold))))
     \`(org-level-3 ((,class (:foreground ,comet :weight bold))))
     \`(org-level-4 ((,class (:foreground ,sky :weight bold))))
     \`(org-level-5 ((,class (:foreground ,pink :weight bold))))
     \`(org-level-6 ((,class (:foreground ,subtext :weight bold))))
     \`(org-level-7 ((,class (:foreground ,mint :weight bold))))
     \`(org-level-8 ((,class (:foreground ,flare :weight bold))))
     \`(org-document-title ((,class (:foreground ,syn-heading :weight bold))))
     \`(org-document-info ((,class (:foreground ,subtext))))
     \`(org-document-info-keyword ((,class (:foreground ,comment))))
     \`(org-todo ((,class (:foreground ,mars :weight bold))))
     \`(org-done ((,class (:foreground ,ok :weight bold))))
     \`(org-headline-done ((,class (:foreground ,overlay1))))
     \`(org-block ((,class (:foreground ,text :background ,mantle :extend t))))
     \`(org-block-begin-line ((,class (:foreground ,comment :background ,surface0 :slant ,comment-slant :extend t))))
     \`(org-block-end-line ((,class (:foreground ,comment :background ,surface0 :slant ,comment-slant :extend t))))
     \`(org-code ((,class (:foreground ,flare))))
     \`(org-verbatim ((,class (:foreground ,sky))))
     \`(org-quote ((,class (:foreground ,comment :slant italic :extend t))))
     \`(org-link ((,class (:foreground ,syn-link :underline t))))
     \`(org-date ((,class (:foreground ,comet :underline t))))
     \`(org-tag ((,class (:foreground ,syn-param :slant ,param-slant))))
     \`(org-table ((,class (:foreground ,ion))))
     \`(org-meta-line ((,class (:foreground ,comment))))
     \`(org-special-keyword ((,class (:foreground ,syn-flow))))
     \`(org-checkbox ((,class (:foreground ,accent :weight bold))))
     \`(org-ellipsis ((,class (:foreground ,overlay1 :underline nil))))
     \`(org-priority ((,class (:foreground ,nova :weight bold))))
     \`(org-scheduled ((,class (:foreground ,mint))))
     \`(org-scheduled-today ((,class (:foreground ,nova))))
     \`(org-scheduled-previously ((,class (:foreground ,flare))))
     \`(org-warning ((,class (:foreground ,warn :weight bold))))
     \`(org-agenda-structure ((,class (:foreground ,accent :weight bold))))
     \`(org-agenda-date ((,class (:foreground ,sky))))
     \`(org-agenda-date-today ((,class (:foreground ,nova :weight bold :underline t))))
     \`(org-agenda-date-weekend ((,class (:foreground ,lavender))))
     \`(org-agenda-done ((,class (:foreground ,overlay1))))

     ;; Dired
     \`(dired-directory ((,class (:foreground ,lavender :weight bold))))
     \`(dired-symlink ((,class (:foreground ,comet))))
     \`(dired-flagged ((,class (:foreground ,err :weight bold))))
     \`(dired-marked ((,class (:foreground ,nova :weight bold))))
     \`(dired-header ((,class (:foreground ,accent :weight bold))))
     \`(dired-ignored ((,class (:foreground ,overlay1))))
     \`(dired-perm-write ((,class (:foreground ,mint))))
     \`(dired-warning ((,class (:foreground ,warn :weight bold))))
     \`(dired-broken-symlink ((,class (:foreground ,crust :background ,err))))

     ;; Vertico, Corfu, Company, Orderless
     \`(vertico-current ((,class (:background ,selection :foreground ,bright :weight bold :extend t))))
     \`(vertico-group-title ((,class (:foreground ,accent :weight bold))))
     \`(vertico-group-separator ((,class (:foreground ,border :strike-through t))))
     \`(vertico-multiline ((,class (:foreground ,comment))))

     \`(corfu-default ((,class (:background ,surface0 :foreground ,subtext))))
     \`(corfu-current ((,class (:background ,selection :foreground ,text :weight bold))))
     \`(corfu-bar ((,class (:background ,overlay0))))
     \`(corfu-border ((,class (:background ,border))))
     \`(corfu-annotations ((,class (:foreground ,comment :slant ,comment-slant))))
     \`(corfu-deprecated ((,class (:foreground ,overlay1 :strike-through t))))

     \`(company-tooltip ((,class (:background ,surface0 :foreground ,subtext))))
     \`(company-tooltip-selection ((,class (:background ,selection :foreground ,text :weight bold))))
     \`(company-tooltip-common ((,class (:foreground ,nova :weight bold))))
     \`(company-tooltip-common-selection ((,class (:foreground ,nova :weight bold))))
     \`(company-tooltip-annotation ((,class (:foreground ,comment))))
     \`(company-tooltip-annotation-selection ((,class (:foreground ,subtext))))
     \`(company-tooltip-scrollbar-thumb ((,class (:background ,overlay0))))
     \`(company-tooltip-scrollbar-track ((,class (:background ,surface1))))
     \`(company-preview ((,class (:foreground ,comment :background ,cursorline))))
     \`(company-preview-common ((,class (:foreground ,nova :background ,cursorline))))

     \`(orderless-match-face-0 ((,class (:foreground ,nova :weight bold))))
     \`(orderless-match-face-1 ((,class (:foreground ,comet :weight bold))))
     \`(orderless-match-face-2 ((,class (:foreground ,pink :weight bold))))
     \`(orderless-match-face-3 ((,class (:foreground ,mint :weight bold))))

     ;; Flycheck & Flymake
     \`(flycheck-error ((,class (:underline (:style wave :color ,err)))))
     \`(flycheck-warning ((,class (:underline (:style wave :color ,warn)))))
     \`(flycheck-info ((,class (:underline (:style wave :color ,info)))))
     \`(flycheck-fringe-error ((,class (:foreground ,err))))
     \`(flycheck-fringe-warning ((,class (:foreground ,warn))))
     \`(flycheck-fringe-info ((,class (:foreground ,info))))

     \`(flymake-error ((,class (:underline (:style wave :color ,err)))))
     \`(flymake-warning ((,class (:underline (:style wave :color ,warn)))))
     \`(flymake-note ((,class (:underline (:style wave :color ,hint)))))

     ;; Rainbow delimiters
     \`(rainbow-delimiters-depth-1-face ((,class (:foreground ,nova))))
     \`(rainbow-delimiters-depth-2-face ((,class (:foreground ,lavender))))
     \`(rainbow-delimiters-depth-3-face ((,class (:foreground ,comet))))
     \`(rainbow-delimiters-depth-4-face ((,class (:foreground ,pink))))
     \`(rainbow-delimiters-depth-5-face ((,class (:foreground ,sky))))
     \`(rainbow-delimiters-depth-6-face ((,class (:foreground ,mint))))
     \`(rainbow-delimiters-depth-7-face ((,class (:foreground ,flare))))
     \`(rainbow-delimiters-depth-8-face ((,class (:foreground ,nebula))))
     \`(rainbow-delimiters-depth-9-face ((,class (:foreground ,sun))))
     \`(rainbow-delimiters-unmatched-face ((,class (:foreground ,crust :background ,err :weight bold))))
     \`(rainbow-delimiters-mismatched-face ((,class (:foreground ,crust :background ,warn :weight bold))))

     ;; ANSI colours
     \`(ansi-color-black ((,class (:foreground ,ansi0 :background ,ansi0))))
     \`(ansi-color-red ((,class (:foreground ,ansi1 :background ,ansi1))))
     \`(ansi-color-green ((,class (:foreground ,ansi2 :background ,ansi2))))
     \`(ansi-color-yellow ((,class (:foreground ,ansi3 :background ,ansi3))))
     \`(ansi-color-blue ((,class (:foreground ,ansi4 :background ,ansi4))))
     \`(ansi-color-magenta ((,class (:foreground ,ansi5 :background ,ansi5))))
     \`(ansi-color-cyan ((,class (:foreground ,ansi6 :background ,ansi6))))
     \`(ansi-color-white ((,class (:foreground ,ansi7 :background ,ansi7))))
     \`(ansi-color-bright-black ((,class (:foreground ,ansi8 :background ,ansi8))))
     \`(ansi-color-bright-red ((,class (:foreground ,ansi9 :background ,ansi9))))
     \`(ansi-color-bright-green ((,class (:foreground ,ansi10 :background ,ansi10))))
     \`(ansi-color-bright-yellow ((,class (:foreground ,ansi11 :background ,ansi11))))
     \`(ansi-color-bright-blue ((,class (:foreground ,ansi12 :background ,ansi12))))
     \`(ansi-color-bright-magenta ((,class (:foreground ,ansi13 :background ,ansi13))))
     \`(ansi-color-bright-cyan ((,class (:foreground ,ansi14 :background ,ansi14))))
     \`(ansi-color-bright-white ((,class (:foreground ,ansi15 :background ,ansi15)))))

    (custom-theme-set-variables
     theme-name
     \`(ansi-color-names-vector [,ansi0 ,ansi1 ,ansi2 ,ansi3 ,ansi4 ,ansi5 ,ansi6 ,ansi7]))))

;;;###autoload
(when load-file-name
  (add-to-list 'custom-theme-load-path
               (file-name-as-directory (file-name-directory load-file-name))))

(provide 'nebruma-theme)

;;; nebruma-theme.el ends here
`;
}

function buildFlavorThemeFile(f) {
  const themeSym = `${theme.id}-${f.id}`;
  const desc = f.dark
    ? `${theme.name} ${f.name} — a dark, vibrant space colour scheme.`
    : `${theme.name} ${f.name} — the light flavour of the ${theme.name} colour scheme.`;

  return `;;; ${themeSym}-theme.el --- ${desc} -*- lexical-binding: t; -*-

;; Copyright (C) 2026 Nebruma contributors
;; Author: ${theme.author}
;; Version: ${version}
;; URL: https://github.com/${theme.org}/emacs
;; SPDX-License-Identifier: ${theme.license}

;;; Commentary:

;; ${desc}
;; Generated from @nebruma/palette v${version}.

;;; Code:

(require 'nebruma-theme)

(deftheme ${themeSym}
  "${desc}")

(nebruma-apply-theme '${themeSym} '${f.id})

(provide-theme '${themeSym})

;;; ${themeSym}-theme.el ends here
`;
}

writeFileSync(join(root, `${theme.id}-theme.el`), buildCoreThemeFile());
for (const f of flavorList) {
  const filename = `${theme.id}-${f.id}-theme.el`;
  writeFileSync(join(root, filename), buildFlavorThemeFile(f));
}
console.log(
  `emacs: wrote ${theme.id}-theme.el, ${flavorList.map((f) => `${theme.id}-${f.id}-theme.el`).join(", ")} (palette v${version})`,
);
