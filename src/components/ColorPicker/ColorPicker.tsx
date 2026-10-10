import { FC, memo } from 'react';
import { Pipette } from 'lucide-react';
import styles from './ColorPicker.module.css';

export interface ColorPickerProps {
  readonly label?: string;
  readonly value: string;
  readonly onChange: (color: string) => void;
  readonly presets?: ReadonlyArray<string>;
}

const DEFAULT_PRESETS: ReadonlyArray<string> = [
  '#000000',
  '#ef4444',
  '#f59e0b',
  '#10b981',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
  '#ffffff',
];

export const ColorPicker: FC<ColorPickerProps> = memo(({
  label,
  value,
  onChange,
  presets = DEFAULT_PRESETS,
}) => {
  return (
    <div className={styles.container}>
      {label && <span className={styles.label}>{label}</span>}
      <div className={styles.swatches}>
        {presets.map((preset) => (
          <button
            key={preset}
            type="button"
            className={`${styles.swatch} ${value.toLowerCase() === preset.toLowerCase() ? styles.active : ''}`}
            style={{ backgroundColor: preset }}
            onClick={() => onChange(preset)}
            title={preset}
            aria-label={`Selecionar cor ${preset}`}
          />
        ))}

        <label className={styles.customPickerWrapper} title="Mais cores...">
          <Pipette size={14} color="var(--text-secondary)" />
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={styles.nativeInput}
            aria-label="Seletor de cor livre"
          />
        </label>
      </div>
    </div>
  );
});

ColorPicker.displayName = 'ColorPicker';
