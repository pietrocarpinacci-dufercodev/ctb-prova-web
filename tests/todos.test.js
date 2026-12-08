import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_PRIORITY, PRIORITIES, addTodo, normalizeTitle, sortTodos, summary } from "../src/todos.js";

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
  await assert.rejects(addTodo("   ", undefined, fakeFetch), /obbligatorio/);
  assert.equal(called, false);
});

test("addTodo invia il titolo ripulito", async () => {
  let sent;
  const fakeFetch = async (url, options) => {
    sent = { url, body: JSON.parse(options.body) };
    return { ok: true, json: async () => ({ id: 1, title: "pane", done: false }) };
  };
  const todo = await addTodo("  pane ", undefined, fakeFetch);
  assert.equal(sent.body.title, "pane");
  assert.match(sent.url, /\/api\/todos$/);
  assert.equal(todo.id, 1);
});

test("PRIORITIES elenca i valori ammessi dall'API, default media", () => {
  assert.deepEqual(PRIORITIES, ["bassa", "media", "alta"]);
  assert.equal(DEFAULT_PRIORITY, "media");
});

test("addTodo invia la priorità scelta", async () => {
  let body;
  const fakeFetch = async (url, options) => {
    body = JSON.parse(options.body);
    return { ok: true, json: async () => ({ id: 1, title: "pane", done: false, priority: "alta" }) };
  };
  await addTodo("pane", "alta", fakeFetch);
  assert.deepEqual(body, { title: "pane", priority: "alta" });
});

test("addTodo senza priorità invia media", async () => {
  let body;
  const fakeFetch = async (url, options) => {
    body = JSON.parse(options.body);
    return { ok: true, json: async () => ({ id: 1, title: "pane", done: false, priority: "media" }) };
  };
  await addTodo("pane", undefined, fakeFetch);
  assert.equal(body.priority, "media");
});
