/* =======================
   ZIKIRMATIK PWA APP
   - offline (localStorage)
   - stats (today/7/30)
   - dua & fazilet page
======================= */

// ---------- Storage Keys ----------
const K = {
  dhikrs: "zm_dhikrs_v2",
  selectedId: "zm_selected_id_v2",
  count: "zm_count_v2",
  logs: "zm_logs_v2",
  target: "zm_target_v2",
  duas: "zm_duas_v2",
  faziletMap: "zm_fazilet_map_v2"
};

// ---------- Defaults ----------
const DEFAULT_DHIKRS = [
  { id: "d1", name: "Sübhanallah" },
  { id: "d2", name: "Elhamdülillah" },
  { id: "d3", name: "Allahu Ekber" },
  { id: "d4", name: "Salavat" },
  { id: "d5", name: "La ilahe illallah" },
  { id: "d6", name: "Estağfirullah" }
];

const TARGET_PRESETS = [33, 34, 66, 99, 100, 313, 500, 1000];

// Fazilet metinleri: kısa + “gelenekte yaygın anılan” tarzında (vaad değil).
const DEFAULT_FAZILET = {
  "Sübhanallah":
    "Tesbih; Allah’ı noksan sıfatlardan tenzih etmeyi hatırlatır. Zihni arıtmaya, kalbi yumuşatmaya ve şükür bilincini güçlendirmeye yardım eden bir tefekkür kapısıdır.",
  "Elhamdülillah":
    "Hamd; nimeti fark etmeyi, şükür bilincini diri tutmayı ve kalbin daraldığı anda bakışı genişletmeyi destekler. Düzenli hamd, iç huzuru besleyen bir alışkanlık olabilir.",
  "Allahu Ekber":
    "Tekbir; kalpte büyütülen dertlerin üstünde Allah’ın büyüklüğünü hatırlatır. Korku ve endişe anlarında toparlanma hissini güçlendirebilir.",
  "Salavat":
    "Salavat; sevgi, edep ve bağlılık bilincini tazeler. Birçok gelenekte kalbi yumuşatmaya ve dilin güzelleşmesine vesile olduğu zikredilir.",
  "La ilahe illallah":
    "Tevhid zikri; yönelişi sadeleştirir, kalbi merkezine çağırır. Zihin dağınıklığında toparlanmaya yardımcı bir ‘tek oda’ hissi verebilir.",
  "Estağfirullah":
    "İstiğfar; kusuru fark edip yeniden yönelmeyi öğretir. Gönül yükünü hafifletmeye ve ‘yeniden başlama’ gücünü canlı tutmaya yardımcı bir disiplin olabilir."
};

// Dua notları default (kısa)
const DEFAULT_DUAS = [
  {
    id: "p1",
    title: "Niyet",
    text: "Allah’ım, zikrimi ihlasla, kalp huzuruyla ve istikametle yapmayı nasip eyle.",
    ts: Date.now()
  },
  {
    id: "p2",
    title: "Huzur",
    text: "Allah’ım, kalbimi genişlet, içimi ferahlat, beni hayırda sabit kıl.",
    ts: Date.now()
  }
];

// ---------- DOM ----------
const $ = (s) => document.querySelector(s);

const el = {
  // header
  todayLine: $("#todayLine"),
  installBtn: $("#installBtn"),
  settingsBtn: $("#settingsBtn"),

  // nav/pages
  navBtns: [...document.querySelectorAll(".navBtn")],
  pages: {
    counter: $("#pageCounter"),
    stats: $("#pageStats"),
    dua: $("#pageDua")
  },

  // counter
  dhikrName: $("#dhikrName"),
  dhikrSelectBtn: $("#dhikrSelectBtn"),
  targetBtn: $("#targetBtn"),
  targetValue: $("#targetValue"),
  progressFill: $("#progressFill"),
  progressText: $("#progressText"),
  remainingText: $("#remainingText"),
  count: $("#count"),
  tapZone: $("#tapZone"),
  undoBtn: $("#undoBtn"),
  resetBtn: $("#resetBtn"),
  saveBtn: $("#saveBtn"),
  logs: $("#logs"),
  todayDhikrLine: $("#todayDhikrLine"),
  clearTodayBtn: $("#clearTodayBtn"),

  // stats
  segBtns: [...document.querySelectorAll(".segBtn")],
  statTotal: $("#statTotal"),
  statAvg: $("#statAvg"),
  statTopName: $("#statTopName"),
  statTopCount: $("#statTopCount"),
  statRangeLine: $("#statRangeLine"),
  bars: $("#bars"),
  exportBtn: $("#exportBtn"),
  importBtn: $("#importBtn"),

  // dua/fazilet
  duaBox: $("#duaBox"),
  addDuaBtn: $("#addDuaBtn"),
  fzTitle: $("#fzTitle"),
  fzText: $("#fzText"),
  editFzBtn: $("#editFzBtn"),

  // modal
  modal: $("#modal"),
  modalTitle: $("#modalTitle"),
  modalBody: $("#modalBody"),
  closeModalBtn: $("#closeModalBtn"),
};

