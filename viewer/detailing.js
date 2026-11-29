// Detailing tab: shop services (undercoat, window tint, ceramic coating) priced by car size, and a DIY corner
// with three chemical / tool kits (Lười, Dân chuyên, Hardcore). No Phổ thông / Premium split here: bottles are
// bought one by one and mixed across brands, so every item carries one range from a common brand to a
// premium one, with both brand groups named. Market estimates (~), catalogue in perf/parts.json -> detailing.
// Adds to the running estimate; never touches the simulator.
const G = window.__garage;
const $ = id => document.getElementById(id);
const IC = (n, c) => window.IC(n, c);
const D = JSON.parse(document.getElementById("perfdata").textContent).parts.detailing;
const FLAG = '<svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 1.5v13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M4.2 2.2h8.6l-2 3.1 2 3.2H4.2z" fill="currentColor"/></svg>';
const DK = { pass: "Qua đăng kiểm", warn: "Tùy trạm", risk: "Nên gỡ khi đăng kiểm" };
const vn = n => (+n.toFixed(1)).toLocaleString("vi-VN");
const tr = ([a, b]) => (a === b ? `~${vn(a)} tr` : `~${vn(a)}–${vn(b)} tr`);
const k = ([a, b]) => `~${a}–${b}k`;
const brands = x => [x.eco && `<span class="br">Phổ thông</span> ${x.eco}`, x.pro && `<span class="br pro">Cao cấp</span> ${x.pro}`].filter(Boolean).join(" · ");

const picked = new Set();
let kit = "none";

const size = () => D.size[G.CARS[G.state.car].body] || 1;
const svcPrice = s => [s.price[0] * size(), s.price[1] * size()];
const kitPrice = key => {
  if (!D.diy.kits[key]) return [0, 0];
  return D.diy.kits[key].items.reduce((a, i) => [a[0] + D.diy.items[i].price[0] / 1000, a[1] + D.diy.items[i].price[1] / 1000], [0, 0]);
};

function render() {
  $("detServices").innerHTML = D.services.map(s => `<div class="mod"><div class="mod-line">
      <label class="mod-row"><input type="checkbox" data-svc="${s.key}"${picked.has(s.key) ? " checked" : ""}>
        <span class="mod-main"><span>${s.label} <b class="det-p">${tr(svcPrice(s))}</b></span><span class="mod-sub">${brands(s)}</span><span class="mod-sub">${s.note}</span></span></label>
      <span class="flag dk-${s.dk}" title="${DK[s.dk]}">${FLAG}</span></div></div>`).join("");
  const kits = [["none", "Không"], ...Object.entries(D.diy.kits).map(([key, v]) => [key, v.label])];
  $("detKits").innerHTML = kits.map(([key, l]) => `<button type="button" data-kit="${key}" aria-pressed="${kit === key}">${l}</button>`).join("");
  const K = D.diy.kits[kit];
  $("detKitNote").textContent = K ? `${K.note} ${K.items.length} món.` : "Chọn một bộ để xem từng món, giá và thương hiệu phổ biến.";
  $("detKitSum").textContent = K ? tr(kitPrice(kit)) : "";
  $("detItems").innerHTML = K ? `<tr><th></th><th>Món</th><th>Giá / chai, bộ</th></tr>` + K.items.map(i => {
    const it = D.diy.items[i];
    return `<tr><td class="det-ic" title="${it.label}">${IC(it.ic, "lg")}</td><td>${it.label}<small>${brands(it)}</small></td><td>${k(it.price)}</td></tr>`;
  }).join("") : "";
  if (window.__perf) window.__perf.refreshPrice();
}

// what the running estimate needs: totals in triệu đồng + one line per service and the kit
function sum() {
  let lo = 0, hi = 0; const lines = [];
  for (const s of D.services) if (picked.has(s.key)) { const p = svcPrice(s); lo += p[0]; hi += p[1]; lines.push(`${s.label}: ${tr(p)}`); }
  if (D.diy.kits[kit]) { const p = kitPrice(kit); lo += p[0]; hi += p[1]; lines.push(`Bộ DIY ${D.diy.kits[kit].label}: ${tr(p)}`); }
  return { total: [lo, hi], lines };
}
window.__detailing = { sum: () => sum(), render };

$("tab-det").addEventListener("change", e => {
  const c = e.target.closest("[data-svc]"); if (!c) return;
  c.checked ? picked.add(c.dataset.svc) : picked.delete(c.dataset.svc); render();
});
$("detKits").addEventListener("click", e => { const b = e.target.closest("[data-kit]"); if (b) { kit = b.dataset.kit; render(); } });
G.HOOKS.change.push(() => render());     // another car: service prices follow its size
render();
