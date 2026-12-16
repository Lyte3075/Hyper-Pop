/* Hyper-Pop Sentinel device gate and privacy-limited device profile */
(function(){
  const S='https://iapnejlttsqqefkpmelp.supabase.co',K='sb_publishable_TB7oC4nDlUJq-Gcb2yoTjQ_Dvbh6NlM',STORE='hyperpop_sentinel_device_v1';
  function dk(){let x=localStorage.getItem(STORE);if(!x||!/^[a-f0-9-]{36}$/i.test(x)){x=crypto.randomUUID();localStorage.setItem(STORE,x)}return x}
  function deviceInfo(){
    const n=navigator,s=screen||{};
    const info={
      user_agent:n.userAgent||'',platform:n.userAgentData?.platform||n.platform||'',
      vendor:n.vendor||'',language:n.language||'',languages:Array.from(n.languages||[]).slice(0,8),
      timezone:Intl.DateTimeFormat().resolvedOptions().timeZone||'',
      screen_width:s.width||0,screen_height:s.height||0,screen_color_depth:s.colorDepth||0,
      viewport_width:innerWidth||0,viewport_height:innerHeight||0,pixel_ratio:devicePixelRatio||1,
      hardware_concurrency:n.hardwareConcurrency||null,device_memory:n.deviceMemory||null,
      max_touch_points:n.maxTouchPoints||0,touch_supported:('ontouchstart' in window)||((n.maxTouchPoints||0)>0),
      cookie_enabled:!!n.cookieEnabled,do_not_track:n.doNotTrack||null,
      mobile_hint:!!n.userAgentData?.mobile
    };
    return info;
  }
  let blocked=false,busy=false;
  function lock(b){
    if(blocked)return;blocked=true;
    const o=document.createElement('div');
    o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','hp-restriction-title');
    o.style.cssText='position:fixed;inset:0;z-index:2147483647;width:100vw;height:100vh;height:100dvh;min-height:100svh;overflow-y:auto;display:flex;align-items:center;justify-content:center;padding:calc(28px + env(safe-area-inset-top)) 24px calc(28px + env(safe-area-inset-bottom));box-sizing:border-box;background:radial-gradient(ellipse at 50% 0%,#401923 0%,#17101a 38%,#080a12 78%);color:#fff;font-family:system-ui,-apple-system,BlinkMacSystemFont,sans-serif;text-align:center';
    const c=document.createElement('main');c.style.cssText='width:min(760px,100%);margin:auto;display:flex;flex-direction:column;align-items:center;gap:18px';
    const mark=document.createElement('div');mark.textContent='SENTINEL SECURITY';mark.style.cssText='font:700 12px/1.2 ui-monospace,monospace;letter-spacing:.22em;color:#ff8992';
    const h=document.createElement('h1');h.id='hp-restriction-title';h.textContent='ACCESS RESTRICTED';h.style.cssText='margin:0;color:#fff;font-size:clamp(38px,8vw,76px);line-height:.98;letter-spacing:-.055em;font-weight:850';
    const p=document.createElement('p');p.textContent='This device or account cannot access Hyper-Pop right now.';p.style.cssText='max-width:600px;margin:0;color:#d7d4df;font-size:clamp(16px,2.4vw,20px);line-height:1.6';
    const reason=document.createElement('p');reason.textContent='Reason: '+(b.reason||'Not provided');reason.style.cssText='max-width:620px;margin:0;color:#ffb1b7;font-size:16px;line-height:1.6';
    const d=document.createElement('p');d.textContent='Duration: '+(b.duration==='permanent'?'Permanent':b.expires_at?new Date(b.expires_at).toLocaleString():'Temporary');d.style.cssText='margin:0;color:#aeb5c5;font-size:14px';
    const id=document.createElement('p');id.textContent='REFERENCE  '+(b.id||'Unavailable');id.style.cssText='max-width:100%;margin:4px 0 8px;color:#78849a;font:12px/1.6 ui-monospace,monospace;overflow-wrap:anywhere';
    const link=document.createElement('a');link.href='/sentinel-appeal.html?ban='+encodeURIComponent(b.id||'');link.textContent='Submit an appeal';link.style.cssText='display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 26px;border-radius:999px;background:#ff6572;color:#190b0e;text-decoration:none;font-size:15px;font-weight:800;box-shadow:0 12px 40px #ff4e6333';
    const home=document.createElement('a');home.href='/';home.textContent='Return to Hyper-Pop';home.style.cssText='color:#b8c0d0;text-decoration:none;font-size:14px;padding:8px';
    c.append(mark,h,p,reason,d,id,link,home);o.append(c);document.body.append(o);document.documentElement.style.overflow='hidden';document.body.style.overflow='hidden';
  }
  async function check(){
    if(busy||blocked)return;busy=true;
    try{
      const r=await fetch(S+'/functions/v1/hyperpop-sentinel',{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({
        action:'check',token:localStorage.getItem('hyperpop_token')||'',device_key:dk(),device_info:deviceInfo()
      })});
      const x=await r.json();if(x.banned)lock(x.bans?.[0]||{});
    }catch(e){console.warn('[Sentinel] check unavailable',e)}finally{busy=false}
  }
  window.HyperPopSentinel={deviceKey:dk,check,isBlocked:()=>blocked,deviceInfo};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',check,{once:true});else check();
  window.addEventListener('hyperpop:navigate',check);window.addEventListener('focus',check);
})();