import { memo } from 'react';
import ExpenseItem from './ExpenseItem';
import SkeletonList from './SkeletonList';
import styles from './ExpenseList.module.css';

/*
 * memo — ExpenseList
 * Re-renders only when expenses, filteredExpenses, activeFilter, loading, or
 * onDelete change. Prevents the list from re-rendering when unrelated App
 * state (e.g. error banner appearing) changes.
 */
const ExpenseList = ({ expenses, filteredExpenses, activeFilter, loading, onDelete }) => (
  <section className={styles.card}>
    <h2 className={styles.heading}>
      {activeFilter === 'All' ? 'Expenses' : activeFilter}
      {!loading && filteredExpenses.length > 0 && (
        <span className={styles.count}>{filteredExpenses.length}</span>
      )}
    </h2>

    {loading ? (
      // Show skeleton rows while data is being fetched
      <SkeletonList rows={5} />
    ) : filteredExpenses.length === 0 && expenses.length === 0 ? (
      // No expenses exist at all
      <div className={styles.empty}>
        <span>🧾</span>
        <p>No expenses yet. Add one above!</p>
      </div>
    ) : filteredExpenses.length === 0 ? (
      // Expenses exist but none match the active filter
      <div className={styles.empty}>
        <span>🔍</span>
        <p>No <strong>{activeFilter}</strong> expenses found.</p>
      </div>
    ) : (
      <ul className={styles.list}>
        {filteredExpenses.map((expense) => (
          <ExpenseItem key={expense.id} expense={expense} onDelete={onDelete} />
        ))}
      </ul>
    )}
  </section>
);

const MemoExpenseList = memo(ExpenseList);
MemoExpenseList.displayName = 'ExpenseList';
export default MemoExpenseList;
