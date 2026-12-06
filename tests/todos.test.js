import { test } from "node:test";
import assert from "node:assert/strict";
import { addTodo, normalizeTitle, priorityLabel, setPriority, sortTodos, summary } from "../src/todos.js";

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

test("addTodo invia la priorità scelta e usa medium come default", async () => {
  const bodies = [];
  const fakeFetch = async (url, options) => {
    bodies.push(JSON.parse(options.body));
    return { ok: true, json: async () => ({}) };
  };
  await addTodo("pane", "high", fakeFetch);
  await addTodo("latte", undefined, fakeFetch);
  assert.deepEqual(bodies.map((b) => b.priority), ["high", "medium"]);
});

test("addTodo rifiuta una priorità non valida senza chiamare l'API", async () => {
  let called = false;
  const fakeFetch = async () => {
    called = true;
  };
  await assert.rejects(addTodo("pane", "urgent", fakeFetch), /priority/i);
  assert.equal(called, false);
});

test("priorityLabel restituisce le etichette italiane", () => {
  assert.deepEqual(["low", "medium", "high"].map(priorityLabel), ["bassa", "media", "alta"]);
});

test("setPriority chiama PUT /api/todos/{id}/priority", async () => {
  let sent;
  const fakeFetch = async (url, options) => {
    sent = { url, method: options.method, body: JSON.parse(options.body) };
    return { ok: true, json: async () => ({ id: 7, priority: "low" }) };
  };
  const todo = await setPriority(7, "low", fakeFetch);
  assert.match(sent.url, /\/api\/todos\/7\/priority$/);
  assert.equal(sent.method, "PUT");
  assert.deepEqual(sent.body, { priority: "low" });
  assert.equal(todo.priority, "low");
});

test("setPriority rifiuta una priorità non valida senza chiamare l'API", async () => {
  let called = false;
  const fakeFetch = async () => {
    called = true;
  };
  await assert.rejects(setPriority(7, "", fakeFetch), /priority/i);
  assert.equal(called, false);
});
