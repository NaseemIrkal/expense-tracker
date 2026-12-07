import { CATEGORIES, inr } from "./Summary.jsx";

export default function ExpenseList({ expenses, filters, setFilters, onEdit, onDelete }) {
  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });

  return (
    <section className="card list">
      <h3>Transactions</h3>

      <div className="filters">
        <input placeholder="Search title..." value={filters.search} onChange={set("search")} />
        <select value={filters.category} onChange={set("category")}>
          <option>All</option>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select value={filters.type} onChange={set("type")}>
          <option value="all">All types</option>
          <option value="expense">Expenses</option>
          <option value="income">Income</option>
        </select>
        <input type="date" value={filters.from} onChange={set("from")} title="From" />
        <input type="date" value={filters.to} onChange={set("to")} title="To" />
      </div>

      {expenses.length === 0 && <p className="muted">No transactions found.</p>}

      <ul>
        {expenses.map((e) => (
          <li key={e._id}>
            <div className="info">
              <strong>{e.title}</strong>
              <small>
                {e.category} · {new Date(e.date).toLocaleDateString("en-IN")}
                {e.note ? ` · ${e.note}` : ""}
              </small>
            </div>
            <span className={`amount ${e.type}`}>
              {e.type === "income" ? "+" : "-"}
              {inr(e.amount)}
            </span>
            <div className="actions">
              <button className="icon" onClick={() => onEdit(e)} title="Edit">
                ✏️
              </button>
              <button className="icon" onClick={() => onDelete(e._id)} title="Delete">
                🗑️
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
