import {athenaCapitalIdentity,athenaAttemptEntryId,athenaCertifiedNoSend,verifyAthenaCapitalAdmission,athenaAttemptDisposition} from './athenaAttemptDisposition.mjs';
export {athenaCapitalIdentity,athenaAttemptEntryId,athenaCertifiedNoSend,verifyAthenaCapitalAdmission,athenaAttemptDisposition} from './athenaAttemptDisposition.mjs';
import {selectedAthenaTarget} from './r50ExecutionContract.mjs';
/** R45: execution classification at the existing Athena admission boundary.
 * No qualification, geometry, target or downstream strategy is defined here.
 * All capital admissions require the same sealed candidate as R44 shadow.
 */
import {randomUUID} from 'node:crypto';
import {authorityHash} from './authority.mjs';
import {AURORA_EXECUTION,STOP_LOSS_WATCHDOG,isAthenaCapitalEntry,ATHENA_CAPITAL_VERSION} from './doctrine.mjs';
import {validateShadowEntry,shadowAdmissionId,shadowEntryCore,executionSettingsHashMatches,entryMatchesShadowScope,sameShadowScope} from './shadowProtocol.mjs';
import {makeCapitalFeePolicy,capitalOrderFee,capitalAdmissionFee,capitalAurora} from './capitalEconomicContinuity.mjs';
import {maximumSettlementNetAdmission} from './executionEconomics.mjs';
import {simLiquidityObservation,previewSimDepth,consumeSimDepth} from './simulatedLiquidity.mjs';
import {createQ17LiveCashWitness} from './q17LiveCapitalAdmissibility.mjs';
import {liveEntryDispatchBookConfirmation} from './liveEntryDispatchBook.mjs';
import {r44PositiveNoSend,r44LocalNoSendReceipt,R44_MAX_ATTEMPT_NO} from './r44CapitalContinuity.mjs';
import {verifiedLiveCapitalParentEntryFill,verifyLiveRecoveryParentExit} from './liveParentEntryProof.mjs';
// Funded Athena is a single-position route. Existing LIVE arming, owner,
// cash, book, immutable admission and durable INTENT fences remain mandatory.
const deny=reason=>({ok:false,reason});
const finite=v=>(typeof v==='number'||typeof v==='string'&&v.trim()!=='')&&Number.isFinite(Number(v));
const num=v=>finite(v)?Number(v):NaN;
const near=(a,b,tol=1e-7)=>finite(a)&&finite(b)&&Math.abs(Number(a)-Number(b))<=tol;
const scopeArgs=s=>[s.systemName,s.ownerId,s.mode,s.resetEpoch];
export function athenaCapitalSelected(settings){return settings?.athenaExclamationRealTradeEnabled===true;}
// An entitlement is the sealed source admission, not a financial attempt.
// New entries always have an attempt identity separate from the shadow ID.
export function athenaAttemptPlan(rows,shadow,scope){
 if(!Array.isArray(rows))return deny('r50_athena_attempt_history_missing');
 const history=[];
 for(const row of rows){
  const disposition=athenaAttemptDisposition(row,scope);
  if(disposition?.kind!=='LOCAL_NO_SEND')return {...deny(disposition?.kind==='OWNED_PENDING'?'owned_order_pending':'shadow_source_already_consumed'),disposition:disposition?.kind??'SOURCE_CONSUMED'};
  const a=row.entryConfig.athenaCapital;
  if((a.sourceAdmissionId??a.sourceWitness?.id)===shadow.id)history.push(a.attemptNo??0);
 }
 history.sort((a,b)=>a-b);
 if(history.some((a,i)=>a!==i)||history.length>R44_MAX_ATTEMPT_NO)return deny('r50_athena_attempt_history_inconsistent');
 if(history.length&&scope.mode!=='LIVE')return deny('shadow_source_already_consumed');
 return {ok:true,attemptNo:history.length,entryId:athenaAttemptEntryId(shadow.id,history.length)};
}
// Under the shared locked runtime transaction, read the exact source plus
// the existing CI1 one-crash entitlement. A different feeder bolt is not
// globally consumed merely for sharing a feeder source or a ticker.
export async function athenaAdmissionHistory(client,shadow,scope){
 const r=await client.query(`select * from sag_entries where id=$6 or (system_name=$1 and owner_id=$2 and mode=$3 and shadow_epoch=$4 and concept_name='Athena Exclamation' and ticker=$5
  and source_trade_id=$8 and (entry_config#>>'{athenaCapital,sourceWitness,id}'=$6 or entry_config#>>'{shadowSaint,sourceAdmissionId}'=$6 or $7::boolean)) order by id for update`,[...scopeArgs(scope),shadow.ticker,shadow.id,String(shadow.sourceTradeId||'').startsWith('CRASH:'),shadow.sourceTradeId]);
 // The native DB adapter exposes the same canonical row mapper as other
 // durable entry reads. No in-memory rejection can certify a retry.
 return r.rows;
}
export function validateAthenaCapitalGroup(shadows,scope,settings,multiply){
 if(!athenaCapitalSelected(settings)||settings.athenaExclamationEnabled!==true||settings.engineActive!==true||!sameShadowScope(settings,scope))return deny('r45_athena_capital_disabled_or_scope_changed');
 if(!Array.isArray(shadows)||multiply!==1||shadows.length!==1)return deny('r45_athena_single_position_required');
 const first=shadows[0];
 for(let i=0;i<shadows.length;i++){
  const e=shadows[i],bad=validateShadowEntry(e);
  if(bad)return deny(bad);
  if(e.conceptName!=='Athena Exclamation'||!entryMatchesShadowScope(e,scope)||!e.sourceTradeId||e.sourceTradeId!==first.sourceTradeId||e.ticker!==first.ticker||e.eventTicker!==first.eventTicker||e.id!==shadowAdmissionId(e,i+1)||e.entryConfig.executionSettingsHash!==first.entryConfig.executionSettingsHash||!executionSettingsHashMatches(e.entryConfig.executionSettingsHash,settings,e.conceptName))return deny('r45_athena_candidate_identity_invalid');
 }
 return {ok:true};
}
/** Convert only an already qualified shadow candidate; modeled economics are
 * never interpreted as actual broker fill evidence. No virtual risk fallback. */
