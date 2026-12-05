(function(){
var $=function(i){return document.getElementById(i)};
var iso=function(d){var z=new Date(d.getTime()-d.getTimezoneOffset()*6e4);return z.toISOString().slice(0,10)};
var addDays=function(n){var d=new Date();d.setDate(d.getDate()+n);return iso(d)};
var TODAY=iso(new Date());
var KEY="focusflow-v1";
var S;
function seed(){return{tasks:[
{id:1,title:"Finish Biology worksheet",subject:"Biology",due:addDays(1),mins:20,pri:"High",done:false},
{id:2,title:"Mathematics homework",subject:"Maths",due:TODAY,mins:40,pri:"Medium",done:false},
{id:3,title:"Chemistry revision",subject:"Chemistry",due:addDays(2),mins:30,pri:"Medium",done:false},
{id:4,title:"English essay draft",subject:"English",due:addDays(4),mins:60,pri:"Low",done:false},
{id:5,title:"Physics practice questions",subject:"Physics",due:addDays(3),mins:45,pri:"Medium",done:false},
{id:6,title:"History chapter",subject:"History",due:addDays(5),mins:30,pri:"Low",done:false}],
doneByDay:{},focusByDay:{},streak:0,lastDay:"",next:7}}
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){S=null}
var DEF={name:"",theme:"auto",accent:"#b98af0",focusMin:25,hour12:true,dateFmt:"long",weekStart:1,goal:10,budget:180,showClock:true,splash:true};
if(!S||!S.tasks)S=seed();
S.set=Object.assign({},DEF,S.set||{});
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

var NAV=[["today","Today","M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.5 14.5L6 12l1.4-1.4 3.1 3.1 6.1-6.1L18 9z"],["planner","Planner","M7 2v2H4v18h16V4h-3V2h-2v2H9V2zM6 9h12v11H6z"],["tasks","Tasks","M4 4h16v16H4zm3 8l3 3 7-7-1.4-1.4L10 12.2 8.4 10.6z"],["focus","Focus","M12 3a9 9 0 1 0 9 9A7 7 0 0 1 12 3z"],["deadlines","Deadlines","M6 2h12v4l-4 6 4 6v4H6v-4l4-6-4-6z"],["progress","Progress","M4 20V10h4v10zm6 0V4h4v16zm6 0v-7h4v7z"],["recovery","Flow Recovery","M12 5V1L7 6l5 5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z"],["settings","Settings","M3 17v2h6v-2zM3 5v2h10V5zm10 16v-2h8v-2h-8v-2h-2v6zM7 9v2H3v2h4v2h2V9zm14 4v-2H11v2zm-6-4h2V7h4V5h-4V3h-2z"]];
var view="today";
function icon(p){return '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="'+p+'"/></svg>'}
function buildNav(){
$("nav").innerHTML=NAV.map(function(n){return '<button class="nav" data-go="'+n[0]+'" aria-current="'+(view===n[0])+'">'+icon(n[2])+n[1]+'</button>'}).join("");
$("bnav").innerHTML=NAV.filter(function(n){return["today","planner","focus","progress","recovery","settings"].indexOf(n[0])>-1}).map(function(n){return '<button data-go="'+n[0]+'" aria-current="'+(view===n[0])+'">'+icon(n[2])+(n[0]==="recovery"?"Recover":n[1])+'</button>'}).join("")}
document.addEventListener("click",function(e){var b=e.target.closest("[data-go]");if(b){view=b.getAttribute("data-go");location.hash=view;render()}});
function fromHash(){var h=location.hash.slice(1);if(NAV.some(function(n){return n[0]===h})){view=h;render()}}
window.addEventListener("hashchange",fromHash);

function fmtTime(t){var h,m;if(t instanceof Date){h=t.getHours();m=t.getMinutes()}else{var p=t.split(":");h=+p[0];m=+p[1]}var mm=(m<10?"0":"")+m;if(S.set.hour12===false)return(h<10?"0":"")+h+":"+mm;return((h+11)%12+1)+":"+mm+" "+(h<12?"AM":"PM")}
function fmtDate(d,full){var dt=new Date(d+"T00:00"),f=S.set.dateFmt;if(f==="iso")return d;if(f==="numeric")return dt.toLocaleDateString(undefined,{day:"2-digit",month:"2-digit",year:"numeric"});return dt.toLocaleDateString(undefined,full?{weekday:"long",day:"numeric",month:"long"}:{weekday:"short",day:"numeric",month:"short"})}
function tickClock(){var e=$("dt");if(!e)return;e.style.display=S.set.showClock===false?"none":"";e.textContent=fmtTime(new Date())+" · "+fmtDate(iso(new Date()),true)}
function toast(m){var t=$("toast");t.textContent=m;t.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(function(){t.classList.remove("on")},2800)}
function fmtMin(m){var h=Math.floor(m/60);return h?h+"h "+(m%60)+"m":m+"m"}
function dueLabel(d){if(d<TODAY)return'<span class="late">Overdue</span>';if(d===TODAY)return"Due today";if(d===addDays(1))return"Due tomorrow";return"Due "+fmtDate(d)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var W={High:0,Medium:1,Low:2};
function open_(){return S.tasks.filter(function(t){return!t.done}).sort(function(a,b){return a.due<b.due?-1:a.due>b.due?1:W[a.pri]-W[b.pri]})}

function taskRow(t){return '<div class="task'+(t.done?" done":"")+'"><input type="checkbox" data-id="'+t.id+'" aria-label="Mark done"'+(t.done?" checked":"")+'><div class="t"><span class="n">'+esc(t.title)+'</span><span class="meta"><span class="chip">'+esc(t.subject||"General")+'</span>'+dueLabel(t.due)+(t.time?' at '+fmtTime(t.time):'')+' · '+t.mins+' min · '+t.pri+'</span></div><button class="del" data-edit="'+t.id+'" aria-label="Edit task">✎</button><button class="del" data-del="'+t.id+'" aria-label="Delete task">×</button></div>'}

function render(){
buildNav();
if(view==="settings"&&!$("setCard").firstChild)buildSettings();
var hr=new Date().getHours();
$("greet").innerHTML=(hr<12?"Good morning":hr<18?"Good afternoon":"Good evening")+(S.set.name?", "+esc(S.set.name):"")+".<br>Let’s make today count.";
document.querySelectorAll(".view").forEach(function(el){el.classList.toggle("show",el.getAttribute("data-v").split(" ").indexOf(view)>-1)});
document.querySelector(".stats").style.display=document.querySelector(".stats").classList.contains("show")?"grid":"none";
var todays=S.tasks.filter(function(t){return t.due<=TODAY||view!=="today"});
var list=view==="today"?S.tasks.filter(function(t){return t.due<=TODAY&&!t.done||t.done&&S.doneToday&&0}).concat(S.tasks.filter(function(t){return t.done&&t.doneOn===TODAY})):view==="planner"?open_():S.tasks.slice().sort(function(a,b){return a.done-b.done||(a.due<b.due?-1:1)});
if(view==="today"&&list.length<3)list=list.concat(open_().filter(function(t){return list.indexOf(t)<0}).slice(0,4-list.length));
$("tHead").textContent=view==="today"?"Today’s tasks":view==="planner"?"Planner":"All tasks";
if(view==="planner"){var g={};list.forEach(function(t){(g[t.due]=g[t.due]||[]).push(t)});$("tasks").innerHTML=Object.keys(g).sort().map(function(d){return '<div class="meta" style="margin:10px 0 2px;font-weight:600">'+(d<TODAY?"Overdue":d===TODAY?"Today":fmtDate(d))+'</div>'+g[d].map(taskRow).join("")}).join("")||'<div class="empty">Nothing planned. Add a task to get started.</div>'}
else $("tasks").innerHTML=list.map(taskRow).join("")||'<div class="empty">No tasks yet. Add one to get started.</div>';

var o=open_(),n=o[0];
$("now").innerHTML=n?'<div><h2>What should I do now?</h2><h3>'+esc(n.title)+'</h3><p>'+dueLabel(n.due)+' · '+n.mins+' min · '+n.pri+' priority</p><p style="margin-top:6px">'+(n.due<=addDays(1)?"Your deadline is approaching, and this task fits your available time.":"This is your next most important task.")+'</p><span class="tag">Suggested for you</span></div><div class="acts"><button class="btn pur" id="nowGo" data-t="'+n.id+'">Start focus</button><button class="btn ghost" id="nowOther">Choose another task</button></div>':'<div><h2>All clear</h2><p>Every task is done. Add a new one to keep your streak going.</p></div>';

$("dl").innerHTML=o.slice(0,5).map(function(t){return '<li><span>'+esc(t.title)+'</span><span class="meta">'+dueLabel(t.due).replace("Due ","")+'</span></li>'}).join("")||'<li class="empty">No deadlines ahead.</li>';

var done=S.tasks.filter(function(t){return t.done&&t.doneOn===TODAY}).length;
var totalToday=S.tasks.filter(function(t){return t.due<=TODAY||t.doneOn===TODAY}).length;
$("sDone").textContent=done+"/"+Math.max(totalToday,done);
$("sFocus").textContent=fmtMin(Math.floor((S.focusByDay[TODAY]||0)/60));
$("sStreak").textContent=S.streak+" days";
var back=(new Date().getDay()-S.set.weekStart+7)%7;var wk=0;for(var i=0;i<7;i++)wk+=S.doneByDay[addDays(i-back)]||0;
$("sGoal").textContent=Math.min(100,Math.round(wk/S.set.goal*100))+"%";

var days=[],max=1;for(i=0;i<7;i++){var d=addDays(i-back);var v=S.doneByDay[d]||0;max=Math.max(max,v);days.push([d,v])}
$("bars").innerHTML=days.map(function(x){return '<div class="bar'+(x[0]===TODAY?" today":"")+'" title="'+x[1]+' done"><i style="height:'+Math.max(3,x[1]/max*100)+'%"></i><span>'+new Date(x[0]+"T00:00").toLocaleDateString(undefined,{weekday:"narrow"})+'</span></div>'}).join("")}

document.addEventListener("change",function(e){var id=e.target.getAttribute&&e.target.getAttribute("data-id");if(!id)return;
var t=S.tasks.filter(function(x){return x.id==id})[0];t.done=e.target.checked;
if(t.done){t.doneOn=TODAY;S.doneByDay[TODAY]=(S.doneByDay[TODAY]||0)+1;if(S.lastDay!==TODAY){var y=addDays(-1);S.streak=S.lastDay===y?S.streak+1:1;S.lastDay=TODAY}toast("Task completed. Nice work.")}
else{delete t.doneOn;S.doneByDay[TODAY]=Math.max(0,(S.doneByDay[TODAY]||1)-1)}
save();render()});
document.addEventListener("click",function(e){
var ed=e.target.getAttribute&&e.target.getAttribute("data-edit");if(ed)openDlg(S.tasks.filter(function(x){return x.id==ed})[0]);
var d=e.target.getAttribute&&e.target.getAttribute("data-del");
if(d){S.tasks=S.tasks.filter(function(x){return x.id!=d});save();render();toast("Task deleted.")}
if(e.target.id==="nowGo"){view="focus";location.hash="focus";render();startT();toast("Focus session started.")}
if(e.target.id==="nowOther"){var o=open_();if(o.length>1){var f=o.shift();S.tasks=S.tasks.filter(function(x){return x!==f});S.tasks.push(f);S.tasks.sort(function(a,b){return 0});save();render();toast("Showing the next task.")}}});

var dlg=$("dlg");
var editing=null;
function openDlg(t){editing=t||null;$("dTitle").textContent=t?"Edit task":"Add task";$("fT").value=t?t.title:"";$("fS").value=t?t.subject:"";$("fD").value=t?t.due:addDays(1);$("fTm").value=t&&t.time||"";$("fM").value=t?t.mins:25;$("fP").value=t?t.pri:"Medium";dlg.showModal();$("fT").focus()}
$("add").onclick=function(){openDlg()};
$("fC").onclick=function(){dlg.close()};
$("fOk").onclick=function(){var t=$("fT").value.trim();if(!t){$("fT").focus();return}
var o={title:t,subject:$("fS").value.trim(),due:$("fD").value||TODAY,time:$("fTm").value,mins:Math.max(5,+$("fM").value||25),pri:$("fP").value};
var wasEdit=!!editing;if(editing){Object.assign(editing,o)}else{o.id=S.next++;o.done=false;S.tasks.push(o)}
save();dlg.close();render();toast(wasEdit?"Task updated.":"Task added.")};

$("recover").onclick=function(){var late=open_().filter(function(t){return t.due<=TODAY});var budget=S.set.budget,left=0,moved=0;
open_().forEach(function(t){if(t.due<=TODAY){if(budget-t.mins>=0&&t.due===TODAY){budget-=t.mins}else{t.due=addDays(t.due<TODAY?1:1+Math.floor(left++/3));moved++}}});
var tm=open_().filter(function(t){return t.due===TODAY});
save();render();toast(late.length?(moved?moved+" task"+(moved>1?"s":"")+" rescheduled. ":"")+"Plan rebuilt for the time you have left.":"You’re on track. Nothing to recover.")};

var TOTAL=S.set.focusMin*60,rem=TOTAL,iv=null;
function paint(){var m=Math.floor(rem/60),s=rem%60;$("clock").textContent=(m<10?"0":"")+m+":"+(s<10?"0":"")+s;$("arc").setAttribute("stroke-dashoffset",251.3*(1-rem/TOTAL));document.title=iv?$("clock").textContent+" · FocusFlow":"FocusFlow"}
function startT(){if(iv)return;$("tLabel").textContent="Stay with it";iv=setInterval(function(){rem--;S.focusByDay[TODAY]=(S.focusByDay[TODAY]||0)+1;if(rem<=0){clearInterval(iv);iv=null;rem=TOTAL;$("tLabel").textContent="Session complete";toast("Focus session complete. Take a short break.");save()}if(rem%10===0)save();paint();$("sFocus").textContent=fmtMin(Math.floor(S.focusByDay[TODAY]/60))},1000);paint()}
$("tStart").onclick=startT;
$("tPause").onclick=function(){clearInterval(iv);iv=null;$("tLabel").textContent="Paused";save();paint()};
$("tReset").onclick=function(){clearInterval(iv);iv=null;rem=TOTAL;$("tLabel").textContent="Focus session";paint()};

var FIELDS=[["name","Your name","text"],["theme","Theme","sel",[["auto","Match my device"],["light","Light"],["dark","Dark"]]],["accent","Accent colour","color"],["focusMin","Focus session (minutes)","num",5,120],["hour12","Time format","sel",[["true","12-hour"],["false","24-hour"]]],["dateFmt","Date format","sel",[["long","Short (Tue, 3 Dec)"],["numeric","Numeric (03/12/2026)"],["iso","Year first (2026-12-03)"]]],["weekStart","Week starts on","sel",[["1","Monday"],["0","Sunday"],["6","Saturday"]]],["goal","Weekly goal (tasks)","num",1,100],["budget","Study time per day for recovery (minutes)","num",30,720],["showClock","Show date and time on the home screen","chk"],["splash","Show the logo intro when opening","chk"]];
var setEl=$("setCard");
function buildSettings(){var h='<h2>Settings</h2><div class="sf">';
FIELDS.forEach(function(f){var v=S.set[f[0]],id="s_"+f[0];
if(f[2]==="chk"){h+='<label class="chk"><input type="checkbox" data-k="'+f[0]+'"'+(v?" checked":"")+'>'+f[1]+'</label>';return}
h+='<div><label for="'+id+'">'+f[1]+'</label>';
if(f[2]==="sel")h+='<select id="'+id+'" data-k="'+f[0]+'">'+f[3].map(function(o){return'<option value="'+o[0]+'"'+(String(v)===o[0]?" selected":"")+'>'+o[1]+'</option>'}).join("")+'</select>';
else if(f[2]==="num")h+='<input type="number" id="'+id+'" data-k="'+f[0]+'" min="'+f[3]+'" max="'+f[4]+'" value="'+v+'">';
else h+='<input type="'+(f[2]==="color"?"color":"text")+'" id="'+id+'" data-k="'+f[0]+'" value="'+esc(v)+'">';
h+='</div>'});
h+='</div><div class="row" style="justify-content:flex-start;margin-top:14px">'+["#b98af0","#6fb7ff","#ff8fab","#5fd4a0","#ffb347"].map(function(c){return'<button class="btn sm" style="background:'+c+';width:32px;height:32px;padding:0;border-radius:50%" data-acc="'+c+'" aria-label="Use accent '+c+'"></button>'}).join("")+'</div><div style="margin-top:18px"><button class="btn ghost sm" id="resetAll">Reset all data</button></div>';
setEl.innerHTML=h}
function applySettings(){var st=S.set,r=document.documentElement;
if(st.theme==="auto")r.removeAttribute("data-theme");else r.setAttribute("data-theme",st.theme);
var c=st.accent||"#b98af0",n=parseInt(c.slice(1),16),R=n>>16,G=(n>>8)&255,B=n&255;
r.style.setProperty("--pur",c);r.style.setProperty("--pur-d","rgb("+Math.round(R*.65)+","+Math.round(G*.65)+","+Math.round(B*.65)+")");r.style.setProperty("--pur-l","rgba("+R+","+G+","+B+",.18)");r.style.setProperty("--on-pur",(.299*R+.587*G+.114*B)>150?"#17131f":"#fff");
TOTAL=st.focusMin*60;if(!iv)rem=TOTAL;else if(rem>TOTAL)rem=TOTAL;paint();tickClock()}
setEl.addEventListener("input",function(e){var k=e.target.getAttribute("data-k");if(!k)return;var f=FIELDS.filter(function(x){return x[0]===k})[0],v;
if(e.target.type==="checkbox")v=e.target.checked;
else if(f[2]==="num"){v=+e.target.value;if(!(v>=f[3]))return;v=Math.min(f[4],v)}
else if(k==="hour12")v=e.target.value==="true";
else if(k==="weekStart")v=+e.target.value;
else v=e.target.value;
S.set[k]=v;save();applySettings();render()});
setEl.addEventListener("click",function(e){var a=e.target.getAttribute("data-acc");
if(a){S.set.accent=a;save();applySettings();var ci=setEl.querySelector('[data-k="accent"]');if(ci)ci.value=a;render()}
if(e.target.id==="resetAll"){if(!e.target.getAttribute("data-c")){e.target.setAttribute("data-c","1");e.target.textContent="Tap again to erase everything";return}
try{localStorage.removeItem(KEY)}catch(x){}location.reload()}});
applySettings();fromHash();render();paint();tickClock();setInterval(tickClock,1000);
var sp=$("splash");
function hideSplash(){if(!sp)return;sp.classList.add("out");var s=sp;sp=null;setTimeout(function(){s.remove()},600)}
if(S.set.splash===false){sp.remove();sp=null}else{sp.addEventListener("click",hideSplash);setTimeout(hideSplash,2200)}
})();
