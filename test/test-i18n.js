// test/test-i18n.js
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const I18n = require('../src/lib/i18n.js');

console.log('--- Testing Internationalization (i18n) Locale Files ---');

const localesDir = path.join(__dirname, '..', '_locales');
const expectedLocales = [
  'en', 'zh_CN', 'hi', 'es', 'fr',
  'ar', 'bn', 'pt_BR', 'ru', 'ur',
  'id', 'de', 'ja', 'mr', 'te',
  'tr', 'ta', 'vi', 'ko', 'it'
];

assert.strictEqual(expectedLocales.length, 20, 'There must be exactly 20 supported locales');

// Reference keys derived from default 'en' locale
const enPath = path.join(localesDir, 'en', 'messages.json');
const enMessages = JSON.parse(fs.readFileSync(enPath, 'utf-8'));
const requiredKeys = Object.keys(enMessages);

console.log(`Required translation keys (${requiredKeys.length}):`, requiredKeys.join(', '));

for (const lang of expectedLocales) {
  const langPath = path.join(localesDir, lang, 'messages.json');
  assert(fs.existsSync(langPath), `Locale dictionary for ${lang} was not found.`);

  const content = fs.readFileSync(langPath, 'utf-8');
  let parsed;
  try {
    parsed = JSON.parse(content);
  } catch (err) {
    assert.fail(`Failed to parse JSON for locale ${lang}: ${err.message}`);
  }

  for (const key of requiredKeys) {
    assert(parsed[key], `Locale "${lang}" is missing key "${key}"`);
    assert(typeof parsed[key].message === 'string', `Locale "${lang}" key "${key}" must have a "message" string property`);
    assert(parsed[key].message.length > 0, `Locale "${lang}" key "${key}" has an empty message`);
  }

  console.log(`✅ [${lang}] validated successfully with ${Object.keys(parsed).length} keys.`);
}

// Test I18n helper function
console.log('\n--- Testing Helper src/lib/i18n.js ---');
const fallbackMsg = I18n.getMessage('non_existing_key', ['10', '5'], '$1 items and $2 folders');
assert.strictEqual(fallbackMsg, '10 items and $2 folders'.replace('$2', '5'), 'Fallback placeholder substitution must work correctly');

const dollarSafeMsg = I18n.getMessage('non_existing_key', ['Prices $& $$ $1'], 'Folder "$1"');
assert.strictEqual(dollarSafeMsg, 'Folder "Prices $& $$ $1"', 'Fallback substitution must preserve literal $ sequences');

console.log('✅ I18n helper fallback validated successfully!');
console.log('\n🎉 All internationalization (i18n) tests passed successfully!');