export function buildAthenaCapitalEntry(shadow,{settings,scope,seat,multiply,feeEvidence=null,execution=null,clientOrderId=null,brokerBalance=null,attemptNo=0,now=Date.now()}={}){
 const invalid=validateShadowEntry(shadow,now);
 if(invalid)return deny(invalid);
 if(!athenaCapitalSelected(settings)||!entryMatchesShadowScope(shadow,scope)||seat!==1||multiply!==1||shadow.id!==shadowAdmissionId(shadow,seat)||!executionSettingsHashMatches(shadow.entryConfig.executionSettingsHash,settings,shadow.conceptName))return deny('r45_athena_candidate_identity_invalid');
 const w=shadow.entryConfig.shadowSaint.entryExecution,limit=Number(w.limitPriceCents),count=Number(shadow.count),live=scope.mode==='LIVE';
 const avg=Number(execution?.avgCents??w.averagePriceCents),levels=execution?.consumedLevels??w.consumedLevels;
 if(!Number.isSafeInteger(count)||count<1||!(limit>0&&limit<100)||!(avg>0&&avg<=limit)||!Array.isArray(levels)||!levels.length||live&&!clientOrderId||!live&&clientOrderId)return deny('r45_athena_execution_evidence_invalid');
 const min=Number(settings.athenaExclamationMinEntryCents),max=Number(settings.athenaExclamationMaxEntryCents);
 if(!(avg>=min&&limit<=max))return deny('r45_athena_price_band_changed');
 let policy,fee,allowance,aurora,preflight;
 try{
  policy=makeCapitalFeePolicy({settings,feeEvidence});
  if(policy.eventTicker&&policy.eventTicker!==shadow.eventTicker)return deny('r45_athena_fee_event_mismatch');
  fee=capitalOrderFee(policy,{side:'BUY',count,priceCents:avg,levels});
  allowance=capitalAdmissionFee(policy,{count,limitCents:limit,fillPriceCents:avg,levels});
  // Use the identical conservative IOC-limit economic preflight in BOTH modes.
  const target=selectedAthenaTarget(settings);
  const ceiling=maximumSettlementNetAdmission({entryPriceCents:limit,count,entryFeeCents:allowance,minimumNetPerOriginalContractCents:target});
  if(!ceiling.ok)return ceiling;
  preflight=capitalAurora(policy,{entryPriceCents:limit,count,entryFeeCents:allowance,damageControlPercent:Number(settings.auroraDamageControlPercent),mode:scope.mode,calculatedAtMs:now});
  if(!preflight.ok)return preflight;
  const modeled=capitalAurora(policy,{entryPriceCents:avg,count,entryFeeCents:fee,damageControlPercent:Number(settings.auroraDamageControlPercent),mode:scope.mode,calculatedAtMs:now});
  if(!modeled.ok)return modeled;
  aurora=live?preflight:modeled;
 }catch(e){return deny(String(e?.message||e));}
 const config=structuredClone(shadow.entryConfig);
 const sourceWitness=shadowEntryCore(shadow);
 const sourceProofHash=authorityHash(sourceWitness);
 const groupId=`R45:ATHENA:${authorityHash([...scopeArgs(scope),shadow.sourceTradeId,shadow.ticker])}`;
 const price=live?limit:avg;
 delete config.shadowSaint;delete config.auroraDecision;delete config.durableEventAdmission;delete config.freezingCoffin;
 const attemptId=athenaAttemptEntryId(shadow.id,attemptNo);
 const stamp={version:ATHENA_CAPITAL_VERSION,entryId:attemptId,sourceAdmissionId:shadow.id,attemptNo,sourceTradeId:shadow.sourceTradeId,sourceProofHash,sourceWitness,groupId,seat,maximumSeats:multiply,systemName:scope.systemName,ownerId:scope.ownerId,mode:scope.mode,resetEpoch:scope.resetEpoch,ticker:shadow.ticker,eventTicker:shadow.eventTicker,admittedAtMs:now,dispatchState:live?'RESERVED':'SIM_FUNDED'};
 Object.assign(config,{executionClass:'CAPITAL',athenaCapital:stamp,aurora,auroraDamageControlPercent:Number(settings.auroraDamageControlPercent),capitalEconomicPolicy:{...policy,admission:{count,limitCents:limit,feeCents:allowance,plannedFeeCents:fee,plannedVwapCents:avg,consumedLevels:structuredClone(levels),requiredCents:limit*count+allowance}},auroraStopWindowMinutes:Number(settings.auroraStopWindowMinutes)});
 // The owner card defines Freezing Coffin as a future SHADOW-only stop.
 // Do not inherit its virtual snapshot in a newly funded position. Existing
 // funded positions retain their own frozen historical protection.
 const protection=aurora;
 config.r50ProtectionAuthority='CAPITAL_AURORA';
 delete config.r50FundedSourceOnly;
 if(!live)config.r50ModeledExitAudit=true;
 if(live){config.auroraPending={version:AURORA_EXECUTION.version,preflight,exactFillRequired:true};config.brokerRouting={exchangeIndex:Number(brokerBalance?.exchangeIndex)};}
 else config.modeledEntryFill={version:policy.version,feeAuthority:'MODELED_NOT_BROKER',count,priceCents:avg,feeCents:fee,consumedLevels:structuredClone(levels),bookAtMs:Number(w.bookObservedAtMs)};
 const e={...shadow,id:attemptId,watchdogModel:'bolt-athena-infinity-aurora',executionClass:'CAPITAL',entryConfig:config,shadowEpoch:scope.resetEpoch,shadowRevision:0,shadowEntryHash:null,shadowState:{},status:live?'entry_pending':'open',entryPriceCents:price,currentPriceCents:price,peakPriceCents:price,entryFeeCents:live?0:fee,stopPriceCents:protection.dangerPriceCents,stopLossCents:protection.stopDistanceCents,entryClientOrderId:live?clientOrderId:null,entryOrderId:null,exitOrderId:null,exitClientOrderId:null,exitFilledCount:0,exitNotionalCents:0,updatedAtMs:now};
 if(live){const proof=createQ17LiveCashWitness(e,brokerBalance,{observedAtMs:now});if(!proof.ok)return proof;config.q17LiveCashWitness=proof.witness;}
 return {ok:true,entry:e,requiredCents:limit*count+allowance};
}
/** One native transaction owns the complete group, capacity and cash. The
 * caller supplies only a transaction-scoped entry writer capability. */
