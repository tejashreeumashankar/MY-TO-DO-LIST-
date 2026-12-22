const list = document.getElementById("list");
const form = document.getElementById("form");
const input = document.getElementById("text");
const filters = document.getElementById("filters");

let tasks = load();
let filter = "all";

// Read saved tasks; bad or missing data gives an empty list
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem("tasks"));
    if (!Array.isArray(saved)) return [];
    return saved.filter(t => t && typeof t.text === "string");
  } catch (error) {
    return [];
  }
}

function save() {
  try {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  } catch (error) {
    console.warn("Could not save tasks", error);
  }
}

// Rebuild the list from the tasks array
function render() {
  list.innerHTML = "";
  const visible = tasks.filter(
    t => filter === "all" || (filter === "done" ? t.done : !t.done)
  );

  visible.forEach(t => {
    const li = document.createElement("li");
    li.dataset.id = t.id;
    li.className = t.done ? "done" : "";

    const label = document.createElement("label");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = t.done;
    const span = document.createElement("span");
    span.textContent = t.text;
    label.append(box, span);

    const del = document.createElement("button");
    del.textContent = "Delete";

    li.append(label, del);
    list.append(li);
  });

  const left = tasks.filter(t => !t.done).length;
  document.getElementById("count").textContent =
    left + (left === 1 ? " task left" : " tasks left");
  document.getElementById("empty").hidden = visible.length > 0;
  filters.querySelectorAll("button").forEach(b => {
    b.setAttribute("aria-pressed", b.dataset.filter === filter);
  });
}

function update() {
  save();
  render();
}

// Runs on both the Add button and the Enter key
form.addEventListener("submit", event => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  tasks.push({ id: Date.now(), text: text, done: false });
  input.value = "";
  filter = "all";
  update();
});

list.addEventListener("change", event => {
  const id = Number(event.target.closest("li").dataset.id);
  const task = tasks.find(t => t.id === id);

  task.done = event.target.checked;
  update();
});

list.addEventListener("click", event => {
  if (event.target.tagName !== "BUTTON") return;
  const id = Number(event.target.closest("li").dataset.id);
  tasks = tasks.filter(t => t.id !== id);
  update();
});

filters.addEventListener("click", event => {
  if (!event.target.dataset.filter) return;

  filter = event.target.dataset.filter;
  render();
});

document.getElementById("clear").addEventListener("click", () => {
  tasks = tasks.filter(t => !t.done);
  update();
});

render();
