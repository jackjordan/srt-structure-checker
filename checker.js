(function (root) {
  'use strict';
  const stamp = /^(\d{2}):(\d{2}):(\d{2}),(\d{3})$/;
  function milliseconds(value) {
    const m = stamp.exec(value);
    if (!m) return null;
    const numbers = m.slice(1).map(Number);
    if (numbers[1] > 59 || numbers[2] > 59) return null;
    return (((numbers[0] * 60 + numbers[1]) * 60 + numbers[2]) * 1000 + numbers[3]);
  }
  function checkSrt(input) {
    const text = String(input || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim();
    if (!text) return { cues: 0, issues: ['Paste an SRT file to check.'] };
    const blocks = text.split(/\n[\t ]*\n+/);
    const issues = [];
    let previousStart = null, previousEnd = null;
    blocks.forEach((block, i) => {
      const lines = block.split('\n');
      const number = Number(lines[0].trim());
      const prefix = 'Cue ' + (i + 1) + ': ';
      if (!/^\d+$/.test(lines[0].trim()) || number !== i + 1) issues.push(prefix + 'number should be ' + (i + 1) + '.');
      const timing = /^(\S+)\s+-->\s+(\S+)$/.exec((lines[1] || '').trim());
      const start = timing ? milliseconds(timing[1]) : null;
      const end = timing ? milliseconds(timing[2]) : null;
      if (start === null || end === null) issues.push(prefix + 'invalid timestamp line (expected HH:MM:SS,mmm --> HH:MM:SS,mmm).');
      else {
        if (end <= start) issues.push(prefix + 'end must be later than start.');
        if (previousStart !== null && start < previousStart) issues.push(prefix + 'starts before the preceding cue.');
        if (previousEnd !== null && start < previousEnd) issues.push(prefix + 'overlaps the preceding cue.');
        if (previousEnd !== null && start - previousEnd > 5000) issues.push(prefix + 'gap over 5 seconds; compare with the audio before changing timing.');
        previousStart = start;
        previousEnd = end;
        if (end > start) {
          const hanCount = (lines.slice(2).join('').match(/\p{Script=Han}/gu) || []).length;
          const hanPerSecond = hanCount * 1000 / (end - start);
          if (hanPerSecond > 8) issues.push(prefix + 'fast Chinese reading speed (' + hanPerSecond.toFixed(1) + ' Han characters/second); review manually.');
        }
      }
      if (!lines.slice(2).some(line => line.trim())) issues.push(prefix + 'subtitle text is empty.');
    });
    return { cues: blocks.length, issues };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { checkSrt };
  if (!root.document) return;
  const input = root.document.getElementById('srt');
  const result = root.document.getElementById('result');
  const file = root.document.getElementById('file');
  const download = root.document.getElementById('download');
  let latestReport = null;
  let inputVersion = 0;
  function invalidate() {
    inputVersion++;
    latestReport = null;
    download.disabled = true;
    result.hidden = true;
  }
  function render() {
    const report = checkSrt(input.value);
    latestReport = report;
    download.disabled = report.cues === 0;
    result.replaceChildren();
    const heading = root.document.createElement('h2');
    heading.textContent = report.issues.length ? report.cues + ' cue(s), ' + report.issues.length + ' issue(s) or review flag(s)' : report.cues + ' cue(s), no basic structure issues or review flags found';
    heading.className = report.issues.length ? 'issue' : 'ok';
    result.append(heading);
    if (report.issues.length) {
      const list = root.document.createElement('ul');
      report.issues.forEach(message => { const item = root.document.createElement('li'); item.textContent = message; list.append(item); });
      result.append(list);
    } else {
      const note = root.document.createElement('p');
      note.textContent = 'Timing against audio and subtitle accuracy still need review.';
      result.append(note);
    }
    result.hidden = false;
  }
  root.document.getElementById('check').addEventListener('click', render);
  input.addEventListener('input', invalidate);
  file.addEventListener('change', async () => {
    invalidate();
    const version = inputVersion;
    const selected = file.files && file.files[0];
    if (!selected) return;
    if (selected.size > 2 * 1024 * 1024) {
      result.textContent = 'The file is over 2 MB. Please select a smaller SRT file.';
      result.hidden = false;
      file.value = '';
      return;
    }
    try {
      const content = await selected.text();
      if (version !== inputVersion) return;
      input.value = content;
      render();
    } catch (_) {
      if (version !== inputVersion) return;
      result.textContent = 'Could not read this file. Try pasting its text.';
      result.hidden = false;
    }
  });
  download.addEventListener('click', () => {
    if (!latestReport || !latestReport.cues) return;
    const lines = ['SRT technical check', 'Cues: ' + latestReport.cues, 'Issues and review flags: ' + latestReport.issues.length, '',
      ...latestReport.issues, '', 'Gaps over 5 seconds and Chinese reading speed over 8 Han characters/second are review flags, not automatic errors.',
      'This check cannot verify speech alignment, missing words or translation quality.'];
    const url = URL.createObjectURL(new Blob([lines.join('\n') + '\n'], { type: 'text/plain;charset=utf-8' }));
    const link = root.document.createElement('a');
    link.href = url; link.download = 'srt-structure-report.txt';
    root.document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  root.document.getElementById('sample').addEventListener('click', () => {
    input.value = '1\n00:00:01,000 --> 00:00:03,000\nExample subtitle\n\n2\n00:00:02,500 --> 00:00:04,000\nOverlapping subtitle';
    render();
  });
  root.document.getElementById('clear').addEventListener('click', () => { invalidate(); input.value = ''; file.value = ''; input.focus(); });
})(typeof window !== 'undefined' ? window : globalThis);