export async function reserveAthenaCapitalGroup(db,shadows,scope,{multiply,isCurrent,feeEvidence,brokerBalance,clientIds,clientIdForEntry,readEntry,writeEntry}={}){
 return db.shadowStore.transaction(scope,async(c,settings)=>{
  const valid=validateAthenaCapitalGroup(shadows,scope,settings,multiply);if(!valid.ok)throw Error(valid.reason);
  if(scope.mode==='LIVE'&&(settings.liveArmed!==true||settings.liveOwnerAuthorized!==true))throw Error('r45_athena_live_not_armed');
  const first=shadows[0],args=scopeArgs(scope);
  const prior=await athenaAdmissionHistory(c,first,scope);
  if(typeof readEntry!=='function'&&prior.length)throw Error('r50_athena_attempt_reader_unavailable');
  const attempt=athenaAttemptPlan(prior.map(row=>readEntry(row)),first,scope);
  if(!attempt.ok)throw Error(attempt.reason);
  const ge=settings.galacticExplosionEnabled===true,maximum=Math.max(1,Math.floor(Number(settings.maxEntriesPerTrade)||1),multiply);
  const used=await c.query(`select count(*)::int as used from sag_entries where system_name=$1 and owner_id=$2 and mode=$3 and shadow_epoch=$4 and (execution_class='SHADOW_SAINT' or (execution_class='CAPITAL' and concept_name='Athena Exclamation' and entry_config#>>'{athenaCapital,version}'=$7)) and coalesce(nullif(event_ticker,''),ticker)=$5 and ($6::text is null or concept_name=$6) and archived=false and status in ('open','entry_pending','exit_pending','pending_recovery')`,[...args,first.eventTicker||first.ticker,ge?first.conceptName:null,ATHENA_CAPITAL_VERSION]);
  // Funded Athena limits concurrent exposure, not distinct completed crash episodes.
  // The immutable source ID above still consumes the exact same authorization.
  if(Number(used.rows[0]?.used||0)+multiply>maximum)throw Error('r45_athena_active_event_cap');
  const active=await c.query(`select concept_name,count(*)::int as active from sag_entries where system_name=$1 and owner_id=$2 and mode=$3 and shadow_epoch=$4 and (execution_class='SHADOW_SAINT' or (execution_class='CAPITAL' and concept_name='Athena Exclamation' and entry_config#>>'{athenaCapital,version}'=$6)) and ticker=$5 and status in ('open','entry_pending','exit_pending','pending_recovery') and archived=false group by concept_name`,[...args,first.ticker,ATHENA_CAPITAL_VERSION]);
  if(active.rows.some(x=>(x.concept_name===first.conceptName&&Number(x.active)+multiply>multiply)||(!ge&&x.concept_name!==first.conceptName)))throw Error('shadow_ticker_duplicate');
  const capacity=await c.query(`select count(*)::int as active from sag_entries where system_name=$1 and owner_id=$2 and mode=$3 and execution_class='CAPITAL' and archived=false and status in ('open','entry_pending','exit_pending','pending_recovery')`,args.slice(0,3));
  if(!finite(settings.maxPositions)||Number(capacity.rows[0]?.active||0)+multiply>Number(settings.maxPositions))throw Error('r45_athena_max_positions_reached');
  const saved=[];
  for(let i=0;i<shadows.length;i++){
   const s=shadows[i],w=s.entryConfig.shadowSaint.entryExecution;
   let execution=null,observation=null;
   if(scope.mode==='SIMULATION'){
    observation=simLiquidityObservation({book:w.book,side:'BUY',limitCents:Number(w.limitPriceCents),requestedCount:s.count,observedAtMs:w.bookObservedAtMs});
    const p=await previewSimDepth(c,scope,s.ticker,observation,{wholeContracts:true});
    if(!p.ok||!p.exec.full||p.exec.filled!==s.count)throw Error('r45_athena_shared_depth_insufficient');execution=p.exec;
   }
   const clientOrderId=scope.mode==='LIVE'?(typeof clientIdForEntry==='function'?clientIdForEntry(attempt.entryId):attempt.attemptNo===0?clientIds?.[i]:null):null;
   if(scope.mode==='LIVE'&&(!clientOrderId||prior.some(row=>row.entry_client_order_id===clientOrderId)))throw Error('r50_athena_attempt_client_identity_invalid');
   const result=buildAthenaCapitalEntry(s,{settings,scope,seat:i+1,multiply,feeEvidence,execution,clientOrderId,brokerBalance,attemptNo:attempt.attemptNo});
   if(!result.ok)throw Error(result.reason);
   const e=result.entry;
   if(scope.mode==='SIMULATION'){
    const cash=await db.simulationCashAggregate(scope.systemName,{simFeeCents:Number(settings.simFeeCents||0),ownerId:scope.ownerId,realizedSinceMs:scope.resetEpoch},c);
    const available=Number(settings.startingCapitalCents)+Number(cash.realizedCents)-Number(cash.reservedCents);
    if(!Number.isFinite(available)||available+1e-7<result.requiredCents)throw Error('r45_athena_sim_available_cash_insufficient');
    await consumeSimDepth(c,scope,e.ticker,observation,execution,{wholeContracts:true});
   }else await db.verifyQ17LivePendingCashAtCommit(e,c);
   if(!isCurrent()||validateShadowEntry(s))throw Error('r45_athena_authority_expired');
   await writeEntry(e,c);saved.push(e);
  }
  if(!isCurrent()||shadows.some(s=>validateShadowEntry(s)))throw Error('r45_athena_authority_expired');
  return {ok:true,entries:saved,reason:'r45_athena_capital_group_committed'};
 },{isCurrent,requireActive:true});
}
/** The transport lane calls this only after durable group admission. Each BUY
 * is attempted once; ambiguity remains owned by the existing pending worker. */
