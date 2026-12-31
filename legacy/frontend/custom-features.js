/* SargCRM custom features (single file). DOM jobs run right after a page change, before paint. */
(()=>{
const jobs=[];let queued=false,obs;
const watch=()=>obs.observe(document.documentElement,{childList:true,subtree:true,characterData:true});
const run=()=>{queued=false;obs.disconnect();for(const j of jobs){if(j.busy)continue;try{const r=j.fn();if(r&&r.then){j.busy=true;r.catch(e=>console.warn(j.name,e)).finally(()=>setTimeout(()=>j.busy=false,j.ms))}}catch(e){if(!j.failed){j.failed=true;console.warn(j.name,e)}}}for(const w of document.querySelectorAll("main,main>div"))if(w.style.display==="none")w.style.display="";watch()};
let last=0;const later=()=>{if(queued)return;queued=true;const wait=150-(performance.now()-last);const go=()=>requestAnimationFrame(()=>{last=performance.now();run()});wait>0?setTimeout(go,wait):go()};
obs=new MutationObserver(later);watch();
setInterval(()=>{if(!document.hidden)later()},1000);
addEventListener("hashchange",later);
const every=name=>(fn,ms,...a)=>{if(ms>1000)return window.setInterval(()=>{if(!document.hidden)fn(...a)},ms);jobs.push({name,fn,ms,busy:false});later();return 0};
const load=(name,code)=>{try{code(every(name))}catch(e){console.warn("Feature failed:",name,e)}};

// ===== sarg-approve-auth =====
load("sarg-approve-auth",setInterval=>{
(()=>{const f=window.fetch;window.fetch=(i,o)=>{const u=String(i&&i.url||i);if(!u.includes('/hr/update-status/'))return f(i,o);const r=new Request(i,o);if(!r.headers.has('Authorization'))for(const s of [localStorage,sessionStorage]){const m=Object.values(s).join(' ').match(/eyJ[\w-]+\.[\w-]+\.[\w-]+/);if(m){r.headers.set('Authorization','Bearer '+m[0]);break}}return f(r)}})();
});

// ===== sarg-tidy.js =====
load("sarg-tidy.js",setInterval=>{
(()=>{
const NAME="Executive Collection";
const all=s=>[...document.querySelectorAll(s)];
const hide=n=>{if(n&&!n.classList.contains("sarg-tidy-hide"))n.classList.add("sarg-tidy-hide")};
const leftSide=n=>{const r=n.getBoundingClientRect();return r.width>0&&r.left<320};
const exact=t=>all("h1,h2,h3,h4,h5,p,span,div").filter(n=>n.textContent.trim()===t).pop();
const css=document.createElement("style");css.textContent=".sarg-tidy-hide{display:none!important}";document.head.append(css);
let original=null;
const sidebar=()=>{
 const found=all("a,button").find(n=>!n.closest(".sarg-exec")&&n.textContent.trim()===NAME);
 if(found){original=found;hide(found)}
 const admin=all("span,p,div,small").some(n=>!n.childElementCount&&n.textContent.trim()==="Admin"&&leftSide(n));
 const msg=all("a,button").find(n=>!n.closest(".sarg-exec")&&n.textContent.trim()==="Messages");
 let item=document.querySelector(".sarg-exec");
 if(!admin||!msg||!original){item?.remove();return}
 const row=msg.closest("li")||msg;
 if(!item){
  item=row.cloneNode(true);item.classList.add("sarg-exec");item.removeAttribute("id");
  const link=item.matches("a,button")?item:item.querySelector("a,button");
  link.removeAttribute("href");link.removeAttribute("aria-current");link.style.cursor="pointer";
  const walker=document.createTreeWalker(item,NodeFilter.SHOW_TEXT);
  for(let t;t=walker.nextNode();)if(t.nodeValue.trim()==="Messages")t.nodeValue=NAME;
  item.querySelector("svg")?.replaceWith(Object.assign(document.createElement("span"),{textContent:"💼"}));
  item.onclick=e=>{e.preventDefault();e.stopPropagation();original.click()};
 }
 if(row.nextElementSibling!==item)row.after(item);
};
const card=()=>{
 if(!/dashboard/i.test(location.hash||location.pathname)||!document.body.textContent.includes("Admin Dashboard"))return;
 for(const n of all("h1,h2,h3,h4,h5,p,span,div,button")){
  if(n.closest(".sarg-exec,.sarg-tidy-hide")||leftSide(n))continue;
  for(const t of n.childNodes)if(t.nodeType===3&&t.nodeValue.trim()===NAME)t.nodeValue="Sales data";
 }
};
const attendance=()=>{
 if(/AttendanceOverview/i.test(location.hash)){document.querySelectorAll("main .sarg-tidy-hide").forEach(n=>n.classList.remove("sarg-tidy-hide"));return}
 const first=exact("Attendence Overview"),week=exact("Weekly Attendance Overview");
 if(!first||!week)return;
 let common=first;while(common&&!common.contains(week))common=common.parentElement;
 if(!common)return;
 const child=n=>{while(n.parentElement!==common)n=n.parentElement;return n};
 const end=child(week);
 for(let n=child(first);n;n=n.nextElementSibling){hide(n);if(n===end)break}
};
setInterval(()=>{sidebar();card();attendance()},500);
})();

});

// ===== sarg-leave.js =====
load("sarg-leave.js",setInterval=>{
(()=>{
const jwt=/eyJ[\w-]+\.[\w-]+\.[\w-]+/;
let seen="",data=null,owner="",asked=0;
const grab=v=>{seen=String(v||"").match(jwt)?.[0]||seen};
const realFetch=window.fetch;
window.fetch=(...a)=>{try{if(String(a[0]?.url||a[0]).includes("/Sarg/api/"))grab(new Headers(a[1]?.headers||a[0]?.headers||{}).get("authorization"))}catch{}return realFetch.apply(window,a)};
const setHeader=XMLHttpRequest.prototype.setRequestHeader;
XMLHttpRequest.prototype.setRequestHeader=function(k,v){if(/^authorization$/i.test(k))grab(v);return setHeader.call(this,k,v)};
const token=()=>{for(const s of [()=>Object.values(localStorage).join(" "),()=>Object.values(sessionStorage).join(" "),()=>document.cookie]){try{const m=s().match(jwt);if(m)return m[0]}catch{}}return seen};
const leaf=t=>[...document.querySelectorAll("h1,h2,h3,h4,h5,h6,p,span,div")].find(n=>!n.closest(".sarg-leave")&&n.textContent.trim()===t&&![...n.children].some(c=>c.textContent.trim()===t));
const el=(css,text)=>{const n=document.createElement("div");n.style.cssText=css;if(text!==undefined)n.textContent=text;return n};
const panel="background:#fff;border:1px solid #e5e7eb;border-radius:12px;box-shadow:0 2px 6px rgba(15,23,42,.08)";
const card=(title,value,sub,color)=>{
 const c=el(panel+";flex:1;min-width:170px;padding:16px;text-align:center");
 c.append(el(`color:${color};font-size:14px;font-weight:600`,title),el(`color:${color};font-size:28px;font-weight:800;margin:6px 0`,String(value)),el("color:#64748b;font-size:12px",sub));
 return c;
};
const chart=months=>{
 const box=el(panel+";padding:16px");box.append(el("font-weight:700;color:#6d28d9;margin-bottom:10px","📊 Approved leave days by month"));
 const bars=el("display:flex;align-items:flex-end;gap:8px;height:130px"),top=Math.max(4,...months);
 "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ").forEach((m,i)=>{
  const col=el("flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;font-size:11px;color:#64748b");
  col.append(el("",months[i]?String(months[i]):""),el(`width:70%;height:${months[i]/top*90}px;min-height:2px;background:#7c3aed;border-radius:4px 4px 0 0`),el("margin-top:4px",m));bars.append(col);
 });
 box.append(bars);return box;
};
const policy=()=>{
 const box=el(panel+";padding:16px;line-height:1.9;color:#334155;font-size:14px");box.append(el("font-weight:700;color:#6d28d9","📋 Leave policy (24 per year)"));
 for(const t of ["🏖️ 12 paid leaves: personal work, travel or functions. Apply in advance.","🤒 12 sick leaves: for illness. A medical certificate is needed for more than 2 days.","✅ TL and HR approval is required. Admin approves HR leave.","⚠️ Leave beyond 24 days is unpaid."])box.append(el("",t));
 return box;
};
const drop=()=>document.querySelectorAll(".sarg-leave").forEach(n=>n.remove());
setInterval(async()=>{
 const total=leaf("Total Leaves"),used=leaf("Used Leaves");
 if(!total||!used){drop();asked=0;return}
 const t=token();if(!t)return;
 if(t!==owner){owner=t;data=null;asked=0;drop()}
 if(Date.now()-asked>20000){
  asked=Date.now();
  try{const r=await realFetch("/Sarg/api/work/leave-summary",{headers:{Authorization:"Bearer "+t}});if(r.ok)data=await r.json()}catch(e){console.warn("Leave summary:",e)}
 }
 if(!data||!total.isConnected)return;
 let grid=total;while(grid&&!grid.textContent.includes("Remaining"))grid=grid.parentElement;
 if(!grid||grid===document.body)return;
 for(const n of [total,used,leaf("Remaining")]){if(!n)continue;let c=n;while(c.parentElement&&c.parentElement!==grid)c=c.parentElement;if(c.parentElement===grid&&c.style.display!=="none")c.style.display="none"}
 if(grid.style.display!=="flex"){grid.style.display="flex";grid.style.justifyContent="flex-end"}
 let top=document.querySelector(".sarg-leave-top"),bottom=document.querySelector(".sarg-leave-bottom");
 if(!top){top=el("display:flex;flex-wrap:wrap;gap:16px;width:100%;margin-bottom:16px");top.className="sarg-leave sarg-leave-top"}
 if(!bottom){bottom=el("display:flex;flex-direction:column;gap:16px;width:100%;margin:16px 0");bottom.className="sarg-leave sarg-leave-bottom"}
 if(grid.previousElementSibling!==top)grid.before(top);
 if(grid.nextElementSibling!==bottom)grid.after(bottom);
 const key=JSON.stringify(data);
 if(top.dataset.v!==key){
  top.dataset.v=key;top.textContent="";bottom.textContent="";
  const all=data.sick+data.paid+data.other,left=(max,n)=>`Used ${n} · Left ${Math.max(0,max-n)}`;
  top.append(card("Total Leaves",24,left(24,all),"#2563eb"),card("Paid Leaves",12,left(12,data.paid),"#15803d"),card("Sick Leaves",12,left(12,data.sick),"#db2777"),card("Pending Leaves",data.pending,"Waiting for approval","#ca8a04"));
  bottom.append(chart(data.months),policy());
 }
},700);
})();

});

// ===== sarg-admin.js =====
load("sarg-admin.js",setInterval=>{
/* sa-emp-fix */
// Field data (fill, view, share) and the Admin dashboard boxes
(function () {
  var token = null, field = null, today = null, open = false, sharing = null, msg = '', tab = 'data', type = 'WEBSITE', detail = null, gp = null, q = '', page = 0, expanded = null, timer;
  var realFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var h = new Headers((init && init.headers) || (input && input.headers) || {});
    var a = h.get('Authorization') || '', url = String((input && input.url) || input);
    if (/\/pass\/logout/i.test(url)) { token = null; field = today = null; close(); }
    else if (a.indexOf('Bearer ') === 0 && a.slice(7) !== token) { token = a.slice(7); field = today = null; close(); setTimeout(load, 0); }
    return realFetch(input, init);
  };
  function api(path, body) {
    var used = token, o = { headers: { Authorization: 'Bearer ' + used } };
    if (body) { o.method = 'POST'; o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(body); }
    return realFetch('/Sarg/api/field' + path, o).then(function (r) {
      if (!r.ok) throw new Error('Could not complete (' + r.status + '). Please try again.');
      return r.json();
    }).then(function (j) { if (used !== token) throw new Error('stale'); return j; });
  }
  function load() {
    if (!token) return;
    api('/me').then(function (j) {
      field = j; paint();
      if (j.manager) return api('/today').then(function (t) { today = t; paint(); });
    }).catch(function () {});
  }

  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var time = function (d) { return d ? new Date(d).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }) : '—'; };
  var date = function (d) { return new Date(d).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' }); };

  var css = [
    '[data-sa-box]>:not(.sa-own):not(.sa-team){display:none!important}',
    '.sa-own{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px;width:100%}',
    '.sa-own h2{font-size:20px;color:#1d4ed8;margin:0;font-weight:600}[data-sa-box="sales"] .sa-own{justify-content:center}.sa-own strong{font-size:24px}.sa-own span{font-weight:600}.sa-own{min-height:72px}',
    '.sa-table{width:100%;border-collapse:collapse;font-size:14px;color:#0f172a}.sa-table th,.sa-table td{padding:9px 12px;text-align:left;border-bottom:1px solid #e2e8f0;vertical-align:top}.sa-table th{background:#eef2ff}',
    '.sa-team{display:block;overflow:auto;max-height:380px;padding:8px}',
    '.sa-side{margin:4px 8px;padding:8px;border-radius:10px;border:1px solid rgba(255,255,255,.5);background:rgba(15,23,42,.6);color:#fff;cursor:pointer;font-weight:600;font-size:13px;flex:none}',
    '#sa-back{position:fixed;inset:0;z-index:60;background:rgba(15,23,42,.6);display:flex;align-items:center;justify-content:center;padding:12px}',
    '#sa-win{background:#fff;color:#0f172a;border-radius:16px;width:min(980px,100%);max-height:90vh;overflow:auto;padding:18px}',
    '#sa-win input,#sa-win select,#sa-win textarea{border:1px solid #cbd5e1;border-radius:8px;padding:8px 10px;font:inherit;width:100%;background:#fff;color:#0f172a}',
    '#sa-win form{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin:12px 0}#sa-win textarea{grid-column:1/-1}',
    '#sa-win button{border:0;border-radius:8px;padding:8px 14px;background:#4338ca;color:#fff;font-weight:600;cursor:pointer}',
    '#sa-win [hidden]{display:none}#sa-win a{color:#15803d;font-weight:700;margin-left:8px}',
    '#sa-win .sa-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}#sa-win .sa-tabs button{background:#e0e7ff;color:#1e1b4b}#sa-win .sa-tabs button[aria-pressed=true]{background:#4338ca;color:#fff}',
    '#sa-win fieldset{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;border:1px solid #c7d2fe;border-radius:12px;padding:12px;min-width:0}#sa-win legend{font-weight:700;color:#3730a3}#sa-win label{font-size:13px}',
    '#sa-win #sa-q{margin:12px 0 8px}#sa-win .sa-name{background:none;color:#3730a3;padding:0;text-align:left;font-size:15px}#sa-win h4{margin:12px 0 6px;color:#3730a3}.sa-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;white-space:pre-wrap;word-break:break-word}#sa-win button:disabled{opacity:.5}',
    '#sa-win .sa-head{display:flex;justify-content:space-between;align-items:center}#sa-win h2{margin:0;font-size:22px}',
    '#sa-win details{grid-column:1/-1;border:1px solid #c7d2fe;border-radius:12px;padding:10px 12px}#sa-win summary{font-weight:700;color:#3730a3;cursor:pointer}#sa-win details fieldset{margin-top:10px}#sa-win select[hidden]{display:none}',
    '#sa-win .sa-rec{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap}',
    '#sa-win .sa-link{display:grid;gap:8px;background:#eef2ff;border-radius:12px;padding:12px;margin-top:12px}',
    '#sa-win .sa-rec{border:1px solid #e2e8f0;border-radius:12px;padding:12px;margin-top:10px}#sa-win pre{white-space:pre-wrap;word-break:break-word;font:inherit;margin:6px 0}',
    '#sa-win label.sa-p{display:inline-flex;gap:6px;margin:4px 12px 4px 0}#sa-win label.sa-p input{width:auto}'
  ].join('');

  // ---------- popup ----------
  function close() { open = false; sharing = null; msg = ''; q = ''; page = 0; gp = null; detail = null; var b = document.getElementById('sa-back'); if (b) b.remove(); }
  function el(id) { return document.getElementById(id); }
  function show() {
    if (!field) return;
    open = true;
    setTimeout(function () { var h = document.querySelector('#sa-win h2'); if (h) h.textContent = 'Executive Collection (' + (field.records.length + field.gpTotal) + ')'; }, 0);
    if (!el('sa-back')) {
      var back = document.createElement('div'); back.id = 'sa-back';
      back.innerHTML = '<div id="sa-win" role="dialog" aria-modal="true" aria-label="Executive Collection"><div class="sa-head"><h2>Executive Collection</h2><button type="button" data-sa="close">Close</button></div>' +
        '<div id="sa-main"><div class="sa-tabs"><button type="button" data-sa="tab-data">Received data</button><button type="button" data-sa="tab-gp">GP data</button></div>' +
        (field.manager ? '<div class="sa-link"><select id="sa-cat" aria-label="Link for"><option value="WEBSITE">Website</option><option value="OTHER">Other</option></select><input id="sa-exec" placeholder="Field executive name"><button type="button" data-sa="link">Create one-time link</button><div id="sa-made"></div></div>' : '') +
        '<div id="sa-databox"><div class="sa-tabs"><button type="button" data-sa="type-WEBSITE">Website</button><button type="button" data-sa="type-OTHER">Other</button></div><div id="sa-list"></div></div>' +
        '<div id="sa-gpbox"><input id="sa-q" type="search" placeholder="Search GP name, taluka, district, sarpanch or mobile" aria-label="Search GP data"><button type="button" data-sa="gp-new">+ Add GP</button><form id="sa-gpform" hidden></form><div id="sa-gplist"></div></div></div>' +
        '<div id="sa-detail" hidden></div><div id="sa-msg" role="status"></div></div>';
      back.querySelector('#sa-gpform').innerHTML = window.sargGpForm() + '<button>Save GP data</button>';
      document.body.appendChild(back);
    }
    tabs(); list();
  }
  function tabs() {
    if (!el('sa-back')) return;
    el('sa-databox').hidden = tab !== 'data';
    el('sa-gpbox').hidden = tab !== 'gp';
    var cat = el('sa-cat');
    if (cat) { // a link made on the GP tab is always a GP link
      cat.hidden = tab === 'gp';
      el('sa-made').innerHTML = '';
    }
    document.querySelectorAll('.sa-tabs button').forEach(function (b) {
      var k = b.getAttribute('data-sa');
      b.setAttribute('aria-pressed', k === 'tab-' + tab || k === 'type-' + type);
    });
  }
  // every filled field of a record, grouped: [section, [[label, value]]]
  function parts(r) {
    var pick = function (data, list) { return list.filter(function (f) { return data[f[0]]; }).map(function (f) { return [f[1], data[f[0]]]; }); };
    if (r.gp) return window.SARG_GP.map(function (s) { return [s[0], pick(r.gp, s[1])]; }).filter(function (s) { return s[1].length; });
    var base = [['Company', r.company], ['Work', r.workType], ['Contact', r.customerName], ['Phone', r.phone], ['Place', r.place], ['Purpose', r.purpose], ['Budget', r.budget], ['Needed by', r.timeline], ['Details', r.details]]
      .filter(function (x) { return x[1]; });
    return [['Details', base.concat(pick(r.extra || {}, window.SARG_WEB))]];
  }
  function text(r) {
    return parts(r).map(function (s) { return s[0].toUpperCase() + '\n' + s[1].map(function (x) { return x[0] + ': ' + x[1]; }).join('\n'); }).join('\n\n');
  }
  function list() {
    if (!el('sa-back')) return;
    el('sa-msg').textContent = msg;
    var shown = field.records.filter(function (r) { return (r.category === 'OTHER' ? 'OTHER' : 'WEBSITE') === type; });
    el('sa-list').innerHTML = shown.map(function (r) {
      return '<div class="sa-rec"><div><b>' + esc(r.company || r.customerName) + '</b><br>' + esc([r.customerName, r.phone].filter(Boolean).join(' · ')) + '<br><small>' + date(r.createdAt) + ' · ' + esc(r.filledBy || r.by) + '</small></div>' +
        '<button type="button" data-sa="view" data-id="' + r.id + '">Advanced view</button></div>';
    }).join('') || '<p>No data yet.</p>';
    gpList();
    if (tab === 'data') seen(shown.map(function (r) { return r.id; }));
    showDetail();
  }
  function gpList() {
    var box = el('sa-gplist');
    if (!box) return;
    if (!gp) { box.innerHTML = tab === 'gp' ? '<p>Loading…</p>' : ''; return; }
    var rows = gp.rows.map(function (r) {
      var d = r.gp || {};
      return '<tr><td><b>' + esc(d.gpName || '(GP name not filled)') + '</b></td><td>' + esc(d.district) + '</td><td>' + esc(d.taluka) + '</td><td>' + esc(d.sarpanchName) + '<br>' + esc(d.sarpanchMobile) + '</td><td><button type="button" data-sa="view" data-id="' + r.id + '">Advanced view</button></td></tr>';
    }).join('');
    var pages = Math.max(1, Math.ceil(gp.total / 25));
    box.innerHTML = '<p><b>' + gp.total + '</b> GP records</p>' + (rows ? '<div class="sa-scroll"><table class="sa-table"><thead><tr><th>GP name</th><th>District</th><th>Taluka</th><th>Sarpanch</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p><button type="button" data-sa="gp-prev"' + (page ? '' : ' disabled') + '>Previous</button> Page ' + (page + 1) + ' of ' + pages + ' <button type="button" data-sa="gp-next"' + (page + 1 < pages ? '' : ' disabled') + '>Next</button></p>' : '<p>No GP data found.</p>');
    if (tab === 'gp') seen(gp.rows.map(function (r) { return r.id; }));
  }
  // the full form of one record, with sharing
  function showDetail() {
    var box = el('sa-detail');
    var r = detail && field.records.concat(gp ? gp.rows : []).filter(function (x) { return x.id === detail; })[0];
    el('sa-main').hidden = !!r;
    box.hidden = !r;
    if (!r) { box.innerHTML = ''; return; }
    var names = field.people.filter(function (p) { return r.sharedWith.indexOf(p.id) >= 0; }).map(function (p) { return p.name; });
    var html = '<button type="button" data-sa="back">‹ Back</button><p><small>' + date(r.createdAt) + ' · ' + esc(r.filledBy || r.by) + '</small></p>' +
      parts(r).map(function (s) {
        return '<h4>' + s[0] + '</h4><div class="sa-grid">' + s[1].map(function (x) { return '<div><small>' + x[0] + '</small><br>' + esc(x[1]) + '</div>'; }).join('') + '</div>';
      }).join('') + '<p></p>';
    if (r.canShare) {
      html += '<button type="button" data-sa="share">Share with employee</button> <a target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(text(r)) + '">Send on WhatsApp</a>' +
        (names.length ? '<div>Shared with: ' + esc(names.join(', ')) + '</div>' : '');
      if (sharing) html += '<div>' + field.people.map(function (p) {
        return '<label class="sa-p"><input type="checkbox" value="' + p.id + '"' + (r.sharedWith.indexOf(p.id) >= 0 ? ' checked' : '') + '>' + esc(p.name) + '</label>';
      }).join('') + '<br><button type="button" data-sa="send" data-id="' + r.id + '">Save sharing</button></div>';
    }
    box.innerHTML = html;
  }
  function loadGp() {
    var asked = q + '|' + page;
    api('/gp?q=' + encodeURIComponent(q) + '&page=' + page).then(function (j) { if (asked === q + '|' + page) { gp = j; gpList(); showDetail(); } }).catch(fail);
  }
  // what has been looked at is no longer "new"
  function getSeen() { try { return JSON.parse(localStorage.getItem('sa-seen')) || []; } catch (e) { return []; } }
  function seen(ids) {
    var all = getSeen();
    ids.forEach(function (i) { if (all.indexOf(i) < 0) all.push(i); });
    try { localStorage.setItem('sa-seen', JSON.stringify(all)); } catch (e) {}
  }
  function fresh() {
    var old = getSeen();
    return field.records.filter(function (r) { return !r.canShare; }).map(function (r) { return r.id; }).concat(field.gpShared || [])
      .filter(function (i) { return old.indexOf(i) < 0; }).length;
  }
  function load2() { api('/me').then(function (j) { field = j; list(); }).catch(fail); }
  function fail(e) { if (e.message !== 'stale') { msg = e.message; if (el('sa-msg')) el('sa-msg').textContent = msg; } }

  document.addEventListener('input', function (e) {
    if (e.target.id !== 'sa-q') return;
    q = e.target.value; page = 0;
    clearTimeout(timer); timer = setTimeout(loadGp, 300);
  });
  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'sa-gpform') return;
    e.preventDefault();
    var f = e.target, data = { category: 'GP' }, btn = f.lastElementChild;
    new FormData(f).forEach(function (v, k) { data[k] = v; });
    btn.disabled = true;
    api('/add', data).then(function () { f.reset(); f.hidden = true; msg = 'Saved: ' + (data.gpName || 'GP data'); loadGp(); load2(); })
      .catch(function (x) { x.message = 'Not saved. Fill at least one field and try again.'; fail(x); })
      .then(function () { btn.disabled = false; });
  }, true);
  window.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var box = e.target.closest('[data-sa-box]');
    if (box && !/^(team|emp)$/.test(box.getAttribute('data-sa-box'))) { // these two boxes no longer open their old pages
      e.preventDefault(); e.stopPropagation();
      if (box.getAttribute('data-sa-box') === 'sales') show();
      return;
    }
    if (e.target.id === 'sa-back') return close();
    var b = e.target.closest('[data-sa]');
    if (!b) return;
    var k = b.getAttribute('data-sa'), id = +b.getAttribute('data-id');
    msg = '';
    if (k === 'open') show();
    else if (k === 'close') close();
    else if (k.indexOf('tab-') === 0) { tab = k.slice(4); tabs(); list(); if (tab === 'data') load2(); else loadGp(); }
    else if (k.indexOf('type-') === 0) { type = k.slice(5); tabs(); list(); }
    else if (k === 'view') { detail = id; sharing = false; showDetail(); el('sa-win').scrollTop = 0; }
    else if (k === 'back') { detail = null; showDetail(); }
    else if (k === 'share') { sharing = !sharing; showDetail(); }
    else if (k === 'gp-new') { el('sa-gpform').hidden = !el('sa-gpform').hidden; }
    else if (k === 'gp-prev' || k === 'gp-next') { page += k === 'gp-next' ? 1 : -1; loadGp(); }
    else if (k === 'link') {
      b.disabled = true;
      api('/link', { category: tab === 'gp' ? 'GP' : el('sa-cat').value, executive: el('sa-exec').value }).then(function (j) {
        var url = location.origin + '/field-form.html#' + j.token;
        el('sa-made').innerHTML = '<input id="sa-url" readonly value="' + esc(url) + '"><button type="button" data-sa="copy">Copy</button> <a target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent('Please fill this form: ' + url) + '">Send on WhatsApp</a><div>Works for one submission, within 7 days.</div>';
      }).catch(fail).then(function () { b.disabled = false; });
    }
    else if (k === 'copy') { var u = el('sa-url'); u.select(); if (document.execCommand('copy')) b.textContent = 'Copied'; }
    else if (k === 'send') {
      var ids = Array.prototype.map.call(el('sa-detail').querySelectorAll('input:checked'), function (i) { return +i.value; });
      api('/share/' + id, ids).then(function () { sharing = false; msg = 'Sharing saved.'; load2(); if (tab === 'gp') loadGp(); }).catch(fail);
    }
  }, true);
  document.addEventListener('keydown', function (e) { if (open && e.key === 'Escape') close(); });

  // ---------- page ----------
  function own(host, key, cls, html) {
    host.setAttribute('data-sa-box', key);
    var el = host.querySelector(':scope>.sa-own, :scope>.sa-team');
    if (!el) { el = document.createElement('div'); el.className = cls; host.appendChild(el); }
    if (el._html !== html) el.innerHTML = el._html = html;
  }
  function paint() {
    if (!document.body) return;
    var content = document.querySelector('[data-sidebar="content"]'), side = document.getElementById('sa-side');
    if (!field) { if (side) side.remove(); return; }
    var foot = document.querySelector('[data-sidebar="footer"]');
    if (foot && /Admin\s*$/.test(foot.textContent.trim())) { if (side) side.remove(); side = null; content = null; }
    if (content && !side) {
      side = document.createElement('button');
      side.type = 'button'; side.id = 'sa-side'; side.className = 'sa-side'; side.setAttribute('data-sa', 'open'); side.title = 'Field data';
      content.parentNode.insertBefore(side, content.nextSibling);
    }
    if (side) {
      var n = fresh(), label = content && content.clientWidth < 120 ? '✎' : 'Executive Collection' + (n ? ' (' + n + ' new)' : '');
      if (side.textContent !== label) side.textContent = label;
    }
    if (!today || !/admindashboard/i.test(location.hash)) return;
    document.querySelectorAll('main .single-container').forEach(function (c) {
      var key = c.getAttribute('data-sa-box') || (/Accounting/.test(c.textContent) ? 'count' : /^\s*Sales/.test(c.textContent) ? 'sales' : /Employee/.test(c.textContent) ? 'emp' : '');
      var here = today.team.filter(function (p) { return p.state !== 'absent'; }).length;
      if (key === 'count') own(c, key, 'sa-own', '<h2>Today</h2><span><strong style="color:#15803d">' + here + '</strong> Login</span><span><strong style="color:#dc2626">' + (today.team.length - here) + '</strong> NLogin</span>');
      if (key === 'sales') own(c, key, 'sa-own', '<h2 style="color:#a16207">Executive Collection</h2>');
      if (key === 'emp') own(c, key, 'sa-own', '<h2 style="color:#4a044e">Total Employees</h2><strong>' + today.team.length + '</strong>');
    });
    var title = Array.prototype.filter.call(document.querySelectorAll('main p, main div, main h3'), function (n) { return !n.children.length && n.textContent === 'Sales Ratio'; })[0];
    var host = document.querySelector('main [data-sa-box="team"]') || (title && (title.closest('.main-container') || title.parentElement.parentElement));
    if (host) {
      var rows = today.team.filter(function (p) { return p.state !== 'absent'; }).map(function (p) {
        return '<tr><td>' + esc(p.name) + '</td><td>' + (p.state === 'in' ? '🟢 Logged in' : 'Logged out') + '</td><td>' + time(p.firstIn) + '</td><td>' + time(p.lastOut) + '</td><td>' +
          (p.seconds == null ? '—' : Math.floor(p.seconds / 3600) + 'h ' + Math.floor(p.seconds / 60) % 60 + 'm') + '</td></tr>';
      }).join('');
      own(host, 'team', 'sa-team', '<h3 style="margin:4px 8px 10px;font-size:18px;font-weight:700">Today’s team</h3><table class="sa-table"><thead><tr><th>Name</th><th>Status</th><th>In</th><th>Out</th><th>Hours</th></tr></thead><tbody>' + rows + '</tbody></table>');
    }
  }
  // sa-sales-page
  function extra() {
    var main = document.querySelector('main');
    if (!main) return;
    Array.prototype.forEach.call(document.querySelectorAll('[data-sidebar="sidebar"] span, [data-sidebar="sidebar"] a'), function (n) {
      if (!n.children.length && n.textContent.trim() === 'Sales and Marketing') n.textContent = 'Executive Collection';
    });
    var head = Array.prototype.filter.call(main.querySelectorAll('h1,h2,h3,h4,p,span,div'), function (n) { return !n.children.length && n.textContent.trim() === 'Our Products'; })[0];
    if (head) {
      var card = head;
      while (card.parentElement !== main && !card.querySelector('table')) card = card.parentElement;
      if (!card.matches('main,main>div,main>div>div') && card.querySelector('table') && !card.querySelector('[data-sa-box]')) card.style.display = 'none';
    }
    var on = /sales/i.test(location.hash) && !!field, page = document.getElementById('sa-page');
    main.classList.toggle('sa-salesmain', on);
    if (!on) { if (page) page.remove(); return; }
    if (!page) { page = document.createElement('div'); page.id = 'sa-page'; main.appendChild(page); }
    var box = function (label, n, colour) { return '<div style="flex:1;min-width:200px;padding:22px;border-radius:14px;color:#fff;background:' + colour + '"><div style="font-weight:600">' + label + '</div><div style="font-size:38px;font-weight:700">' + n + '</div></div>'; };
    var html = '<h1 style="font-size:32px;font-weight:700;color:#4338ca;margin:0 0 18px">Executive Collection</h1><div style="display:flex;flex-wrap:wrap;gap:16px">' +
      box('Total data received', field.records.length + field.gpTotal, '#4338ca') + box('GP data', field.gpTotal, '#0f766e') + box('Website / Other', field.records.length, '#a21caf') +
      '</div><button type="button" data-sa="open" style="margin-top:20px;padding:13px 26px;border-radius:10px;background:#1d4ed8;color:#fff;font-weight:600;cursor:pointer">Open data</button>';
    if (page._html !== html) page.innerHTML = page._html = html;
  }
  document.addEventListener('DOMContentLoaded', function () {
    setInterval(extra, 700);
    var st = document.createElement('style'); st.textContent = 'main.sa-salesmain>:not(#sa-page){display:none!important}#sa-page{padding:20px;width:100%}'; document.head.appendChild(st);
    var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
    setInterval(paint, 1000);
    setInterval(load, 30000);
    window.addEventListener('hashchange', load);
  });
})();

});