let state = {
  dhikrs: [],
  selectedId: null,
  target: 33,
  count: 0,
  logs: [], // [{dateKey, dhikrId, dhikrName, count, target, ts}]
  duas: [],
  faziletMap: {}
};

let statsRange = "today"; // today | 7 | 30

// ---------- Helpers ----------
function todayKey(d = new Date()){
  const y = d.getFullYear();
  const m = String(d.getMonth()+1).padStart(2,"0");
  const day = String(d.getDate()).padStart(2,"0");
  return `${y}-${m}-${day}`;
}

function parseJSON(raw, fallback){
  try { return JSON.parse(raw); } catch { return fallback; }
}

function save(){
  localStorage.setItem(K.dhikrs, JSON.stringify(state.dhikrs));
  localStorage.setItem(K.selectedId, state.selectedId);
  localStorage.setItem(K.target, String(state.target));
  localStorage.setItem(K.count, String(state.count));
  localStorage.setItem(K.logs, JSON.stringify(state.logs));
  localStorage.setItem(K.duas, JSON.stringify(state.duas));
  localStorage.setItem(K.faziletMap, JSON.stringify(state.faziletMap));
}

function load(){
  const dh = parseJSON(localStorage.getItem(K.dhikrs), null);
  state.dhikrs = Array.isArray(dh) && dh.length ? dh : DEFAULT_DHIKRS;

  state.selectedId = localStorage.getItem(K.selectedId) || state.dhikrs[0].id;

  const t = Number(localStorage.getItem(K.target));
  state.target = Number.isFinite(t) && t > 0 ? t : 33;

  const c = Number(localStorage.getItem(K.count));
  state.count = Number.isFinite(c) && c >= 0 ? c : 0;

  const logs = parseJSON(localStorage.getItem(K.logs), []);
  state.logs = Array.isArray(logs) ? logs : [];

  const duas = parseJSON(localStorage.getItem(K.duas), null);
  state.duas = Array.isArray(duas) && duas.length ? duas : DEFAULT_DUAS;

  const fz = parseJSON(localStorage.getItem(K.faziletMap), null);
  state.faziletMap = (fz && typeof fz === "object") ? fz : { ...DEFAULT_FAZILET };
}

function selectedDhikr(){
  return state.dhikrs.find(d => d.id === state.selectedId) || state.dhikrs[0];
}

function clamp(n, min, max){ return Math.max(min, Math.min(max, n)); }

function escapeHtml(s){
  return String(s ?? "").replace(/[&<>"']/g, m => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
  }[m]));
}

function formatTime(ts){
  const d = new Date(ts);
  return d.toLocaleTimeString("tr-TR", {hour:"2-digit", minute:"2-digit"});
}

function dayStart(d){
  const x = new Date(d);
  x.setHours(0,0,0,0);
  return x;
}

function rangeKeys(range){
  if(range === "today"){
    return new Set([todayKey()]);
  }
  const days = Number(range);
  const now = dayStart(new Date());
  const keys = new Set();
  for(let i=0;i<days;i++){
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    keys.add(todayKey(d));
  }
  return keys;
}

