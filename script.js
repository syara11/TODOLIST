/* ==========================================================
   To-Do App — script.js
  Structure:
  1. State & Storage      -> read/write localStorage
  2. Data logic           -> addTask, deleteTask, editTask, etc.
  3. Rendering            -> render() redraws the UI from state
  4. Event listeners      -> event delegation on #task-list
   ========================================================== */

// ---------- 1. STATE & STORAGE ----------
const STORAGE_KEY = "todo-app-tasks";

/**
 * Get the task list from localStorage.
 * If it does not exist or is invalid, return an empty array.
 */
function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error("Failed to read localStorage:", err);
    return [];
  }
}

/**
 * Save the task array to localStorage.
 */
function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// State aplikasi di memori (source of truth saat runtime)
let tasks = loadTasks();
let currentFilter = "all"; // 'all' | 'pending' | 'completed'

// ---------- 2. DATA LOGIC ----------

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  tasks.push({
    id: generateId(),
    text: trimmed,
    completed: false,
    createdAt: Date.now(),
  });

  saveTasks(tasks);
  render();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks(tasks);
  render();
}

function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;
  task.completed = !task.completed;
  saveTasks(tasks);
  render();
}

function editTaskText(id, newText) {
  const trimmed = newText.trim();
  const task = tasks.find((t) => t.id === id);
  if (!task) return;

  // If the edited text is empty, cancel the edit.
  if (!trimmed) {
    render();
    return;
  }

  task.text = trimmed;
  saveTasks(tasks);
  render();
}

function clearCompleted() {
  tasks = tasks.filter((t) => !t.completed);
  saveTasks(tasks);
  render();
}

function getFilteredTasks() {
  if (currentFilter === "pending") return tasks.filter((t) => !t.completed);
  if (currentFilter === "completed") return tasks.filter((t) => t.completed);
  return tasks;
}

// ---------- 3. RENDERING ----------

const taskListEl = document.getElementById("task-list");
const emptyStateEl = document.getElementById("empty-state");
const taskCountEl = document.getElementById("task-count");
const template = document.getElementById("task-item-template");

function render() {
  const filtered = getFilteredTasks();
  taskListEl.innerHTML = "";

  filtered.forEach((task) => {
    const node = template.content.cloneNode(true);
    const li = node.querySelector(".task-item");
    const checkbox = node.querySelector(".task-checkbox");
    const textEl = node.querySelector(".task-text");
    const editInput = node.querySelector(".task-edit-input");

    li.dataset.id = task.id;
    checkbox.checked = task.completed;
    textEl.textContent = task.text;
    editInput.value = task.text;

    if (task.completed) li.classList.add("completed");

    taskListEl.appendChild(node);
  });

  // Empty state
  emptyStateEl.style.display = filtered.length === 0 ? "block" : "none";

  // Counter (number of pending tasks)
  const pendingCount = tasks.filter((t) => !t.completed).length;
  taskCountEl.textContent = `${pendingCount} of ${tasks.length} tasks pending`;
}

function enterEditMode(li) {
  const textEl = li.querySelector(".task-text");
  const editInput = li.querySelector(".task-edit-input");
  const editBtn = li.querySelector(".edit-btn");
  const saveBtn = li.querySelector(".save-btn");

  textEl.style.display = "none";
  editInput.style.display = "block";
  editBtn.style.display = "none";
  saveBtn.style.display = "inline-flex";

  editInput.focus();
  editInput.setSelectionRange(editInput.value.length, editInput.value.length);
}

function exitEditModeAndSave(li) {
  const id = li.dataset.id;
  const editInput = li.querySelector(".task-edit-input");
  editTaskText(id, editInput.value);
}

// ---------- 4. EVENT LISTENERS ----------

// Add a task through the form (the Enter key also works).
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  addTask(taskInput.value);
  taskInput.value = "";
  taskInput.focus();
});

// Event delegation: one listener for all buttons in the list,
// instead of adding a listener to every task item.
taskListEl.addEventListener("click", (e) => {
  const li = e.target.closest(".task-item");
  if (!li) return;
  const id = li.dataset.id;

  if (e.target.classList.contains("delete-btn")) {
    deleteTask(id);
  } else if (e.target.classList.contains("edit-btn")) {
    enterEditMode(li);
  } else if (e.target.classList.contains("save-btn")) {
    exitEditModeAndSave(li);
  }
});

// Delegate the checkbox 'change' event as well.
taskListEl.addEventListener("change", (e) => {
  if (e.target.classList.contains("task-checkbox")) {
    const li = e.target.closest(".task-item");
    toggleTask(li.dataset.id);
  }
});

// Save an edit by pressing Enter in the edit input.
taskListEl.addEventListener("keydown", (e) => {
  if (e.target.classList.contains("task-edit-input") && e.key === "Enter") {
    const li = e.target.closest(".task-item");
    exitEditModeAndSave(li);
  }
});

// Button to delete all completed tasks.
document.getElementById("clear-completed").addEventListener("click", clearCompleted);

// Filter tabs
const filterButtons = document.querySelectorAll(".filter-btn");
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-selected", "false");
    });
    btn.classList.add("active");
    btn.setAttribute("aria-selected", "true");
    currentFilter = btn.dataset.filter;
    render();
  });
});

// ---------- Initial render when the page loads ----------
render();
