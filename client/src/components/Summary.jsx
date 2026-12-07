export const CATEGORIES = [
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Entertainment",
  "Health",
  "Education",
  "Other",
];

export const inr = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(n || 0);

export default function Summary({ summary }) {
  if (!summary) return null;
  const max = Math.max(...summary.byCategory.map((c) => c.total), 1);
  const maxMonth = Math.max(...summary.monthly.map((m) => m.total), 1);
  const monthName = (m) => new Date(2000, m - 1, 1).toLocaleString("en", { month: "short" });

  return (
    <section className="summary">
      <div className="stats">
        <div className="card stat income">
          <span>Income</span>
          <strong>{inr(summary.income)}</strong>
        </div>
        <div className="card stat expense">
          <span>Expenses</span>
          <strong>{inr(summary.expense)}</strong>
        </div>
        <div className={`card stat ${summary.balance >= 0 ? "income" : "expense"}`}>
          <span>Balance</span>
          <strong>{inr(summary.balance)}</strong>
        </div>
      </div>

      <div className="charts">
        <div className="card">
          <h3>Spending by category</h3>
          {summary.byCategory.length === 0 && <p className="muted">No expenses yet.</p>}
          {summary.byCategory.map((c) => (
            <div className="bar-row" key={c.category}>
              <span className="bar-label">{c.category}</span>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${(c.total / max) * 100}%` }} />
              </div>
              <span className="bar-value">{inr(c.total)}</span>
            </div>
          ))}
        </div>

        <div className="card">
          <h3>Last 6 months</h3>
          {summary.monthly.length === 0 && <p className="muted">No data yet.</p>}
          <div className="columns">
            {summary.monthly.map((m) => (
              <div className="col" key={`${m.year}-${m.month}`}>
                <div className="col-bar" style={{ height: `${(m.total / maxMonth) * 100}%` }} title={inr(m.total)} />
                <span>{monthName(m.month)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
