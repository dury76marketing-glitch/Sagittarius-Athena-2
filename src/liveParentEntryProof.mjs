import {verifySettlementOwnerMembership} from './settlementOwnership.mjs';
/**
 * Fail-closed financial identity fence for a fully closed LIVE capital parent.
 * A broker order number is only an order receipt, not proof of owned fills.
 * ProfitGuard.reconcilePending writes ENTRY-FILL-REPORT-V1 after authoritative
 * order and complete fill-history readback. This validator confirms that the
 * same report matches the reconciled ledger fields before any recovery watch
 * can be authorized. SHADOW and SIM behavior is unchanged.
 */
const amount = value => (typeof value==='number'||typeof value==='string'&&value.trim()!=='')?Number(value):NaN;
const close = (a,b,tol=1e-6) => Number.isFinite(amount(a)) &&
  Number.isFinite(amount(b)) && Math.abs(amount(a)-amount(b)) <= tol;

export function verifiedLiveCapitalParentEntryFill(entry) {
  if(entry?.mode !== 'LIVE') return {ok:true,reason:'not_live_parent'};
  const proof=entry?.entryConfig?.entryFillProof;
  const count=amount(entry?.count),price=amount(entry?.entryPriceCents),fee=amount(entry?.entryFeeCents);
  if(!entry?.entryOrderId || !entry?.entryClientOrderId || !proof ||
    proof.version !== 'ENTRY-FILL-REPORT-V1' || proof.authoritative !== true ||
    String(proof.orderId || '') !== String(entry.entryOrderId) ||
    String(proof.clientOrderId || '') !== String(entry.entryClientOrderId) ||
    !Number.isFinite(count) || count <= 0 || !Number.isFinite(price) || price <= 0 || price >= 100 ||
    !Number.isFinite(fee) || fee < 0 ||
    !close(proof.filledCount,count,1e-9) ||
    !close(proof.averageFillPriceCents,price) ||
    !close(proof.feePaidCents,fee))
    return {ok:false,reason:'live_parent_entry_fill_proof_incomplete_or_mismatched'};
  return {ok:true,reason:'live_parent_entry_fill_matches_ledger'};
}

/** The matching PostgreSQL fence runs inside the same scoped seat transaction.
 * SQL null handling is explicit: absent evidence never passes an OR predicate.
 * Numeric epsilon matches the JS validator for broker float serialization.
 */
export function liveCapitalParentEntryFillSql(alias='p') {
  if(alias !== 'p') throw new Error('live_parent_sql_alias_invalid');
  return `(${alias}.mode='LIVE' and (
    ${alias}.entry_order_id is null or ${alias}.entry_client_order_id is null
    or ${alias}.entry_config#>>'{entryFillProof,version}' is distinct from 'ENTRY-FILL-REPORT-V1'
    or ${alias}.entry_config#>>'{entryFillProof,authoritative}' is distinct from 'true'
    or ${alias}.entry_config#>>'{entryFillProof,orderId}' is distinct from ${alias}.entry_order_id
    or ${alias}.entry_config#>>'{entryFillProof,clientOrderId}' is distinct from ${alias}.entry_client_order_id
    or abs(coalesce((${alias}.entry_config#>>'{entryFillProof,filledCount}')::double precision,-1)-${alias}.count)>0.000000001
    or abs(coalesce((${alias}.entry_config#>>'{entryFillProof,averageFillPriceCents}')::double precision,-1)-${alias}.entry_price_cents)>0.000001
    or abs(coalesce((${alias}.entry_config#>>'{entryFillProof,feePaidCents}')::double precision,-1)-${alias}.entry_fee_cents)>0.000001
  ))`;
}

