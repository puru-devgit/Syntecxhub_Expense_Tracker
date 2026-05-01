import { memo, useCallback } from 'react';
import { CATEGORY_COLORS } from '../utils/categories';
import styles from './CategoryFilter.module.css';

const ALL = 'All';

const CategoryFilter = ({ categories, activeFilter, onFilter }) => {
  /*
   * useCallback — handleClick
   * Must be declared before any early return to satisfy Rules of Hooks.
   * Uses a data-attribute (data-cat) on each button instead of an inline
   * arrow per pill — one stable handler shared across all pills.
   * Depends on [onFilter] which is stable (useCallback [] in the hook),
   * so this callback is effectively created once for the app's lifetime.
   */
  const handleClick = useCallback((e) => {
    const cat = e.currentTarget.dataset.cat;
    if (cat) onFilter(cat);
  }, [onFilter]);

  if (!categories.length) return null;

  const pills = [ALL, ...categories];

  return (
    <div className={styles.bar} role="group" aria-label="Filter by category">
      {pills.map((cat) => {
        const isActive = activeFilter === cat;
        const color    = cat === ALL ? 'var(--clr-primary)' : (CATEGORY_COLORS[cat] ?? '#64748b');

        return (
          <button
            key={cat}
            data-cat={cat}
            className={`${styles.pill} ${isActive ? styles.active : ''}`}
            style={isActive
              ? { background: color, borderColor: color }
              : { borderColor: color, color }
            }
            onClick={handleClick}
            aria-pressed={isActive}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
};

const MemoCategoryFilter = memo(CategoryFilter);
MemoCategoryFilter.displayName = 'CategoryFilter';
export default MemoCategoryFilter;
