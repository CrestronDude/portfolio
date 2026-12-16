import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { describe, it } from 'node:test';
import { check, START, write, type Entry, type Fields } from '../ledger.ts';

const day: Fields[] = [
  { at: '09:02', who: 'Worker', what: 'Opened order 1042' },
  { at: '09:03', who: 'Worker', what: 'Asked to refund $84.00' },
  { at: '09:05', who: 'Morgan', what: 'Approved the refund' },
  { at: '09:06', who: 'Worker', what: 'Refunded $84.00' },
];
const receiptOf = (log: Entry[]) => log.at(-1)?.hash ?? START;

describe('the log', () => {
  it('checks out when nobody touched it', async () => {
    const log = await write(day);
    assert.deepEqual(await check(log, receiptOf(log)), { ok: true });
    assert.equal(log[0]!.previous, START);
  });

  it('hashes what it says it hashes', async () => {
    const [first] = await write(day);
    const expected = createHash('sha256').update(JSON.stringify([START, '09:02', 'Worker', 'Opened order 1042'])).digest('hex');
    assert.equal(first!.hash, expected);
  });

  for (const field of ['at', 'who', 'what'] as const)
    it(`notices a change to "${field}" in any entry`, async () => {
      const log = await write(day);
      for (const at of log.keys()) {
        const edited = log.map((e, i) => (i === at ? { ...e, [field]: `${e[field]}0` } : e));
        assert.deepEqual(await check(edited, receiptOf(log)), { ok: false, why: 'changed', at });
      }
    });

  it('notices a missing entry, wherever it was', async () => {
    const log = await write(day);
    const receipt = receiptOf(log);
    assert.deepEqual(await check(log.toSpliced(0, 1), receipt), { ok: false, why: 'unlinked', at: 0 });
    assert.deepEqual(await check(log.toSpliced(1, 1), receipt), { ok: false, why: 'unlinked', at: 1 });
    assert.deepEqual(await check(log.slice(0, -1), receipt), { ok: false, why: 'receipt' }, 'the rest still adds up, so only the receipt can tell');
    assert.deepEqual(await check([], receipt), { ok: false, why: 'receipt' });
  });

  it('notices two entries that swapped places', async () => {
    const log = await write(day);
    const swapped = [log[0]!, log[2]!, log[1]!, log[3]!];
    assert.deepEqual(await check(swapped, receiptOf(log)), { ok: false, why: 'unlinked', at: 1 });
  });

  it('is not fooled by one recalculated hash', async () => {
    const log = await write(day);
    const [, forged] = await write([day[0]!, { ...day[1]!, what: 'Asked to refund $8.00' }]);
    assert.deepEqual(await check(log.with(1, forged!), receiptOf(log)), { ok: false, why: 'unlinked', at: 2 });
  });

  it('is not fooled when the whole log is recalculated', async () => {
    const log = await write(day);
    const forged = await write(day.with(1, { ...day[1]!, what: 'Asked to refund $8.00' }));
    assert.deepEqual(await check(forged, receiptOf(forged)), { ok: true }, 'on its own the forgery looks perfect');
    assert.deepEqual(await check(forged, receiptOf(log)), { ok: false, why: 'receipt' });
  });

  it('keeps fields apart', async () => {
    const [a] = await write([{ at: '1', who: 'ab', what: 'c' }]);
    const [b] = await write([{ at: '1', who: 'a', what: 'bc' }]);
    assert.notEqual(a!.hash, b!.hash);
  });
});
