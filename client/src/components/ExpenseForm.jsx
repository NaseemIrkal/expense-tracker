import { useState } from "react";
import { CATEGORIES } from "./Summary.jsx";

const today = () => new Date().toISOString().slice(0, 10);

export default function ExpenseForm({ editing, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: editing?.title || "",
    amount: editing?.amount || "",
    category: editing?.category || "Food",
    type: editing?.type || "expense",
    date: editing?.date ? editing.date.slice(0, 10) : today(),
    note: editing?.note || "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (Number(form.amount) <= 0) return setError("Amount must be greater than 0");
    setSaving(true);
    try {
      await onSave({ ...form, amount: Number(form.amount) });
      if (!editing) setForm({ ...form, title: "", amount: "", note: "" });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card form" onSubmit={submit}>
      <h3>{editing ? "Edit entry" : "Add entry"}</h3>
      {error && <div className="alert">{error}</div>}

      <div className="toggle">
        {["expense", "income"].map((t) => (
          <button
            type="button"
            key={t}
            className={form.type === t ? `active ${t}` : ""}
            onClick={() => setForm({ ...form, type: t })}
          >
            {t === "expense" ? "Expense" : "Income"}
          </button>
        ))}
      </div>

      <input name="title" placeholder="Title (e.g. Lunch)" value={form.title} onChange={change} maxLength={100} required />
      <input name="amount" type="number" step="0.01" min="0.01" placeholder="Amount (₹)" value={form.amount} onChange={change} required />
      <select name="category" value={form.category} onChange={change}>
        {CATEGORIES.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <input name="date" type="date" value={form.date} onChange={change} required />
      <input name="note" placeholder="Note (optional)" value={form.note} onChange={change} maxLength={300} />

      <div className="row">
        <button className="btn" disabled={saving}>
          {saving ? "Saving..." : editing ? "Update" : "Add"}
        </button>
        {editing && (
          <button type="button" className="btn ghost" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
