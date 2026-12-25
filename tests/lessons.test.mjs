import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSync } from 'esbuild';

const { outputFiles } = buildSync({
  stdin: { contents: "export { CURRICULUM } from './src/constants'; export { LESSONS } from './src/data/lessons';", resolveDir: process.cwd() },
  bundle: true, format: 'esm', write: false,
});
const { CURRICULUM, LESSONS } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString('base64')}`);

const codeBlocks = text => [...text.matchAll(/^```\w*\n([\s\S]*?)^```$/gm)].map(match => match[1]);

test('every curriculum lesson exists once, in order, with the same titles', () => {
  const expected = CURRICULUM.flatMap(module => module.lessons.en.map((en, i) => ({
    id: `${module.id}-lesson-${i + 1}`, moduleId: module.id, title: { en, sq: module.lessons.sq[i] },
  })));
  assert.deepEqual(Object.values(LESSONS).map(({ id, moduleId, title }) => ({ id, moduleId, title })), expected);
});

for (const lesson of Object.values(LESSONS)) {
  test(`${lesson.id} is complete in both languages`, () => {
    for (const field of ['content', 'labGoal', 'instructions']) {
      for (const lang of ['en', 'sq']) assert.ok(lesson[field][lang].trim(), `${field}.${lang}`);
      assert.notEqual(lesson[field].en, lesson[field].sq, `${field} is not translated`);
    }
    for (const field of ['commonErrors', 'validationChecklist']) {
      assert.ok(lesson[field].en.length > 0, field);
      assert.equal(lesson[field].en.length, lesson[field].sq.length, field);
    }
    assert.ok(lesson.expectedOutput.trim());
    for (const field of ['content', 'instructions']) {
      assert.deepEqual(codeBlocks(lesson[field].sq), codeBlocks(lesson[field].en), `${field}: code differs between languages`);
      for (const lang of ['en', 'sq']) assert.equal((lesson[field][lang].match(/^```/gm) ?? []).length % 2, 0, `${field}.${lang}: unclosed code block`);
    }
  });
}
