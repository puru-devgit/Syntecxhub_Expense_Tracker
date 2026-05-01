import useExpenses from './hooks/useExpenses';
import Header from './components/Header';
import ExpenseForm from './components/ExpenseForm';
import Summary from './components/Summary';
import CategoryFilter from './components/CategoryFilter';
import ExpenseList from './components/ExpenseList';
import ErrorBanner from './components/ErrorBanner';
import styles from './App.module.css';

const App = () => {
  const {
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
  } = useExpenses();

  return (
    <div className={styles.wrapper}>
      <Header />
      <Summary stats={stats} loading={loading} />
      {error && <ErrorBanner message={error} onDismiss={dismissError} />}
      <ExpenseForm onAdd={addExpense} disabled={loading} />
      <CategoryFilter
        categories={activeCategories}
        activeFilter={activeFilter}
        onFilter={setFilter}
      />
      <ExpenseList
        expenses={expenses}
        filteredExpenses={filteredExpenses}
        activeFilter={activeFilter}
        loading={loading}
        onDelete={deleteExpense}
      />
    </div>
  );
};

export default App;