// ===== sarg-month.js =====
load("sarg-month.js",setInterval=>{
(()=>{
const jwt=/eyJ[\w-]+\.[\w-]+\.[\w-]+/;
let data=null,at=0,token="",asked=0;
const take=d=>{if(d&&typeof d.monthSeconds==="number"){data=d;at=Date.now()}};
const grab=v=>{token=String(v||"").match(jwt)?.[0]||token};
const realFetch=window.fetch;
window.fetch=async(...a)=>{
 const url=String(a[0]?.url||a[0]);
 try{if(url.includes("/Sarg/"))grab(new Headers(a[1]?.headers||a[0]?.headers||{}).get("authorization"))}catch{}
 const r=await realFetch.apply(window,a);
 if(url.includes("/Sarg/api/work/"))r.clone().json().then(take).catch(()=>{});
 return r;
};
const xp=XMLHttpRequest.prototype,open=xp.open,header=xp.setRequestHeader;
xp.setRequestHeader=function(k,v){if(/^authorization$/i.test(k))grab(v);return header.call(this,k,v)};
xp.open=function(m,u,...r){if(String(u).includes("/Sarg/api/work/"))this.addEventListener("load",()=>{try{take(this.responseType==="json"?this.response:JSON.parse(this.responseText))}catch{}});return open.call(this,m,u,...r)};
const stored=()=>{for(const s of [()=>Object.values(localStorage).join(" "),()=>Object.values(sessionStorage).join(" "),()=>document.cookie]){try{const m=s().match(jwt);if(m)return m[0]}catch{}}return ""};
const ask=async()=>{
 const t=stored()||token;if(!t)return;
 try{const r=await realFetch("/Sarg/api/work/me",{headers:{Authorization:"Bearer "+t}});if(r.ok)take(await r.json())}catch(e){console.warn("Month hours:",e)}
};
const hm=s=>`${Math.floor(s/3600)}h ${String(Math.floor(s%3600/60)).padStart(2,"0")}m`;
const roots=(root,out=[root])=>{for(const n of root.querySelectorAll("*"))if(n.shadowRoot){out.push(n.shadowRoot);roots(n.shadowRoot,out)}return out};
setInterval(()=>{
 if(Date.now()-asked>20000){asked=Date.now();ask()}
 if(!data)return;
 const done=data.monthSeconds+(data.runningSince?(Date.now()-at)/1000:0),target=data.monthTargetMinutes*60;
 const text=`This month ${hm(done)} of ${hm(target)} · ${hm(Math.max(0,target-done))} left`;
 for(const root of roots(document.body))for(const n of root.querySelectorAll("div,span,p,small")){
  if(n.classList.contains("sarg-month")||n.textContent.length>60||!/this week/i.test(n.textContent)||n.querySelector("div,p"))continue;
  if([...n.children].some(c=>/this week/i.test(c.textContent)))continue;
  let line=n.parentElement?.querySelector(":scope > .sarg-month");
  if(!line){line=document.createElement("div");line.className="sarg-month";line.style.cssText="margin:6px 0;font-size:12px;font-weight:600";n.after(line)}
  if(line.textContent!==text)line.textContent=text;
 }
},1000);
})();

});

