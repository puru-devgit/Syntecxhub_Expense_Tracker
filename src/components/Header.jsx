import { memo } from 'react';
import styles from './Header.module.css';

/*
 * memo — Header
 * Receives no props, so it renders exactly once for the lifetime of the app.
 * memo makes this guarantee explicit and prevents re-renders triggered by
 * parent (App) state changes.
 */
const Header = () => (
  <header className={styles.header}>
    <div className={styles.icon}>💸</div>
    <div>
      <h1 className={styles.title}>Expense Tracker</h1>
      <p className={styles.subtitle}>Track your spending with ease</p>
    </div>
  </header>
);

const MemoHeader = memo(Header);
MemoHeader.displayName = 'Header';
export default MemoHeader;
