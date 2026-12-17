import { describe, expect, it } from 'vitest';
import {
  CELL_COUNT,
  addNote,
  arePeers,
  boardFromString,
  boardToString,
  boxOf,
  colOf,
  createSeededRng,
  digitsToNotes,
  getBoxIndices,
  getColIndices,
  getPeers,
  getRowIndices,
  hasNote,
  indexOf,
  notesToDigits,
  removeNote,
  rowOf,
  toggleNoteBit,
} from '../index';

describe('board geometry and utilities', () => {
  it('maps indices to rows, columns, and boxes accurately', () => {
    expect(rowOf(0)).toBe(0);
    expect(colOf(0)).toBe(0);
    expect(boxOf(0)).toBe(0);

    expect(rowOf(40)).toBe(4);
    expect(colOf(40)).toBe(4);
    expect(boxOf(40)).toBe(4);

    expect(rowOf(80)).toBe(8);
    expect(colOf(80)).toBe(8);
    expect(boxOf(80)).toBe(8);

    expect(indexOf(2, 7)).toBe(25);
    expect(boxOf(25)).toBe(2);
  });

  it('precomputes exactly 20 symmetric peers for every cell', () => {
    for (let i = 0; i < CELL_COUNT; i++) {
      const peers = getPeers(i);
      expect(peers).toHaveLength(20);
      expect(peers).not.toContain(i);
      expect(new Set(peers).size).toBe(20);
      for (const p of peers) {
        expect(arePeers(i, p)).toBe(true);
        expect(arePeers(p, i)).toBe(true);
      }
    }
    expect(arePeers(0, 80)).toBe(false);
    expect(getRowIndices(0)).toHaveLength(9);
    expect(getColIndices(8)).toHaveLength(9);
    expect(getBoxIndices(4)).toEqual([30, 31, 32, 39, 40, 41, 48, 49, 50]);
  });

  it('manipulates pencil note bitmasks accurately', () => {
    let mask = 0;
    mask = addNote(mask, 1);
    mask = addNote(mask, 5);
    mask = addNote(mask, 9);

    expect(hasNote(mask, 1)).toBe(true);
    expect(hasNote(mask, 5)).toBe(true);
    expect(hasNote(mask, 9)).toBe(true);
    expect(hasNote(mask, 2)).toBe(false);
    expect(notesToDigits(mask)).toEqual([1, 5, 9]);

    mask = removeNote(mask, 5);
    expect(notesToDigits(mask)).toEqual([1, 9]);

    mask = toggleNoteBit(mask, 3);
    expect(notesToDigits(mask)).toEqual([1, 3, 9]);
    mask = toggleNoteBit(mask, 3);
    expect(notesToDigits(mask)).toEqual([1, 9]);

    expect(digitsToNotes([2, 4, 7])).toBe(addNote(addNote(addNote(0, 2), 4), 7));
  });

  it('parses and serializes board strings cleanly', () => {
    const str =
      '530070000' +
      '600195000' +
      '098000060' +
      '800060003' +
      '400803001' +
      '700020006' +
      '060000280' +
      '000419005' +
      '000080079';
    const board = boardFromString(str.replace(/0/g, '.'));
    expect(boardToString(board)).toBe(str);
    expect(() => boardFromString('123')).toThrow();
    expect(() => boardFromString('x'.repeat(81))).toThrow();
  });

  it('produces reproducible sequences with createSeededRng', () => {
    const a = createSeededRng('stage-42');
    const b = createSeededRng('stage-42');
    const seqA = Array.from({ length: 10 }, () => a());
    const seqB = Array.from({ length: 10 }, () => b());
    expect(seqA).toEqual(seqB);
    for (const v of seqA) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});