// ===== time-widget.js =====
load("time-widget.js",setInterval=>{
// Sidebar timer, dashboard Check In / Check Out, weekly 45 hr progress and HR report
(function () {
  var token = null, data = null, dataAt = 0, busy = false, error = '', loading = false;
  var report = null, week = 0, reportOpen = false, rendered = '';
  var realFetch = window.fetch.bind(window);

  // pick up the login token from the app's own requests
  window.fetch = function (input, init) {
    var h = new Headers((init && init.headers) || (input && input.headers) || {});
    var a = h.get('Authorization') || '', url = String((input && input.url) || input);
    var logout = /\/pass\/logout/i.test(url);
    if (logout) reset();
    else if (a.indexOf('Bearer ') === 0 && a.slice(7) !== token) { reset(); token = a.slice(7); load(); }
    return realFetch(input, init);
  };
  function reset() { token = null; data = null; report = null; reportOpen = false; week = 0; error = ''; }

  function api(path, method) {
    var used = token;
    return realFetch('/Sarg/api/work' + path, { method: method || 'GET', headers: { Authorization: 'Bearer ' + used } })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status === 401 || r.status === 403 ? 'Session expired. Log in again.' : 'Server error (' + r.status + ')');
        return r.json();
      })
      .then(function (j) { if (used !== token) throw new Error('stale'); return j; });
  }
  function fail(e) { if (e.message !== 'stale') error = e.message; }
  function load() {
    if (!token || loading) return;
    loading = true;
    api('/me').then(function (j) { data = j; dataAt = Date.now(); error = ''; }, fail)
      .then(function () { loading = false; paint(); });
  }
  function toggle() {
    if (busy || !data) return;
    busy = true; paint();
    api(data.runningSince ? '/check-out' : '/check-in', 'POST')
      .then(function (j) { data = j; dataAt = Date.now(); error = ''; if (reportOpen) loadReport(); }, fail)
      .then(function () { busy = false; paint(); });
  }
  function loadReport() {
    api('/report?week=' + week).then(function (j) { report = j; }, fail).then(paint);
  }

  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var time = function (d) { return d ? new Date(d).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }) : '—'; };
  var date = function (d) { return new Date(d).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short' }); };
  var hm = function (s) { var m = Math.floor(s / 60); return Math.floor(m / 60) + 'h ' + String(m % 60).padStart(2, '0') + 'm'; };
  var hms = function (s) { return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(function (n) { return String(n).padStart(2, '0'); }).join(':'); };

  // seconds gained since the last server answer while the timer runs
  function extra() { return data && data.runningSince ? Math.floor((Date.now() - dataAt) / 1000) : 0; }
  function todaySec() { return data.daySeconds[data.todayIndex] + extra(); }
  function weekSec() { return data.weekSeconds + extra(); }

  var css = [
    '.sw-side{margin:8px;padding:12px;border-radius:12px;background:rgba(15,23,42,.72);color:#fff;font-size:12px;flex:none}',
    '.sw-side b{display:block;font-size:24px;font-variant-numeric:tabular-nums;margin:2px 0 6px}',
    '.sw-side.sw-mini{margin:4px 0;padding:6px 0;text-align:center;font-size:9px}.sw-mini b{font-size:10px;margin:0}.sw-mini .sw-more,.sw-mini .sw-clock{display:none}',
    '.sw-bar{height:6px;border-radius:6px;background:rgba(148,163,184,.35);overflow:hidden;margin:4px 0}.sw-bar i{display:block;height:100%;background:#22c55e}',
    '.sw-btn{border:0;border-radius:10px;padding:10px 22px;font-weight:700;font-size:14px;color:#fff;cursor:pointer;background:#15803d}',
    '.sw-btn.sw-out{background:#dc2626}.sw-btn:disabled{opacity:.6;cursor:wait}.sw-side .sw-btn{width:100%;padding:7px;margin-top:6px;font-size:12px}',
    '.sw-card{margin:12px 20px;padding:20px;border-radius:16px;color:#fff;background:linear-gradient(115deg,#172554,#3730a3 55%,#6b21a8)}',
    '.sw-top{display:flex;flex-wrap:wrap;gap:24px;align-items:center;justify-content:space-between}',
    '.sw-clock{font-size:42px;font-weight:700;line-height:1.1;font-variant-numeric:tabular-nums}',
    '.sw-days{display:flex;gap:10px;align-items:flex-end}.sw-day{width:34px;text-align:center;font-size:11px}',
    '.sw-col{height:64px;border-radius:8px;background:rgba(255,255,255,.14);display:flex;align-items:flex-end;overflow:hidden;margin-bottom:4px}',
    '.sw-col i{display:block;width:100%;background:#4ade80}.sw-day.sw-today{font-weight:800}.sw-today .sw-col{outline:2px solid #fff}',
    '.sw-link{background:none;border:1px solid rgba(255,255,255,.5);color:#fff;border-radius:8px;padding:6px 12px;cursor:pointer;margin-top:12px;margin-right:8px}',
    '.sw-report{margin-top:12px;background:#fff;color:#0f172a;border-radius:12px;overflow:auto;max-height:360px}',
    '.sw-report table{width:100%;border-collapse:collapse;font-size:13px}.sw-report th,.sw-report td{padding:8px 12px;text-align:left;border-bottom:1px solid #e2e8f0;vertical-align:top;white-space:nowrap}',
    '.sw-report th{position:sticky;top:0;background:#eef2ff}',
    '.sw-side button:focus-visible,.sw-card button:focus-visible,.sw-card summary:focus-visible{outline:3px solid #facc15;outline-offset:2px}',
    // small polish for the existing dashboard cards
    '.single-container{border-top:4px solid #4f46e5;transition:transform .15s}.single-container:hover{transform:translateY(-3px)}',
    '.single-container:nth-child(2){border-top-color:#ca8a04}.single-container:nth-child(3){border-top-color:#7e22ce}',
    '.main-container{border-radius:16px}.products-container tbody tr:hover{filter:brightness(.95)}',
    // greeting, name and date: dark text so they can be read on the light page
    'header>video[data-sw-off]{display:none}',
    'header:has(>video) :is(h1,p,span,div){color:#1e1b4b!important;text-shadow:none!important;filter:none}',
    'header:has(>video) h1.font-mono{color:#7e22ce!important;font-family:inherit!important;font-size:1.875rem!important;line-height:2.25rem!important;font-weight:700!important;margin-top:0!important}',
    'header:has(>video) p{margin-top:8px!important;margin-bottom:0!important}',
    'header:has(>video) [class*="backdrop-blur"]{background:#fff!important;border-color:#c7d2fe!important}'
,
    // lighter timer card
    '.sw-card{padding:14px 20px}.sw-clock{font-size:34px}.sw-col{height:44px}.sw-link{margin-top:8px}',
    // HR greeting, laid out like the employee one
    '.sw-hello{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:12px 24px}',
    '.sw-hello b{display:block;font-size:1.875rem;line-height:2.25rem;color:#1e1b4b}.sw-hello p{margin-top:8px;font-size:1.25rem;font-weight:300;color:#1e1b4b}',
    '.sw-date{background:#fff;border:1px solid #c7d2fe;border-radius:16px;padding:14px 24px;font-weight:600;color:#1e1b4b;white-space:nowrap}',
    'header:has(>video) h1.font-mono{display:none!important}',
    'div:has(>img[alt="Running Person"]){display:none!important}',
    'h1[data-sw-hr]{display:none!important}',
    // slimmer Approval and Feedback title bars
    '[class*="bg-blue-900"][class*="rounded-t-xl"]{padding:8px 14px!important;background:linear-gradient(100deg,#3730a3,#6d28d9)!important}',
    '[class*="bg-blue-900"][class*="rounded-t-xl"] h3{font-size:14px!important}[class*="bg-blue-900"][class*="rounded-t-xl"] button{padding:2px 12px!important;font-size:12px!important}'
,
    // Approval and Feedback: a bar on the page, the table opens as a popup
    '[data-sw-panel]>:not(:first-child){display:none!important}',
    '[data-sw-panel]>:first-child{cursor:pointer;border-radius:14px!important;display:flex!important;align-items:center;gap:10px;padding:14px 18px!important}',
    '[data-sw-panel]>:first-child::after{content:attr(data-sw-note) "  \\203A";margin-left:auto;color:#fff;font-size:13px;font-weight:600;white-space:pre}',
    '[data-sw-panel]:not([data-sw-open]) button{display:none}',
    '[data-sw-panel]>:first-child:hover{filter:brightness(1.12)}[data-sw-panel]>:first-child:focus-visible{outline:3px solid #facc15}',
    '[data-sw-panel][data-sw-open]{position:fixed;z-index:45;left:50%;top:50%;transform:translate(-50%,-50%);width:min(920px,94vw);max-height:84vh;overflow:auto;background:#fff;border-radius:16px;box-shadow:0 0 0 100vmax rgba(15,23,42,.6),0 24px 60px rgba(0,0,0,.4)}',
    '[data-sw-panel][data-sw-open]>:not(:first-child){display:block!important;max-height:none!important}[data-sw-panel][data-sw-open]>table:not(:first-child){display:table!important;width:100%!important}',
    '[data-sw-panel][data-sw-open]>:first-child{position:sticky;top:0;z-index:11;cursor:default;border-radius:16px 16px 0 0!important}',
    '[data-sw-panel][data-sw-open]>:first-child::after{content:"Close  \\2715";cursor:pointer}',
    '[data-sw-panel][data-sw-open]>:first-child>div{margin-left:auto}[data-sw-panel][data-sw-open]>:first-child>div+*{margin-left:0}',
    '@media (prefers-reduced-motion:no-preference){[data-sw-panel][data-sw-open]{animation:sw-pop .22s ease-out}}',
    '@keyframes sw-pop{from{opacity:0;transform:translate(-50%,-46%) scale(.94)}}',
    '@property --sw-a{syntax:"<angle>";inherits:false;initial-value:0deg}',
    '@keyframes sw-spin{to{--sw-a:360deg}}',
    '@keyframes sw-drift{from{background-position:0% 0%,100% 100%}to{background-position:100% 60%,0% 20%}}',
    '[data-sidebar="sidebar"]{position:relative;isolation:isolate;overflow:hidden;background:linear-gradient(170deg,#1e1b4b 0%,#3b0764 55%,#701a4b 100%)!important}',
    '[data-sidebar="sidebar"]::before{content:"";position:absolute;inset:0;z-index:20;pointer-events:none;border-radius:inherit;padding:3px;background:conic-gradient(from var(--sw-a),transparent 0 45%,#8b5cf6 70%,#ec4899 92%,transparent);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:sw-spin 5s linear infinite}',
    '[data-sidebar="sidebar"]::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(closest-side,rgba(236,72,153,.45),transparent),radial-gradient(closest-side,rgba(139,92,246,.45),transparent);background-size:220% 60%;background-repeat:no-repeat;animation:sw-drift 9s ease-in-out infinite alternate}',
    '[data-sidebar="sidebar"] [data-sidebar="menu-button"]:hover{background:rgba(236,72,153,.28)!important;color:#fff!important}',
    '[data-sidebar="sidebar"] [data-sidebar="menu-button"][data-active="true"],[data-sidebar="sidebar"] [data-sidebar="menu-button"][aria-current="page"],[data-sidebar="sidebar"] a[aria-current="page"]{background:linear-gradient(90deg,#ec4899,#8b5cf6)!important;color:#fff!important}',
    '@media (prefers-reduced-motion:reduce){[data-sidebar="sidebar"]::before,[data-sidebar="sidebar"]::after{animation:none}}',,
    '#sw-side{background:transparent!important;border:0!important;padding:4px 8px!important}',
    '#sw-side .sw-btn{width:100%}',
    '[data-sidebar="header"] .logo{cursor:pointer}',
    '[data-sidebar="sidebar"] [data-sidebar="menu-button"]>svg:first-child{width:26px!important;height:26px!important;padding:5px;border-radius:8px;color:#fff;background:#6366f1;box-shadow:0 2px 6px rgba(0,0,0,.35)}',
    '[data-sidebar="menu-item"]:nth-child(6n+1)>[data-sidebar="menu-button"]>svg:first-child,[data-sidebar="menu-item"]:nth-child(6n+1)>*>[data-sidebar="menu-button"]>svg:first-child{background:#0ea5e9!important}',
    '[data-sidebar="menu-item"]:nth-child(6n+2)>[data-sidebar="menu-button"]>svg:first-child,[data-sidebar="menu-item"]:nth-child(6n+2)>*>[data-sidebar="menu-button"]>svg:first-child{background:#f59e0b!important}',
    '[data-sidebar="menu-item"]:nth-child(6n+3)>[data-sidebar="menu-button"]>svg:first-child,[data-sidebar="menu-item"]:nth-child(6n+3)>*>[data-sidebar="menu-button"]>svg:first-child{background:#10b981!important}',
    '[data-sidebar="menu-item"]:nth-child(6n+4)>[data-sidebar="menu-button"]>svg:first-child,[data-sidebar="menu-item"]:nth-child(6n+4)>*>[data-sidebar="menu-button"]>svg:first-child{background:#ec4899!important}',
    '[data-sidebar="menu-item"]:nth-child(6n+5)>[data-sidebar="menu-button"]>svg:first-child,[data-sidebar="menu-item"]:nth-child(6n+5)>*>[data-sidebar="menu-button"]>svg:first-child{background:#8b5cf6!important}',
    '[data-sidebar="menu-item"]:nth-child(6n+6)>[data-sidebar="menu-button"]>svg:first-child,[data-sidebar="menu-item"]:nth-child(6n+6)>*>[data-sidebar="menu-button"]>svg:first-child{background:#ef4444!important}',
    '.sw-leave{background:#fff;border-radius:14px;padding:18px;margin-top:14px;box-shadow:0 2px 10px rgba(0,0,0,.08)}',
    '.sw-leave h3{color:#6d28d9;font-weight:700;margin-bottom:8px}',
    '.sw-leave li{margin:4px 0}',
    '.sw-leave .sw-scroll{max-height:300px;overflow:auto;margin-top:12px}',
    '.sw-leave table{width:100%;text-align:left}',
    '.sw-leave th{background:#ede9fe;position:sticky;top:0}',
    '.sw-leave td,.sw-leave th{padding:8px;border-bottom:1px solid #e2e8f0}'
  ].join('');

  function button() {
    var on = data.runningSince;
    return '<button type="button" class="sw-btn' + (on ? ' sw-out' : '') + '" data-sw="toggle"' + (busy ? ' disabled' : '') + '>' + (on ? 'Check out' : 'Check in') + '</button>';
  }
  function bar() {
    return '<div class="sw-bar"><i data-week-bar></i></div>';
  }
  function sideHtml() {
    return '<div class="sw-clock" data-t="now" style="text-align:center;color:#fff;font-size:26px;font-weight:700;padding:8px"></div>';
  }
  function cardHtml() {
    var days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(function (n, i) {
      return '<div class="sw-day' + (i === data.todayIndex ? ' sw-today' : '') + '" data-day="' + i + '"><div class="sw-col"><i></i></div>' + n + '</div>';
    }).join('');
    var last = data.sessions[data.sessions.length - 1];
    var note = data.runningSince ? 'Checked in at ' + time(data.runningSince) : last ? 'Last check out ' + date(last.checkOut) + ', ' + time(last.checkOut) : 'No check in yet this week';
    var html = '<div class="sw-top"><div><div>Worked today</div><div class="sw-clock" data-t="today"></div><div>' + note + '</div></div>' + button() +
      '<div><div class="sw-days">' + days + '</div></div><div style="min-width:200px"><div>This week <span data-t="week"></span> of 45h</div>' + bar() +
      '<div data-t="left"></div></div></div>';
    if (error) html += '<div role="alert">' + esc(error) + '</div>';
    if (data.canSeeReport) {
      html += '<button type="button" class="sw-link" data-sw="report">' + (reportOpen ? 'Hide team hours' : 'Show team hours') + '</button>';
      if (reportOpen) html += reportHtml();
    }
    return html;
  }
  function reportHtml() {
    if (!report) return '<div>Loading…</div>';
    var rows = report.rows.map(function (r) {
      var list = r.sessions.map(function (s) { return date(s.checkIn) + ': ' + time(s.checkIn) + ' to ' + (s.checkOut ? time(s.checkOut) : 'working') + (s.autoClosed ? ' (forgot to check out)' : ''); });
      var logins = r.logins.map(function (l) { return date(l.login) + ': ' + time(l.login) + ' to ' + time(l.logout); });
      var fold = function (a) { return a.length ? '<details data-k="' + esc(r.username) + (a === list ? 'c' : 'l') + '"><summary>' + a.length + (a.length > 1 ? ' entries' : ' entry') + '</summary>' + a.map(esc).join('<br>') + '</details>' : '—'; };
      return '<tr><td>' + esc(r.name) + '</td><td>' + hm(r.weekSeconds) + '</td><td>' + hm(Math.max(0, report.targetMinutes * 60 - r.weekSeconds)) + '</td><td>' +
        (r.runningSince ? '🟢 Working' : 'Checked out') + '</td><td>' + fold(list) + '</td><td>' + fold(logins) + '</td></tr>';
    }).join('');
    return '<button type="button" class="sw-link" data-sw="prev">Previous week</button>' + (week < 0 ? '<button type="button" class="sw-link" data-sw="next">Next week</button>' : '') +
      '<button type="button" class="sw-link" data-sw="csv">Download CSV</button> Week from ' + date(report.weekStart) +
      '<div class="sw-report"><table><thead><tr><th>Employee</th><th>Worked</th><th>Left of 45h</th><th>Now</th><th>Check in / out</th><th>Login / logout</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }
  function csv() {
    var q = function (v) { v = String(v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    var full = function (d) { return d ? date(d) + ' ' + time(d) : ''; };
    var out = [['Employee', 'Type', 'Start', 'End', 'Week total hours']];
    report.rows.forEach(function (r) {
      var total = (r.weekSeconds / 3600).toFixed(2);
      r.sessions.forEach(function (s) { out.push([r.name, s.autoClosed ? 'Check in (auto closed)' : 'Check in', full(s.checkIn), full(s.checkOut), total]); });
      r.logins.forEach(function (l) { out.push([r.name, 'Login', full(l.login), full(l.logout), total]); });
      if (!r.sessions.length && !r.logins.length) out.push([r.name, 'No entry', '', '', total]);
    });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + out.map(function (l) { return l.map(q).join(','); }).join('\r\n')], { type: 'text/csv' }));
    a.download = 'work-hours-' + report.weekStart + '.csv';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-sidebar="header"] .logo')) {
      var home = Array.prototype.filter.call(document.querySelectorAll('[data-sidebar="menu-button"]'), function (n) { return n.textContent.trim() === 'Dashboard'; })[0];
      if (home) home.click();
    }
  }, true);
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-sw]');
    if (!b) return;
    var k = b.getAttribute('data-sw');
    if (k === 'toggle') toggle();
    else if (k === 'csv') csv();
    else {
      if (k === 'report') reportOpen = !reportOpen; else week += k === 'prev' ? -1 : 1;
      report = null; paint(); if (reportOpen || document.getElementById('sw-att')) loadReport();
    }
  }, true);

  function make(id, cls) {
    var el = document.getElementById(id);
    if (!el) { el = document.createElement('div'); el.id = id; el.className = cls; el._html = ''; }
    return el;
  }
  // only touch the DOM when something changed, keeping focus, scroll and open rows
  function set(el, html) {
    if (el._html === html) return;
    var open = Array.prototype.map.call(el.querySelectorAll('details[open]'), function (d) { return d.getAttribute('data-k'); });
    var box = el.querySelector('.sw-report'), top = box ? box.scrollTop : 0;
    var f = el.contains(document.activeElement) ? document.activeElement.getAttribute('data-sw') : null;
    el.innerHTML = el._html = html;
    el.querySelectorAll('details').forEach(function (d) { if (open.indexOf(d.getAttribute('data-k')) >= 0) d.open = true; });
    if (box && el.querySelector('.sw-report')) el.querySelector('.sw-report').scrollTop = top;
    if (f && el.querySelector('[data-sw="' + f + '"]')) el.querySelector('[data-sw="' + f + '"]').focus();
  }
  // clock and bars change every second, without rebuilding the buttons
  function fill(el) {
    var left = data.targetMinutes * 60 - weekSec();
    var text = { now: new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata' }), today: hms(todaySec()), week: hm(weekSec()), left: left > 0 ? hm(left) + ' left' : 'Weekly target done' };
    el.querySelectorAll('[data-t]').forEach(function (n) { n.textContent = text[n.getAttribute('data-t')]; });
    el.querySelectorAll('[data-week-bar]').forEach(function (n) { n.style.width = Math.min(100, weekSec() / (data.targetMinutes * 60) * 100) + '%'; });
    el.querySelectorAll('[data-day]').forEach(function (n) {
      var i = +n.getAttribute('data-day'), sec = data.daySeconds[i] + (i === data.todayIndex ? extra() : 0);
      n.title = hm(sec);
      n.querySelector('i').style.height = Math.min(100, sec / (9 * 3600) * 100) + '%';
    });
  }
  // Attendance page var team hours, ani User page che box
  var attAsked = false;
  function attendance() {
    var old = document.getElementById('sw-att');
    var th = Array.prototype.filter.call(document.querySelectorAll('th'), function (h) { return /^download$/i.test(h.textContent.trim()); })[0];
    var box = th && th.closest('table');
    while (box && !box.querySelector('input[placeholder="Search by Employee ID"]')) box = box.parentElement;
    if (!box || !data.canSeeReport || !/attendance/i.test(location.hash)) { if (old) old.remove(); attAsked = false; return; }
    if (!report && !attAsked) { attAsked = true; loadReport(); }
    var status = {}, today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    box.querySelectorAll('tbody tr').forEach(function (tr) {
      var c = tr.cells;
      // table newest first ahe, mhanun shevatchi row = divsatla pahila login
      if (c.length > 7 && c[3].textContent.trim() === today) status[c[2].textContent.trim().toLowerCase()] = c[7].textContent.trim();
    });
    var html = reportHtml();
    if (report) {
      var working = report.rows.filter(function (r) { return r.runningSince; }).length;
      var n = 0;
      html = html.replace('<th>Now</th>', '<th>Today status</th><th>Now</th>').replace(/(<tr><td>[\s\S]*?<\/td><td>[\s\S]*?<\/td><td>[\s\S]*?<\/td>)/g, function (m) {
        return m + '<td>' + esc(status[String(report.rows[n++].name).trim().toLowerCase()] || '—') + '</td>';
      });
      html = '<h3>Team hours: ' + report.rows.length + ' employees, ' + working + ' working now</h3>' + html;
    }
    var el = make('sw-att', 'sw-card');
    if (el.nextSibling !== box) box.parentNode.insertBefore(el, box);
    box.style.display = 'none';
    el._box = box;
    set(el, html);
  }
  function userCards() {
    var all = Array.prototype.slice.call(document.querySelectorAll('main div, main span, main p'));
    var label = function (t) { return all.filter(function (e) { return !e.children.length && e.textContent.trim() === t; })[0]; };
    var out = label('Logouts Today');
    if (!out) return;
    var grid = out.parentElement;
    while (grid && grid.textContent.indexOf('Total Employees') < 0) grid = grid.parentElement;
    if (!grid) return;
    var cards = {}, num = {};
    ['Total Employees', 'Logins Today', 'Logouts Today', 'On Leave Today'].forEach(function (t, i) {
      var c = label(t);
      while (c && c.parentElement !== grid) c = c.parentElement;
      if (!c) return;
      cards[t] = c;
      c.style.order = i;
      num[t] = Array.prototype.filter.call(c.querySelectorAll('*'), function (e) { return !e.children.length && /^\d+$/.test(e.textContent.trim()); })[0];
    });
    grid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(200px, 1fr))';
    var a = num['Total Employees'], b = num['Logins Today'], c = num['Logouts Today'];
    if (a && b && c) {
      var v = String(Math.max(0, parseInt(a.textContent, 10) - parseInt(b.textContent, 10)));
      if (c.textContent !== v) c.firstChild.nodeValue = v;
    }
  }
  // Leave tab: policy ani count. Graph rikama asel tar lapva
  var leaves = null, leavesAt = 0;
  function leavePanel() {
    var old = document.getElementById('sw-leave');
    var onPage = /attendance/i.test(location.hash);
    if (onPage) document.querySelectorAll('main .recharts-responsive-container').forEach(function (g) {
      g.style.visibility = g.querySelector('.recharts-bar-rectangle path, .recharts-bar-rectangle rect') ? '' : 'hidden';
    });
    var tab = onPage && Array.prototype.filter.call(document.querySelectorAll('main button'), function (b) { return b.textContent.trim() === 'Leave'; })[0];
    if (!tab || !data.canSeeReport || !/(^| )bg-blue-500/.test(tab.className)) { if (old) old.remove(); return; }
    if (Date.now() - leavesAt > 30000) {
      leavesAt = Date.now();
      realFetch('/Sarg/api/user/hr/leave-requests', { headers: { Authorization: 'Bearer ' + token } })
        .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
        .then(function (j) { leaves = Array.isArray(j) ? j : []; }).catch(function () { leavesAt = 0; });
    }
    var bar = tab.parentElement;
    while (bar.parentElement && !/Action/.test(bar.textContent)) bar = bar.parentElement;
    var el = make('sw-leave', 'sw-leave');
    if (bar.nextSibling !== el) bar.parentNode.insertBefore(el, bar.nextSibling);
    var people = {};
    (leaves || []).forEach(function (l) {
      var p = people[l.userId] || (people[l.userId] = { name: l.firstname + ' ' + l.lastname, paid: 0, sick: 0, pending: 0 });
      var days = l.leaveDays || 1, st = String(l.status).toUpperCase();
      if (st === 'APPROVED') p[/sick/i.test(l.leaveType) ? 'sick' : 'paid'] += days;
      if (st === 'PENDING') p.pending += days;
    });
    var rows = Object.keys(people).map(function (k) {
      var p = people[k];
      return '<tr><td>' + esc(p.name) + '</td><td>' + p.paid + ' / 12</td><td>' + p.sick + ' / 12</td><td>' + p.pending + '</td><td>' + Math.max(0, 24 - p.paid - p.sick) + '</td></tr>';
    }).join('');
    set(el, '<h3>📋 Leave policy (24 per year)</h3><ul><li>🏖️ 12 paid leaves: personal work, travel or functions. Apply in advance.</li><li>🤒 12 sick leaves: for illness. A medical certificate is needed for more than 2 days.</li><li>✅ TL and HR approval is required. Admin approves HR leave.</li><li>⚠️ Leave beyond 24 days is unpaid.</li></ul>' +
      (leaves === null ? '<p>Loading…</p>' : rows ? '<div class="sw-scroll"><table><tr><th>Employee</th><th>Paid</th><th>Sick</th><th>Pending</th><th>Balance</th></tr>' + rows + '</table></div>' : '<p>No leave records yet.</p>'));
  }
  function paint() {
    var side = document.getElementById('sw-side'), card = document.getElementById('sw-card');
    if (!data) { if (side) side.remove(); if (card) card.remove(); return; }

    var content = document.querySelector('[data-sidebar="content"]');
    if (content) {
      side = make('sw-side', 'sw-side');
      if (side.parentNode !== content.parentNode) content.parentNode.insertBefore(side, content.nextSibling);
      side.classList.toggle('sw-mini', content.clientWidth > 0 && content.clientWidth < 120);
      set(side, sideHtml());
      fill(side);
    }

    var att = document.getElementById('sw-att');
    if (att && !/attendance/i.test(location.hash) && att._box) att._box.style.display = '';
    attendance();
    userCards();
    leavePanel();

    var page = document.querySelector('main > div');
    if (page && /dashboard/i.test(location.hash + location.pathname)) {
      card = make('sw-card', 'sw-card');
      if (!page.contains(card)) {
        page.prepend(card);
      }
      set(card, cardHtml());
      fill(card);
    } else if (card) card.remove();
  }

  // HR dashboard: greeting and date in place of the old title
  function greetHr() {
    var h = document.querySelector('main h1'), el = document.getElementById('sw-hello');
    if (!h || !/^\s*Welcome Back HR/.test(h.textContent)) {
      if (el && !(h && h.hasAttribute('data-sw-hr'))) el.remove();
      return;
    }
    if (el) return;
    var d = new Date(), n = d.getDate(), end = n > 10 && n < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th';
    el = document.createElement('div');
    el.id = 'sw-hello'; el.className = 'sw-hello';
    el.innerHTML = '<div><b>Welcome Back HR,</b><p>Ready to make today productive and amazing!</p></div><div class="sw-date">' +
      n + end + ' ' + d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase() + ' ' + d.getFullYear() + '</div>';
    h.setAttribute('data-sw-hr', '');
    h.after(el);
  }

  // HR tables stay where React put them; an attribute turns one into a popup
  function panels() {
    document.querySelectorAll('main [class*="bg-blue-900"][class*="rounded-t-xl"]').forEach(function (bar) {
      var box = bar.parentElement;
      if (!box.hasAttribute('data-sw-panel')) {
        box.setAttribute('data-sw-panel', '');
        bar.setAttribute('tabindex', '0');
        bar.setAttribute('role', 'button');
      }
      var note = 'Open';
      if (/Approval/.test(bar.textContent)) {
        var n = Array.prototype.filter.call(box.querySelectorAll('tbody tr'), function (r) { return r.cells.length > 1; }).length;
        note = n + (n === 1 ? ' request' : ' requests') + '   Open';
      }
      if (bar.getAttribute('data-sw-note') !== note) bar.setAttribute('data-sw-note', note);
    });
  }
  function closePanel() {
    var box = document.querySelector('[data-sw-open]');
    if (box) box.removeAttribute('data-sw-open');
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[role="dialog"]')) return; // the app's own View window
    var open = document.querySelector('[data-sw-open]');
    var bar = e.target.closest('[data-sw-panel]>:first-child');
    if (!open) {
      if (bar) bar.parentElement.setAttribute('data-sw-open', '');
    } else if (!open.contains(e.target)) {
      e.preventDefault(); e.stopPropagation(); closePanel();
    } else if (bar === e.target && e.offsetX > bar.clientWidth - 110) closePanel(); // the Close label
  }, true);
  document.addEventListener('keydown', function (e) {
    if (document.querySelector('[role="dialog"]')) return;
    if (e.key === 'Escape') closePanel();
    else if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-sw-panel]>[role="button"]')) {
      e.preventDefault();
      if (e.target.parentElement.hasAttribute('data-sw-open')) closePanel(); else e.target.parentElement.setAttribute('data-sw-open', '');
    }
  });
  window.addEventListener('hashchange', closePanel);

  // stop the dashboard video from downloading
  function tidy() {
    greetHr();
    panels();
    document.querySelectorAll('header>video[src*="bg_vid"]').forEach(function (v) {
      v.setAttribute('data-sw-off', ''); v.removeAttribute('src'); v.load();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    new MutationObserver(tidy).observe(document.body, { childList: true, subtree: true });
    var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
    setInterval(paint, 1000);
    setInterval(tidy, 1000);
    setInterval(load, 60000); // weekly reset, other tabs and devices
    window.addEventListener('focus', load);
  });
})();

});

// ===== leave-details.js =====
load("leave-details.js",setInterval=>{
(()=>{
  if (window.__sargLeaveDetailsInstalled) return;
  window.__sargLeaveDetailsInstalled = true;
  const esc = (v) => String(v ?? "Not available").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const close = () => document.getElementById("sarg-leave-detail-overlay")?.remove();
  document.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-leave-detail='1']");
    if (!btn) return;
    close();
    const d = btn.dataset;
    const overlay = document.createElement("div");
    overlay.id = "sarg-leave-detail-overlay";
    overlay.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,.62);z-index:99999;display:flex;align-items:center;justify-content:center;padding:18px;backdrop-filter:blur(4px)";
    overlay.innerHTML = `<section role="dialog" aria-modal="true" aria-label="Leave request details" style="width:min(560px,100%);max-height:90vh;overflow:auto;background:#fff;border-radius:20px;box-shadow:0 25px 70px rgba(0,0,0,.3);font-family:inherit"><header style="padding:20px 24px;background:linear-gradient(110deg,#2563eb,#a855f7);color:white;display:flex;justify-content:space-between;align-items:center"><div><div style="font-size:12px;opacity:.85;letter-spacing:1px;text-transform:uppercase">SARG • Leave Management</div><h2 style="font-size:22px;font-weight:700;margin:4px 0 0">Leave request details</h2></div><button type="button" data-close-leave style="border:0;background:rgba(255,255,255,.2);color:white;border-radius:10px;width:36px;height:36px;font-size:24px;cursor:pointer">×</button></header><div style="padding:22px 24px"><div style="display:flex;align-items:center;gap:12px;padding:14px;background:#f5f3ff;border:1px solid #e9d5ff;border-radius:14px;margin-bottom:18px"><div style="width:44px;height:44px;border-radius:50%;background:#6d28d9;color:#fff;display:grid;place-items:center;font-weight:700;font-size:18px">${esc((d.employeeName||"E").trim().charAt(0).toUpperCase())}</div><div><div style="font-size:17px;font-weight:700;color:#1e293b">${esc(d.employeeName)}</div><div style="font-size:13px;color:#64748b">Employee ID: <b>${esc(d.employeeId)}</b></div></div></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><div style="padding:13px;border:1px solid #e2e8f0;border-radius:12px"><div style="font-size:11px;color:#64748b;text-transform:uppercase">Leave type</div><b style="display:block;margin-top:5px;color:#1e293b">${esc(d.leaveType)}</b></div><div style="padding:13px;border:1px solid #e2e8f0;border-radius:12px"><div style="font-size:11px;color:#64748b;text-transform:uppercase">Request ID</div><b style="display:block;margin-top:5px;color:#1e293b">${esc(d.leaveId)}</b></div><div style="padding:13px;border:1px solid #e2e8f0;border-radius:12px"><div style="font-size:11px;color:#64748b;text-transform:uppercase">From</div><b style="display:block;margin-top:5px;color:#1e293b">${esc(d.fromDate)}</b></div><div style="padding:13px;border:1px solid #e2e8f0;border-radius:12px"><div style="font-size:11px;color:#64748b;text-transform:uppercase">To</div><b style="display:block;margin-top:5px;color:#1e293b">${esc(d.toDate)}</b></div></div><div style="margin-top:14px;padding:14px;background:#f8fafc;border-radius:12px"><div style="font-size:11px;color:#64748b;text-transform:uppercase;margin-bottom:5px">Reason / Feedback</div><div style="color:#334155;line-height:1.5;overflow-wrap:anywhere">${esc(d.reason)}</div></div><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:15px"><span style="padding:7px 11px;border-radius:999px;background:#eff6ff;color:#1d4ed8;font-size:12px;font-weight:700">Status: ${esc(d.status)}</span><span style="padding:7px 11px;border-radius:999px;background:#fef3c7;color:#92400e;font-size:12px;font-weight:700">TL: ${esc(d.tlStatus)}</span></div><div style="display:flex;justify-content:flex-end;margin-top:22px"><button type="button" data-close-leave style="padding:10px 22px;border:0;border-radius:10px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer">Close</button></div></div></section>`;
    overlay.addEventListener("click", e => { if (e.target === overlay || e.target.closest("[data-close-leave]")) close(); });
    document.addEventListener("keydown", function escKey(e){ if(e.key === "Escape"){ close(); document.removeEventListener("keydown",escKey); } });
    document.body.appendChild(overlay);
  });
})();

});

