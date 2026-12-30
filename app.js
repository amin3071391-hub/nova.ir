const STORE = { leads: "nova_leads", content: "nova_content" };
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const content = read(STORE.content, {});
document.querySelectorAll("[data-edit]").forEach(el => {
  const key = el.dataset.edit;
  if (content[key]) el.textContent = content[key];
});
document.getElementById("menuToggle")?.addEventListener("click", () => document.getElementById("mainNav").classList.toggle("open"));
document.querySelectorAll("#mainNav a").forEach(a => a.addEventListener("click", () => document.getElementById("mainNav").classList.remove("open")));
document.getElementById("leadForm")?.addEventListener("submit", e => {
  e.preventDefault();
  const form = e.currentTarget;
  const data = Object.fromEntries(new FormData(form).entries());
  const leads = read(STORE.leads, []);
  leads.unshift({ ...data, id: Date.now(), createdAt: new Date().toLocaleString("fa-IR"), status: "جدید" });
  localStorage.setItem(STORE.leads, JSON.stringify(leads));
  document.getElementById("formStatus").textContent = "درخواست شما در این نسخه آزمایشی ذخیره شد. سپاس از همراهی شما!";
  form.reset();
});
