/* Copyright (c) 2026 Joaquin Ruby and Athena Gilbertson. All rights reserved. DO NOT REMOVE. */
/* 🌍 Kids Plan-It: children tap big picture buttons for WHAT they want to play with and HOW they want to play,
   then the AI (or the built-in bank) plans it. No reading or typing needed, and the choices are a fixed,
   kid-safe list, so nothing a child taps can steer the AI somewhere unsafe. Loads after app.js. */
var KWHAT=[["🦕","dinosaurs"],["🚀","outer space"],["🐶","puppies and kittens"],["🦁","jungle animals"],["🚒","fire trucks and cars"],["🐠","ocean animals"],
  ["🐛","bugs"],["🦸","superheroes"],["🏰","castles and dragons"],["🌈","rainbows"],["🌳","trees and nature"],["⛄","snow"]];
// [emoji, button label, planner row, how the children want to play]
var KHOW=[["🏃","Move & dance","Gross Motor Skill","move and dance"],["🎨","Make art","Art","make art"],["🔢","Count & sort","Math","count and sort"],
  ["🔬","Explore","Science","explore and discover"],["📖","Stories","Story","hear and act out a story"],["🎵","Sing","Song & Fingerplays","sing songs"],
  ["🔤","Letters","Literacy","play with letters and sounds"],["🥁","Music","Music & Movement","make music"]];
var KP={open:false,busy:false,what:null,how:null,a:null,th:null,added:""};
function kcap(s){return s.charAt(0).toUpperCase()+s.slice(1);}
function canSpeak(){return typeof speechSynthesis!=="undefined"&&typeof SpeechSynthesisUtterance!=="undefined";}
function kidsHtml(){
  var h="<div class=\"dlgh\"><h2>🌍 Kids Plan-It!</h2></div><div class=\"dlgb kids\" id=\"kp-root\">";
  if(KP.a){var a=KP.a,w=KWHAT[KP.what],hw=KHOW[KP.how];
    h+="<div class=\"kres\"><div class=\"kbig\" aria-hidden=\"true\">"+w[0]+hw[0]+"</div><h3>"+esc(a.title)+"</h3><p class=\"ksum\">"+esc(a.summary)+"</p>";
    if((a.materials||[]).length)h+="<h4>What we need</h4><ul>"+a.materials.map(function(m){return "<li>"+esc(m)+"</li>";}).join("")+"</ul>";
    h+="<h4>What we do</h4><ol>"+(a.steps||[]).map(function(s){return "<li>"+esc(s)+"</li>";}).join("")+"</ol></div>";
    h+="<div class=\"btns\">"+(KP.added?"":"<button class=\"btn big\" id=\"kp-add\" type=\"button\">⭐ Add it to our week!</button>")+
      (canSpeak()?"<button class=\"btn alt\" id=\"kp-say\" type=\"button\">🔊 Read it to me</button>":"")+
      "<button class=\"btn alt\" id=\"kp-again\" type=\"button\">🔄 Plan a different one</button><button class=\"btn alt\" id=\"kp-close\" type=\"button\">Close</button></div>";
    h+="<p class=\"kmsg\" id=\"edmsg\" aria-live=\"polite\">"+esc(KP.added)+"</p>";}
  else{
    h+="<h3>1. What do you want to play with?</h3><div class=\"kgrid\" role=\"group\" aria-label=\"What do you want to play with?\">"+KWHAT.map(function(w,i){
      return "<button type=\"button\" class=\"kt"+(KP.what===i?" on":"")+"\" data-kw=\""+i+"\" aria-pressed=\""+(KP.what===i)+"\"><span class=\"ke\" aria-hidden=\"true\">"+w[0]+"</span>"+kcap(w[1])+"</button>";}).join("")+"</div>";
    h+="<h3>2. How do you want to play?</h3><div class=\"kgrid\" role=\"group\" aria-label=\"How do you want to play?\">"+KHOW.map(function(w,i){
      return "<button type=\"button\" class=\"kt"+(KP.how===i?" on":"")+"\" data-kh=\""+i+"\" aria-pressed=\""+(KP.how===i)+"\"><span class=\"ke\" aria-hidden=\"true\">"+w[0]+"</span>"+w[1]+"</button>";}).join("")+"</div>";
    var ready=KP.what!=null&&KP.how!=null;
    h+="<div class=\"btns\"><button class=\"btn big\" id=\"kp-go\" type=\"button\""+(ready&&!KP.busy?"":" disabled")+">🌍 Plan our adventure!</button>"+
      "<button class=\"btn alt\" id=\"kp-stop\" type=\"button\""+(KP.busy?"":" hidden")+">Stop</button><button class=\"btn alt\" id=\"kp-close\" type=\"button\">Close</button></div>";
    h+="<p class=\"kmsg\" id=\"edmsg\" aria-live=\"polite\">"+(KP.busy?"<span class=\"kspin\" aria-hidden=\"true\">🌍</span> Planning your adventure…":ready?"Great choices! Press the big button.":"Pick one from each row!")+"</p>";}
  h+="<p class=\"note\">Grown-ups: the children choose, the AI plans it, and the usual safety checks run. Please read it over before class.</p></div>";
  return h;}
