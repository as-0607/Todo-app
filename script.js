const STORAGE_KEY = "focus-list-tasks";
const form = document.querySelector("#add-form");
const input = document.querySelector("#task-input");
const list = document.querySelector("#task-list");
const emptyState = document.querySelector("#empty-state");
const summary = document.querySelector("#task-summary");
const clearCompleted = document.querySelector("#clear-completed");
const progressRing = document.querySelector(".progress-ring");
const progressValue = document.querySelector("#progress-value");
const taskTemplate = document.querySelector("#task-template");

let tasks = loadTasks();

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function render() {
  const completed = tasks.filter((task) => task.done).length;
  const remaining = tasks.length - completed;
  const percent = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;
  const visibleTasks = [...tasks].sort(
    (a, b) => Number(a.done) - Number(b.done),
  );

  list.replaceChildren(...visibleTasks.map(createTask));
  emptyState.hidden = tasks.length > 0;
  clearCompleted.hidden = completed === 0;
  summary.textContent =
    tasks.length === 0
      ? "No tasks yet"
      : `${remaining} ${remaining === 1 ? "task" : "tasks"} remaining · ${completed} completed`;
  progressRing.style.setProperty("--progress", `${percent * 3.6}deg`);
  progressValue.textContent = `${percent}%`;
  saveTasks();
}

function createTask(task) {
  const item = taskTemplate.content.firstElementChild.cloneNode(true);
  const checkbox = item.querySelector(".task-toggle");
  const label = item.querySelector(".task-name");
  const remove = item.querySelector(".delete-button");

  item.classList.toggle("done", task.done);
  checkbox.checked = task.done;
  checkbox.setAttribute(
    "aria-label",
    `Mark ${task.text} as ${task.done ? "incomplete" : "complete"}`,
  );
  label.textContent = task.text;
  remove.setAttribute("aria-label", `Delete ${task.text}`);

  checkbox.addEventListener("change", () => {
    tasks = tasks.map((item) =>
      item.id === task.id ? { ...item, done: checkbox.checked } : item,
    );
    render();
  });

  remove.addEventListener("click", () => {
    tasks = tasks.filter((item) => item.id !== task.id);
    render();
  });

  return item;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  tasks.unshift({ id: crypto.randomUUID(), text, done: false });
  input.value = "";
  render();
  input.focus();
});

clearCompleted.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.done);
  render();
});

document.querySelector("#today").textContent = new Intl.DateTimeFormat(
  undefined,
  {
    weekday: "long",
    month: "long",
    day: "numeric",
  },
).format(new Date());

render();
