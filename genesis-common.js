// Shared by Genesis Desktop, Mobile and Watch.
const SUN_TZ={ /* time zone -> [lat, lon] of its main city */
  'America/New_York':[40.71,-74.01],'America/Detroit':[42.33,-83.05],'America/Toronto':[43.65,-79.38],'America/Chicago':[41.88,-87.63],
  'America/Winnipeg':[49.9,-97.14],'America/Mexico_City':[19.43,-99.13],'America/Denver':[39.74,-104.99],'America/Boise':[43.62,-116.2],
  'America/Edmonton':[53.55,-113.49],'America/Phoenix':[33.45,-112.07],'America/Los_Angeles':[34.05,-118.24],'America/Vancouver':[49.28,-123.12],
  'America/Anchorage':[61.22,-149.9],'Pacific/Honolulu':[21.31,-157.86],'America/Halifax':[44.65,-63.57],'America/St_Johns':[47.56,-52.71],
  'America/Sao_Paulo':[-23.55,-46.63],'America/Argentina/Buenos_Aires':[-34.6,-58.38],'America/Santiago':[-33.45,-70.67],'America/Bogota':[4.71,-74.07],
  'America/Lima':[-12.05,-77.04],'America/Caracas':[10.48,-66.9],'Europe/London':[51.51,-0.13],'Europe/Dublin':[53.35,-6.26],
  'Europe/Lisbon':[38.72,-9.14],'Europe/Madrid':[40.42,-3.7],'Europe/Paris':[48.86,2.35],'Europe/Brussels':[50.85,4.35],
  'Europe/Amsterdam':[52.37,4.9],'Europe/Berlin':[52.52,13.4],'Europe/Zurich':[47.37,8.54],'Europe/Rome':[41.9,12.5],
  'Europe/Vienna':[48.21,16.37],'Europe/Prague':[50.08,14.44],'Europe/Warsaw':[52.23,21.01],'Europe/Stockholm':[59.33,18.07],
  'Europe/Oslo':[59.91,10.75],'Europe/Copenhagen':[55.68,12.57],'Europe/Helsinki':[60.17,24.94],'Europe/Athens':[37.98,23.73],
  'Europe/Istanbul':[41.01,28.98],'Europe/Kyiv':[50.45,30.52],'Europe/Kiev':[50.45,30.52],'Europe/Moscow':[55.76,37.62],
  'Africa/Cairo':[30.04,31.24],'Africa/Lagos':[6.52,3.38],'Africa/Nairobi':[-1.29,36.82],'Africa/Johannesburg':[-26.2,28.05],
  'Africa/Casablanca':[33.57,-7.59],'Asia/Dubai':[25.2,55.27],'Asia/Tehran':[35.69,51.39],'Asia/Karachi':[24.86,67.0],
  'Asia/Kolkata':[28.61,77.21],'Asia/Calcutta':[28.61,77.21],'Asia/Dhaka':[23.81,90.41],'Asia/Bangkok':[13.76,100.5],
  'Asia/Jakarta':[-6.21,106.85],'Asia/Singapore':[1.35,103.82],'Asia/Kuala_Lumpur':[3.14,101.69],'Asia/Manila':[14.6,120.98],
  'Asia/Shanghai':[31.23,121.47],'Asia/Hong_Kong':[22.32,114.17],'Asia/Taipei':[25.03,121.57],'Asia/Seoul':[37.57,126.98],
  'Asia/Tokyo':[35.68,139.69],'Asia/Jerusalem':[31.77,35.21],'Asia/Riyadh':[24.71,46.68],'Australia/Perth':[-31.95,115.86],
  'Australia/Adelaide':[-34.93,138.6],'Australia/Brisbane':[-27.47,153.03],'Australia/Sydney':[-33.87,151.21],
  'Australia/Melbourne':[-37.81,144.96],'Pacific/Auckland':[-36.85,174.76]
};
function sunTimeZone(){ try{ return Intl.DateTimeFormat().resolvedOptions().timeZone||''; }catch(e){ return ''; } }

async function bosSecret(email,password){
  const salt=new TextEncoder().encode('benos-account:'+String(email).trim().toLowerCase()), rounds=210000;
  let bytes;
  if(crypto.subtle){ const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(String(password)),'PBKDF2',false,['deriveBits']); bytes=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:rounds},k,256)); }
  else bytes=secPbkdf2JS(new TextEncoder().encode(String(password)),salt,rounds);     // (bytes, the same as crypto.subtle gets: a string here lost every letter)
  let s=''; for(const b of bytes) s+=String.fromCharCode(b); return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}

