import { addTodo, DEFAULT_PRIORITY, fetchTodos, markDone, PRIORITY_LABELS, sortTodos, summary } from "./todos.js";

const list = document.querySelector("#todos");
const form = document.querySelector("#new-todo");
const input = document.querySelector("#title");
const priority = document.querySelector("#priority");
const error = document.querySelector("#error");

function showError(message) {
  error.textContent = message;
  error.hidden = !message;
}

function render(todos) {
  list.replaceChildren(
    ...sortTodos(todos).map((todo) => {
      const item = document.createElement("li");
      item.className = todo.done ? "done" : "";
      const label = document.createElement("span");
      label.textContent = todo.title;
      const badge = document.createElement("span");
      badge.className = `priority priority-${todo.priority}`;
      badge.textContent = PRIORITY_LABELS[todo.priority] ?? todo.priority;
      label.append(" ", badge);
      item.append(label);
      if (!todo.done) {
        const button = document.createElement("button");
        button.textContent = "Fatto";
        button.addEventListener("click", () => run(() => markDone(todo.id)));
        item.append(button);
      }
      return item;
    }),
  );
  document.title = `Cose da fare (${summary(todos)})`;
}

async function run(action) {
  try {
    showError("");
    await action();
    render(await fetchTodos());
  } catch (e) {
    showError(e.message);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  run(async () => {
    await addTodo(input.value, priority.value);
    input.value = "";
    priority.value = DEFAULT_PRIORITY;
  });
});

priority.append(...Object.entries(PRIORITY_LABELS).map(([value, text]) => new Option(text, value)));
priority.value = DEFAULT_PRIORITY;

run(async () => {});
