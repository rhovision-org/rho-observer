// All scenarios are illustrative fixtures, not requests to an Observer service.
export const fixtures = Object.freeze({
  missing: {reports:[["842","Identity α"],["842","Identity α"],["Missing","No report","absent"]],fresh:true,kind:"insufficient_sources",coverage:"2 / 3",reason:"Two comparable sources agree, but one configured source is missing."},
  same: {reports:[["842","Identity α"],["842","Identity α"],["842","Identity α"]],fresh:true,kind:"unanimous_reports",coverage:"3 / 3",anchor:842,reason:"All three fresh reports identify the same finalized block, network and shard."},
  ancestry: {reports:[["842","Identity α"],["842","Identity α"],["841","Identity β"]],fresh:true,kind:"verified_ancestry",coverage:"3 / 3",anchor:841,reason:"The fixture includes one verified justification path through every reported identity, from 842 to 841."},
  stale: {reports:[["842","Identity α"],["842","Identity α"],["842","Identity α"]],fresh:false,kind:"stale",coverage:"3 / 3",reason:"All reports agree, but the sample exceeded its freshness threshold."},
  conflict: {reports:[["842","Identity α"],["842","Identity α"],["842","Identity γ","conflicting"]],fresh:true,kind:"conflicting",coverage:"3 / 3",reason:"Equal heights do not mean equal identities. The third report conflicts with the others."},
  unresolved: {reports:[["842","Identity α"],["842","Identity α"],["841","Identity β"]],fresh:true,kind:"unresolved",coverage:"3 / 3",reason:"All sources report, but no verified justification path supports a common reported anchor."}
});
export function describe(key) {
  if (!Object.hasOwn(fixtures,key)) throw new RangeError("Unknown illustrative fixture");
  const f=fixtures[key];
  const available=f.fresh && f.coverage==="3 / 3" && (f.kind==="unanimous_reports"||f.kind==="verified_ancestry") && Number.isInteger(f.anchor);
  return { ...f, available, http:available?"HTTP 200":"HTTP 503", decision:available?"Read at "+f.anchor:"Anchor withheld" };
}
if (typeof document !== "undefined") {
  const buttons=[...document.querySelectorAll(".scenario")], stage=document.querySelector(".evidence");
  const byId=id=>document.getElementById(id);
  function draw(key) {
    const f=describe(key);
    for(const [i, name] of ["a","b","c"].entries()) {
      const item=byId("source-"+name), [value,detail,modifier]=f.reports[i];
      item.setAttribute("class","source"+(modifier?" "+modifier:""));
      item.querySelector(".source-value").textContent=value;
      item.querySelector(".source-detail").textContent=detail;
    }
    byId("http").textContent=f.http;
    byId("decision").textContent=f.decision;
    byId("reason").textContent=f.reason;
    byId("coverage").textContent=f.coverage;
    byId("classification").textContent=f.kind;
    stage.dataset.decision=f.available?"available":"withheld";
    stage.dataset.classification=f.kind;
    byId("core-code").textContent=f.available?"200":"503";
    byId("core-label").textContent=f.available?"AVAILABLE":"WITHHELD";
    document.querySelector(".observatory").setAttribute("aria-label", "Illustrative reports "+f.reports.map(([value,detail],i)=>"Source "+["A","B","C"][i]+" "+value+" "+detail).join("; ")+"; "+f.http+" "+f.decision);
    stage.classList.remove("replay");
    void stage.offsetWidth;
    stage.classList.add("replay");
    for(const button of buttons) button.setAttribute("aria-pressed",String(button.dataset.case===key));
  }
  for(const button of buttons) button.addEventListener("click",()=>draw(button.dataset.case));
}