const BATT_IC={
  saver:'<svg viewBox="0 0 16 16" aria-hidden="true"><path class="f" d="M2.8 13.2C2.6 7.4 6.4 3.1 13.3 2.7c.4 6.8-3.9 10.7-10.5 10.5z"/><path class="cut" d="M3.4 12.6l6-6"/></svg>',
  charging:'<svg viewBox="0 0 16 16" aria-hidden="true"><path class="f" d="M9.4 1.2L3.2 9h4.1l-1 5.8L12.8 6.9H8.6z"/></svg>',
  protect:'<svg viewBox="0 0 16 16" aria-hidden="true"><path class="f" d="M8 1.3l5.4 2.1v4.1c0 3.4-2.3 6-5.4 7.3C4.9 13.5 2.6 10.9 2.6 7.5V3.4z"/></svg>',
  critical:'<b class="bt-ex">!</b>'
};

function battPill(st,L,cls){
  const ic=BATT_IC[st]||'', f=st==='critical'?0:st==='full'?100:L, inner='<i class="bt-ic">'+ic+'</i><b class="bt-n">'+L+'</b>';
  return '<span class="bt'+(cls?' '+cls:'')+' s-'+st+'" style="--f:'+f+'%"><span class="bt-fill"></span><span class="bt-in'+(ic?'':' noic')+'">'+inner+'</span><span class="bt-in on'+(ic?'':' noic')+'" aria-hidden="true">'+inner+'</span></span>'; }

/* ---- Counting visits with Google Analytics, and asking first where that's required ----
   The one place that loads Google Analytics, for BenOS, Minimal, About and Welcome.
   - Only on the web version (HOST). Downloaded copies, localhost, previews and other sites never contact Google.
   - In the EU, EEA, UK and Switzerland (ASK), or when the country can't be found, nothing loads until the person allows
     it. The country comes from Cloudflare's /cdn-cgi/trace on our own address; only its "loc=" line is read, and
     nothing from it is kept (XX, EU and the like name no country, so they count as unknown). Everywhere else it's on by default. The list matches benjaminoriginals.com's.
   - benos_consent {choice:'yes'|'no', at} is the answer (asked again after a year). benos_no_stats '1' is "off", from
     the Settings switch outside those places. Both stay on this device: they are never synced.
   - Demo Mode: nothing loads and nothing is asked, because a visitor can't choose for the device's owner. */
