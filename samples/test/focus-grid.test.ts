import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { FocusGrid, HeldKey, type Direction } from '../focus-grid.ts';

const press = (grid: FocusGrid, ...keys: Direction[]) => keys.map((k) => grid.move(k));

describe('FocusGrid', () => {
  it('starts on the first tile', () => {
    assert.deepEqual(new FocusGrid([4, 4], 3).current, { row: 0, column: 0 });
  });

  it('stays put at every edge and says so', () => {
    const grid = new FocusGrid([2], 3);
    assert.deepEqual(press(grid, 'left', 'up', 'down'), [false, false, false]);
    assert.deepEqual(press(grid, 'right', 'right'), [true, false]);
    assert.deepEqual(grid.current, { row: 0, column: 1 });
  });

  it('remembers where you left each row', () => {
    const grid = new FocusGrid([5, 5], 5);
    press(grid, 'right', 'right', 'down', 'right', 'up');
    assert.deepEqual(grid.current, { row: 0, column: 2 });
    press(grid, 'left', 'left', 'down');
    assert.deepEqual(grid.current, { row: 1, column: 3 }, 'the second row kept its own place');
  });

  it('opens an unvisited row on the tile directly below, even when the row above has scrolled', () => {
    const grid = new FocusGrid([6, 6], 3);
    press(grid, 'right', 'right', 'right', 'right');
    assert.equal(grid.offset(0), 2, 'tiles 3 to 5 are in view, so the fifth tile sits in the third slot');
    press(grid, 'down');
    assert.deepEqual(grid.current, { row: 1, column: 2 });
  });

  it('settles on the last tile when the row below is shorter', () => {
    const grid = new FocusGrid([4, 2], 4);
    press(grid, 'right', 'right', 'right', 'down');
    assert.deepEqual(grid.current, { row: 1, column: 1 });
  });

  it('scrolls only when the next tile is out of view', () => {
    const grid = new FocusGrid([5], 3);
    const offsets = (['right', 'right', 'right', 'right', 'left', 'left', 'left'] as const).map((key) => {
      grid.move(key);
      return grid.offset(0);
    });
    assert.deepEqual(offsets, [0, 0, 1, 2, 2, 2, 1]);
  });

  it('follows a tile that was clicked, and ignores one that does not exist', () => {
    const grid = new FocusGrid([5, 5], 3);
    assert.equal(grid.focus({ row: 1, column: 4 }), true);
    assert.equal(grid.offset(1), 2);
    assert.equal(grid.focus({ row: 2, column: 0 }), false);
    assert.equal(grid.focus({ row: 0, column: 5 }), false);
    assert.deepEqual(grid.current, { row: 1, column: 4 });
  });

  it('hands out copies, so a caller cannot move the focus by accident', () => {
    const grid = new FocusGrid([3], 3);
    grid.current.column = 2;
    assert.deepEqual(grid.current, { row: 0, column: 0 });
  });

  it('refuses a screen it cannot draw', () => {
    assert.throws(() => new FocusGrid([], 3), RangeError);
    assert.throws(() => new FocusGrid([3, 0], 3), RangeError);
    assert.throws(() => new FocusGrid([3], 0), RangeError);
  });

  it('never leaves the grid or hides the focused tile, whatever the keys', () => {
    // A fixed sequence that looks random, so a failure here can be repeated.
    let seed = 7;
    const random = (below: number) => (seed = (seed * 48271) % 2147483647) % below;
    for (let round = 0; round < 200; round++) {
      const lengths = Array.from({ length: 1 + random(5) }, () => 1 + random(9));
      const visible = 1 + random(5);
      const grid = new FocusGrid(lengths, visible);
      for (let i = 0; i < 60; i++) {
        grid.move((['up', 'down', 'left', 'right'] as const)[random(4)]!);
        const { row, column } = grid.current;
        assert.ok(column >= 0 && column < lengths[row]!);
        assert.ok(column >= grid.offset(row) && column < grid.offset(row) + visible);
      }
    }
  });
});

describe('HeldKey', () => {
  it('slows a held key down and never swallows a fresh press', () => {
    const held = new HeldKey(120);
    assert.equal(held.accepts(0, false), true);
    const repeats = Array.from({ length: 12 }, (_, i) => held.accepts((i + 1) * 33, true));
    assert.equal(repeats.filter(Boolean).length, 3, 'twelve repeats in 400 ms move three tiles');
    assert.equal(held.accepts(400, false), true);
    assert.equal(held.accepts(401, false), true);
  });
});