function todayTotals(){
  const t = todayKey();
  const todayLogs = state.logs.filter(x => x.dateKey === t);
  const totalAll = todayLogs.reduce((a,b)=>a + (b.count||0), 0);

  const sel = selectedDhikr();
  const totalSel = todayLogs
    .filter(x => x.dhikrId === sel.id)
    .reduce((a,b)=>a + (b.count||0), 0);

  return { totalAll, totalSel, todayLogs };
}

// ---------- Navigation ----------
function go(page){
  Object.keys(el.pages).forEach(k => el.pages[k].classList.add("hidden"));
  el.pages[page].classList.remove("hidden");

  el.navBtns.forEach(b => b.classList.toggle("active", b.dataset.go === page));

  // refresh page specific UI
  if(page === "stats") renderStats();
  if(page === "dua") renderDua();
}

el.navBtns.forEach(btn=>{
  btn.addEventListener("click", ()=> go(btn.dataset.go));
});

// ---------- UI Render (Counter) ----------
function render(){
  const sel = selectedDhikr();
  el.dhikrName.textContent = sel.name;
  el.targetValue.textContent = state.target;
  el.count.textContent = state.count;

  const prog = state.target > 0 ? clamp(state.count / state.target, 0, 1) : 0;
  el.progressFill.style.width = `${Math.round(prog * 100)}%`;
  el.progressText.textContent = `${state.count} / ${state.target}`;
  el.remainingText.textContent = `Kalan: ${Math.max(0, state.target - state.count)}`;

  const { totalAll, totalSel, todayLogs } = todayTotals();
  el.todayLine.textContent = `Bugün toplam: ${totalAll}`;
  el.todayDhikrLine.textContent = `Bugün (bu zikir): ${totalSel}`;

  el.logs.innerHTML = "";
  if(todayLogs.length === 0){
    const empty = document.createElement("div");
    empty.className = "logItem";
    empty.style.opacity = "0.85";
    empty.innerHTML = `
      <div class="logLeft">
        <div class="logName">Henüz kayıt yok</div>
        <div class="logMeta">“Kaydet” ile bugünkü oturumu ekle.</div>
      </div>
      <div class="logCount">—</div>
    `;
    el.logs.appendChild(empty);
  } else {
    todayLogs
      .slice()
      .sort((a,b)=> (b.ts||0) - (a.ts||0))
      .forEach(item=>{
        const row = document.createElement("div");
        row.className = "logItem";
        row.innerHTML = `
          <div class="logLeft">
            <div class="logName">${escapeHtml(item.dhikrName || "Zikir")}</div>
            <div class="logMeta">${formatTime(item.ts)} • hedef ${item.target}</div>
          </div>
          <div class="logCount">+${item.count}</div>
        `;
        el.logs.appendChild(row);
      });
  }

  el.undoBtn.disabled = state.count <= 0;

  // Fazilet alanı seçili zikre göre güncellensin
  el.fzTitle.textContent = sel.name;
  el.fzText.textContent = state.faziletMap[sel.name] || "Bu zikir için kısa not ekleyebilirsin.";
}

// ---------- Glow pulse ----------
function glowPulse(){
  const z = el.tapZone;
  z.classList.remove("pulse");
  void z.offsetWidth;
  z.classList.add("pulse");
}

// ---------- Actions (Counter) ----------
function plus(){
  state.count += 1;
  save();
  render();
  glowPulse();

  if(navigator.vibrate){
    if(state.count === state.target) navigator.vibrate([30, 30, 60]);
    else navigator.vibrate(10);
  }

  if(state.count === state.target){
    toast(`Hedef tamamlandı: ${state.target}`);
  }
}

function undo(){
  state.count = Math.max(0, state.count - 1);
  save();
  render();
}

function reset(){
  if(state.count === 0) return;
  if(!confirm(`Sayaç sıfırlansın mı?\nMevcut: ${state.count}`)) return;
  state.count = 0;
  save();
  render();
}

function saveSession(){
  if(state.count === 0){
    toast("Kaydedilecek sayı yok.");
    return;
  }

  const sel = selectedDhikr();
  const entry = {
    dateKey: todayKey(),
    dhikrId: sel.id,
    dhikrName: sel.name,
    count: state.count,
    target: state.target,
    ts: Date.now(),
  };

  state.logs.push(entry);
  state.count = 0;
  save();
  render();
  toast("Kaydedildi.");
}

