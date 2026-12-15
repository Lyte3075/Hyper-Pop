/* Hyper-Pop shared loader */
(function(){
  var script = document.currentScript;
  var base = new URL('.', script && script.src ? script.src : location.href);
  var path = location.pathname;

  // Standalone experiences. Do not initialize Hyper-Pop globals on these pages.
  if (/\/(?:volitility\/volitility|chess\/index|skyliner|skyline-runner|rooftop-runner|karas-ide|neon-drift)\.html\/?$/i.test(path)) return;

  // Shared score submission for games that do not define their own helper.
  if (typeof window.hpSubmit !== 'function') {
    window.hpSubmit = async function(game, score) {
      var token = '';
      try { token = localStorage.getItem('hyperpop_token') || ''; } catch (_) {}
      var value = Number(score);
      if (!token || Number.isNaN(value) || value < 0) return false;
      // JSON has no numeric Infinity literal, so send PostgreSQL's accepted float8 spelling as a string.
      var apiScore = value === Infinity ? 'Infinity' : value;
      try {
        var response = await fetch('https://iapnejlttsqqefkpmelp.supabase.co/rest/v1/rpc/hyperpop_submit_score', {
          method: 'POST',
          headers: {
            apikey: 'sb_publishable_TB7oC4nDlUJq-Gcb2yoTjQ_Dvbh6NlM',
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({ p_token: token, p_game: game, p_score: apiScore })
        });
        var data = await response.json().catch(function(){ return {}; });
        return !!(response.ok && data.ok);
      } catch (error) {
        console.warn('[Hyper-Pop] Score submission failed:', error);
        return false;
      }
    };
  }
  var HP_BUILD_VERSION='standalone-guards-2026-12-14-b';
  var soundtrackDisabled = document.body && document.body.dataset.noSoundtrack === 'true';
  if (!soundtrackDisabled && !document.getElementById('hp-sound-orb')) {
    var fallbackStyle = document.createElement('style');
    fallbackStyle.textContent = '#hp-sound-orb{position:fixed!important;z-index:2147483647!important;right:14px;bottom:14px;width:42px;height:42px;border:1px solid #ffffff22;border-radius:12px;background:#0b0b12ef;color:#7df9ff;box-shadow:0 8px 30px #0008;display:grid;place-items:center;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-user-drag:none;backdrop-filter:blur(12px)} #hp-sound-orb svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}';
    (document.head || document.documentElement).appendChild(fallbackStyle);
    var fallbackOrb = document.createElement('button');
    fallbackOrb.id = 'hp-sound-orb'; fallbackOrb.type = 'button';
    fallbackOrb.setAttribute('aria-label', 'Open Hyper-Pop music player');
    fallbackOrb.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
    fallbackOrb.addEventListener('click', function(){if (!document.getElementById('hp-sound-panel')) console.warn('[Hyper-Pop] Music player script has not initialized yet.');});
    (document.body || document.documentElement).appendChild(fallbackOrb);
  }
  // The navigation lives in a standalone same-origin iframe. The iframe owns
  // its gestures and UI, so page swaps cannot detach its event listeners.
  (function(){
    document.getElementById('hp-home-sidebar')?.remove();
    document.getElementById('hp-home-sidebar-scrim')?.remove();
    document.getElementById('hp-global-sidebar-style')?.remove();
    var oldToggle=document.getElementById('hp-side-toggle');
    var frame=document.getElementById('hp-sidebar-frame');
    if(!frame){
      frame=document.createElement('iframe');
      frame.id='hp-sidebar-frame';
      frame.title='Hyper-Pop navigation';
      frame.src=new URL('sidebar.html?v=transparent-sections-1',base).href;
      frame.setAttribute('allowtransparency','true');
      frame.style.cssText='position:fixed;z-index:2147483000;top:0;left:0;width:100vw;height:100%;height:100dvh;border:0;background:transparent;color-scheme:dark;overflow:hidden;pointer-events:none;visibility:hidden;';
      (document.body||document.documentElement).appendChild(frame);
    }
    function commandFrame(action){frame.contentWindow?.postMessage('hp-sidebar-command-'+action,location.origin);}
    // Capture the gesture in the parent document. Touch events that begin on
    // an iframe do not reliably bubble into its parent document on iOS.
    var edgeHit=document.getElementById('hp-sidebar-edge-hit');
    if(!edgeHit){
      edgeHit=document.createElement('div');edgeHit.id='hp-sidebar-edge-hit';
      edgeHit.setAttribute('aria-label','Open navigation');
      edgeHit.style.cssText='position:fixed;z-index:2147483001;top:0;left:0;width:44px;height:100%;height:100dvh;background:transparent;pointer-events:auto;touch-action:pan-y;cursor:ew-resize;clip-path:polygon(0 0,100% 0,100% 100%,56px 100%,56px calc(100% - 56px),0 calc(100% - 56px));';
      (document.body||document.documentElement).appendChild(edgeHit);
      edgeHit.addEventListener('dblclick',function(){commandFrame('open')});
      var edgeTap=0;edgeHit.addEventListener('touchend',function(){var now=Date.now();if(now-edgeTap<380){commandFrame('open');edgeTap=0}else edgeTap=now},{passive:true});
    }
    // Brief cyan feedback makes the otherwise invisible edge handle discoverable.
    (function(){
      if(document.getElementById('hp-sidebar-edge-hint'))return;
      var style=document.createElement('style');
      style.textContent='@keyframes hpEdgeCyanFlash{0%{opacity:0;box-shadow:0 0 0 rgba(80,245,255,0)}25%{opacity:1;box-shadow:0 0 22px 5px rgba(65,235,255,.72),inset -3px 0 14px rgba(65,235,255,.65)}100%{opacity:0;box-shadow:0 0 0 rgba(80,245,255,0)}}#hp-sidebar-edge-glow{position:fixed;z-index:2147483002;left:0;top:0;width:44px;height:100%;height:100dvh;border-right:2px solid rgba(95,245,255,.95);border-radius:0 12px 12px 0;pointer-events:none;opacity:0}#hp-sidebar-edge-glow.flash{animation:hpEdgeCyanFlash .85s ease-out both}#hp-sidebar-edge-hint{position:fixed;z-index:2147483003;left:54px;top:50%;transform:translate(-8px,-50%);padding:10px 13px;border:1px solid rgba(95,235,255,.55);border-radius:11px;background:rgba(8,19,31,.94);box-shadow:0 0 18px rgba(50,220,255,.22);color:#c9fbff;font:600 12px/1.35 system-ui,-apple-system,sans-serif;letter-spacing:.01em;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .18s ease,transform .18s ease,visibility .18s;white-space:nowrap}#hp-sidebar-edge-hint.show{opacity:1;visibility:visible;transform:translate(0,-50%)}@media(prefers-reduced-motion:reduce){#hp-sidebar-edge-glow.flash{animation:none;opacity:.8}#hp-sidebar-edge-hint{transition:none}}';
      document.head.appendChild(style);
      var glow=document.createElement('div');glow.id='hp-sidebar-edge-glow';glow.setAttribute('aria-hidden','true');
      var hint=document.createElement('div');hint.id='hp-sidebar-edge-hint';hint.setAttribute('role','status');hint.setAttribute('aria-live','polite');hint.textContent='Double tap or swipe to access the sidebar.';
      (document.body||document.documentElement).append(glow,hint);
      var hideTimer;
      function pulse(){
        glow.classList.remove('flash');void glow.offsetWidth;glow.classList.add('flash');
        hint.classList.add('show');clearTimeout(hideTimer);
        hideTimer=setTimeout(function(){hint.classList.remove('show')},1250);
      }
      edgeHit.addEventListener('touchstart',pulse,{passive:true});
      edgeHit.addEventListener('touchend',pulse,{passive:true});
      edgeHit.addEventListener('pointerdown',pulse,{passive:true});
      edgeHit.addEventListener('dblclick',pulse);
    })();
    var edgeStart=null,edgeY=0;
    document.addEventListener('touchstart',function(e){
      if(!e.touches||!e.touches.length)return;
      var t=e.touches[0];
      edgeStart=t.clientX<=44&&!e.target.closest('#hp-terminal-launcher,#hp-terminal')?t.clientX:null;edgeY=t.clientY;
    },{passive:true,capture:true});
    document.addEventListener('touchend',function(e){
      if(edgeStart===null||!e.changedTouches||!e.changedTouches.length)return;
      var t=e.changedTouches[0],dx=t.clientX-edgeStart,dy=t.clientY-edgeY;
      if(dx>55&&Math.abs(dx)>Math.abs(dy)*1.25)commandFrame('open');
      edgeStart=null;
    },{passive:true,capture:true});
    document.addEventListener('touchcancel',function(){edgeStart=null},{passive:true,capture:true});
    window.addEventListener('message',function(e){
      if(e.origin!==location.origin||e.source!==frame.contentWindow)return;
      if(e.data==='hp-sidebar-open'){var edgeHint=document.getElementById('hp-sidebar-edge-hint');if(edgeHint){edgeHint.classList.remove('show');}frame.style.visibility='visible';frame.style.pointerEvents='auto';edgeHit.style.display='none'}
      if(e.data==='hp-sidebar-close'){frame.style.pointerEvents='none';frame.style.visibility='hidden';edgeHit.style.display='block'}
    });
    if(oldToggle&&!oldToggle.dataset.hpSidebarBound){
      oldToggle.dataset.hpSidebarBound='1';
      oldToggle.addEventListener('click',function(e){e.preventDefault();commandFrame('toggle');});
    }
  })();
  // Lightweight build check. A prompt appears only when the deployed app.js
  // advertises a newer build than the one this page is currently running.
  (function(){
    var key='hp_seen_build_version',version=HP_BUILD_VERSION;
    function showUpdate(){
      if(document.getElementById('hp-update-overlay'))return;
      var style=document.createElement('style');
      style.textContent='#hp-update-overlay{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:22px;background:#05050bd9;backdrop-filter:blur(12px);font-family:Inter,system-ui,sans-serif}#hp-update-card{width:min(390px,100%);padding:24px;border:1px solid #7df9ff55;border-radius:18px;background:linear-gradient(145deg,#171728f7,#0b0b14f7);box-shadow:0 18px 70px #000b;color:#f7f4ff;text-align:center}#hp-update-card h2{margin:0 0 9px;font-size:21px}#hp-update-card p{margin:0 0 20px;color:#aaa7c1;font-size:13px;line-height:1.5}#hp-update-actions{display:flex;gap:10px}#hp-update-actions button{flex:1;min-height:43px;border-radius:11px;border:1px solid #ffffff26;font:600 13px inherit;cursor:pointer}#hp-update-yes{background:#7df9ff;color:#071014;border-color:#7df9ff!important}#hp-update-no{background:#ffffff0a;color:#eee}';
      document.head.appendChild(style);
      var overlay=document.createElement('div');overlay.id='hp-update-overlay';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby','hp-update-title');
      overlay.innerHTML='<div id="hp-update-card"><h2 id="hp-update-title">✨ Hyper-Pop has an update!</h2><p>A newer version is ready. Update now to get the latest fixes and features?</p><div id="hp-update-actions"><button id="hp-update-no" type="button">Not now</button><button id="hp-update-yes" type="button">Yes, update</button></div></div>';
      document.body.appendChild(overlay);
      overlay.querySelector('#hp-update-no').addEventListener('click',function(){try{localStorage.setItem(key,version)}catch(_){}overlay.remove();style.remove()});
      overlay.querySelector('#hp-update-yes').addEventListener('click',function(){try{localStorage.setItem(key,version)}catch(_){}overlay.remove();style.remove();location.reload()});
    }
    try{
      var seen=localStorage.getItem(key);
      if(!seen){localStorage.setItem(key,version);seen=version}
      fetch(new URL('app.js?hp-version-check='+Date.now(),base),{cache:'no-store',credentials:'same-origin'})
        .then(function(r){if(!r.ok)throw new Error('Version check failed');return r.text()})
        .then(function(src){var match=src.match(/var HP_BUILD_VERSION=['"]([^'"]+)['"]/);if(match&&match[1]!==version&&match[1]!==seen)showUpdate()})
        .catch(function(){});
    }catch(_){}
  })();
  // Anonymous live traffic telemetry. Only random browser/session IDs and page paths are stored.
  (function(){
    var API='https://iapnejlttsqqefkpmelp.supabase.co/functions/v1/hyperpop-stats';
    var ANON='sb_publishable_TB7oC4nDlUJq-Gcb2yoTjQ_Dvbh6NlM';
    function id(){return (window.crypto&&crypto.randomUUID)?crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(36).slice(2)}
    function get(key,store){try{var v=store.getItem(key);if(!v){v=id();store.setItem(key,v)}return v}catch(_){return id()}}
    var visitor=get('hp_stats_visitor',localStorage),session=get('hp_stats_session',sessionStorage),lastPath='';
    function send(action){
      var path=location.pathname+location.search;
      if(action==='heartbeat'&&path===lastPath){}else lastPath=path;
      var payload={action:action,visitor_id:visitor,session_id:session,page_path:path,token:(function(){try{return localStorage.getItem('hyperpop_token')||''}catch(_){return ''}})()};
      fetch(API,{method:'POST',headers:{apikey:ANON,'Content-Type':'application/json'},body:JSON.stringify(payload),keepalive:true}).catch(function(){});
    }
    function page(){send('visit')}
    // A page view already refreshes the session row, so avoid a duplicate request.
    // Keep signed-in/session presence warm with a lightweight 5-minute heartbeat.
    send('visit');setInterval(function(){if(document.visibilityState==='visible')send('heartbeat')},600000);
    window.addEventListener('hyperpop:navigate',page);
    function addFooterLink(){
      document.querySelectorAll('footer').forEach(function(footer){
        var text=(footer.textContent||'').replace(/\\s+/g,' ').trim();
        if(!text.includes('Each experience lives on its own page.'))return;
        footer.style.cursor='pointer';
        footer.setAttribute('title','Open Hyper-Pop live status and statistics');
        footer.setAttribute('role','link');
        footer.setAttribute('tabindex','0');
        footer.classList.add('hp-stats-footer-link');
        if(footer.dataset.hpStatsClickable)return;
        footer.dataset.hpStatsClickable='1';
        function openStats(){location.href='/stats'}
        footer.addEventListener('click',function(event){if(event.target.closest('a,button'))return;openStats()});
        footer.addEventListener('keydown',function(event){if((event.key==='Enter'||event.key===' ')&&event.target===footer){event.preventDefault();openStats()}});
      });
    }
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addFooterLink,{once:true});else addFooterLink();
    window.addEventListener('hyperpop:navigate',addFooterLink);
  })();
  var files = ['terminal.js?v=cmdfix-11','chat-widget.js?v=group-chat-1','party-voice.js?v=shared-1','group-voice.js?v=group-2','voice-call.js?v=group-call-1'];
  if (!/\/accounts\.html$/.test(location.pathname)) files.unshift('account.js?v=profile-2');
  files.push('sentinel-client.js?v=sentinel-2');
  if (!soundtrackDisabled) files.push('soundtrack.js?v=page-mode-6');
  files.forEach(function(file){var node=document.createElement('script');node.src=new URL(file,base).href;node.async=false;node.onerror=function(){console.error('[Hyper-Pop] Failed to load '+node.src)};(document.head||document.documentElement).appendChild(node)});
  if (!window.__HP_SOFT_NAV__) {
    window.__HP_SOFT_NAV__=true;let currentUrl=location.href;
    document.head.querySelectorAll('style,link[rel="stylesheet"]').forEach(n=>n.setAttribute('data-hp-page-style',''));
    async function navigateHyperPop(url,addHistory=true){
      const target=new URL(url,location.href);
      // Leave standalone experiences through a full navigation so the Hyper-Pop runtime is unloaded.
      if (/\/(?:volitility\/volitility|chess\/index|skyline-runner|skyliner|rooftop-runner|karas-ide|neon-drift)\.html\/?$/i.test(target.pathname)) { location.href=target.href; return; }
      if(target.origin!==location.origin||!target.pathname.startsWith(new URL('.',location.href).pathname)){location.href=target.href;return}
      if(target.href===currentUrl)return;
      const current=new URL(currentUrl);
      if(target.pathname===current.pathname&&target.search===current.search){currentUrl=target.href;if(target.hash)document.getElementById(decodeURIComponent(target.hash.slice(1)))?.scrollIntoView();return}
      try{
        const response=await fetch(target.href,{credentials:'same-origin'});if(!response.ok)throw new Error('Page request failed: '+response.status);
        const markup=await response.text(),parsed=new DOMParser().parseFromString(markup,'text/html');if(!parsed.body||!parsed.title)throw new Error('Invalid page response');
        const persistentNodes=['hp-sound-orb','hp-sound-panel','hp-terminal-launcher','hp-terminal','hp-terminal-style','hp-chat-launch','hp-chat-window','hp-chat-widget-style','hp-voice-panel','hp-party-voice-dock','hp-sidebar-frame'].map(id=>document.getElementById(id)).filter(Boolean);
        const bodyAttrs=[...parsed.body.attributes].map(a=>[a.name,a.value]);[...document.body.attributes].forEach(a=>document.body.removeAttribute(a.name));bodyAttrs.forEach(([name,value])=>document.body.setAttribute(name,value));
        document.body.replaceChildren();[...parsed.body.childNodes].forEach(node=>{if(!(node.nodeType===1&&node.tagName==='SCRIPT'))document.body.append(node.cloneNode(true))});persistentNodes.forEach(node=>document.body.append(node));
        document.title=parsed.title;
        ['meta[name="theme-color"]','meta[name="description"]','link[rel="icon"]','link[rel="apple-touch-icon"]','link[rel="manifest"]'].forEach(sel=>{document.head.querySelectorAll(sel).forEach(n=>n.remove());parsed.head.querySelectorAll(sel).forEach(n=>document.head.append(n.cloneNode(true)))});
        document.head.querySelectorAll('style[data-hp-page-style],link[data-hp-page-style]').forEach(n=>n.remove());
        parsed.head.querySelectorAll('style,link[rel="stylesheet"]').forEach(n=>{const copy=n.cloneNode(true);copy.setAttribute('data-hp-page-style','');document.head.append(copy)});
        if(addHistory)history.pushState({hyperPop:true},'',target.pathname+target.search+target.hash);currentUrl=target.href;
        for(const oldScript of parsed.head.querySelectorAll('script[src]')){const src=oldScript.getAttribute('src')||'';if(/(^|\/)app\.js(?:\?|$)|soundtrack\.js|account\.js|terminal\.js/.test(src))continue;await new Promise((resolve,reject)=>{const node=document.createElement('script');node.src=new URL(src,target.href).href;node.onload=resolve;node.onerror=reject;document.body.append(node)})}
        for(const oldScript of parsed.body.querySelectorAll('script')){const src=oldScript.getAttribute('src')||'';if(src&&/(^|\/)app\.js(?:\?|$)|soundtrack\.js|account\.js|terminal\.js/.test(src))continue;if(src)await new Promise((resolve,reject)=>{const node=document.createElement('script');node.src=new URL(src,target.href).href;node.onload=resolve;node.onerror=reject;document.body.append(node)});else if(oldScript.textContent.trim()){try{(new Function(oldScript.textContent)).call(window)}catch(error){console.error('[Hyper-Pop] Page script error:',error)}}}
        window.scrollTo(0,0);window.dispatchEvent(new CustomEvent('hyperpop:navigate',{detail:{url:target.href,path:target.pathname}}));window.HyperPopCommandPrompt?.sync?.();window.HyperPopSoundtrack?.onPageChange?.(target.pathname);
      }catch(error){console.warn('[Hyper-Pop] Soft navigation fell back to a full page load:',error);location.href=target.href}
    }
    document.addEventListener('click',event=>{if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;const link=event.target.closest('a[href]');if(!link||link.target&&link.target!=='_self'||link.hasAttribute('download')||link.getAttribute('href').startsWith('#'))return;const url=new URL(link.href,location.href);if(url.origin!==location.origin||url.pathname===location.pathname&&url.search===location.search&&url.hash)return;if(!/^(https?:)$/.test(url.protocol))return;event.preventDefault();navigateHyperPop(url.href,true)});
    window.addEventListener('popstate',()=>navigateHyperPop(location.href,false));
  }
})();