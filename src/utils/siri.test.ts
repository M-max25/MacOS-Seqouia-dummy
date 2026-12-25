import test from 'node:test';
import assert from 'node:assert/strict';
import { detectWakeWord, parseSiriCommand } from './siri';
import { normalizeExpressionToCalcKeys, isAppleQueryOrUrl } from './siriAutomation';

test('parses app launch, close, minimize, and focus commands', () => {
  assert.deepEqual(parseSiriCommand('open calculator').type, 'open_app');
  const openCalc = parseSiriCommand('open calculator');
  if (openCalc.type === 'open_app') assert.equal(openCalc.appId, 'calculator');

  const closeNotes = parseSiriCommand('close notes');
  assert.equal(closeNotes.type, 'close_app');
  if (closeNotes.type === 'close_app') assert.equal(closeNotes.appId, 'notes');

  const minSafari = parseSiriCommand('minimize safari');
  assert.equal(minSafari.type, 'minimize_app');
  if (minSafari.type === 'minimize_app') assert.equal(minSafari.appId, 'safari');

  const openMusic = parseSiriCommand('launch music');
  assert.equal(openMusic.type, 'open_app');
  if (openMusic.type === 'open_app') assert.equal(openMusic.appId, 'music');
});

test('parses system settings, notes, Safari search, and math queries', () => {
  const light = parseSiriCommand('turn on light mode');
  assert.equal(light.type, 'set_theme');
  if (light.type === 'set_theme') assert.equal(light.theme, 'light');

  const bright = parseSiriCommand('set brightness to 70%');
  assert.equal(bright.type, 'set_brightness');
  if (bright.type === 'set_brightness') assert.equal(bright.value, 70);

  const note = parseSiriCommand('create a note Buy espresso beans');
  assert.equal(note.type, 'create_note');
  if (note.type === 'create_note') assert.equal(note.content, 'Buy espresso beans');

  const search = parseSiriCommand('search macOS Sequoia tips');
  assert.equal(search.type, 'safari_search');
  if (search.type === 'safari_search') assert.equal(search.query, 'macOS Sequoia tips');

  const site = parseSiriCommand('open wikipedia.org');
  assert.equal(site.type, 'safari_url');
  if (site.type === 'safari_url') assert.equal(site.url, 'https://wikipedia.org');

  const math = parseSiriCommand('what is 45 times 12');
  assert.equal(math.type, 'reply');
  assert.ok(math.speech.includes('540'));
});

test('handles lock, wallpaper, empty trash, spotlight, and mission control', () => {
  assert.equal(parseSiriCommand('change wallpaper').type, 'change_wallpaper');
  assert.equal(parseSiriCommand('lock screen').type, 'lock_screen');
  assert.equal(parseSiriCommand('empty trash').type, 'empty_trash');
  assert.equal(parseSiriCommand('open spotlight').type, 'open_spotlight');
  assert.equal(parseSiriCommand('show mission control').type, 'show_mission_control');
  assert.equal(parseSiriCommand('take a screenshot').type, 'take_screenshot');
});

test('detects Hey Siri wake phrases for both two-step and one-shot activation', () => {
  assert.deepEqual(detectWakeWord('Hey Siri'), {
    matched: true,
    wakePhrase: 'hey siri',
    command: '',
  });
  assert.deepEqual(detectWakeWord('hi siri'), {
    matched: true,
    wakePhrase: 'hi siri',
    command: '',
  });
  assert.deepEqual(detectWakeWord('hey seri, open Calculator'), {
    matched: true,
    wakePhrase: 'hey seri',
    command: 'open Calculator',
  });
  assert.deepEqual(detectWakeWord('Hey Siri, turn on dark mode'), {
    matched: true,
    wakePhrase: 'hey siri',
    command: 'turn on dark mode',
  });
  assert.deepEqual(detectWakeWord('open safari'), {
    matched: false,
    wakePhrase: '',
    command: '',
  });
  assert.deepEqual(detectWakeWord('talking about something else'), {
    matched: false,
    wakePhrase: '',
    command: '',
  });
});

test('parses compound multi-step commands and minor speech typos', () => {
  const safariType = parseSiriCommand('open safafri and type apple');
  assert.equal(safariType.type, 'compound');
  if (safariType.type === 'compound') {
    assert.equal(safariType.appId, 'safari');
    assert.deepEqual(safariType.followUp, { kind: 'safari_search', query: 'apple' });
  }

  const safariSite = parseSiriCommand('open safari and then go to apple.com');
  assert.equal(safariSite.type, 'compound');
  if (safariSite.type === 'compound') {
    assert.deepEqual(safariSite.followUp, { kind: 'safari_url', url: 'https://apple.com' });
  }

  const notesWrite = parseSiriCommand('open note and write buy coffee beans');
  assert.equal(notesWrite.type, 'compound');
  if (notesWrite.type === 'compound') {
    assert.equal(notesWrite.appId, 'notes');
    assert.deepEqual(notesWrite.followUp, { kind: 'notes_write', content: 'buy coffee beans' });
  }

  const termRun = parseSiriCommand('open terminal and run neofetch');
  assert.equal(termRun.type, 'compound');
  if (termRun.type === 'compound') {
    assert.equal(termRun.appId, 'terminal');
    assert.deepEqual(termRun.followUp, { kind: 'terminal_run', command: 'neofetch' });
  }

  const textEditWrite = parseSiriCommand('open textedit and type hello macOS');
  assert.equal(textEditWrite.type, 'compound');
  if (textEditWrite.type === 'compound') {
    assert.equal(textEditWrite.appId, 'textedit');
    assert.deepEqual(textEditWrite.followUp, { kind: 'textedit_write', content: 'hello macOS' });
  }

  const calcEval = parseSiriCommand('open calc and calculate 25 times 4');
  assert.equal(calcEval.type, 'compound');
  if (calcEval.type === 'compound') {
    assert.equal(calcEval.appId, 'calculator');
    assert.deepEqual(calcEval.followUp, { kind: 'calculator_eval', expression: '25 times 4' });
  }

  const settingsDark = parseSiriCommand('open settings and turn on dark mode');
  assert.equal(settingsDark.type, 'compound');
  if (settingsDark.type === 'compound') {
    assert.equal(settingsDark.appId, 'settings');
    assert.deepEqual(settingsDark.followUp, { kind: 'set_theme', theme: 'dark' });
  }

  const settingsWall = parseSiriCommand('open settings and change wallpaper');
  assert.equal(settingsWall.type, 'compound');
  if (settingsWall.type === 'compound') {
    assert.deepEqual(settingsWall.followUp, { kind: 'change_wallpaper' });
  }
});

test('normalizes calculator expressions into keypad sequences and detects Apple URLs/queries', () => {
  assert.deepEqual(normalizeExpressionToCalcKeys('25 times 4'), ['2', '5', '×', '4', '=']);
  assert.deepEqual(normalizeExpressionToCalcKeys('100 divided by 5'), ['1', '0', '0', '÷', '5', '=']);
  assert.deepEqual(normalizeExpressionToCalcKeys('12.5 + 7.5'), ['1', '2', '.', '5', '+', '7', '.', '5', '=']);
  assert.equal(isAppleQueryOrUrl('apple'), true);
  assert.equal(isAppleQueryOrUrl('https://www.apple.com'), true);
  assert.equal(isAppleQueryOrUrl('weather'), false);
});
