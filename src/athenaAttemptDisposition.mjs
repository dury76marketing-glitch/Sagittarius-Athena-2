/** R50-RC3: the source entitlement and financial attempt have one disposition.
 * Pure evidence readers: they never send orders or grant transport authority.
 * Only a fully verified, exact-attempt local no-send releases an entitlement.
 */
import {authorityHash} from './authority.mjs';
import {isAthenaCapitalEntry} from './doctrine.mjs';
import {validateShadowEntry,shadowAdmissionId,sameShadowScope,shadowScope} from './shadowProtocol.mjs';
import {r44PositiveNoSend,R44_MAX_ATTEMPT_NO} from './r44CapitalContinuity.mjs';
const finite=v=>(typeof v==='number'||typeof v==='string'&&v.trim()!=='')&&Number.isFinite(Number(v));
const near=(a,b,tol=1e-7)=>finite(a)&&finite(b)&&Math.abs(Number(a)-Number(b))<=tol;
const scopeArgs=s=>[s.systemName,s.ownerId,s.mode,s.resetEpoch];
export function athenaCapitalIdentity(entry){const a=entry?.entryConfig?.athenaCapital;return {authorizationId:a?.groupId,seat:a?.seat,attemptNo:a?.attemptNo??0,claimRevision:1,entryId:entry?.id,clientOrderId:entry?.entryClientOrderId};}
export function athenaAttemptEntryId(sourceAdmissionId,attemptNo){
 if(typeof sourceAdmissionId!=='string'||!sourceAdmissionId.startsWith('SHADOW:')||!Number.isSafeInteger(attemptNo)||attemptNo<0||attemptNo>R44_MAX_ATTEMPT_NO)throw Error('r50_athena_attempt_identity_invalid');
 return `R50:ATHENA:${authorityHash({sourceAdmissionId,attemptNo})}`;
}
export function athenaCertifiedNoSend(entry,scope){
 const a=entry?.entryConfig?.athenaCapital,p=a?.noSendProof;
 if(!isAthenaCapitalEntry(entry)||entry.mode!=='LIVE'||entry.status!=='rejected'||entry.closeReason!=='r45_athena_proven_no_send'||!sameShadowScope({...entry,resetEpoch:entry.shadowEpoch},scope)||!sameShadowScope(a,scope)||a?.dispatchState!=='DENIED_NO_SEND'||!entry.entryClientOrderId||entry.entryOrderId||entry.exitOrderId||entry.exitClientOrderId||entry.entryConfig?.entryFillProof?.authoritative===true||entry.entryConfig?.r44BrokerTerminalNoFill||!near(entry.remainingCount,0)||!near(entry.exitFilledCount,0)||!near(entry.exitNotionalCents,0)||!near(entry.entryFeeCents,0)||!near(entry.exitFeeCents,0)||!near(entry.pnlCents,0)||!verifyAthenaCapitalAdmission(entry,scope))return false;
 const identity=athenaCapitalIdentity(entry);
 if(a.dispatchToken&&p?.dispatchToken!==a.dispatchToken)return false;
 return r44PositiveNoSend({notSubmitted:true,ambiguous:false,orderId:null,fillCount:0,clientOrderId:identity.clientOrderId,priorAttemptsSubmitted:0,httpStatus:0,localRejectionReason:p?.reason,transportEvidence:p},identity);
}
export function verifyAthenaCapitalAdmission(parent,scope){
 if(!isAthenaCapitalEntry(parent))return false;
 const a=parent.entryConfig.athenaCapital,w=a.sourceWitness;
 if(!w||typeof w!=='object'||a.sourceProofHash!==authorityHash(w)||
   a.entryId!==parent.id||a.sourceTradeId!==parent.sourceTradeId||a.ticker!==parent.ticker||a.eventTicker!==parent.eventTicker||!sameShadowScope(a,scope)||
   a.seat!==1||a.maximumSeats!==1||
   !Number.isSafeInteger(a.admittedAtMs)||a.admittedAtMs<parent.openedAtMs||a.admittedAtMs>Number(parent.closedAtMs??Date.now()))return false;
 const sourceId=a.sourceAdmissionId??parent.id;
 if(a.sourceAdmissionId!=null){try{if(athenaAttemptEntryId(sourceId,a.attemptNo)!==parent.id)return false;}catch{return false;}}else if(a.attemptNo!=null)return false;
 if(w.id!==sourceId||w.sourceTradeId!==parent.sourceTradeId||w.ticker!==parent.ticker||w.eventTicker!==parent.eventTicker||w.conceptName!==parent.conceptName||w.openedAtMs!==parent.openedAtMs||
   w.sourceFeeder!==(parent.sourceFeeder??null)||!sameShadowScope({...w,resetEpoch:w.entryConfig?.shadowSaint?.resetEpoch},scope))return false;
 if(a.groupId!==`R45:ATHENA:${authorityHash([...scopeArgs(scope),parent.sourceTradeId,parent.ticker])}`||!Number.isSafeInteger(w.count)||w.count<1||Number(parent.count)>w.count+1e-9)return false;
 const source={...w,status:'open',remainingCount:w.count,executionClass:'SHADOW_SAINT',shadowEpoch:scope.resetEpoch,archived:false};
 try{
   if(shadowAdmissionId(source,a.seat)!==sourceId||validateShadowEntry(source,a.admittedAtMs))return false;
 }catch{return false;}
 // The unchanged source command and qualification settings must remain the
 // same command that owned the capital reservation.
 const cfg=parent.entryConfig,original=w.entryConfig;
 for(const k of ['ci1WallCloneFire','athenaFire','crystalWallFire','justiceArrowFire','legacyQualification','finalEntryConfirmation','executionSettingsHash']){
   if(authorityHash(cfg[k]??null)!==authorityHash(original[k]??null))return false;
 }
 return true;
}

