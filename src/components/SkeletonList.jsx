import { memo } from 'react';
import styles from './SkeletonList.module.css';

/*
 * memo — SkeletonItem
 * Receives no props. Memoised so React can reuse the same element instances
 * across the fixed number of skeleton rows without diffing their internals.
 */
const SkeletonItem = memo(() => (
  <li className={styles.item}>
    <span className={styles.badge} />
    <div className={styles.info}>
      <span className={styles.line} style={{ width: '55%' }} />
      <span className={styles.line} style={{ width: '30%' }} />
    </div>
    <span className={styles.amount} />
  </li>
));
SkeletonItem.displayName = 'SkeletonItem';

/*
 * memo — SkeletonList
 * `rows` is a static number (5) passed from ExpenseList, so this component
 * never actually needs to re-render once mounted. memo makes that explicit.
 */
const SkeletonList = memo(({ rows = 5 }) => (
  <ul className={styles.list} aria-busy="true" aria-label="Loading expenses">
    {Array.from({ length: rows }, (_, i) => <SkeletonItem key={i} />)}
  </ul>
));
SkeletonList.displayName = 'SkeletonList';

export default SkeletonList;
