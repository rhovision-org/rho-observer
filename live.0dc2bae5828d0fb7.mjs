const ENDPOINT = "https://testnet.rhobot.net/observer/v1/observation";
const MAX_AGE_MS = 30_000;
const height = x => Number.isSafeInteger(x) && x >= 0;
const token = x => typeof x === "string" && x.length > 0 && x.length <= 160;
const hash = x => typeof x === "string" && /^[0-9a-fA-F]{64}$/.test(x);
export function parseObservation(x, now = Date.now()) {
  if (x?.schema_version !== 1 || !Array.isArray(x.observations) || x.observations.length < 1 ||
      x.observations.length > 32 || !height(x.observed_at_ms) || !height(x.completed_at_ms) ||
      x.completed_at_ms < x.observed_at_ms || x.completed_at_ms > now + 5_000) throw new Error("Unsupported or inconsistent report");
  const seen = new Set();
  const rows = x.observations.map(r => {
    if (!r || !token(r.node) || seen.has(r.node) || typeof r.reachable !== "boolean") throw new Error("Invalid source row");
    seen.add(r.node);
    const comparable = r.reachable && token(r.network_id) && token(r.shard_id) &&
      height(r.finalized_block) && hash(r.finalized_hash) && r.error === null;
    return {node:r.node,reachable:r.reachable,latest:height(r.latest_block)?r.latest_block:null,
      finalized:comparable?r.finalized_block:null,hash:comparable?r.finalized_hash.toLowerCase():null,
      network:comparable?r.network_id:null,shard:comparable?r.shard_id:null,comparable};
  }).sort((a,b)=>a.node.localeCompare(b.node));
  const reachable=rows.filter(r=>r.reachable).length;
  const comparable=rows.filter(r=>r.comparable);
  const keys=new Set(comparable.map(r=>JSON.stringify([r.network,r.shard,r.finalized,r.hash])));
  const fresh=now-x.observed_at_ms<=MAX_AGE_MS;
  const allAgree=rows.length>=2 && comparable.length===rows.length && keys.size===1;
  return {rows,reachable,comparable:comparable.length,allAgree,fresh,observed:x.observed_at_ms};
}
if (typeof document !== "undefined") {
  const el=id=>document.getElementById(id);
  let current=null, inFlight=false;
  const setText=(id,text)=>{el(id).textContent=text};
  function render(r) {
    current=r;
    setText("live-tag",r.fresh?"LIVE REPORT":"OLD REPORT");
    el("live-panel").dataset.state=r.fresh?"fresh":"old";
    setText("live-coverage",r.reachable+" / "+r.rows.length);
    setText("live-comparable",r.comparable+" / "+r.rows.length);
    setText("live-result",!r.fresh?"Old sample":r.allAgree?"All reported identities match":"Not unanimous");
    setText("live-time",new Date(r.observed).toISOString().replace("T"," ").replace("Z"," UTC"));
    el("live-time").dateTime=new Date(r.observed).toISOString();
    const tbody=el("live-rows");tbody.replaceChildren();
    for(const row of r.rows) {
      const tr=document.createElement("tr");
      for(const value of [row.node,!row.reachable?"Unreachable":row.comparable?"Comparable":"Incomplete",
        row.latest??"—",row.finalized??"—",row.hash?row.hash.slice(0,12)+"…":"—"]) {
        const td=document.createElement("td");td.textContent=value;tr.append(td);
      }
      if(row.hash)tr.lastElementChild.title=row.hash;
      tbody.append(tr);
    }
    setText("live-message",r.fresh?"Read-only report from the hosted Observer. This view does not select an application read anchor.":"The source report is older than 30 seconds. Refresh before relying on it.");
  }
  async function refresh() {
    if(inFlight)return;inFlight=true;el("live-refresh").disabled=true;
    setText("live-tag","CHECKING");
    try {
      const response=await fetch(ENDPOINT,{method:"GET",cache:"no-store",credentials:"omit",redirect:"error",signal:AbortSignal.timeout(8000)});
      if(!response.ok)throw new Error("HTTP "+response.status);
      render(parseObservation(await response.json()));
    } catch {
      el("live-panel").dataset.state="unavailable";
      setText("live-tag","UNAVAILABLE");
      setText("live-result","Report unavailable");
      setText("live-coverage","—");setText("live-comparable","—");
      setText("live-time","—");el("live-time").removeAttribute("datetime");
      el("live-rows").replaceChildren();current=null;
      setText("live-message","Could not retrieve a current report. The examples below remain independent.");
    } finally {inFlight=false;el("live-refresh").disabled=false;}
  }
  el("live-refresh").addEventListener("click",refresh);
  setInterval(()=>{if(current?.fresh&&Date.now()-current.observed>MAX_AGE_MS){render({...current,fresh:false});}},1000);
  // Refresh the existing cached Observer report; never poll the underlying nodes from the page.
  setInterval(()=>{if(document.visibilityState==="visible")refresh();},15000);
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")refresh();});
  refresh();
}
