"use strict";
const el = (id) => document.getElementById(id);
let password = "",
  data = null,
  days = 1;
function render() {
  const values = data.periods[days];
  for (const [key, n] of Object.entries(values))
    el(key).textContent = n.toLocaleString("ru-RU");
  el("conversion").textContent = values.visitors
    ? (values.users / values.visitors).toLocaleString("ru-RU", {
        style: "percent",
        maximumFractionDigits: 1,
      })
    : "—";
  for (const [key, n] of Object.entries(data.current))
    el("current" + key[0].toUpperCase() + key.slice(1)).textContent =
      n.toLocaleString("ru-RU");
  const fmt = { timeZone: "Europe/Moscow", day: "numeric", month: "long" };
  const now = new Date(data.now);
  const start = new Date(data.now - 86400000 * (days - 1));
  el("asof").textContent =
    (days === 1 ? "" : start.toLocaleDateString("ru-RU", fmt) + " – ") +
    now.toLocaleDateString("ru-RU", fmt) +
    " · Обновлено в " +
    now.toLocaleTimeString("ru-RU", {
      timeZone: "Europe/Moscow",
      hour: "2-digit",
      minute: "2-digit",
    }) +
    " мск";
  for (const btn of document.querySelectorAll("[data-days]"))
    btn.setAttribute("aria-pressed", String(Number(btn.dataset.days) === days));
}
function logout() {
  password = "";
  data = null;
  el("pass").value = "";
  document.querySelector("article").hidden = document.querySelector(
    ".tools",
  ).hidden = true;
  el("login").hidden = false;
  el("notice").textContent = "";
}
async function loadReport() {
  const pass = password || el("pass").value.trim();
  el("notice").textContent = "";
  const submit = el("login").querySelector("button");
  submit.disabled = el("refresh").disabled = el("exit").disabled = true;
  try {
    const r = await fetch("https://komu-daryu.dfantomasd.chatgpt.site/api/game", {
      method: "POST",
      credentials: "omit",
      cache: "no-store",
      referrerPolicy: "no-referrer",
      redirect: "error",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "report", pass }),
      signal: AbortSignal.timeout(15000),
    });
    if (r.status === 403) {
      logout();
      el("notice").textContent = "Проверь пароль владельца.";
      return;
    }
    if (!r.ok) throw Error();
    data = await r.json();
    render();
    password = pass;
    el("pass").value = "";
    el("login").hidden = true;
    document.querySelector("article").hidden = document.querySelector(
      ".tools",
    ).hidden = false;
  } catch {
    el("notice").textContent =
      "Не удалось обновить отчёт. Проверь соединение и попробуй снова.";
  } finally {
    submit.disabled = el("refresh").disabled = el("exit").disabled = false;
  }
}
el("login").onsubmit = (e) => {
  e.preventDefault();
  loadReport();
};
el("refresh").onclick = loadReport;
el("exit").onclick = logout;
for (const btn of document.querySelectorAll("[data-days]"))
  btn.onclick = () => {
    days = Number(btn.dataset.days);
    render();
  };
window.addEventListener("pagehide", logout);
