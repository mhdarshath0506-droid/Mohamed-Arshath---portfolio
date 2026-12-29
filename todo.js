(() => {
  "use strict";

  const STORAGE_KEY = "ma-task-manager-v1";
  const form = document.querySelector("#task-form");
  const input = document.querySelector("#task-input");
  const list = document.querySelector("#task-list");
  const empty = document.querySelector("#empty-state");
  const emptyTitle = document.querySelector("#empty-title");
  const emptyMessage = document.querySelector("#empty-message");
  const status = document.querySelector("#sr-status");
  const filterButtons = document.querySelector(".filter-tabs");
  const clearButton = document.querySelector("#clear-completed");
  let filter = "all";
  let tasks = loadTasks();

  function loadTasks() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(value) ? value.filter(task =>
        task && typeof task.id === "string" &&
        typeof task.text === "string" &&
        typeof task.completed === "boolean"
      ) : [];
    } catch {
      return [];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      status.textContent = "Your browser could not save changes. Check storage settings.";
    }
  }

  function announce(message) { status.textContent = message; }

  function render() {
    const completed = tasks.filter(task => task.completed).length;
    const active = tasks.length - completed;
    document.querySelector("#remaining-count").textContent = active;
    document.querySelector("#completed-count").textContent = completed;
    document.querySelector("#all-count").textContent = tasks.length;
    document.querySelector("#active-count").textContent = active;
    document.querySelector("#done-count").textContent = completed;

    const percent = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
    document.querySelector("#progress-fill").style.width = percent + "%";
    const progress = document.querySelector("#task-progress");
    progress.setAttribute("aria-valuenow", String(percent));
    progress.setAttribute("aria-valuetext", percent + "% completed");

    filterButtons.querySelectorAll("[data-filter]").forEach(button => {
      const selected = button.dataset.filter === filter;
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });

    const visible = tasks.filter(task =>
      filter === "all" || (filter === "active" && !task.completed) ||
      (filter === "completed" && task.completed)
    );
    list.replaceChildren();
    visible.forEach(task => list.append(makeTaskElement(task)));
    empty.hidden = visible.length > 0;
    if (!visible.length) {
      emptyTitle.textContent = filter === "completed" ? "Nothing completed yet." :
        filter === "active" && tasks.length ? "All caught up!" : "A fresh start.";
      emptyMessage.textContent = filter === "completed" ? "Finished tasks will show up here." :
        filter === "active" && tasks.length ? "You have no active tasks. Nice work." :
        "Add your first task above and make today count.";
    }
    clearButton.disabled = completed === 0;
    clearButton.style.opacity = completed === 0 ? ".45" : "1";
  }

  function makeTaskElement(task) {
    const item = document.createElement("li");
    item.className = "task-item" + (task.completed ? " is-completed" : "");
    item.dataset.id = task.id;

    const checkbox = document.createElement("input");
    checkbox.className = "task-check";
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.dataset.action = "toggle";
    checkbox.setAttribute("aria-label", "Mark " + task.text + " as " + (task.completed ? "active" : "completed"));

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "task-action";
    edit.dataset.action = "edit";
    edit.setAttribute("aria-label", "Edit task: " + task.text);
    edit.title = "Edit task";
    edit.textContent = "✎";

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "task-action delete";
    remove.dataset.action = "delete";
    remove.setAttribute("aria-label", "Delete task: " + task.text);
    remove.title = "Delete task";
    remove.textContent = "×";

    actions.append(edit, remove);
    item.append(checkbox, text, actions);
    return item;
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) {
      input.focus();
      announce("Enter a task before adding it.");
      return;
    }
    tasks.unshift({ id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random(), text, completed: false });
    saveTasks();
    render();
    input.value = "";
    input.focus();
    announce("Task added: " + text);
  });

  // One delegated listener handles toggle, edit, save, cancel, and delete actions.
  list.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const item = button.closest(".task-item");
    const task = tasks.find(entry => entry.id === item?.dataset.id);
    if (!task) return;

    if (button.dataset.action === "delete") {
      tasks = tasks.filter(entry => entry.id !== task.id);
      saveTasks(); render(); announce("Task deleted.");
    } else if (button.dataset.action === "edit") {
      const text = item.querySelector(".task-text");
      const editor = document.createElement("input");
      editor.className = "edit-input";
      editor.type = "text";
      editor.maxLength = 120;
      editor.value = task.text;
      editor.setAttribute("aria-label", "Edit task text");
      text.replaceWith(editor);
      button.dataset.action = "save";
      button.textContent = "✓";
      button.title = "Save task";
      button.setAttribute("aria-label", "Save edited task");
      editor.focus();
      editor.select();
      editor.addEventListener("keydown", keyEvent => {
        if (keyEvent.key === "Enter") { keyEvent.preventDefault(); button.click(); }
        if (keyEvent.key === "Escape") { render(); announce("Edit cancelled."); }
      });
    } else if (button.dataset.action === "save") {
      const editor = item.querySelector(".edit-input");
      const nextText = editor.value.trim();
      if (!nextText) { editor.focus(); announce("Task text cannot be empty."); return; }
      task.text = nextText;
      saveTasks(); render(); announce("Task updated.");
    }
  });

  list.addEventListener("change", event => {
    if (event.target.matches('[data-action="toggle"]')) {
      const item = event.target.closest(".task-item");
      const task = tasks.find(entry => entry.id === item?.dataset.id);
      if (!task) return;
      task.completed = event.target.checked;
      saveTasks(); render();
      announce(task.completed ? "Task marked completed." : "Task marked active.");
    }
  });

  filterButtons.addEventListener("click", event => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;
    filter = button.dataset.filter;
    render();
  });

  clearButton.addEventListener("click", () => {
    const count = tasks.filter(task => task.completed).length;
    if (!count) return;
    tasks = tasks.filter(task => !task.completed);
    saveTasks(); render();
    announce(count + " completed task" + (count === 1 ? "" : "s") + " cleared.");
  });

  document.querySelector("#today-label").textContent =
    new Intl.DateTimeFormat(undefined, { weekday: "short", month: "long", day: "numeric" }).format(new Date());

  render();
})();
