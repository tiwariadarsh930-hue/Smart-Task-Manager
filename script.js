const defaultTasks = [
  { id: 1, title: "Complete React assignment", category: "Development", priority: "High", done: false },
  { id: 2, title: "Practice JavaScript DOM", category: "Study", priority: "Medium", done: true },
  { id: 3, title: "Update portfolio website", category: "Development", priority: "High", done: false },
  { id: 4, title: "Read 20 pages", category: "Personal", priority: "Low", done: false },
  { id: 5, title: "Push project to GitHub", category: "Work", priority: "Medium", done: true }
];

let tasks = JSON.parse(localStorage.getItem("taskflow_tasks")) || defaultTasks;
let currentFilter = "all";
let searchTerm = "";

const $ = id => document.getElementById(id);

function save() { localStorage.setItem("taskflow_tasks", JSON.stringify(tasks)); }

function render() {
  const filtered = tasks.filter(t => {
    const matchesFilter = currentFilter === "all" || (currentFilter === "completed" ? t.done : !t.done);
    const q = searchTerm.toLowerCase();
    const matchesSearch = !q || t.title.toLowerCase().includes(q) || t.category.toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  $("taskList").innerHTML = filtered.map(t => `
    <div class="task ${t.done ? "completed" : ""}">
      <button class="check" onclick="toggleTask(${t.id})">${t.done ? "✓" : ""}</button>
      <div class="task-info">
        <strong>${escapeHtml(t.title)}</strong>
        <span>${escapeHtml(t.category)}</span>
      </div>
      <span class="priority ${t.priority}">${t.priority}</span>
      <button class="delete" onclick="deleteTask(${t.id})" title="Delete">×</button>
    </div>
  `).join("");

  $("emptyState").classList.toggle("hidden", filtered.length !== 0);
  updateStats();
}

function updateStats() {
  const total = tasks.length;
  const done = tasks.filter(t => t.done).length;
  const pending = total - done;
  const rate = total ? Math.round(done / total * 100) : 0;

  $("totalTasks").textContent = total;
  $("completedTasks").textContent = done;
  $("pendingTasks").textContent = pending;
  $("completionRate").textContent = rate + "%";
  $("sideProgress").textContent = rate + "%";
  $("sideBar").style.width = rate + "%";
  $("donutText").textContent = rate + "%";
  $("legendDone").textContent = done;
  $("legendTodo").textContent = pending;
  $("donut").style.background = `conic-gradient(var(--primary) ${rate * 3.6}deg, #ececf2 0deg)`;
}

function toggleTask(id) {
  tasks = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);
  save(); render();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  save(); render();
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]));
}

document.querySelectorAll(".filter").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    render();
  });
});

$("searchInput").addEventListener("input", e => {
  searchTerm = e.target.value;
  render();
});

$("openModal").onclick = () => $("modal").classList.remove("hidden");
$("closeModal").onclick = () => $("modal").classList.add("hidden");
$("modal").addEventListener("click", e => { if (e.target === $("modal")) $("modal").classList.add("hidden"); });

$("taskForm").addEventListener("submit", e => {
  e.preventDefault();
  tasks.unshift({
    id: Date.now(),
    title: $("taskTitle").value.trim(),
    category: $("taskCategory").value,
    priority: $("taskPriority").value,
    done: false
  });
  save();
  render();
  e.target.reset();
  $("modal").classList.add("hidden");
});

$("themeBtn").onclick = () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("taskflow_theme", document.body.classList.contains("dark") ? "dark" : "light");
};
if (localStorage.getItem("taskflow_theme") === "dark") document.body.classList.add("dark");

$("menuBtn").onclick = () => $("sidebar").classList.toggle("open");
document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => $("sidebar").classList.remove("open"));
});

render();
