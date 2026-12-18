const QUESTIONS=[
"Little interest or pleasure in doing things",
"Feeling down, depressed, or hopeless",
"Trouble falling or staying asleep, or sleeping too much",
"Feeling tired or having little energy",
"Poor appetite or overeating",
"Feeling bad about yourself — or that you are a failure or have let yourself or your family down",
"Trouble concentrating on things, such as reading the newspaper or watching television",
"Moving or speaking so slowly that other people could have noticed? Or the opposite — being so fidgety or restless that you have been moving around a lot more than usual",
"Thoughts that you would be better off dead or of hurting yourself in some way"
];
const OPTIONS=["Not at all","Several days","More than half the days","Nearly every day"];
const KEY="moodGoose_v1";
let state=load();
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{entries:[],items:[]}}catch{return{entries:[],items:[]}}}
function persist(){localStorage.setItem(KEY,JSON.stringify(state))}
function today(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}
function pretty(s){return new Date(s+"T12:00:00").toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})}
function tier(n){return n<=4?["Minimal","green"]:n<=9?["Mild","yellow"]:n<=14?["Moderate","orange"]:n<=19?["Moderately severe","coral"]:["Severe","red"]}
document.getElementById("today").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"});
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".tab,.panel").forEach(x=>x.classList.remove("active"));b.classList.add("active");document.getElementById(b.dataset.tab).classList.add("active");if(b.dataset.tab==="trends")renderTrends();if(b.dataset.tab==="extras")renderItems()}));
function renderForm(){
 const prior=state.entries.find(e=>e.date===today());
 document.getElementById("phqForm").innerHTML=QUESTIONS.map((q,i)=>`<div class="question"><div class="qtop"><span class="num">${i+1}</span><div class="qtext">${q}</div></div><div class="answers">${OPTIONS.map((o,v)=>`<label class="answer"><input type="radio" name="q${i}" value="${v}" ${prior&&prior.answers[i]===v?"checked":""}><span>${o}</span></label>`).join("")}</div></div>`).join("");
 document.getElementById("extraForm").innerHTML=state.items.filter(x=>!x.archived).map(item=>{let val=prior?.extras?.[item.id]??"";return `<label class="extra-row"><span>${esc(item.name)}</span><select data-extra="${item.id}"><option value="">Skip today</option>${["No","A little","Some","A lot"].map((x,i)=>`<option value="${i}" ${String(i)===String(val)? "selected":""}>${x}</option>`).join("")}</select></label>`}).join("")||'<p class="empty">No extra items yet. Add some in “My items” whenever you like.</p>';
 document.getElementById("savedMsg").textContent=prior?"You’ve already saved today. Saving again will update today’s entry.":"";
}
document.getElementById("saveBtn").onclick=()=>{
 let answers=QUESTIONS.map((_,i)=>{let x=document.querySelector(`input[name=q${i}]:checked`);return x?Number(x.value):null});
 if(answers.some(x=>x===null)){document.getElementById("savedMsg").textContent="Please answer all 9 questions before saving.";return}
 let extras={};document.querySelectorAll("[data-extra]").forEach(s=>{if(s.value!=="")extras[s.dataset.extra]=Number(s.value)});
 let entry={date:today(),answers,score:answers.reduce((a,b)=>a+b,0),extras};
 let idx=state.entries.findIndex(e=>e.date===today());if(idx>=0)state.entries[idx]=entry;else state.entries.push(entry);
 state.entries.sort((a,b)=>a.date.localeCompare(b.date));persist();
 document.getElementById("savedMsg").textContent="Saved. Thanks for checking in. 🪿";
 let box=document.getElementById("safetyBox");if(answers[8]>0){box.classList.remove("hidden");box.innerHTML="<strong>We’re glad you told us.</strong> An answer other than “Not at all” on question 9 deserves care and support. Consider telling someone you trust or contacting a healthcare professional today. If you may act on these thoughts or are in immediate danger, call emergency services. In the U.S. or Canada, call or text 988."}else box.classList.add("hidden");
 renderTrends();
};
function renderTrends(){
 let es=state.entries;let avg=es.length?(es.reduce((a,e)=>a+e.score,0)/es.length).toFixed(1):"—";let latest=es.at(-1);
 document.getElementById("stats").innerHTML=`<div class="stat"><strong>${es.length}</strong><span>Check-ins saved</span></div><div class="stat"><strong>${latest?latest.score:"—"}</strong><span>Latest PHQ-9</span></div><div class="stat"><strong>${avg}</strong><span>Average score</span></div>`;
 const chart=document.getElementById("chart");
 if(!es.length){chart.innerHTML='<p class="empty">Your chart will appear after your first saved check-in.</p>'}else{
 let W=700,H=190,L=35,R=12,T=12,B=30,plotW=W-L-R,plotH=H-T-B;
 let y=v=>T+plotH-(v/27)*plotH,x=i=>L+(es.length===1?plotW/2:i*plotW/(es.length-1));
 let grid=[0,5,10,15,20,27].map(v=>`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="#e8efeb"/><text x="5" y="${y(v)+4}" font-size="10" fill="#8aa098">${v}</text>`).join("");
 let pts=es.map((e,i)=>`${x(i)},${y(e.score)}`).join(" ");
 let circles=es.map((e,i)=>`<circle cx="${x(i)}" cy="${y(e.score)}" r="5" fill="${({green:"#77b98e",yellow:"#e7c95f",orange:"#e9a15e",coral:"#e58b78",red:"#d66c79"})[tier(e.score)[1]]}"><title>${pretty(e.date)}: ${e.score}</title></circle>`).join("");
 chart.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="PHQ-9 score chart">${grid}<polyline points="${pts}" fill="none" stroke="#4b9a84" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${circles}<text x="${L}" y="${H-5}" font-size="10" fill="#8aa098">${pretty(es[0].date)}</text><text x="${W-R}" y="${H-5}" text-anchor="end" font-size="10" fill="#8aa098">${pretty(es.at(-1).date)}</text></svg>`;
 }
 document.getElementById("history").innerHTML=es.length?es.slice().reverse().map(e=>`<div class="history-row"><span>${pretty(e.date)}</span><span><span class="tag ${tier(e.score)[1]}">${tier(e.score)[0]}</span><b class="score ${tier(e.score)[1]}">${e.score}/27</b></span></div>`).join(""):'<p class="empty">No saved entries yet.</p>';
 let active=state.items.filter(i=>!i.archived);
 document.getElementById("extraTrends").innerHTML=active.length?active.map(item=>{let vals=es.filter(e=>e.extras&&e.extras[item.id]!==undefined);let names=["No","A little","Some","A lot"];return `<div class="history-row"><span>${esc(item.name)}</span><b>${vals.length?vals.map(e=>names[e.extras[item.id]]).join(" · "):"No data yet"}</b></div>`}).join(""):'<p class="empty">Add optional items to track them here.</p>';
}
document.getElementById("addExtra").onsubmit=e=>{e.preventDefault();let name=document.getElementById("extraName").value.trim();if(!name)return;state.items.push({id:"i"+Date.now(),name,archived:false});persist();document.getElementById("extraName").value="";renderItems();renderForm()};
function renderItems(){let box=document.getElementById("extraList");box.innerHTML="<h3>Current and archived items</h3>"+(state.items.length?state.items.map(i=>`<div class="item-manage"><span>${esc(i.name)} ${i.archived?'<em class="muted">(archived)</em>':""}</span><button data-toggle="${i.id}">${i.archived?"Restore":"Archive"}</button></div>`).join(""):'<p class="empty">No items yet. Add one above.</p>');box.querySelectorAll("[data-toggle]").forEach(b=>b.onclick=()=>{let i=state.items.find(x=>x.id===b.dataset.toggle);i.archived=!i.archived;persist();renderItems();renderForm();renderTrends()})}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
document.getElementById("exportBtn").onclick=()=>{let blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});let a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`mood-goose-backup-${today()}.json`;a.click();URL.revokeObjectURL(a.href)};
document.getElementById("importFile").onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let d=JSON.parse(await f.text());if(!Array.isArray(d.entries)||!Array.isArray(d.items))throw Error();if(confirm("Replace the data currently saved in this browser with this backup?")){state=d;persist();renderForm();renderItems();renderTrends();alert("Backup restored.")}}catch{alert("That file doesn’t look like a Mood Goose backup.")}e.target.value=""};
document.getElementById("resetBtn").onclick=()=>{if(confirm("Permanently delete all Mood Goose entries and custom items from this browser?")){state={entries:[],items:[]};persist();renderForm();renderItems();renderTrends();alert("Local data cleared.")}};
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
renderForm();renderItems();renderTrends();