function kidsRender(){
  $("dbody").innerHTML=kidsHtml();
  $("kp-root").onclick=function(e){var t=e.target.closest&&e.target.closest("button");if(!t)return;
    if(t.dataset.kw!=null){if(KP.busy)return;KP.what=+t.dataset.kw;kidsRender();}
    else if(t.dataset.kh!=null){if(KP.busy)return;KP.how=+t.dataset.kh;kidsRender();}
    else if(t.id==="kp-go")kidsGo();
    else if(t.id==="kp-stop")stopAI();
    else if(t.id==="kp-add")kidsAdd();
    else if(t.id==="kp-say")kidsSay();
    else if(t.id==="kp-again"){kidsHush();KP.a=null;KP.added="";kidsRender();}
    else if(t.id==="kp-close")$("dlg").close();};}
function kidsOpen(){if(AI.busy){say("The AI is busy with another job. Try Kids Plan-It again in a moment.");return;}
  KP.open=true;KP.a=null;KP.added="";kidsRender();$("dlg").showModal();}
async function kidsGo(){
  if(AI.busy||KP.busy||KP.what==null||KP.how==null)return;
  var w=KWHAT[KP.what],hw=KHOW[KP.how],age=+$("age").value,slot=hw[2];
  var idea=w[1]+" (the children picked this themselves and want to "+hw[3]+"; make it exciting for them)";
  var th=scoreTheme(w[1],"auto")||fbTheme("auto"),a=null;
  AI.busy=true;AI.stop=false;AI.skip=false;KP.busy=true;busyUI(true);kidsRender();
  try{
    if($("eng").value!=="bank"){var eng=await untilCancel(ensureAI());
      if(eng.ok&&!AI.stop){AI.tag="🌍 Planning your adventure";var d=await genAct(idea,slot,th.t,age,weekTitles(V.wk),plan(V.wk).acts);
        if(d)a=makeAct(d,idea,age,"auto",slot,th.t);}}
    if(AI.stop&&!AI.skip){KP.busy=false;if(KP.open){kidsRender();$("edmsg").textContent="Stopped. Pick again whenever you like!";}return;}
    AI.stop=false;AI.skip=false;
    if(!a){var bd=bankAct(th.t,slot,age,w[1],null);a=toAct(bd,w[1],age,"auto",slot);a.theme=th.t;}
    a.month=th.m;a.kids=true;KP.a=a;KP.th=th;KP.busy=false;if(KP.open)kidsRender();
  }catch(e){KP.busy=false;if(KP.open){kidsRender();$("edmsg").textContent="Oops! "+(e&&e.message?e.message:e);}}
  finally{KP.busy=false;AI.tag="";AI.busy=false;busyUI(false);}}
function kidsAdd(){if(!KP.a||KP.added)return;var a=KP.a,r=place(a,KP.th.m),wm=(r&&r.m!=null?r.m:KP.th.m);
  save();render();KP.added="⭐ Yay! It’s on "+DAYS[r.day]+" in "+MN[wm]+".";
  say("🌍 The kids planned “"+a.title+"” ("+MN[wm]+" "+yearOf(wm)+" • "+DAYS[r.day]+", "+a.slot+"). Review it for safety before class.");kidsRender();}
function kidsSay(){if(!KP.a||!canSpeak())return;kidsHush();var a=KP.a;
  var u=new SpeechSynthesisUtterance(a.title+". "+a.summary+" Here is what we do. "+(a.steps||[]).map(function(s,i){return "Step "+(i+1)+". "+s;}).join(" "));
  u.rate=0.92;u.pitch=1.1;speechSynthesis.speak(u);}
function kidsHush(){try{if(canSpeak())speechSynthesis.cancel();}catch(e){}}
$("kp").onclick=kidsOpen;
$("dlg").addEventListener("close",function(){if(!KP.open)return;KP.open=false;kidsHush();if(KP.busy)stopAI();});
// Keep the Kids Plan-It button in step with the other planning buttons while the AI is working.
var __kidsBusy=busyUI;
busyUI=function(b){__kidsBusy(b);var k=$("kp");if(k)k.disabled=b;};
