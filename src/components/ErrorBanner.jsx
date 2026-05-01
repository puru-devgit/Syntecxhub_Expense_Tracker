import { memo } from 'react';
import styles from './ErrorBanner.module.css';

/*
 * memo — ErrorBanner
 * Only re-renders when `message` or `onDismiss` changes. onDismiss is stable
 * (useCallback [] in the hook) so this component re-renders only when a new
 * error arrives or is cleared — not on every App render.
 */
const ErrorBanner = ({ message, onDismiss }) => (
  <div className={styles.banner} role="alert">
    <span className={styles.icon}>⚠️</span>
    <p className={styles.message}>{message}</p>
    {onDismiss && (
      <button className={styles.close} onClick={onDismiss} aria-label="Dismiss error">
        ✕
      </button>
    )}
  </div>
);

const MemoErrorBanner = memo(ErrorBanner);
MemoErrorBanner.displayName = 'ErrorBanner';
export default MemoErrorBanner;