// ===== sarg-chat.js =====
load("sarg-chat.js",setInterval=>{
window.sargCap=s=>String(s||"").replace(/(^|\s)\S/g,x=>x.toUpperCase());
window.sargChat=(me,other,name)=>{
name=window.sargCap(name);
document.getElementById("sarg-chat")?.remove();
if(!me){alert("Please login again.");return}
const API="/Sarg/api/user/message";
const el=(tag,css,text)=>{const n=document.createElement(tag);n.style.cssText=css;if(text)n.textContent=text;return n};
const box=el("div","position:fixed;right:20px;bottom:20px;width:min(370px,calc(100vw - 40px));height:min(500px,80vh);background:#fff;border-radius:16px;box-shadow:0 18px 50px rgba(15,23,42,.3);display:flex;flex-direction:column;overflow:hidden;z-index:99999;color:#0f172a");
box.id="sarg-chat";
const head=el("div","display:flex;justify-content:space-between;align-items:center;padding:13px 16px;background:linear-gradient(110deg,#2563eb,#a855f7);color:#fff;font-weight:700");
const x=el("button","font-size:22px;cursor:pointer","×");
head.append(el("span","",name),x);
const list=el("div","flex:1;overflow-y:auto;padding:12px;background:#f8fafc;display:flex;flex-direction:column;gap:8px","");
const form=el("form","display:flex;gap:8px;padding:10px;border-top:1px solid #e2e8f0");
const input=el("input","flex:1;min-width:0;border:1px solid #cbd5e1;border-radius:10px;padding:9px 12px;outline:none");
input.placeholder="Type a message";input.maxLength=250;
const send=el("button","background:#4f46e5;color:#fff;border-radius:10px;padding:0 16px;font-weight:600;cursor:pointer","Send");
form.append(input,send);box.append(head,list,form);document.body.append(box);
let last="",timer;
const get=async(s,r)=>{const res=await fetch(`${API}/private?senderId=${s}&receiverId=${r}`);if(!res.ok)throw new Error(res.status);return res.json()};
const load=async()=>{
 if(!box.isConnected){clearInterval(timer);return}
 try{
  const [A,B]=await Promise.all([get(me,other),get(other,me)]);
  const all=new Map();
  for(const [arr,from] of [[A,me],[B,other]])for(const m of arr){const id=m.sender?.id??from;all.set(m.id,{...m,mine:String(id)===String(me)})}
  const msgs=[...all.values()].sort((p,q)=>p.id-q.id),sig=msgs.map(m=>m.id).join();
  if(B.length)window.sargSeen(me,other,Math.max(...B.map(m=>m.id)));
  if(sig===last&&last)return;last=sig;
  list.textContent="";
  for(const m of msgs){
   const b=el("div","max-width:78%;padding:8px 12px;border-radius:12px;font-size:14px;overflow-wrap:anywhere;"+(m.mine?"align-self:flex-end;background:#4f46e5;color:#fff":"align-self:flex-start;background:#fff;border:1px solid #e2e8f0"),m.content);
   b.append(el("div","font-size:10px;opacity:.7;text-align:right",String(m.timestamp||"").slice(11,16)));
   list.append(b)}
  list.scrollTop=list.scrollHeight;
 }catch(err){last="";list.textContent="Chat could not load ("+err.message+")"}
};
x.onclick=()=>{clearInterval(timer);box.remove()};
form.onsubmit=async v=>{v.preventDefault();const text=input.value.trim();if(!text)return;send.disabled=true;
 try{const res=await fetch(`${API}/private-msg?${new URLSearchParams({senderId:me,receiverId:other,content:text})}`,{method:"POST"});if(!res.ok)throw new Error(res.status);input.value="";await load()}
 catch(err){alert("Message not sent ("+err.message+")")}
 send.disabled=false;input.focus()};
load();timer=setInterval(load,3000);input.focus();
};

(()=>{
const key=me=>"sargSeen:"+me;
const seen=me=>{try{return JSON.parse(localStorage.getItem(key(me)))||{}}catch{return {}}};
window.sargSeen=(me,other,id)=>{const s=seen(me);s[other]=id;try{localStorage.setItem(key(me),JSON.stringify(s))}catch{}window.sargRedraw?.(other)};
window.sargWatch=me=>{
 if(!me)return;
 const el=(tag,css,text)=>{const n=document.createElement(tag);n.style.cssText=css;if(text)n.textContent=text;return n};
 const open=el("button","position:fixed;right:20px;bottom:20px;z-index:99997;background:#4f46e5;color:#fff;border-radius:999px;padding:13px 20px;font-weight:700;box-shadow:0 10px 28px rgba(79,70,229,.45);cursor:pointer","💬 Messages");
 const panel=el("div","position:fixed;right:20px;bottom:80px;z-index:99998;width:min(300px,calc(100vw - 40px));max-height:60vh;overflow-y:auto;background:#fff;color:#0f172a;border:1px solid #e2e8f0;border-radius:14px;box-shadow:0 18px 50px rgba(15,23,42,.25);display:none");
 document.body.append(open,panel);
 let people=[],unread={},busy=false,stopped=false;
 const json=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(r.status);return r.json()};
 const gslot=el("div",""),search=el("input","display:block;width:calc(100% - 20px);margin:10px;padding:9px 12px;border:1px solid #cbd5e1;border-radius:10px;font-size:14px;outline:none"),rows=el("div","");
 search.placeholder="🔍 Search user";search.type="search";panel.append(gslot,search,rows);
 const colors=["#2563eb","#7c3aed","#db2777","#059669","#d97706","#0891b2"];
 const draw=()=>{
  const total=people.reduce((a,p)=>a+(unread[p.id]||0),0);
  open.textContent=total?`💬 Messages · ${total} new message${total>1?"s":""}`:"💬 Messages";
  open.style.background=total?"#dc2626":"#4f46e5";
  gslot.textContent="";window.sargGeneralRow?.(gslot,me,unread.general,panel);
  rows.textContent="";
  const q=search.value.trim().toLowerCase();
  for(const p of people.filter(p=>p.name.toLowerCase().includes(q)).sort((a,b)=>(unread[b.id]||0)-(unread[a.id]||0)||a.name.localeCompare(b.name))){
   const name=window.sargCap(p.name);
   const row=el("button","display:flex;width:100%;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid #f1f5f9;cursor:pointer;text-align:left;font-size:14px");
   row.append(el("span",`width:34px;height:34px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:12px;background:${colors[Number(p.id)%colors.length]}`,name.split(/\s+/).map(w=>w[0]).slice(0,2).join("")),el("span","flex:1;font-weight:600",name));
   if(unread[p.id])row.append(el("span","background:#dc2626;color:#fff;border-radius:999px;padding:2px 9px;font-size:11px",`${unread[p.id]} new`));
   row.onclick=()=>{panel.style.display="none";window.sargChat(me,p.id,name)};
   rows.append(row);
  }
  if(!rows.children.length&&q)rows.append(el("div","padding:14px;color:#64748b;font-size:13px","No user found"));
 };
 search.oninput=()=>draw();
 const check=async()=>{
  if(busy)return;busy=true;
  try{
   if(!people.length){
    const res=await json("/Sarg/api/user/list"),list=Array.isArray(res)?res:res.data||[];
    people=list.filter(u=>String(u.id)!==String(me)).map(u=>({id:u.id,name:`${u.firstname||""} ${u.lastname||""}`.trim()||u.username||`Employee ${u.id}`}));
   }
   await Promise.all(people.map(async p=>{
    try{const msgs=await json(`/Sarg/api/user/message/private?senderId=${p.id}&receiverId=${me}`);
     unread[p.id]=msgs.filter(m=>m.id>(seen(me)[p.id]||0)).length}catch(err){console.warn("Messages:",p.id,err)}
   }));
   try{unread.general=await window.sargGeneralUnread?.(me)||0}catch{}
   if(!stopped)draw();
  }catch(err){console.warn("Messages:",err)}finally{busy=false}
 };
 open.onclick=()=>{panel.style.display=panel.style.display==="none"?"block":"none"};
 window.sargRedraw=(other)=>{unread[other]=0;draw()};
 check();const timer=setInterval(check,30000);
 return()=>{stopped=true;clearInterval(timer);open.remove();panel.remove();document.getElementById("sarg-chat")?.remove()};
};
})();

});

// ===== sarg-general.js =====
load("sarg-general.js",setInterval=>{
(()=>{
const GID=1,API="/Sarg/api/user/message",MAX=10*1024*1024;
const el=(tag,css,text)=>{const n=document.createElement(tag);n.style.cssText=css;if(text)n.textContent=text;return n};
const get=async()=>{const r=await fetch(`${API}/group?groupId=${GID}`);if(!r.ok)throw new Error(r.status);return (await r.json()).sort((a,b)=>a.id-b.id)};
const key=me=>"sargGeneral:"+me;
const seen=me=>{try{return +localStorage.getItem(key(me))||0}catch{return 0}};
window.sargGeneralUnread=async me=>(await get()).filter(m=>m.id>seen(me)&&String(m.sender?.id)!==String(me)).length;
window.sargGeneralRow=(slot,me,count,panel)=>{
 const row=el("button","display:flex;width:100%;justify-content:space-between;padding:14px 16px;cursor:pointer;font-weight:700;background:linear-gradient(110deg,#2563eb,#a855f7);color:#fff","👥 General Chat ✨");
 if(count)row.append(el("span","background:#fff;color:#4f46e5;border-radius:999px;padding:2px 10px;font-size:11px","✨ New"));
 row.onclick=()=>{panel.style.display="none";openChat(me)};slot.append(row)};
function openChat(me){
 document.getElementById("sarg-general")?.remove();
 const back=el("div","position:fixed;inset:0;z-index:100000;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center");back.id="sarg-general";
 const box=el("div","width:min(900px,94vw);height:85vh;background:#fff;color:#0f172a;border-radius:18px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 30px 80px rgba(0,0,0,.35)");
 const head=el("div","display:flex;justify-content:space-between;align-items:center;padding:16px 22px;font-size:19px;font-weight:700;color:#fff;background:linear-gradient(110deg,#2563eb,#a855f7)");
 const x=el("button","font-size:28px;cursor:pointer","×");head.append(el("span","","👥 General Chat ✨"),x);
 const list=el("div","flex:1;overflow-y:auto;padding:18px;background:#f8fafc;display:flex;flex-direction:column;gap:10px");
 const form=el("form","display:flex;gap:10px;padding:14px;border-top:1px solid #e2e8f0");
 const file=el("input","display:none");file.type="file";
 const clip=el("button","font-size:22px;cursor:pointer","📎");clip.type="button";clip.title="File / image (10 MB)";
 const input=el("input","flex:1;min-width:0;border:1px solid #cbd5e1;border-radius:10px;padding:11px 14px");input.placeholder="Type a message";input.maxLength=250;
 const send=el("button","background:#4f46e5;color:#fff;border-radius:10px;padding:0 22px;font-weight:700;cursor:pointer","Send");
 form.append(clip,file,input,send);box.append(head,list,form);back.append(box);document.body.append(back);
 let last="",timer;
 const close=()=>{clearInterval(timer);back.remove()};x.onclick=close;
 const load=async()=>{
  if(!back.isConnected){clearInterval(timer);return}
  try{
   const msgs=await get(),sig=msgs.map(m=>m.id).join();
   if(msgs.length){try{localStorage.setItem(key(me),msgs.at(-1).id)}catch{}}
   if(sig===last)return;last=sig;list.textContent="";
   for(const m of msgs){
    const mine=String(m.sender?.id)===String(me);
    const b=el("div","max-width:70%;padding:9px 14px;border-radius:14px;overflow-wrap:anywhere;"+(mine?"align-self:flex-end;background:#4f46e5;color:#fff":"align-self:flex-start;background:#fff;border:1px solid #e2e8f0"));
    if(!mine)b.append(el("div","font-size:12px;font-weight:700;color:#7c3aed",window.sargCap(m.sender?.username||"Employee")));
    if(m.content)b.append(el("div","",m.content));
    if(m.fileUrl){
     const name=m.fileUrl.split("/").pop().replace(/^\d+_/,""),a=el("a","display:block;color:inherit;text-decoration:underline");
     a.href=m.fileUrl;a.download=name;
     if(/\.(png|jpe?g|gif|webp)$/i.test(name)){const img=el("img","max-width:100%;max-height:260px;border-radius:10px");img.src=m.fileUrl;img.alt=name;a.append(img)}else a.textContent="📄 "+name;
     b.append(a)}
    b.append(el("div","font-size:10px;opacity:.7;text-align:right",String(m.timestamp||"").slice(11,16)));
    list.append(b)}
   list.scrollTop=list.scrollHeight;
  }catch(e){last="";list.textContent="Chat could not load ("+e.message+")"}
 };
 const post=async(path,body)=>{const r=await fetch(API+path,{method:"POST",body});if(!r.ok)throw new Error(r.status);await load()};
 clip.onclick=()=>file.click();
 file.onchange=async()=>{const f=file.files[0];file.value="";if(!f)return;
  if(f.size>MAX){alert("File is larger than 10 MB.");return}
  const data=new FormData();data.append("senderId",me);data.append("groupId",GID);data.append("file",f);
  clip.disabled=true;try{await post("/send-file",data)}catch(e){alert("File not sent ("+e.message+")")}clip.disabled=false};
 form.onsubmit=async v=>{v.preventDefault();const t=input.value.trim();if(!t)return;send.disabled=true;
  try{await post("/group?"+new URLSearchParams({senderId:me,groupId:GID,content:t}));input.value=""}catch(e){alert("Message not sent ("+e.message+")")}
  send.disabled=false;input.focus()};
 load();timer=setInterval(load,3000);input.focus();
}
})();

});

// ===== sarg-header.js =====
load("sarg-header.js",setInterval=>{
(()=>{
const css=document.createElement("style");
css.textContent=`
.sarg-head{background:linear-gradient(110deg,#ede9fe,#fce7f3 50%,#dbeafe)!important;padding:14px 20px!important;border-radius:16px!important;margin-bottom:18px!important;border:1px solid #ddd6fe;box-shadow:0 6px 18px rgba(124,58,237,.10)}
.sarg-head select{border-color:#ddd6fe!important;border-radius:10px!important}
.sarg-add{background:#7c3aed!important;color:#fff!important;border-radius:10px!important}
.sarg-add *{color:#fff!important}
.sarg-input{background:#fff!important;border-color:transparent!important;border-radius:0 10px 10px 0!important}
.sarg-find{background:#8b5cf6!important;color:#fff!important;border-color:#8b5cf6!important;border-radius:10px 0 0 10px!important}
.sarg-box{border-color:#ddd6fe!important;border-radius:11px!important}
.sarg-form{background:linear-gradient(160deg,#f5f3ff,#fdf2f8 50%,#eff6ff)!important;border-radius:16px!important}
.sarg-clear{background:transparent!important}
.sarg-form input,.sarg-form select,.sarg-form textarea{background-color:#fff;border-color:#ddd6fe!important}
[data-sarg-icon]::before{content:attr(data-sarg-icon) " "}`;
document.head.append(css);
const ROLES={admin:["👑","#b91c1c","#fee2e2"],hr:["🤝","#be185d","#fce7f3"],teamleader:["⭐","#15803d","#dcfce7"],employee:["👤","#b45309","#fef3c7"],projectmanager:["📋","#6d28d9","#ede9fe"],developer:["💻","#1d4ed8","#dbeafe"]};
const role=t=>ROLES[String(t).toLowerCase().replace(/[\s_]/g,"")];
const mark=(n,c)=>{if(n&&!n.classList.contains(c))n.classList.add(c)};
const header=()=>{
 const input=document.querySelector('input[placeholder^="Search by Name"]');
 if(!input)return;
 let row=input.parentElement;
 while(row&&!row.textContent.includes("Employee Profile"))row=row.parentElement;
 if(!row||row.textContent.includes("View Profile"))return;
 mark(row,"sarg-head");
 mark([...row.querySelectorAll("button,a")].find(n=>n.textContent.includes("Add Employee")),"sarg-add");
 mark(input,"sarg-input");
 mark(input.previousElementSibling,"sarg-find");
 if(input.parentElement!==row)mark(input.parentElement,"sarg-box");
};
const form=()=>{
 let box=[...document.querySelectorAll("h1,h2,h3,h4,p,span,div")].filter(n=>n.textContent.trim().startsWith("Employee Details Form")).pop();
 while(box&&!box.textContent.includes("Personal Information"))box=box.parentElement;
 if(!box||box===document.body)return;
 mark(box,"sarg-form");
 for(const n of box.querySelectorAll("div,section,form,fieldset"))
  if(getComputedStyle(n).backgroundColor==="rgb(255, 255, 255)")mark(n,"sarg-clear");
};
const roles=()=>{
 for(const sel of document.querySelectorAll("select")){
  const opts=[...sel.options];
  if(!opts.some(o=>o.text.trim()==="Admin"))continue;
  for(const o of opts){
   const r=role(o.text);
   if(!r){o.style.color="#1e293b";o.style.backgroundColor="#fff";continue}
   const label=r[0]+" "+o.text.trim();
   if(o.getAttribute("label")!==label)o.setAttribute("label",label);
   o.style.color=r[1];o.style.backgroundColor=r[2];o.style.fontWeight="600";
  }
  const cur=role(sel.options[sel.selectedIndex]?.text);
  sel.style.color=cur?cur[1]:"";
 }
 for(const n of document.querySelectorAll("h3 + span")){
  const r=role(n.textContent);
  if(r&&n.dataset.sargIcon!==r[0])n.dataset.sargIcon=r[0];
  if(!r&&n.dataset.sargIcon)delete n.dataset.sargIcon;
 }
};
let queued=false;
const apply=()=>{queued=false;header();form();roles()};
new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(apply)}}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
document.addEventListener("change",()=>setTimeout(apply));
apply();
})();

});

// ===== sarg-reset.js =====
load("sarg-reset.js",setInterval=>{
(()=>{
const el=(tag,css,text)=>{const n=document.createElement(tag);n.style.cssText=css;if(text)n.textContent=text;return n};
const field="width:100%;box-sizing:border-box;margin-top:4px;padding:10px 12px;border:1px solid #ddd6fe;border-radius:10px;font-size:14px;background:#fff;color:#1e293b";
async function openBox(){
 document.getElementById("sarg-reset")?.remove();
 const back=el("div","position:fixed;inset:0;z-index:100001;background:rgba(15,23,42,.5);display:flex;align-items:center;justify-content:center");back.id="sarg-reset";
 const form=el("form","width:min(400px,92vw);max-height:92vh;overflow:auto;background:#fff;border-radius:16px;padding:22px;display:flex;flex-direction:column;gap:12px;font-size:13px;color:#334155");
 form.autocomplete="off";
 const add=(label,node)=>{const l=el("label","font-weight:600",label);l.append(node);form.append(l);return node};
 const input=(type,auto)=>{const i=el("input",field);i.type=type;i.required=true;i.autocomplete=auto;return i};
 form.append(el("div","font-size:19px;font-weight:700;color:#6d28d9","🔑 Reset Password"));
 const who=add("Employee",el("select",field));who.required=true;
 const next=add("New password (at least 8 characters)",input("password","new-password"));
 const again=add("Confirm new password",input("password","new-password"));
 form.append(el("div","border-top:1px solid #e2e8f0;padding-top:10px;color:#64748b","HR / Admin verification: enter your own login details"));
 const me=add("Your username",input("text","off"));
 const pass=add("Your password",input("password","off"));
 const note=el("div","min-height:18px;font-weight:600");
 const row=el("div","display:flex;gap:10px");
 const cancel=el("button","flex:1;padding:10px;border:1px solid #ddd6fe;border-radius:10px;cursor:pointer","Cancel");cancel.type="button";cancel.onclick=()=>back.remove();
 const save=el("button","flex:1;padding:10px;border-radius:10px;background:#7c3aed;color:#fff;font-weight:700;cursor:pointer","Save");
 row.append(cancel,save);form.append(note,row);back.append(form);document.body.append(back);
 const say=(t,ok)=>{note.textContent=t;note.style.color=ok?"#15803d":"#b91c1c"};
 who.append(new Option("Select employee",""));
 try{
  const r=await fetch("/Sarg/api/user/list");if(!r.ok)throw new Error(r.status);
  const res=await r.json();
  for(const u of (Array.isArray(res)?res:res.data||[])){
   const name=`${u.firstname||""} ${u.lastname||""}`.trim()||u.username||"Employee";
   who.append(new Option(`${name} (ID ${u.id})`,u.id));
  }
 }catch(e){say("Could not load employee list ("+e.message+")")}
 form.onsubmit=async v=>{
  v.preventDefault();
  if(next.value!==again.value){say("Passwords do not match");return}
  save.disabled=true;say("");
  try{
   const r=await fetch("/Sarg/api/users/pass/reset",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({adminUsername:me.value.trim(),adminPassword:pass.value,userId:who.value,newPassword:next.value})});
   const data=await r.json().catch(()=>({}));
   say(({200:"Password changed successfully",400:"Fill all fields. Password must be 8 to 64 characters",401:"Your username or password is incorrect",403:"You are not allowed to reset this password",404:"Employee not found"})[r.status]||"Request failed ("+r.status+")",r.ok);
   if(r.ok){next.value=again.value=pass.value=""}
  }catch(e){say("Could not reach the server")}
  save.disabled=false;
 };
}
const apply=()=>{
 if(document.getElementById("sarg-reset-btn")||!document.querySelector('input[placeholder^="Search by Name"]'))return;
 const add=[...document.querySelectorAll("button,a")].find(n=>n.textContent.includes("Add Employee"));
 if(!add)return;
 const b=el("button","background:#fff;color:#6d28d9;border:1px solid #c4b5fd;border-radius:10px;padding:10px 16px;font-weight:700;cursor:pointer;white-space:nowrap","🔑 Reset Password");
 b.id="sarg-reset-btn";b.type="button";b.onclick=openBox;add.before(b);
};
new MutationObserver(apply).observe(document.documentElement,{childList:true,subtree:true});
apply();
})();

});

// ===== sarg-msgpage.js =====
load("sarg-msgpage.js",setInterval=>{
(()=>{
setInterval(()=>{
 const btn=[...document.body.children].find(n=>n.tagName==="BUTTON"&&n.textContent.startsWith("💬 Messages"));
 if(!btn)return;
 const ok=/dashboard|notification/i.test(location.hash||location.pathname);
 btn.style.display=ok?"":"none";
 if(!ok&&btn.nextElementSibling)btn.nextElementSibling.style.display="none";
},300);
})();

});

// ===== sarg-drag.js =====
load("sarg-drag.js",setInterval=>{
(()=>{
const find=t=>{const b=t&&t.closest&&t.closest("button");return b&&b.parentElement===document.body&&b.textContent.startsWith("💬 Messages")?b:null};
const css=document.createElement("style");
css.textContent="body>button[style*='z-index: 99997']{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}";
document.head.append(css);
let btn=null,timer=0,drag=false,moved=false,sx=0,sy=0,dx=0,dy=0;
const limit=(v,max)=>Math.min(Math.max(8,v),Math.max(8,max));
document.addEventListener("pointerdown",e=>{
 const b=find(e.target);if(!b||e.button!==0)return;
 const r=b.getBoundingClientRect();
 btn=b;moved=false;sx=e.clientX;sy=e.clientY;dx=sx-r.left;dy=sy-r.top;
 timer=setTimeout(()=>{drag=true;moved=true;b.style.cursor="grabbing";b.style.transform="scale(1.08)";if(b.nextElementSibling)b.nextElementSibling.style.display="none"},350);
},true);
document.addEventListener("pointermove",e=>{
 if(!btn)return;
 if(!drag){if(Math.hypot(e.clientX-sx,e.clientY-sy)>10)clearTimeout(timer);return}
 e.preventDefault();
 btn.style.right=btn.style.bottom="auto";
 btn.style.left=limit(e.clientX-dx,innerWidth-btn.offsetWidth-8)+"px";
 btn.style.top=limit(e.clientY-dy,innerHeight-btn.offsetHeight-8)+"px";
},true);
const end=()=>{clearTimeout(timer);if(btn){btn.style.cursor="pointer";btn.style.transform=""}btn=null;drag=false};
document.addEventListener("pointerup",end,true);
document.addEventListener("pointercancel",end,true);
document.addEventListener("contextmenu",e=>{if(find(e.target))e.preventDefault()},true);
document.addEventListener("click",e=>{
 const b=find(e.target);if(!b)return;
 if(moved){moved=false;e.stopImmediatePropagation();e.preventDefault();return}
 if(!b.style.left)return;
 setTimeout(()=>{
  const p=b.nextElementSibling;if(!p)return;
  const r=b.getBoundingClientRect(),below=r.top<innerHeight/2;
  p.style.right="auto";
  p.style.left=limit(r.right-300,innerWidth-308)+"px";
  p.style.top=below?r.bottom+8+"px":"auto";
  p.style.bottom=below?"auto":innerHeight-r.top+8+"px";
  p.style.maxHeight=(below?innerHeight-r.bottom:r.top)-16+"px";
 });
},true);
})();

});

// ===== sarg-myemail.js =====
load("sarg-myemail.js",setInterval=>{
(()=>{
let me=null,email="",busy=false;
const watch=window.sargWatch;
window.sargWatch=id=>{if(String(id)!==String(me)){me=id;email=""}return watch?.(id)};
let node=null;
const tick=async()=>{
 if(!node||!node.isConnected){
  node=null;
  const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(walk.nextNode())if(walk.currentNode.nodeValue.trim()==="user@example.com"){node=walk.currentNode;break}
 }
 if(!node||!me||busy)return;
 if(!email){
  busy=true;
  try{
   const r=await fetch("/Sarg/api/user/list");if(!r.ok)throw new Error(r.status);
   const res=await r.json();
   email=(Array.isArray(res)?res:res.data||[]).find(u=>String(u.id)===String(me))?.email||"";
  }catch(e){console.warn("My email:",e)}
  busy=false;
 }
 if(email&&node&&node.nodeValue!==email)node.nodeValue=email;
};
setInterval(tick,700);
})();

});