export async function executeAthenaCapitalGroup(strategy,shadows,scope,{multiply,isCurrent,settings}={}){
 const live=scope.mode==='LIVE',db=strategy.db,k=strategy.kalshi;
 const valid=validateAthenaCapitalGroup(shadows,scope,settings,multiply);if(!valid.ok)return valid;
 const scopeReady=()=>{const current=strategy.getSettings();return current.engineActive===true&&athenaCapitalSelected(current)&&sameShadowScope(current,scope)&&(!live||strategy.getLiveReady('Athena Exclamation')===true);};
 const baseReady=()=>scopeReady()&&isCurrent()===true;
 if(!scopeReady())return deny('r45_athena_capital_not_ready');
 const first=shadows[0],q=first.entryConfig.shadowSaint.entryExecution.quote;
 // Reuse the same shared event authority as the ten regular Saints. Do not
 // mutate the sealed Athena source witness; clock is independent live authority.
 if(typeof strategy.athenaCapitalClockPreflight!=='function'||typeof strategy.athenaCapitalClockDecision!=='function')
  return deny('r48_athena_clock_contract_unavailable');
 const clockQuote={...q};
 const clockDecision=()=>strategy.athenaCapitalClockDecision(clockQuote)||{action:'BLOCK',reason:'unavailable'};
 const clockDenial=decision=>({...deny('r48_athena_clock_'+(decision?.reason||'unavailable')),nextEligibleAtMs:decision?.nextEligibleAtMs});
 // A legacy caller may still include clock validity in isCurrent. Report
 // the exact sporting refusal, not capacity, but never refresh a stopped
 // or structurally expired admission. No read is proof of no transport.
 const readiness=()=>{
   if(!scopeReady())return deny('r45_athena_capital_not_ready');
   const clock=clockDecision();
   if(clock.action!=='ALLOW')return clockDenial(clock);
   return baseReady()?{ok:true}:deny('r45_athena_capital_not_ready');
 };
 const ready=()=>readiness().ok===true;
 const refreshReady=async()=>{
   if(!baseReady())return readiness();
   const clock=clockDecision();
   if(clock.action!=='ALLOW'){
     const refreshed=await strategy.athenaCapitalClockPreflight(clockQuote);
     if(!scopeReady())return deny('r45_athena_capital_not_ready');
     if(refreshed?.decision?.action!=='ALLOW')return clockDenial(refreshed?.decision);
   }
   return readiness();
 };
 let admissionReady=await refreshReady();
 if(!admissionReady.ok)return admissionReady;
 const feeEvidence=k?.capitalFeeEvidence?.(q)||null;
 let clientIds=null,balance=null;
 if(live){
  if(typeof k?.preflightExchangeBalance!=='function')return deny('r45_athena_balance_contract_missing');
  clientIds=shadows.map(s=>k.buildClientOrderId(scope.ownerId,athenaAttemptEntryId(s.id,0),'entry'));
  let total=0;
  for(const s of shadows){const w=s.entryConfig.shadowSaint.entryExecution;const p=makeCapitalFeePolicy({settings,feeEvidence});total+=s.count*Number(w.limitPriceCents)+capitalAdmissionFee(p,{count:s.count,limitCents:Number(w.limitPriceCents),fillPriceCents:Number(w.averagePriceCents),levels:w.consumedLevels});}
  balance=await k.preflightExchangeBalance({ticker:first.ticker,exchangeIndex:q.exchangeIndex??null,requiredCents:total});
  if(!balance?.ok)return deny(balance?.reason||'r45_athena_balance_unverified');
 }
 // Balance acquisition may have consumed the LIVE proof's original age.
 // Refresh at most once here, before opening the native transaction, and
 // revalidate both the sealed signal and the current owner/window afterwards.
 admissionReady=await refreshReady();
 if(!admissionReady.ok)return admissionReady;
 let committed;
 try{committed=await db.insertAthenaCapitalGroup(shadows,scope,{multiply,isCurrent:ready,feeEvidence,brokerBalance:balance,clientIds,clientIdForEntry:live?id=>k.buildClientOrderId(scope.ownerId,id,'entry'):null});}
 catch(error){
  const reason=String(error?.message||error);
  await strategy.audit('r45_athena_admission_denied',{ticker:first.ticker,reason},'warning');
  // Only the native, known pre-commit fence errors after successful
  // rollback can be mapped to a clock refusal. Unknown commit outcomes
  // remain owned by the durable attempt/history reconciler.
  if(!error.rollbackError&&['shadow_runtime_fence_changed','shadow_runtime_changed_before_commit','r45_athena_authority_expired'].includes(reason)&&scopeReady()){
    const clock=clockDecision();if(clock.action!=='ALLOW')return clockDenial(clock);
  }
  return deny(reason);
 }
 if(!committed?.ok)return committed;
 if(!live)return committed;
 // A committed reservation is not a successful financial admission.
 // Only a positively persisted no-send releases the entitlement.
 let noSend=null;
 for(const e of committed.entries){
  const identity=athenaCapitalIdentity(e),limit=Number(e.entryPriceCents),required=Number(e.entryConfig.capitalEconomicPolicy.admission.requiredCents);
  let release=null,dispatchToken=null,dispatchExecution=null;
  const local=reason=>r44LocalNoSendReceipt(identity,reason);
  const reject=async(receipt,detail={})=>{
   if(await db.rejectAthenaCapitalNoSend(e,receipt)===true){noSend={ok:false,reason:receipt.localRejectionReason||receipt.transportEvidence?.reason||'r50_athena_proven_no_send',disposition:'LOCAL_NO_SEND',entries:[],entryId:e.id,...detail};return true;}
   return false;
  };
  try{
   release=await db.acquireHunterTickerLock(e.ownerId,`broker:${e.ticker}`);
   if(!release){await reject(local('r45_athena_dispatch_not_ready'));continue;}
   const dispatchReady=await refreshReady();
   if(!dispatchReady.ok){
    await reject(local(dispatchReady.reason),{nextEligibleAtMs:dispatchReady.nextEligibleAtMs});continue;}

   const confirm=()=>{
     const gate=readiness();if(!gate.ok)return gate;
     return dispatchExecution?liveEntryDispatchBookConfirmation({execution:dispatchExecution,market:strategy.market,ticker:e.ticker,eventTicker:e.eventTicker,count:e.count,limitCents:limit,maximumBookAgeMs:5000}):deny('r45_athena_dispatch_authority_changed');
   };
   const r=await k.placeOrder({ticker:e.ticker,action:'buy',count:e.count,priceCents:limit,clientOrderId:e.entryClientOrderId,exchangeIndex:balance.exchangeIndex,timeInForce:'fill_or_kill'},{attemptIdentity:identity,
    beforeDispatch:async()=>{
     if(!baseReady())return readiness();
     const cash=await k.preflightExchangeBalance({ticker:e.ticker,exchangeIndex:balance.exchangeIndex,requiredCents:required});if(!cash?.ok)return deny(cash?.reason||'r45_athena_dispatch_cash_unverified');
     // Still pre-intent. Reacquire genuine current sporting proof before
     // the fresh dispatch book, never inside SQL or after durable INTENT.
     const gate=await refreshReady();if(!gate.ok)return gate;
     dispatchExecution=await strategy.prepareEntryExecution({...q,yesAsk:limit},e.count);
     const check=confirm();if(!check.ok)return check;
     // A DB commit whose outcome is unknown is NOT a no-send disposition.
     try{dispatchToken=await db.beginAthenaCapitalDispatch(e,scope,{isCurrent:()=>confirm().ok===true,token:randomUUID()});}
     catch(error){
       // These exact native errors occur before COMMIT. A successful rollback
       // permits the existing transport guard to certify LOCAL_NO_SEND; the
       // repository still independently requires the exact RESERVED row.
       // Claim conflicts, rollback failures and unknown COMMIT outcomes stay
       // owned by reconciliation and never produce a replacement order.
       if(!error?.rollbackError&&baseReady()&&['shadow_runtime_fence_changed','shadow_runtime_changed_before_commit','r45_athena_dispatch_precommit_authority_changed'].includes(String(error?.message||error))){
         const clock=clockDecision();if(clock.action!=='ALLOW')return clockDenial(clock);
       }
       return {ok:false,reason:'r45_athena_dispatch_commit_uncertain',ambiguous:true,notSubmitted:false};
     }
     return {ok:true,dispatchToken};
    },confirmDispatch:confirm});
   if(r44PositiveNoSend(r,identity))await reject(r);
   else if(r?.orderId)await db.recordAthenaCapitalOrderReceipt(e,r.orderId);
   await strategy.audit('r45_athena_broker_disposition',{id:e.id,submitted:r?.notSubmitted!==true,ambiguous:r?.ambiguous===true,receiptOnly:true});
  }catch(error){await strategy.audit('r45_athena_pending_reconciliation',{id:e.id,reason:String(error?.message||error)},'warning').catch(()=>{});}
  finally{if(release)await release().catch(()=>{});}
 }
 return noSend||committed;
}
// R45 parent authority: the original shadow qualification is preserved as a
// historical witness, never re-executed or re-priced. The capital row retains
// its own execution class and economic proof.
const STOP_VERSION='R45-ATHENA-VERIFIED-STOP-V1';
function frozenAthenaDanger(e){
 const c=e.entryConfig?.freezingCoffin;
 return c?.enabled===true&&c?.frozen===true?num(c.dangerPriceCents):e.entryConfig?.aurora?.frozen===true?num(e.entryConfig.aurora.dangerPriceCents):NaN;
}
// Called only after the existing guard proves a fresh executable touch. No new
// exit conditions are introduced. Persist with exit intent/financial update.
export function athenaStopTrigger(entry,verification){
 if(!isAthenaCapitalEntry(entry)||verification?.confirmed!==true)return null;
 const danger=frozenAthenaDanger(entry),bid=num(verification.bidCents),exec=num(verification.executableBidCents),at=num(verification.verifiedAtMs),book=num(verification.bookMs);
 if(!(danger>0&&near(danger,verification.dangerLineCents)&&bid>0&&bid<=danger+1e-9&&exec>0&&exec<=danger+1e-9&&Number.isSafeInteger(at)&&Number.isSafeInteger(book)&&at>=entry.openedAtMs&&book>0&&book<=at+STOP_LOSS_WATCHDOG.maximumFutureBookSkewMs&&at-book<=STOP_LOSS_WATCHDOG.maximumBookAgeMs))return null;
 const core={version:STOP_VERSION,entryId:entry.id,sourceProofHash:entry.entryConfig.athenaCapital.sourceProofHash,dangerLineCents:danger,bidCents:bid,executableBidCents:exec,verifiedAtMs:at,bookMs:book};
 return {...core,hash:authorityHash(core)};
}
function verifiedAthenaStopTrigger(parent){
 const t=parent.stopGuardState?.r45AthenaStopTrigger;
 if(!t||t.version!==STOP_VERSION||t.entryId!==parent.id||t.sourceProofHash!==parent.entryConfig.athenaCapital.sourceProofHash)return false;
 const {hash,...core}=t;if(hash!==authorityHash(core)||t.verifiedAtMs>Number(parent.closedAtMs??Date.now()))return false;
 const exact=athenaStopTrigger(parent,{confirmed:true,...core});
 return exact?.hash===hash;
}
// Each authenticated broker SELL retains its cumulative accounting. Subsequent
// IOC intents keep the previous receipt array; native R44 exit identity claims
// already index every order/client pair in this field. No change to Saints.
const terminalExitStatuses=new Set(['executed','filled','canceled','cancelled','rejected','expired','ioc_response']);
export function athenaOwnedExitReceipts(entry,receipt=null){
 const prior=entry.exitExecutionState?.r44OwnedExitReceipts;
 const rows=Array.isArray(prior)?structuredClone(prior):[];
 if(!receipt||!(num(receipt.appliedFillCount)>0))return rows;
 const row={version:receipt.version,clientOrderId:receipt.clientOrderId,orderId:receipt.orderId,appliedFillCount:receipt.appliedFillCount,appliedFeeCents:receipt.appliedFeeCents,appliedNotionalCents:receipt.appliedNotionalCents,terminal:receipt.terminal,brokerStatus:receipt.brokerStatus,updatedAtMs:receipt.updatedAtMs};
 const i=rows.findIndex(r=>r.clientOrderId===row.clientOrderId);
 if(i<0)rows.push(row);else rows[i]=row;
 return rows;
}
const EXIT_INTENT_VERSION='R45-ATHENA-EXIT-INTENT-V1';
export function athenaExitIntents(entry){
 const rows=entry.exitExecutionState?.r45AthenaExitIntents;
 return Array.isArray(rows)?structuredClone(rows):[];
}
export function appendAthenaExitIntent(entry,clientOrderId,decision,atMs=Date.now()){
 const rows=athenaExitIntents(entry);
 if(!isAthenaCapitalEntry(entry)||entry.mode!=='LIVE'||typeof clientOrderId!=='string'||!clientOrderId||!Number.isSafeInteger(atMs)||atMs<entry.openedAtMs)throw Error('r45_athena_exit_intent_invalid');
 const trigger=decision?.r45AthenaStopTrigger??entry.stopGuardState?.r45AthenaStopTrigger;
 const reason=String(decision?.reason||'');
 const verified=reason==='hard_stop_loss'&&trigger&&verifiedAthenaStopTrigger({...entry,stopGuardState:{...entry.stopGuardState,r45AthenaStopTrigger:trigger}});
 const core={version:EXIT_INTENT_VERSION,entryId:entry.id,sourceProofHash:entry.entryConfig.athenaCapital.sourceProofHash,clientOrderId,reason,stopTriggerHash:verified?trigger.hash:null,atMs};
 if(rows.some(r=>r.clientOrderId===clientOrderId))throw Error('r45_athena_exit_intent_duplicate');
 rows.push({...core,hash:authorityHash(core)});return rows;
}
function validAthenaExitIntent(entry,intent,now){
 if(!intent||intent.version!==EXIT_INTENT_VERSION||intent.entryId!==entry.id||intent.sourceProofHash!==entry.entryConfig.athenaCapital.sourceProofHash||typeof intent.clientOrderId!=='string'||!intent.clientOrderId||!Number.isSafeInteger(intent.atMs)||intent.atMs<entry.openedAtMs||intent.atMs>now)return false;
 const {hash,...core}=intent;return hash===authorityHash(core);
}
// Inputs must come from complete authenticated broker history and have passed
// the existing per-order native ownership checks. Never infer a loss reason
// from an adverse price, a prefix, or a mutable closeReason alone.
export function athenaRecoveredExitEvidence(entry,orders,now=Date.now()){
 if(!isAthenaCapitalEntry(entry)||entry.mode!=='LIVE'||!Array.isArray(orders))return null;
 const intents=athenaExitIntents(entry),clients=new Set(),ids=new Set(),rows=[];
 for(const o of orders){
  const q=num(o?.fillCount),f=num(o?.feePaidCents),px=num(o?.averageFillPriceCents),status=String(o?.status||'').toLowerCase();
  if(!terminalExitStatuses.has(status)||typeof o.clientOrderId!=='string'||!o.clientOrderId||typeof o.orderId!=='string'||!o.orderId||clients.has(o.clientOrderId)||ids.has(o.orderId)||!(q>=0)||q>0&&!(f>=0&&px>0&&px<=100))return null;
  clients.add(o.clientOrderId);ids.add(o.orderId);
  // Preserve ownership even for terminal zero-fill SELLs. They carry no
  // economic delta and cannot select the qualifying final loss intent.
  if(q===0&&finite(o.feePaidCents)&&f!==0)return null;
  rows.push({version:'R11-EXIT-EXECUTION-RECEIPT',clientOrderId:o.clientOrderId,orderId:o.orderId,appliedFillCount:q,appliedFeeCents:q===0?0:f,appliedNotionalCents:q===0?0:q*px,terminal:true,brokerStatus:status,updatedAtMs:now});
 }
 const filledRows=rows.filter(r=>r.appliedFillCount>0);
 if(!filledRows.length)return null;
 // Prior persisted per-order economics cannot disappear or regress.
 for(const r of athenaOwnedExitReceipts(entry)){
  const next=rows.find(x=>x.clientOrderId===r.clientOrderId&&x.orderId===r.orderId);
  if(!next||next.appliedFillCount+1e-9<num(r.appliedFillCount)||next.appliedFeeCents+1e-7<num(r.appliedFeeCents)||next.appliedNotionalCents+1e-7<num(r.appliedNotionalCents))return null;
  if(near(next.appliedFillCount,r.appliedFillCount)&&(!near(next.appliedFeeCents,r.appliedFeeCents)||!near(next.appliedNotionalCents,r.appliedNotionalCents)))return null;
 }
 const matched=filledRows.map(r=>{const matches=intents.filter(i=>i.clientOrderId===r.clientOrderId&&validAthenaExitIntent(entry,i,now));return {r,i:matches.length===1?matches[0]:null};});
 const ordered=matched.every(x=>x.i)&&new Set(matched.map(x=>x.i.atMs)).size===matched.length;
 const last=ordered?matched.sort((a,b)=>a.i.atMs-b.i.atMs).at(-1):null;
 const t=entry.stopGuardState?.r45AthenaStopTrigger;
 const verifiedStop=last?.i.reason==='hard_stop_loss'&&t&&last.i.stopTriggerHash===t.hash&&t.verifiedAtMs<=last.i.atMs&&verifiedAthenaStopTrigger(entry);
 const final=last?.r??filledRows.at(-1);
 return {reason:verifiedStop?'hard_stop_loss':'broker_reconciled_exit',lastOrderId:final.orderId,receipt:{...final,r44OwnedExitReceipts:rows,r45AthenaExitIntents:intents},...(verifiedStop?{stopTrigger:t}:{})};
}
export function verifyAthenaLiveExit(parent){
 const s=parent.exitExecutionState,rows=s?.r44OwnedExitReceipts;
 if(!parent.exitOrderId||s?.version!=='R11-EXIT-EXECUTION-RECEIPT'||s.terminal!==true||!s.clientOrderId||s.orderId!==parent.exitOrderId||(parent.exitClientOrderId&&parent.exitClientOrderId!==s.clientOrderId)||!Array.isArray(rows)||!rows.length)return false;
 let count=0,fee=0,notional=0,last=null;const clients=new Set(),orders=new Set();
 for(const r of rows){
   const q=num(r?.appliedFillCount),f=num(r?.appliedFeeCents),v=num(r?.appliedNotionalCents),t=num(r?.updatedAtMs);
   if(r?.version!=='R11-EXIT-EXECUTION-RECEIPT'||r.terminal!==true||!terminalExitStatuses.has(String(r.brokerStatus).toLowerCase())||typeof r.clientOrderId!=='string'||!r.clientOrderId||typeof r.orderId!=='string'||!r.orderId||clients.has(r.clientOrderId)||orders.has(r.orderId)||!(q>=0&&f>=0&&(q===0?f===0&&v===0:v>0&&v<=100*q)&&Number.isSafeInteger(t)&&t>=parent.openedAtMs&&t<=parent.closedAtMs))return false;
   clients.add(r.clientOrderId);orders.add(r.orderId);count+=q;fee+=f;notional+=v;
   if(r.orderId===s.orderId&&r.clientOrderId===s.clientOrderId)last=r;
 }
 return !!last&&last.appliedFillCount>0&&near(last.appliedFillCount,s.appliedFillCount)&&near(last.appliedFeeCents,s.appliedFeeCents)&&near(last.appliedNotionalCents,s.appliedNotionalCents)&&near(count,parent.exitFilledCount,1e-9)&&near(fee,parent.exitFeeCents,1e-6)&&near(notional,parent.exitNotionalCents,1e-6);
}
/** R47: authenticate the complete economic loss, independent of the exit
 * strategy label. Existing verified hard-stop hashes remain byte-identical
 * so durable R45/R46 watches are not stranded by an upgrade. */
