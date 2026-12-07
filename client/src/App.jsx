import { useEffect, useState } from "react";
import { api, getToken, setToken, clearToken } from "./api";
import AuthForm from "./components/AuthForm.jsx";
import Summary from "./components/Summary.jsx";
import ExpenseForm from "./components/ExpenseForm.jsx";
import ExpenseList from "./components/ExpenseList.jsx";

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(!!getToken());
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [filters, setFilters] = useState({ category: "All", type: "all", search: "", from: "", to: "" });
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");

  const logout = () => {
    clearToken();
    setUser(null);
    setExpenses([]);
    setSummary(null);
  };

  // Restore session
  useEffect(() => {
    if (!getToken()) return;
    api
      .me()
      .then(setUser)
      .catch(() => clearToken())
      .finally(() => setChecking(false));
  }, []);

  const refresh = async (f = filters) => {
    try {
      setError("");
      const [list, sum] = await Promise.all([api.list(f), api.summary()]);
      setExpenses(list);
      setSummary(sum);
    } catch (err) {
      if (err.status === 401) return logout();
      setError(err.message);
    }
  };

  useEffect(() => {
    if (user) refresh(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, filters]);

  const handleAuth = (data) => {
    setToken(data.token);
    setUser(data.user);
  };

  const handleSave = async (payload) => {
    if (editing) {
      await api.update(editing._id, payload);
      setEditing(null);
    } else {
      await api.create(payload);
    }
    await refresh();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this entry?")) return;
    await api.remove(id);
    await refresh();
  };

  if (checking) return <div className="center">Loading...</div>;
  if (!user) return <AuthForm onAuth={handleAuth} />;

  return (
    <div className="container">
      <header className="topbar">
        <h1>💸 Expense Tracker</h1>
        <div className="user">
          <span>Hi, {user.name}</span>
          <button className="btn ghost" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      {error && <div className="alert">{error}</div>}

      <Summary summary={summary} />

      <div className="grid">
        <ExpenseForm
          key={editing?._id || "new"}
          editing={editing}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />
        <ExpenseList
          expenses={expenses}
          filters={filters}
          setFilters={setFilters}
          onEdit={setEditing}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}
