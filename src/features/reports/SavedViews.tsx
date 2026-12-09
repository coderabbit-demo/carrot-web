import { useState } from 'react';
import { Button } from '../../components/Button';
import type { ReportFilters } from '../../lib/reports/aggregate';
import { deletePreset, loadPresets, upsertPreset } from '../../lib/reports/presets';
import type { ReportPreset } from '../../lib/reports/presets';

interface Props {
  filters: ReportFilters;
  onApply: (filters: ReportFilters) => void;
}

export function SavedViews({ filters, onApply }: Props) {
  const [presets, setPresets] = useState<ReportPreset[]>(() => loadPresets());
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  function onSave() {
    try {
      setPresets(upsertPreset(name, filters));
      setName('');
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save this view.');
    }
  }

  function onDelete(id: string) {
    setPresets(deletePreset(id));
  }

  return (
    <div className="saved-views">
      <div className="saved-views-save">
        <input
          type="text"
          placeholder="Name this view"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Button variant="secondary" disabled={!name.trim()} onClick={onSave}>
          Save current filters
        </Button>
      </div>
      {error && (
        <span className="field-error" role="alert">
          {error}
        </span>
      )}
      {presets.length > 0 && (
        <ul className="saved-views-list">
          {presets.map((preset) => (
            <li key={preset.id}>
              <button type="button" className="link-button" onClick={() => onApply(preset.filters)}>
                {preset.name}
              </button>
              <button
                type="button"
                className="link-button danger"
                aria-label={`Delete saved view "${preset.name}"`}
                onClick={() => onDelete(preset.id)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