function clearToday(){
  const t = todayKey();
  if(!confirm("Bugünkü tüm kayıtlar silinsin mi?")) return;
  state.logs = state.logs.filter(x => x.dateKey !== t);
  save();
  render();
  toast("Bugün temizlendi.");
}

// ---------- Modal ----------
function openModal(title, bodyNode){
  el.modalTitle.textContent = title;
  el.modalBody.innerHTML = "";
  el.modalBody.appendChild(bodyNode);
  el.modal.classList.remove("hidden");
}
function closeModal(){
  el.modal.classList.add("hidden");
}
el.closeModalBtn.addEventListener("click", closeModal);
el.modal.addEventListener("click", (e)=>{ if(e.target === el.modal) closeModal(); });

// ---------- Pickers ----------
function openDhikrPicker(){
  const wrap = document.createElement("div");

  state.dhikrs.forEach(d=>{
    const btn = document.createElement("button");
    btn.className = "itemBtn";
    btn.innerHTML = `${escapeHtml(d.name)} ${d.id === state.selectedId ? " ✅" : ""}`;
    btn.addEventListener("click", ()=>{
      state.selectedId = d.id;
      state.count = 0;
      save();
      render();
      closeModal();
    });
    wrap.appendChild(btn);
  });

  const nameInput = document.createElement("input");
  nameInput.className = "field";
  nameInput.placeholder = "Yeni zikir adı (örn: Ya Latif)";
  nameInput.maxLength = 60;

  const addBtn = document.createElement("button");
  addBtn.className = "btn primary";
  addBtn.textContent = "Yeni Zikir Ekle";

  const note = document.createElement("div");
  note.className = "note";
  note.textContent = "Yeni zikir ekleyince listede görünür. Fazilet metnini Dua sayfasında düzenleyebilirsin.";

  addBtn.addEventListener("click", ()=>{
    const name = nameInput.value.trim();
    if(!name){ toast("Zikir adı boş olamaz."); return; }
    const id = "u_" + Date.now();
    state.dhikrs.unshift({id, name});
    state.selectedId = id;
    state.count = 0;

    // yeni zikir için boş fazilet notu ekle
    if(!state.faziletMap[name]){
      state.faziletMap[name] = "Bu zikir için kendi kısa notunu yazabilirsin.";
    }

    save();
    render();
    closeModal();
  });

  wrap.appendChild(document.createElement("div")).style.height = "8px";
  wrap.appendChild(nameInput);
  wrap.appendChild(addBtn);
  wrap.appendChild(note);

  openModal("Zikir Seç", wrap);
}

function openTargetPicker(){
  const wrap = document.createElement("div");

  TARGET_PRESETS.forEach(n=>{
    const btn = document.createElement("button");
    btn.className = "itemBtn";
    btn.innerHTML = `${n} ${n === state.target ? " ✅" : ""}`;
    btn.addEventListener("click", ()=>{
      state.target = n;
      save();
      render();
      closeModal();
    });
    wrap.appendChild(btn);
  });

  const custom = document.createElement("input");
  custom.className = "field";
  custom.placeholder = "Özel hedef (örn: 500)";
  custom.inputMode = "numeric";

  const setBtn = document.createElement("button");
  setBtn.className = "btn primary";
  setBtn.textContent = "Özel Hedef Ayarla";

  setBtn.addEventListener("click", ()=>{
    const val = Number(custom.value.trim());
    if(!Number.isFinite(val) || val <= 0){
      toast("Geçerli bir sayı gir.");
      return;
    }
    state.target = Math.floor(val);
    save();
    render();
    closeModal();
  });

  wrap.appendChild(document.createElement("div")).style.height = "8px";
  wrap.appendChild(custom);
  wrap.appendChild(setBtn);

  openModal("Hedef Seç", wrap);
}

