import { memo, useState, useCallback } from 'react';
import { CATEGORY_COLORS } from '../utils/categories';
import formatCurrency from '../utils/formatCurrency';
import formatDate from '../utils/formatDate';
import styles from './ExpenseList.module.css';

const REMOVE_ANIMATION_MS = 280;

const ExpenseItem = ({ expense, onDelete }) => {
  /*
   * useState — removing
   * Local flag that triggers the CSS exit animation (slide + fade + collapse).
   * Set to true on click; the actual onDelete call is deferred by
   * REMOVE_ANIMATION_MS so the animation completes before React unmounts
   * the row. Using local state (not parent state) keeps the animation
   * isolated to this row — other rows are unaffected.
   */
  const [removing, setRemoving] = useState(false);

  /*
   * useCallback — handleDelete
   * Depends on [removing, expense.id, onDelete]. The `removing` guard prevents
   * a second click from firing a duplicate delete during the animation window.
   * onDelete is stable (useCallback [] in the hook) so this callback is only
   * recreated if the expense id changes, which never happens in practice.
   */
  const handleDelete = useCallback(() => {
    if (removing) return;
    setRemoving(true);
    setTimeout(() => onDelete(expense.id), REMOVE_ANIMATION_MS);
  }, [removing, expense.id, onDelete]);

  return (
    <li className={`${styles.item} ${removing ? styles.removing : ''}`}>
      <span
        className={styles.badge}
        style={{ background: CATEGORY_COLORS[expense.category] ?? '#64748b' }}
      >
        {expense.category}
      </span>

      <div className={styles.info}>
        <span className={styles.title}>{expense.title}</span>
        <span className={styles.date}>{formatDate(expense.date)}</span>
      </div>

      <span className={styles.amount}>{formatCurrency(expense.amount)}</span>

      <button
        className={`${styles.delete} ${removing ? styles.deleting : ''}`}
        onClick={handleDelete}
        disabled={removing}
        aria-label={removing ? 'Deleting…' : `Delete ${expense.title}`}
      >
        {removing ? '…' : '✕'}
      </button>
    </li>
  );
};

const MemoExpenseItem = memo(ExpenseItem);
MemoExpenseItem.displayName = 'ExpenseItem';
export default MemoExpenseItem;
