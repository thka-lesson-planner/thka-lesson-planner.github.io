/* Copyright (c) 2026 Joaquin Ruby and Athena Gilbertson. All rights reserved. DO NOT REMOVE. */
/* 🔒 Claude lock: everyone can use the free on-device AI (Qwen) and the activity bank. Claude needs a planner
   password, which the relay checks on every request (worker/src/index.js), so this page alone can't unlock it.
   Loads after app.js. */
function lockLabels(){var co=$("eng").querySelector("option[value=claude]");if(!co||!relayUrl())return;
  co.disabled=false;co.textContent=claudePass()?"Claude AI: writes activities over the internet (unlocked)":"🔒 Claude AI: needs a planner password";}
function lockButtons(){var u=$("cl-unlock"),l=$("cl-lock");if(!u||!l)return;var on=!!relayUrl();
  u.hidden=!on||!!claudePass();l.hidden=!on||!claudePass();}
var __lockRefresh=refresh;
refresh=function(){__lockRefresh();lockLabels();lockButtons();ENG_PREV=$("eng").value;};
var ENG_PREV=$("eng").value;
// Choosing Claude while it's locked asks for the password instead.
$("eng").onchange=function(){
  if($("eng").value==="claude"&&!claudePass()){$("eng").value=ENG_PREV;unlockOpen();return;}
  write("tka:engpick",$("eng").value);say("");refresh();};
function unlockOpen(){
  if(!relayUrl())return;if(AI.busy){say("The AI is busy. Try unlocking Claude in a moment.");return;}
  var d=$("udlg");
  $("ubody").innerHTML="<div class=\"dlgh\"><h2>🔒 Unlock Claude AI</h2></div><div class=\"dlgb\">"+
    "<p class=\"note\">Claude writes richer activities but costs the school money, so it needs a planner password. Without one, the free on-device AI (Reliable mode) and the activity bank still work.</p>"+
    "<label class=\"f\" for=\"ul-pass\">Planner password</label><input type=\"password\" id=\"ul-pass\" maxlength=\"200\" autocomplete=\"current-password\">"+
    "<p class=\"note\"><label><input type=\"checkbox\" id=\"ul-keep\" style=\"width:auto;margin-right:6px\">Remember on this device (don’t tick on shared computers)</label></p>"+
    "<div class=\"btns\"><button class=\"btn\" id=\"ul-go\" type=\"button\">🔓 Unlock</button><button class=\"btn alt\" id=\"ul-x\" type=\"button\">Cancel</button></div>"+
    "<p class=\"note\" id=\"ul-msg\" aria-live=\"polite\"></p></div>";
  var msg=function(t){$("ul-msg").textContent=t;};
  var go=async function(){var p=$("ul-pass").value;if(!p){msg("Type the password first.");return;}
    $("ul-go").disabled=true;msg("Checking…");
    try{var r=await fetch(relayUrl(),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({check:true,pass:p}),cache:"no-store"});
      var j={};try{j=await r.json();}catch(x){}
      if(r.ok&&j.ok){claudeSetPass(p,$("ul-keep").checked);$("eng").value="claude";write("tka:engpick","claude");refresh();d.close();
        say("🔓 Claude AI is unlocked"+($("ul-keep").checked?" on this device.":" until you close this tab.")+" Plan away!");return;}
      msg(r.status===429?"Too many tries. Please wait a minute and try again.":r.status===401?(j.error||"That password wasn’t accepted."):(j.error||"Couldn’t check the password (error "+r.status+")."));}
    catch(e){msg("Couldn’t reach Claude to check the password. Check the internet connection.");}
    finally{var b=$("ul-go");if(b)b.disabled=false;}};
  $("ul-go").onclick=go;$("ul-pass").onkeydown=function(e){if(e.key==="Enter")go();};$("ul-x").onclick=function(){d.close();};
  d.showModal();setTimeout(function(){$("ul-pass").focus();},50);}
$("cl-unlock").onclick=unlockOpen;
$("cl-lock").onclick=function(){if(AI.busy)return;claudeLock();if($("eng").value==="claude"){$("eng").value="cpu";write("tka:engpick","cpu");}
  refresh();say("🔒 Claude AI is locked on this device. The free on-device AI is selected.");};
refresh();
