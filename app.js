'use strict';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const opener = document.getElementById('open-envelope');
if (opener) {
  const closer = document.getElementById('close-envelope');
  const cards = document.getElementById('card-set');
  let isOpen = false;
  let focusTimer;
  function setEnvelope(open, updateUrl = true, focus = false) {
    clearTimeout(focusTimer);
    isOpen = open;
    document.body.classList.toggle('is-open', open);
    cards.inert = !open;
    opener.setAttribute('aria-expanded', String(open));
    opener.tabIndex = open ? -1 : 0;
    closer.hidden = !open;
    document.getElementById('desk-kicker').textContent = 'CLEMENS & MONTSERRAT';
    document.getElementById('desk-title').textContent = open ? 'Die Einladung.' : 'Ihr seid eingeladen.';
    document.getElementById('desk-description').textContent = open ? 'Wählt eine Karte.' : '18. März 2028 · Mexiko';
    document.getElementById('instruction').textContent = open ? '' : 'Zum Öffnen anklicken.';
    document.getElementById('instruction-note').textContent = '';
    if (updateUrl) history.replaceState(null, '', open ? '#karten' : location.pathname);
    if (focus) focusTimer = setTimeout(() => (open ? cards.querySelector('.invitation-card') : opener).focus({preventScroll:true}), reducedMotion ? 0 : 1250);
  }
  opener.addEventListener('click', () => { if (!isOpen) setEnvelope(true, true, true); });
  closer.addEventListener('click', () => setEnvelope(false, true, true));
  window.addEventListener('hashchange', () => setEnvelope(location.hash === '#karten', false));
  setEnvelope(location.hash === '#karten', false);
}
const hasCountdown = document.getElementById('days') || document.querySelector('[data-countdown]');
if (hasCountdown) {
  const target = new Date('2028-03-18T00:00:00-06:00').getTime();
  let interval;
  function tick() {
    const left = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const values = { days:Math.floor(left/86400), hours:Math.floor(left/3600)%24, minutes:Math.floor(left/60)%60, seconds:left%60 };
    for (const [id,value] of Object.entries(values)) {
      const formatted = String(value).padStart(2,'0');
      const el = document.getElementById(id); if(el) el.textContent=formatted;
      document.querySelectorAll('[data-countdown="'+id+'"]').forEach(node => {node.textContent=formatted;});
    }
    if (!left) { clearInterval(interval); const note=document.getElementById('countdown-note'); if(note) note.textContent = 'Heute ist unser Hochzeitstag.'; }
  }
  tick();
  if (Date.now() < target) interval=setInterval(tick,1000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick();});
}
function calendarContent() {
  const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Clemens und Montserrat//Hochzeit//DE','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:clemens-montserrat-20280318@wedding.local','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:20280318','DTEND;VALUE=DATE:20280319','SUMMARY:Hochzeit - Clemens & Montserrat','LOCATION:Mexiko - genaue Location folgt','DESCRIPTION:Die genaue Uhrzeit und Location folgen.','END:VEVENT','END:VCALENDAR',''].join('\r\n');
}
document.getElementById('calendar')?.addEventListener('click',()=>{
  const url=URL.createObjectURL(new Blob([calendarContent()],{type:'text/calendar;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='Clemens-und-Montserrat-18-03-2028.ics';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
  const toast=document.getElementById('toast');toast.textContent='Kalenderdatei erstellt. Zum Speichern im Kalender öffnen.';toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),4500);
});