// ===== sarg-inbox.js =====
load("sarg-inbox.js",setInterval=>{
(()=>{
const GID=1,API="/Sarg/api/user/message";
let me=null,head=null,root=null,ui=null,people=[],current=null,last="",turn=0,myEmail="";
const emails={},unread={};
const watch=window.sargWatch;
window.sargWatch=id=>{me=id;myEmail="";return watch?.(id)};
const el=(tag,css,text)=>{const n=document.createElement(tag);n.style.cssText=css||"";if(text)n.textContent=text;return n};
const json=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(r.status);return r.json()};
const emailOf=async id=>{
 if(emails[id])return emails[id];
 for(const u of [`/Sarg/api/user/userid/byid/${id}`,`/Sarg/api/user/getbyUserId/${id}`,`/Sarg/api/user/${id}/profile`]){
  try{const d=await json(u),m=d?.email||d?.data?.email||d?.user?.email;if(m)return emails[id]=m}catch{}
 }
 return "";
};
const gmail=async id=>{
 const tab=window.open("about:blank","_blank");
 const to=id?await emailOf(id):"";
 const url="https://mail.google.com/mail/?view=cm&fs=1"+(myEmail?"&authuser="+encodeURIComponent(myEmail):"")+"&to="+encodeURIComponent(to);
 if(tab){tab.opener=null;tab.location=url}else alert("Please allow pop-ups to open Gmail");
};
const css=document.createElement("style");
css.textContent=`.sarg-hide{display:none!important}body.sarg-inbox>button[style*="99997"],body.sarg-inbox>button[style*="99997"]+div{display:none!important}`;
document.head.append(css);
const seen=()=>{try{return JSON.parse(localStorage.getItem("sargSeen:"+me))||{}}catch{return {}}};

function build(){
 root=el("div","width:100%;box-sizing:border-box;padding:12px;color:#0f172a");root.id="sarg-inbox";
 const top=el("div","display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center;margin-bottom:10px");
 const mail=el("button","background:#7c3aed;color:#fff;border-radius:10px;padding:10px 18px;font-weight:700;cursor:pointer","✉️ Send Mail");
 mail.onclick=()=>gmail(current?.id);
 const mine=el("div","font-size:13px;color:#64748b");
 const title=el("div","");title.append(el("div","font-size:28px;font-weight:700;color:#6d28d9","💬 Messages"),mine);
 top.append(title,mail);
 const wrap=el("div","display:flex;gap:10px;height:75vh");
 const side=el("div","width:300px;max-width:40%;display:flex;flex-direction:column;background:#fff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden");
 const search=el("input","margin:10px;padding:9px 12px;border:1px solid #cbd5e1;border-radius:10px");search.placeholder="Search user";
 const rows=el("div","overflow-y:auto;flex:1");side.append(search,rows);
 const main=el("div","flex:1;min-width:0;display:flex;flex-direction:column;background:#fff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden");
 const name=el("div","padding:14px 16px;font-weight:700;background:linear-gradient(110deg,#ede9fe,#fce7f3,#dbeafe)","Select a chat");
 const list=el("div","flex:1;overflow-y:auto;padding:14px;background:#f8fafc;display:flex;flex-direction:column;gap:8px");
 const form=el("form","display:none;gap:8px;padding:10px;border-top:1px solid #e2e8f0");
 const file=el("input","display:none");file.type="file";
 const clip=el("button","font-size:20px;cursor:pointer","📎");clip.type="button";clip.onclick=()=>file.click();
 const text=el("input","flex:1;min-width:0;border:1px solid #cbd5e1;border-radius:10px;padding:10px 12px");text.placeholder="Type a message";text.maxLength=250;
 const send=el("button","background:#4f46e5;color:#fff;border-radius:10px;padding:0 20px;font-weight:700;cursor:pointer","Send");
 form.append(clip,file,text,send);main.append(name,list,form);wrap.append(side,main);root.append(top,wrap);
 ui={mine,rows,search,name,list,form,clip,file,text,send};
 search.oninput=drawRows;
 form.onsubmit=async v=>{
  v.preventDefault();const t=text.value.trim(),c=current;if(!t||!c)return;send.disabled=true;
  const q=new URLSearchParams(c.id?{senderId:me,receiverId:c.id,content:t}:{senderId:me,groupId:GID,content:t});
  try{const r=await fetch(API+(c.id?"/private-msg?":"/group?")+q,{method:"POST"});if(!r.ok)throw new Error(r.status);text.value="";await load()}
  catch(e){alert("Message not sent ("+e.message+")")}
  send.disabled=false;text.focus();
 };
 file.onchange=async()=>{
  const f=file.files[0],c=current;file.value="";if(!f||!c)return;
  if(f.size>10*1024*1024){alert("File is larger than 10 MB.");return}
  const d=new FormData();d.append("senderId",me);if(c.id)d.append("receiverId",c.id);else d.append("groupId",GID);d.append("file",f);
  try{const r=await fetch(API+"/send-file",{method:"POST",body:d});if(!r.ok)throw new Error(r.status);await load()}
  catch(e){alert("File not sent ("+e.message+")")}
 };
 drawRows();
 if(current)pick(current);
}
const sargCap=s=>String(s||"").replace(/(^|\s)\S/g,x=>x.toUpperCase());
const sargColors=[["#2563eb","#7c3aed"],["#db2777","#f97316"],["#059669","#0891b2"],["#d97706","#dc2626"],["#7c3aed","#db2777"],["#0891b2","#2563eb"]];
const sargAvatar=(p)=>el("span",`width:40px;height:40px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:13px;background:linear-gradient(135deg,${sargColors[p.id%6].join(",")})`,p.id?sargCap(p.name).split(/\s+/).map(w=>w[0]).slice(0,2).join(""):"👥");
function drawRows(){
 const q=ui.search.value.trim().toLowerCase();ui.rows.textContent="";
 for(const p of [{id:0,name:"General Chat"},...people.filter(p=>p.name.toLowerCase().includes(q))]){
  const on=current?.id===p.id;
  const row=el("div","display:flex;align-items:center;gap:10px;margin:6px 8px;padding:9px 10px;border-radius:14px;cursor:pointer;font-weight:600;border:1px solid;"+(p.id?(on?"background:#ede9fe;border-color:#a78bfa":"background:#fff;border-color:#eef2f7"):"background:linear-gradient(110deg,#059669,#0891b2);border-color:transparent;color:#fff"+(on?";box-shadow:0 0 0 3px #99f6e4":"")));
  row.append(sargAvatar(p),el("span","flex:1;min-width:0;overflow-wrap:anywhere",sargCap(p.name)));
  if(unread[p.id])row.append(el("span","background:#dc2626;color:#fff;border-radius:999px;padding:2px 8px;font-size:11px",String(unread[p.id])));
  if(p.id){const m=el("button","flex:none;cursor:pointer;background:linear-gradient(110deg,#f97316,#db2777);color:#fff;border-radius:999px;padding:5px 11px;font-size:11px;font-weight:700","Mail");m.title="Send mail";m.onclick=v=>{v.stopPropagation();gmail(p.id)};row.append(m)}
  row.onclick=()=>pick(p);ui.rows.append(row);
 }
}
function pick(p){
 current=p;last="";ui.name.textContent=sargCap(p.name);ui.name.style.background=p.id?"linear-gradient(110deg,#ede9fe,#fce7f3,#dbeafe)":"linear-gradient(110deg,#059669,#0891b2)";ui.name.style.color=p.id?"#0f172a":"#fff";ui.send.style.background=p.id?"#4f46e5":"#059669";ui.list.textContent="";
 ui.form.style.display="flex";ui.clip.style.display="";
 unread[p.id]=0;drawRows();load();
}
async function load(){
 const c=current,n=++turn;if(!c||!me)return;
 try{
  let msgs;
  if(c.id){
   const [a,b]=await Promise.all([json(`${API}/private?senderId=${me}&receiverId=${c.id}`),json(`${API}/private?senderId=${c.id}&receiverId=${me}`)]);
   const all=new Map();
   for(const [arr,from] of [[a,me],[b,c.id]])for(const m of arr)all.set(m.id,{...m,from:m.sender?.id??from});
   msgs=[...all.values()];
   if(b.length)window.sargSeen?.(me,c.id,Math.max(...b.map(m=>m.id)));
  }else msgs=(await json(`${API}/group?groupId=${GID}`)).map(m=>({...m,from:m.sender?.id}));
  if(n!==turn)return;
  msgs.sort((x,y)=>x.id-y.id);
  const sig=c.id+":"+msgs.map(m=>m.id).join();if(sig===last)return;last=sig;
  ui.list.textContent=msgs.length?"":"No messages yet";
  for(const m of msgs){
   const mine=String(m.from)===String(me);
   const box=el("div","max-width:70%;padding:8px 12px;border-radius:12px;font-size:14px;overflow-wrap:anywhere;"+(mine?"align-self:flex-end;background:#4f46e5;color:#fff":"align-self:flex-start;background:#fff;border:1px solid #e2e8f0"));
   if(!c.id&&!mine)box.append(el("div","font-size:12px;font-weight:700;color:#7c3aed",m.sender?.username||"Employee"));
   if(m.content)box.append(el("div","",m.content));
   if(m.fileUrl&&/^(\/|https?:)/.test(m.fileUrl)){
    const fn=m.fileUrl.split("/").pop().replace(/^\d+_/,""),a=el("a","display:block;color:inherit;text-decoration:underline");a.href=m.fileUrl;a.download=fn;if(/\.(png|jpe?g|gif|webp)$/i.test(fn)){const img=el("img","max-width:100%;max-height:240px;border-radius:10px");img.src=m.fileUrl;img.alt=fn;a.append(img)}else a.textContent="📄 "+fn;box.append(a)}
   box.append(el("div","font-size:10px;opacity:.7;text-align:right",m.timestamp?new Date(/Z$|[+-]\d\d:?\d\d$/.test(m.timestamp)?m.timestamp:m.timestamp+"Z").toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}):""));
   ui.list.append(box);
  }
  ui.list.scrollTop=ui.list.scrollHeight;
 }catch(e){if(n===turn){last="";ui.list.textContent="Chat could not load ("+e.message+")"}}
}
let loading=false;
async function refresh(){
 if(!root?.isConnected||!me||loading)return;loading=true;
 try{
  const res=await json("/Sarg/api/user/list");
  people=(Array.isArray(res)?res:res.data||[]).filter(u=>String(u.id)!==String(me)).map(u=>({id:u.id,name:`${u.firstname||""} ${u.lastname||""}`.trim()||`Employee ${u.id}`}));
  const s=seen();
  await Promise.all(people.map(async p=>{try{unread[p.id]=(await json(`${API}/private?senderId=${p.id}&receiverId=${me}`)).filter(m=>m.id>(s[p.id]||0)).length}catch{}}));
  drawRows();
  if(!myEmail)myEmail=await emailOf(me);
  ui.mine.textContent=myEmail;
 }catch(e){console.warn("Messages:",e)}
 loading=false;
}
setInterval(()=>{
 for(const a of document.querySelectorAll("a")){
  const w=document.createTreeWalker(a,NodeFilter.SHOW_TEXT);
  while(w.nextNode())if(w.currentNode.nodeValue.trim()==="Inbox")w.currentNode.nodeValue="Messages";
 }
 if(!head?.isConnected)head=[...document.querySelectorAll("h1,h2,h3")].find(h=>h.textContent.trim()==="Inbox Dashboard")||null;
 let box=head;
 while(box&&!box.textContent.includes("Compose Email"))box=box.parentElement;
 if(!box||box===document.body||box.id==="root"){
  if(root){root.remove();root=null;document.querySelectorAll(".sarg-hide").forEach(n=>n.classList.remove("sarg-hide"))}
  document.body.classList.remove("sarg-inbox");return;
 }
 document.body.classList.add("sarg-inbox");
 if(!root||root.parentElement!==box){root?.remove();build();box.append(root);refresh()}
 for(const n of box.children)if(n!==root&&!n.classList.contains("sarg-hide"))n.classList.add("sarg-hide");
},500);
setInterval(load,3000);
setInterval(refresh,30000);
})();

});

// ===== sarg-dashboard.js =====
load("sarg-dashboard.js",setInterval=>{
(()=>{
setInterval(()=>{
 const title=[...document.querySelectorAll("h1,h2,h3,h4,span,p,div")].find(n=>n.childElementCount<2&&n.textContent.trim()==="Nearest Events");
 if(!title)return;
 let card=title;
 while(card.parentElement&&!card.parentElement.textContent.includes("Office Calendar"))card=card.parentElement;
 const row=card.parentElement;
 if(!row||card.style.display==="none"||card.textContent.includes("Office Calendar"))return;
 card.style.display="none";
 const shown=[...row.children].filter(c=>c.style.display!=="none"),kind=getComputedStyle(row).display;
 const style=getComputedStyle(row);
 if(kind.includes("grid")&&style.gridTemplateColumns.split(" ").length>1)row.style.gridTemplateColumns=`repeat(auto-fit,minmax(300px,1fr))`;
 else if(kind.includes("flex")&&style.flexDirection.startsWith("row"))for(const c of shown)c.style.flex="1";
},400);
})();

});

// ===== sarg-feed.js =====
load("sarg-feed.js",setInterval=>{
(()=>{
let events=null,version=0,asked=0;
const el=(css,text)=>{const n=document.createElement("div");n.style.cssText=css;if(text)n.textContent=text;return n};
const day=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
let canAdd=false;
const bearer=()=>{for(const n of ["localStorage","sessionStorage"])try{const m=Object.values(window[n]).join(" ").match(/eyJ[\w-]+\.[\w-]+\.[\w-]+/);if(m)return "Bearer "+m[0]}catch{}return ""};
function form(){
 const d=document.createElement("dialog");d.id="sf";
 d.innerHTML='<form><h3>📢 New announcement</h3><input name="eventName" placeholder="Title (Today meeting)" required><input type="date" name="eventDate" required><input type="time" name="eventTime" required><input name="venue" placeholder="Venue" required><textarea name="eventDescription" placeholder="Details" required></textarea><button>Send to everyone</button> <button type="button">Close</button></form>';
 d.querySelector("[type=button]").onclick=()=>d.remove();d.querySelector("[name=eventDate]").value=day(new Date());
 d.querySelector("form").onsubmit=async e=>{e.preventDefault();
  const r=await fetch("/Sarg/api/user/add-event",{method:"POST",headers:{"Content-Type":"application/json",Authorization:bearer()},body:JSON.stringify(Object.fromEntries(new FormData(e.target)))});
  if(!r.ok)return alert("Could not save ("+r.status+")");d.remove();load()};
 document.body.append(d);d.showModal();
}
const load=async()=>{
 try{canAdd=(await fetch("/Sarg/api/work/report?week=0",{headers:{Authorization:bearer()}})).ok}catch{}
 version++;
 try{
  const r=await fetch("/Sarg/api/user/get-all-event");if(!r.ok)throw new Error(r.status);
  const next=await r.json();
  if(JSON.stringify(next)!==JSON.stringify(events)){events=next;version++}
 }catch(e){console.warn("Daily feed:",e)}
};
const draw=list=>{
 list.textContent="";
 if(canAdd){const b=document.createElement("button");b.textContent="➕ Add update";b.style.cssText="background:#7c3aed;color:#fff;border-radius:8px;padding:8px;font-weight:700";b.onclick=form;list.append(b)}
 const today=day(new Date()),dated=(events||[]).filter(e=>e.eventDate);
 let show=dated.filter(e=>e.eventDate>=today).sort((a,b)=>a.eventDate.localeCompare(b.eventDate)).slice(0,5);
 const past=!show.length;
 if(past)show=dated.sort((a,b)=>b.eventDate.localeCompare(a.eventDate)).slice(0,3);
 list.append(el("font-weight:700;color:#4f46e5;font-size:13px",!show.length?"No updates yet":past?"Recent updates":"Upcoming updates"));
 for(const e of show){
  const now=e.eventDate===today,card=el("border-radius:12px;padding:10px 12px;border-left:4px solid "+(now?"#16a34a;background:#dcfce7":"#7c3aed;background:#f5f3ff"));
  card.append(el("font-weight:700;color:#1e1b4b;overflow-wrap:anywhere",e.eventName||"Event"));
  const date=now?"Today":e.eventDate.split("-").reverse().join("-");
  card.append(el("font-size:12px;color:#64748b",[date,String(e.eventTime||"").slice(0,5),e.venue].filter(Boolean).join(" · ")));
  if(e.eventDescription)card.append(el("font-size:12px;color:#334155;overflow-wrap:anywhere",e.eventDescription));
  list.append(card);
 }
};
setInterval(()=>{
 const title=[...document.querySelectorAll("h1,h2,h3,h4,h5,p,span,div")].find(n=>n.childElementCount===0&&n.textContent.trim()==="All Caught Up");
 for(const list of document.querySelectorAll(".sarg-feed")){
  if(title&&list.parentElement===title.parentElement)continue;
  for(const c of list.parentElement.children)c.classList.remove("sarg-feed-hide");
  list.remove();
 }
 if(!title)return;
 if(Date.now()-asked>30000){asked=Date.now();load()}
 if(!events)return;
 const box=title.parentElement;
 let list=box.querySelector(":scope > .sarg-feed");
 if(!list){list=el("width:100%;max-height:280px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;text-align:left");list.className="sarg-feed";box.append(list)}
 for(const c of box.children)if(c!==list&&!c.classList.contains("sarg-feed-hide"))c.classList.add("sarg-feed-hide");
 if(list.dataset.v!==String(version)){list.dataset.v=version;draw(list)}
},500);
const css=document.createElement("style");css.textContent="#sf{margin:auto;border:0;border-radius:16px;padding:20px;width:min(360px,92vw)}#sf input,#sf textarea{display:block;width:100%;border:1px solid #cbd5e1;border-radius:8px;padding:8px;margin:8px 0}#sf button{background:#7c3aed;color:#fff;border-radius:8px;padding:8px 14px}.sarg-feed-hide{display:none!important}";document.head.append(css);
})();

});

// ===== gp-fields.js =====
load("gp-fields.js",setInterval=>{
// Form fields for GP and website links. Only the field names live here; nothing is compulsory.
(function () {
  function f(s) { return s.split('|').map(function (x) { var p = x.split(':'); return [p[0], p[1], p[2] || 'text']; }); }
  var yojana = [];
  for (var i = 1; i <= 15; i++) yojana.push(['Yojana ' + i, f('y' + i + 'name:Yojana name|y' + i + 'status:Status (completed / ongoing / planned)|y' + i + 'year:Year|y' + i + 'amount:Amount|y' + i + 'people:Beneficiaries|y' + i + 'info:Details:area'), 'Yojana']);
  window.SARG_GP = [
    ['Main details', f('gpName:GP name|district:District|taluka:Taluka|villages:Villages|pincode:PIN code|sarpanchName:Sarpanch name|sarpanchMobile:Sarpanch mobile:tel|gramsevakName:Gram Sevak name|gramsevakMobile:Gram Sevak mobile:tel')]
  ].concat(yojana, [
    ['Development works', f('worksDone:Completed works:area|worksOngoing:Ongoing works:area|worksPlanned:Planned works:area')],
    ['Members and staff', f('upSarpanchName:Up-Sarpanch name|upSarpanchMobile:Up-Sarpanch mobile:tel|members:Members (name, ward, mobile):area|staff:Staff (name, post, mobile):area|operatorName:Computer operator|operatorMobile:Operator mobile:tel|termEnd:Term ends on:date')],
    ['Village information', f('population:Population:number|male:Male:number|female:Female:number|households:Households:number|voters:Voters:number|wards:Wards:number|area:Area (hectare)|history:About / history of village:area|places:Temples and important places:area')],
    ['Facilities', f('schools:Schools|anganwadi:Anganwadi|health:Health centre|water:Water supply|toilets:Toilets|streetLights:Street lights|roads:Roads|drainage:Drainage|waste:Waste management|electricity:Electricity|transport:Transport')],
    ['Tax and income', f('houseTax:House tax:number|waterTax:Water tax:number|taxRecovery:Tax recovery %|annualIncome:Annual income:number|grants:Grants received:area')],
    ['Notices, gallery and services', f('notices:Notices / news:area|events:Events / Gram Sabha:area|photos:Photos available (what, with whom):area|certificates:Certificates / online services:area|complaints:Complaint system needed?|emergency:Important phone numbers:area')],
    ['Website and digital', f('hasWebsite:Has website?|websiteUrl:Website address|officeEmail:Office email:email|language:Website language|currentSoftware:Software in use|computers:Computers|internet:Internet|requirement:What do they need?:area')],
    ['Sales visit', f('visitDate:Visit date:date|personMet:Person met|interest:Interest level|quotedPrice:Quoted price|advance:Advance amount|followUp:Follow up date:date|remarks:Remarks:area')]
  ]);
  window.SARG_WEB = f('email:Email:email|websiteType:Website type (business / e-commerce / portfolio)|pages:Number of pages|features:Features required:area|techStack:Tech stack / tool kit|domain:Domain (have / need)|hosting:Hosting (have / need)|reference:Reference websites|content:Content and photos given by|totalAmount:Total quoted amount|advance:Advance payment|paymentTerms:Payment terms|amc:Yearly maintenance (AMC)');

  function input(x) {
    var a = ' name="' + x[0] + '" maxlength="1000"';
    return '<label>' + x[1] + (x[2] === 'area' ? '<textarea rows="3"' + a + '></textarea>' : '<input type="' + x[2] + '"' + (x[2] === 'number' ? ' step="any"' : '') + a + '>') + '</label>';
  }
  window.sargWebFields = function () { return window.SARG_WEB.map(input).join(''); };
  // each section opens on its own, so someone can fill only what they came for
  window.sargGpForm = function () {
    var out = '', y = '';
    window.SARG_GP.forEach(function (s, i) {
      if (s[2]) {
        var n = +s[0].split(' ')[1];
        y += '<fieldset data-y="' + n + '"' + (n > 1 ? ' hidden' : '') + '><legend>' + s[0] + '</legend>' + s[1].map(input).join('') + '</fieldset>';
        if (n === 15) out += '<details><summary>Yojana (schemes)</summary>' + y + '<button type="button" data-more>+ Add another yojana</button></details>';
      } else out += '<details' + (i ? '' : ' open') + '><summary>' + s[0] + '</summary><fieldset>' + s[1].map(input).join('') + '</fieldset></details>';
    });
    return out;
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-more]');
    if (!b) return;
    var next = b.parentNode.querySelector('fieldset[hidden]');
    if (next) next.hidden = false;
    if (!b.parentNode.querySelector('fieldset[hidden]')) b.hidden = true;
  });
})();

});

// ===== sarg-ledger.js =====
load("sarg-ledger.js",setInterval=>{
(()=>{
const jwt=/eyJ[\w-]+\.[\w-]+\.[\w-]+/;let token="",rows=null,edit=0,at=0,msg="";
const f0=window.fetch;window.fetch=(...a)=>{try{const h=new Headers(a[1]?.headers||a[0]?.headers||{}).get("authorization");token=h?.match(jwt)?.[0]||token}catch{}return f0.apply(window,a)};
const auth=()=>{for(const s of [localStorage,sessionStorage])try{const m=Object.values(s).join(" ").match(jwt);if(m)return m[0]}catch{}return token};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),rs=n=>"₹"+Number(n).toLocaleString("en-IN");
const api=async body=>{const r=await f0("/sarg-ledger/",{method:body?"POST":"GET",headers:{Authorization:"Bearer "+auth()},body:body&&JSON.stringify(body)});const j=await r.json();if(!r.ok)throw new Error(j.error);return j};
const save=(name,html,type)=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+html],{type}));a.download=name;a.click()};
const invoice=r=>save("invoice-"+r.id+".html",`<meta charset="utf-8"><body style="font-family:sans-serif;max-width:700px;margin:30px auto"><h1 style="color:#4338ca">SARG</h1><h2>Invoice #${r.id}</h2><p>Date: ${esc(r.date)}<br>Client: <b>${esc(r.client)}</b><br>Project: <b>${esc(r.name)}</b></p><table border=1 cellpadding=10 style="width:100%;border-collapse:collapse"><tr><td>Total amount</td><td>${rs(r.total)}</td></tr><tr><td>Advance received</td><td>${rs(r.advance)}</td></tr><tr><th align=left>Balance due</th><th align=left>${rs(r.total-r.advance)}</th></tr></table></body>`,"text/html");
const card=(t,v,c)=>`<div class="sl-card" style="background:${c}"><span>${t}</span><b>${v}</b></div>`;
function draw(box){
 const sum=k=>rows.reduce((a,r)=>a+r[k],0),p=sum("total")-sum("expense");
 box.querySelector(".sl-sum").innerHTML=card("Projects",rows.length,"#4338ca")+card("Total amount",rs(sum("total")),"#1d4ed8")+card("Advance",rs(sum("advance")),"#0f766e")+card("Balance",rs(sum("total")-sum("advance")),"#b45309")+card(p<0?"Loss":"Profit",rs(Math.abs(p)),p<0?"#b91c1c":"#15803d");
 box.querySelector("tbody").innerHTML=rows.map(r=>{const x=r.total-r.expense;return `<tr><td><b>${esc(r.name)}</b></td><td>${esc(r.client)}</td><td>${rs(r.total)}</td><td>${rs(r.advance)}</td><td>${rs(r.total-r.advance)}</td><td>${rs(r.expense)}</td><td style="color:${x<0?"#b91c1c":"#15803d"};font-weight:700">${rs(x)}</td><td><button data-sl="inv" data-id="${r.id}">Invoice</button> <button data-sl="edit" data-id="${r.id}">Edit</button> <button data-sl="del" data-id="${r.id}">Delete</button></td></tr>`}).join("")||'<tr><td colspan=8>No projects yet</td></tr>';
}
function build(){
 const box=document.createElement("div");box.id="sl";
 box.innerHTML=`<div class="sl-head">💼 Project Accounts</div><div class="sl-sum"></div><form>${[["name","Project name","text"],["client","Client","text"],["total","Total amount","number"],["advance","Advance","number"],["expense","Expense","number"]].map(([n,l,t])=>`<label>${l}<input name="${n}" type="${t}" min="0" ${n==="name"?"required":""}></label>`).join("")}<button>+ Add project</button></form><p class="sl-msg"></p><div style="overflow:auto"><table><thead><tr>${["Project","Client","Total","Advance","Balance","Expense","Profit / Loss",""].map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody></tbody></table></div><p><button data-sl="xls">⬇ Download Excel</button></p>`;
 const form=box.querySelector("form"),say=e=>box.querySelector(".sl-msg").textContent=e?.message||"";
 form.onsubmit=async v=>{v.preventDefault();try{rows=await api({...Object.fromEntries(new FormData(form)),id:edit,date:new Date().toLocaleDateString("en-CA")});edit=0;form.reset();form.lastElementChild.textContent="+ Add project";say();draw(box)}catch(e){say(e)}};
 box.onclick=async v=>{const b=v.target.closest("[data-sl]");if(!b)return;const k=b.dataset.sl,r=rows?.find(r=>r.id==b.dataset.id);
  if(k==="inv")invoice(r);
  if(k==="edit"){edit=r.id;for(const i of form.querySelectorAll("input"))i.value=r[i.name];form.lastElementChild.textContent="Save changes"}
  if(k==="del"){if(b.textContent!=="Sure?"){b.textContent="Sure?";return}try{rows=await api({delete:r.id});draw(box)}catch(e){say(e)}}
  if(k==="xls")save("projects.xls",`<meta charset="utf-8"><table border=1><tr>${["Date","Project","Client","Total","Advance","Balance","Expense","Profit/Loss"].map(h=>`<th width=110>${h}</th>`).join("")}</tr>${rows.map(r=>`<tr>${[r.date,r.name,r.client,r.total,r.advance,r.total-r.advance,r.expense,r.total-r.expense].map(c=>`<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</table>`,"application/vnd.ms-excel")};
 return box;
}
async function tick(){
 const main=document.querySelector("main");if(!main)return;
 const page=document.getElementById("sa-page");
 if(page){const cards=page.querySelectorAll('div[style*="min-width:200px"]');cards.forEach((c,i)=>{if(!i||c.onclick)return;c.classList.add("sl-click");c.insertAdjacentHTML("beforeend","<small>Click to open ›</small>");c.onclick=()=>openOnly(page,i===1?"gp":"web")});
  const h=page.querySelector("h1");if(h&&!h.classList.contains("sl-head")){h.className="sl-head";h.style.cssText="";h.textContent="📊 Executive Collection"}
  if(!page.querySelector(".sl-foot"))page.insertAdjacentHTML("beforeend",'<div class="sl-foot">SARG · Field team data · Click a card to view and share</div>')}
 const on=/account/i.test(location.hash);let box=document.getElementById("sl");
 main.classList.toggle("sl-only",on);
 if(!on){box?.remove();return}
 if(!box){box=build();main.prepend(box);at=0}
 if(Date.now()-at>10000){at=Date.now();try{rows=await api();box.querySelector(".sl-msg").textContent="";draw(box)}catch(e){box.querySelector(".sl-msg").textContent=e.message}}
}
const st=document.createElement("style");st.textContent=`main.sl-only>:not(#sl){display:none!important}#sl{padding:20px;width:100%;color:#0f172a}.sl-head{background:linear-gradient(110deg,#2563eb,#a855f7);color:#fff;border-radius:16px;padding:22px 26px;font-size:28px;font-weight:700;margin:0 0 18px}.sl-foot{margin-top:40px;padding:16px;border-radius:14px;background:#1e1b4b;color:#fff;text-align:center}#sa-page [data-sa="open"]{display:none!important}.sl-click{cursor:pointer;transition:transform .2s,box-shadow .2s}.sl-click:hover{transform:translateY(-5px);box-shadow:0 14px 30px rgba(30,27,75,.35)}.sl-sum{display:flex;flex-wrap:wrap;gap:12px}.sl-card{flex:1;min-width:150px;color:#fff;border-radius:14px;padding:14px}.sl-card b{display:block;font-size:24px}#sl form{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0;align-items:end}#sl label{flex:1;min-width:140px;font-size:13px}#sl input{display:block;width:100%;border:1px solid #cbd5e1;border-radius:8px;padding:9px}#sl button{background:#4338ca;color:#fff;border-radius:8px;padding:8px 14px;cursor:pointer}#sl table{width:100%;border-collapse:collapse;background:#fff}#sl th,#sl td{padding:10px;border-bottom:1px solid #e2e8f0;text-align:left}#sl th{background:#eef2ff}`;
document.head.appendChild(st);setInterval(tick,800);

function openOnly(page,mode){
 page.querySelector('[data-sa="open"]').click();
 setTimeout(()=>{
  const win=document.getElementById("sa-win");if(!win)return;
  win.querySelector(`[data-sa="${mode==="gp"?"tab-gp":"tab-data"}"]`)?.click();
  win.dataset.mode=mode;win.dataset.view="list";
  win.querySelector("h2").textContent=mode==="gp"?"GP Data":"Website / Other";
  let bar=win.querySelector(".sl-views");
  if(!bar){
   bar=document.createElement("div");bar.className="sa-tabs sl-views";
   bar.innerHTML='<button type="button" data-view="link">Create link</button><button type="button" data-view="list">Received data</button>';
   win.querySelector("#sa-main").prepend(bar);
   bar.onclick=e=>{const v=e.target.dataset.view;if(!v)return;win.dataset.view=v;mark()};
  }
  const mark=()=>bar.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.view===win.dataset.view));
  mark();
 },120);
}
const css=document.createElement("style");
css.textContent='#sa-win[data-mode] #sa-main>.sa-tabs:not(.sl-views),#sa-win[data-view="link"] #sa-databox,#sa-win[data-view="link"] #sa-gpbox,#sa-win[data-view="list"] .sa-link,#sa-win[data-mode] [data-sa="gp-new"],#sa-win[data-mode] #sa-gpform,#sa-win[data-mode="gp"] #sa-cat,#sa-win[data-mode="gp"] #sa-databox,#sa-win[data-mode="web"] #sa-gpbox{display:none!important}';
document.head.appendChild(css);
})();

});

