/* Hyper-Pop shared loader */
(function(){
  var path = location.pathname;
  // Fully standalone games must never receive the shared Hyper-Pop UI,
  // navigation, telemetry, music, terminal, or Sentinel scripts.
  if (/\/(?:volitility\/volitility|chess\/index|skyliner|skyline-runner|rooftop-runner|karas-ide|neon-drift|cortexai)(?:\.html)?\/?$/i.test(path)) return;
  var script = document.currentScript;
  var base = new URL('.', script && script.src ? script.src : location.href);
  // Apply the selected appearance before the rest of the shared UI initializes.
  (function(){
    var themes={
      blacklight:{bg:'#0b0b16',panel:'#151526',panel2:'#1d1d32',ink:'#f7f4ff',muted:'#aaa7c1',pink:'#ff5db1',cyan:'#4be0e3',yellow:'#ffe66d',purple:'#9b7bff',line:'#ffffff18',glowA:'#382052',glowB:'#064450'},
      ichika:{bg:'#160912',panel:'#24101b',panel2:'#331626',ink:'#fff3f8',muted:'#c9a8b7',pink:'#ff69b4',cyan:'#ffc0d8',yellow:'#ffe0ec',purple:'#d94f91',line:'#ff8fc230',glowA:'#6b1d45',glowB:'#4b1735'},
      nino:{bg:'#100b19',panel:'#1c1229',panel2:'#291a3a',ink:'#fbf3ff',muted:'#b9a8c9',pink:'#ad79ff',cyan:'#e2b5ff',yellow:'#f3d1ff',purple:'#8552d6',line:'#c69aff30',glowA:'#452064',glowB:'#2b164a'},
      miku:{bg:'#081321',panel:'#102033',panel2:'#172c45',ink:'#eff7ff',muted:'#a6bbd1',pink:'#65a9ff',cyan:'#8ce1ff',yellow:'#d4eaff',purple:'#477fc0',line:'#8ac5ff30',glowA:'#123e69',glowB:'#123653'},
      yotsuba:{bg:'#09160e',panel:'#122319',panel2:'#1a3022',ink:'#f1fff4',muted:'#a9c4af',pink:'#70d68a',cyan:'#a5f0b7',yellow:'#e1f7a4',purple:'#3d9d66',line:'#8ce8a230',glowA:'#174d2a',glowB:'#174538'},
      itsuki:{bg:'#190b10',panel:'#28131a',panel2:'#391a24',ink:'#fff3f4',muted:'#c9a8ae',pink:'#ff6474',cyan:'#ffb0b8',yellow:'#ffe0a0',purple:'#c9445d',line:'#ff879530',glowA:'#6b1d31',glowB:'#49202b'},
      sakura:{bg:'#1b1018',panel:'#2a1926',panel2:'#392334',ink:'#fff4fb',muted:'#cbb2c2',pink:'#ff8fc7',cyan:'#ffc6e2',yellow:'#ffe6a8',purple:'#c77ab0',line:'#ffb8dc30',glowA:'#63294c',glowB:'#4c294e'},
      ocean:{bg:'#07191d',panel:'#10272d',panel2:'#17363e',ink:'#effcff',muted:'#a8c7cc',pink:'#43c9c1',cyan:'#8cebe2',yellow:'#d7f4bb',purple:'#4b9fa9',line:'#8cebe230',glowA:'#12515a',glowB:'#153c60'},
      sunset:{bg:'#1c100a',panel:'#2b1a10',panel2:'#3b2415',ink:'#fff7ed',muted:'#d0b8a2',pink:'#ff8a4c',cyan:'#ffc078',yellow:'#ffe39a',purple:'#d46b4e',line:'#ffb47a30',glowA:'#6b351b',glowB:'#55301c'},
      lavender:{bg:'#131020',panel:'#211b32',panel2:'#2e2644',ink:'#f8f4ff',muted:'#bcb1d1',pink:'#c49aff',cyan:'#b6c8ff',yellow:'#f2d6ff',purple:'#9877d8',line:'#c9b5ff30',glowA:'#49356f',glowB:'#293c6b'},
      mint:{bg:'#0b1916',panel:'#142923',panel2:'#1c3930',ink:'#f0fff9',muted:'#abc9bd',pink:'#6dd6ad',cyan:'#a5f0d4',yellow:'#e4f5b0',purple:'#4aa88b',line:'#9be9cb30',glowA:'#1d5945',glowB:'#164d50'}
    };
    function apply(){
      var name='blacklight',mode='system';try{name=localStorage.getItem('hp_theme')||'blacklight';mode=localStorage.getItem('hp_color_mode')||'system'}catch(_){}
      if(!themes[name])name='blacklight';
      var t=Object.assign({},themes[name]),root=document.documentElement;
      var light=mode==='light'||(mode==='system'&&window.matchMedia&&window.matchMedia('(prefers-color-scheme: light)').matches);
      if(light){t.bg='color-mix(in srgb,'+t.pink+' 13%,#f2edf3)';t.panel='color-mix(in srgb,'+t.pink+' 9%,#fffafc)';t.panel2='color-mix(in srgb,'+t.pink+' 15%,#f5eff6)';t.ink='color-mix(in srgb,'+t.pink+' 28%,#241d29)';t.muted='color-mix(in srgb,'+t.pink+' 18%,#655c69)';t.line='color-mix(in srgb,'+t.pink+' 48%,#8c7898)';t.glowA='color-mix(in srgb,'+t.pink+' 17%,#ffffff)';t.glowB='color-mix(in srgb,'+t.cyan+' 18%,#ffffff)'}
      t.accent=t.pink;t.outline=t.pink;
      Object.keys(t).forEach(function(k){root.style.setProperty(k==='glowA'?'--hp-glow-a':k==='glowB'?'--hp-glow-b':'--'+k,t[k])});
      root.dataset.hpTheme=name;root.dataset.hpColorMode=light?'light':'dark';root.style.colorScheme=light?'light':'dark';
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content',t.bg);
      var icon=name==='ichika'?'ichika.png':name==='nino'?'nino.png':name==='miku'?'miku.png':name==='yotsuba'?'yotsuba.png':name==='itsuki'?'itsuki.png':null;
      var iconUrl=icon?new URL('icons/'+icon,base).href:new URL('icon.svg',base).href;
      // Keep browser tab, iOS home-screen icon, and app manifest in sync.
      var iconLinks=document.querySelectorAll('link[rel~="icon"],link[rel~="apple-touch-icon"],link[rel="shortcut icon"],link[data-hp-theme-icon]');
      iconLinks.forEach(function(el){el.href=iconUrl;el.dataset.hpThemeIcon='1'});
      if(!document.querySelector('link[rel~="icon"]')){var link=document.createElement('link');link.rel='icon';link.dataset.hpThemeIcon='1';document.head.appendChild(link);link.href=iconUrl}
      if(!document.querySelector('link[rel~="apple-touch-icon"]')){var touch=document.createElement('link');touch.rel='apple-touch-icon';touch.dataset.hpThemeIcon='1';document.head.appendChild(touch);touch.href=iconUrl}
      var manifestLink=document.querySelector('link[rel="manifest"]');
      if(manifestLink){
        var manifest={name:'Hyper-Pop',short_name:'Hyper-Pop',description:'A playful collection of tiny games, tools and experiments.',start_url:new URL('./',base).href,scope:base.href,display:'standalone',background_color:t.bg,theme_color:t.bg,orientation:'any',icons:[{src:iconUrl,sizes:'any',type:icon?'image/png':'image/svg+xml',purpose:'any maskable'}]};
        try{if(window.__hpThemeManifestUrl)URL.revokeObjectURL(window.__hpThemeManifestUrl);window.__hpThemeManifestUrl=URL.createObjectURL(new Blob([JSON.stringify(manifest)],{type:'application/manifest+json'}));manifestLink.href=window.__hpThemeManifestUrl}catch(_){manifestLink.href=new URL('manifest.webmanifest',base).href}
      }
      document.querySelectorAll('.logo').forEach(function(el){if(!/hyper-pop/i.test(el.textContent||''))return;var img=el.querySelector('img[data-hp-theme-icon]');if(!img){img=document.createElement('img');img.dataset.hpThemeIcon='1';img.alt='';img.width=25;img.height=25;img.style.cssText='width:25px;height:25px;object-fit:contain;vertical-align:middle;margin-right:8px';el.prepend(img)}img.src=iconUrl});
      document.querySelectorAll('img.brand-icon,img[data-hp-home-theme-icon]').forEach(function(img){img.src=iconUrl;img.dataset.hpThemeIcon='1'});
      var globalStyle=document.getElementById('hp-theme-global-style');
      if(!globalStyle){globalStyle=document.createElement('style');globalStyle.id='hp-theme-global-style';document.head.appendChild(globalStyle)}
      globalStyle.textContent=`
        :root{--accent:var(--pink);--outline:var(--pink);--hp-accent:var(--pink);color-scheme:${light?'light':'dark'}!important}
        html{background:var(--bg)!important;color-scheme:${light?'light':'dark'}!important}
        body{color:var(--ink)!important;background:radial-gradient(ellipse 85% 65% at 8% 0%,color-mix(in srgb,var(--hp-glow-a) 48%,transparent),transparent 72%),radial-gradient(ellipse 80% 68% at 94% 12%,color-mix(in srgb,var(--hp-glow-b) 45%,transparent),transparent 72%),var(--bg)!important}
        body:after{background:radial-gradient(ellipse 85% 65% at 8% 0%,color-mix(in srgb,var(--hp-glow-a) 48%,transparent),transparent 72%),radial-gradient(ellipse 80% 68% at 94% 12%,color-mix(in srgb,var(--hp-glow-b) 45%,transparent),transparent 72%),var(--bg)!important}
        h1,h2,h3,h4,.brand,.logo,.eyebrow,.kicker,.section-title{color:var(--accent)!important}
        button,input,select,textarea,[role="button"],.card,.panel,.box,.tile,.stat,.notice,.modal,.dialog,.profile-card,.auth-card,.board,.hp-announcement-card{border-color:color-mix(in srgb,var(--accent) 48%,var(--line))!important}
        /* Fully theme interactive controls, including nested labels/icons and JS-created UI. */
        :root{--hp-control-bg:var(--accent);--hp-control-fg:var(--bg);--hp-control-border:color-mix(in srgb,var(--accent) 76%,var(--ink))}
        button,[role="button"],input[type="button"],input[type="submit"],input[type="reset"],.btn,.button,.hp-button,[class*="floating"],[id^="hp-"][role="button"],#hp-sound-orb,#hp-terminal-launcher,
        [data-action],[data-hp-action]{
          color:var(--hp-control-fg)!important;
          background:var(--hp-control-bg)!important;
          border:1px solid var(--hp-control-border)!important;
          box-shadow:0 5px 18px color-mix(in srgb,var(--accent) 26%,transparent)!important;
          text-shadow:none!important;
          accent-color:var(--accent)!important;
          -webkit-tap-highlight-color:color-mix(in srgb,var(--accent) 22%,transparent)!important;
        }
        button *,[role="button"] *,input[type="button"] *,input[type="submit"] *,input[type="reset"] *,
        .btn *,.button *,.hp-button *,[class*="floating"] *,#hp-sound-orb * ,#hp-terminal-launcher *{
          color:inherit!important;
          fill:currentColor!important;
          stroke:currentColor!important;
          text-shadow:none!important;
        }
        html[data-hp-color-mode="light"]{
          --hp-control-bg:color-mix(in srgb,var(--accent) 78%,white 22%);
          --hp-control-fg:color-mix(in srgb,var(--accent) 24%,#211923);
          --hp-control-border:color-mix(in srgb,var(--accent) 82%,#5b4051);
        }
        html[data-hp-color-mode="light"] button,
        html[data-hp-color-mode="light"] [role="button"],
        html[data-hp-color-mode="light"] input[type="button"],
        html[data-hp-color-mode="light"] input[type="submit"],
        html[data-hp-color-mode="light"] input[type="reset"],
        html[data-hp-color-mode="light"] .btn,
        html[data-hp-color-mode="light"] .button,
        html[data-hp-color-mode="light"] .hp-button,
        html[data-hp-color-mode="light"] [class*="floating"],
        html[data-hp-color-mode="light"] [id^="hp-"][role="button"],
        html[data-hp-color-mode="light"] #hp-sound-orb,
        html[data-hp-color-mode="light"] #hp-terminal-launcher,
        html[data-hp-color-mode="light"] [data-action],
        html[data-hp-color-mode="light"] [data-hp-action]{
          background:var(--hp-control-bg)!important;
          color:var(--hp-control-fg)!important;
          border-color:var(--hp-control-border)!important;
          box-shadow:0 5px 18px color-mix(in srgb,var(--accent) 22%,transparent)!important;
        }
        button:hover,[role="button"]:hover,input[type="button"]:hover,input[type="submit"]:hover,input[type="reset"]:hover,
        .btn:hover,.button:hover,.hp-button:hover,[class*="floating"]:hover,#hp-sound-orb:hover,#hp-terminal-launcher:hover,
        [data-action]:hover,[data-hp-action]:hover{
          background:color-mix(in srgb,var(--accent) 86%,var(--panel2))!important;
          border-color:var(--accent)!important;
          filter:brightness(1.04);
        }
        html[data-hp-color-mode="light"] button:hover,
        html[data-hp-color-mode="light"] [role="button"]:hover,
        html[data-hp-color-mode="light"] .btn:hover,
        html[data-hp-color-mode="light"] .button:hover,
        html[data-hp-color-mode="light"] .hp-button:hover,
        html[data-hp-color-mode="light"] [class*="floating"]:hover{
          background:color-mix(in srgb,var(--accent) 88%,white 12%)!important;
          color:var(--hp-control-fg)!important;
          filter:brightness(.98);
        }
        button:active,[role="button"]:active,.btn:active,.button:active,.hp-button:active{transform:translateY(1px)}
        button:disabled,[role="button"][aria-disabled="true"]{opacity:.58!important;filter:saturate(.65)}
        input,select,textarea{color:var(--ink)!important;background:var(--panel)!important;border-color:color-mix(in srgb,var(--accent) 45%,var(--line))!important}
        input::placeholder,textarea::placeholder{color:var(--muted)!important}
        #hp-sound-orb,#hp-terminal-launcher{border-radius:14px!important}
        button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:2px solid var(--accent)!important;outline-offset:2px!important}\n        .back,.back-button,[data-back],a[href^='javascript:history.back']{color:var(--accent)!important;border-color:var(--accent)!important}\n        button.back, a.back, .back-button{background:color-mix(in srgb,var(--panel) 88%,var(--accent) 12%)!important}
        .brand-icon,img[data-hp-theme-icon],.logo img{border:1px solid color-mix(in srgb,var(--accent) 62%,transparent)!important;border:0!important;border-radius:50%!important;padding:0!important;background:transparent!important;object-fit:cover!important;box-shadow:none!important}
      `;
      
      document.dispatchEvent(new CustomEvent('hp-theme-changed',{detail:{theme:name,mode:root.dataset.hpColorMode}}));
    }
    window.hpApplyTheme=apply;apply();
    if(window.matchMedia){var media=window.matchMedia('(prefers-color-scheme: light)');media.addEventListener?.('change',function(){var m='system';try{m=localStorage.getItem('hp_color_mode')||'system'}catch(_){}if(m==='system')apply()})}
    window.addEventListener('storage',function(e){if(e.key==='hp_theme'||e.key==='hp_color_mode'||e.key===null)apply()});
  })();


  // A page switch gets one extra reload after the destination has fully loaded.
  // The session marker is consumed before reloading, preventing a reload loop.
  (function(){
    var key='hp_reload_after_navigation';
    try{
      var pending=sessionStorage.getItem(key);
      if(pending){
        sessionStorage.removeItem(key);
        if(pending===location.origin+location.pathname+location.search+location.hash){
          window.addEventListener('load',function(){location.reload()}, {once:true});
        }
      }
    }catch(_){}
    document.addEventListener('click',function(event){
      if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      var link=event.target.closest('a[href]');
      if(!link||link.target&&link.target!=='_self'||link.hasAttribute('download'))return;
      var target;
      try{target=new URL(link.href,location.href)}catch(_){return}
      if(target.origin!==location.origin)return;
      if(target.pathname===location.pathname&&target.search===location.search)return;
      try{sessionStorage.setItem(key,target.origin+target.pathname+target.search+target.hash)}catch(_){}
    });
  })();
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
  var HP_BUILD_VERSION='theme-global-2026-12-31-c';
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
      frame.setAttribute('allowtransparency','true');
      frame.style.cssText='position:fixed;z-index:2147483000;top:0;left:0;width:100vw;height:100%;height:100dvh;border:0;background:transparent!important;background-color:transparent!important;color-scheme:normal;overflow:hidden;pointer-events:none;visibility:hidden;';
      (document.body||document.documentElement).appendChild(frame);
    }
    var frameReady=false,pendingFrameAction=null,frameLoadRetries=0,frameCheckTimer=0;
    var sidebarUrl=new URL('sidebar.html?v=transparent-shell-4',base).href;
    function pingFrame(){
      try{frame.contentWindow?.postMessage('hp-sidebar-ping',location.origin)}catch(_){}
    }
    function checkFrame(){
      frameReady=false;
      pingFrame();
      clearTimeout(frameCheckTimer);
      frameCheckTimer=setTimeout(function(){
        if(frameReady)return;
        if(frameLoadRetries>=2){
          frame.style.visibility='hidden';
          frame.style.pointerEvents='none';
          return;
        }
        frameLoadRetries++;
        frame.src=sidebarUrl+'&retry='+frameLoadRetries+'&t='+Date.now();
      },1600);
    }
    function commandFrame(action){
      if(frameReady)frame.contentWindow?.postMessage('hp-sidebar-command-'+action,location.origin);
      else{pendingFrameAction=action;checkFrame();}
    }
    frame.addEventListener('load',function(){
      frameReady=false;
      checkFrame();
    });
    // Upgrade an iframe retained by the browser's back/forward cache or an
    // older page build so it always runs the current ping-aware sidebar.
    if(frame.getAttribute('src')!==sidebarUrl)frame.src=sidebarUrl;
    // BFCache restores do not rerun app.js or reliably fire iframe load.
    // Revalidate the iframe whenever this page becomes active again.
    window.addEventListener('pageshow',function(){
      frameLoadRetries=0;
      checkFrame();
    });
    window.addEventListener('pagehide',function(){
      clearTimeout(frameCheckTimer);
    });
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
      style.textContent='@keyframes hpEdgeColorFlash{0%{opacity:0;box-shadow:0 0 0 color-mix(in srgb,var(--pink) 0%,transparent)}25%{opacity:1;box-shadow:0 0 22px 5px color-mix(in srgb,var(--purple) 62%,transparent),inset -3px 0 14px color-mix(in srgb,var(--cyan) 55%,transparent)}100%{opacity:0;box-shadow:0 0 0 color-mix(in srgb,var(--pink) 0%,transparent)}}#hp-sidebar-edge-glow{position:fixed;z-index:2147483002;left:0;top:0;width:44px;height:100%;height:100dvh;border-right:2px solid transparent;border-image:linear-gradient(180deg,var(--pink),var(--purple) 35%,var(--cyan) 72%,var(--yellow)) 1;pointer-events:none;opacity:0}#hp-sidebar-edge-glow.flash{animation:hpEdgeColorFlash .85s ease-out both}#hp-sidebar-edge-hint{position:fixed;z-index:2147483003;left:54px;top:50%;transform:translate(-8px,-50%);padding:10px 13px;border:1px solid transparent;border-radius:0;background:linear-gradient(var(--panel),var(--bg)) padding-box,linear-gradient(110deg,var(--pink),var(--purple),var(--cyan),var(--yellow)) border-box;box-shadow:0 0 18px color-mix(in srgb,var(--purple) 18%,transparent);color:var(--cyan);font:600 12px/1.35 system-ui,-apple-system,sans-serif;letter-spacing:.01em;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .18s ease,transform .18s ease,visibility .18s;white-space:nowrap}#hp-sidebar-edge-hint.show{opacity:1;visibility:visible;transform:translate(0,-50%)}@media(prefers-reduced-motion:reduce){#hp-sidebar-edge-glow.flash{animation:none;opacity:.8}#hp-sidebar-edge-hint{transition:none}}';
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
      if(e.data==='hp-sidebar-ready'){
        frameReady=true;
        try{frame.contentWindow?.postMessage('hp-theme-refresh',location.origin)}catch(_){}
        clearTimeout(frameCheckTimer);
        if(pendingFrameAction){
          var action=pendingFrameAction;
          pendingFrameAction=null;
          frame.contentWindow.postMessage('hp-sidebar-command-'+action,location.origin);
        }
        return;
      }
      if(e.data==='hp-sidebar-open'){var edgeHint=document.getElementById('hp-sidebar-edge-hint');if(edgeHint){edgeHint.classList.remove('show');}frame.style.visibility='visible';frame.style.pointerEvents='auto';edgeHit.style.display='none'}
      if(e.data==='hp-sidebar-close'){frame.style.pointerEvents='none';frame.style.visibility='hidden';edgeHit.style.display='block'}
    });
    document.addEventListener('hp-theme-changed',function(){try{frame.contentWindow?.postMessage('hp-theme-refresh',location.origin)}catch(_){}});
    // Ping after installing the message listener too. This covers an iframe
    // that finished loading before this app.js execution began.
    checkFrame();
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
  var files = ['terminal.js?v=cmdfix-11','chat-widget.js?v=presence-heartbeat-1','party-voice.js?v=shared-1','group-voice.js?v=group-2','voice-call.js?v=group-call-1'];
  if (!/\/accounts\.html$/.test(location.pathname)) files.unshift('account.js?v=profile-2');
  files.push('sentinel-client.js?v=sentinel-3');
  if (!soundtrackDisabled) files.push('soundtrack.js?v=page-mode-6');
  files.forEach(function(file){var node=document.createElement('script');node.src=new URL(file,base).href;node.async=false;node.onerror=function(){console.error('[Hyper-Pop] Failed to load '+node.src)};(document.head||document.documentElement).appendChild(node)});
  // Use normal browser navigation between pages. This gives every page a
  // fresh document load instead of swapping content through the soft navigator.
  // Browser back/forward navigation is handled natively as well.
})();