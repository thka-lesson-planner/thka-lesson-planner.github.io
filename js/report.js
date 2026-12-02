/* Copyright (c) 2026 Joaquin Ruby and Athena Gilbertson. All rights reserved. DO NOT REMOVE. */
/* 🐞 Bug reports and feature requests, plus a small "what just happened" log to attach to bug reports.
   The log keeps the last 40 steps in this browser tab only: buttons pressed, menus changed, the planner's own
   status messages and any errors. It never records what people type (ideas, notes, names), and quoted text in
   status messages is blanked out. Nothing is sent anywhere unless the person chooses to send a report.
   Loads before the other scripts so it can catch errors from the start. */
var RPT={log:[],errs:0,max:40};
// The developer's address is stored scrambled and only decoded at the moment someone sends a report, so it never
// appears on the page or as plain text in the code. (People who send a report will still see it in their email.)
var RPT_TO="t92YuwWah12ZANDM5JWdy5ibpVXch9ma";
function rptTo(){try{return atob(RPT_TO.split("").reverse().join(""));}catch(e){return "";}}
try{var _rl=JSON.parse(sessionStorage.getItem("tka:trail")||"[]");if(Array.isArray(_rl))RPT.log=_rl.slice(-RPT.max);}catch(e){}
function rptHide(s){return String(s==null?"":s).replace(/[“"][^”"]{0,300}[”"]/g,"“…”").replace(/\s+/g," ").trim().slice(0,160);}
function rptNote(kind,text){
  var d=new Date(),t=("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2)+":"+("0"+d.getSeconds()).slice(-2);
  RPT.log.push(t+" "+kind+": "+rptHide(text));if(RPT.log.length>RPT.max)RPT.log=RPT.log.slice(-RPT.max);
  try{sessionStorage.setItem("tka:trail",JSON.stringify(RPT.log));}catch(e){}
  if(kind==="ERROR"){RPT.errs++;rptBadge();}}
function rptBadge(){var b=document.getElementById("rpt-open");if(b&&RPT.errs){b.classList.add("hot");b.textContent="🐞 Report a problem ("+RPT.errs+")";}}
// What happened: errors in the page's code ...
window.addEventListener("error",function(e){rptNote("ERROR",(e.message||"script error")+(e.filename?" at "+String(e.filename).split("/").pop()+":"+e.lineno:""));});
window.addEventListener("unhandledrejection",function(e){var r=e.reason;rptNote("ERROR","unhandled: "+(r&&r.message?r.message:r));});
// ... buttons and links pressed (their labels only) ...
document.addEventListener("click",function(e){var t=e.target&&e.target.closest&&e.target.closest("button,a,summary,[data-act],[data-v],[data-pg]");if(!t||t.closest("#rdlg"))return;
  var what=t.hasAttribute("data-act")?"an activity card":(t.getAttribute("aria-label")||t.textContent||t.id||t.tagName);
  rptNote("tap",(t.id?"#"+t.id+" ":"")+String(what).replace(/\s+/g," ").trim().slice(0,50));},true);
// ... and menu or slider changes (the chosen value), but never the text in typing boxes.
document.addEventListener("change",function(e){var t=e.target;if(!t||!t.id||t.closest&&t.closest("#rdlg"))return;
  if(t.tagName==="SELECT"||t.type==="range"||t.type==="checkbox"||t.type==="date")rptNote("set","#"+t.id+" = "+(t.type==="checkbox"?t.checked:t.value));
  else if(t.tagName==="TEXTAREA"||t.type==="text")rptNote("typed","in #"+t.id+" (text not recorded)");},true);
function rptEnv(){var g=function(id){var el=document.getElementById(id);return el?el.value:"?";};
  var pg=document.getElementById("pg-sign");
  return ["Page: "+(pg&&!pg.hidden?"Sign Language":"Lesson Planner")+" | AI mode: "+g("eng")+(typeof relayUrl==="function"?(relayUrl()?" (Claude relay connected)":" (Claude relay not set)"):"")+" | Class age: "+g("age")+" | Fun-educational: "+g("fe"),
    "Browser: "+navigator.userAgent,
    "Screen: "+screen.width+"x"+screen.height+" | Window: "+innerWidth+"x"+innerHeight+" | Online: "+navigator.onLine+" | Multi-core AI: "+!!self.crossOriginIsolated,
    "Sent: "+new Date().toString()].join("\n");}
function rptBody(limit){
  var bug=document.getElementById("rp-bug").checked,msg=document.getElementById("rp-msg").value.trim(),who=document.getElementById("rp-who").value.trim(),inc=document.getElementById("rp-trail").checked;
  var head=(bug?"BUG REPORT":"FEATURE REQUEST")+"\n\n"+(msg||"(no description)")+"\n\n"+(who?"Reply to: "+who+"\n\n":"")+"---\n"+rptEnv()+"\n";
  if(!inc||!RPT.log.length)return head;
  var steps=RPT.log.slice(),tail="\nRecent actions (oldest first):\n";
  var body=head+tail+steps.join("\n");
  while(limit&&encodeURIComponent(body).length>limit&&steps.length>1){steps.shift();body=head+tail+"(earlier steps left out to fit)\n"+steps.join("\n");}
  return body;}
function rptSubject(){var bug=document.getElementById("rp-bug").checked,m=document.getElementById("rp-msg").value.trim().replace(/\s+/g," ");
  return "[Lesson Planner] "+(bug?"Bug":"Feature idea")+(m?": "+m.slice(0,60):"");}
function rptHtml(){
  return "<div class=\"dlgh\"><h2>🐞 Report a bug or suggest a feature</h2></div><div class=\"dlgb rpt\">"+
  "<div class=\"rp-kind\" role=\"radiogroup\" aria-label=\"What kind of message?\"><label><input type=\"radio\" name=\"rp-k\" id=\"rp-bug\" checked> 🐞 Something isn’t working</label><label><input type=\"radio\" name=\"rp-k\" id=\"rp-feat\"> 💡 I have an idea</label></div>"+
  "<label class=\"f\" for=\"rp-msg\" id=\"rp-msgl\">What happened? What did you expect?</label><textarea id=\"rp-msg\" maxlength=\"1500\" rows=\"4\"></textarea>"+
  "<label class=\"f\" for=\"rp-who\">Your name or email, if you’d like a reply (optional)</label><input type=\"text\" id=\"rp-who\" maxlength=\"120\">"+
  "<p class=\"note\"><label><input type=\"checkbox\" id=\"rp-trail\" checked style=\"width:auto;margin-right:6px\">Include what I clicked recently and any errors (helps fix bugs; never includes what you typed)</label></p>"+
  "<details class=\"note\"><summary>See exactly what will be sent</summary><pre id=\"rp-prev\"></pre></details>"+
  "<div class=\"btns\"><button class=\"btn\" id=\"rp-mail\" type=\"button\">✉️ Open in my email app</button><button class=\"btn alt\" id=\"rp-gmail\" type=\"button\">📧 Send with Gmail</button><button class=\"btn alt\" id=\"rp-copy\" type=\"button\">📋 Copy report</button><button class=\"btn alt\" id=\"rp-x\" type=\"button\">Close</button></div>"+
  "<p class=\"note\" id=\"rp-note\" aria-live=\"polite\"></p><p class=\"note\">Your message goes to the planner’s developer. Please don’t include children’s names or private details.</p></div>";}
function rptOpen(){
  var d=document.getElementById("rdlg");document.getElementById("rbody").innerHTML=rptHtml();
  var g=function(id){return document.getElementById(id);},prev=function(){g("rp-prev").textContent="To: the planner\u2019s developer\nSubject: "+rptSubject()+"\n\n"+rptBody(0);};
  var kind=function(){var bug=g("rp-bug").checked;g("rp-msgl").textContent=bug?"What happened? What did you expect?":"What would you like the planner to do?";g("rp-trail").checked=bug;prev();};
  g("rp-bug").onchange=kind;g("rp-feat").onchange=kind;["rp-msg","rp-who"].forEach(function(id){g(id).oninput=prev;});g("rp-trail").onchange=prev;prev();
  var note=function(t){g("rp-note").textContent=t;};
  g("rp-mail").onclick=function(){location.href="mailto:"+rptTo()+"?subject="+encodeURIComponent(rptSubject())+"&body="+encodeURIComponent(rptBody(1800));
    note("Your email app should open with the message filled in. Press Send there. Nothing happened? Use Send with Gmail or Copy report instead.");};
  g("rp-gmail").onclick=function(){window.open("https://mail.google.com/mail/?view=cm&fs=1&to="+encodeURIComponent(rptTo())+"&su="+encodeURIComponent(rptSubject())+"&body="+encodeURIComponent(rptBody(6000)),"_blank","noopener");
    note("Gmail should open in a new tab with the message filled in. Press Send there.");};
  g("rp-copy").onclick=function(){var txt="To: "+rptTo()+"\nSubject: "+rptSubject()+"\n\n"+rptBody(0);
    var done=function(){note("Copied! Paste it into a new email. The address to send it to is on the first line.");};
    var fail=function(){note("Couldn’t copy automatically. Please use “Open in my email app” or “Send with Gmail” instead.");};
    try{navigator.clipboard.writeText(txt).then(done,fail);}catch(e){fail();}};
  g("rp-x").onclick=function(){d.close();};
  d.showModal();setTimeout(function(){g("rp-msg").focus();},50);}
document.addEventListener("DOMContentLoaded",function(){
  // The planner's own status messages ("Ta-da!", "Couldn't finish: ...") are part of the story; failures count as errors.
  if(typeof say==="function"){var __rptSay=say;say=function(t){var s=String(t==null?"":t);
    if(s)rptNote(/^(Couldn’t finish|Couldn't finish|Oops|Added \d+ activities, then stopped)/.test(s)?"ERROR":"msg",s);return __rptSay(t);};}
  var b=document.getElementById("rpt-open");if(b)b.onclick=rptOpen;rptBadge();
  rptNote("page","opened");});
