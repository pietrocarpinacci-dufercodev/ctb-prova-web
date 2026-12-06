// Logica senza DOM, testabile con node --test.

export const API_BASE = globalThis.CTB_API_BASE ?? "http://localhost:5000";

export const PRIORITIES = ["low", "medium", "high"];
export const DEFAULT_PRIORITY = "medium";
const PRIORITY_LABELS = { low: "bassa", medium: "media", high: "alta" };

export function priorityLabel(priority) {
  return PRIORITY_LABELS[priority] ?? priority;
}

function checkPriority(priority) {
  if (!PRIORITIES.includes(priority)) {
    throw new Error(`Invalid priority: ${priority}`);
  }
}

export function normalizeTitle(title) {
  return (title ?? "").trim();
}

export function sortTodos(todos) {
  return [...todos].sort((a, b) => Number(a.done) - Number(b.done) || a.id - b.id);
}

export function summary(todos) {
  const open = todos.filter((t) => !t.done).length;
  return `${open} da fare su ${todos.length}`;
}

export async function fetchTodos(fetchImpl = fetch) {
  const response = await fetchImpl(`${API_BASE}/api/todos`);
  if (!response.ok) {
    throw new Error(`errore ${response.status}`);
  }
  return response.json();
}

export async function addTodo(title, priority = DEFAULT_PRIORITY, fetchImpl = fetch) {
  const clean = normalizeTitle(title);
  if (!clean) {
    throw new Error("Il titolo è obbligatorio.");
  }
  checkPriority(priority);
  const response = await fetchImpl(`${API_BASE}/api/todos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: clean, priority }),
  });
  if (!response.ok) {
    throw new Error(`errore ${response.status}`);
  }
  return response.json();
}

export async function markDone(id, fetchImpl = fetch) {
  const response = await fetchImpl(`${API_BASE}/api/todos/${id}/done`, { method: "POST" });
  if (!response.ok) {
    throw new Error(`errore ${response.status}`);
  }
  return response.json();
}

export async function setPriority(id, priority, fetchImpl = fetch) {
  checkPriority(priority);
  const response = await fetchImpl(`${API_BASE}/api/todos/${id}/priority`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ priority }),
  });
  if (!response.ok) {
    throw new Error(`errore ${response.status}`);
  }
  return response.json();
}