// ---------- Settings ----------
function openSettings(){
  const wrap = document.createElement("div");

  const p1 = document.createElement("div");
  p1.className = "note";
  p1.textContent = "Ayarlar: verileri sıfırlama ve PWA bilgisi.";

  const wipe = document.createElement("button");
  wipe.className = "btn danger";
  wipe.textContent = "Tüm Verileri Sıfırla";

  wipe.addEventListener("click", ()=>{
    if(!confirm("Tüm veriler silinsin mi? (zikirler, kayıtlar, sayaç, dua notları)")) return;
    Object.values(K).forEach(key => localStorage.removeItem(key));
    load();
    save();
    render();
    renderStats();
    renderDua();
    closeModal();
    toast("Sıfırlandı.");
  });

  const about = document.createElement("div");
  about.className = "note";
  about.textContent = "Offline çalışır. Ana ekrana eklemek için tarayıcı menüsünden 'Ana ekrana ekle' seçeneğini de kullanabilirsin.";

  wrap.appendChild(p1);
  wrap.appendChild(about);
  wrap.appendChild(wipe);

  openModal("Ayarlar", wrap);
}

// ---------- Stats ----------
function renderStats(){
  const keys = rangeKeys(statsRange);
  const filtered = state.logs.filter(x => keys.has(x.dateKey));
  const total = filtered.reduce((a,b)=> a + (b.count||0), 0);

  const days = statsRange === "today" ? 1 : Number(statsRange);
  const avg = Math.round(total / Math.max(1, days));

  // top dhikr
  const byDhikr = new Map();
  for(const it of filtered){
    const k = it.dhikrName || "Zikir";
    byDhikr.set(k, (byDhikr.get(k) || 0) + (it.count||0));
  }
  let topName = "—", topCount = 0;
  for(const [k,v] of byDhikr.entries()){
    if(v > topCount){ topCount = v; topName = k; }
  }

  el.statTotal.textContent = String(total);
  el.statAvg.textContent = String(avg);
  el.statTopName.textContent = topName;
  el.statTopCount.textContent = topCount ? `${topCount}` : "0";

  const rangeLabel = (statsRange === "today")
    ? `Aralık: bugün (${todayKey()})`
    : `Aralık: son ${days} gün`;

  el.statRangeLine.textContent = rangeLabel;

  // bars
  el.bars.innerHTML = "";
  const entries = [...byDhikr.entries()].sort((a,b)=> b[1]-a[1]);
  const max = entries.length ? entries[0][1] : 1;

  if(entries.length === 0){
    const empty = document.createElement("div");
    empty.className = "barRow";
    empty.innerHTML = `
      <div class="barTop">
        <div class="barName">Henüz veri yok</div>
        <div class="barNum">0</div>
      </div>
      <div class="barTrack"><div class="barFill" style="width:0%"></div></div>
    `;
    el.bars.appendChild(empty);
  } else {
    for(const [name, val] of entries){
      const row = document.createElement("div");
      row.className = "barRow";
      const pct = Math.round((val / max) * 100);
      row.innerHTML = `
        <div class="barTop">
          <div class="barName">${escapeHtml(name)}</div>
          <div class="barNum">${val}</div>
        </div>
        <div class="barTrack"><div class="barFill" style="width:${pct}%"></div></div>
      `;
      el.bars.appendChild(row);
    }
  }
}

// export/import
function exportData(){
  const payload = {
    v: 2,
    dhikrs: state.dhikrs,
    selectedId: state.selectedId,
    target: state.target,
    count: state.count,
    logs: state.logs,
    duas: state.duas,
    faziletMap: state.faziletMap
  };

  const wrap = document.createElement("div");
  const ta = document.createElement("textarea");
  ta.className = "field";
  ta.style.height = "220px";
  ta.value = JSON.stringify(payload);
  const copy = document.createElement("button");
  copy.className = "btn primary";
  copy.textContent = "Kopyala";
  copy.addEventListener("click", ()=>{
    ta.select();
    document.execCommand("copy");
    toast("Kopyalandı.");
  });

  wrap.appendChild(ta);
  wrap.appendChild(copy);
  wrap.appendChild(Object.assign(document.createElement("div"), { className:"note", textContent:"Bu metni saklayıp sonra İçe Aktar ile geri yükleyebilirsin." }));

  openModal("Dışa Aktar (JSON)", wrap);
}

