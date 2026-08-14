const API = "http://127.0.0.1:8000";

const demo = {
  trains: [
    {id:"RM101",name:"Chennai Express",origin:"Chennai",destination:"Bengaluru",section:"S-01",delay:4,priority:"Express",status:"Minor Delay",progress:67,platform:"P4"},
    {id:"RM205",name:"Kaveri Passenger",origin:"Chennai",destination:"Villupuram",section:"S-01",delay:2,priority:"Passenger",status:"On Time",progress:48,platform:"P2"},
    {id:"RM310",name:"Dakshin Freight",origin:"Villupuram",destination:"Madurai",section:"S-02",delay:13,priority:"Freight",status:"Delayed",progress:55,platform:"L1"},
    {id:"RM412",name:"Intercity Express",origin:"Bengaluru",destination:"Chennai",section:"S-01",delay:11,priority:"Express",status:"Delayed",progress:74,platform:"P5"},
    {id:"RM520",name:"Vaigai Passenger",origin:"Madurai",destination:"Tirunelveli",section:"S-03",delay:0,priority:"Passenger",status:"On Time",progress:29,platform:"P1"},
    {id:"RM611",name:"Bharat Bulk Freight",origin:"Hyderabad",destination:"Chennai",section:"S-04",delay:6,priority:"Freight",status:"Minor Delay",progress:62,platform:"L2"},
    {id:"RM708",name:"Deccan Superfast",origin:"Hyderabad",destination:"Mumbai",section:"S-04",delay:3,priority:"Express",status:"Minor Delay",progress:51,platform:"P3"}
  ]
};

let network = demo;
let lastRecommendation = null;

function $(id){return document.getElementById(id)}

function tick(){
  $("clock").textContent = new Date().toLocaleTimeString("en-IN",{hour12:false});
}
setInterval(tick,1000); tick();

function statusBadge(t){
  if(t.delay <= 2) return `<span class="status-badge good">ON TIME</span>`;
  if(t.delay <= 10) return `<span class="status-badge warn">MINOR DELAY</span>`;
  return `<span class="status-badge bad">DELAYED</span>`;
}

function render(){
  const trains = network.trains;
  $("kpiTrains").textContent = String(trains.length).padStart(2,"0");
  const onTime = Math.round(trains.filter(t=>t.delay<=2).length/trains.length*100);
  $("kpiOnTime").textContent = onTime + "%";
  $("kpiConflicts").textContent = trains.filter(t=>t.delay>=10).length;
  const maxDelay = Math.max(...trains.map(t=>t.delay));
  $("kpiImpact").textContent = maxDelay>=20 ? "HIGH" : maxDelay>=10 ? "MEDIUM" : "LOW";

  $("trainSelect").innerHTML = trains.map(t=>`<option value="${t.id}">${t.id} — ${t.name}</option>`).join("");

  $("trainBoard").innerHTML = trains.map(t=>`
    <div class="train-card">
      <div><div class="train-id">${t.id}</div><div class="train-name">${t.name}</div></div>
      <div>
        <div class="route-line">${t.origin} → ${t.destination} · ${t.section}</div>
        <div class="progress"><span style="width:${t.progress}%"></span></div>
      </div>
      <div class="delay ${t.delay>=10?"red":t.delay>2?"yellow":""}">${t.delay} min</div>
      ${statusBadge(t)}
    </div>`).join("");

  const conflicts = trains.filter(t=>t.delay>=10);
  $("conflictList").innerHTML = conflicts.length ? conflicts.map(t=>`
    <div class="conflict">
      <b><span class="sev ${t.delay>=20?"high":"med"}">${t.delay>=20?"HIGH":"MED"}</span>${t.section} • ${t.id}</b>
      <small>${t.name} is carrying ${t.delay} min delay. RailMind flags downstream sequencing risk.</small>
    </div>`).join("") :
    `<div class="conflict"><b>No active conflict.</b><small>RailMind is monitoring section dependencies.</small></div>`;
}

