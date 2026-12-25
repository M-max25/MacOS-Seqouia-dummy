import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_FILES } from '../data/osData';
import { executeTerminalCommand, formatCwdPrompt } from './terminal';

test('supports core built-in commands and live VFS mutations', () => {
  let files = INITIAL_FILES.map((f) => ({ ...f }));

  const help = executeTerminalCommand('help', 'desktop', files);
  assert.ok(help.lines.some((l) => l.text.includes('mkdir')));

  const who = executeTerminalCommand('whoami', 'desktop', files);
  assert.equal(who.lines[0].text, 'alex');

  const mk = executeTerminalCommand('mkdir Sandbox', 'desktop', files);
  assert.ok(mk.nextFiles);
  files = mk.nextFiles;
  assert.ok(files.some((f) => f.name === 'Sandbox' && f.parentId === 'desktop'));

  const touch = executeTerminalCommand('touch draft.txt', 'desktop', files);
  assert.ok(touch.nextFiles);
  files = touch.nextFiles;
  assert.ok(files.some((f) => f.name === 'draft.txt' && f.parentId === 'desktop'));

  const rm = executeTerminalCommand('rm draft.txt', 'desktop', files);
  assert.ok(rm.nextFiles);
  assert.equal(rm.movedToTrash, true);
  files = rm.nextFiles;
  assert.ok(files.some((f) => f.name === 'draft.txt' && f.parentId === 'trash'));
});

test('supports ls, cd, neofetch, and open commands', () => {
  const files = INITIAL_FILES.map((f) => ({ ...f }));
  const ls = executeTerminalCommand('ls', 'desktop', files);
  assert.ok(ls.lines.some((l) => l.text.includes('README.txt')));

  const cd = executeTerminalCommand('cd documents', 'desktop', files);
  assert.equal(cd.nextCwd, 'documents');
  assert.equal(formatCwdPrompt('documents'), '~/Documents');

  const neo = executeTerminalCommand('neofetch', 'desktop', files);
  assert.ok(neo.lines.some((l) => l.text.includes('macOS Sequoia 15.2')));

  const pwd = executeTerminalCommand('pwd', 'documents', files);
  assert.equal(pwd.lines[0].text, '/Users/alex/documents');

  const open = executeTerminalCommand('open safari', 'desktop', files);
  assert.equal(open.openApp, 'safari');

  const openMusic = executeTerminalCommand('open music', 'desktop', files);
  assert.equal(openMusic.openApp, 'music');
});

