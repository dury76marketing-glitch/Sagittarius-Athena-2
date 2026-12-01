/** R50 modeled-capital exit witness. The native transaction records the
 * evidence only after consumed depth or observed settlement has been checked.
 * This is a bounded audit digest of trusted local simulation events, NEVER a
 * broker receipt or a cryptographic attestation by Kalshi.
 */
import {authorityHash} from './authority.mjs';
export const R50_MODELED_EXIT_VERSION='R50-MODELED-EXIT-V1';
const near=(a,b)=>typeof a==='number'&&typeof b==='number'&&Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-6;
const scope=e=>({entryId:e.id,systemName:e.systemName,ownerId:e.ownerId,mode:e.mode,resetEpoch:e.shadowEpoch,ticker:e.ticker,eventTicker:e.eventTicker||e.ticker,side:'YES'});
const totals=e=>({filled:Number(e.exitFilledCount||0),notional:Number(e.exitNotionalCents||0),fees:Number(e.exitFeeCents||0),remaining:Number(e.remainingCount),net:Number(e.pnlCents||0)});
const deny=reason=>({ok:false,reason});
export function modeledExitProofRequired(entry){return entry?.mode==='SIMULATION'&&(entry.entryConfig?.r50ModeledExitAudit===true||entry.entryConfig?.r50ModeledExitProofRequired===true);}
export function modeledSettlementObservation(quote){
  if(!quote)return null;
  return {ticker:String(quote.ticker||''),eventTicker:String(quote.eventTicker||quote.ticker||''),status:String(quote.status||'').toLowerCase(),result:String(quote.result||'').toLowerCase(),atMs:Number(quote.lifecycleObservedAtMs||quote.quoteAtMs||quote.updatedAtMs||0),timeSource:quote.lifecycleObservedAtMs?'MARKET_LIFECYCLE':'MARKET_SNAPSHOT',quoteObservation:quote.quoteObservation?{epoch:String(quote.quoteObservation.epoch||''),revision:Number(quote.quoteObservation.revision||0)}:null};
}
function validSettlement(entry,obs,payout,now){
  return obs?.ticker===entry.ticker&&obs.eventTicker===(entry.eventTicker||entry.ticker)&&['finalized','settled'].includes(obs.status)&&['yes','no'].includes(obs.result)&&payout===(obs.result==='yes'?100:0)&&Number.isSafeInteger(obs.atMs)&&obs.atMs>=entry.openedAtMs&&obs.atMs<=now;
}
function verifyWitness(entry,proof,now){
  if(!proof||proof.version!==R50_MODELED_EXIT_VERSION||proof.authority!=='NATIVE_SIMULATION_ONLY')return deny('r50_modeled_exit_witness_missing');
  const {hash,...core}=proof;
  if(hash!==authorityHash(core)||authorityHash(core.scope)!==authorityHash(scope(entry))||!Number.isSafeInteger(core.events)||core.events<1||!Number.isSafeInteger(core.atMs)||core.atMs<entry.openedAtMs||core.atMs>now)return deny('r50_modeled_exit_witness_identity');
  const t=totals(entry);
  if(Object.keys(t).some(k=>!near(t[k],core.totals?.[k]))||!near(t.filled+t.remaining,entry.count))return deny('r50_modeled_exit_witness_totals');
  if(!['DEPTH','SETTLEMENT'].includes(core.last?.kind)||!Number.isFinite(core.last.fill)||core.last.fill<0||core.last.fill>t.filled+1e-6||!Number.isFinite(core.last.price)||core.last.price<0||core.last.price>100||!Number.isFinite(core.last.fee)||core.last.fee<0)return deny('r50_modeled_exit_witness_event');
  if(core.last.kind==='SETTLEMENT'&&(!validSettlement(entry,core.last.observation,core.last.price,core.atMs)||core.last.fee!==0||t.remaining!==0))return deny('r50_modeled_exit_witness_settlement');
  if(core.last.kind==='DEPTH'&&(!core.last.observationHash||!core.last.executionHash||!Number.isSafeInteger(core.last.bookAtMs)||core.last.bookAtMs<entry.openedAtMs-5000||core.last.bookAtMs>core.atMs+2000||core.last.fill<=0||core.last.price<=0||core.last.price>=100))return deny('r50_modeled_exit_witness_depth');
  return {ok:true,hash};
}
export function verifyModeledCapitalExit(entry,now=Date.now()){
  if(!modeledExitProofRequired(entry))return {ok:true,legacy:true};
  if(entry.status!=='closed'||Number(entry.remainingCount)!==0)return deny('r50_modeled_exit_not_terminal');
  const proof=entry.exitExecutionState?.r50ModeledExitProof;
  const verified=verifyWitness(entry,proof,now);
  if(!verified.ok)return verified;
  if(!Number.isSafeInteger(entry.closedAtMs)||entry.closedAtMs>now||!near(proof.totals.filled,entry.count)||entry.exitExecutionState?.r50ModeledExitProofIncomplete)return deny('r50_modeled_exit_witness_incomplete');
  return verified;
}
// Caller is the existing locked native exit transaction. Invalid/missing
// evidence must never prevent an already-authorized financial exit. Preserve
// its actual economics. The witness is diagnostic provenance, never an
// additional downstream authorization gate over a natively verified close.
export function recordModeledExitProof(current,patch,{depth=null,execution=null,settlementObservation=null,fill,price,fee,now=Date.now()}={}){
  const base={...(current.exitExecutionState||{}),...(patch.exitExecutionState||{})};
  if(!modeledExitProofRequired(current))return base;
  const incomplete=reason=>{delete base.r50ModeledExitProof;return {...base,r50ModeledExitProofIncomplete:{reason,atMs:now}};};
  if(base.r50ModeledExitProofIncomplete)return base;
  const previous=current.exitExecutionState?.r50ModeledExitProof;
  if(Number(current.exitFilledCount||0)>0&&!verifyWitness(current,previous,now).ok)return incomplete('prior_modeled_exit_witness_missing_or_invalid');
  if(!Number.isFinite(fill)||fill<0||!Number.isFinite(price)||!Number.isFinite(fee))return incomplete('modeled_exit_values_invalid');
  let last;
  if(depth){
    const obs=depth.observation;
    if(!execution||obs?.side!=='SELL'||!near(execution.filled,fill)||!near(execution.avgCents,price)||!Array.isArray(execution.consumedLevels)||!execution.consumedLevels.length||!Number.isSafeInteger(obs.atMs)||obs.atMs<current.openedAtMs-5000||obs.atMs>now+2000)return incomplete('modeled_depth_witness_invalid');
    last={kind:'DEPTH',fill,price,fee,bookAtMs:obs.atMs,observationHash:authorityHash(obs),executionHash:authorityHash(execution.consumedLevels)};
  }else{
    if(!validSettlement(current,settlementObservation,price,now)||fee!==0)return incomplete('modeled_settlement_observation_missing_or_invalid');
    last={kind:'SETTLEMENT',fill,price,fee,observation:settlementObservation};
  }
  const merged={...current,...patch};
  const core={version:R50_MODELED_EXIT_VERSION,authority:'NATIVE_SIMULATION_ONLY',scope:scope(current),events:Number(previous?.events||0)+1,previousHash:previous?.hash||null,totals:totals(merged),last,atMs:now};
  const proof={...core,hash:authorityHash(core)};
  if(!verifyWitness(merged,proof,now).ok)return incomplete('modeled_exit_aggregate_invalid');
  return {...base,r50ModeledExitProof:proof};
}
