import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { adapter, type Command, type Name } from '../adapter.ts';

// A control system for three rooms. It knows four codes.
const COMMANDS: Command[] = [
  { code: 'LIST', does: 'rooms in use', needs: [], said: ['which rooms are in use', 'what is running now'] },
  { code: 'SHOW', does: 'one room', needs: ['room'], said: ['show room', 'what is on in room', 'is room on'] },
  { code: 'OFF', does: 'switch a room off', needs: ['room'], never: ['not'], changes: true, said: ['switch room off', 'shut down room', 'room can go off'] },
  { code: 'VOL', does: 'set the volume', needs: ['room', 'number'], changes: true, said: ['set the volume in room to number', 'volume number in room', 'change the volume in room'] },
];
const NAMES: Name[] = [
  { kind: 'room', key: '101', words: 'boardroom' },
  { kind: 'room', key: '201', words: 'north training' },
  { kind: 'room', key: '202', words: 'south training' },
];
const BEYOND = ['book room for monday', 'order lunch for number people', 'who is in room'];

/** Stands in for the language model. It counts words and nothing else, so here a sentence has to use words of the examples. */
const places = new Map<string, number>();
function embed(text: string): Float64Array {
  const vector = new Float64Array(100);
  for (const word of text.split(' ')) {
    if (!places.has(word)) places.set(word, places.size);
    vector[places.get(word)!]! += 1;
  }
  const length = Math.hypot(...vector);
  return vector.map((n) => n / length);
}

const read = adapter(COMMANDS, NAMES, BEYOND, embed);
/** The line for the program, or what is missing, or that nothing fits. */
const told = (sentence: string): string => {
  const r = read(sentence);
  return r.ok ? r.line : r.why === 'missing' ? `${r.command.code} needs ${r.needs}` : r.why;
};

describe('the adapter', () => {
  it('turns a sentence into the line the program expects', () => {
    assert.equal(told('Which rooms are in use?'), 'LIST');
    assert.equal(told('Show the boardroom'), 'SHOW 101');
    assert.equal(told('Switch the north training room off, please.'), 'OFF 201');
    assert.equal(told('Set the volume in the boardroom to 30'), 'VOL 101 30');
  });

  it('wants a yes before anything changes, and none for looking something up', () => {
    const asks = (sentence: string) => {
      const r = read(sentence);
      return r.ok && r.asks;
    };
    assert.equal(asks('Switch the boardroom off'), true);
    assert.equal(asks('Show the boardroom'), false);
  });

  it('never lets a question change something, however close the words are', () => {
    assert.equal(told('Switch the boardroom off'), 'OFF 101');
    assert.notEqual(told('Is the boardroom off?'), 'OFF 101');
    assert.notEqual(told('Why did the boardroom go off?'), 'OFF 101');
  });

  it('keeps away from a command that a word rules out', () => {
    for (const sentence of ['Do not switch the boardroom off', "Don't switch the boardroom off", 'Don’t switch the boardroom off']) assert.notEqual(told(sentence), 'OFF 101', sentence);
  });

  it('asks which one when two could be meant, and offers only those two', () => {
    const r = read('Switch the training room off');
    assert.ok(!r.ok && r.why === 'missing');
    assert.equal(r.command.code, 'OFF');
    assert.deepEqual(r.options.map((o) => o.key), ['201', '202']);
    assert.equal(told('Switch the training room off 202'), 'OFF 202', 'the answer completes the sentence');
  });

  it('asks for a name or a number it was not given, and invents neither', () => {
    assert.equal(told('Switch the room off'), 'OFF needs room');
    assert.equal(told('Switch the green room off'), 'OFF needs room', 'it has no green room');
    assert.equal(told('Change the volume in the boardroom'), 'VOL needs number');
  });

  it('says so when the program has no command for it', () => {
    for (const sentence of ['Book the boardroom for Monday', 'Order lunch for 12 people', 'What is the weather like?', '', '?!', '\u{1F600}']) assert.equal(told(sentence), 'unclear', sentence);
  });

  it('finds the wish in a sentence that also explains itself', () => {
    assert.equal(told('Everybody has gone home and the cleaners are waiting. Switch the boardroom off.'), 'OFF 101');
  });

  it('reads numbers in words, and leaves alone the number of a room and the size of a thing', () => {
    const volume = (words: string) => told(`Set the volume in the boardroom to ${words}`);
    assert.equal(volume('thirty'), 'VOL 101 30');
    assert.equal(volume('a dozen'), 'VOL 101 12');
    assert.equal(volume('two dozen'), 'VOL 101 24');
    assert.equal(volume('half a dozen'), 'VOL 101 6');
    assert.equal(told('Set the volume in 101 to 30'), 'VOL 101 30');
    assert.equal(told('Set the volume in 101'), 'VOL needs number');
    assert.equal(told('Set the volume in the boardroom with the 98 inch display to 30'), 'VOL 101 30');
  });

  it('only ever types codes, names and numbers of this program', () => {
    const line = /^(?:LIST|(?:SHOW|OFF) (?:101|201|202)|VOL (?:101|201|202) \d{1,4})$/;
    const words = [...new Set([...COMMANDS.flatMap((c) => c.said), ...NAMES.flatMap((n) => [n.words, n.key]), '7; OFF 101', '<b>', 'two', '250', 'not'].join(' ').split(' '))];
    let seed = 7;
    const any = () => words[(seed = (seed * 48271) % 2147483647) % words.length]!;
    let typed = 0;
    for (let i = 0; i < 2000; i++) {
      const r = read(Array.from({ length: 3 + (i % 6) }, any).join(' '));
      if (!r.ok) continue;
      typed++;
      assert.match(r.line, line);
      assert.equal(r.asks, /^(?:OFF|VOL)/.test(r.line), r.line);
    }
    assert.ok(typed > 200, `${typed} of the sentences meant something`);
  });
});