// ===== sarg-users.js =====
load("sarg-users.js",setInterval=>{
(()=>{
const jwt=/eyJ[\w-]+\.[\w-]+\.[\w-]+/;let pay=null,team=null,at=0,q="";
const auth=()=>{for(const s of [localStorage,sessionStorage])try{const m=Object.values(s).join(" ").match(jwt);if(m)return m[0]}catch{}return ""};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),rs=n=>"₹"+Number(n).toLocaleString("en-IN");
const api=async(url,body)=>{const r=await fetch(url,{method:body?"POST":"GET",headers:{Authorization:"Bearer "+auth()},body:body&&JSON.stringify(body)});const j=await r.json();if(!r.ok)throw new Error(j.error||r.status);return j};
const today=()=>new Date().toLocaleDateString("en-CA"),day=d=>d&&new Date(d).toLocaleDateString("en-CA");
const leaf=(root,t)=>[...root.querySelectorAll("*")].find(e=>!e.children.length&&e.textContent.trim()===t);
function counts(rep){let i=0,o=0;for(const r of rep.rows){const l=[...r.sessions.map(s=>[s.checkIn,s.checkOut]),...r.logins.map(x=>[x.login,x.logout])].filter(x=>day(x[0])===today());if(l.length){i++;if(l.every(x=>x[1]))o++}}return[i,o]}
function open(id,name){
 const back=document.createElement("div");back.id="su-back";
 const list=()=>Object.entries(pay[id]||{}).sort().reverse().map(([m,r])=>`<tr><td>${esc(m)}</td><td>${rs(r.amount)}</td><td>${rs(r.cut)}</td><td><b>${rs(r.amount-r.cut)}</b></td><td>${esc(r.reason)}</td><td>${esc(r.paidOn)}</td></tr>`).join("")||"<tr><td colspan=6>No salary paid yet</td></tr>";
 back.innerHTML=`<div id="su-win"><button data-x>Close</button><h2>Salary · ${esc(name)}</h2><form><label>Month<input type="month" name="month" value="${today().slice(0,7)}" required></label><label>Salary<input type="number" name="amount" min="0" required></label><label>Deduction<input type="number" name="cut" min="0"></label><label>Reason<input name="reason"></label><label>Paid on<input type="date" name="paidOn" value="${today()}" required></label><button>Mark as paid</button></form><p></p><table><thead><tr><th>Month</th><th>Salary</th><th>Cut</th><th>Net paid</th><th>Reason</th><th>Paid on</th></tr></thead><tbody>${list()}</tbody></table></div>`;
 back.querySelector("[data-x]").onclick=()=>back.remove();
 back.querySelector("form").onsubmit=async e=>{e.preventDefault();try{pay=await api("/sarg-ledger/salary",{...Object.fromEntries(new FormData(e.target)),emp:id});back.querySelector("tbody").innerHTML=list();back.querySelector("p").textContent="Saved"}catch(err){back.querySelector("p").textContent=err.message}};
 document.body.append(back);
}
async function load(){
 try{team=counts(await api("/Sarg/api/work/report?week=0"))}catch{}
 try{pay=await api("/sarg-ledger/salary")}catch{pay=null}
}
function paint(){
 const main=document.querySelector("main");
 if(!main||!leaf(main,"User Management")){document.getElementById("su-name")?.remove();return}
 if(Date.now()-at>15000){at=Date.now();load()}
 const total=leaf(main,"Total Employees"),logins=[...main.querySelectorAll("*")].find(e=>!e.closest(".su-card")&&!e.children.length&&e.textContent.trim()==="Logins Today");
 if(total&&logins){
  let row=total;while(row.parentElement&&!row.contains(logins))row=row.parentElement;
  for(const c of row.children)if(!c.classList.contains("su-card")&&/Payroll Processed|In Training|Logins Today/.test(c.textContent))c.style.display="none";
  [["Logins Today","#15803d","#dcfce7"],["Logouts Today","#b91c1c","#fee2e2"]].forEach(([t,f,b],i)=>{let c=row.querySelector(`[data-su="${i}"]`);if(!c){c=document.createElement("div");c.className="su-card";c.dataset.su=i;c.style.cssText=`color:${f};background:${b};border-color:${f}`;row.append(c)}const all=total.closest("div.border-2")||total.parentElement.parentElement,n=parseInt(all.textContent,10);
   const v=!team?"…":i===0?team[0]:isNaN(n)?"…":Math.max(0,n-team[0]);
   c.style.order=i+1;const h=`<b>${v}</b>${t}`;if(c.innerHTML!==h)c.innerHTML=h});
  for(const c of row.children){if(c.textContent.includes("Total Employees"))c.style.order=0;if(c.textContent.includes("On Leave Today"))c.style.order=3}
  if(row.style.gridTemplateColumns!=="repeat(auto-fit, minmax(200px, 1fr))")row.style.gridTemplateColumns="repeat(auto-fit, minmax(200px, 1fr))";
  for(const b of main.querySelectorAll("button"))if(b.textContent.trim()==="Request from HR")b.parentElement.style.display="none";
 }
 const search=main.querySelector('input[placeholder="Search by Employee ID"]');
 if(search&&!document.getElementById("su-name")){const i=document.createElement("input");i.id="su-name";i.type="search";i.placeholder="Search by employee name";i.value=q="";i.oninput=()=>{q=i.value.trim().toLowerCase();paint()};search.parentElement.after(i)}
 const table=main.querySelector("table");if(!table)return;
 for(const th of table.querySelectorAll("th"))if(th.textContent.trim()==="Actions")th.textContent="More Info";
 const head=table.querySelector("thead tr");
 if(pay&&head&&!head.querySelector(".su-th")){const th=document.createElement("th");th.className="su-th";th.textContent="Salary";head.append(th)}
 for(const tr of table.querySelectorAll("tbody tr")){
  const cells=tr.querySelectorAll("td");if(cells.length<6)continue;
  const id=cells[1].textContent.trim(),name=cells[2].textContent.trim();
  const show=name.toLowerCase().includes(q)?"":"none";if(tr.style.display!==show)tr.style.display=show;
  if(!pay||!/^\d+$/.test(id))continue;
  let td=tr.querySelector(".su-td");if(!td){td=document.createElement("td");td.className="su-td";tr.append(td);td.innerHTML="<button type=button></button>"}
  const b=td.firstChild,paid=pay[id]?.[today().slice(0,7)],label=paid?"Paid ✓":"Add salary";
  if(b.textContent!==label){b.textContent=label;b.className=paid?"su-paid":""}
  b.onclick=()=>open(id,name);
 }
}
const st=document.createElement("style");st.textContent=`.su-card{flex:1;border:2px solid;border-radius:12px;padding:20px;text-align:center}.su-card b{display:block;font-size:30px}#su-name{border:1px solid #cbd5e1;border-radius:8px;padding:10px 14px;margin:0 12px}.su-td button,#su-win button{background:#4338ca;color:#fff;border-radius:8px;padding:7px 14px;cursor:pointer}.su-td button.su-paid{background:#15803d}#su-back{position:fixed;inset:0;z-index:70;background:rgba(15,23,42,.6);display:flex;align-items:center;justify-content:center}#su-win{background:#fff;color:#0f172a;border-radius:16px;padding:20px;width:min(820px,94vw);max-height:90vh;overflow:auto}#su-win>button{float:right}#su-win h2{font-size:22px;font-weight:700}#su-win form{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin:14px 0}#su-win input{display:block;border:1px solid #cbd5e1;border-radius:8px;padding:8px}#su-win table{width:100%;border-collapse:collapse}#su-win th,#su-win td{text-align:left;padding:8px;border-bottom:1px solid #e2e8f0}`;
document.head.appendChild(st);setInterval(paint,700);
})();

});

// ===== sarg-mail.js =====
load("sarg-mail.js",setInterval=>{
// "Send Mail" and "Mail" on the Messages page open a form inside the CRM
(function () {
  var token = null, manager = null, realFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var h = new Headers((init && init.headers) || (input && input.headers) || {});
    var a = h.get('Authorization') || '', url = String((input && input.url) || input);
    if (/\/pass\/logout/i.test(url)) { token = null; manager = null; close(); }
    else if (a.indexOf('Bearer ') === 0 && a.slice(7) !== token) {
      token = a.slice(7); manager = null;
      setTimeout(function () { api('/people').then(function () { manager = true; }, function () { manager = false; }); }, 0);
    }
    return realFetch(input, init);
  };
  function api(path, body) {
    var o = { headers: { Authorization: 'Bearer ' + token } };
    if (body) { o.method = 'POST'; o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(body); }
    return realFetch('/Sarg/api/mail' + path, o).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) throw new Error(j.message || 'Could not complete (' + r.status + ')');
        return j;
      });
    });
  }
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  function close() { var b = document.getElementById('sm-back'); if (b) b.remove(); }
  function say(t) { var n = document.getElementById('sm-msg'); if (n) n.textContent = t; }

  function open(rowText) {
    close();
    var back = document.createElement('div');
    back.id = 'sm-back';
    back.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(15,23,42,.6);display:flex;align-items:center;justify-content:center;padding:12px';
    var field = 'width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:8px;padding:10px;font:inherit;background:#fff;color:#0f172a;margin:4px 0 10px';
    back.innerHTML = '<form role="dialog" aria-modal="true" aria-label="New mail" style="background:#fff;color:#0f172a;border-radius:16px;padding:18px;width:min(560px,100%);max-height:92vh;overflow:auto">' +
      '<h2 style="margin:0 0 12px;font-size:22px;font-weight:700">New mail</h2>' +
      '<label>Employee<select id="sm-who" style="' + field + '"><option value="">Choose…</option></select></label>' +
      '<label>To<input name="to" type="email" required style="' + field + '"></label>' +
      '<label>Subject<input name="subject" required maxlength="200" style="' + field + '"></label>' +
      '<label>Message<textarea name="message" required rows="8" maxlength="10000" style="' + field + '"></textarea></label>' +
      '<button style="border:0;border-radius:8px;padding:10px 20px;background:#6d28d9;color:#fff;font-weight:700;cursor:pointer">Send</button> ' +
      '<button type="button" id="sm-close" style="border:0;border-radius:8px;padding:10px 20px;background:#e2e8f0;color:#0f172a;cursor:pointer">Close</button>' +
      '<div id="sm-msg" role="status" style="margin-top:10px;font-weight:600">Loading…</div></form>';
    document.body.appendChild(back);
    var form = back.querySelector('form'), who = back.querySelector('#sm-who'), to = form.elements.to;
    back.querySelector('#sm-close').onclick = close;
    who.onchange = function () { to.value = who.value; };
    api('/people').then(function (j) {
      say('');
      to.readOnly = !j.outside;
      if (to.readOnly) to.placeholder = 'Choose an employee above';
      j.people.forEach(function (p) {
        who.insertAdjacentHTML('beforeend', '<option value="' + esc(p.email) + '">' + esc(p.name) + '</option>');
        if (rowText && rowText.toLowerCase().indexOf(p.name.toLowerCase()) >= 0) { who.value = p.email; to.value = p.email; }
      });
    }).catch(function (e) { say(e.message); });
    form.onsubmit = function (e) {
      e.preventDefault();
      var btn = form.querySelector('button');
      btn.disabled = true; say('Sending…');
      api('/send', { to: to.value, subject: form.elements.subject.value, message: form.elements.message.value })
        .then(function (j) { say(j.message); form.elements.subject.value = ''; form.elements.message.value = ''; })
        .catch(function (x) { say(x.message); })
        .then(function () { btn.disabled = false; });
    };
    form.elements.subject.focus();
  }

  // employees and team leaders do not get the mail buttons
  setInterval(function () {
    if (!/\/inbox/i.test(location.hash)) return;
    document.querySelectorAll('main button, main a').forEach(function (b) {
      var label = (b.textContent || '').replace(/[^A-Za-z ]/g, '').trim();
      if (label === 'Send Mail' || label === 'Mail') b.style.visibility = manager === false ? 'hidden' : '';
    });
  }, 500);
  window.addEventListener('click', function (e) {
    if (!token || !/\/inbox/i.test(location.hash) || !e.target.closest) return;
    if (e.target.closest('#sm-back')) return;
    var b = e.target.closest('button, a, [role="button"]') || e.target;
    var label = (b.textContent || '').replace(/[^A-Za-z ]/g, '').trim();
    if (label !== 'Send Mail' && label !== 'Mail') return;
    e.preventDefault(); e.stopImmediatePropagation();
    var row = '';
    for (var n = b.parentElement; label === 'Mail' && n && !row; n = n.parentElement) {
      var t = (n.textContent || '').replace(/Mail\s*$/, '').trim();
      if (t.length > 3) row = t;
    }
    open(row);
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  window.addEventListener('hashchange', close);
})();

});

// ===== sarg-hrview.js =====
load("sarg-hrview.js",setInterval=>{
// HR's pages: leave summary behind an arrow, and weekly team hours on Attendance Overview
(function () {
  var token = null, data = null, report = null, week = 0, open = false, page = '', denied = false, last = 0;
  var realFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var h = new Headers((init && init.headers) || (input && input.headers) || {});
    var a = h.get('Authorization') || '', url = String((input && input.url) || input);
    if (/\/pass\/logout/i.test(url)) reset();
    else if (a.indexOf('Bearer ') === 0 && a.slice(7) !== token) { reset(); token = a.slice(7); }
    return realFetch(input, init);
  };
  function reset() { token = null; data = report = null; denied = false; week = 0; open = false; last = 0; }
  function get(url) {
    var used = token;
    return realFetch(url, { headers: { Authorization: 'Bearer ' + used } }).then(function (r) {
      if (r.status === 403) denied = true;
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (j) { if (used !== token) throw new Error('stale'); return j; });
  }
  function load() {
    last = Date.now();
    get('/Sarg/api/leaveguard/summary').then(function (j) { data = j; paint(); }).catch(function () {});
    if (page === 'attendance') get('/Sarg/api/work/report?week=' + week).then(function (j) { report = j; paint(); }).catch(function () {});
  }

  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var time = function (d) { return d ? new Date(d).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }) : '—'; };
  var date = function (d) { return new Date(d).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short' }); };
  var hm = function (s) { var m = Math.floor(s / 60); return Math.floor(m / 60) + 'h ' + String(m % 60).padStart(2, '0') + 'm'; };
  function table(head, rows) {
    return '<div style="overflow:auto;max-height:420px;background:#fff;border-radius:12px"><table style="width:100%;border-collapse:collapse;font-size:14px;color:#0f172a;white-space:nowrap"><thead><tr style="background:#eef2ff">' +
      head.map(function (h) { return '<th style="padding:9px 12px;text-align:left">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td style="padding:8px 12px;border-top:1px solid #e2e8f0;vertical-align:top">' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  var btnStyle = 'border:1px solid #c7d2fe;border-radius:8px;padding:6px 12px;margin:0 8px 10px 0;background:#fff;color:#3730a3;font-weight:600;cursor:pointer';

  function leaveHtml() {
    var head = '<button type="button" data-hv="toggle" aria-expanded="' + open + '" style="border:0;background:none;padding:0;font-size:18px;font-weight:600;color:#6d28d9;cursor:pointer">' + (open ? '▼' : '▶') + ' Attendance and Leave Summary</button>';
    if (!open) return head;
    var pending = data.rows.reduce(function (n, r) { return n + r.pending; }, 0);
    var cards = [['Total Leaves', 24], ['Paid Leaves', 12], ['Sick Leaves', 12], ['Pending Leaves', pending]].map(function (c) {
      return '<div style="flex:1;min-width:140px;border:1px solid #e2e8f0;border-radius:12px;padding:12px;text-align:center"><div style="color:#4338ca">' + c[0] + '</div><b style="font-size:24px">' + c[1] + '</b></div>';
    }).join('');
    return head + '<div style="display:flex;flex-wrap:wrap;gap:12px;margin:12px 0">' + cards + '</div>' +
      '<div style="background:#eef2ff;border-radius:12px;padding:12px;margin-bottom:12px;line-height:1.7"><b>📋 Leave policy (24 per year)</b><br>🏖️ 12 paid leaves: personal work, travel or functions. Apply in advance.<br>🤒 12 sick leaves: for illness. A medical certificate is needed for more than 2 days.<br>✅ HR approval is required. Admin approves HR leave.<br>⚠️ Leave beyond 24 days is unpaid.</div>' +
      table(['Employee', 'Paid', 'Sick', 'Pending', 'Balance'], data.rows.map(function (r) {
        return [esc(r.name), r.paid + ' / 12', r.sick + ' / 12', r.pending, Math.max(0, 24 - r.paid - r.sick)];
      }));
  }
  function teamHtml() {
    var today = {};
    data.rows.forEach(function (r) { today[r.username] = r.today; });
    var working = report.rows.filter(function (r) { return r.runningSince; }).length;
    var fold = function (key, list) { return list.length ? '<details data-k="' + esc(key) + '"><summary>' + list.length + (list.length > 1 ? ' entries' : ' entry') + '</summary>' + list.map(esc).join('<br>') + '</details>' : '—'; };
    return '<h3 style="margin:0 0 10px;font-size:18px;font-weight:700;color:#1e3a8a">Team hours: ' + report.rows.length + ' employees, ' + working + ' working now</h3>' +
      '<button type="button" data-hv="prev" style="' + btnStyle + '">Previous week</button>' + (week < 0 ? '<button type="button" data-hv="next" style="' + btnStyle + '">Next week</button>' : '') +
      '<button type="button" data-hv="csv" style="' + btnStyle + '">Download CSV</button> Week from ' + date(report.weekStart) +
      table(['Employee', 'Worked', 'Left of 45h', 'Today status', 'Now', 'Check in / out', 'Login / logout'], report.rows.map(function (r) {
        return [esc(r.name), hm(r.weekSeconds), hm(Math.max(0, report.targetMinutes * 60 - r.weekSeconds)), esc(today[r.username] || '—'), r.runningSince ? '🟢 Working' : 'Checked out',
          fold(r.username + 'c', r.sessions.map(function (s) { return date(s.checkIn) + ': ' + time(s.checkIn) + ' to ' + (s.checkOut ? time(s.checkOut) : 'working'); })),
          fold(r.username + 'l', r.logins.map(function (l) { return date(l.login) + ': ' + time(l.login) + ' to ' + time(l.logout); }))];
      }));
  }
  function csv() {
    var q = function (v) { v = String(v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    var lines = [['Employee', 'Worked hours', 'Left of 45h']].concat(report.rows.map(function (r) {
      return [r.name, (r.weekSeconds / 3600).toFixed(2), (Math.max(0, report.targetMinutes * 60 - r.weekSeconds) / 3600).toFixed(2)];
    }));
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + lines.map(function (l) { return l.map(q).join(','); }).join('\r\n')], { type: 'text/csv' }));
    a.download = 'team-hours-' + report.weekStart + '.csv';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-hv]');
    if (!b) return;
    var k = b.getAttribute('data-hv');
    if (k === 'toggle') { open = !open; if (open) load(); paint(); }
    else if (k === 'csv') csv();
    else { week += k === 'prev' ? -1 : 1; report = null; load(); }
  }, true);

  function paint() {
    var h = document.querySelector('main h1'), title = h ? h.textContent.trim() : '';
    var now = /^Leave Management$/i.test(title) ? 'leave' : /^Atten[a-z]+ Overview$/i.test(title) ? 'attendance' : '';
    var box = document.getElementById('hv-box');
    if (box && box.getAttribute('data-page') !== now) { box.remove(); box = null; }
    if (now !== page) { page = now; open = false; report = null; last = 0; }
    if (!page || !token || denied) return;
    if (Date.now() - last > 30000) load();
    // HR's own day list leaves out Admin as well
    if (data && page === 'attendance') document.querySelectorAll('main table:not(#hv-box table) tbody tr').forEach(function (tr) {
      if (tr.closest('#hv-box') || tr.cells.length < 2) return;
      var hide = data.hidden.indexOf(tr.cells[1].textContent.trim()) >= 0 ? 'none' : '';
      if (tr.style.display !== hide) tr.style.display = hide;
    });
    if (!data || (page === 'attendance' && !report)) return;
    if (!box) {
      box = document.createElement('section');
      box.id = 'hv-box';
      box.setAttribute('data-page', page);
      box.style.cssText = 'margin:12px 16px;padding:16px;border-radius:14px;background:#fff;border:1px solid #e2e8f0;box-shadow:0 2px 8px rgba(15,23,42,.08)';
      h.after(box);
    }
    var html = page === 'leave' ? leaveHtml() : teamHtml();
    if (box._html === html) return;
    var opened = Array.prototype.map.call(box.querySelectorAll('details[open]'), function (d) { return d.getAttribute('data-k'); });
    box.innerHTML = box._html = html;
    box.querySelectorAll('details').forEach(function (d) { if (opened.indexOf(d.getAttribute('data-k')) >= 0) d.open = true; });
  }
  setInterval(paint, 500);
})();

});

