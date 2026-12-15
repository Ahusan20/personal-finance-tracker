import {
  allCategories,
  expenseCategories,
  incomeCategories,
  type TransactionFilterState,
} from '../utils/finance';

type Props = {
  filters: TransactionFilterState;
  showSort?: boolean;
  onChange(next: TransactionFilterState): void;
  onReset(): void;
};

export function TransactionFilters({
  filters,
  showSort = false,
  onChange,
  onReset,
}: Props) {
  const categories =
    filters.type === 'income'
      ? incomeCategories
      : filters.type === 'expense'
        ? expenseCategories
        : allCategories;

  const hasActiveFilters =
    filters.type !== 'all' ||
    filters.category !== '' ||
    filters.from !== '' ||
    filters.to !== '' ||
    (showSort && filters.sort !== 'date_desc');

  return (
    <div className="filter-bar" role="region" aria-label="Transaction filters">
      <div className="filter-field">
        <label htmlFor="filter-type">Type</label>
        <select
          id="filter-type"
          value={filters.type}
          onChange={(event) => {
            const nextType = event.target.value as TransactionFilterState['type'];
            const nextAllowed: readonly string[] =
              nextType === 'income'
                ? incomeCategories
                : nextType === 'expense'
                  ? expenseCategories
                  : allCategories;
            onChange({
              ...filters,
              type: nextType,
              category: nextAllowed.includes(filters.category) ? filters.category : '',
            });
          }}
        >
          <option value="all">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expenses</option>
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="filter-category">Category</label>
        <select
          id="filter-category"
          value={filters.category}
          onChange={(event) =>
            onChange({ ...filters, category: event.target.value })
          }
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="filter-from">From</label>
        <input
          id="filter-from"
          type="date"
          value={filters.from}
          onChange={(event) => onChange({ ...filters, from: event.target.value })}
        />
      </div>

      <div className="filter-field">
        <label htmlFor="filter-to">To</label>
        <input
          id="filter-to"
          type="date"
          value={filters.to}
          onChange={(event) => onChange({ ...filters, to: event.target.value })}
        />
      </div>

      {showSort && (
        <div className="filter-field">
          <label htmlFor="filter-sort">Sort</label>
          <select
            id="filter-sort"
            value={filters.sort}
            onChange={(event) =>
              onChange({
                ...filters,
                sort: event.target.value as TransactionFilterState['sort'],
              })
            }
          >
            <option value="date_desc">Newest first</option>
            <option value="date_asc">Oldest first</option>
          </select>
        </div>
      )}

      {hasActiveFilters && (
        <button type="button" className="filter-reset" onClick={onReset}>
          Reset filters
        </button>
      )}
    </div>
  );
}
