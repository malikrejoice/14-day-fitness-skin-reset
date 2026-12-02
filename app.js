const groups = [
 {name:"Movement",icon:"🏃",tasks:[
  ["Warm up for 8 minutes","Easy marching, shoulder rolls and hip circles."],
  ["Complete today's workout","Follow the workout listed for this day."],
  ["Cool down and stretch for 5 minutes","Breathe normally; do not force stretches."]
 ]},
 {name:"Food & hydration",icon:"🥗",tasks:[
  ["Eat a balanced breakfast","Include protein where possible: eggs, curd, dal or pesarattu."],
  ["Have a fruit or nourishing snack","Choose a whole fruit, roasted chana or curd."],
  ["Eat a balanced lunch","Rice/roti + dal or other protein + vegetables."],
  ["Have a sensible evening snack","Avoid skipping meals to compensate."],
  ["Eat a balanced dinner","Include vegetables and a protein source."],
  ["Drink water regularly","Use your usual water bottle as a reminder; needs vary."]
 ]},
 {name:"Skincare",icon:"🧴",tasks:[
  ["Morning: gentle cleanse","Use a mild cleanser; avoid scrubbing."],
  ["Morning: moisturiser","Apply a light, non-comedogenic moisturiser."],
  ["Morning: sunscreen SPF 30–50","Use broad-spectrum sunscreen; reapply outdoors."],
  ["Night: gently cleanse","Cleanse after the day and after sweating."],
  ["Night: moisturise","Apply a comfortable, lightweight moisturiser."]
 ]},
 {name:"Recovery & sleep",icon:"🌙",tasks:[
  ["Take a short movement break","Stand, stretch or walk briefly during the day."],
  ["Aim for a regular bedtime","Allow enough time for 7–9 hours of sleep if adult."]
 ]}
];
const workouts = [
 ["Full-body strength","Squats 3×10–15 · wall/knee push-ups 3×6–10 · glute bridges 3×12–15 · bird dogs 2×10/side · easy walk 10 min."],
 ["Core & walking","Dead bugs 3×10 · reverse crunches 2×10 (or heel taps) · side plank 2×15–20 sec/side · brisk walk 20 min."],
 ["Low-impact cardio","Brisk walk or indoor march 25 min · step-ups 2×10/leg (optional) · mobility 10 min."],
 ["Strength","Squats 3×10–15 · reverse lunges 2×8/leg (or sit-to-stand) · wall push-ups 3×8–12 · glute bridges 3×12."],
 ["Core & conditioning","Bird dogs 3×10/side · dead bugs 2×10 · standing knee raises 2×12/side · walk 20 min."],
 ["Active recovery","Easy walk 25–30 min · gentle yoga/mobility 15 min."],
 ["Recovery day","Easy walk 15–20 min if comfortable · gentle mobility and rest."]
];
const titles=["Build your base","Core & control","Move and breathe","Strength day","Core & steady pace","Active recovery","Rest and reset"];
const key="fitSkin14-v1";
let data=JSON.parse(localStorage.getItem(key)||"{}");
let selected=Number(data.selected||1);
const $=id=>document.getElementById(id);
function programDay(){const start=data.startDate?new Date(data.startDate):null;if(!start)return 1;const today=new Date();today.setHours(0,0,0,0);start.setHours(0,0,0,0);return Math.min(14,Math.max(1,Math.floor((today-start)/86400000)+1))}
const totalTasks=groups.reduce((n,g)=>n+g.tasks.length,0);
function dayData(d){return data.days?.[d]||{checks:{},note:""}}
function save(){localStorage.setItem(key,JSON.stringify(data))}
function tasksForDay(d){
 let w=(d-1)%7, list=groups.map(g=>({name:g.name,icon:g.icon,tasks:g.tasks.map(t=>[...t])}));
 list[0].tasks[1][0]=workouts[w][0]+": "+workouts[w][1];
 if(w===5) list[0].tasks[1][0]="Active recovery: "+workouts[w][1];
 if(w===6) list[0].tasks[1][0]="Recovery day: "+workouts[w][1];
 if(d>7) list[0].tasks[1][0]+=" (Week 2: repeat with a little more only if you feel recovered.)";
 return list;
}
function counts(d){let c=dayData(d).checks;let n=0;tasksForDay(d).forEach((g,gi)=>g.tasks.forEach((t,ti)=>{if(c[gi+"-"+ti])n++}));return [n,totalTasks]}
function renderDays(){
 $("dayGrid").innerHTML="";
 for(let d=1;d<=14;d++){let [n,t]=counts(d),b=document.createElement("button");b.className="day"+(d===selected?" active":"")+(n===t?" complete":"");b.innerHTML=`<b>${String(d).padStart(2,"0")}${n===t?'<span class="dot"></span>':''}</b><small>Day ${d}</small>`;b.onclick=()=>{selected=d;render()};$("dayGrid").appendChild(b)}
}
function renderTracker(){
 const [done,total]=counts(selected),pct=Math.round(done/total*100);
 $("dayEyebrow").textContent=`DAY ${selected} OF 14`;
 $("dayTitle").textContent=titles[(selected-1)%7];
 $("daySubtitle").textContent=selected<=7?"Build a steady, manageable routine":"Repeat the routine gently; progress only if recovery feels good";
 $("dayCount").textContent=`${done}/${total}`;$("dayBar").style.width=pct+"%";
 $("notesInput").value=dayData(selected).note||"";
 $("taskGroups").innerHTML="";
 tasksForDay(selected).forEach((g,gi)=>{
  let section=document.createElement("section");section.className="group";let h=document.createElement("h3");h.innerHTML=`<span>${g.icon}</span>${g.name}`;section.appendChild(h);
  g.tasks.forEach((task,ti)=>{let id=`${selected}-${gi}-${ti}`,checked=!!dayData(selected).checks[gi+"-"+ti],item=document.createElement("div");item.className="task"+(checked?" done":"");item.innerHTML=`<input type="checkbox" id="${id}" ${checked?"checked":""}><label for="${id}">${task[0]}<small>${task[1]}</small></label>${gi===0&&ti===1?'<span class="tag">Today</span>':''}`;item.querySelector("input").onchange=e=>{let dd=dayData(selected);dd.checks[gi+"-"+ti]=e.target.checked;data.days={...(data.days||{}),[selected]:dd};save();render()};section.appendChild(item)});
  $("taskGroups").appendChild(section)
 });
}
function renderStats(){
 let done=0,complete=0;for(let d=1;d<=14;d++){let [n,t]=counts(d);done+=n;if(n===t)complete++}
 $("totalDone").textContent=done;$("daysDone").textContent=complete+"/14";
 let streak=0;for(let d=14;d>=1;d--){if(counts(d)[0]===totalTasks)streak++;else break}$("streak").textContent=streak;
 let [n,t]=counts(selected),pct=Math.round(n/t*100);$("todayPct").textContent=pct+"%";$("todayRing").style.background=`conic-gradient(#e6c994 ${pct*3.6}deg,#ffffff22 0deg)`;
 let overall=Math.round(done/(totalTasks*14)*100);$("overallPct").textContent=overall+"%";$("overallBar").style.width=overall+"%";
 $("miniBars").innerHTML="";for(let d=1;d<=14;d++){let [a,b]=counts(d),p=Math.round(a/b*100),el=document.createElement("div");el.className="mini-bar";el.innerHTML=`<i><b style="width:${p}%"></b></i><small>${d}</small>`;$("miniBars").appendChild(el)}
}
function render(){renderDays();renderTracker();renderStats();$("dateLabel").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})}
$("notesInput").addEventListener("input",e=>{let dd=dayData(selected);dd.note=e.target.value;data.days={...(data.days||{}),[selected]:dd};save()});
$("clearDay").onclick=()=>{if(confirm("Reset all checkmarks and notes for this day?")){if(data.days)delete data.days[selected];save();render()}};
$("todayBtn").onclick=()=>{selected=programDay();render();document.getElementById("tracker").scrollIntoView({behavior:"smooth"});};
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
let deferredPrompt;$("installBtn").hidden=true;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("installBtn").hidden=false});
$("installBtn").onclick=async()=>{if(deferredPrompt){deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$("installBtn").hidden=true}};
if(!data.startDate){data.startDate=new Date().toISOString().slice(0,10);save()}
render();
