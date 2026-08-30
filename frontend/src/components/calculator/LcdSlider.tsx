import React, { useId } from 'react';

interface LcdSliderProps {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
  /** Formats the value for screen readers, e.g. "$250,000" */
  formatValue?: (value: number) => string;
}

export default function LcdSlider({ label, min, max, step, value, onChange, formatValue }: LcdSliderProps) {
  const sliderId = useId();
  return (
    <input
      id={sliderId}
      type="range"
      className="lcd-range mt-1"
      aria-label={label}
      aria-valuetext={formatValue ? formatValue(value) : String(value)}
      min={min}
      max={max}
      step={step}
      value={Number.isFinite(value) ? value : min}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  );
}
