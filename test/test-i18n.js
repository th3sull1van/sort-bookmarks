// test/test-i18n.js
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const I18n = require('../scripts/i18n.js');

console.log('--- Testando arquivos de Internacionalização (i18n) ---');

const localesDir = path.join(__dirname, '..', '_locales');
const expectedLocales = [
  'en', 'zh_CN', 'hi', 'es', 'fr',
  'ar', 'bn', 'pt_BR', 'ru', 'ur',
  'id', 'de', 'ja', 'mr', 'te',
  'tr', 'ta', 'vi', 'ko', 'it'
];

assert.strictEqual(expectedLocales.length, 20, 'Devem existir 20 idiomas');

// Chaves de referência a partir do idioma 'en'
const enPath = path.join(localesDir, 'en', 'messages.json');
const enMessages = JSON.parse(fs.readFileSync(enPath, 'utf-8'));
const requiredKeys = Object.keys(enMessages);

console.log(`Chaves requeridas (${requiredKeys.length}):`, requiredKeys.join(', '));

for (const lang of expectedLocales) {
  const langPath = path.join(localesDir, lang, 'messages.json');
  assert(fs.existsSync(langPath), `Arquivo para o idioma ${lang} não foi encontrado.`);

  const content = fs.readFileSync(langPath, 'utf-8');
  let parsed;
  try {
    parsed = JSON.parse(content);
  } catch (err) {
    assert.fail(`Erro ao fazer parse do JSON para o idioma ${lang}: ${err.message}`);
  }

  for (const key of requiredKeys) {
    assert(parsed[key], `Idioma "${lang}" está faltando a chave "${key}"`);
    assert(typeof parsed[key].message === 'string', `Idioma "${lang}" chave "${key}" deve conter campo "message"`);
    assert(parsed[key].message.length > 0, `Idioma "${lang}" chave "${key}" tem mensagem vazia`);
  }

  console.log(`✅ [${lang}] validado com sucesso com ${Object.keys(parsed).length} chaves.`);
}

// Teste do helper I18n
console.log('\n--- Testando Helper scripts/i18n.js ---');
const fallbackMsg = I18n.getMessage('non_existing_key', ['10', '5'], '$1 itens e $2 pastas');
assert.strictEqual(fallbackMsg, '10 itens e 5 pastas', 'Substituição no fallback deve funcionar');

console.log('✅ I18n helper fallback validado com sucesso!');
console.log('\n🎉 Todos os testes de i18n passaram com sucesso!');