// ===== sarg-employee.js =====
load("sarg-employee.js",setInterval=>{
(()=>{
const jwt=/eyJ[\w-]+\.[\w-]+\.[\w-]+/;
const auth=()=>{for(const s of [localStorage,sessionStorage])try{const m=Object.values(s).join(" ").match(jwt);if(m)return m[0]}catch{}return ""};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const api=async body=>{const r=await fetch("/sarg-ledger/steps",{method:body?"POST":"GET",headers:{Authorization:"Bearer "+auth()},body:body&&JSON.stringify(body)});const j=await r.json();if(!r.ok)throw new Error(j.error);return j};
const leaves=r=>[...r.querySelectorAll("*")].filter(e=>!e.children.length);
const find=(r,t)=>leaves(r).find(e=>e.textContent.trim()===t);
const put=(e,t)=>{if(e.textContent!==t)e.textContent=t};
const hm=m=>Math.floor(m/60)+"h "+Math.round(m%60)+"m";
const mins=t=>{const m=t.match(/(\d+):(\d+)\s*([AP]M)/i);return m?(m[1]%12+(/p/i.test(m[3])?12:0))*60+ +m[2]:null};
function box(start){let e=start;while(e.parentElement&&!e.parentElement.matches("main,main>div,main>div>div")&&e.offsetHeight<200)e=e.parentElement;return e}
function dashboard(main){
 const perf=find(main,"Performance of the Month");if(perf){const b=box(perf);if(!b.textContent.includes("Daily Feed"))b.style.display="none"}
 const feed=find(main,"Daily Feed");
 if(feed){let c=feed;while(c.parentElement!==main&&!c.textContent.includes("party")&&c.offsetHeight<250)c=c.parentElement;
  for(const e of c.querySelectorAll("*"))if(!e.closest("#sx-events")&&/auto|scroll/.test(getComputedStyle(e).overflowY)){e.style.maxHeight="none";e.style.height="auto"}}
}
function attendance(main){
 const table=[...main.querySelectorAll("table")].find(t=>t.textContent.includes("Login Time"));if(!table)return;
 const months={};
 for(const tr of table.querySelectorAll("tbody tr")){
  const c=tr.querySelectorAll("td");if(c.length<7)continue;
  const date=c[1].textContent.trim();if(!/^\d{4}-\d\d-\d\d$/.test(date))continue;
  const a=mins(c[2].textContent),b=mins(c[3].textContent),worked=a!=null&&b!=null?Math.max(0,b-a):0;
  const m=months[date.slice(0,7)]||(months[date.slice(0,7)]={days:0,full:0,half:0,absent:0,work:0,over:0});
  const sunday=new Date(date+"T12:00").getDay()===0;
  if(!sunday)m.days++;
  if(a==null){if(!sunday)m.absent++;continue}
  if(b==null)continue;
  m.work+=worked;m.over+=Math.max(0,worked-540);worked<540?m.half++:m.full++;
  put(c[4],hm(worked));put(c[5],hm(Math.max(0,worked-540)));put(c[6],worked<540?"Half Day":"Present");
 }
 let s=document.getElementById("se-month");
 if(!s){s=document.createElement("div");s.id="se-month";table.closest("main>*>*,main>*").prepend(s)}
 const html="<h3>Monthly summary</h3><table><tr>"+["Month","Working days","Full days","Half days","Absent","Working hours","Overtime"].map(h=>`<th>${h}</th>`).join("")+"</tr>"+Object.keys(months).sort().reverse().map(k=>{const m=months[k];return `<tr>${[k,m.days,m.full,m.half,m.absent,hm(m.work),hm(m.over)].map(v=>`<td>${v}</td>`).join("")}</tr>`}).join("")+"</table>";
 if(s._h!==html)s.innerHTML=s._h=html;
}
function leave(){
 const title=find(document.body,"Leave Application Form");if(!title)return;
 let f=title;while(f.parentElement&&f.querySelectorAll('input[type="date"]').length<2)f=f.parentElement;
 const [from,to]=f.querySelectorAll('input[type="date"]');if(!to)return;
 const today=new Date().toLocaleDateString("en-CA");from.min=today;to.min=from.value>today?from.value:today;
 let n=f.querySelector(".se-days");if(!n){n=document.createElement("div");n.className="se-days";to.parentElement.parentElement.after(n)}
 const d=from.value&&to.value?Math.round((new Date(to.value)-new Date(from.value))/864e5)+1:0;
 put(n,from.value&&from.value<today?"Please choose today or a future date":d>0?`🌴 ${d} day${d>1?"s":""} of leave selected`:"📅 Select your leave dates");
}
function clock(){
 for(const e of document.querySelectorAll('[data-sidebar] *'))if(!e.children.length&&/^\d{1,2}:\d\d:\d\d\s*[ap]m$/i.test(e.textContent.trim()))e.classList.add("se-clock");
}
async function open(key,title){
 const back=document.createElement("div");back.id="se-back";
 back.innerHTML=`<div id="se-win"><header>${esc(title)}<button data-x>✕</button></header><p class="se-bar"></p><ol></ol><form><input placeholder="Add a milestone, e.g. Header UI" maxlength="160" required><button>Add milestone</button></form><footer>Team members, Team Leader and Project Manager can update these milestones</footer></div>`;
 document.body.append(back);let data={};
 const draw=()=>{const rows=data[key]||[],done=rows.filter(r=>r.done).length;back.querySelector("ol").innerHTML=rows.map((r,i)=>`<li data-i="${i}" class="${r.done?"done":""}"><b>${r.done?"✓":i+1}</b><span>${esc(r.text)}<small>${esc(r.date)}</small></span></li>`).join("");back.querySelector(".se-bar").textContent=`${done} of ${rows.length} milestones completed`};
 const send=async body=>{try{data=await api(body);draw()}catch(e){back.querySelector(".se-bar").textContent=e.message}};
 back.querySelector("[data-x]").onclick=()=>back.remove();
 back.querySelector("ol").onclick=e=>{const li=e.target.closest("li");if(li)send({key,toggle:li.dataset.i})};
 back.querySelector("form").onsubmit=e=>{e.preventDefault();const i=e.target.querySelector("input");send({key,text:i.value,date:new Date().toLocaleDateString("en-CA")});i.value=""};
 send();
}
function tasks(main){
 for(const t of main.querySelectorAll("table")){
  const h=[...t.querySelectorAll("th")].map(x=>x.textContent.trim()),p=h.indexOf("Project Name"),n=h.indexOf("Title");if(p<0||n<0)continue;
  for(const tr of t.querySelectorAll("tbody tr")){
   const c=tr.querySelectorAll("td");if(c.length<h.length||tr.querySelector(".se-step"))continue;
   const b=document.createElement("button");b.type="button";b.className="se-step";b.textContent="Milestones";const name=c[n].textContent.trim();
   b.onclick=()=>open(c[p].textContent.trim()+"|"+name+"Steps",name);c[n].append(b);
  }
 }
}
const st=document.createElement("style");st.textContent=`.se-clock{font-size:17px!important;background:linear-gradient(110deg,#2563eb,#a855f7);color:#fff;border-radius:12px;padding:8px 14px;margin:6px auto!important;width:max-content}#se-month{background:#fff;border-radius:14px;padding:16px;margin-bottom:16px}#se-month h3{font-size:19px;font-weight:700;margin-bottom:8px}#se-month table{width:100%}#se-month th,#se-month td{text-align:left;padding:8px;border-bottom:1px solid #e2e8f0}.se-days{margin:10px 0;padding:10px;border-radius:10px;background:#eef2ff;color:#3730a3;font-weight:600;text-align:center}.se-step{margin-left:10px;background:#4338ca;color:#fff;border-radius:999px;padding:3px 12px;font-size:12px;cursor:pointer}#se-back{position:fixed;inset:0;z-index:90;background:rgba(15,23,42,.6);display:flex;align-items:center;justify-content:center}#se-win{width:min(640px,94vw);max-height:88vh;overflow:auto;background:#fff;color:#0f172a;border-radius:18px}#se-win header{display:flex;justify-content:space-between;padding:18px 22px;background:linear-gradient(110deg,#2563eb,#a855f7);color:#fff;font-size:21px;font-weight:700}#se-win footer{padding:12px 22px;background:#1e1b4b;color:#fff;font-size:13px}#se-win p,#se-win ol,#se-win form{margin:14px 22px}#se-win li{display:flex;gap:12px;margin-bottom:12px;cursor:pointer}#se-win li b{width:30px;height:30px;flex:none;border-radius:50%;background:#e0e7ff;display:flex;align-items:center;justify-content:center}#se-win li.done b{background:#16a34a;color:#fff}#se-win small{display:block;color:#64748b}#se-win form{display:flex;gap:8px}#se-win input{flex:1;border:1px solid #cbd5e1;border-radius:8px;padding:9px}#se-win form button{background:#4338ca;color:#fff;border-radius:8px;padding:8px 16px}`;
document.head.appendChild(st);
setInterval(()=>{const main=document.querySelector("main");clock();leave();if(!main)return;dashboard(main);attendance(main);tasks(main)},800);
})();

});

// ===== sarg-extras.js =====
load("sarg-extras.js",setInterval=>{
(()=>{
const jwt=/eyJ[\w-]+\.[\w-]+\.[\w-]+/;let events=[],perf=[],at=0;
const auth=()=>{for(const s of [localStorage,sessionStorage])try{const m=Object.values(s).join(" ").match(jwt);if(m)return m[0]}catch{}return ""};
const get=async u=>{const r=await fetch("/Sarg/api/user/"+u,{headers:{Authorization:"Bearer "+auth()}});if(!r.ok)throw new Error(r.status);return r.json()};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const find=(r,t)=>[...r.querySelectorAll("*")].find(e=>!e.children.length&&e.textContent.trim()===t);
const set=(e,h)=>{if(e._h!==h)e.innerHTML=e._h=h};
const make=(id,place)=>{let e=document.getElementById(id);if(!e){e=document.createElement("div");e.id=id;place(e)}return e};
async function load(){try{events=await get("get-all-event")}catch{}try{perf=await get("Task/all")}catch{}}
function party(main){
 const feed=find(main,"Daily Feed");if(!feed)return;
 const today=new Date().toLocaleDateString("en-CA"),list=events.filter(e=>new Date(e.eventDate+"T"+(e.eventTime||"23:59"))>new Date()).sort((a,b)=>a.eventDate.localeCompare(b.eventDate)).slice(0,3);
 const box=make("sx-events",e=>feed.parentElement.after(e));
 set(box,list.map(e=>`<div><b>🎉 ${esc(e.eventName)}</b><span>📅 ${esc(e.eventDate)} · 🕒 ${esc(e.formattedTime||String(e.eventTime||"").slice(0,5))}</span><span>📍 ${esc(e.venue)}</span><span>${esc(e.eventDescription)}</span></div>`).join(""));
}
function best(main){
 const head=find(main,"Best Employees");if(!head)return;
 const top=perf.filter(p=>p.averageRating>0).sort((a,b)=>b.averageRating-a.averageRating||b.completedTasks-a.completedTasks).slice(0,3);
 const empty=find(main,"No best employees found.");if(empty)empty.style.display=top.length?"none":"";
 const projects={};for(const p of perf)if(p.averageRating>0&&p.projectName)(projects[p.projectName]=projects[p.projectName]||[]).push(p.averageRating);
 const star=n=>"★".repeat(Math.round(n))+"☆".repeat(5-Math.round(n));
 const box=make("sx-best",e=>(head.closest("main>*>*")||head.parentElement).append(e));
 set(box,top.length?`<div class="sx-top">${top.map((p,i)=>`<div><h4>${["🥇","🥈","🥉"][i]} ${esc(p.firstname)}</h4><i>${star(p.averageRating)}</i><span>${p.averageRating.toFixed(1)} / 5 · ${p.completedTasks} tasks done</span><span>${esc(p.projectName)}</span></div>`).join("")}</div><h4>Project ratings</h4>${Object.entries(projects).map(([n,r])=>{const a=r.reduce((x,y)=>x+y,0)/r.length;return `<p><b>${esc(n)}</b> <i>${star(a)}</i> ${a.toFixed(1)}</p>`}).join("")}`:"");
}
function attendance(main){
 const summary=document.getElementById("se-month");if(!summary)return;
 const rows=[...summary.querySelectorAll("tr")].slice(1).map(tr=>[...tr.children].map(td=>td.textContent));
 const now=rows.find(r=>r[0]===new Date().toLocaleDateString("en-CA").slice(0,7));if(!now)return;
 const values={"Total Working Days":now[1],"Present Days":String(+now[2]+ +now[3]),"Absent Days":now[4],"Working Hours":now[5],"Overtime":now[6]};
 for(const [label,value] of Object.entries(values)){
  const l=[...main.querySelectorAll("*")].find(e=>!e.closest("#se-month,table,#sx-chart")&&!e.children.length&&e.textContent.trim()===label);
  let card=l;while(card&&card!==main&&!/\d/.test(card.textContent))card=card.parentElement;
  const n=card&&card!==main&&[...card.querySelectorAll("*")].find(e=>!e.children.length&&/^\d+(h \d+m)?$/.test(e.textContent.trim()));
  if(n&&n.textContent!==value)n.textContent=value;
 }
}
const st=document.createElement("style");st.textContent=`#sx-events>div{margin:10px 0;padding:12px;border-radius:12px;background:#fdf2f8;border:1px solid #f9a8d4}#sx-events span,.sx-top span{display:block;font-size:13px;color:#475569}.sx-top{display:flex;flex-wrap:wrap;gap:14px;margin:14px 0}.sx-top>div{flex:1;min-width:200px;border-radius:14px;padding:16px;background:#fffbeb;border:2px solid #fbbf24}#sx-best h4{font-weight:700;font-size:17px}#sx-best i{color:#f59e0b;font-style:normal;font-size:20px}#sx-chart{background:#fff;border-radius:14px;padding:18px;margin-bottom:16px}#sx-chart h3{font-weight:700;font-size:19px}#sx-chart p{display:flex;align-items:center;gap:10px;margin:8px 0}#sx-chart span{width:80px}#sx-chart b{height:16px;border-radius:8px;background:#3b82f6}#sx-chart b.sx-over{background:#ef4444}`;
document.head.appendChild(st);
setInterval(()=>{const main=document.querySelector("main");if(!main||!auth())return;if(Date.now()-at>20000){at=Date.now();load()}party(main);attendance(main)},900);
})();

});

// ===== sarg-rating.js =====
load("sarg-rating.js",setInterval=>{
(()=>{
const jwt=/eyJ[\w-]+\.[\w-]+\.[\w-]+/;let data=null,people=[],at=0,error="";
const auth=()=>{for(const s of [localStorage,sessionStorage])try{const m=Object.values(s).join(" ").match(jwt);if(m)return m[0]}catch{}return ""};
const api=async(u,body)=>{const r=await fetch(u,{method:body?"POST":"GET",headers:{Authorization:"Bearer "+auth()},body:body&&JSON.stringify(body)});const j=await r.json();if(!r.ok)throw new Error(j.error||r.status);return j};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const star=n=>"★".repeat(Math.round(n))+"☆".repeat(5-Math.round(n)),avg=a=>a.reduce((x,y)=>x+y.stars,0)/a.length;
const group=(rows,k)=>rows.reduce((m,r)=>((m[r[k]]=m[r[k]]||[]).push(r),m),{});
async function load(){try{data=await api("/sarg-ledger/ratings");error=""}catch(e){error=e.message}if(data&&!people.length)try{const l=await api("/Sarg/api/user/list");people=Array.isArray(l)?l:l.data||[]}catch{}}
function graph(rows){
 const months=Object.entries(group(rows,"month")).sort().slice(-8);
 return `<svg viewBox="0 0 640 220" width="100%">${months.map(([m,r],i)=>{const v=avg(r),h=v*32,x=20+i*77;return `<rect x="${x}" y="${185-h}" width="46" height="${h}" rx="8" fill="#6366f1"/><text x="${x+23}" y="${178-h}" text-anchor="middle" font-size="13">${v.toFixed(1)}★</text><text x="${x+23}" y="205" text-anchor="middle" font-size="12">${esc(m)}</text>`}).join("")}<line x1="10" y1="186" x2="630" y2="186" stroke="#cbd5e1"/></svg>`;
}
function view(main){
 const sub=(()=>{try{return JSON.parse(atob(auth().split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))).sub}catch{return ""}})();
 const me=people.find(p=>p.username===sub||p.email===sub),rows=data.rows;
 const mine=me?rows.filter(r=>String(r.emp)===String(me.id)):[];
 const top=Object.values(group(rows,"emp")).sort((a,b)=>avg(b)-avg(a)).slice(0,3);
 const bars=top.map((r,i)=>`<p class="sr-bar"><span>${["🥇","🥈","🥉"][i]} ${esc(r[0].name)}</span><b style="width:${avg(r)*10}%"></b><i>${star(avg(r))}</i> ${avg(r).toFixed(1)}</p>`).join("");
 const list=data.manager?rows:mine;
 return `<h3>🏆 Top 3 Employees</h3>${bars||"<p>No ratings yet</p>"}<h3>⭐ My rating</h3>${mine.length?`<p><i>${star(avg(mine))}</i> ${avg(mine).toFixed(1)} / 5</p>${graph(mine)}`:"<p>No rating yet</p>"}
 ${list.length?`<table><tr><th>Month</th><th>Employee</th><th>Project</th><th>Stars</th><th>Comment</th></tr>${[...list].sort((a,b)=>b.month.localeCompare(a.month)).map(r=>`<tr><td>${esc(r.month)}</td><td>${esc(r.name)}</td><td>${esc(r.project)}</td><td><i>${star(r.stars)}</i></td><td>${esc(r.note)}</td></tr>`).join("")}</table>`:""}`;
}
function paint(){
 const main=document.querySelector("main");let box=document.getElementById("sr");
 const on=main&&[...main.querySelectorAll("h1,h2")].some(h=>/Performance/.test(h.textContent)&&!h.closest("#sr"))&&!/dashboard/i.test(location.hash);
 if(!on){box?.remove();return}
 if(Date.now()-at>15000){at=Date.now();load()}
 if(!box){box=document.createElement("div");box.id="sr";box.innerHTML='<div class="sr-form"></div><div class="sr-view"></div>';main.append(box)}
 const old=[...main.querySelectorAll("*")].find(e=>!e.children.length&&e.textContent.trim()==="No best employees found.");
 if(old)old.style.display="none"
 const out=box.querySelector(".sr-view");if(!data){out.textContent=error;return}
 const html=view(main);if(out._h!==html)out.innerHTML=out._h=html;
 const slot=box.querySelector(".sr-form");
 if(data.manager&&people.length&&!slot.firstChild){
  slot.innerHTML=`<form><h3>Give rating</h3><select name="emp">${people.map(p=>`<option value="${p.id}">${esc((p.firstname||"")+" "+(p.lastname||""))}</option>`).join("")}</select><input type="month" name="month" value="${new Date().toLocaleDateString("en-CA").slice(0,7)}" required><select name="stars">${[5,4,3,2,1].map(n=>`<option value="${n}">${"★".repeat(n)}</option>`).join("")}</select><input name="project" placeholder="Project"><input name="note" placeholder="Comment"><button>Save rating</button><p></p></form>`;
  const form=slot.firstChild;form.onsubmit=async e=>{e.preventDefault();try{data=await api("/sarg-ledger/ratings",{...Object.fromEntries(new FormData(form)),name:form.emp.selectedOptions[0].textContent.trim()});form.querySelector("p").textContent="Saved"}catch(x){form.querySelector("p").textContent=x.message}};
 }
}
const st=document.createElement("style");st.textContent=`#sr{margin:18px;background:#fff;border-radius:16px;padding:20px}#sr h3{font-size:19px;font-weight:700;margin:14px 0 10px}#sr i{color:#f59e0b;font-style:normal}.sr-top{display:flex;flex-wrap:wrap;gap:14px}.sr-top>div{flex:1;min-width:190px;border:2px solid #fbbf24;background:#fffbeb;border-radius:14px;padding:16px}.sr-top i,.sr-top small{display:block;font-size:20px}.sr-top small{font-size:13px}#sr table{width:100%}#sr th,#sr td{text-align:left;padding:8px;border-bottom:1px solid #e2e8f0}#sr select,#sr input{border:1px solid #cbd5e1;border-radius:8px;padding:9px;margin:0 8px 8px 0}#sr button{background:#4338ca;color:#fff;border-radius:8px;padding:9px 16px}#se-month{display:none!important}#sx-events{max-height:250px!important;overflow-y:auto!important}`;
document.head.appendChild(st);setInterval(paint,900);
})();

});

// ===== sarg-selftask.js =====
load("sarg-selftask.js",setInterval=>{
(function () {
  var myId = null, token = null, realFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var h = new Headers((init && init.headers) || (input && input.headers) || {});
    var a = h.get('Authorization') || '', url = String((input && input.url) || input);
    if (/\/pass\/logout/i.test(url)) { myId = token = null; }
    else if (a.indexOf('Bearer ') === 0 && a.slice(7) !== token) { token = a.slice(7); myId = null; }
    var m = url.match(/\/(?:get-by-leader|Task\/summary|project-health|upcoming-deadlines|upcoming-project-deadlines|team-leaders)\/(\d+)/);
    if (m) myId = m[1];
    var res = realFetch(input, init);
    if (/\/pass\/login/i.test(url)) res.then(function (r) { return r.clone().json(); })
      .then(function (j) { if (j && j.data && j.data.id) myId = String(j.data.id); }).catch(function () {});
    return res;
  };
  setInterval(function () {
    var list = document.querySelector('select[name="assignedToId"]');
    if (!list || !myId) return;
    var has = Array.prototype.some.call(list.options, function (o) { return o.value === myId; });
    if (!has) list.add(new Option('Myself', myId));
  }, 300);
})();

});

// ===== sarg-emp.js =====
load("sarg-emp.js",setInterval=>{
(function () {
  setInterval(function () {
    var side = document.querySelector('[data-sidebar="sidebar"]');
    if (!side || side.textContent.indexOf('Employee Dashboard') < 0) return;
    side.querySelectorAll('[data-sidebar="menu-button"]').forEach(function (b) {
      if (b.textContent.trim() !== 'My Performance') return;
      var item = b.closest('li') || b;
      item.style.display = 'none';
      var link = b.closest('a') || b.querySelector('a');
      if (link && link.hash && location.hash === link.hash) location.hash = '#/app/employeeDashboard';
    });
  }, 300);
})();

});

// ===== sarg-rules.js =====
load("sarg-rules.js",setInterval=>{
// Weekly 55 hours: hide the monthly line and show extra hours
(function () {
  var token = null, me = null, report = null, last = 0, week = 0, realFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var h = new Headers((init && init.headers) || (input && input.headers) || {});
    var a = h.get('Authorization') || '', url = String((input && input.url) || input);
    if (/\/pass\/logout/i.test(url)) { token = me = report = null; }
    else if (a.indexOf('Bearer ') === 0 && a.slice(7) !== token) { token = a.slice(7); me = report = null; last = 0; }
    var m = url.match(/work\/report\?week=(-?\d+)/);
    if (m && +m[1] !== week) { week = +m[1]; last = 0; }
    return realFetch(input, init);
  };
  function get(path) {
    return realFetch('/Sarg/api/work' + path, { headers: { Authorization: 'Bearer ' + token } }).then(function (r) { if (!r.ok) throw 0; return r.json(); });
  }
  function load() {
    last = Date.now();
    get('/me').then(function (j) {
      me = j;
      if (j.canSeeReport) return get('/report?week=' + week).then(function (r) { report = r; });
    }).catch(function () {});
  }
  var hm = function (s) { var m = Math.floor((s || 0) / 60); return Math.floor(m / 60) + 'h ' + String(m % 60).padStart(2, '0') + 'm'; };

  function paint() {
    if (!token) return;
    if (Date.now() - last > 30000) load();
    // text written by the timer card and the team tables
    var walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = walk.nextNode())) {
      var table = n.parentElement.closest('table') || n.parentElement.closest('.sw-report');
      var src = table || !me ? report || me : me; // team tables follow the week being looked at
      if (src && /of (45|46|55)h/.test(n.nodeValue)) {
        var fixed = n.nodeValue.replace(/of (45|46|55)h/g, 'of ' + src.targetMinutes / 60 + 'h');
        if (fixed !== n.nodeValue) n.nodeValue = fixed;
      }
      if (/^\s*This month/.test(n.nodeValue)) {
        var box = n.parentElement;
        while (box.parentElement && /^\s*This month/.test(box.parentElement.textContent)) box = box.parentElement;
        box.style.display = 'none';
      }
    }
    var card = document.getElementById('sw-card');
    if (card && me) {
      var line = card.querySelector('.sr-extra');
      if (!line) { line = document.createElement('div'); line.className = 'sr-extra'; line.style.cssText = 'margin-top:10px;font-weight:700;color:#fde68a'; card.appendChild(line); }
      var text = 'Office time 9:30 am to 6:40 pm: ' + hm(me.weekSeconds) + ' of ' + me.targetMinutes / 60 + 'h  ·  Extra this week: ' + hm(me.extraSeconds) +
        (me.saturdayOff ? '  ·  This Saturday is off' : '  ·  This Saturday is working');
      if (line.textContent !== text) line.textContent = text;
    }
    if (!report) return;
    var extra = {};
    report.rows.forEach(function (r) { extra[r.name] = r.extraSeconds; });
    document.querySelectorAll('table').forEach(function (t) {
      var head = t.rows[0];
      if (!head || !/Left of (45|46|55)h/.test(head.textContent)) return;
      Array.prototype.forEach.call(t.rows, function (row, i) {
        var cell = row.querySelector('.sr-cell');
        if (!cell) { cell = document.createElement(i ? 'td' : 'th'); cell.className = 'sr-cell'; cell.style.cssText = 'padding:8px 12px;text-align:left;border-top:1px solid #e2e8f0'; row.appendChild(cell); }
        var value = i ? hm(extra[row.cells[0].textContent.trim()]) : 'Extra';
        if (cell.textContent !== value) cell.textContent = value;
      });
    });
  }
  setInterval(paint, 300);
})();

});