function importData(){
  const wrap = document.createElement("div");
  const ta = document.createElement("textarea");
  ta.className = "field";
  ta.style.height = "220px";
  ta.placeholder = "Buraya JSON yedeğini yapıştır…";

  const btn = document.createElement("button");
  btn.className = "btn primary";
  btn.textContent = "İçe Aktar";

  btn.addEventListener("click", ()=>{
    const raw = ta.value.trim();
    if(!raw){ toast("JSON boş."); return; }
    let obj;
    try { obj = JSON.parse(raw); } catch { toast("JSON hatalı."); return; }

    // minimal validation
    if(!obj || typeof obj !== "object"){ toast("JSON geçersiz."); return; }

    state.dhikrs = Array.isArray(obj.dhikrs) && obj.dhikrs.length ? obj.dhikrs : state.dhikrs;
    state.selectedId = obj.selectedId || state.selectedId;
    state.target = Number(obj.target) > 0 ? Number(obj.target) : state.target;
    state.count = Number(obj.count) >= 0 ? Number(obj.count) : state.count;
    state.logs = Array.isArray(obj.logs) ? obj.logs : state.logs;
    state.duas = Array.isArray(obj.duas) ? obj.duas : state.duas;
    state.faziletMap = (obj.faziletMap && typeof obj.faziletMap === "object") ? obj.faziletMap : state.faziletMap;

    save();
    render();
    renderStats();
    renderDua();
    closeModal();
    toast("İçe aktarıldı.");
  });

  wrap.appendChild(ta);
  wrap.appendChild(btn);
  wrap.appendChild(Object.assign(document.createElement("div"), { className:"note", textContent:"Uyarı: Mevcut verinin üzerine yazılır." }));

  openModal("İçe Aktar", wrap);
}

// ---------- Dua & Fazilet ----------
function renderDua(){
  // Dua list
  el.duaBox.innerHTML = "";
  const items = state.duas.slice().sort((a,b)=> (b.ts||0)-(a.ts||0));
  if(items.length === 0){
    const empty = document.createElement("div");
    empty.className = "duaItem";
    empty.innerHTML = `
      <div class="duaTitle">Henüz dua notu yok</div>
      <div class="duaMeta">“+ Dua Notu” ile ekleyebilirsin.</div>
    `;
    el.duaBox.appendChild(empty);
  } else {
    items.forEach(d=>{
      const box = document.createElement("div");
      box.className = "duaItem";
      box.innerHTML = `
        <div class="row between">
          <div class="duaTitle">${escapeHtml(d.title || "Dua")}</div>
          <button class="linkBtn" data-del="${escapeHtml(d.id)}">Sil</button>
        </div>
        <div class="duaText">${escapeHtml(d.text || "")}</div>
        <div class="duaMeta">${formatTime(d.ts)} • not</div>
      `;
      box.querySelector("[data-del]")?.addEventListener("click", ()=>{
        if(!confirm("Bu dua notu silinsin mi?")) return;
        state.duas = state.duas.filter(x => x.id !== d.id);
        save();
        renderDua();
        toast("Silindi.");
      });
      el.duaBox.appendChild(box);
    });
  }

  // Fazilet text already updated in render() too
  const sel = selectedDhikr();
  el.fzTitle.textContent = sel.name;
  el.fzText.textContent = state.faziletMap[sel.name] || "Bu zikir için kısa not ekleyebilirsin.";
}

function addDua(){
  const wrap = document.createElement("div");

  const title = document.createElement("input");
  title.className = "field";
  title.placeholder = "Başlık (örn: Niyet)";

  const text = document.createElement("textarea");
  text.className = "field";
  text.style.height = "140px";
  text.placeholder = "Dua metni / not…";

  const btn = document.createElement("button");
  btn.className = "btn primary";
  btn.textContent = "Kaydet";

  btn.addEventListener("click", ()=>{
    const t = title.value.trim() || "Dua";
    const x = text.value.trim();
    if(!x){ toast("Dua metni boş olamaz."); return; }
    state.duas.push({ id: "dua_" + Date.now(), title: t, text: x, ts: Date.now() });
    save();
    renderDua();
    closeModal();
    toast("Kaydedildi.");
  });

  wrap.appendChild(title);
  wrap.appendChild(text);
  wrap.appendChild(btn);
  wrap.appendChild(Object.assign(document.createElement("div"), { className:"note", textContent:"Bu alan kişisel not içindir. İstersen ayarlar menüsünden tüm veriyi sıfırlayabilirsin." }));

  openModal("Dua Notu Ekle", wrap);
}

