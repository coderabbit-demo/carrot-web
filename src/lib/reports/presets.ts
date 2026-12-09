import type { ReportFilters } from './aggregate';

export interface ReportPreset {
  id: string;
  name: string;
  filters: ReportFilters;
}

const STORAGE_KEY = 'carrot.reportPresets.v1';

function isReportFilters(value: unknown): value is ReportFilters {
  if (typeof value !== 'object' || value === null) return false;
  const { range, statuses } = value as Partial<ReportFilters>;
  if (typeof range !== 'object' || range === null) return false;
  if (!Array.isArray(statuses)) return false;
  const { from, to } = range as Partial<ReportFilters['range']>;
  return (from === null || typeof from === 'string') && (to === null || typeof to === 'string');
}

function isReportPreset(value: unknown): value is ReportPreset {
  if (typeof value !== 'object' || value === null) return false;
  const { id, name, filters } = value as Partial<ReportPreset>;
  return typeof id === 'string' && typeof name === 'string' && isReportFilters(filters);
}

/** Reads saved presets from localStorage, dropping anything that fails to parse or validate. */
export function loadPresets(storage: Storage = window.localStorage): ReportPreset[] {
  const raw = storage.getItem(STORAGE_KEY);
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(isReportPreset);
}

function savePresets(presets: ReportPreset[], storage: Storage): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(presets));
}

function presetId(name: string): string {
  return `${name.trim().toLowerCase().replace(/\s+/g, '-')}-${Date.now().toString(36)}`;
}

/** Adds a new named preset, or replaces one whose name matches exactly (case-insensitive). */
export function upsertPreset(
  name: string,
  filters: ReportFilters,
  storage: Storage = window.localStorage,
): ReportPreset[] {
  const trimmed = name.trim();
  if (!trimmed) {
    throw new RangeError('preset name must not be empty');
  }
  const existing = loadPresets(storage);
  const withoutMatch = existing.filter((p) => p.name.toLowerCase() !== trimmed.toLowerCase());
  const next = [...withoutMatch, { id: presetId(trimmed), name: trimmed, filters }];
  savePresets(next, storage);
  return next;
}

export function deletePreset(id: string, storage: Storage = window.localStorage): ReportPreset[] {
  const next = loadPresets(storage).filter((p) => p.id !== id);
  savePresets(next, storage);
  return next;
}
