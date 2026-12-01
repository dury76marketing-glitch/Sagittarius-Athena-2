/** R43 modeled exchange depth. External market snapshots are immutable.
 * Each clone/simulation epoch owns its own durable price-level consumption.
 * An unchanged observed size is not evidence of replenishment; only a new
 * observation's positive size delta can restore already consumed capacity.
 * No claim is made that unseen orders or market reactions are predictable. */
export const SIM_LIQUIDITY_VERSION='R43-SIM-DEPTH-V1';
const validQty=x=>Number.isFinite(x)&&x>=0&&Number.isSafeInteger(Math.round(x*100))&&Math.abs(x*100-Math.round(x*100))<1e-6;
const validPrice=x=>Number.isFinite(x)&&x>0&&x<100&&Math.abs(x*100-Math.round(x*100))<1e-6;
const key=p=>String(Math.round(p*100));
const near=(a,b,tol=1e-7)=>Math.abs(a-b)<=tol;
export const SIM_LIQUIDITY_SCHEMA_SQL=`
create table if not exists sag_r43_sim_depth (
  system_name text not null, owner_id text not null, reset_epoch bigint not null,
  ticker text not null, side text not null check(side in ('BUY','SELL')),
  state jsonb not null,
  primary key(system_name,owner_id,reset_epoch,ticker,side)
);`;
export function simLiquidityScope(entry){return {systemName:entry.systemName,ownerId:entry.ownerId,mode:entry.mode,resetEpoch:Number(entry.shadowEpoch)};}
export function simLiquidityObservation({book,side,limitCents,requestedCount,observedAtMs=null}={}){
  if(!['BUY','SELL'].includes(side)||!book||book.sequenceValid===false||!(side==='SELL'&&Number.isFinite(Number(limitCents))&&Number(limitCents)>=0&&Number(limitCents)<=100||validPrice(Number(limitCents)))||!validQty(Number(requestedCount))||!(Number(requestedCount)>0))throw Error('r43_sim_depth_evidence_invalid');
  const at=Number(book.updatedAtMs||observedAtMs||0);
  if(!Number.isSafeInteger(at)||at<=0||(observedAtMs!=null&&Math.abs(at-Number(observedAtMs))>1e-7))throw Error('r43_sim_depth_timestamp_invalid');
  const raw=side==='BUY'?book.noBids:book.yesBids;
  if(!Array.isArray(raw)||raw.length>10000)throw Error('r43_sim_depth_levels_invalid');
  const levels={},seen=new Set();
  for(const l of raw){
    const price=side==='BUY'?Math.round((100-Number(l.priceCents))*100)/100:Number(l.priceCents);
    const count=Number(l.count),k=key(price);
    if(!validPrice(price)||!validQty(count)||seen.has(k))throw Error('r43_sim_depth_level_invalid');
    seen.add(k);if(count>0)levels[k]=Math.round(count*100)/100;
  }
  return {version:SIM_LIQUIDITY_VERSION,side,atMs:at,levels,limitCents:Number(limitCents),requestedCount:Number(requestedCount)};
}
export function simulateDepth(state,observation,{wholeContracts=false,observeOnly=false}={}){
  if(observation?.version!==SIM_LIQUIDITY_VERSION||!['BUY','SELL'].includes(observation.side))throw Error('r43_sim_depth_evidence_invalid');
  if(state&&(state.version!==SIM_LIQUIDITY_VERSION||state.side!==observation.side))throw Error('r43_sim_depth_state_invalid');
  if(state&&Number(state.atMs)>observation.atMs)return {ok:false,reason:'r43_sim_depth_observation_older'};
  const old=state?.levels||{},levels={};
  if(state&&Number(state.atMs)===observation.atMs){
    for(const k of new Set([...Object.keys(old),...Object.keys(observation.levels)]))if(!near(old[k]?.raw||0,observation.levels[k]||0))return {ok:false,reason:'r43_sim_depth_same_timestamp_conflict'};
  }
  for(const [k,raw] of Object.entries(observation.levels)){
    const prior=old[k];
    if(!validQty(raw)||(prior&&(!validQty(prior.raw)||!validQty(prior.available)||prior.available>prior.raw+1e-7)))throw Error('r43_sim_depth_state_invalid');
    const available=prior?Math.max(0,Math.min(raw,prior.available+raw-prior.raw)):raw;
    levels[k]={raw,available:Math.round(available*100)/100};
  }
  const buy=observation.side==='BUY';
  const keys=Object.keys(levels).map(Number).filter(p=>buy?p<=Math.round(observation.limitCents*100):p>=Math.round(observation.limitCents*100)).sort((a,b)=>buy?a-b:b-a);
  let target=observeOnly?0:observation.requestedCount;
  const available=keys.reduce((sum,k)=>sum+levels[k].available,0);
  if(wholeContracts)target=Math.floor(Math.min(target,available)+1e-9);
  const consumedLevels=[];let need=target,filled=0,notional=0;
  for(const k of keys){if(need<=1e-9)break;const l=levels[k],take=Math.min(need,l.available);if(take<=1e-9)continue;
    const q=Math.round(take*100)/100; if(!(q>0))continue;
    l.available=Math.max(0,Math.round((l.available-q)*100)/100);need=Math.max(0,Math.round((need-q)*100)/100);
    filled+=q;notional+=q*k/100;consumedLevels.push({priceCents:k/100,count:q});if(need<=1e-9)break;
  }
  filled=Math.round(filled*100)/100;
  return {ok:true,state:{version:SIM_LIQUIDITY_VERSION,side:observation.side,atMs:observation.atMs,levels},
    exec:{filled,full:filled+1e-9>=observation.requestedCount,avgCents:filled>0?notional/filled:null,notionalCents:notional,
      bestCents:consumedLevels[0]?.priceCents??null,lowestConsumedCents:consumedLevels.length?Math.min(...consumedLevels.map(l=>l.priceCents)):null,
      highestConsumedCents:consumedLevels.length?Math.max(...consumedLevels.map(l=>l.priceCents)):null,levelsConsumed:consumedLevels.length,consumedLevels}};
}
export function sameSimExecution(a,b){return a&&b&&near(a.filled,b.filled)&&near(a.avgCents,b.avgCents)&&Array.isArray(a.consumedLevels)&&Array.isArray(b.consumedLevels)&&a.consumedLevels.length===b.consumedLevels.length&&a.consumedLevels.every((l,i)=>near(l.priceCents,b.consumedLevels[i].priceCents)&&near(l.count,b.consumedLevels[i].count));}
const params=(scope,ticker,side)=>{
  if(scope?.mode!=='SIMULATION'||!scope.systemName||!scope.ownerId||!Number.isSafeInteger(scope.resetEpoch)||!ticker||!['BUY','SELL'].includes(side))throw Error('r43_sim_depth_scope_invalid');
  return [scope.systemName,scope.ownerId,scope.resetEpoch,ticker,side];
};
export async function previewSimDepth(client,scope,ticker,observation,opts={}){
  const r=await client.query(`select state from sag_r43_sim_depth where system_name=$1 and owner_id=$2 and reset_epoch=$3 and ticker=$4 and side=$5`,params(scope,ticker,observation.side));
  return simulateDepth(r.rows?.[0]?.state||null,observation,opts);
}
// This mutation MUST run in the same transaction as its funded entry or exit
// ledger update. Rollback returns both the fill and its consumed depth.
async function lockSimDepth(client,scope,ticker,observation){
  const args=params(scope,ticker,observation.side);
  await client.query(`insert into sag_r43_sim_depth(system_name,owner_id,reset_epoch,ticker,side,state) values($1,$2,$3,$4,$5,$6::jsonb) on conflict do nothing`,[...args,JSON.stringify({version:SIM_LIQUIDITY_VERSION,side:observation.side,atMs:0,levels:{}})]);
  const r=await client.query(`select state from sag_r43_sim_depth where system_name=$1 and owner_id=$2 and reset_epoch=$3 and ticker=$4 and side=$5 for update`,args);
  if(r.rows?.length!==1)throw Error('r43_sim_depth_row_missing');
  return {args,state:r.rows[0].state};
}
export async function observeSimDepth(client,scope,ticker,observation,opts={}){
  const {args,state}=await lockSimDepth(client,scope,ticker,observation);
  const observed=simulateDepth(state,observation,{observeOnly:true});
  if(!observed.ok)return observed;
  const saved=await client.query(`update sag_r43_sim_depth set state=$6::jsonb where system_name=$1 and owner_id=$2 and reset_epoch=$3 and ticker=$4 and side=$5`,[...args,JSON.stringify(observed.state)]);
  if(saved.rowCount!==1)throw Error('r43_sim_depth_commit_missing');
  return simulateDepth(observed.state,observation,opts);
}
export async function consumeSimDepth(client,scope,ticker,observation,expected,opts={}){
  const {args,state}=await lockSimDepth(client,scope,ticker,observation);
  const out=simulateDepth(state,observation,opts);
  if(!out.ok||!(out.exec.filled>0)||!sameSimExecution(out.exec,expected))throw Error('r43_sim_depth_changed_before_commit');
  const saved=await client.query(`update sag_r43_sim_depth set state=$6::jsonb where system_name=$1 and owner_id=$2 and reset_epoch=$3 and ticker=$4 and side=$5`,[...args,JSON.stringify(out.state)]);
  if(saved.rowCount!==1)throw Error('r43_sim_depth_commit_missing');
  return out.exec;
}
