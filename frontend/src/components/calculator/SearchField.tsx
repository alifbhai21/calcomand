import React, { useRef } from 'react';
import { Search, X } from 'lucide-react';

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  id?: string;
  label?: string;
  onSubmit?: () => void;
  className?: string;
  autoFocus?: boolean;
}

export default function SearchField({
  value,
  onChange,
  placeholder = 'Search calculators…',
  id = 'calculator-search',
  label = 'Search calculators',
  onSubmit,
  className = '',
  autoFocus = false,
}: SearchFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className={`group relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--text-muted)] transition-colors group-focus-within:text-[var(--accent)] sm:h-4 sm:w-4"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        id={id}
        type="search"
        role="searchbox"
        autoFocus={autoFocus}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && onSubmit) {
            e.preventDefault();
            onSubmit();
          }
          if (e.key === 'Escape' && value) {
            onChange('');
          }
        }}
        className="h-10 w-full cursor-text rounded-[var(--radius-key)] border border-[var(--border)] bg-[var(--input-bg)] pl-9 pr-9 text-sm text-[var(--text)] outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:bg-[var(--input-hover)]"
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            onChange('');
            inputRef.current?.focus();
          }}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)] sm:h-7 sm:w-7"
        >
          <X className="h-5 w-5 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