const terminalStatuses=new Set(['executed','filled','canceled','cancelled','rejected','expired']);
const attemptKeys=['authorizationId','seat','attemptNo','claimRevision','entryId','clientOrderId'];
// A broker-confirmed zero-fill is a consumed order attempt, not a local no-send.
// This diagnostic receipt preserves the existing terminal/no-repeat policy.
export function athenaTerminalNoFillReceipt(entry,inspected,now=Date.now()){
 const o=inspected?.order;
 if(!isAthenaCapitalEntry(entry)||entry.mode!=='LIVE'||entry.status!=='entry_pending'
   ||inspected?.found!==true||inspected.authoritative!==true||!o
   ||typeof o.orderId!=='string'||!o.orderId||o.clientOrderId!==entry.entryClientOrderId
   ||entry.entryOrderId&&entry.entryOrderId!==o.orderId||o.ambiguous===true
   ||o.fillCount!==0||!terminalStatuses.has(String(o.status||'').toLowerCase())
   ||Number(entry.entryConfig?.entryFillProof?.filledCount)>0
   ||!Number.isSafeInteger(now)||now<Number(entry.openedAtMs))return null;
 const identity=athenaCapitalIdentity(entry),a=entry.entryConfig.athenaCapital;
 return {version:'R44-BROKER-TERMINAL-NO-FILL-V1',authoritative:true,
   disposition:'BROKER_TERMINAL_UNFILLED',retryAllowed:false,identity,
   systemName:entry.systemName,ownerId:entry.ownerId,mode:entry.mode,resetEpoch:a.resetEpoch,
   sourceAdmissionId:a.sourceAdmissionId??a.sourceWitness?.id,
   orderId:o.orderId,clientOrderId:entry.entryClientOrderId,filledCount:0,
   brokerStatus:String(o.status).toLowerCase(),observedAtMs:now};
}
export function athenaVerifiedTerminalNoFill(entry,scope){
 const r=entry?.entryConfig?.r44BrokerTerminalNoFill,a=entry?.entryConfig?.athenaCapital;
 if(!isAthenaCapitalEntry(entry)||entry.mode!=='LIVE'||entry.status!=='rejected'
   ||!sameShadowScope({...entry,resetEpoch:entry.shadowEpoch},scope)||!sameShadowScope(a,scope)
   ||!sameShadowScope(r,scope)||r?.version!=='R44-BROKER-TERMINAL-NO-FILL-V1'
   ||r.authoritative!==true||r.disposition!=='BROKER_TERMINAL_UNFILLED'||r.retryAllowed!==false
   ||r.orderId!==entry.entryOrderId||!r.orderId||r.clientOrderId!==entry.entryClientOrderId
   ||r.filledCount!==0||!terminalStatuses.has(r.brokerStatus)
   ||!Number.isSafeInteger(r.observedAtMs)||r.observedAtMs<Number(entry.openedAtMs)
   ||r.sourceAdmissionId!==(a.sourceAdmissionId??a.sourceWitness?.id)
   ||!near(entry.remainingCount,0)||Number(entry.entryConfig?.entryFillProof?.filledCount)>0)return false;
 const identity=athenaCapitalIdentity(entry);
 return attemptKeys.every(k=>r.identity?.[k]===identity[k]);
}
export function athenaAttemptDisposition(entry,scope){
 if(!isAthenaCapitalEntry(entry))return null;
 // Runtime readers pass settings (resetTimestampMs); native transactions pass
 // a captured scope (resetEpoch). Normalize once before exact proof replay.
 try{scope=shadowScope(scope);}catch{return {kind:'OUT_OF_SCOPE',consumes:false,stable:false,retryAllowed:false};}
 if(!sameShadowScope({...entry,resetEpoch:entry.shadowEpoch},scope)
   ||!sameShadowScope(entry.entryConfig.athenaCapital,scope))
  return {kind:'OUT_OF_SCOPE',consumes:false,stable:false,retryAllowed:false};
 if(athenaCertifiedNoSend(entry,scope))
  return {kind:'LOCAL_NO_SEND',consumes:false,stable:false,retryAllowed:true};
 if(athenaVerifiedTerminalNoFill(entry,scope))
  return {kind:'BROKER_TERMINAL_UNFILLED',consumes:true,stable:true,retryAllowed:false};
 const status=String(entry.status||'');
 if(['open','closed','exit_pending'].includes(status))
  return {kind:'FUNDED_OR_CLOSED',consumes:true,stable:true,retryAllowed:false};
 if(['entry_pending','pending_recovery'].includes(status))
  return {kind:'OWNED_PENDING',consumes:true,stable:false,retryAllowed:false};
 // Rejected/unknown text cannot prove no transmission. Older terminal rows
 // remain consumed, without inventing authenticated evidence for history.
 return {kind:'UNVERIFIED_TERMINAL',consumes:true,stable:false,retryAllowed:false};
}
