const KEYS = { leads: "nova_leads", content: "nova_content" };
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const fa = n => new Intl.NumberFormat("fa-IR").format(n);
let leads = get(KEYS.leads, []);
const titles = { overview: "نمای کلی", leads: "درخواست‌های مشتریان", content: "ویرایش محتوا" };
function showTab(tab) {
  document.querySelectorAll(".side-link[data-tab]").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
  document.querySelectorAll(".admin-panel").forEach(p => p.classList.toggle("active", p.id === `panel-${tab}`));
  document.getElementById("pageTitle").textContent = titles[tab];
  if (tab === "leads" || tab === "overview") renderLeads();
}
document.querySelectorAll(".side-link[data-tab]").forEach(b => b.addEventListener("click", () => showTab(b.dataset.tab)));
document.querySelectorAll("[data-goto]").forEach(b => b.addEventListener("click", () => showTab(b.dataset.goto)));
function escapeHTML(value="") { return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function table(items) {
  if (!items.length) return '<div class="empty-state"><span>✉</span><b>هنوز درخواستی ثبت نشده</b><p>درخواست‌های فرم تماس در این قسمت نمایش داده می‌شوند.</p></div>';
  return `<table><thead><tr><th>نام</th><th>شماره تماس</th><th>موضوع</th><th>تاریخ</th><th>وضعیت</th><th>عملیات</th></tr></thead><tbody>${items.map(x => `<tr><td><b>${escapeHTML(x.name)}</b><small class="message-preview">${escapeHTML(x.message || "")}</small></td><td>${escapeHTML(x.phone)}</td><td>${escapeHTML(x.subject)}</td><td>${escapeHTML(x.createdAt)}</td><td><span class="lead-status">${escapeHTML(x.status || "جدید")}</span></td><td><button class="delete-lead" data-delete="${x.id}" aria-label="حذف درخواست">حذف</button></td></tr>`).join("")}</tbody></table>`;
}
function renderLeads() {
  leads = get(KEYS.leads, []);
  document.getElementById("leadCount").textContent = fa(leads.length);
  document.getElementById("totalLeads").textContent = fa(leads.length);
  document.getElementById("newLeads").textContent = fa(leads.filter(x => x.status === "جدید").length);
  document.getElementById("recentLeads").innerHTML = table(leads.slice(0, 5));
  document.getElementById("allLeads").innerHTML = table(leads);
  document.querySelectorAll("[data-delete]").forEach(btn => btn.addEventListener("click", () => {
    if (!confirm("این درخواست حذف شود؟")) return;
    leads = leads.filter(x => String(x.id) !== btn.dataset.delete);
    localStorage.setItem(KEYS.leads, JSON.stringify(leads)); renderLeads();
  }));
}
renderLeads();
const saved = get(KEYS.content, {});
document.querySelectorAll("[data-content]").forEach(input => { input.value = saved[input.dataset.content] || ({brand:"نُوا",heroTitle:"ایده‌های بزرگ را به نتیجه تبدیل کنیم.",heroText:"ما به کسب‌وکارها کمک می‌کنیم با راهکارهای خلاقانه، تجربه‌ای بهتر برای مشتریان بسازند و سریع‌تر رشد کنند.",email:"hello@nova.example",phone:"۰۲۱-۱۲۳۴۵۶۷۸"}[input.dataset.content] || ""); });
document.getElementById("contentForm").addEventListener("submit", e => {
  e.preventDefault(); const values = Object.fromEntries(new FormData(e.currentTarget).entries());
  localStorage.setItem(KEYS.content, JSON.stringify(values));
  document.getElementById("contentStatus").textContent = "تغییرات ذخیره شد.";
});
document.getElementById("exportLeads").addEventListener("click", () => {
  const rows = [["نام","تلفن","موضوع","پیام","تاریخ"], ...leads.map(x => [x.name,x.phone,x.subject,x.message,x.createdAt])];
  const csv = "\\uFEFF" + rows.map(row => row.map(v => `"${String(v ?? "").replace(/"/g,'""')}"`).join(",")).join("\\n");
  const url = URL.createObjectURL(new Blob([csv], {type:"text/csv;charset=utf-8"}));
  const a = document.createElement("a"); a.href = url; a.download = "nova-leads.csv"; a.click(); URL.revokeObjectURL(url);
});