const BenOSVisits=(()=>{
  const GA='G-F7Z96JXJCB', HOST='mybenos.benjaminoriginals.com', PARENT='.benjaminoriginals.com', KEY='benos_consent', OFF='benos_no_stats', DEMO='benos_demo_on', YEAR=365*864e5;
  const ASK=new Set('GB AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE AX GF GP MQ RE YT MF IS LI NO CH'.split(' '));
  const live=location.hostname===HOST;
  let top=false; try{ top=window.top===window.self; }catch(e){}                     // (inside a frame, the page around it counts and asks)
  let country=null, known=false, locating=false, started=false, loaded=false, place=()=>document.body, page=true, mine=false, card=null, timer=0, said=false, voice=null;

  /* what's saved; if this browser can't save, the answer still holds until the page closes (and an older one is gone, never left standing) */
  const mem=new Map();
  const get=k=>{ if(mem.has(k)) return mem.get(k); try{ return localStorage.getItem(k); }catch(e){ return null; } };
  const put=(k,v)=>{ mem.delete(k); try{ localStorage.removeItem(k); if(v!==null) localStorage.setItem(k,v); if(localStorage.getItem(k)!==v) mem.set(k,v); }catch(e){ mem.set(k,v); } };
  const saved=()=>{ try{ const c=JSON.parse(get(KEY)); return c&&(c.choice==='yes'||c.choice==='no')&&Number.isFinite(c.at)?c:null; }catch(e){ return null; } };
  const answer=()=>{ const c=saved(), age=c?Date.now()-c.at:0; return c&&age<YEAR&&age>-864e5?c.choice:null; };    // null: never asked, or over a year ago
  const refused=()=>get(OFF)==='1';
  const inDemo=()=>mine||get(DEMO)==='1'||(page&&get('bmin:'+DEMO)==='1');                 // (Minimal keeps its own marker, which About and Welcome check too)
  const mustAsk=()=>!known||country===null||ASK.has(country);

  function on(){
    if(!live||refused()) return false;
    if(mustAsk()) return answer()==='yes';
    const c=saved(); return !(c&&c.choice==='no');                                 // (a "no" given in one of those places still counts elsewhere)
  }
  const need=()=>live&&top&&known&&!inDemo()&&!refused()&&mustAsk()&&answer()===null;

  async function locate(){
    if(locating) return; locating=true;
    const stop=new AbortController(), t=setTimeout(()=>stop.abort(),5000);
    try{ const r=await fetch('/cdn-cgi/trace',{cache:'no-store',credentials:'omit',signal:stop.signal}), m=r.ok&&/^loc=([A-Z]{2})\s*$/m.exec(await r.text()); if(m&&!/^(XX|ZZ|EU|AP)$/.test(m[1])) country=m[1]; }catch(e){}
    clearTimeout(t); known=true; apply();
  }
  function load(){
    if(loaded) return; loaded=true;
    window.dataLayer=window.dataLayer||[]; window.gtag=function(){ window.dataLayer.push(arguments); };
    const s=document.createElement('script'); s.async=true; s.src='https://www.googletagmanager.com/gtag/js?id='+GA; document.head.appendChild(s);
    window.gtag('js',new Date()); window.gtag('config',GA);
  }
  /* deletes Google Analytics' cookies, on this exact address and on benjaminoriginals.com, which shares _ga with BenOS */
  function wipe(){
    try{ document.cookie.split(';').map(c=>c.split('=')[0].trim()).filter(n=>/^_ga(_|$)/.test(n)).forEach(n=>['','; domain='+HOST,'; domain='+PARENT].forEach(d=>{ document.cookie=n+'=; max-age=0; path=/'+d; })); }catch(e){}
  }
  const unwanted=()=>live&&top&&known&&!inDemo()&&!on()&&(mustAsk()||answer()==='no');

  /* makes the page match what's allowed right now: called at the start and after every change */
  function apply(){
    if(!live||!started) return;
    const go=on()&&!inDemo();
    window['ga-disable-'+GA]=!go;
    if(!inDemo()&&!known) locate();
    if(go&&top) load();
    if(unwanted()){ wipe(); if(loaded) setTimeout(()=>{ if(unwanted()) wipe(); },1000); }       // (again, in case Google's script was in the middle of something)
    watch(); window.dispatchEvent(new Event('benos-visits'));
  }
  function set(v){
    if(!live) return;
    const ask=mustAsk(), c=saved();
    if(v){ put(OFF,null); if(ask) put(KEY,JSON.stringify({choice:'yes',at:Date.now()})); else if(c&&c.choice==='no') put(KEY,null); }
    else if(ask) put(KEY,JSON.stringify({choice:'no',at:Date.now()}));
    else { put(KEY,null); put(OFF,'1'); }
    apply();
  }

  /* ---- the question: a small card that never blocks BenOS. Ignoring it means no ---- */
  const CSS='#bos-consent{position:fixed;right:16px;bottom:16px;z-index:200;box-sizing:border-box;width:min(340px,calc(100vw - 24px));padding:16px;border-radius:18px;text-align:left;cursor:default;pointer-events:auto;'+
      'font:400 13px/1.45 var(--font-body,"Outfit",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);letter-spacing:normal;color:#1d1d1f;background:rgba(250,250,252,.94);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);'+
      'border:.5px solid rgba(0,0,0,.08);box-shadow:0 12px 36px rgba(0,0,0,.28);animation:bos-consent-in .35s cubic-bezier(.2,.8,.2,1);}'+
    '#bos-consent[hidden]{display:none;}'+
    '@keyframes bos-consent-in{from{opacity:0;transform:translateY(14px);}}'+
    '#bos-consent h2{margin:0 0 4px;font:650 15px/1.3 var(--font-subtitle,var(--font-body,inherit));letter-spacing:normal;text-transform:none;color:inherit;}'+
    '#bos-consent p{margin:0;font:inherit;color:#3c3c43;}'+
    '#bos-consent a{color:inherit;text-decoration:underline;text-underline-offset:2px;cursor:pointer;border-radius:4px;}'+
    '#bos-consent .bos-consent-row{display:flex;gap:10px;margin-top:14px;}'+
    '#bos-consent button{flex:1 1 0;min-width:0;min-height:36px;margin:0;padding:8px 12px;border:0;border-radius:10px;background:#dcdce0;color:#1d1d1f;font:600 13px/1.2 var(--font-body,inherit);cursor:pointer;}'+
    '#bos-consent button:hover{background:#d0d0d5;}'+
    '#bos-consent button:focus-visible,#bos-consent a:focus-visible{outline:3px solid #2f7bff;outline-offset:2px;}'+
    'body.dark-mode #bos-consent,#bos-consent.dark{color:#ececf1;background:rgba(42,43,49,.95);border-color:rgba(255,255,255,.14);}'+
    'body.dark-mode #bos-consent p,#bos-consent.dark p{color:#c9cad3;}'+
    'body.dark-mode #bos-consent button,#bos-consent.dark button{background:#44454e;color:#f2f2f6;}'+
    'body.dark-mode #bos-consent button:hover,#bos-consent.dark button:hover{background:#50515b;}'+
    'body.dark-mode #bos-consent :focus-visible,#bos-consent.dark :focus-visible{outline-color:#8ab4ff;}'+
    '#desktop>#bos-consent{bottom:calc(var(--dock-size,60px) + 34px);z-index:60;}'+               // over the desktop, under open windows…
    '#desktop>#bos-consent:focus-within{z-index:200;}'+                                            // …unless the keyboard is in it
    'body.phone #bos-consent{left:12px;right:12px;width:auto;max-width:440px;margin:0 auto;bottom:calc(var(--ph-nav,24px) + 104px);border-radius:26px;font-size:14px;touch-action:manipulation;}'+
    'body.phone #bos-consent button{min-height:44px;border-radius:999px;font-size:14px;}'+
    '@media (orientation:landscape) and (max-height:500px){body.phone #bos-consent{bottom:calc(var(--ph-nav,24px) + 8px);}}'+
    '@media (prefers-reduced-motion:reduce){#bos-consent{animation:none;}}'+
    '#bos-consent-say{position:fixed;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;pointer-events:none;}';
  const TEXT='We’d like to use Google Analytics to count visits to BenOS. It only sets cookies if you allow it. It never sees your chats or files.';
  /* read out by screen readers without moving the focus */
  function say(t){
    if(!voice){ voice=document.createElement('div'); voice.id='bos-consent-say'; voice.setAttribute('role','status'); voice.setAttribute('aria-live','polite'); document.body.appendChild(voice); }
    voice.textContent=''; setTimeout(()=>{ voice.textContent=t; },250);
  }
  function build(){
    const st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);
    card=document.createElement('section'); card.id='bos-consent'; card.setAttribute('aria-labelledby','bos-consent-t'); card.setAttribute('aria-describedby','bos-consent-d');
    card.innerHTML='<h2 id="bos-consent-t">Cookies</h2><p id="bos-consent-d">'+TEXT+' <a href="https://benjaminoriginals.com/privacy" target="_blank" rel="noopener">Privacy Policy</a></p>'+
      '<div class="bos-consent-row"><button type="button" data-v="no">No thanks</button><button type="button" data-v="yes">Allow</button></div>';
    if(place()===document.body) card.classList.add('dark');                          // About and Welcome are dark pages
    card.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{ if(!place()) return paint(); const yes=b.dataset.v==='yes'; set(yes); say((yes?'Allowed.':'Not allowed.')+' You can change this in BenOS, in Settings, Privacy & Security.'); }));
    /* clicks and keys in the card are the card's: the desktop and the Home Screen behind it don't react to them */
    ['pointerdown','mousedown','touchstart','click','dblclick','contextmenu'].forEach(t=>card.addEventListener(t,e=>e.stopPropagation()));
    card.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' ') e.stopPropagation(); });
  }
  function paint(){
    if(!need()){ clearInterval(timer); timer=0; if(card){ card.remove(); card=null; } return; }
    const host=document.body&&place(); if(!host){ if(card) card.hidden=true; return; }
    if(!card) build();
    if(card.parentNode!==host) host.appendChild(card);
    card.hidden=false;
    if(!said){ said=true; say('Cookies. '+TEXT+' Choose No thanks or Allow.'); }
  }
  /* until it's answered, keep checking whether this is a good moment (not during setup, a call, on the lock screen…) */
  function watch(){ paint(); if(need()&&!timer) timer=setInterval(paint,500); }

  /* another tab answered, or started or ended a Demo */
  addEventListener('storage',e=>{ if(e.key===null||e.key===KEY||e.key===OFF||e.key.endsWith(DEMO)){ if(e.key!==null) mem.delete(e.key); apply(); } });
  /* back to a page left open: the answer may have turned a year old meanwhile */
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden) apply(); });
  setInterval(()=>{ if(loaded&&!on()) apply(); },36e5);
  addEventListener('pagehide',()=>{ if(started&&loaded&&unwanted()) wipe(); });

  return { live, on, set, asks:()=>live&&mustAsk(),
    /* opt.demo: whether a Demo is running (BenOS itself knows; other pages go by its marker). opt.place(): where the card may show now, or null */
    start(opt){ opt=opt||{}; if(opt.place){ place=opt.place; page=false; } if(opt.demo!==undefined){ mine=!!opt.demo; put(DEMO,mine?'1':null); } started=true; apply(); },
    demo(v){ if(v===mine) return; mine=v; put(DEMO,v?'1':null); apply(); } };
})();
