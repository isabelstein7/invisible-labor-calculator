const COPY = {
  sage:  { h: "Care is work. Let's count it.", t: "The steady, grounding labor that holds a family together has a market value." },
};

const savedPlace = localStorage.getItem("place");
const state = { place: STATES.includes(savedPlace) ? savedPlace : "California", hours: {} };
const fmt = n => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

function setTheme(t) {
  document.documentElement.dataset.theme = t;
  document.getElementById("headline").textContent = COPY[t].h;
  document.getElementById("tagline").textContent = COPY[t].t;
}

function calc() {
  const lines = TASKS.map(task => {
    const hrsWeek = state.hours[task.id] || 0;
    const rate = wageFor(task, state.place);
    return { task, hrsWeek, rate, weekly: hrsWeek * rate, yearly: hrsWeek * rate * 52 };
  }).filter(l => l.hrsWeek > 0);
  const weekly = lines.reduce((s, l) => s + l.weekly, 0);
  const hoursWeek = lines.reduce((s, l) => s + l.hrsWeek, 0);
  return { lines, weekly, monthly: weekly * 52 / 12, yearly: weekly * 52, hoursWeek };
}

function render() {
  const r = calc();
  document.getElementById("t-week").textContent = fmt(r.weekly);
  document.getElementById("t-month").textContent = fmt(r.monthly);
  document.getElementById("t-year").textContent = fmt(r.yearly);
  document.getElementById("breakdown").innerHTML = r.lines.map(l =>
    `<li><span>${l.task.label} (${l.hrsWeek} h/wk × $${l.rate.toFixed(2)})</span><strong>${fmt(l.yearly)}/yr</strong></li>`).join("");
  document.getElementById("btn-invoice").disabled = document.getElementById("btn-job").disabled = r.lines.length === 0;
}

function init() {
  const sel = document.getElementById("state");
  sel.innerHTML = STATES.map(s => `<option>${s}</option>`).join("");
  sel.value = state.place;
  sel.onchange = () => { state.place = sel.value; localStorage.setItem("place", state.place); renderTasks(); render(); };
  renderTasks();
  setTheme("sage");
  render();
}

function renderTasks() {
  const box = document.getElementById("tasks");
  box.innerHTML = TASKS.map(t => `
    <div class="task-row">
      <label for="h-${t.id}">${t.label}<small>≈ $${wageFor(t, state.place).toFixed(2)}/hr as ${t.occupation.toLowerCase()}</small></label>
      <input id="h-${t.id}" type="number" min="0" max="168" step="0.5" inputmode="decimal" value="${state.hours[t.id] || ""}" placeholder="0">
    </div>`).join("");
  TASKS.forEach(t => document.getElementById("h-" + t.id).oninput = e => {
    state.hours[t.id] = Math.max(0, Math.min(168, parseFloat(e.target.value) || 0));
    render();
  });
}

init();
