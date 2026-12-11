'use strict';
const $=id=>document.getElementById(id);
const DOW=['Ahad','Isnin','Selasa','Rabu','Khamis','Jumaat','Sabtu'];
const SHORT=['Jum','Sab','Ahd','Isn','Sel','Rab','Kha'];
const MONTHS=['Januari','Februari','Mac','April','Mei','Jun','Julai','Ogos','September','Oktober','November','Disember'];
const toDate=k=>new Date(k+'T12:00:00Z');
const key=d=>d.toISOString().slice(0,10);
const add=(d,n)=>{const x=new Date(d);x.setUTCDate(x.getUTCDate()+n);return x};
const makeDate=(y,m,d=1)=>new Date(Date.UTC(y,m,d,12));
const monthStart=d=>makeDate(d.getUTCFullYear(),d.getUTCMonth());
const monthEnd=d=>makeDate(d.getUTCFullYear(),d.getUTCMonth()+1,0);
const weekStart=d=>add(d,-((d.getUTCDay()+2)%7));
const fmt=d=>`${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
const fmtShort=d=>`${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
const monthLabel=d=>`${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
const staffStyle=s=>`--staff-bg:${s.bg};--staff-fg:${s.fg}`;
function phoneLink(s){const [prefix,number]=s.phone.split('-');return `<a class="phone-link" href="tel:+60${s.phone.replace(/[^0-9]/g,'').slice(1)}" aria-label="Hubungi ${s.name} di ${s.phone}">${prefix}-<wbr>${number}</a>`}
function person(staff,calendarMode=false,originalStaff=null){
 const s=STAFF[staff], space=s.name.indexOf(" ");
 const changed=originalStaff&&originalStaff!==staff&&STAFF[originalStaff];
 const note=changed?`${s.name} menggantikan ${STAFF[originalStaff].name}`:s.name;
 const marker=changed?'<span class="change-marker" aria-hidden="true" style="font-weight:900">↔</span> ':'';
 const display=calendarMode?`<span class="calendar-name"><span class="salutation">${marker}${s.name.slice(0,space)}</span> <span class="given-name">${s.name.slice(space+1)}</span></span>`:`<span>${marker}${s.name}</span>`;
 return `<span class="staff-contact"><span class="person" style="${staffStyle(s)}" title="${note}"${changed?` aria-label="Pertukaran SRK bertugas: ${note}"`:''}>${display}</span>${calendarMode?'':phoneLink(s)}</span>`;
}
const dailyIcons={person:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg>',phone:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.8 3.5a2 2 0 0 1-.6 2.1L8 10.6a16 16 0 0 0 5.4 5.4l1.3-1.3a2 2 0 0 1 2.1-.6l3.5.8a2 2 0 0 1 1.7 2Z"/></svg>',calendar:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',clock:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'};
function renderDirectory(){const cat=$('dirCategory').value;const results=$('directoryResults');results.hidden=!cat;$('dirCount').textContent='';if(!cat){results.innerHTML='';return;}const matches=CONTACTS.filter(c=>cat==='all'||c.category===cat);$('dirCount').textContent=`${matches.length} hasil`;const contactCard=c=>`<article class="contact-card"><span class="contact-avatar" style="${c.bg?staffStyle(c):''}">${c.category==='emergency'?dailyIcons.phone:dailyIcons.person}</span><div class="contact-info"><h4>${c.name}</h4>${c.role?`<p>${c.role}</p>`:''}${c.phones.map(p=>`<a class="contact-phone" href="tel:+60${p.replace(/\D/g,'').slice(1)}">${p}</a>`).join('')}</div></article>`;$('directoryResults').innerHTML=matches.length?DIRECTORY_GROUPS.map(([k,label])=>{const group=matches.filter(c=>c.category===k);return group.length?`<section class="dir-group"><h3>${label}</h3><div class="contact-grid">${group.map(contactCard).join('')}</div></section>`:''}).join(''):'<div class="empty-directory">Tiada padanan ditemui. Pilih kategori lain.</div>'}
if($('dirCategory')) $('dirCategory').addEventListener('change',renderDirectory);

function malaysiaToday(){const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const obj=Object.fromEntries(p.map(x=>[x.type,x.value]));return `${obj.year}-${obj.month}-${obj.day}`}
function initRoster(){
let today=malaysiaToday(), selected=today, view='daily', staffFilter='all';
// Penapis ini dibina di halaman jadual sahaja; HTML dan data.js kekal.
const filterWrap=document.createElement('div');
filterWrap.innerHTML='<label class="control-label" for="staffFilter">Nama SRK bertugas</label><select class="input" id="staffFilter"><option value="all">Semua SRK</option></select>';
$('printBtn').before(filterWrap);
const staffSelect=$('staffFilter');
const matchesStaff=r=>staffFilter==='all'||r?.staff===staffFilter;
const noMatch=()=>`<div class="empty"><strong>Tiada giliran bertugas</strong>${STAFF[staffFilter].name} tidak bertugas dalam tarikh atau tempoh yang dipilih. Pilih tarikh lain atau Semua SRK.</div>`;
const roster={}, PUBLIC_HOLIDAYS=new Set();
const errors=[], seen=new Set(), periods=[];
function validDate(k){return typeof k==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(k)&&Number.isFinite(+toDate(k))&&key(toDate(k))===k;}
for(const [id,q] of Object.entries(RELEASES)){
 const first=q.firstMonth+'-01';
 if(!validDate(first)||!validDate(q.start)||!validDate(q.end)||q.start>q.end){errors.push(`Tempoh tidak sah: ${id}`);continue;}
 const displayStart=toDate(first),displayEnd=makeDate(displayStart.getUTCFullYear(),displayStart.getUTCMonth()+3,0);
 const period={id,...q,displayStart,displayEnd};periods.push(period);
 const within=k=>validDate(k)&&k>=q.start&&k<=q.end;
 for(const h of q.holidays||[]){if(within(h))PUBLIC_HOLIDAYS.add(h);else errors.push(`Tarikh cuti tidak sah: ${h}`);}
 for(const [start,end,staff] of q.duties||[]){
   if(!within(start)||!within(end)||start>end||!Object.hasOwn(STAFF,staff)){errors.push(`Julat / kod staf tidak sah: ${start} – ${end} (${staff})`);continue;}
   for(let d=toDate(start);key(d)<=end;d=add(d,1)){const k=key(d);if(seen.has(k)){errors.push(`Pertindihan tarikh: ${k}`);delete roster[k];continue;} seen.add(k);roster[k]={staff,release:id,activity:(q.activities||[]).find(r=>k>=r[0]&&k<=r[1])?.[2]||q.defaultActivity||'Tiada catatan'};}
 }
 // Pertukaran bertugas: julat inklusif, staf asal dikekalkan untuk catatan.
 const changed=new Set();
 for(const [start,end,staff] of q.changes||[]){
   if(!within(start)||!within(end)||start>end||!Object.hasOwn(STAFF,staff)){errors.push(`Pertukaran tidak sah: ${start} – ${end} (${staff})`);continue;}
   const dates=[];
   for(let d=toDate(start);key(d)<=end;d=add(d,1))dates.push(key(d));
   if(dates.some(k=>roster[k]?.release!==id||changed.has(k))){errors.push(`Pertukaran bertindih / tiada giliran asal: ${start} – ${end}`);continue;}
   for(const k of dates){
     changed.add(k);
     const r=roster[k];
     if(r.staff!==staff){r.originalStaff=r.staff;r.staff=staff;}
   }
 }
}
for(const [id,s] of Object.entries(STAFF)){
 if(s.active===false&&!Object.values(roster).some(r=>r.staff===id))continue;
 const o=document.createElement('option');o.value=id;o.textContent=s.name;staffSelect.append(o);
}
periods.sort((a,b)=>a.start.localeCompare(b.start));
const findPeriod=k=>periods.find(p=>p.id===roster[k]?.release)||periods.find(p=>k>=p.start&&k<=p.end)||null;
let activePeriod=findPeriod(selected);
const periodLabel=p=>p.displayStart.getUTCFullYear()===p.displayEnd.getUTCFullYear()?`${MONTHS[p.displayStart.getUTCMonth()]} – ${monthLabel(p.displayEnd)}`:`${monthLabel(p.displayStart)} – ${monthLabel(p.displayEnd)}`;
let minKey,maxKey;
function bounds(){const a=[today,...periods.map(p=>p.start)].sort(),b=[today,...periods.map(p=>p.end)].sort();minKey=a[0];maxKey=b.at(-1);$('dateInput').min=minKey;$('dateInput').max=maxKey;}
bounds();
const clamp=k=>k<minKey?minKey:k>maxKey?maxKey:k;
function choosePeriod(p){activePeriod=p;if(p)selected=(today>=p.start&&today<=p.end)?today:(key(p.displayStart)>=p.start&&key(p.displayStart)<=p.end?key(p.displayStart):p.start);}
function syncPeriod(start,end){
 const select=$('periodSelect');const opts=[];
 if(!activePeriod){const o=document.createElement('option');o.value='';o.textContent='Tiada keluaran bagi tarikh ini';opts.push(o);}
 for(const p of periods){const o=document.createElement('option');o.value=p.id;o.textContent=periodLabel(p);opts.push(o);}
 select.replaceChildren(...opts);select.value=activePeriod?.id||'';
 $('coverage').textContent=activePeriod?`Liputan: ${fmtShort(toDate(activePeriod.start))} – ${fmt(toDate(activePeriod.end))}`:'Jadual belum tersedia bagi tarikh ini';
 const issue=[...new Set(Object.keys(roster).filter(k=>k>=key(start)&&k<=key(end)).map(k=>periods.find(p=>p.id===roster[k].release)?.issued).filter(validDate))].sort();
 $('printIssued').textContent='UiTM Cawangan Kedah'+(issue.length?' · Tarikh keluaran: '+issue.map(k=>fmt(toDate(k))).join(' / '):'');
 $('dataNotice').textContent=errors.length?'Terdapat ralat data jadual. Sila rujuk pengurusan kolej.':(!activePeriod?'Jadual belum diterbitkan bagi tarikh ini. Sila rujuk pengurusan kolej.':(view==='quarterly'&&activePeriod.start<key(activePeriod.displayStart)?`Keluaran ini turut meliputi ${fmtShort(toDate(activePeriod.start))} – ${fmt(add(activePeriod.displayStart,-1))}. Pilih paparan harian, mingguan atau bulanan untuk tarikh tambahan.`:''));
 if(errors.length)console.warn(errors);
}
function range(d){if(view==='daily')return [d,d];if(view==='weekly')return [weekStart(d),add(weekStart(d),6)];if(view==='monthly')return [monthStart(d),monthEnd(d)];return activePeriod?[activePeriod.displayStart,activePeriod.displayEnd]:[d,d];}
// Public holidays explicitly identified in the supplied roster. Add confirmed dates here for future rosters.

function dutyHours(d){
 const dow=d.getUTCDay(), holiday=PUBLIC_HOLIDAYS.has(key(d));
 if(holiday||dow===5||dow===6)return {pending:false,full:'Sepanjang hari',short:'Sepanjang hari'};
 const start=dow===4?'3.31':'5.01';
 return {pending:false,full:`${start} petang – 7.59 pagi keesokan harinya`,short:`${start} ptg – 7.59 pg (esok)`};
}
function activityBlock(d,r,compact=false){if(!r)return '—';const h=dutyHours(d);return `<div class="activity-block"><span class="activity-label">${r.activity}</span><span class="shift-time${h.pending?' pending':''}">${compact?h.short:h.full}</span></div>`}

function displayToday(){today=malaysiaToday();bounds();$('reset').disabled=false;}
function daily(d){const k=key(d),r=roster[k],s=r?STAFF[r.staff]:null;if(!matchesStaff(r))return noMatch();return `<div class="daily"><div class="daily-top"><div class="day">${DOW[d.getUTCDay()]}${k===today?'<span class="current-marker">Hari ini</span>':''}</div><span class="date-number">${String(d.getUTCDate()).padStart(2,'0')}</span><span class="date-month">${monthLabel(d)}</span></div><div class="daily-details"><div class="detail-section"><span class="detail-label">${dailyIcons.person} SRK bertugas</span>${s?`<div class="daily-staff-name" style="${staffStyle(s)}"><span class="staff-avatar">${dailyIcons.person}</span><span>${s.name}</span></div><a class="call-action" href="tel:+60${s.phone.replace(/[^0-9]/g,'').slice(1)}" aria-label="Hubungi ${s.name} di ${s.phone}">${dailyIcons.phone}${s.phone}</a><span class="call-hint">Tekan nombor untuk membuat panggilan</span>${r.originalStaff?`<div class="duty-change-note" style="margin-top:12px;padding:10px 12px;border-left:4px solid #fca311;background:#fff5df;border-radius:6px;color:#14213d;font-size:13px;line-height:1.5;max-width:100%"><strong>Pertukaran SRK bertugas</strong><br>${s.name} menggantikan ${STAFF[r.originalStaff].name}.</div>`:''}`:'<p>Tiada rekod</p>'}</div><div class="detail-section"><span class="detail-label">${dailyIcons.calendar} Aktiviti / catatan</span>${r?`<div class="daily-activity">${r.activity}</div><div class="daily-shift">${dailyIcons.clock}<div><span class="shift-label">Waktu bertugas</span>${dutyHours(d).full}</div></div>`:'<p>Jadual belum tersedia</p>'}</div></div></div>`}

function weekly(start){let rows='';for(let i=0;i<7;i++){const d=add(start,i),k=key(d),r=roster[k];if(!matchesStaff(r))continue;rows+=`<tr class="${k===today?'is-today':''}"><td><strong>${fmtShort(d)}</strong>${k===today?'<span class="current-marker">Hari ini</span>':''}</td><td>${DOW[d.getUTCDay()]}</td><td>${activityBlock(d,r)}</td><td>${r?person(r.staff,false,r.originalStaff):'<span class="muted">Tiada rekod</span>'}</td></tr>`}if(!rows&&staffFilter!=='all')return noMatch();return `<table class="week-table"><thead><tr><th scope="col">Tarikh</th><th scope="col">Hari</th><th scope="col">Aktiviti / catatan</th><th scope="col">SRK bertugas</th></tr></thead><tbody>${rows}</tbody></table>`}
function calendar(d,release=null){const start=monthStart(d),end=monthEnd(d),offset=(start.getUTCDay()+2)%7;let html=SHORT.map(s=>`<div class="weekday">${s}</div>`).join('');for(let i=0;i<offset;i++)html+='<div class="calendar-cell blank" aria-hidden="true"></div>';for(let i=1;i<=end.getUTCDate();i++){const day=makeDate(d.getUTCFullYear(),d.getUTCMonth(),i),k=key(day),r=(!release||roster[k]?.release===release)?roster[k]:null;const excluded=r&&!matchesStaff(r);if(excluded){html+=`<div class="calendar-cell" style="background:#f6f6f6" aria-label="${fmt(day)}: Bukan giliran SRK pilihan"><span class="daynum" style="opacity:.55">${i}</span></div>`;continue;}html+=`<div class="calendar-cell ${k===today?'is-today':''} ${r?'':'no-record'}" aria-label="${fmt(day)}: ${r?STAFF[r.staff].name+(r.originalStaff?' — Pertukaran SRK bertugas, menggantikan '+STAFF[r.originalStaff].name:''):'Tiada rekod'}"><span class="daynum">${i}</span>${r?person(r.staff,true,r.originalStaff):'<div class="no-data">—</div>'}</div>`}const fill=(7-(offset+end.getUTCDate())%7)%7;for(let i=0;i<fill;i++)html+='<div class="calendar-cell blank" aria-hidden="true"></div>';return `<div class="month-grid">${html}</div>`}
function render(){
 const d=toDate(selected),[start,end]=range(d);
 $('dateInput').value=selected;syncPeriod(start,end);$('dateInput').disabled=view==='quarterly';
 document.querySelectorAll('.tab').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
 const titles={daily:"Jadual harian",weekly:`${start.getUTCMonth()===end.getUTCMonth()?start.getUTCDate():fmtShort(start)} – ${fmt(end)}`,monthly:monthLabel(d),quarterly:activePeriod?periodLabel(activePeriod):"Jadual 3 Bulan"};
 $('viewTitle').textContent=titles[view];
 const visible=Object.entries(roster).filter(([k,r])=>k>=key(start)&&k<=key(end)&&(view!=='quarterly'||r.release===activePeriod?.id)&&matchesStaff(r));
 const total=Math.round((end-start)/86400000)+1;
 $('viewSubtitle').textContent=staffFilter!=='all'?`${STAFF[staffFilter].name} · ${visible.length} hari bertugas dalam paparan ini${view==='daily'?' · '+fmt(d):''}`:view==='daily'?'':`${visible.length} daripada ${total} hari mempunyai rekod jadual${view==='weekly'?' · Jumaat – Khamis':''}`;
 if(view==='daily')$('viewContent').innerHTML=daily(d);
 else if(view==='weekly')$('viewContent').innerHTML=weekly(start);
 else if(view==='monthly')$('viewContent').innerHTML=calendar(d);
 else if(!activePeriod)$('viewContent').innerHTML='<p>Jadual belum tersedia.</p>';
 else $('viewContent').innerHTML=`<div class="quarter-grid">${[0,1,2].map(i=>{const m=makeDate(start.getUTCFullYear(),start.getUTCMonth()+i);return `<section class="quarter-month"><h3>${monthLabel(m)}</h3>${calendar(m,activePeriod.id)}</section>`}).join('')}</div>`;
 $('prev').disabled=view==='quarterly'?(!activePeriod||periods.indexOf(activePeriod)===0):key(start)<=minKey;
 $('next').disabled=view==='quarterly'?(!activePeriod||periods.indexOf(activePeriod)===periods.length-1):key(end)>=maxKey;
 $('legend').hidden=view==='daily';
 const calendarMode=view==='monthly'||view==='quarterly';
 $('legend').innerHTML='<span class="legend-title">Petunjuk:</span>'+Object.entries(STAFF).filter(([id])=>visible.some(([,r])=>r.staff===id)).map(([,s])=>`<span class="legend-item"><span class="swatch" style="${staffStyle(s)}"></span>${s.name}</span>`).join('')+(calendarMode?'<span class="legend-item">— Tiada rekod</span>':'')+(calendarMode&&staffFilter!=='all'?'<span class="legend-item">Petak tanpa nama: bukan giliran SRK pilihan</span>':'')+(view!=='daily'&&visible.some(([,r])=>r.originalStaff)?'<span class="legend-item"><strong>↔</strong> Pertukaran SRK bertugas daripada jadual asal</span>':'');
}
function navigate(n){if(view==='quarterly'){const p=periods[periods.indexOf(activePeriod)+n];if(p){choosePeriod(p);render();}return;}const d=toDate(selected),[start]=range(d);let target;if(view==='daily')target=add(d,n);else if(view==='weekly')target=add(start,n*7);else target=makeDate(start.getUTCFullYear(),start.getUTCMonth()+n);selected=clamp(key(target));activePeriod=findPeriod(selected);render();}

document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{view=b.dataset.view;if(view==='quarterly'&&!activePeriod&&periods.length)choosePeriod(periods.at(-1));render()}));
staffSelect.addEventListener('change',e=>{staffFilter=e.target.value;render()});
$('dateInput').addEventListener('change',e=>{if(e.target.value){selected=clamp(e.target.value);activePeriod=findPeriod(selected);render()}});
$('periodSelect').addEventListener('change',e=>{const p=periods.find(p=>p.id===e.target.value);if(p){choosePeriod(p);view='quarterly';render();}});
$('prev').addEventListener('click',()=>navigate(-1));$('next').addEventListener('click',()=>navigate(1));
$('reset').addEventListener('click',()=>{displayToday();selected=today;activePeriod=findPeriod(today);bounds();view='daily';render()});
$('printBtn').addEventListener('click',()=>window.print());
document.addEventListener('visibilitychange',()=>{if(!document.hidden){displayToday();render()}});
setInterval(()=>{if(malaysiaToday()!==today){displayToday();render()}},60000);
displayToday();render();
}
if($('rosterPage')) initRoster();
if($('homePage')) renderDirectory();