async function runSimulation(){
  const train_id = $("trainSelect").value;
  const additional_delay = Number($("delayInput").value);
  const scenario = $("scenarioSelect").value;

  $("simulateBtn").textContent = "⟳ ANALYSING NETWORK…";
  try{
    const res = await fetch(`${API}/api/simulate`,{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({train_id,additional_delay,scenario})
    });
    if(!res.ok) throw new Error("backend unavailable");
    const data = await res.json();
    applyResult(data);
  }catch{
    // Standalone mode so the prototype still demos without a running backend.
    applyLocalSimulation(train_id,additional_delay,scenario);
  } finally {
    $("simulateBtn").textContent = "⚡ Run AI Ripple Simulation";
  }
}

function applyLocalSimulation(train_id,extra,scenario){
  const trains = JSON.parse(JSON.stringify(network.trains));
  const target = trains.find(t=>t.id===train_id);
  if(!target) return;
  if(scenario==="signal") extra=Math.max(extra,7);
  if(scenario==="platform") extra=Math.max(extra,5);
  if(scenario==="weather") extra=Math.max(extra,12);
  target.delay += extra;
  target.status = target.delay>=20?"Critical":target.delay>=10?"Delayed":target.delay>2?"Minor Delay":"On Time";
  const affected = new Set([target.section]);
  const ripple=[];
  for(const t of trains){
    if(t.id===target.id) continue;
    if(t.section===target.section || t.origin===target.destination || t.destination===target.origin){
      const add=Math.max(2,Math.round(extra*0.3));
      t.delay += add;
      t.status = t.delay>=20?"Critical":t.delay>=10?"Delayed":t.delay>2?"Minor Delay":"On Time";
      affected.add(t.section);
      ripple.push({train_id:t.id,added_delay:add,reason:"connected traffic dependency"});
    }
  }
  const score=Math.min(100,Math.round(target.delay*(target.priority==="Express"?1.25:target.priority==="Passenger"?1.1:target.priority==="Freight"?.85:1)));
  const conflicts=[...affected].map(section=>{
    const g=trains.filter(t=>t.section===section && t.delay>=10);
    if(g.length>=2) return {section,severity:"HIGH",trains:g.map(t=>t.id),message:"Two or more delayed movements compete for the same controlled section."};
    if(g.length===1) return {section,severity:"MEDIUM",trains:g.map(t=>t.id),message:"Delayed movement may propagate into the next control window."};
    return null;
  }).filter(Boolean);

  const high=score>=70 || conflicts.some(c=>c.severity==="HIGH");
  const mid=score>=40;
  const rec = {
    train_id:target.id,
    action:high ? "Hold the lower-priority movement and resequence the crossing at the next control point." :
      mid ? "Adjust the next signal window and protect the conflicting path." :
      "Maintain the current plan and monitor the section.",
    why: high ? "The predicted ripple reaches a high-impact zone and creates a sequencing conflict." :
      mid ? "The network is still recoverable, but the delay is likely to propagate." :
      "The predicted network impact remains low.",
    impact_score:score,
    confidence: high?91:mid?84:94,
    affected_sections:[...affected]
  };
  applyResult({trains,affected_sections:[...affected],ripple,conflicts,recommendation:rec});
}

function applyResult(data){
  network = {trains:data.trains};
  lastRecommendation = data.recommendation;
  render();
  const score=data.recommendation.impact_score;
  $("impactValue").textContent=score+"/100";
  $("impactBar").style.width = Math.max(4,score)+"%";
  $("affectedSections").textContent = "Affected: " + data.affected_sections.join(", ");
  $("confidence").textContent = "Confidence " + data.recommendation.confidence + "%";
  $("recommendText").textContent = data.recommendation.action;
  $("whyText").textContent = "Why this action? " + data.recommendation.why;
  $("approveBtn").disabled=false;

  // visual emphasis on the map
  document.querySelectorAll(".route-active path").forEach(p=>p.style.strokeWidth="4");
  $("updated").textContent = "Updated " + new Date().toLocaleTimeString("en-IN",{hour12:false});
}

$("simulateBtn").addEventListener("click",runSimulation);
$("approveBtn").addEventListener("click",async ()=>{
  if(!lastRecommendation) return;
  try{
    await fetch(`${API}/api/approve`,{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({train_id:lastRecommendation.train_id,action:lastRecommendation.action,approved:true})
    });
  }catch{}
  $("approveBtn").textContent="✓ Action approved for demo";
  $("approveBtn").disabled=true;
});

render();