// ===== sarg-perfboard.js =====
load("sarg-perfboard.js",setInterval=>{
(()=>{
const jwt=/eyJ[\w-]+\.[\w-]+\.[\w-]+/;
const token=()=>{for(const s of [()=>Object.values(localStorage).join(" "),()=>Object.values(sessionStorage).join(" ")])try{const m=s().match(jwt);if(m)return m[0]}catch{}return ""};
const api=async(u,body)=>{const r=await fetch(u,{method:body?"POST":"GET",headers:{Authorization:"Bearer "+token(),"Content-Type":"application/json"},body:body&&JSON.stringify(body)});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||j.message||"Request failed ("+r.status+")");return j};
const el=(cls,text,css)=>{const n=document.createElement("div");if(cls)n.className=cls;if(text!==undefined)n.textContent=text;if(css)n.style.cssText=css;return n};
const tag=(t,text,cls)=>{const n=document.createElement(t);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const style=tag("style",`
#spf{position:fixed;top:0;right:0;bottom:0;z-index:45;overflow:auto;background:#f8fafc;color:#1e293b;font-size:14px}
#spf .wrap{max-width:1150px;margin:0 auto;padding:22px 18px 90px;display:flex;flex-direction:column;gap:18px}
#spf .title{background:linear-gradient(90deg,#3b82f6,#ec4899,#a855f7);color:#fff;border-radius:999px;padding:12px 26px;font-size:22px;font-weight:800}
#spf form{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;padding:18px;border-radius:18px;background:linear-gradient(135deg,#eef2ff,#fdf2f8);border:2px solid #c4b5fd}
#spf form h3,#spf form p{grid-column:1/-1;margin:0}
#spf select,#spf input{width:100%;box-sizing:border-box;padding:11px;border:1px solid #c4b5fd;border-radius:12px;background:#fff;color:#1e293b}
#spf form button{background:linear-gradient(90deg,#6366f1,#ec4899);color:#fff;font-weight:700;border:0;border-radius:12px;padding:11px;cursor:pointer}
#spf h3{color:#6d28d9;font-size:17px;font-weight:800}
#spf .stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px}
#spf .stat{border-radius:18px;padding:18px;color:#fff;text-align:center;box-shadow:0 6px 16px rgba(15,23,42,.15)}
#spf .stat b{display:block;font-size:30px}
#spf .podium{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;align-items:end}
#spf .win{border-radius:20px;color:#fff;text-align:center;padding:18px;box-shadow:0 8px 20px rgba(15,23,42,.18);text-transform:capitalize}
#spf .two{display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:16px}
#spf .box{background:#fff;border:1px solid #e9d5ff;border-radius:18px;padding:18px;box-shadow:0 4px 14px rgba(15,23,42,.08);overflow:auto}
#spf .box h3{margin:0 0 14px}
#spf .chart{display:flex;align-items:flex-end;gap:14px;height:230px}
#spf .col{flex:1;min-width:60px;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:6px;font-weight:700;text-transform:capitalize;text-align:center;font-size:12px}
#spf .row{display:grid;grid-template-columns:1fr auto;gap:6px 10px;padding:10px 0;border-bottom:1px solid #f1f5f9;text-transform:capitalize}
#spf .badge{border-radius:999px;padding:3px 12px;font-size:12px;font-weight:700;color:#fff}
#spf .track{grid-column:1/-1;height:9px;border-radius:9px;background:#f1f5f9;overflow:hidden}
#spf table{width:100%;border-collapse:collapse}
#spf th{background:#f3e8ff;color:#6d28d9;text-align:left;padding:10px}
#spf td{padding:10px;border-bottom:1px solid #f1f5f9}
`);
document.documentElement.append(style);
const colors=[["#f59e0b","#ef4444"],["#6366f1","#3b82f6"],["#ec4899","#a855f7"],["#10b981","#14b8a6"],["#0ea5e9","#22d3ee"],["#f43f5e","#fb923c"]];
const grad=i=>`linear-gradient(135deg,${colors[i%6][0]},${colors[i%6][1]})`;
const level=s=>s>=4.5?["Level 5 · Outstanding","#16a34a"]:s>=3.5?["Level 4 · Excellent","#2563eb"]:s>=2.5?["Level 3 · Good","#7c3aed"]:s>=1.5?["Level 2 · Average","#d97706"]:["Level 1 · Needs improvement","#dc2626"];
const stars=s=>"★".repeat(Math.round(s))+"☆".repeat(5-Math.round(s));
let clicked=false,data=null,people=null,at=0,owner="",drawn="",problem="",busy=false,notManager="";
const load=async()=>{
 if(busy)return;busy=true;at=Date.now();
 try{data=await api("/sarg-ledger/ratings");problem="";if(!people){const l=await api("/Sarg/api/user/list");people=Array.isArray(l)?l:l.data||[]}}
 catch(e){problem=e.message}
 busy=false;tick();
};
const draw=board=>{
 board.textContent="";
 const by=new Map();for(const r of data.rows||[]){const k=String(r.emp);if(!by.has(k))by.set(k,{name:r.name,total:0,count:0});const p=by.get(k);p.total+=Number(r.stars);p.count++}
 const rank=[...by.values()].map(p=>({name:p.name,score:p.total/p.count})).sort((a,b)=>b.score-a.score);
 const avg=rank.length?rank.reduce((t,r)=>t+r.score,0)/rank.length:0;
 const stats=el("stats");
 [["👥 Rated",rank.length],["⭐ Average",avg.toFixed(1)+" / 5"],["🥇 Top Score",(rank[0]?.score??0).toFixed(1)+" / 5"],["🌟 5-Star",rank.filter(r=>r.score>=4.95).length]].forEach(([label,value],i)=>{const box=el("stat",undefined,"background:"+grad(i+1));box.append(tag("b",String(value)),label);stats.append(box)});
 board.append(stats);
 if(!rank.length){board.append(el("box","No ratings yet. Give a rating using the form above."));return}
 const podium=el("podium");
 for(const i of [1,0,2]){const r=rank[i];if(!r)continue;const win=el("win",undefined,`background:${grad(i)};padding-top:${[34,20,14][i]}px;padding-bottom:${[34,22,16][i]}px`);win.append(el("",["🥇","🥈","🥉"][i],"font-size:44px"),el("",r.name,"font-size:19px;font-weight:800;overflow-wrap:anywhere"),el("",stars(r.score),"font-size:22px;letter-spacing:2px"),el("",level(r.score)[0],"font-weight:600;margin-top:4px"));podium.append(win)}
 board.append(podium);
 const two=el("two"),chart=el("box"),list=el("box"),bars=el("chart");
 rank.slice(0,8).forEach((r,i)=>{const col=el("col");col.append(el("",r.score.toFixed(1)+"★"),el("",undefined,`width:60%;height:${r.score/5*150}px;border-radius:10px 10px 0 0;background:${grad(i)}`),el("",r.name));bars.append(col)});
 chart.append(tag("h3","📊 Rating Chart"),bars);
 list.append(tag("h3","🎯 Levels"));
 rank.forEach((r,i)=>{const [name,color]=level(r.score),row=el("row"),track=el("track");track.append(el("",undefined,`height:100%;width:${r.score/5*100}%;background:${grad(i)}`));row.append(el("",`${i+1}. ${r.name}`,"font-weight:700"),el("badge",name,"background:"+color),track);list.append(row)});
 two.append(chart,list);board.append(two);
 const history=el("box"),table=tag("table"),head=tag("tr");
 for(const h of ["Month","Employee","Project","Stars","Comment"])head.append(tag("th",h));table.append(head);
 for(const r of [...data.rows].sort((a,b)=>String(b.month).localeCompare(a.month))){const tr=tag("tr");for(const v of [r.month,r.name,r.project||"—",stars(Number(r.stars)),r.note||"—"])tr.append(tag("td",String(v)));tr.children[3].style.color="#f59e0b";table.append(tr)}
 history.append(tag("h3","🗂️ Rating History"),table);board.append(history);
};
const buildForm=()=>{
 const form=tag("form"),field=(t,name)=>{const n=tag(t);n.name=name;return n};
 const emp=field("select","emp"),month=field("input","month"),score=field("select","stars"),project=field("input","project"),note=field("input","note"),note2=tag("p"),save=tag("button","💾 Save rating");
 for(const p of people)emp.add(new Option(`${p.firstname||""} ${p.lastname||""}`.trim()||p.username,p.id));
 month.type="month";month.required=true;month.value=new Date().toLocaleDateString("en-CA").slice(0,7);
 for(const n of [5,4,3,2,1])score.add(new Option("★".repeat(n),n));
 project.placeholder="Project";note.placeholder="Comment";note2.style.fontWeight="700";
 form.append(tag("h3","⭐ Give rating"),emp,month,score,project,note,save,note2);
 form.onsubmit=async e=>{e.preventDefault();save.disabled=true;
  try{data=await api("/sarg-ledger/ratings",{...Object.fromEntries(new FormData(form)),name:emp.selectedOptions[0].textContent});note2.textContent="Saved";note2.style.color="#15803d";project.value=note.value="";tick()}
  catch(x){note2.textContent=x.message;note2.style.color="#b91c1c"}
  save.disabled=false};
 return form;
};
const sidebar=()=>{
 let n=[...document.querySelectorAll("a,button")].find(n=>/(Dashboard|Notifications|Messages)$/.test(n.textContent.trim())&&n.getBoundingClientRect().left<320);
 while(n?.parentElement&&n.parentElement.getBoundingClientRect().width<=340&&n.parentElement!==document.body)n=n.parentElement;
 return n;
};
const menu=employee=>{
 const links=[...document.querySelectorAll("a,button")].filter(n=>!n.closest("#spf")&&n.getBoundingClientRect().left<320);
 const own=document.querySelector(".spf-menu");
 const msg=links.find(n=>n.textContent.trim()==="Messages");
 if(employee||!msg||links.some(n=>!n.closest(".spf-menu")&&n.textContent.trim()==="Performance Management")){own?.remove();return}
 if(own)return;
 const row=msg.closest("li")||msg,item=row.cloneNode(true);item.classList.add("spf-menu");item.removeAttribute("id");
 const link=item.matches("a,button")?item:item.querySelector("a,button");link.removeAttribute("href");link.removeAttribute("aria-current");link.style.cursor="pointer";
 const walk=document.createTreeWalker(item,NodeFilter.SHOW_TEXT);for(let t;t=walk.nextNode();)if(t.nodeValue.trim()==="Messages")t.nodeValue="Performance Management";
 item.querySelector("svg")?.replaceWith(Object.assign(document.createElement("span"),{textContent:"🏆"}));
 item.onclick=e=>{e.preventDefault();clicked=true;setTimeout(tick,0)};
 row.after(item);
};
const tick=()=>{
 let page=document.getElementById("spf");
 const t=token(),route=location.hash||location.pathname,side=sidebar();
 if(t!==owner){owner=t;data=people=null;at=0;drawn="";page?.remove();page=null}
 const employee=side&&[...side.querySelectorAll("p,span,div,small")].some(n=>!n.childElementCount&&n.textContent.trim()==="Employee");
 
 const on=t&&side&&!employee&&notManager!==t&&!/login/i.test(route)&&(clicked||/perform/i.test(route)||[...document.querySelectorAll("h1,h2,h3")].some(h=>!h.closest("#spf,#sr")&&/^(Give rating|Performance Management)$/i.test(h.textContent.trim())));
 if(!on){page?.remove();return}
 if(Date.now()-at>30000)load();
 if(data&&!data.manager){notManager=t;page?.remove();return}
 if(!page){
  page=el();page.id="spf";drawn="";
  const wrap=el("wrap");wrap.append(el("title","🏆 Performance Management"),el("slot"),el("board","⏳ Loading…"));page.append(wrap);document.body.append(page);
 }
 const left=Math.max(0,Math.round(side.getBoundingClientRect().right+6))+"px";if(page.style.left!==left)page.style.left=left;
 const slot=page.querySelector(".slot"),board=page.querySelector(".board");
 board.style.cssText="display:flex;flex-direction:column;gap:18px";
 if(!data){if(problem&&board.textContent!==problem)board.textContent=problem;return}
 if(people&&!slot.firstChild)slot.append(buildForm());
 const key=JSON.stringify(data.rows);
 if(drawn!==key){drawn=key;draw(board)}
};
addEventListener("hashchange",tick);
addEventListener("popstate",tick);
document.addEventListener("click",e=>{
 const a=e.target.closest?.("a,button");
 if(a&&!a.closest("#spf")&&a.getBoundingClientRect().left<320){
  if(a.closest(".spf-menu")||/^Performance( Management)?$/.test(a.textContent.trim()))clicked=true;
  else if(a.tagName==="A")clicked=false;
 }
 setTimeout(tick,0);
},true);
setInterval(tick,150);
})();

});

// ===== sarg-names.js =====
load("sarg-names.js",setInterval=>{
(()=>{
if(window.__sargNames)return;window.__sargNames=1;
const icon='<rect x="2" y="7" width="20" height="14" rx="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>';
const fix=()=>{
 for(const a of document.querySelectorAll("a,button")){
  if(a.closest("#spf")||a.getBoundingClientRect().left>=320)continue;
  const walk=document.createTreeWalker(a,NodeFilter.SHOW_TEXT);
  for(let t;t=walk.nextNode();)if(t.nodeValue.trim()==="Performance Management")t.nodeValue="Performance";
 }
 const exec=document.querySelector(".sarg-exec");if(!exec)return;
 const emoji=[...exec.querySelectorAll("span")].find(n=>n.textContent==="\u{1F4BC}");if(!emoji)return;
 const other=[...document.querySelectorAll("a svg")].find(s=>!s.closest(".sarg-exec")&&s.closest("a").textContent.trim()==="Messages");
 if(!other)return;
 const svg=other.cloneNode(false);svg.innerHTML=icon;emoji.replaceWith(svg);
};
setInterval(fix,200);
})();

});

// ===== sarg-extra.js =====
load("sarg-extra.js",setInterval=>{
(()=>{
const tok=()=>{for(const s of [localStorage,sessionStorage]){const m=Object.values(s).join(' ').match(/eyJ[\w-]+\.[\w-]+\.[\w-]+/);if(m)return m[0]}return ''};
const get=async u=>{const r=await fetch(u,{headers:{Authorization:'Bearer '+tok()}});if(!r.ok)throw r.status;return r.json()};
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const full=u=>(u.firstname||'')+' '+(u.lastname||'');
/* Approve zale pan mail fail zala tar error dakhvu naye */
const f=window.fetch;
window.fetch=async(i,o)=>{const u=String(i&&i.url||i),r=await f(i,o),m=u.match(/hr\/update-status\/(\d+)\?status=(\w+)/);
  if(!m||r.ok)return r;
  try{const l=(await get('/Sarg/api/user/hr/leave-requests')).find(x=>String(x.leaveId)===m[1]);
    if(l&&String(l.status).toUpperCase()===m[2].toUpperCase()){console.warn('Leave saved, email not sent');return new Response('OK',{status:200})}}catch{}
  return r};
let d={},at={};
const load=(k,fn)=>{if(Date.now()-(at[k]||0)<30000)return;at[k]=Date.now();fn().then(v=>d[k]=v).catch(()=>{})};
function tables(){
  for(const t of document.querySelectorAll('main table')){
    const h=[...t.querySelectorAll('th')].map(x=>x.textContent.trim()),tl=h.indexOf('TL'),nm=h.findIndex(x=>/^Employee( Name)?$/.test(x));
    if(!h.includes('Leave Type'))continue;
    for(const tr of t.rows){
      if(tl>=0&&tr.cells[tl])tr.cells[tl].style.display='none';
      const c=nm>=0&&tr.cells[nm];
      if(c&&c.tagName==='TD')for(const e of [c,...c.querySelectorAll('*')]){e.style.pointerEvents='none';e.style.textDecoration='none';e.style.color='#334155'}
    }
  }
}
function hrCards(){
  if(!/HrDashboard/i.test(location.hash))return;
  load('rep',()=>get('/Sarg/api/work/report?week=0'));
  load('users',()=>get('/Sarg/api/user/list').then(j=>j.data||j));
  load('proj',()=>get('/Sarg/api/user/project/stats'));
  const put=(label,v)=>{const l=[...document.querySelectorAll('main *')].find(e=>!e.children.length&&e.textContent.trim()===label);
    const n=l&&[...l.parentElement.querySelectorAll('*')].find(e=>!e.children.length&&/^(\d+|--)$/.test(e.textContent.trim()));
    if(n&&n.textContent!==String(v))n.firstChild.nodeValue=v};
  const day=x=>new Date(x).toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'}),today=day(Date.now());
  if(d.rep){const p=d.rep.rows.filter(r=>[...(r.logins||[]),...(r.sessions||[])].some(x=>day(x.login||x.checkIn||x.in||x.start)===today)).length;
    put('Present Workforce',p);if(d.users)put('Absent Workforce',Math.max(0,d.users.length-p))}
  if(d.proj)put('On Going Projects',Math.max(0,d.proj.totalProjects-d.proj.completedProjects));
}
function perf(){
  const main=document.querySelector('main');if(!main)return;
  let box=document.getElementById('sx-perf');
  const head=[...main.querySelectorAll('*')].find(e=>/Top 3 Employees$/.test(e.textContent.trim())&&!e.children.length&&!e.closest('#sx-perf'));
  if(!head)return;
  load('users',()=>get('/Sarg/api/user/list').then(j=>j.data||j));
  load('rate',()=>get('/sarg-rating'));
  if(!d.users||!d.rate)return;
  let host=head.parentElement;while(host!==main&&!/My rating/.test(host.textContent))host=host.parentElement;
  if(!box){box=document.createElement('div');box.id='sx-perf';host.append(box)}
  if(!host.matches('main,main>div,main>div>div'))for(const c of host.children)if(c!==box)c.style.display='none';
  const marks=d.rate.ratings[new Date().toLocaleDateString('en-CA').slice(0,7)]||{};
  const list=d.users.map(u=>({u,n:full(u),s:marks[u.id]||0})).sort((a,b)=>b.s-a.s);
  const side=document.querySelector('[data-sidebar="footer"]')?.textContent||'';
  const me=list.find(p=>p.u.username&&side.includes(p.u.username));
  const top=list.filter(p=>p.s).slice(0,3);
  const bar=(p,i)=>`<div style="display:flex;gap:10px;align-items:center;margin:8px 0"><b style="width:190px">${['🥇','🥈','🥉'][i]||'⭐'} ${esc(p.n)}</b><span style="flex:1;height:10px;background:#eee;border-radius:5px;overflow:hidden"><span style="display:block;height:100%;width:${p.s*20}%;background:linear-gradient(90deg,#ec4899,#8b5cf6)"></span></span>${p.s}/5</div>`;
  const html=`<div style="max-width:640px;margin:auto;text-align:center;color:#fff;padding:20px;border-radius:16px;background:linear-gradient(135deg,#7c3aed,#db2777,#f59e0b)"><div style="font-size:36px">🎉🏆🎉</div>👑 Star of the Month 👑${top.map((p,i)=>`<div style="font-size:22px;font-weight:700">${['🥇','🥈','🥉'][i]} ${esc(p.n)}</div>`).join('')||'<div>No ratings yet</div>'}</div>
  <div style="max-width:640px;margin:16px auto;padding:16px;background:#fff;border-radius:14px;box-shadow:0 2px 10px #0001"><h3 style="font-weight:700;color:#6d28d9">⭐ My rating</h3>${me?`<div style="font-size:28px;color:#f59e0b">${'★'.repeat(me.s)}<span style="color:#cbd5e1">${'★'.repeat(5-me.s)}</span></div>`:''}<h3 style="font-weight:700;color:#6d28d9;margin-top:12px">📊 Performance graph</h3>${[...top,...(me&&!top.includes(me)?[me]:[])].map(bar).join('')}</div>`;
  if(box._h!==html)box.innerHTML=box._h=html;
}
setInterval(()=>{for(const g of [tables,hrCards,perf])try{g()}catch(e){console.warn(e)}},600);
})();

});

// ===== sarg-tl.js =====
load("sarg-tl.js",setInterval=>{
(function () {
  setInterval(function () {
    var side = document.querySelector('[data-sidebar="sidebar"]');
    if (!side || !/TL Dashboard|TeamLeader|Employee Dashboard/.test(side.textContent)) return;
    document.querySelectorAll('main table td *').forEach(function (n) {
      if (!n.children.length && n.textContent.trim() === 'Milestones') (n.closest('button') || n).style.display = 'none';
    });
  }, 300);
})();

});

// ===== sarg-feed2.js =====
load("sarg-feed2.js",setInterval=>{
(()=>{
let events=null,canAdd=false,asked=0;
const token=()=>{for(const s of [localStorage,sessionStorage]){const m=Object.values(s).join(' ').match(/eyJ[\w-]+\.[\w-]+\.[\w-]+/);if(m)return 'Bearer '+m[0]}return ''};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const day=()=>new Date().toLocaleDateString('en-CA');
async function load(){
  asked=Date.now();
  try{canAdd=(await fetch('/Sarg/api/work/report?week=0',{headers:{Authorization:token()}})).ok}catch{}
  try{const j=await (await fetch('/Sarg/api/user/get-all-event')).json();events=Array.isArray(j)?j:j.data||[]}catch(e){console.warn('Feed:',e)}
}
function add(){
  const d=document.createElement('dialog');d.id='sf2';
  d.innerHTML='<form><h3>New announcement</h3><input name="eventName" placeholder="Title" required><input type="date" name="eventDate" required><input type="time" name="eventTime" required><input name="venue" placeholder="Venue" required><textarea name="eventDescription" placeholder="Details" required></textarea><button>Send to everyone</button> <button type="button">Close</button></form>';
  d.querySelector('[type=button]').onclick=()=>d.remove();
  d.querySelector('form').onsubmit=async e=>{e.preventDefault();
    const r=await fetch('/Sarg/api/user/add-event',{method:'POST',headers:{'Content-Type':'application/json',Authorization:token()},body:JSON.stringify(Object.fromEntries(new FormData(e.target)))});
    if(!r.ok)return alert('Could not save ('+r.status+')');d.remove();load()};
  document.body.append(d);d.showModal();
}
setInterval(()=>{
  const title=[...document.querySelectorAll('main *')].find(n=>!n.children.length&&n.textContent.trim()==='Daily Feed');
  if(!title)return;
  if(Date.now()-asked>30000)load();
  if(!events)return;
  const head=title.parentElement,panel=head.parentElement;
  let list=panel.querySelector(':scope>.sf2-list');
  if(!list){list=document.createElement('div');list.className='sf2-list';list.onclick=e=>{if(e.target.matches('.sf2-add'))add()};panel.append(list);panel.classList.add('sf2-panel')}
  for(const c of panel.children)if(c!==head&&c!==list)c.classList.add('sf2-hide');
  const t=day(),all=events.filter(e=>e.eventDate),up=all.filter(e=>e.eventDate>=t).sort((a,b)=>a.eventDate.localeCompare(b.eventDate)),old=all.filter(e=>e.eventDate<t).sort((a,b)=>b.eventDate.localeCompare(a.eventDate));
  const html=(canAdd?'<button type="button" class="sf2-add">+ Add update</button>':'')+[...up,...old].map(e=>`<div class="sf2-card"><b>🎉 ${esc(e.eventName)}</b><div>🗓️ ${esc(e.eventDate)} · 🕒 ${esc(String(e.eventTime||'').slice(0,5))}</div><div>📍 ${esc(e.venue)}</div><div>${esc(e.eventDescription)}</div></div>`).join('')||'No updates yet';
  if(list._h!==html)list.innerHTML=list._h=html;
},300);
const s=document.createElement('style');
s.textContent='.sf2-hide{display:none!important}.sf2-panel{overflow-y:auto!important}.sf2-list{display:flex;flex-direction:column;gap:12px;margin-top:14px;text-align:left}.sf2-card{background:#fff1f2;border:1px solid #fbcfe8;border-radius:14px;padding:14px;overflow-wrap:anywhere;flex:none}.sf2-card:first-of-type{background:#ffe4e6;border-color:#fb7185}.sf2-add{background:#7c3aed;color:#fff;border-radius:8px;padding:8px;font-weight:700}#sf2{margin:auto;border:0;border-radius:16px;padding:20px;width:min(360px,92vw)}#sf2 input,#sf2 textarea{display:block;width:100%;border:1px solid #cbd5e1;border-radius:8px;padding:8px;margin:8px 0}#sf2 button{background:#7c3aed;color:#fff;border-radius:8px;padding:8px 14px}';
document.head.append(s);
})();

});

// ===== sarg-noperf =====
load("sarg-noperf",setInterval=>{
setInterval(()=>{const f=document.querySelector("[data-sidebar=footer]");if(!f||!/(TeamLeader|Employee)\s*$/.test(f.textContent))return;document.querySelectorAll("[data-sidebar=menu-button]").forEach(b=>{if(/^Performance/.test(b.textContent.trim()))(b.closest("li")||b).style.display="none"})},300)
});
})();

// ===== no-loader: hide every spinner and "Loading..." text =====
(()=>{
const s=document.createElement("style");
s.textContent=".animate-spin,.no-loader{display:none!important}";
document.head.append(s);
const re=/^\W*Loading\b.{0,40}(\.\.\.|…)$/;
let q=false;
const run=()=>{q=false;
 const hit=new Set();
 for(const e of document.querySelectorAll("#root p,#root div,#root span,#root h3,#root td,#sx-perf *,#sr *")){
  if(e.children.length||!re.test(e.textContent.trim()))continue;
  hit.add(e.closest(".fixed.inset-0")||e);
 }
 for(const e of document.querySelectorAll(".no-loader"))if(!hit.has(e))e.classList.remove("no-loader");
 for(const e of hit)e.classList.add("no-loader");
};
new MutationObserver(()=>{if(!q){q=true;requestAnimationFrame(run)}}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
run();
})();
