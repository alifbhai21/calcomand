import { useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Category } from '../types';
import { CALCULATORS } from '../data/calculators';
import {
  CalculatorCard, CategoryTabs, SearchField, EmptyState, Stagger, StaggerItem,
} from './calculator';

interface DashboardCalculatorsViewProps {
  onBack: () => void;
  onSelectCalculator: (id: string) => void;
}

const CATEGORY_ORDER: Array<Category> = ['basic', 'investment', 'loan', 'mortgage', 'tax'];
const CATEGORY_LABELS: Record<string, string> = {
  basic: 'Basic',
  investment: 'Investment',
  loan: 'Loans',
  mortgage: 'Mortgage',
  tax: 'Tax & Income',
};

export default function DashboardCalculatorsView({ onBack, onSelectCalculator }: DashboardCalculatorsViewProps) {
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<string>('all');

  const allCalcs = useMemo(
    () => Object.entries(CALCULATORS).map(([id, spec]) => ({
      id, name: spec.name, description: spec.description, category: spec.category,
    })),
    []
  );

  const counts = useMemo(
    () => CATEGORY_ORDER.reduce<Record<string, number>>((acc, cat) => {
      acc[cat] = allCalcs.filter((c) => c.category === cat).length;
      return acc;
    }, {}),
    [allCalcs]
  );

  const filtered = allCalcs.filter((c) => {
    const q = search.trim().toLowerCase();
    const matchesTab = activeTab === 'all' || c.category === activeTab;
    const matchesSearch =
      q === '' ||
      c.name.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.category.includes(q);
    return matchesTab && matchesSearch;
  });

  const tabs = [
    { key: 'all', label: 'All', count: allCalcs.length },
    ...CATEGORY_ORDER
      .filter((cat) => (counts[cat] ?? 0) > 0)
      .map((cat) => ({ key: cat, label: CATEGORY_LABELS[cat] ?? cat, count: counts[cat] ?? 0 })),
  ];

  return (
    <div className="space-y-6 px-4 py-8 md:px-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to dashboard"
          className="calc-key flex h-9 w-9 cursor-pointer items-center justify-center"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <div>
          <h1 className="text-lg font-bold tracking-tight text-[var(--text)]">Calculator catalog</h1>
          <p className="text-xs text-[var(--text-muted)]" style={{ fontFamily: 'var(--font-body)' }}>
            {allCalcs.length} tools — search or filter to find what you need.
          </p>
        </div>
      </div>

      {/* Filter + Search */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <CategoryTabs categories={tabs} active={activeTab} onChange={setActiveTab} layoutId="dash-cat-pill" />
        <SearchField
          id="dashboard-catalog-search"
          value={search}
          onChange={setSearch}
          placeholder="Search tools…"
          className="md:ml-auto md:w-64"
        />
      </div>

      {/* Results */}
      {filtered.length > 0 ? (
        <Stagger className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((calc) => (
            <StaggerItem key={calc.id} className="h-full">
              <CalculatorCard
                id={calc.id}
                name={calc.name}
                description={calc.description}
                category={calc.category}
                onSelect={onSelectCalculator}
              />
            </StaggerItem>
          ))}
        </Stagger>
      ) : (
        <EmptyState
          title="No tools found"
          hint={`Nothing matches “${search.trim()}”. Try another keyword.`}
          actionLabel="Clear search"
          onAction={() => { setSearch(''); setActiveTab('all'); }}
        />
      )}
    </div>
  );
}
