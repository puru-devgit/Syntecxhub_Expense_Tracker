import { useState, useEffect, useCallback, useMemo } from 'react';
import { fetchExpenses, createExpense, removeExpense } from '../services/expenseService';
import { loadExpenses, saveExpenses, loadFilter, saveFilter, EXPENSES_KEY } from '../utils/storage';

const ALL = 'All';

const useExpenses = () => {
  /*
   * useState — expenses
   * Holds the master list of expense objects. Every mutation (add / delete)
   * produces a new array reference so React knows to re-render dependents.
   * Initialised to [] because the real data arrives asynchronously.
   */
  const [expenses,     setExpenses]     = useState([]);

  /*
   * useState — loading
   * True while the initial fetch (or localStorage read) is in progress.
   * Drives the skeleton UI and disables the form submit button.
   */
  const [loading,      setLoading]      = useState(true);

  /*
   * useState — error
   * Null when everything is fine; a string message when a fetch or mutation
   * fails. Consumed by <ErrorBanner> and cleared by dismissError.
   */
  const [error,        setError]        = useState(null);

  /*
   * useState — activeFilter (lazy initialiser)
   * The () => loadFilter() form runs loadFilter exactly once on mount instead
   * of on every render. Restores the last-selected category from localStorage
   * so the filter survives a page refresh.
   */
  const [activeFilter, setActiveFilter] = useState(() => loadFilter());

  // ── Initial load ─────────────────────────────────────────────────────────────
  /*
   * useEffect — data fetching on mount
   * Empty dependency array [] means this runs once after the first render.
   * The `cancelled` flag prevents a stale async callback from calling setState
   * after the component has unmounted (avoids the "can't update unmounted
   * component" warning and potential memory leaks).
   * Strategy: prefer validated localStorage data (instant) over the network
   * fetch (900 ms mock delay) so returning users see their data immediately.
   */
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const cached = loadExpenses();
        if (cached) {
          if (!cancelled) setExpenses(cached);
        } else {
          const data = await fetchExpenses();
          if (!cancelled) {
            setExpenses(data);
            saveExpenses(data);
          }
        }
      } catch (err) {
        if (!cancelled) setError(err.message ?? 'Something went wrong.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    // Cleanup: mark the closure as stale so in-flight callbacks are ignored
    return () => { cancelled = true; };
  }, []);

  // ── Cross-tab sync ────────────────────────────────────────────────────────────
  /*
   * useEffect — storage event listener
   * The browser fires a 'storage' event on every tab *except* the one that
   * wrote the data. This keeps multiple open tabs in sync without polling.
   * Cleanup removes the listener when the hook unmounts to prevent leaks.
   */
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== EXPENSES_KEY) return;
      const updated = loadExpenses();
      if (updated) setExpenses(updated);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // ── Mutations ─────────────────────────────────────────────────────────────────
  /*
   * useCallback — addExpense
   * Stable reference ([] deps) because it only uses setExpenses (stable setter)
   * and the service functions (module-level constants).
   * Passing a stable reference to <ExpenseForm> means the memo-wrapped form
   * does not re-render when unrelated state (loading, error) changes in App.
   */
  const addExpense = useCallback(async (expense) => {
    try {
      const created = await createExpense(expense);
      setExpenses((prev) => {
        const next = [created, ...prev];
        saveExpenses(next);
        return next;
      });
    } catch {
      setError('Failed to add expense. Please try again.');
    }
  }, []);

  /*
   * useCallback — deleteExpense
   * Snapshot is captured BEFORE the optimistic removal so the rollback has
   * the correct pre-delete data. Without this, the rollback would read the
   * already-mutated localStorage and restore the wrong state.
   * Stable reference ([] deps) for the same reason as addExpense.
   */
  const deleteExpense = useCallback(async (id) => {
    const snapshot = loadExpenses() ?? [];

    setExpenses((prev) => {
      const next = prev.filter((e) => e.id !== id);
      saveExpenses(next);
      return next;
    });

    try {
      await removeExpense(id);
    } catch {
      setError('Failed to delete expense. Please try again.');
      setExpenses(snapshot);
      saveExpenses(snapshot);
    }
  }, []);

  /*
   * useCallback — dismissError
   * Trivial setter wrapper. Memoised so <ErrorBanner onDismiss> receives a
   * stable prop and its memo bail-out is never broken by parent re-renders.
   */
  const dismissError = useCallback(() => setError(null), []);

  /*
   * useCallback — setFilter
   * Persists the selection to localStorage in addition to updating state so
   * the chosen filter survives a page refresh (read back via lazy initialiser).
   */
  const setFilter = useCallback((category) => {
    setActiveFilter(category);
    saveFilter(category);
  }, []);

  // ── Derived values ────────────────────────────────────────────────────────────
  /*
   * useMemo — stats
   * Aggregates four summary values from the full expense list.
   * Recomputes only when the `expenses` array reference changes (i.e. after an
   * add or delete), not on every render. Intentionally uses the unfiltered list
   * so the summary always reflects total spending, not just the filtered view.
   */
  const stats = useMemo(() => {
    const count   = expenses.length;
    const total   = expenses.reduce((sum, e) => sum + e.amount, 0);
    const highest = count ? Math.max(...expenses.map((e) => e.amount)) : 0;
    const average = count ? total / count : 0;
    return { count, total, highest, average };
  }, [expenses]);

  /*
   * useMemo — filteredExpenses
   * Returns the full list when activeFilter is 'All' (same reference, no copy),
   * otherwise filters by category. Recomputes only when expenses or the active
   * filter changes — not on loading/error state changes.
   */
  const filteredExpenses = useMemo(
    () => activeFilter === ALL
      ? expenses
      : expenses.filter((e) => e.category === activeFilter),
    [expenses, activeFilter]
  );

  /*
   * useMemo — activeCategories
   * Derives the set of categories that actually exist in the current list.
   * Using Set deduplicates automatically. The filter bar only shows pills for
   * categories that have at least one expense — no dead filters.
   */
  const activeCategories = useMemo(
    () => [...new Set(expenses.map((e) => e.category))],
    [expenses]
  );

  return {
    expenses,
    filteredExpenses,
    activeCategories,
    activeFilter,
    setFilter,
    stats,
    loading,
    error,
    addExpense,
    deleteExpense,
    dismissError,
  };
};

export default useExpenses;
