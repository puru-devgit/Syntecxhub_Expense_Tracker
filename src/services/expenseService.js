const MOCK_DELAY = 900;
const ENDPOINT   = `${import.meta.env.VITE_API_BASE}/expenses.json`;

const delay = (ms) => new Promise((res) => setTimeout(res, ms));

/**
 * Simulates GET /expenses
 * Fetches seed data from the static JSON file with an artificial delay.
 * Throws an Error so callers can handle the error state.
 */
export const fetchExpenses = async () => {
  await delay(MOCK_DELAY);

  const res = await fetch(ENDPOINT);
  if (!res.ok) throw new Error(`Failed to load expenses (HTTP ${res.status})`);

  const data = await res.json();
  return data;
};

/**
 * Simulates POST /expenses
 * In a real API this would persist to a server; here it just resolves the item.
 */
export const createExpense = async (expense) => {
  await delay(MOCK_DELAY / 3);
  return expense;
};

/**
 * Simulates DELETE /expenses/:id
 * Resolves with the deleted id so the caller can filter state.
 */
export const removeExpense = async (id) => {
  await delay(MOCK_DELAY / 3);
  return id;
};
