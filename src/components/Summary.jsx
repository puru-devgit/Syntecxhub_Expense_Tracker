import { memo } from 'react';
import formatCurrency from '../utils/formatCurrency';
import styles from './Summary.module.css';

/*
 * CARDS config — defined at module level so it is never recreated on renders.
 * Adding a new stat card is a one-line change here, not a JSX edit.
 */
const CARDS = [
  { key: 'total',   label: 'Total Spent',     format: formatCurrency },
  { key: 'count',   label: 'Transactions',    format: (n) => n       },
  { key: 'highest', label: 'Highest Expense', format: formatCurrency },
  { key: 'average', label: 'Average Expense', format: formatCurrency },
];

/*
 * memo — Summary
 * stats is a new object reference only when expenses change (useMemo in hook).
 * loading changes on fetch start/end. Both are the only valid reasons to
 * re-render this component, and memo ensures exactly that.
 */
const Summary = ({ stats, loading }) => (
  <section className={styles.grid}>
    {CARDS.map(({ key, label, format }) => (
      <div key={key} className={`${styles.card} ${loading ? styles.pulse : ''}`}>
        <span className={styles.label}>{label}</span>
        <span className={styles.value}>
          {loading ? '—' : format(stats[key])}
        </span>
      </div>
    ))}
  </section>
);

const MemoSummary = memo(Summary);
MemoSummary.displayName = 'Summary';
export default MemoSummary;
