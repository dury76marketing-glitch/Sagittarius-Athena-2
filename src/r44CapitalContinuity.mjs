/** R44 capital authorization continuity. A replacement order is permitted
 * only after a durable, exact-attempt proof that its transport never began.
 * Human-readable error text is diagnostic, never submission evidence. */
export const R44_CONTINUITY_VERSION='R44-CAPITAL-AUTHORIZATION-CONTINUITY-V1';
export const R44_TRANSPORT_VERSION='R44-TRANSPORT-DISPOSITION-V2';
// Technical PostgreSQL integer boundary, not a transient-failure retry quota.
export const R44_MAX_ATTEMPT_NO=2147483646;
export const R44_RETRY_BURST=3; // initial + three retries, then evidence-driven defer
const identityKeys=['authorizationId','seat','attemptNo','claimRevision','entryId','clientOrderId'];
const textId=x=>typeof x==='string'&&x.length>0&&x.length<=240&&x.trim()===x;
const localPhases=new Map([
  ['GOLDEN_SAINT_EXECUTION',new Set(['LOCAL_PREFLIGHT'])],
  ['KALSHI_ORDER_BUILD',new Set(['ORDER_BUILD'])],
  ['KALSHI_CLONE_ADMISSION',new Set(['CLONE_ADMISSION'])],
  ['REQUEST_LANE',new Set(['QUEUE_ADMISSION','QUEUE_WAIT','QUEUE_START_DEADLINE'])],
  ['KALSHI_DISPATCH_GUARD',new Set(['BEFORE_DISPATCH','FINAL_CONFIRMATION','DEADLINE'])],
  ['NATIVE_DISPATCH_RECOVERY',new Set(['DURABLE_INTENT_ABSENT'])],
]);
const terminal=new Set(['executed','filled','canceled','cancelled','rejected','expired']);
export function r44ValidAttemptIdentity(x){
  return !!x&&textId(x.authorizationId)&&textId(x.entryId)&&textId(x.clientOrderId)
    &&Number.isSafeInteger(x.seat)&&x.seat>=1&&x.seat<=20
    &&Number.isSafeInteger(x.attemptNo)&&x.attemptNo>=0&&x.attemptNo<=R44_MAX_ATTEMPT_NO
    &&Number.isSafeInteger(x.claimRevision)&&x.claimRevision>=1;
}
export function r44AttemptIdentity(entry){
  const c=entry?.entryConfig?.goldenSaintR17;
  const x={authorizationId:c?.watchAuthorizationId,seat:c?.seat,attemptNo:c?.attemptNo,
    claimRevision:c?.claimRevision,entryId:entry?.id,clientOrderId:entry?.entryClientOrderId};
  return r44ValidAttemptIdentity(x)?Object.freeze(x):null;
}
export function r44NoSendReason(reason){
  const s=String(reason||'');return /^[a-z][a-z0-9_]{1,119}$/.test(s)?s:'r44_local_no_send_other';
}
// Qualification and terminal scope/strategy decisions belong to the repository
// and current card. A transient count must never consume surviving authority.
export function r44RetryableNoSend(reason,attemptNo){
  return Number.isSafeInteger(attemptNo)&&attemptNo>=0&&attemptNo<R44_MAX_ATTEMPT_NO
    &&typeof reason==='string'&&r44NoSendReason(reason)===reason;
}
export function r44LocalNoSendReceipt(identity,reason,{source='GOLDEN_SAINT_EXECUTION',phase='LOCAL_PREFLIGHT',dispatchToken=null}={}){
  if(!r44ValidAttemptIdentity(identity)||!localPhases.get(source)?.has(phase)
    ||dispatchToken!==null&&(!textId(dispatchToken)||source!=='KALSHI_DISPATCH_GUARD'
      ||!['FINAL_CONFIRMATION','DEADLINE'].includes(phase)))
    throw Error('r44_local_transport_evidence_invalid');
  const frozenIdentity=Object.freeze(Object.fromEntries(identityKeys.map(k=>[k,identity[k]])));
  const safeReason=r44NoSendReason(reason);
  return {ok:false,notSubmitted:true,ambiguous:false,orderId:null,fillCount:0,
    clientOrderId:identity.clientOrderId,priorAttemptsSubmitted:0,httpStatus:0,
    localRejectionReason:safeReason,
    transportEvidence:Object.freeze({version:R44_TRANSPORT_VERSION,identity:frozenIdentity,
      source,phase,dispatchToken,transportStarted:false,submissions:0,reason:safeReason})};
}
export function r44TransportDisposition(receipt,identity){
  const denied=reason=>({kind:'UNCERTAIN',retryAllowed:false,reason});
  if(!r44ValidAttemptIdentity(identity))return denied('r44_attempt_identity_missing');
  // Authenticated readback is deliberately distinct from an order POST receipt.
  // Only the existing verifier can produce authoritative order/fill evidence.
  const order=receipt?.authoritative===true&&receipt?.found===true?receipt.order:null;
  if(order){
    if(order.clientOrderId!==identity.clientOrderId||!textId(order.orderId)
      ||order.ambiguous===true||!Number.isFinite(order.fillCount)||order.fillCount<0)
      return denied('r44_authenticated_receipt_identity_invalid');
    if(order.fillCount>0)return {kind:'AUTHENTICATED_FUNDED',retryAllowed:false,reason:'broker_verified_fill'};
    if(terminal.has(String(order.status)))
      return {kind:'BROKER_TERMINAL_UNFILLED',retryAllowed:false,reason:'broker_verified_terminal_zero_fill'};
    return {kind:'POSSIBLY_SUBMITTED',retryAllowed:false,reason:'broker_verified_nonterminal_order'};
  }
  const proof=receipt?.transportEvidence;
  if(receipt?.notSubmitted===true){
    if(receipt.ambiguous!==false||receipt.orderId!==null||receipt.fillCount!==0
      ||receipt.clientOrderId!==identity.clientOrderId||receipt.priorAttemptsSubmitted!==0
      ||proof?.version!==R44_TRANSPORT_VERSION||!r44ValidAttemptIdentity(proof.identity)
      ||identityKeys.some(k=>proof.identity[k]!==identity[k])
      ||!localPhases.get(proof.source)?.has(proof.phase)
      ||proof.dispatchToken!=null&&(!textId(proof.dispatchToken)||proof.source!=='KALSHI_DISPATCH_GUARD'
        ||!['FINAL_CONFIRMATION','DEADLINE'].includes(proof.phase))
      ||proof.transportStarted!==false||proof.submissions!==0
      ||proof.reason!==receipt.localRejectionReason||r44NoSendReason(proof.reason)!==proof.reason
      ||receipt.httpStatus!==0||receipt.authoritative===true||receipt.order
      ||receipt.raw?.order||receipt.raw?.order_id||receipt.raw?.fill_count_fp||receipt.raw?.fill_count)
      return denied('r44_local_no_send_proof_incomplete_or_conflicting');
    return {kind:'LOCAL_NO_SEND',retryAllowed:true,reason:proof.reason};
  }
  if(receipt?.ambiguous===true)return denied('r44_transport_outcome_ambiguous');
  if(receipt?.clientOrderId===identity.clientOrderId&&(textId(receipt.orderId)
    ||Number.isSafeInteger(receipt.priorAttemptsSubmitted)&&receipt.priorAttemptsSubmitted>0))
    return {kind:'POSSIBLY_SUBMITTED',retryAllowed:false,reason:'r44_transport_started_or_order_receipt'};
  return denied('r44_transport_outcome_unclassified');
}
export function r44PositiveNoSend(receipt,identity){
  return r44TransportDisposition(receipt,identity).kind==='LOCAL_NO_SEND';
}
export function r44RetryDelay(attemptNo){
  if(!Number.isSafeInteger(attemptNo)||attemptNo<0)throw Error('r44_retry_attempt_invalid');
  return Math.min(12000,1500*2**(attemptNo%(R44_RETRY_BURST+1)));
}
// Every prior attempt must carry its own exact durable no-send proof. Legacy
// candidate rows without explicit submission evidence cannot be retried.
export function r44SeatPlan(rows,maximum,{live=true}={}){
  if(!Array.isArray(rows)||!Number.isSafeInteger(maximum)||maximum<1||maximum>20)
    throw Error('r44_seat_plan_invalid');
  const grouped=new Map();
  for(const row of rows){
    const seat=Number(row.seat),a=Number(row.attempt_no??0);
    if(!Number.isSafeInteger(seat)||seat<1||seat>20||!Number.isSafeInteger(a)||a<0||a>R44_MAX_ATTEMPT_NO)
      throw Error('r44_seat_attempt_invalid');
    if(!grouped.has(seat))grouped.set(seat,[]);grouped.get(seat).push({...row,attempt_no:a});
  }
  const out=[];
  for(let seat=1;seat<=maximum;seat++){
    const history=(grouped.get(seat)||[]).sort((a,b)=>a.attempt_no-b.attempt_no);
    if(!history.length){out.push({seat,attemptNo:0});continue;}
    if(!live)continue;
    if(history.some((x,i)=>x.attempt_no!==i))throw Error('r44_seat_attempt_sequence_invalid');
    const last=history.at(-1);
    if(history.every(x=>x.state==='DENIED_NO_SEND'&&x.retryable_no_send===true
      &&r44RetryableNoSend(x.no_send_reason,x.attempt_no)
      &&r44PositiveNoSend(x.no_send_proof,{authorizationId:x.authorization_id,seat,
        attemptNo:x.attempt_no,claimRevision:Number(x.claim_revision),entryId:x.entry_id,
        clientOrderId:x.client_order_id})))out.push({seat,attemptNo:last.attempt_no+1});
  }
  return out;
}
