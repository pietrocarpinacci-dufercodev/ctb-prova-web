import { test } from "node:test";
import assert from "node:assert/strict";
import { addTodo, normalizeTitle, priorityLabel, sortTodos, summary } from "../src/todos.js";

test("normalizeTitle toglie gli spazi e gestisce null", () => {
  assert.equal(normalizeTitle("  pane  "), "pane");
  assert.equal(normalizeTitle(null), "");
});

test("sortTodos mette prima le cose da fare, poi per priorità alta → bassa, poi per id", () => {
  const sorted = sortTodos([
    { id: 1, title: "a", done: true, priority: "high" },
    { id: 2, title: "b", done: false, priority: "low" },
    { id: 3, title: "c", done: false, priority: "medium" },
    { id: 4, title: "d", done: false, priority: "high" },
    { id: 5, title: "e", done: false, priority: "medium" },
    { id: 6, title: "f", done: true, priority: "low" },
    { id: 7, title: "g", done: true, priority: "high" },
  ]);
  assert.deepEqual(sorted.map((t) => t.id), [4, 3, 5, 2, 1, 7, 6]);
});

test("priorityLabel traduce i valori dell'API", () => {
  assert.equal(priorityLabel("low"), "bassa");
  assert.equal(priorityLabel("medium"), "media");
  assert.equal(priorityLabel("high"), "alta");
});

test("summary conta le cose ancora da fare", () => {
  assert.equal(summary([{ done: false }, { done: true }]), "1 da fare su 2");
});

test("addTodo rifiuta un titolo vuoto senza chiamare l'API", async () => {
  let called = false;
  const fakeFetch = async () => {
    called = true;
  };
  await assert.rejects(addTodo("   ", "medium", fakeFetch), /obbligatorio/);
  assert.equal(called, false);
});

test("addTodo invia il titolo ripulito e la priorità scelta", async () => {
  let sent;
  const fakeFetch = async (url, options) => {
    sent = { url, body: JSON.parse(options.body) };
    return { ok: true, json: async () => ({ id: 1, title: "pane", done: false, priority: "high" }) };
  };
  const todo = await addTodo("  pane ", "high", fakeFetch);
  assert.deepEqual(sent.body, { title: "pane", priority: "high" });
  assert.match(sent.url, /\/api\/todos$/);
  assert.equal(todo.id, 1);
});
