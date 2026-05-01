import { useState, useRef, useEffect, useCallback, memo } from 'react';
import { CATEGORIES } from '../utils/categories';
import styles from './ExpenseForm.module.css';

const EMPTY_FORM = { title: '', amount: '', category: 'Food', date: '' };

/*
 * Pure validation function defined at module level so it is never recreated
 * on re-renders. Takes the form object and returns a map of field → message.
 */
const validate = (f) => {
  const errors = {};
  if (!f.title.trim())            errors.title  = 'Title is required.';
  if (!f.amount || f.amount <= 0) errors.amount = 'Enter a valid amount.';
  if (!f.date)                    errors.date   = 'Date is required.';
  return errors;
};

const ExpenseForm = ({ onAdd, disabled = false }) => {
  /*
   * useState — form
   * Tracks all four controlled input values as a single object.
   * Resetting to EMPTY_FORM after a successful submit clears every field in
   * one setState call instead of four.
   */
  const [form,   setForm]   = useState(EMPTY_FORM);

  /*
   * useState — errors
   * Per-field validation messages. Stored as an object so each field can show
   * its own error independently. Cleared field-by-field as the user types.
   */
  const [errors, setErrors] = useState({});

  /*
   * useRef — field refs (titleRef, amountRef, categoryRef, dateRef)
   * Refs hold a direct reference to each DOM input/select without causing
   * re-renders when the value changes (unlike state). Used exclusively for
   * imperative focus management — not for reading input values.
   * Order matches the natural tab sequence of the form.
   */
  const titleRef    = useRef(null);
  const amountRef   = useRef(null);
  const categoryRef = useRef(null);
  const dateRef     = useRef(null);

  /*
   * useEffect — auto-focus on mount
   * Runs once after the first render ([] deps). Focuses the title field so
   * the user can start typing immediately without clicking.
   * Optional chaining (?.) guards against the element not yet being in the DOM.
   */
  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  /*
   * useEffect — re-focus when loading clears
   * Runs whenever `disabled` changes. When the initial data fetch completes,
   * `disabled` flips from true → false and this effect fires, returning focus
   * to the title field so keyboard users don't have to click to start.
   */
  useEffect(() => {
    if (!disabled) titleRef.current?.focus();
  }, [disabled]);

  /*
   * useCallback — handleChange
   * Stable reference ([] deps) because it only closes over stable setters.
   * Shared across all four inputs via the `name` attribute — one handler
   * instead of four. Clears the per-field error as the user corrects it.
   */
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev)   => ({ ...prev, [name]: value     }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  }, []);

  /*
   * useCallback — handleKeyDown
   * Intercepts Enter key presses to advance focus through the field sequence
   * instead of submitting the form mid-way. The sequence array is defined
   * inside the callback so it always references the current refs (which never
   * change identity, so this is safe with [] deps).
   */
  const handleKeyDown = useCallback((e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const sequence = [titleRef, amountRef, categoryRef, dateRef];
    const idx  = sequence.findIndex((r) => r.current === e.target);
    const next = sequence[idx + 1];
    next?.current?.focus();
  }, []);

  /*
   * useCallback — handleSubmit
   * Depends on [form, onAdd]: recreated when the user types (form changes) or
   * when the parent passes a new onAdd reference (it won't — onAdd is stable
   * from useCallback in the hook, but listed for correctness).
   * On validation failure: sets errors AND focuses the first broken field so
   * the user lands exactly where the problem is.
   * On success: resets form state, clears errors, returns focus to title.
   */
  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    const errs = validate(form);

    if (Object.keys(errs).length) {
      setErrors(errs);
      if (errs.title)  { titleRef.current?.focus();  return; }
      if (errs.amount) { amountRef.current?.focus(); return; }
      if (errs.date)   { dateRef.current?.focus();   return; }
      return;
    }

    onAdd({ ...form, amount: parseFloat(form.amount), id: Date.now() });
    setForm(EMPTY_FORM);
    setErrors({});
    titleRef.current?.focus();
  }, [form, onAdd]);

  return (
    <section className={styles.card}>
      <h2 className={styles.heading}>Add Expense</h2>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>

        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="title">Title</label>
            <input
              ref={titleRef}
              id="title"
              name="title"
              type="text"
              placeholder="e.g. Grocery run"
              value={form.title}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              aria-invalid={!!errors.title}
            />
            {errors.title && <span className={styles.error}>{errors.title}</span>}
          </div>

          <div className={styles.field}>
            <label htmlFor="amount">Amount ($)</label>
            <input
              ref={amountRef}
              id="amount"
              name="amount"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={form.amount}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              aria-invalid={!!errors.amount}
            />
            {errors.amount && <span className={styles.error}>{errors.amount}</span>}
          </div>
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="category">Category</label>
            <select
              ref={categoryRef}
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
            >
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>

          <div className={styles.field}>
            <label htmlFor="date">Date</label>
            <input
              ref={dateRef}
              id="date"
              name="date"
              type="date"
              value={form.date}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              aria-invalid={!!errors.date}
            />
            {errors.date && <span className={styles.error}>{errors.date}</span>}
          </div>
        </div>

        <button type="submit" className={styles.btn} disabled={disabled}>
          {disabled ? 'Loading…' : '+ Add Expense'}
        </button>
      </form>
    </section>
  );
};

const MemoExpenseForm = memo(ExpenseForm);
MemoExpenseForm.displayName = 'ExpenseForm';
export default MemoExpenseForm;