export function inspectAthenaCapitalLoss(parent,scope,now=Date.now()){
 if(!isAthenaCapitalEntry(parent)||parent.archived===true||parent.status!=='closed'||!sameShadowScope({...parent,resetEpoch:parent.shadowEpoch},scope))return deny('r47_athena_not_closed_in_scope');
 const a=parent.entryConfig.athenaCapital;
 if(!verifyAthenaCapitalAdmission(parent,scope))return deny('r46_athena_parent_admission_unverified');
 if(parent.entryConfig.aurora?.frozen!==true)return deny('r46_athena_frozen_protection_missing');
 const count=num(parent.count),entry=num(parent.entryPriceCents),exit=num(parent.exitPriceCents),ef=num(parent.entryFeeCents),xf=num(parent.exitFeeCents),notional=num(parent.exitNotionalCents),pnl=num(parent.pnlCents);
 if(!(count>0&&entry>0&&entry<100&&exit>=0&&exit<=100&&ef>=0&&xf>=0&&notional>=0&&notional<=100*count+1e-6&&pnl<0)||!near(parent.remainingCount,0)||!near(parent.exitFilledCount,count,1e-9)||!near(notional,exit*count,Math.max(1e-6,count*.501))||!near(pnl,notional-entry*count-ef-xf,1e-6)||!Number.isSafeInteger(parent.openedAtMs)||parent.openedAtMs<scope.resetEpoch||!Number.isSafeInteger(parent.closedAtMs)||parent.closedAtMs<parent.openedAtMs||parent.closedAtMs>now||typeof parent.closeReason!=='string'||!parent.closeReason.trim())return deny('r46_athena_loss_economics_unverified');
 let exitKind='modeled';
 if(parent.mode==='LIVE'){
  if(a.dispatchState!=='INTENT'||!verifiedLiveCapitalParentEntryFill(parent).ok)return deny('r46_athena_live_entry_fill_unverified');
  const evidence=verifyLiveRecoveryParentExit(parent,now);
  if(!evidence.ok)return deny(evidence.reason==='r46_saint_exit_evidence_incomplete'?'r47_athena_live_exit_evidence_incomplete':evidence.reason);
  exitKind=evidence.kind;
 }else{
  const f=parent.entryConfig.modeledEntryFill,policy=parent.entryConfig.capitalEconomicPolicy;
  if(parent.mode!=='SIMULATION'||a.dispatchState!=='SIM_FUNDED'||parent.entryOrderId||parent.entryClientOrderId||parent.exitOrderId||parent.exitClientOrderId||f?.feeAuthority!=='MODELED_NOT_BROKER'||typeof policy?.version!=='string'||f.version!==policy.version||!near(f.count,count)||!near(f.priceCents,entry)||!near(f.feeCents,ef))return deny('r46_athena_sim_fill_unverified');
 }
 const triggerVerified=parent.closeReason==='hard_stop_loss'&&verifiedAthenaStopTrigger(parent);
 const legacy=triggerVerified&&exit<100&&(parent.mode==='SIMULATION'||exitKind==='sell'&&verifyAthenaLiveExit(parent));
 const proof={version:legacy?ATHENA_CAPITAL_VERSION:'R47-ATHENA-NET-LOSS-V1',authorization:legacy?'VALID_CAPITAL_ATHENA_HARD_STOP':'VALID_CAPITAL_ATHENA_NET_LOSS',scope:{systemName:scope.systemName,ownerId:scope.ownerId,mode:scope.mode,resetEpoch:scope.resetEpoch},parentEntryId:parent.id,sourceProofHash:a.sourceProofHash,stopTriggerHash:triggerVerified?parent.stopGuardState.r45AthenaStopTrigger.hash:null,exitReceiptHash:parent.mode==='LIVE'?authorityHash(legacy?parent.exitExecutionState.r44OwnedExitReceipts:{kind:exitKind,state:parent.exitExecutionState}):null,full:true,count,filled:count,entryPriceCents:entry,exitPriceCents:exit,pnlCents:pnl,entryFeeCents:ef,exitFeeCents:xf,exitNotionalCents:notional,closedAtMs:parent.closedAtMs,closeReason:parent.closeReason,entryOrderId:parent.entryOrderId||null,exitOrderId:parent.exitOrderId||null};
 return {ok:true,exitKind,authorization:{parent,proof,proofHash:authorityHash(proof)}};
}

export function athenaCapitalLossAuthorization(parent,scope,now=Date.now()){
 return inspectAthenaCapitalLoss(parent,scope,now).authorization??null;
}
