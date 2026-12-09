import { beforeEach, describe, expect, it } from 'vitest';
import type { ReportFilters } from './aggregate';
import { deletePreset, loadPresets, upsertPreset } from './presets';

class FakeStorage implements Storage {
  private data = new Map<string, string>();

  get length(): number {
    return this.data.size;
  }

  clear(): void {
    this.data.clear();
  }

  getItem(key: string): string | null {
    return this.data.has(key) ? this.data.get(key)! : null;
  }

  key(index: number): string | null {
    return Array.from(this.data.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.data.delete(key);
  }

  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }
}

const filters: ReportFilters = { range: { from: null, to: null }, statuses: ['confirmed'] };

describe('presets', () => {
  let storage: FakeStorage;

  beforeEach(() => {
    storage = new FakeStorage();
  });

  it('starts empty', () => {
    expect(loadPresets(storage)).toEqual([]);
  });

  it('saves and reloads a preset', () => {
    upsertPreset('This week', filters, storage);
    const loaded = loadPresets(storage);
    expect(loaded).toHaveLength(1);
    expect(loaded[0]).toMatchObject({ name: 'This week', filters });
    expect(loaded[0].id).toMatch(/^this-week-/);
  });

  it('replaces an existing preset with the same name, case-insensitively', () => {
    upsertPreset('This week', filters, storage);
    const updated: ReportFilters = { range: { from: null, to: null }, statuses: ['cancelled'] };
    upsertPreset('THIS WEEK', updated, storage);
    const loaded = loadPresets(storage);
    expect(loaded).toHaveLength(1);
    expect(loaded[0].filters).toEqual(updated);
  });

  it('rejects an empty or whitespace-only name', () => {
    expect(() => upsertPreset('   ', filters, storage)).toThrow(RangeError);
  });

  it('deletes a preset by id', () => {
    const [saved] = upsertPreset('This week', filters, storage);
    const remaining = deletePreset(saved.id, storage);
    expect(remaining).toEqual([]);
    expect(loadPresets(storage)).toEqual([]);
  });

  it('ignores malformed stored JSON', () => {
    storage.setItem('carrot.reportPresets.v1', '{not json');
    expect(loadPresets(storage)).toEqual([]);
  });

  it('drops entries that do not look like presets', () => {
    storage.setItem(
      'carrot.reportPresets.v1',
      JSON.stringify([{ id: '1', name: 'ok', filters }, { id: '2', name: 'bad' }, 'garbage']),
    );
    const loaded = loadPresets(storage);
    expect(loaded).toHaveLength(1);
    expect(loaded[0].id).toBe('1');
  });
});
