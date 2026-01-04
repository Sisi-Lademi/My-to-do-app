(function () {
  const storage_key = "my-to-do-app";
  const form = document.getElementById("task-form");
  const input = document.getElementById("task-input");
  const dueInput = document.getElementById("due-input");
  const list = document.getElementById("todo-list");
  const template = document.getElementById("task-template");
  const itemsLeft = document.getElementById("items-left");
  const clearCompletedBtn = document.getElementById("clear-completed");
  const filterButtons = document.querySelectorAll("[data-filter]");
  let tasks = loadTasks();
  let currentFilter = "all"; //  Event
  form.addEventListener("submit", onAddTask);
  list.addEventListener("click", onListClick);
  clearCompletedBtn.addEventListener("click", clearCompleted);
  filterButtons.forEach((btn) =>
    btn.addEventListener("click", () => {
      currentFilter = btn.getAttribute("data-filter");
      updateActiveFilterUI();
      render();
    })
  );
  updateActiveFilterUI();
  render();
  //function
  function onAddTask(e) {
    e.preventDefault();
    const text = input.value.trim();
    const due = dueInput.value || null;
    if (!text) return;
    const task = {
      id: Date.now().toString(),
      text,
      due,
      completed: false,
    };
    tasks.unshift(task);
    saveTasks();
    input.value = "";
    dueInput.value = "";
    render();
  }

  function onListClick(e) {
    const li = e.target.closest("li");
    if (!li) return;

    const id = li.dataset.id;
    if (e.target.classList.contains("delete-btn")) {
      tasks = tasks.filter((t) => t.id !== id);
      saveTasks();
      render();
      return;
    }
    if (e.target.classList.contains("edit-btn")) {
      startEdit(li, id);
      return;
    }
    if (e.target.classList.contains("toggle-complete")) {
      const task = tasks.find((t) => t.id === id);
      task.completed = e.target.checked;
      saveTasks();
      render();
      return;
    }
  }

  function startEdit(li, id) {
    const task = tasks.find((t) => t.id === id);
    const textDiv = li.querySelector(".task-text");
    const dueSpan = li.querySelector(".due-text");
    const editHtml = document.createElement("div");
    editHtml.className = "d-flex gap-2 w-50";
    editHtml.innerHTML = `
          <input class="form-control form-control-sm edit-input" value="${
      task.text
    }">
          <input type="date" class="form-control form-control-sm edit-due" value="${
      task.due || ""
    }">
          <button class="btn btn-sm btn-success save-edit">Save</button>
          <button class="btn btn-sm btn-secondary cancel-edit">Cancel</button>
        `;
    textDiv.replaceWith(editHtml);
    editHtml.querySelector(".save-edit").addEventListener("click", () => {
      const newText = editHtml.querySelector(".edit-input").value.trim();
      const newDue = editHtml.querySelector(".edit-due").value || null;
      if (!newText) return;
      task.text = newText;
      task.due = newDue;
      saveTasks();
      render();
    });
    editHtml.querySelector(".cancel-edit").addEventListener("click", () => {
      render();
    });
  }

  function clearCompleted() {
    tasks = tasks.filter((t) => !t.completed);
    saveTasks();
    render();
  }
  function updateActiveFilterUI() {
    filterButtons.forEach((btn) => {
      btn.classList.toggle(
        "active",
        btn.getAttribute("data-filter") === currentFilter
      );
    });
  }
  function render() {
    list.innerHTML = "";
    const visible = tasks.filter(shouldShowTask);
    if (visible.length === 0) {
      const empty = document.createElement("li");
      empty.className = "list-group-item text-center text-muted";
      empty.textContent = "No task yet";
      list.appendChild(empty);
    } else {
      visible.forEach((task) => {
        const node = template.content.cloneNode(true);
        const li = node.querySelector("li");
        li.dataset.id = task.id;
        const checkbox = node.querySelector(".toggle-complete");
        checkbox.check = !!task.completed;
        const textDiv = node.querySelector(".task-text");
        textDiv.textContent = task.text;
        if (task.completed) {
          textDiv.classList.add("task-done");
        }

        const dueText = node.querySelector(".due-text");

        if (task.due) {
          const formatted = formatDate(task.due);
          dueText.innerHtml = `<span class=\"badge bg-light text-dark due-badge\">Due: ${formatted}</span>`;
        } else {
          dueText.textContent = "";
        }
        const editBtn = node.querySelector(".edit-btn");
        const delBtn = node.querySelector(".delete-btn");
        list.appendChild(node);
      });
    }
  }
  function shouldShowTask(task) {
    if (currentFilter === "all") {
      return true;
    } else if (currentFilter === "active") {
      return !task.completed;
    } else if (currentFilter === "completed") {
      return task.completed;
    } else {
      return true;
    }
  }

  function saveTasks() {
    localStorage.setItem(storage_key, JSON.stringify(tasks));
  }
  function loadTasks() {
    try {
      const raw = localStorage.getItem(storage_key);
      if (!raw) return [];
      return JSON.parse(raw);
    } catch (error) {
      console.log(error);
      return [];
    }
  }
  function formatDate(dateString) {
    try {
      const date = new Date(dateString + "T00:00:00");
      return date.toLocaleDateString();
    } catch (error) {
      return dateString;
    }
  }
})();
