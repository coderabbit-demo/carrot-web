import { describe, expect, it } from 'vitest';
import { dateInputToIso, isoToDateInput } from './dateInput';

describe('dateInputToIso', () => {
  it('converts a date-input value to UTC-midnight ISO', () => {
    expect(dateInputToIso('2026-03-15')).toBe('2026-03-15T00:00:00.000Z');
  });

  it('returns null for an empty value', () => {
    expect(dateInputToIso('')).toBeNull();
  });

  it('returns null for an unparsable value', () => {
    expect(dateInputToIso('not-a-date')).toBeNull();
  });
});

describe('isoToDateInput', () => {
  it('truncates an ISO string to its date portion', () => {
    expect(isoToDateInput('2026-03-15T08:30:00.000Z')).toBe('2026-03-15');
  });

  it('returns an empty string for null', () => {
    expect(isoToDateInput(null)).toBe('');
  });
});
