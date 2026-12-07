import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { theme, flavorList, COLOR_KEYS } from "@nebruma/palette";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Check balanced parentheses and strings in an Emacs Lisp source file. */
function assertBalancedElisp(src, label) {
  let depth = 0;
  let inString = false;
  let inComment = false;
  let line = 1;

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (ch === "\n") {
      line++;
      inComment = false;
      continue;
    }
    if (inComment) continue;

    if (inString) {
      if (ch === "\\") {
        i++;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === ";") {
      inComment = true;
      continue;
    }
    if (ch === '"') {
      inString = true;
      continue;
    }
    // Character literal like ?\( or ?\) or ?\"
    if (ch === "?" && i + 1 < src.length) {
      i += src[i + 1] === "\\" ? 2 : 1;
      continue;
    }
    if (ch === "(") depth++;
    else if (ch === ")") {
      depth--;
      assert.ok(depth >= 0, `${label}: unmatched closing parenthesis on line ${line}`);
    }
  }

  assert.equal(inString, false, `${label}: unterminated string literal`);
  assert.equal(depth, 0, `${label}: unbalanced parentheses (remaining depth ${depth})`);
}

const assertNoBadTokens = (text, label) => {
  assert.doesNotMatch(text, /\b(undefined|NaN)\b/, `${label} must not contain undefined or NaN`);
  assert.doesNotMatch(text, /"null"|\snull\b/, `${label} must not contain null`);
};

test(`${theme.id}-theme.el has balanced Elisp, complete palette and all face groups`, () => {
  const path = join(root, `${theme.id}-theme.el`);
  const src = readFileSync(path, "utf8");

  assertNoBadTokens(src, `${theme.id}-theme.el`);
  assertBalancedElisp(src, `${theme.id}-theme.el`);

  // Palette completeness
  for (const f of flavorList) {
    for (const key of COLOR_KEYS) {
      assert.ok(src.includes(`(${key} . "${f.colors[key]}")`), `${f.id} palette includes ${key}`);
    }
  }

  // Required Emacs constructs and face families
  const requiredTokens = [
    "(custom-theme-set-faces",
    "(custom-theme-set-variables",
    "ansi-color-names-vector",
    "(provide 'nebruma-theme)",
    "font-lock-comment-face",
    "font-lock-keyword-face",
    "font-lock-function-name-face",
    "font-lock-function-call-face",
    "font-lock-property-use-face",
    "line-number-current-line",
    "mode-line-inactive",
    "isearch-fail",
    "diff-added",
    "magit-section-heading",
    "org-level-1",
    "dired-directory",
    "vertico-current",
    "corfu-current",
    "company-tooltip-selection",
    "flycheck-error",
    "flymake-error",
    "rainbow-delimiters-depth-1-face",
  ];

  for (const tok of requiredTokens) {
    assert.ok(src.includes(tok), `nebruma-theme.el includes ${tok}`);
  }

  // Nebruma style defaults: comments italic, keywords italic, functions NOT bold
  assert.match(src, /defcustom nebruma-italic-comments t/);
  assert.match(src, /defcustom nebruma-italic-keywords t/);
  assert.match(src, /defcustom nebruma-italic-parameters t/);
  assert.match(src, /font-lock-function-name-face[^)]*:weight normal/);
  assert.match(src, /font-lock-function-call-face[^)]*:weight normal/);
});

for (const f of flavorList) {
  const themeSym = `${theme.id}-${f.id}`;
  const filename = `${themeSym}-theme.el`;

  test(`${filename} defines and provides ${themeSym} cleanly`, () => {
    const src = readFileSync(join(root, filename), "utf8");
    assertNoBadTokens(src, filename);
    assertBalancedElisp(src, filename);
    assert.ok(src.includes(`(deftheme ${themeSym}`), `${filename} calls deftheme`);
    assert.ok(src.includes(`(nebruma-apply-theme '${themeSym} '${f.id})`), `${filename} applies flavour`);
    assert.ok(src.includes(`(provide-theme '${themeSym})`), `${filename} provides theme`);
  });
}
