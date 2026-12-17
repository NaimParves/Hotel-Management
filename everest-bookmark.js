/* ===== "Send to board" bookmark: runs on the Everest planning page together with everest-scrape.js =====
 * The board builds the bookmark as  javascript:(function(){<everest-scrape.js>;<this file>;evSend(BOARD_URL);})()
 * It reads the visible grid (and, if asked, the months before it by clicking the "previous month" arrow),
 * opens the board in a named tab and hands each month over with postMessage. Nothing is sent anywhere else. */
function evSend(BOARD){
  window.__everestAuto=true;
  var BOX_ID='__everest_send_box';
  var old=document.getElementById(BOX_ID);if(old){old.remove();}
  var box=document.createElement('div');box.id=BOX_ID;
  box.setAttribute('style','position:fixed;top:16px;right:16px;z-index:2147483647;width:360px;max-width:calc(100vw - 32px);background:#15202a;color:#e9eef3;font:14px/1.45 system-ui,sans-serif;border-radius:10px;padding:14px 16px;box-shadow:0 10px 40px rgba(0,0,0,.4)');
  box.innerHTML='<div style="font-weight:700;font-size:15px;margin-bottom:6px">Send to Check-in Board</div><div data-s></div><button data-x style="margin-top:10px;background:transparent;color:#9aa8b5;border:1px solid #33414e;border-radius:6px;padding:6px 12px;cursor:pointer">Close</button>';
  document.body.appendChild(box);
  var st=box.querySelector('[data-s]');
  box.querySelector('[data-x]').onclick=function(){stop=true;box.remove();};
  var stop=false;
  function say(h,warn){st.style.color=warn?'#ffb27a':'#e9eef3';st.innerHTML=h;}
  function scrape(){var b=document.getElementById(BOX_ID),v=b&&b.style.display;if(b){b.style.display='none';}
    try{var r=everestScrape();return r&&r.data&&r.data.rows&&r.data.rows.length?r.data:null;}catch(e){return null;}
    finally{if(b){b.style.display=v||'';}}}
  function sig(d){return JSON.stringify([d.months&&d.months[0],d.ml&&d.ml[0],d.rows.map(function(r){return r.cells.map(function(c){return c.d+(c.k||'')+c.tl+c.br;}).join('');})]);}
  function label(i){return i?i+' month'+(i>1?'s':'')+' back':'this month';}

  var first=scrape();
  if(!first){say('No booking grid found. Open the Everest <b>planning</b> page with the red/green grid visible, then click the bookmark again.',true);return;}
  var ans=prompt('Send the visible month to the Check-in Board.\n\nHow many PAST months should be sent as well?\n(0 = only this month, up to 24)','0');
  if(ans===null){box.remove();return;}
  var back=Math.max(0,Math.min(24,parseInt(ans,10)||0));

  /* the board tab: reuse it if it is already open from an earlier click */
  var w=window.open(BOARD+'#everest','everest-check-in-board');
  if(!w){say('The browser blocked the board tab. Allow pop-ups for this site, then click the bookmark again.',true);return;}
  var acked={},sent=0;
  window.addEventListener('message',function(e){
    if(e.source!==w||!e.data||e.data.type!=='everest-ack')return;
    acked[e.data.id]=e.data;});
  function post(data,id,done){
    var tries=0;
    (function again(){
      if(stop)return;
      if(acked[id]){done(acked[id]);return;}
      if(++tries>60){say('The board did not answer. Is it open at <b>'+BOARD+'</b>? Try the bookmark again.',true);return;}
      try{w.postMessage({type:'everest-import',v:1,id:id,data:data},new URL(BOARD).origin);}catch(e){}
      setTimeout(again,500);})();}

  /* Find and click the "previous month" control above the grid (same rules as the board server). */
  function clickPrev(){
    var TXT=/^(‹|«|<|<<|←|⟨|❮|◀|◄|⇐|zurück|vorige[rns]?( monat)?|vorheriger?( monat)?|prev(ious)?( month)?|back|-1 monat)$/i;
    var CLS=/(^|[\s_-])(prev|previous|back|backward|zurück|left|chevron-left|angle-left|arrow-left|caret-left|angle-double-left|fa-backward|glyphicon-chevron-left|fa-step-backward)([\s_-]|$)/i;
    var LBL=/vorige|vorherige|zurück|prev|previous/i,NOT=/next|forward|weiter|right|n[äa]chste/i;
    var vis=function(el){var r=el.getBoundingClientRect(),cs=getComputedStyle(el);return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'&&+cs.opacity>0.1;};
    var cls=function(el){return typeof el.className==='string'?el.className:(el.getAttribute('class')||'');};
    var grid=document.querySelector('.planning1-item-day');
    var gridTop=grid?grid.getBoundingClientRect().top+window.scrollY:Infinity;
    var best=null;
    document.querySelectorAll('a,button,span,i,div,li,img,svg,input[type=button]').forEach(function(el){
      if(!vis(el)||el.closest('#'+BOX_ID+', .datepicker, .ui-datepicker, .daterangepicker, .flatpickr-calendar'))return;
      var t=(el.innerText||el.value||'').replace(/\s+/g,' ').trim();
      var lab=[cls(el),el.getAttribute('title')||'',el.getAttribute('aria-label')||'',el.getAttribute('alt')||'',el.getAttribute('data-original-title')||''].join(' ');
      var textHit=t&&t.length<=20&&TXT.test(t),clsHit=CLS.test(lab)||LBL.test(lab);
      if(!textHit&&!clsHit)return;
      if(NOT.test(lab+' '+t))return;
      var target=el.closest('a,button,[onclick],[role=button],input[type=button]')||el;
      if(!vis(target))return;
      var r=target.getBoundingClientRect(),top=r.top+window.scrollY;
      if(r.width>260||r.height>120)return;
      var score=(top<=gridTop+5?1000:0)-Math.abs(gridTop-top)/10-r.left/100+(textHit?5:0);
      if(!best||score>best.score)best={target:target,score:score};});
    if(!best)return false;
    best.target.click();return true;}

  function waitChange(before,cb){
    var n=0;(function poll(){
      if(stop)return;
      var d=scrape();
      if(d&&sig(d)!==before){setTimeout(function(){cb(scrape()||d);},600);return;}
      if(++n>40){cb(null);return;}
      setTimeout(poll,500);})();}

  var total=back+1,lines=[];
  function step(i,data){
    if(stop)return;
    say((lines.length?lines.join('<br>')+'<br>':'')+'Sending '+label(i)+'… ('+(i+1)+' of '+total+')');
    post(data,'m'+i+'-'+Date.now(),function(ack){
      sent++;lines.push((ack&&ack.ok===false?'✗ ':'✓ ')+(ack&&ack.msg?ack.msg:label(i)));
      if(i+1>=total){say(lines.join('<br>')+'<br><b style="color:#9fe3bf">Done: '+sent+' month'+(sent>1?'s':'')+' sent to the board.</b>');return;}
      var before=sig(data);
      if(!clickPrev()){say(lines.join('<br>')+'<br>Could not find the "previous month" arrow. Go to the month yourself and click the bookmark again.',true);return;}
      waitChange(before,function(d){
        if(!d){say(lines.join('<br>')+'<br>The page did not change to the previous month. If Everest reloaded the page, go to each month and click the bookmark again (0 past months).',true);return;}
        step(i+1,d);});});}
  step(0,first);
}
