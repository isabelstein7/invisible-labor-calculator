function docStyle() {
  const cs = getComputedStyle(document.documentElement);
  const v = n => cs.getPropertyValue(n).trim().replace(/"/g, "'");
  return `font-family:${v("--body-font")};color:#222;background:#fff;padding:36px;width:760px;`
    + `--a:${v("--accent")};--hf:${v("--head-font")};`;
}

function buildDoc(kind) {
  const r = calc();
  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  const rs = getComputedStyle(document.documentElement); const a = rs.getPropertyValue("--doc-accent").trim() || rs.getPropertyValue("--accent").trim();
  const hf = rs.getPropertyValue("--head-font").trim().replace(/"/g, "'");
  const th = `style="text-align:left;border-bottom:2px solid ${a};padding:6px;"`;
  const td = `style="padding:6px;border-bottom:1px solid #ddd;"`;
  const tdr = `style="padding:6px;border-bottom:1px solid #ddd;text-align:right;"`;
  const h1 = `font-family:${hf};color:${a};margin:0 0 4px;`;

  if (kind === "invoice") {
    return `<div style="${docStyle()}">
      <h1 style="${h1}font-size:34px;">INVOICE</h1>
      <p style="margin:0 0 20px;">Date: ${today}<br>Invoice #: HH-${Date.now().toString().slice(-6)}</p>
      <p><strong>From:</strong> The Household Manager<br><strong>Bill to:</strong> The Household (${state.place})</p>
      <table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:16px;">
        <tr><th ${th}>Service</th><th ${th}>Hours / yr</th><th ${th}>Rate</th><th ${th} align="right">Amount</th></tr>
        ${r.lines.map(l => `<tr><td ${td}>${l.task.label}</td><td ${td}>${(l.hrsWeek * 52).toLocaleString()}</td><td ${td}>$${l.rate.toFixed(2)}</td><td ${tdr}>${fmt(l.yearly)}</td></tr>`).join("")}
      </table>
      <h2 style="text-align:right;font-family:${hf};color:${a};margin-top:20px;">Total due (annual): ${fmt(r.yearly)}</h2>
      <p style="text-align:right;">Amount paid to date: <strong>$0</strong></p>
      <p style="margin-top:28px;font-size:12px;color:#666;">Payment terms: overdue. Rates are conservative estimates based on U.S. BLS occupational wages for ${state.place}.</p>
    </div>`;
  }
  return `<div style="${docStyle()}">
    <h1 style="${h1}font-size:30px;">Household Operations Manager</h1>
    <p style="margin:0 0 18px;color:#666;">Position summary · ${state.place} · ${today}</p>
    <p><strong>Hours:</strong> ${r.hoursWeek} per week (${(r.hoursWeek * 52).toLocaleString()} per year)<br>
       <strong>Schedule:</strong> Nights, weekends, holidays and on call<br>
       <strong>Benefits:</strong> None · <strong>Paid time off:</strong> None</p>
    <h3 style="font-family:${hf};color:${a};">Responsibilities</h3>
    <ul style="line-height:1.7;">${r.lines.map(l => `<li>${l.task.duty} <em style="color:#777;">(${l.hrsWeek} h/wk)</em></li>`).join("")}</ul>
    <h3 style="font-family:${hf};color:${a};">Market-value compensation</h3>
    <table style="width:100%;border-collapse:collapse;font-size:14px;">
      ${r.lines.map(l => `<tr><td ${td}>${l.task.label}</td><td ${tdr}>${fmt(l.yearly)}</td></tr>`).join("")}
      <tr><td style="padding:8px;font-weight:700;">Annual salary</td><td style="padding:8px;text-align:right;font-weight:700;font-size:18px;color:${a};">${fmt(r.yearly)}</td></tr>
    </table>
    <p style="margin-top:20px;"><strong>Compensation actually received: $0</strong></p>
    <p style="font-size:12px;color:#666;margin-top:24px;">Conservative estimate based on U.S. BLS occupational wages for ${state.place}.</p>
  </div>`;
}

async function download(kind, filename) {
  const root = document.getElementById("doc-root");
  const scrollY = window.scrollY;
  window.scrollTo(0, 0);
  // The document must be ON-SCREEN while it is captured (off-screen renders blank),
  // so it sits at the top-left and a cover hides it from the user.
  const cover = document.createElement("div");
  cover.className = "pdf-cover";
  cover.textContent = "Preparing your PDF…";
  document.body.appendChild(cover);
  root.innerHTML = buildDoc(kind);
  try {
    await html2pdf()
      .set({ margin: 8, filename, html2canvas: { scale: 2, backgroundColor: "#ffffff", scrollX: 0, scrollY: 0 }, jsPDF: { unit: "mm", format: "letter" } })
      .from(root.firstElementChild).save();
  } finally {
    root.innerHTML = "";
    cover.remove();
    window.scrollTo(0, scrollY);
  }
}

document.getElementById("btn-invoice").onclick = () => download("invoice", "household-invoice.pdf");
document.getElementById("btn-job").onclick = () => download("job", "household-job-description.pdf");
