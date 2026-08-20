/**
 * i18n.js - Helper de Internacionalização para a Extensão de Marcadores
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
   * Obtém uma mensagem traduzida pelo chrome.i18n
   * @param {string} key - Chave da mensagem
   * @param {Array|string} [substitutions] - Substituições para $1, $2, etc.
   * @param {string} [fallback] - Texto padrão caso não encontre
   * @returns {string}
   */
  function getMessage(key, substitutions = null, fallback = '') {
    if (typeof chrome !== 'undefined' && chrome.i18n && typeof chrome.i18n.getMessage === 'function') {
      const msg = chrome.i18n.getMessage(key, substitutions);
      if (msg) return msg;
    }
    
    // Substituição manual simples caso não esteja rodando sob chrome.i18n
    let result = fallback || key;
    if (substitutions && typeof result === 'string') {
      const subs = Array.isArray(substitutions) ? substitutions : [substitutions];
      subs.forEach((val, idx) => {
        result = result.replace(new RegExp(`\\$${idx + 1}`, 'g'), val);
      });
    }
    return result;
  }

  /**
   * Aplica traduções automaticamente a todos os elementos com data-i18n no DOM
   */
  function applyI18nToPage() {
    if (typeof document === 'undefined') return;

    // Detecta e aplica direção do texto (LTR ou RTL)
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

    // Traduz texto dos elementos [data-i18n]
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (key) {
        const translated = getMessage(key, null, el.textContent);
        if (translated) {
          el.textContent = translated;
        }
      }
    });

    // Traduz atributo title [data-i18n-title]
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      const key = el.getAttribute('data-i18n-title');
      if (key) {
        const translated = getMessage(key, null, el.getAttribute('title') || '');
        if (translated) {
          el.setAttribute('title', translated);
        }
      }
    });

    // Traduz placeholder [data-i18n-placeholder]
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) {
        const translated = getMessage(key, null, el.getAttribute('placeholder') || '');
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
