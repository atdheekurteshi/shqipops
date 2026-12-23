import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { transformSync } from 'esbuild';

const source = readFileSync(new URL('../src/contexts/LanguageContext.tsx', import.meta.url), 'utf8');
const code = transformSync(source, { loader: 'tsx', format: 'cjs' }).code;

function fixture(saved, { denyRead = false, denyWrite = false } = {}) {
  let language;
  let initialized = false;
  let previousLanguage;
  const writes = [];
  const storage = {
    getItem(key) {
      assert.equal(key, 'app_lang');
      if (denyRead) throw new Error('Read denied');
      return saved;
    },
    setItem(key, value) {
      assert.equal(key, 'app_lang');
      if (denyWrite) throw new Error('Write denied');
      writes.push(value);
    }
  };
  const document = { documentElement: { lang: 'en' } };
  const effects = [];
  const react = {
    createContext: () => ({ Provider: 'Provider' }),
    createElement: (type, props, children) => ({ type, props, children }),
    useState(initial) {
      if (!initialized) {
        language = initial();
        initialized = true;
      }
      return [language, value => { language = value; }];
    },
    useEffect(effect, [nextLanguage]) {
      if (previousLanguage === nextLanguage) return;
      previousLanguage = nextLanguage;
      effects.push(effect);
    }
  };
  const mod = { exports: {} };
  const require = name => {
    assert.equal(name, 'react');
    return react;
  };
  new Function('require', 'module', 'exports', 'localStorage', 'document', code)(
    require, mod, mod.exports, storage, document
  );
  return {
    render() {
      const context = mod.exports.LanguageProvider({ children: null }).props.value;
      effects.splice(0).forEach(effect => effect());
      return context;
    },
    document, writes
  };
}

test('unrecognized saved language values recover to English and leave the picker usable', () => {
  for (const saved of ['de', 'constructor', ' sq ', null]) {
    const h = fixture(saved);
    const initial = h.render();
    assert.equal(initial.lang, 'en');
    assert.equal(initial.t('nav.login'), 'Log In');
    assert.equal(h.document.documentElement.lang, 'en');
    initial.setLang('sq');
    const switched = h.render();
    assert.equal(switched.lang, 'sq');
    assert.notEqual(switched.t('nav.login'), 'Log In');
    assert.equal(h.document.documentElement.lang, 'sq');
    assert.deepEqual(h.writes, ['en', 'sq']);
  }
});

test('a valid Albanian preference applies the document language on entry', () => {
  const h = fixture('sq');
  const initial = h.render();
  assert.equal(initial.lang, 'sq');
  assert.equal(h.document.documentElement.lang, 'sq');
});

test('unavailable preference storage preserves in-page language changes', () => {
  const h = fixture('sq', { denyRead: true, denyWrite: true });
  const initial = h.render();
  assert.equal(initial.lang, 'en');
  assert.equal(initial.t('nav.login'), 'Log In');
  initial.setLang('sq');
  assert.equal(h.render().lang, 'sq');
  assert.equal(h.document.documentElement.lang, 'sq');
  assert.deepEqual(h.writes, []);
});
