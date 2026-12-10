/* فاتورة — Invoice & Quote Studio
   A self-contained, offline-first invoicing tool. No backend, no tracking. */
(function () {
  "use strict";

  var KEY = "fatoura.v1";

  var I18N = {
    ar: {
      brand: "فاتورة", brandSub: "استوديو الفواتير", navDash: "لوحة التحكم", navInv: "الفواتير",
      navClients: "العملاء", navSettings: "الإعدادات", backup: "نسخة احتياطية", restore: "استرجاع",
      newInvoice: "فاتورة جديدة", stTotal: "إجمالي المفوتر", stPaid: "المحصّل", stDue: "المتبقي",
      stOverdue: "متأخر", recent: "أحدث الفواتير", searchPh: "ابحث برقم الفاتورة أو اسم العميل",
      allStatus: "كل الحالات", stDraft: "مسودة", stSent: "مرسلة", stPaidOnly: "مدفوعة",
      companyData: "بيانات المنشأة", fCompany: "اسم المنشأة", fPhone: "الهاتف", fEmail: "البريد",
      fAddress: "العنوان", fTaxId: "الرقم الضريبي", fBank: "بيانات التحويل البنكي",
      fTaxRate: "نسبة الضريبة %", fCurrency: "العملة", save: "حفظ", saved: "تم الحفظ",
      fNumber: "رقم الفاتورة", fDate: "التاريخ", fDue: "تاريخ الاستحقاق", fClient: "العميل",
      colDesc: "الوصف", colQty: "الكمية", colPrice: "سعر الوحدة", colDisc: "خصم %",
      colLine: "الإجمالي", addLine: "إضافة بند", fNotes: "ملاحظات", saveInvoice: "حفظ الفاتورة",
      print: "طباعة / PDF", delete: "حذف", clientBox: "بيانات العميل", fClientName: "الاسم",
      fClientPhone: "الهاتف", fClientAddress: "العنوان", fClientTax: "الرقم الضريبي",
      saveClient: "حفظ العميل", clientHint: "العميل الجديد بيتحفظ تلقائيًا مع الفاتورة.",
      thNumber: "الرقم", thClient: "العميل", thDate: "التاريخ", thTotal: "الإجمالي",
      thStatus: "الحالة", thActions: "", thInvoices: "فواتير", thBilled: "إجمالي المفوتر",
      subtotal: "الإجمالي قبل الضريبة", discount: "الخصم", tax: "ضريبة القيمة المضافة",
      grand: "الإجمالي المستحق", docInvoice: "فاتورة", docQuote: "عرض سعر",
      docTo: "إلى", docFrom: "من", docNotes: "ملاحظات", docBank: "بيانات السداد",
      docDue: "تاريخ الاستحقاق", docNumber: "رقم الفاتورة", docDate: "التاريخ",
      noData: "مفيش بيانات لسه. ابدأ بفاتورة جديدة.", overdueTag: "متأخرة",
      items: "بند", newClient: "— عميل جديد —", confirmDelete: "تأكيد حذف الفاتورة؟",
      needClient: "اكتب اسم العميل الأول", needItem: "ضيف بند واحد على الأقل", total: "الإجمالي"
    },
    en: {
      brand: "Fatoura", brandSub: "Invoice studio", navDash: "Dashboard", navInv: "Invoices",
      navClients: "Clients", navSettings: "Settings", backup: "Backup", restore: "Restore",
      newInvoice: "New invoice", stTotal: "Billed", stPaid: "Collected", stDue: "Outstanding",
      stOverdue: "Overdue", recent: "Recent invoices", searchPh: "Search number or client",
      allStatus: "All statuses", stDraft: "Draft", stSent: "Sent", stPaidOnly: "Paid",
      companyData: "Business details", fCompany: "Business name", fPhone: "Phone", fEmail: "Email",
      fAddress: "Address", fTaxId: "Tax ID", fBank: "Bank transfer details",
      fTaxRate: "Tax rate %", fCurrency: "Currency", save: "Save", saved: "Saved",
      fNumber: "Invoice number", fDate: "Date", fDue: "Due date", fClient: "Client",
      colDesc: "Description", colQty: "Qty", colPrice: "Unit price", colDisc: "Disc %",
      colLine: "Line total", addLine: "Add line", fNotes: "Notes", saveInvoice: "Save invoice",
      print: "Print / PDF", delete: "Delete", clientBox: "Client details", fClientName: "Name",
      fClientPhone: "Phone", fClientAddress: "Address", fClientTax: "Tax ID",
      saveClient: "Save client", clientHint: "A new client is saved with the invoice.",
      thNumber: "Number", thClient: "Client", thDate: "Date", thTotal: "Total",
      thStatus: "Status", thActions: "", thInvoices: "Invoices", thBilled: "Billed",
      subtotal: "Subtotal", discount: "Discount", tax: "VAT",
      grand: "Total due", docInvoice: "INVOICE", docQuote: "QUOTATION",
      docTo: "Bill to", docFrom: "From", docNotes: "Notes", docBank: "Payment details",
      docDue: "Due date", docNumber: "Invoice no.", docDate: "Date",
      noData: "No data yet. Start with a new invoice.", overdueTag: "overdue",
      items: "items", newClient: "— New client —", confirmDelete: "Delete this invoice?",
      needClient: "Enter the client name first", needItem: "Add at least one line",
      total: "Total"
    }
  };

  var state = null;
  var editing = null;
  var view = "dashboard";

  /* ---------- helpers ---------- */
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function t(k) { return (I18N[state && state.lang || "ar"][k]) || k; }
  function today() { return new Date().toISOString().slice(0, 10); }
  function addDays(d, n) { var x = new Date(d + "T00:00:00"); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); }
  function money(n) {
    var cur = state.settings.currency || "EGP";
    var v = (Math.round((Number(n) || 0) * 100) / 100).toLocaleString(state.lang === "ar" ? "ar-EG" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return v + " " + cur;
  }
  function num(n) { return Math.round((Number(n) || 0) * 100) / 100; }
  var ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); }
  function $(id) { return document.getElementById(id); }

  function defaults() {
    return {
      lang: "ar",
      settings: { company: "", phone: "", email: "", address: "", taxId: "", bank: "", taxRate: 14, currency: "EGP", nextNumber: 1, year: new Date().getFullYear() },
      clients: [],
      invoices: []
    };
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      state = raw ? JSON.parse(raw) : defaults();
    } catch (e) { state = defaults(); }
    if (!state.settings) state.settings = defaults().settings;
    if (!Array.isArray(state.clients)) state.clients = [];
    if (!Array.isArray(state.invoices)) state.invoices = [];
    if (!state.lang) state.lang = "ar";
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { alert("Storage unavailable: " + e.message); }
  }

  function lineTotal(it) {
    var gross = (Number(it.qty) || 0) * (Number(it.price) || 0);
    var disc = gross * ((Number(it.disc) || 0) / 100);
    return num(gross - disc);
  }
  function totals(inv) {
    var sub = 0, disc = 0;
    (inv.items || []).forEach(function (it) {
      var gross = (Number(it.qty) || 0) * (Number(it.price) || 0);
      disc += gross * ((Number(it.disc) || 0) / 100);
      sub += gross;
    });
    var base = sub - disc;
    var rate = Number(state.settings.taxRate) || 0;
    var tax = num(base * rate / 100);
    return { sub: num(sub), disc: num(disc), base: num(base), tax: tax, grand: num(base + tax) };
  }
  function isOverdue(inv) {
    if (inv.status === "paid") return false;
    if (!inv.due) return false;
    return inv.due < today();
  }
  function statusBadge(inv) {
    if (isOverdue(inv)) return '<span class="badge overdue">' + t("overdueTag") + "</span>";
    var map = { draft: "draft", sent: "sent", paid: "paid" };
    return '<span class="badge ' + (map[inv.status] || "draft") + '">' + t(inv.status === "paid" ? "stPaidOnly" : inv.status === "sent" ? "stSent" : "stDraft") + "</span>";
  }
  function clientName(id) {
    var c = state.clients.filter(function (x) { return x.id === id; })[0];
    return c ? c.name : "—";
  }

  /* ---------- i18n application ---------- */
  function applyLang() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (el) {
      var k = el.getAttribute("data-i18n");
      if (I18N[state.lang][k]) el.textContent = I18N[state.lang][k];
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-ph]"), function (el) {
      var k = el.getAttribute("data-i18n-ph");
      if (I18N[state.lang][k]) el.placeholder = I18N[state.lang][k];
    });
    $("langToggle").textContent = state.lang === "ar" ? "EN" : "ع";
  }

  /* ---------- navigation ---------- */
  function setView(v) {
    view = v;
    Array.prototype.forEach.call(document.querySelectorAll(".nav-btn"), function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-view") === v);
    });
    Array.prototype.forEach.call(document.querySelectorAll(".view"), function (s) {
      s.classList.toggle("is-active", s.id === "view-" + v);
    });
    var titles = { dashboard: "navDash", invoices: "navInv", clients: "navClients", settings: "navSettings", editor: "newInvoice" };
    $("viewTitle").textContent = t(titles[v] || "navDash");
    $("viewSub").textContent = v === "dashboard" ? state.settings.company || "" : "";
    if (v === "dashboard") renderDashboard();
    if (v === "invoices") renderInvoices();
    if (v === "clients") renderClients();
    if (v === "settings") fillSettings();
  }

  /* ---------- dashboard ---------- */
  function renderDashboard() {
    var billed = 0, paid = 0, overdue = 0;
    state.invoices.forEach(function (inv) {
      var g = totals(inv).grand;
      billed += g;
      if (inv.status === "paid") paid += g;
      if (isOverdue(inv)) overdue += g;
    });
    $("stTotal").textContent = money(billed);
    $("stPaid").textContent = money(paid);
    $("stDue").textContent = money(billed - paid);
    $("stOverdue").textContent = money(overdue);
    $("stOverdue").parentNode.classList.toggle("is-warn", overdue > 0);

    var rows = state.invoices.slice().sort(function (a, b) { return (b.date || "").localeCompare(a.date || ""); }).slice(0, 6);
    var html = "<thead><tr><th>" + t("thNumber") + "</th><th>" + t("thClient") + "</th><th>" + t("thDate") + "</th><th>" + t("thTotal") + "</th><th>" + t("thStatus") + "</th></tr></thead><tbody>";
    if (!rows.length) html += '<tr><td colspan="5" class="empty">' + t("noData") + "</td></tr>";
    rows.forEach(function (inv) {
      html += "<tr>" + cell('<button class="link-btn" data-open="' + inv.id + '">' + esc(inv.number) + "</button>") +
        cell(esc(clientName(inv.clientId))) + cell(esc(inv.date || "")) +
        '<td class="num">' + money(totals(inv).grand) + "</td>" + cell(statusBadge(inv)) + "</tr>";
    });
    $("recentTable").innerHTML = html + "</tbody>";
    bindOpeners($("recentTable"));
  }
  function cell(inner) { return "<td>" + inner + "</td>"; }

  /* ---------- invoices list ---------- */
  function renderInvoices() {
    var q = ($("searchInvoices").value || "").trim().toLowerCase();
    var st = $("filterStatus").value;
    var list = state.invoices.filter(function (inv) {
      if (st && inv.status !== st) return false;
      if (!q) return true;
      return (inv.number || "").toLowerCase().indexOf(q) >= 0 || clientName(inv.clientId).toLowerCase().indexOf(q) >= 0;
    }).sort(function (a, b) { return (b.date || "").localeCompare(a.date || ""); });

    var html = "<thead><tr><th>" + t("thNumber") + "</th><th>" + t("thClient") + "</th><th>" + t("thDate") + "</th><th>" + t("thTotal") + "</th><th>" + t("thStatus") + "</th><th></th></tr></thead><tbody>";
    if (!list.length) html += '<tr><td colspan="6" class="empty">' + t("noData") + "</td></tr>";
    list.forEach(function (inv) {
      html += "<tr>" + cell('<button class="link-btn" data-open="' + inv.id + '">' + esc(inv.number) + "</button>") +
        cell(esc(clientName(inv.clientId))) + cell(esc(inv.date || "")) +
        '<td class="num">' + money(totals(inv).grand) + "</td>" + cell(statusBadge(inv)) +
        cell('<button class="link-btn" data-open="' + inv.id + '">' + (state.lang === "ar" ? "فتح" : "Open") + "</button>") + "</tr>";
    });
    $("invoiceTable").innerHTML = html + "</tbody>";
    bindOpeners($("invoiceTable"));
  }
  function bindOpeners(root) {
    Array.prototype.forEach.call(root.querySelectorAll("[data-open]"), function (b) {
      b.addEventListener("click", function () { openEditor(b.getAttribute("data-open")); });
    });
  }

  /* ---------- clients ---------- */
  function renderClients() {
    var html = "<thead><tr><th>" + t("fClientName") + "</th><th>" + t("fClientPhone") + "</th><th>" + t("thInvoices") + "</th><th>" + t("thBilled") + "</th></tr></thead><tbody>";
    if (!state.clients.length) html += '<tr><td colspan="4" class="empty">' + t("noData") + "</td></tr>";
    state.clients.forEach(function (c) {
      var invs = state.invoices.filter(function (i) { return i.clientId === c.id; });
      var sum = invs.reduce(function (a, i) { return a + totals(i).grand; }, 0);
      html += "<tr>" + cell(esc(c.name)) + cell(esc(c.phone || "—")) + '<td class="num">' + invs.length + '</td><td class="num">' + money(sum) + "</td></tr>";
    });
    $("clientTable").innerHTML = html + "</tbody>";
  }

  /* ---------- settings ---------- */
  function fillSettings() {
    var s = state.settings;
    $("setCompany").value = s.company || "";
    $("setPhone").value = s.phone || "";
    $("setEmail").value = s.email || "";
    $("setAddress").value = s.address || "";
    $("setTaxId").value = s.taxId || "";
    $("setBank").value = s.bank || "";
    $("setTaxRate").value = s.taxRate;
    $("setCurrency").value = s.currency || "EGP";
  }
  function saveSettings() {
    var s = state.settings;
    s.company = $("setCompany").value.trim();
    s.phone = $("setPhone").value.trim();
    s.email = $("setEmail").value.trim();
    s.address = $("setAddress").value.trim();
    s.taxId = $("setTaxId").value.trim();
    s.bank = $("setBank").value.trim();
    s.taxRate = Number($("setTaxRate").value) || 0;
    s.currency = $("setCurrency").value;
    save();
    $("saveHint").textContent = t("saved");
    setTimeout(function () { $("saveHint").textContent = ""; }, 1800);
    if (editing) recalcEditor();
  }

  /* ---------- editor ---------- */
  function nextNumber() {
    var s = state.settings;
    var year = new Date().getFullYear();
    if (s.year !== year) { s.year = year; s.nextNumber = 1; }
    var n = "INV-" + year + "-" + String(s.nextNumber).padStart(4, "0");
    return n;
  }
  function openEditor(id) {
    var existing = id ? state.invoices.filter(function (i) { return i.id === id; })[0] : null;
    editing = existing ? JSON.parse(JSON.stringify(existing)) : {
      id: uid(), number: nextNumber(), date: today(), due: addDays(today(), 14),
      clientId: "", status: "draft", items: [{ desc: "", qty: 1, price: 0, disc: 0 }], notes: ""
    };
    $("editorTitle").textContent = existing ? editing.number : t("newInvoice");
    $("invNumber").value = editing.number;
    $("invDate").value = editing.date;
    $("invDue").value = editing.due || "";
    $("invStatus").value = editing.status;
    $("invNotes").value = editing.notes || "";
    renderClientSelect();
    var c = state.clients.filter(function (x) { return x.id === editing.clientId; })[0];
    $("clName").value = c ? c.name : "";
    $("clPhone").value = c ? (c.phone || "") : "";
    $("clAddress").value = c ? (c.address || "") : "";
    $("clTaxId").value = c ? (c.taxId || "") : "";
    renderItems();
    recalcEditor();
    setView("editor");
  }
  function renderClientSelect() {
    var sel = $("invClient");
    sel.innerHTML = '<option value="">' + t("newClient") + "</option>" +
      state.clients.map(function (c) {
        return '<option value="' + c.id + '"' + (c.id === editing.clientId ? " selected" : "") + ">" + esc(c.name) + "</option>";
      }).join("");
  }
  function renderItems() {
    var body = $("itemsBody");
    body.innerHTML = "";
    editing.items.forEach(function (it, i) {
      var row = document.createElement("div");
      row.className = "item-row";
      row.innerHTML =
        '<input class="input desc" data-f="desc" data-i="' + i + '" placeholder="' + t("colDesc") + '" value="' + esc(it.desc) + '">' +
        '<input class="input" data-f="qty" data-i="' + i + '" type="number" min="0" step="1" value="' + (it.qty || 0) + '">' +
        '<input class="input" data-f="price" data-i="' + i + '" type="number" min="0" step="0.01" value="' + (it.price || 0) + '">' +
        '<input class="input" data-f="disc" data-i="' + i + '" type="number" min="0" max="100" step="1" value="' + (it.disc || 0) + '">' +
        '<div class="item-total">' + money(lineTotal(it)) + "</div>" +
        '<button class="del-line" data-del="' + i + '" title="' + t("delete") + '">×</button>';
      body.appendChild(row);
    });
    Array.prototype.forEach.call(body.querySelectorAll("input"), function (inp) {
      inp.addEventListener("input", function () {
        var i = Number(inp.getAttribute("data-i")), f = inp.getAttribute("data-f");
        editing.items[i][f] = f === "desc" ? inp.value : Number(inp.value);
        var rowTotal = inp.parentNode.querySelector(".item-total");
        if (rowTotal) rowTotal.textContent = money(lineTotal(editing.items[i]));
        recalcEditor();
      });
    });
    Array.prototype.forEach.call(body.querySelectorAll("[data-del]"), function (b) {
      b.addEventListener("click", function () {
        editing.items.splice(Number(b.getAttribute("data-del")), 1);
        if (!editing.items.length) editing.items.push({ desc: "", qty: 1, price: 0, disc: 0 });
        renderItems(); recalcEditor();
      });
    });
  }
  function recalcEditor() {
    var tt = totals(editing);
    $("editorTotals").innerHTML =
      row(t("subtotal"), money(tt.sub)) +
      row(t("discount"), "- " + money(tt.disc)) +
      row(t("tax") + " (" + (Number(state.settings.taxRate) || 0) + "%)", money(tt.tax)) +
      '<div class="row grand"><span>' + t("grand") + "</span><span>" + money(tt.grand) + "</span></div>";
  }
  function row(a, b) { return '<div class="row"><span>' + a + "</span><span>" + b + "</span></div>"; }

  function collectEditor() {
    editing.number = $("invNumber").value.trim() || editing.number;
    editing.date = $("invDate").value;
    editing.due = $("invDue").value;
    editing.status = $("invStatus").value;
    editing.notes = $("invNotes").value;
    var name = $("clName").value.trim();
    if (name) {
      var c = state.clients.filter(function (x) { return x.id === editing.clientId; })[0];
      if (!c) {
        c = { id: uid(), name: name };
        state.clients.push(c);
        editing.clientId = c.id;
      }
      c.name = name;
      c.phone = $("clPhone").value.trim();
      c.address = $("clAddress").value.trim();
      c.taxId = $("clTaxId").value.trim();
    }
    return true;
  }
  function saveInvoice() {
    if (!collectEditor()) return;
    if (!editing.clientId) { $("editorHint").textContent = t("needClient"); return; }
    var hasItem = editing.items.some(function (i) { return (i.desc || "").trim() && Number(i.price) > 0; });
    if (!hasItem) { $("editorHint").textContent = t("needItem"); return; }
    var idx = -1;
    state.invoices.forEach(function (inv, i) { if (inv.id === editing.id) idx = i; });
    if (idx >= 0) state.invoices[idx] = JSON.parse(JSON.stringify(editing));
    else {
      state.invoices.push(JSON.parse(JSON.stringify(editing)));
      state.settings.nextNumber = (Number(state.settings.nextNumber) || 1) + 1;
    }
    save();
    $("editorHint").textContent = t("saved");
    $("editorTitle").textContent = editing.number;
    setTimeout(function () { $("editorHint").textContent = ""; }, 1800);
  }
  function deleteInvoice() {
    if (!confirm(t("confirmDelete"))) return;
    state.invoices = state.invoices.filter(function (i) { return i.id !== editing.id; });
    save();
    setView("invoices");
  }

  /* ---------- print ---------- */
  function buildPrint() {
    var s = state.settings, tt = totals(editing);
    var c = state.clients.filter(function (x) { return x.id === editing.clientId; })[0] || { name: "—" };
    var rowsHtml = (editing.items || []).filter(function (i) { return (i.desc || "").trim(); }).map(function (i) {
      return "<tr><td>" + esc(i.desc) + '</td><td class="num">' + (i.qty || 0) + '</td><td class="num">' + money(i.price) + '</td><td class="num">' + (i.disc || 0) + '%</td><td class="num">' + money(lineTotal(i)) + "</td></tr>";
    }).join("");
    var html =
      '<div class="doc">' +
      '<div class="doc-head"><div><h1>' + t("docInvoice") + "</h1><div>" + esc(s.company || "") + "</div>" +
      (s.address ? "<div>" + esc(s.address) + "</div>" : "") +
      (s.phone ? "<div>" + esc(s.phone) + "</div>" : "") +
      (s.email ? "<div>" + esc(s.email) + "</div>" : "") +
      (s.taxId ? "<div>" + t("fTaxId") + ": " + esc(s.taxId) + "</div>" : "") +
      '</div><div class="doc-meta"><div><strong>' + t("docNumber") + ":</strong> " + esc(editing.number) + "</div>" +
      "<div><strong>" + t("docDate") + ":</strong> " + esc(editing.date) + "</div>" +
      (editing.due ? "<div><strong>" + t("docDue") + ":</strong> " + esc(editing.due) + "</div>" : "") +
      "</div></div>" +
      '<div class="doc-parties"><div><h3>' + t("docTo") + "</h3><div><strong>" + esc(c.name) + "</strong></div>" +
      (c.address ? "<div>" + esc(c.address) + "</div>" : "") +
      (c.phone ? "<div>" + esc(c.phone) + "</div>" : "") +
      (c.taxId ? "<div>" + t("fClientTax") + ": " + esc(c.taxId) + "</div>" : "") + "</div></div>" +
      "<table><thead><tr><th>" + t("colDesc") + "</th><th>" + t("colQty") + "</th><th>" + t("colPrice") + "</th><th>" + t("colDisc") + "</th><th>" + t("colLine") + "</th></tr></thead><tbody>" + rowsHtml + "</tbody></table>" +
      '<div class="doc-totals">' +
      "<div><span>" + t("subtotal") + "</span><span>" + money(tt.sub) + "</span></div>" +
      "<div><span>" + t("discount") + "</span><span>- " + money(tt.disc) + "</span></div>" +
      "<div><span>" + t("tax") + " (" + (Number(s.taxRate) || 0) + "%)</span><span>" + money(tt.tax) + "</span></div>" +
      '<div class="grand"><span>' + t("grand") + "</span><span>" + money(tt.grand) + "</span></div></div>" +
      (editing.notes ? '<div class="doc-foot"><strong>' + t("docNotes") + ":</strong> " + esc(editing.notes) : '<div class="doc-foot">') +
      (s.bank ? "<div><strong>" + t("docBank") + ":</strong> " + esc(s.bank) + "</div>" : "") +
      "</div></div>";
    $("printRoot").innerHTML = html;
  }

  /* ---------- backup ---------- */
  function exportBackup() {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "fatoura-backup-" + today() + ".json";
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function importBackup(file) {
    var fr = new FileReader();
    fr.onload = function () {
      try {
        var data = JSON.parse(fr.result);
        if (!data || !data.settings) throw new Error("bad file");
        state = data;
        if (!Array.isArray(state.clients)) state.clients = [];
        if (!Array.isArray(state.invoices)) state.invoices = [];
        save(); applyLang(); setView(view);
        alert(t("saved"));
      } catch (e) { alert("⚠ " + e.message); }
    };
    fr.readAsText(file);
  }

  /* ---------- wiring ---------- */
  function init() {
    load();
    applyLang();
    setView("dashboard");

    Array.prototype.forEach.call(document.querySelectorAll(".nav-btn"), function (b) {
      b.addEventListener("click", function () { setView(b.getAttribute("data-view")); });
    });
    $("langToggle").addEventListener("click", function () {
      state.lang = state.lang === "ar" ? "en" : "ar";
      save(); applyLang(); setView(view);
      if (view === "editor") { renderClientSelect(); renderItems(); recalcEditor(); }
    });
    $("btnNewInvoice").addEventListener("click", function () { openEditor(null); });
    $("btnAddItem").addEventListener("click", function () {
      editing.items.push({ desc: "", qty: 1, price: 0, disc: 0 });
      renderItems(); recalcEditor();
    });
    $("btnSaveInvoice").addEventListener("click", saveInvoice);
    $("btnDeleteInvoice").addEventListener("click", deleteInvoice);
    $("btnPrint").addEventListener("click", function () { collectEditor(); buildPrint(); window.print(); });
    $("btnSaveClient").addEventListener("click", function () { collectEditor(); save(); $("editorHint").textContent = t("saved"); setTimeout(function () { $("editorHint").textContent = ""; }, 1500); });
    $("invClient").addEventListener("change", function () {
      editing.clientId = $("invClient").value;
      var c = state.clients.filter(function (x) { return x.id === editing.clientId; })[0];
      $("clName").value = c ? c.name : "";
      $("clPhone").value = c ? (c.phone || "") : "";
      $("clAddress").value = c ? (c.address || "") : "";
      $("clTaxId").value = c ? (c.taxId || "") : "";
    });
    $("btnSaveSettings").addEventListener("click", saveSettings);
    $("searchInvoices").addEventListener("input", renderInvoices);
    $("filterStatus").addEventListener("change", renderInvoices);
    $("btnExport").addEventListener("click", exportBackup);
    $("fileRestore").addEventListener("change", function (e) { if (e.target.files[0]) importBackup(e.target.files[0]); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
