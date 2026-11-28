
// Prevents XSS when interpolating dynamic strings into innerHTML.
// Escapes the OWASP-recommended set: &, <, >, ", ', /. The previous
// textContent → innerHTML technique escaped only &, <, > (the HTML text
// serialization spec), leaving " and ' unescaped — which broke out of
// quoted-attribute contexts (title=, alt=, data-*=, aria-label=).
const ESCAPE_HTML_MAP = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
  "/": "&#x2F;",
};
export function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"'/]/g, (c) => ESCAPE_HTML_MAP[c]);
}

// Defense-in-depth: rejects javascript: and data: schemes before a URL
// is interpolated into href= or src=. All current URL sources come from
// server-trusted PHP, but this guards against a future regression where
// a user-controlled URL could reach an attribute sink.
export function safeUrl(s) {
  const url = String(s ?? "").trim();
  if (/^(javascript|data|vbscript):/i.test(url)) {
    return "";
  }
  return url;
}

// Gracefully degrades when locking module is not loaded
export function checkLock(action, ...args) {
  return window.WXELocking?.shouldBlockAction(action, ...args) || false;
}

// wp_localize_script stringifies everything: true->"1", false->"0"/""
// "0" is truthy in JS, so we must compare explicitly.
export function isPostTranslatable() {
  const v = window.wxeBridge?.isTranslatable;
  return v === 1 || v === "1" || v === true;
}

/** Shorthand for translated UI strings passed from PHP. */
export const msg = () => (window.wxeBridge && window.wxeBridge.messages) || {};

export function wait(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

/** Extract numeric `post_id` from the current URL query string via URLSearchParams. */
export function getPostIdFromUrl(search = window.location.search) {
  const raw = new URLSearchParams(search).get("post_id");
  if (!raw || !/^\d+$/.test(raw)) return null;
  const parsed = parseInt(raw, 10);
  return Number.isNaN(parsed) ? null : parsed;
}

/** Conditionally load the vendored `interestfor` polyfill only when native support is missing. */
let _interestForRequested = false;
export function ensureInterestForPolyfill() {
  if (_interestForRequested) return;
  if ("interestForElement" in HTMLButtonElement.prototype) return;
  const url = window.wxeBridge?.interestforPolyfillUrl;
  if (!url) return;
  _interestForRequested = true;
  const script = document.createElement("script");
  script.src = url;
  script.async = true;
  document.head.appendChild(script);
}

const _ownedExpandedTriggers = new WeakSet();
let _hintToggleListenerAttached = false;

function normalizeText(value) {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

function getTriggerAccessibleName(trigger) {
  const labelledBy = trigger.getAttribute("aria-labelledby");
  if (labelledBy) {
    const parts = labelledBy
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent || "");
    const joined = normalizeText(parts.join(" "));
    if (joined) return joined;
  }
  const ariaLabel = normalizeText(trigger.getAttribute("aria-label"));
  if (ariaLabel) return ariaLabel;
  let text = "";
  for (const node of trigger.childNodes) {
    if (node.nodeType === Node.TEXT_NODE) {
      text += node.textContent || "";
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      if (node.getAttribute("aria-hidden") === "true") continue;
      if (node.tagName === "IMG") {
        text += " " + (node.getAttribute("alt") || "");
      } else {
        text += " " + (node.textContent || "");
      }
    }
  }
  const normalized = normalizeText(text);
  if (normalized) return normalized;
  return normalizeText(trigger.getAttribute("title"));
}

/**
 * Wire explicit ARIA relationships for `[interestfor]` + `popover="hint"`
 * pairs across all browsers without overriding author-supplied attributes.
 */
export function syncInterestTooltipAria(root = document) {
  if (!_hintToggleListenerAttached) {
    _hintToggleListenerAttached = true;
    document.addEventListener("toggle", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement) || !target.id || target.getAttribute("popover") !== "hint") return;
      const expanded = event.newState === "open" ? "true" : "false";
      document.querySelectorAll(`[interestfor="${CSS.escape(target.id)}"]`).forEach((trigger) => {
        if (_ownedExpandedTriggers.has(trigger)) {
          trigger.setAttribute("aria-expanded", expanded);
        }
      });
    }, true);
  }

  root.querySelectorAll("[interestfor]").forEach((trigger) => {
    const targetId = trigger.getAttribute("interestfor");
    if (!targetId) return;
    const hint = document.getElementById(targetId);
    if (!hint || hint.getAttribute("popover") !== "hint") return;

    const hintText = normalizeText(hint.textContent);
    const triggerName = getTriggerAccessibleName(trigger);

    // If the hint simply repeats the trigger's accessible name, add nothing
    // so screen readers don't announce the same string twice.
    if (hintText && triggerName && hintText.toLowerCase() === triggerName.toLowerCase()) {
      return;
    }

    if (!hint.hasAttribute("role")) {
      hint.setAttribute("role", "tooltip");
    }

    if (!triggerName) {
      if (!trigger.hasAttribute("aria-labelledby")) {
        trigger.setAttribute("aria-labelledby", targetId);
      }
      return;
    }

    const activatesHint =
      trigger.getAttribute("popovertarget") === targetId ||
      trigger.getAttribute("commandfor") === targetId;

    if (activatesHint) {
      if (!trigger.hasAttribute("aria-expanded")) {
        trigger.setAttribute("aria-expanded", hint.matches(":popover-open") ? "true" : "false");
        _ownedExpandedTriggers.add(trigger);
      }
    } else if (!trigger.hasAttribute("aria-describedby")) {
      trigger.setAttribute("aria-describedby", targetId);
    }
  });
}

/**
 * Light-dismiss fallback for `<dialog closedby="any">` in browsers that don't
 * yet support the `closedby` attribute (e.g., Safari). Requires both press and
 * release outside the dialog bounding box so text-selection drags never dismiss.
 */
export function initDialogLightDismissFallback(dialog) {
  if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;
  if (dialog.dataset.wxeLightDismissBound === "1") return;
  dialog.dataset.wxeLightDismissBound = "1";

  const isOutside = (e) => {
    const rect = dialog.getBoundingClientRect();
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  };

  let pressedOutside = false;
  dialog.addEventListener("pointerdown", (e) => {
    if (dialog.getAttribute("closedby") !== "any") {
      pressedOutside = false;
      return;
    }
    pressedOutside = isOutside(e);
  });
  dialog.addEventListener("pointerup", (e) => {
    if (pressedOutside && dialog.open && dialog.getAttribute("closedby") === "any" && isOutside(e)) {
      dialog.close();
    }
    pressedOutside = false;
  });
}

/** Last-resort synchronous clipboard fallback when Async Clipboard is unavailable (e.g. HTTP local dev). */
export function legacyCopy(text) {
  const previousFocus = document.activeElement;
  const field = Object.assign(document.createElement("textarea"), { value: text });
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;inset-block-start:0;opacity:0";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } finally {
    field.remove();
    previousFocus?.focus?.({ preventScroll: true });
  }
}
