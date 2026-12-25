import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildExportHtml,
  countWordsAndChars,
  PAGES_TEMPLATES,
  stripHtmlToText,
} from './pages';

test('counts words and characters accurately from HTML document content', () => {
  const html = '<h1>Hello World</h1><p>One two&nbsp;three<br/>four</p>';
  const plain = stripHtmlToText(html);
  assert.equal(plain, 'Hello World\nOne two three\nfour');
  const counts = countWordsAndChars(plain);
  assert.equal(counts.words, 6);
  assert.equal(counts.chars, plain.length);
});

test('handles empty document counts cleanly', () => {
  assert.deepEqual(countWordsAndChars('   '), { words: 0, chars: 3 });
  assert.deepEqual(countWordsAndChars(''), { words: 0, chars: 0 });
});

test('provides 4 templates and escapes title in exported HTML', () => {
  assert.deepEqual(
    PAGES_TEMPLATES.map((t) => t.id),
    ['blank', 'report', 'resume', 'letter']
  );
  const html = buildExportHtml('<Script>Alert</Script>', '<p>Safe</p>', {
    fontFamily: 'Georgia, serif',
    fontSize: 16,
    lineHeight: 1.6,
    textAlign: 'left',
    textColor: '#111827',
  });
  assert.ok(html.includes('&lt;Script&gt;Alert&lt;/Script&gt;'));
  assert.ok(html.includes('font-size: 16px'));
});
