// Focus for a screen with no pointer. A TV remote has four arrows and OK, so the app has to know where "down" leads.
// The rules people expect from a TV, kept apart from the page so they can be tested without one:
//  - each row remembers where you left it
//  - a row you have not visited yet opens on the tile under your thumb, not on its first tile
//  - the row scrolls only when the next tile would be out of view
//  - at an edge nothing moves, and the caller is told, so it can say so
export type Direction = 'up' | 'down' | 'left' | 'right';
export type Place = { row: number; column: number };

export class FocusGrid {
  private readonly lengths: readonly number[];
  private readonly visible: number;
  private readonly offsets: number[];
  private readonly remembered: (number | undefined)[];
  private place: Place = { row: 0, column: 0 };

  /** `lengths` is the number of tiles in each row, `visible` how many fit on the screen at once. */
  constructor(lengths: readonly number[], visible: number) {
    if (!lengths.length || lengths.some((n) => n < 1)) throw new RangeError('Every row needs at least one tile');
    if (visible < 1) throw new RangeError('At least one tile has to fit');
    this.lengths = lengths;
    this.visible = visible;
    this.offsets = lengths.map(() => 0);
    this.remembered = lengths.map(() => undefined);
    this.remembered[0] = 0;
  }

  get current(): Place {
    return { ...this.place };
  }

  /** The first tile in view in a row. */
  offset(row: number): number {
    return this.offsets[row] ?? 0;
  }

  /** Returns false when there is nothing in that direction. */
  move(direction: Direction): boolean {
    const { row, column } = this.place;
    if (direction === 'left' || direction === 'right') return this.focus({ row, column: column + (direction === 'right' ? 1 : -1) });
    const next = row + (direction === 'down' ? 1 : -1);
    const length = this.lengths[next];
    if (length === undefined) return false;
    const below = this.offset(next) + (column - this.offset(row));
    return this.focus({ row: next, column: this.remembered[next] ?? Math.min(below, length - 1) });
  }

  /** Goes straight to a tile, for a click or a touch. */
  focus({ row, column }: Place): boolean {
    const length = this.lengths[row];
    if (length === undefined || column < 0 || column >= length) return false;
    this.place = { row, column };
    this.remembered[row] = column;
    const offset = this.offset(row);
    if (column < offset) this.offsets[row] = column;
    else if (column >= offset + this.visible) this.offsets[row] = column - this.visible + 1;
    return true;
  }
}

/** A held key repeats about thirty times a second, which is faster than anyone can stop on a tile. */
export class HeldKey {
  private last = -Infinity;
  private readonly interval: number;

  constructor(interval = 120) {
    this.interval = interval;
  }

  /** Whether to act on this key press. A fresh press always counts. */
  accepts(time: number, repeating: boolean): boolean {
    if (repeating && time - this.last < this.interval) return false;
    this.last = time;
    return true;
  }
}
