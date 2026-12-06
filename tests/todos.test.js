import { test } from "node:test";
import assert from "node:assert/strict";
import { addTodo, DEFAULT_PRIORITY, normalizeTitle, PRIORITY_LABELS, sortTodos, summary } from "../src/todos.js";

test("normalizeTitle toglie gli spazi e gestisce null", () => {
  assert.equal(normalizeTitle("  pane  "), "pane");
  assert.equal(normalizeTitle(null), "");
});

test("sortTodos mette prima le cose da fare, poi per id", () => {
  const sorted = sortTodos([
    { id: 2, title: "b", done: true },
    { id: 3, title: "c", done: false },
    { id: 1, title: "a", done: false },
  ]);
  assert.deepEqual(sorted.map((t) => t.id), [1, 3, 2]);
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

test("addTodo invia il titolo ripulito", async () => {
  let sent;
  const fakeFetch = async (url, options) => {
    sent = { url, body: JSON.parse(options.body) };
    return { ok: true, json: async () => ({ id: 1, title: "pane", done: false }) };
  };
  const todo = await addTodo("  pane ", "medium", fakeFetch);
  assert.equal(sent.body.title, "pane");
  assert.match(sent.url, /\/api\/todos$/);
  assert.equal(todo.id, 1);
});

test("addTodo invia la priorità scelta", async () => {
  let body;
  const fakeFetch = async (url, options) => {
    body = JSON.parse(options.body);
    return { ok: true, json: async () => ({ id: 2, title: "pane", done: false, priority: "high" }) };
  };
  await addTodo("pane", "high", fakeFetch);
  assert.deepEqual(body, { title: "pane", priority: "high" });
});

test("PRIORITY_LABELS mappa le priorità sulle etichette italiane, default media", () => {
  assert.deepEqual(PRIORITY_LABELS, { low: "bassa", medium: "media", high: "alta" });
  assert.equal(DEFAULT_PRIORITY, "medium");
});
