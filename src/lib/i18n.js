/**
 * i18n.js - Internationalization & text direction helper for Bookmark Sorter Extension
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.I18n = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /**
   * Retrieves a localized message from chrome.i18n with placeholder substitution support
   * @param {string} key - Message key identifier
   * @param {Array|string} [substitutions] - Values for $1, $2, etc.
   * @param {string} [fallback] - Fallback text if message key is not found
   * @returns {string}
   */
  function getMessage(key, substitutions = null, fallback = '') {
    if (typeof chrome !== 'undefined' && chrome.i18n && typeof chrome.i18n.getMessage === 'function') {
      const msg = chrome.i18n.getMessage(key, substitutions);
      if (msg) return msg;
    }
    
    // Simple manual placeholder replacement when running outside chrome.i18n context
    let result = fallback || key;
    if (substitutions && typeof result === 'string') {
      const subs = Array.isArray(substitutions) ? substitutions : [substitutions];
      subs.forEach((val, idx) => {
        result = result.replace(new RegExp(`\\$${idx + 1}`, 'g'), () => String(val));
      });
    }
    return result;
  }

  /**
   * Automatically applies translations and text direction (LTR/RTL) to DOM elements
   */
  function applyI18nToPage() {
    if (typeof document === 'undefined') return;

    // Detect and apply text direction (LTR or RTL)
    if (typeof chrome !== 'undefined' && chrome.i18n) {
      const bidiDir = chrome.i18n.getMessage('@@bidi_dir');
      if (bidiDir) {
        document.documentElement.dir = bidiDir;
      }
      const uiLang = chrome.i18n.getUILanguage ? chrome.i18n.getUILanguage() : 'en';
      document.documentElement.lang = uiLang;
      if (uiLang.startsWith('ar') || uiLang.startsWith('ur')) {
        document.documentElement.dir = 'rtl';
      }
    }

    // Translate text content, title attributes, and placeholders in a single DOM pass
    document.querySelectorAll('[data-i18n], [data-i18n-title], [data-i18n-placeholder]').forEach(el => {
      const textKey = el.getAttribute('data-i18n');
      if (textKey) {
        const translated = getMessage(textKey, null, el.textContent);
        if (translated) {
          el.textContent = translated;
        }
      }

      const titleKey = el.getAttribute('data-i18n-title');
      if (titleKey) {
        const translated = getMessage(titleKey, null, el.getAttribute('title') || '');
        if (translated) {
          el.setAttribute('title', translated);
        }
      }

      const placeholderKey = el.getAttribute('data-i18n-placeholder');
      if (placeholderKey) {
        const translated = getMessage(placeholderKey, null, el.getAttribute('placeholder') || '');
        if (translated) {
          el.setAttribute('placeholder', translated);
        }
      }
    });
  }

  return {
    getMessage,
    applyI18nToPage
  };
});
