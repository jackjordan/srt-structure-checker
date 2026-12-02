const test = require('node:test');
const assert = require('node:assert/strict');
const { checkSrt } = require('./checker.js');

test('reports a valid pair without structural flags', () => {
  const sample = '1\n00:00:01,000 --> 00:00:02,000\n你好\n\n2\n00:00:02,000 --> 00:00:03,000\n再见';
  assert.deepEqual(checkSrt(sample), { cues: 2, issues: [] });
});

test('flags an overlap and an empty cue', () => {
  const sample = '1\n00:00:01,000 --> 00:00:03,000\nOne\n\n2\n00:00:02,500 --> 00:00:04,000\n';
  const report = checkSrt(sample);
  assert.equal(report.cues, 2);
  assert.ok(report.issues.some((issue) => issue.includes('overlaps')));
  assert.ok(report.issues.some((issue) => issue.includes('empty')));
});

test('rejects invalid timestamps rather than inventing timing', () => {
  const report = checkSrt('1\n00:61:00,000 --> 00:00:03,000\nText');
  assert.ok(report.issues.some((issue) => issue.includes('invalid timestamp')));
});