function editFazilet(){
  const sel = selectedDhikr();
  const wrap = document.createElement("div");

  const ta = document.createElement("textarea");
  ta.className = "field";
  ta.style.height = "180px";
  ta.value = state.faziletMap[sel.name] || "";

  const btn = document.createElement("button");
  btn.className = "btn primary";
  btn.textContent = "Kaydet";

  btn.addEventListener("click", ()=>{
    state.faziletMap[sel.name] = ta.value.trim() || "Bu zikir için kısa not ekleyebilirsin.";
    save();
    render();
    renderDua();
    closeModal();
    toast("Güncellendi.");
  });

  wrap.appendChild(Object.assign(document.createElement("div"), { className:"note", textContent:`Zikir: ${sel.name}` }));
  wrap.appendChild(ta);
  wrap.appendChild(btn);

  openModal("Fazilet Notunu Düzenle", wrap);
}

// ---------- Toast ----------
let toastTimer = null;
function toast(msg){
  let t = document.querySelector(".toast");
  if(!t){
    t = document.createElement("div");
    t.className = "toast";
    document.body.appendChild(t);

    t.style.position = "fixed";
    t.style.left = "50%";
    t.style.bottom = "92px"; // above nav
    t.style.transform = "translateX(-50%)";
    t.style.padding = "10px 12px";
    t.style.borderRadius = "14px";
    t.style.border = "1px solid rgba(255,255,255,.12)";
    t.style.background = "rgba(0,0,0,.55)";
    t.style.backdropFilter = "blur(10px)";
    t.style.color = "white";
    t.style.fontFamily = "ui-monospace, Menlo, Consolas, monospace";
    t.style.fontSize = "12px";
    t.style.zIndex = "9999";
    t.style.transition = "opacity 200ms ease";
  }
  t.textContent = msg;
  t.style.opacity = "1";

  if(toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>{ t.style.opacity = "0"; }, 1700);
}

// ---------- Events ----------
el.tapZone.addEventListener("click", plus);
el.undoBtn.addEventListener("click", undo);
el.resetBtn.addEventListener("click", reset);
el.saveBtn.addEventListener("click", saveSession);

el.dhikrSelectBtn.addEventListener("click", openDhikrPicker);
el.targetBtn.addEventListener("click", openTargetPicker);

el.clearTodayBtn.addEventListener("click", clearToday);
el.settingsBtn.addEventListener("click", openSettings);

el.segBtns.forEach(b=>{
  b.addEventListener("click", ()=>{
    el.segBtns.forEach(x=> x.classList.remove("active"));
    b.classList.add("active");
    statsRange = b.dataset.range;
    renderStats();
  });
});

el.exportBtn.addEventListener("click", exportData);
el.importBtn.addEventListener("click", importData);

el.addDuaBtn.addEventListener("click", addDua);
el.editFzBtn.addEventListener("click", editFazilet);

// prevent double-tap zoom on mobile
let lastTouch = 0;
el.tapZone.addEventListener("touchend", (e)=>{
  const now = Date.now();
  if(now - lastTouch <= 300) e.preventDefault();
  lastTouch = now;
}, {passive:false});

// ---------- PWA install ----------
let deferredPrompt = null;
function setupInstall(){
  // hide by default; show only if installable
  el.installBtn.style.display = "none";

  window.addEventListener("beforeinstallprompt", (e)=>{
    e.preventDefault();
    deferredPrompt = e;
    el.installBtn.style.display = "inline-flex";
  });

  el.installBtn.addEventListener("click", async ()=>{
    if(!deferredPrompt){
      toast("Tarayıcı menüsünden 'Ana ekrana ekle' deneyebilirsin.");
      return;
    }
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    el.installBtn.style.display = "none";
  });
}

// ---------- Service Worker ----------
async function registerSW(){
  if(!("serviceWorker" in navigator)) return;
  try{
    await navigator.serviceWorker.register("service-worker.js");
  }catch(e){
    // ignore
  }
}

// ---------- Boot ----------
load();
save();
render();
setupInstall();
registerSW();
go("counter");
renderStats();
renderDua();
