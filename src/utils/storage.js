const EXPENSES_KEY = 'expense_tracker_expenses';
const FILTER_KEY   = 'expense_tracker_filter';

// Validates a single expense object has the minimum required shape
const isValidExpense = (e) =>
  e !== null &&
  typeof e === 'object' &&
  (typeof e.id === 'number' || typeof e.id === 'string') &&
  typeof e.title === 'string' &&
  typeof e.amount === 'number' && !isNaN(e.amount) &&
  typeof e.category === 'string' &&
  typeof e.date === 'string';

export const loadExpenses = () => {
  try {
    const raw = localStorage.getItem(EXPENSES_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const valid = parsed.filter(isValidExpense);
    // Return null if nothing survived validation so the fetch fallback kicks in
    return valid.length ? valid : null;
  } catch {
    return null;
  }
};

export const saveExpenses = (expenses) => {
  try {
    localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
  } catch {
    // Storage quota exceeded or private-browsing restriction — fail silently
  }
};

export const loadFilter = () => {
  try {
    return localStorage.getItem(FILTER_KEY) ?? 'All';
  } catch {
    return 'All';
  }
};

export const saveFilter = (filter) => {
  try {
    localStorage.setItem(FILTER_KEY, filter);
  } catch {
    // Storage quota exceeded or private-browsing restriction — fail silently
  }
};

export { EXPENSES_KEY };
