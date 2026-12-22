// Admin only. Permissions, the chart revision, and the best-score rule are
// checked again in the same database transaction as each review decision.
export function makeReviews(React,getClient){
 const h=React.createElement;
 const pct=n=>n==null?"—":(Math.floor(Number(n)*10000+1e-7)/100).toFixed(2)+"%";
 return function Reviews(){
  const [page,setPage]=React.useState(null),[busy,setBusy]=React.useState(false);
  const [message,setMessage]=React.useState(""),[offset,setOffset]=React.useState(0);
  const flight=React.useRef(false);
  async function request(action="list",row=null,start=offset){
   if(flight.current)return;
   if(row&&!window.confirm((action==="approve"?"Approve for ranking":"Keep unranked")+" — @"+row.username+" · "+row.title+" · "+pct(row.accuracy)+"?"))return;
   flight.current=true;setBusy(true);setMessage("");
   try{
    const fetchPage=(p_action,p_id,p_offset)=>getClient().rpc("arcade_review_runs",{p_action,p_id,p_offset});
    let result=await fetchPage(action,row?.id??null,start);
    if(result.error)throw result.error;
    if(!result.data.items.length&&start>0){
     start=Math.max(0,Math.floor((result.data.count-1)/20)*20);
     result=await fetchPage("list",null,start);
     if(result.error)throw result.error;
    }
    setPage(result.data);setOffset(start);
    if(row)setMessage(action==="approve"?"Approved. The best eligible score counts.":"Kept unranked. Player progress is unchanged.");
   }catch(err){
    setMessage(err.code==="42501"?"Admin access required.":err.message||"Unable to load reviews. Refresh to try again.");
   }finally{flight.current=false;setBusy(false)}
  }
  React.useEffect(()=>{request()},[]);
  const button=(caption,fn,off=false,primary=false)=>h("button",{type:"button",className:primary?"ar-publish":"",disabled:busy||off,onClick:fn},caption);
  return h("section",{className:"ar-reviews","aria-label":"Leaderboard review","aria-busy":busy},
   h("div",{className:"ar-row"},h("h3",null,"Leaderboard review",page&&h("span",null,page.count)),button(busy?"Loading…":"Refresh",()=>request())),
   h("p",null,"Flagged community scores stay off the leaderboard until you approve them. Review the timing before deciding. Players keep their progress."),
   h("div",{role:"status"},message||(!busy&&page?.count===0?"No scores awaiting review.":"")),
   page?.items.map(r=>{
    const a=r.evidence;
    return h("article",{key:r.id},
     h("div",{className:"ar-row"},h("strong",null,"@"+r.username+" · "+r.title),h("b",null,pct(r.accuracy))),
     h("small",null,(r.source==="battle"?"Battle":"Solo")+" · "+new Date(r.created_at).toLocaleString()+" · Previous best "+pct(r.best)),
     h("div",{className:"ar-flags"},a.reasons.map(t=>h("span",{key:t},t))),
     h("p",null,(a.samples?a.samples+" sampled taps · "+a.exact+" within 1 ms · "+a.spread+" ms timing deviation. ":"")+
      a.duration+"s chart · "+a.elapsed+"s elapsed including breaks."+(a.slow>0?" "+a.slow+"s of slow playback detected.":"")),
     !r.current_chart&&h("p",null,"This chart changed or is no longer published. Approval is unavailable."),
     h("div",{className:"ar-controls"},button("Approve score",()=>request("approve",r),!r.current_chart,true),button("Keep unranked",()=>request("dismiss",r)))
    );
   }),
   page?.count>20&&h("div",{className:"ar-row"},button("Previous",()=>request("list",null,offset-20),offset===0),
    h("small",null,(offset+1)+"–"+(offset+page.items.length)+" of "+page.count),
    button("Next",()=>request("list",null,offset+20),offset+page.items.length>=page.count))
  );
 }
}