// R46: financial evidence for R17 capital closures. These functions do not
// send orders, change position economics, or authorize a recovery on their
// own. Only the existing authenticated readback writers and native scoped
// parent transaction may consume the contract.
import {R17_GOLDEN_CAPITAL_CONCEPTS,isAthenaCapitalEntry} from './doctrine.mjs';
import {authorityHash} from './authority.mjs';
const receiptVersion='R11-EXIT-EXECUTION-RECEIPT';
const settlementSellVersion='R46-ACCOUNT-SETTLEMENT-SELL-V1';
const terminalStatuses=new Set(['executed','filled','canceled','cancelled','rejected','expired','ioc_response']);
const textId=v=>typeof v==='string'&&v.trim().length>0;
const nonnegative=v=>Number.isFinite(amount(v))&&amount(v)>=0;
const validTime=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const invalid=reason=>({ok:false,reason});
export const isGoldSaintCapitalEntry=e=>e?.executionClass==='CAPITAL'&&e?.entryConfig?.executionClass==='CAPITAL'&&R17_GOLDEN_CAPITAL_CONCEPTS.includes(e.conceptName);
export const isRecoveryEvidenceCapitalEntry=e=>isGoldSaintCapitalEntry(e)||isAthenaCapitalEntry(e);
function compactExitReceipt(r){
  if(!r||!textId(r.clientOrderId)||!textId(r.orderId))return null;
  return {version:r.version,clientOrderId:r.clientOrderId,orderId:r.orderId,
    appliedFillCount:r.appliedFillCount,appliedFeeCents:r.appliedFeeCents,
    appliedNotionalCents:r.appliedNotionalCents,terminal:r.terminal,brokerStatus:r.brokerStatus,updatedAtMs:r.updatedAtMs};
}
function sameReceiptIdentity(a,b){return a?.clientOrderId===b?.clientOrderId&&a?.orderId===b?.orderId;}
function sameReceiptEconomics(a,b){return close(a?.appliedFillCount,b?.appliedFillCount,1e-9)&&close(a?.appliedFeeCents,b?.appliedFeeCents)&&close(a?.appliedNotionalCents,b?.appliedNotionalCents);}
function completeReceipt(r,{allowAccountSettlement=false,terminalRequired=true,openedAtMs=0,now=Date.now()}={}){
  if(!r||!textId(r.clientOrderId)||!textId(r.orderId)||!validTime(r.updatedAtMs,openedAtMs,now)
    ||!nonnegative(r.appliedFillCount)||!nonnegative(r.appliedFeeCents)||!nonnegative(r.appliedNotionalCents))return false;
  const qty=amount(r.appliedFillCount),fee=amount(r.appliedFeeCents),notional=amount(r.appliedNotionalCents);
  if(qty===0?(fee!==0||notional!==0):!(notional>0&&notional<=100*qty+1e-7))return false;
  if(r.version===settlementSellVersion)return allowAccountSettlement&&r.terminal===true&&r.brokerStatus==='account_settlement';
  if(r.version!==receiptVersion||typeof r.terminal!=='boolean')return false;
  return r.terminal===true?terminalStatuses.has(String(r.brokerStatus||'').toLowerCase()):!terminalRequired;
}
// Preserve older receipts across a new SELL intent, including the current
// R11 receipt of a pre-R46 row. Never let a malformed/incomplete historical
// receipt veto an otherwise necessary protective SELL. Contradictions remain
// visible to the recovery proof validator instead of being overwritten.
export function saintOwnedExitReceipts(entry,receipt=null){
  const s=entry?.exitExecutionState||{};
  const rows=Array.isArray(s.r44OwnedExitReceipts)?structuredClone(s.r44OwnedExitReceipts):[];
  const merge=r=>{
    const x=compactExitReceipt(r);if(!x||x.version!==receiptVersion||!completeReceipt(x,{terminalRequired:false,openedAtMs:Number(entry.openedAtMs)||0,now:Math.max(Date.now(),Number(x.updatedAtMs)||0)}))return;
    const i=rows.findIndex(y=>sameReceiptIdentity(y,x));
    if(i<0){rows.push(x);return;}
    const old=rows[i];
    // An identity-only historical record is not financial evidence. It can
    // be enriched only by the same exact authenticated order readback.
    if(old.version==null&&old.appliedFillCount==null&&old.appliedFeeCents==null&&old.appliedNotionalCents==null){rows[i]=x;return;}
    const monotone=nonnegative(old.appliedFillCount)&&nonnegative(old.appliedFeeCents)&&nonnegative(old.appliedNotionalCents)
      &&amount(x.appliedFillCount)+1e-9>=amount(old.appliedFillCount)
      &&amount(x.appliedFeeCents)+1e-7>=amount(old.appliedFeeCents)
      &&amount(x.appliedNotionalCents)+1e-7>=amount(old.appliedNotionalCents)
      &&(!close(x.appliedFillCount,old.appliedFillCount,1e-9)||sameReceiptEconomics(x,old));
    if(monotone&&(old.terminal!==true||x.terminal===true&&sameReceiptEconomics(x,old))){rows[i]=x;return;}
    if(!sameReceiptEconomics(old,x)&&!rows.some(y=>sameReceiptIdentity(y,x)&&sameReceiptEconomics(y,x)))rows.push(x);
  };
  // A top-level settlement record can carry the last R11 receipt's fields,
  // but its terminal marker refers to the settlement, not an unfilled order.
  if(!s.settlementConfirmed)merge(s);
  merge(receipt);
  return rows;
}
function receiptTotals(rows,entry,now,{allowAccountSettlement=false}={}){
  if(!Array.isArray(rows))return null;
  let count=0,fee=0,notional=0;const clients=new Set(),orders=new Set();
  for(const r of rows){
    if(!completeReceipt(r,{allowAccountSettlement,openedAtMs:entry.openedAtMs,now})||clients.has(r.clientOrderId)||orders.has(r.orderId)
      ||r.clientOrderId===entry.entryClientOrderId||r.orderId===entry.entryOrderId)return null;
    clients.add(r.clientOrderId);orders.add(r.orderId);count+=amount(r.appliedFillCount);fee+=amount(r.appliedFeeCents);notional+=amount(r.appliedNotionalCents);
  }
  return {count,fee,notional,clients,orders};
}
// Only for complete, terminal order histories authenticated by KalshiClient.
// Prefix/clone ownership and the native identity claims are independently
// checked by the caller. Existing positive receipts cannot disappear or be
// revised to inconsistent economics.
export function saintReceiptsFromAuthenticatedOrders(entry,orders,now=Date.now()){
  if(!isRecoveryEvidenceCapitalEntry(entry)||entry.mode!=='LIVE'||!Array.isArray(orders))return null;
  const rows=[];
  for(const o of orders){
    const q=amount(o?.fillCount),f=amount(o?.feePaidCents),px=amount(o?.averageFillPriceCents),status=String(o?.status||'').toLowerCase();
    if(!terminalStatuses.has(status)||!textId(o.clientOrderId)||!textId(o.orderId)||!(q>=0)
      ||(q>0&&!(f>=0&&px>0&&px<=100))||(q===0&&o.feePaidCents!=null&&!close(f,0)))return null;
    rows.push({version:receiptVersion,clientOrderId:o.clientOrderId,orderId:o.orderId,appliedFillCount:q,
      appliedFeeCents:q?f:0,appliedNotionalCents:q?q*px:0,terminal:true,brokerStatus:status,updatedAtMs:now});
  }
  if(!receiptTotals(rows,entry,now))return null;
  for(const prior of saintOwnedExitReceipts(entry)){
    const exact=rows.find(r=>sameReceiptIdentity(r,prior));
    if(!exact)return null;
    if(prior.version==null&&prior.appliedFillCount==null&&prior.appliedFeeCents==null&&prior.appliedNotionalCents==null)continue;
    if(!completeReceipt(prior,{allowAccountSettlement:true,terminalRequired:false,openedAtMs:entry.openedAtMs,now}))return null;
    if(amount(exact.appliedFillCount)+1e-9<amount(prior.appliedFillCount)||amount(exact.appliedFeeCents)+1e-7<amount(prior.appliedFeeCents)
      ||amount(exact.appliedNotionalCents)+1e-7<amount(prior.appliedNotionalCents)
      ||((prior.terminal===true||close(exact.appliedFillCount,prior.appliedFillCount,1e-9))&&!sameReceiptEconomics(prior,exact)))return null;
  }
  return rows;
}
function validSettlementProof(entry,s,p,now,flat=false){
  const count=amount(entry.count),q=amount(p?.quantity),outcome=String(p?.marketResult||'');
  const payout=outcome==='yes'?100:outcome==='no'?0:NaN;
  if(s?.terminal!==true||s.settlementConfirmed!==true||!p||p.ticker!==entry.ticker||!Number.isFinite(payout)
    ||p.entryOrderId!==entry.entryOrderId||p.entryClientOrderId!==entry.entryClientOrderId
    ||!nonnegative(p.exchangeIndex)||!Number.isSafeInteger(Number(p.exchangeIndex))
    ||!close(p.exchangeIndex,entry.entryConfig?.brokerRouting?.exchangeIndex,0)
    ||!validTime(p.settledAtMs,entry.openedAtMs,now+30_000)||!validTime(s.settlementConfirmedAtMs,entry.openedAtMs,now+30_000)
    ||!(q>0&&q<=count+1e-9)||!close(p.revenueCents,payout*q)
    ||(s.settlementPriceCents!=null&&!close(s.settlementPriceCents,payout)))return null;
  if(!flat&&!close(s.settlementPriceCents,payout))return null;
  const v=p.version;
  let soldCount=0,soldFee=0,soldProceeds=null;
  if(v==='LIVE-SETTLEMENT-ACCOUNT-RECEIPT-V1'&&!flat){
    if(!close(p.entryFillCount,count,1e-9)||!close(p.entryFillFeeCents,entry.entryFeeCents)||!close(q,count,1e-9))return null;
  }else if(['LIVE-MULTISEAT-SETTLEMENT-V2','LIVE-MULTISEAT-SETTLEMENT-V3'].includes(v)&&!flat){
    if(!close(p.entryFillCount,count,1e-9)||!close(p.entryFillFeeCents,entry.entryFeeCents)
      ||(v==='LIVE-MULTISEAT-SETTLEMENT-V3'?!verifySettlementOwnerMembership(entry.id,p.ownerSeatProof)
        :!Array.isArray(p.ownerSeatIds)||!p.ownerSeatIds.includes(entry.id)||new Set(p.ownerSeatIds).size!==p.ownerSeatIds.length)
      ||!nonnegative(p.accountQuantity)||!nonnegative(p.accountRevenueCents)||!nonnegative(p.verifiedSellCount)||!nonnegative(p.verifiedSellFeeCents))return null;
    soldCount=amount(p.verifiedSellCount);soldFee=amount(p.verifiedSellFeeCents);soldProceeds=p.verifiedSellProceedsCents;
  }else if(['LIVE-BROKER-FLAT-ECONOMIC-REPLAY-V1','LIVE-BROKER-FLAT-ECONOMIC-REPLAY-V2'].includes(v)&&flat){
    if((v==='LIVE-BROKER-FLAT-ECONOMIC-REPLAY-V2'?!verifySettlementOwnerMembership(entry.id,p.ownerSeatProof)
        :!Array.isArray(p.ownerSeatIds)||!p.ownerSeatIds.includes(entry.id)||new Set(p.ownerSeatIds).size!==p.ownerSeatIds.length)
      ||!nonnegative(p.soldCount)||!nonnegative(p.soldFeeCents)||!nonnegative(p.soldProceedsCents))return null;
    soldCount=amount(p.soldCount);soldFee=amount(p.soldFeeCents);soldProceeds=p.soldProceedsCents;
  }else return null;
  if(!close(soldCount+q,count,1e-9)||!close(soldFee,entry.exitFeeCents)
    ||(soldProceeds!=null&&(!nonnegative(soldProceeds)||!close(amount(soldProceeds)+payout*q,entry.exitNotionalCents))))return null;
  return {count:soldCount,fee:soldFee,notional:amount(entry.exitNotionalCents)-payout*q,payout,q};
}
// A broker-flat historical close has its own existing, exact native financial
// repair receipt. Its original close timestamp was NOT the financial proof
// time; validate the later proof rather than inventing an old SELL receipt.
function flatFinancialProof(entry,s,now){
  const f=s.brokerFlatFinancialReconciliation,b=entry.postExitState?.brokerZeroInventoryClose;
  if(f==null)return null;
  if(f.version!=='BOR1-HISTORICAL-FINANCIAL-RECEIPT-V1'||entry.closeReason!=='broker_zero_inventory_closed'
    ||b?.version!=='BOR1'||b.economicClosure!==true||b.pnlInferred!==false||b.exitPriceInferred!==false
    ||b.disposition!==f.type||authorityHash(b.brokerProof)!==authorityHash(f.provenance)
    ||!validTime(f.receiptAtMs,entry.openedAtMs,now+30_000)||!close(b.verifiedReceiptAtMs,f.receiptAtMs,0)
    ||entry.exitOrderId||entry.exitClientOrderId||s.terminal!==true)return invalid('r46_saint_flat_receipt_invalid');
  const p=f.provenance;
  if(f.type==='exact_sell'){
    if(p?.version!=='LIVE-EXACT-SELL-FILL-RECOVERY-V1'||p.ticker!==entry.ticker||!textId(p.orderId)||!textId(p.clientOrderId)
      ||p.orderId===entry.entryOrderId||p.clientOrderId===entry.entryClientOrderId
      ||!close(p.exchangeIndex,entry.entryConfig?.brokerRouting?.exchangeIndex,0)||!close(p.lastSellAtMs,f.receiptAtMs,0)
      ||!close(p.sellQuantity,entry.count,1e-9)||!close(p.sellNotionalCents,entry.exitNotionalCents)||!close(p.sellFeeCents,entry.exitFeeCents)
      ||!(amount(p.sellNotionalCents)>0))return invalid('r46_saint_flat_receipt_invalid');
    return {ok:true,kind:'historical_exact_sell'};
  }
  if(f.type==='settlement'&&authorityHash(s.brokerSettlementProof)===authorityHash(p)&&close(p?.settledAtMs,f.receiptAtMs,0))return {ok:true,kind:'historical_settlement',proof:p};
  return invalid('r46_saint_flat_receipt_invalid');
}
export function verifyLiveSaintExit(entry,now=Date.now()){
  if(!isGoldSaintCapitalEntry(entry))return invalid('r46_saint_exit_scope_invalid');
  return verifyLiveRecoveryParentExit(entry,now);
}
export function verifyLiveRecoveryParentExit(entry,now=Date.now()){
  if(!isRecoveryEvidenceCapitalEntry(entry)||entry.mode!=='LIVE'||entry.status!=='closed'||entry.archived===true
    ||!validTime(entry.openedAtMs,1,now)||!validTime(entry.closedAtMs,entry.openedAtMs,now)
    ||!nonnegative(entry.count)||!(amount(entry.count)>0)||!close(entry.exitFilledCount,entry.count,1e-9)
    ||!close(entry.remainingCount,0,1e-9)||!nonnegative(entry.exitFeeCents)||!nonnegative(entry.exitNotionalCents))return invalid('r46_saint_exit_scope_invalid');
  const s=entry.exitExecutionState||{};
  const flat=flatFinancialProof(entry,s,now);
  if(flat&&!flat.ok)return flat;
  if(flat?.kind==='historical_exact_sell')return flat;
  if(entry.exitClientOrderId&&!(s.terminal===true&&s.clientOrderId===entry.exitClientOrderId))return invalid('r46_saint_exit_intent_unresolved');
  const isSettlement=s.settlementConfirmed===true;
  let rows=s.r44OwnedExitReceipts??s.brokerSettlementProof?.r44OwnedExitReceipts;
  if(rows==null||Array.isArray(rows)&&rows.length===0){
    // Compatible with an authentic pre-R46 single SELL; not with just an ID.
    rows=completeReceipt(s,{openedAtMs:entry.openedAtMs,now})?[compactExitReceipt(s)]:[];
  }
  if(isSettlement){
    const p=validSettlementProof(entry,s,s.brokerSettlementProof,now,flat?.kind==='historical_settlement');
    if(!p)return invalid('r46_saint_settlement_evidence_invalid');
    // A full settlement, with zero prior SELL economics, may retain only old
    // zero-fill order identities. They are still independently native-owned.
    if(p.count===0&&p.fee===0&&close(p.notional,0)&&Array.isArray(rows)
      &&rows.every(r=>r?.version==null&&r.appliedFillCount==null&&r.appliedFeeCents==null&&r.appliedNotionalCents==null&&textId(r.orderId)&&textId(r.clientOrderId)&&r.orderId!==entry.entryOrderId&&r.clientOrderId!==entry.entryClientOrderId)
      &&new Set(rows.map(r=>r.orderId)).size===rows.length&&new Set(rows.map(r=>r.clientOrderId)).size===rows.length)
      return {ok:true,kind:'settlement'};
    const totals=receiptTotals(rows,entry,now,{allowAccountSettlement:true});
    if(!totals||!close(totals.count,p.count,1e-9)||!close(totals.fee,p.fee)||!close(totals.notional,p.notional))return invalid('r46_saint_exit_evidence_incomplete');
    return {ok:true,kind:'settlement'};
  }
  if(s.terminal!==true||s.version!==receiptVersion||!textId(entry.exitOrderId)||s.orderId!==entry.exitOrderId
    ||!completeReceipt(s,{openedAtMs:entry.openedAtMs,now})||!(amount(s.appliedFillCount)>0))return invalid('r46_saint_exit_evidence_incomplete');
  const totals=receiptTotals(rows,entry,now),last=Array.isArray(rows)?rows.find(r=>sameReceiptIdentity(r,s)):null;
  if(!totals||!last||!sameReceiptEconomics(last,s)||!close(totals.count,entry.count,1e-9)
    ||!close(totals.fee,entry.exitFeeCents)||!close(totals.notional,entry.exitNotionalCents))return invalid('r46_saint_exit_evidence_incomplete');
  return {ok:true,kind:'sell'};
}

// Account-wide settlement proof already checked the complete fill ledger and
// per-seat economics. This merge does not infer a SELL from inventory or a
// market result. Keep older receipts; do not silently overwrite contradictions.
export function mergeSaintSettlementReceipts(entry,verifiedRows){
  const rows=saintOwnedExitReceipts(entry);
  for(const r of Array.isArray(verifiedRows)?verifiedRows:[]){
    const i=rows.findIndex(x=>sameReceiptIdentity(x,r));
    if(i<0){rows.push(structuredClone(r));continue;}
    const old=rows[i];
    if(old.version==null&&old.appliedFillCount==null&&old.appliedFeeCents==null&&old.appliedNotionalCents==null){rows[i]=structuredClone(r);continue;}
    if(sameReceiptEconomics(old,r)){if(old.terminal!==true)rows[i]=structuredClone(r);continue;}
    // Preserve both contradictory economic reports. Recovery proof rejects
    // the duplicate identity; do not stop the broker-proven settlement itself.
    if(!rows.some(x=>sameReceiptIdentity(x,r)&&sameReceiptEconomics(x,r)))rows.push(structuredClone(r));
  }
  return rows;
}
