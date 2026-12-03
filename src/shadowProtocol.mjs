/** MW1-R3 shadow execution protocol. Pure validation; no broker or database access. */
import { CANONICAL_NUMERIC_SETTINGS, CANONICAL_BOOLEAN_SETTINGS } from './config.mjs';
import { authorityHash, verifyAthenaFireCommandHash } from './authority.mjs';
import { isShadowSaintEntry, isShadowSaintConcept, SHADOW_SAINT_ARCHITECTURE,
  SHADOW_SAINT_QUOTE_MAX_AGE_MS, AURORA_EXECUTION, kalshiGeneralTakerFeeEstimateCents } from './doctrine.mjs';

export const SHADOW_PROTOCOL = 'MW1-R3-DURABLE-SHADOW';
export const ATHENA_VIRTUAL_ECONOMICS_POLICY = 'ATHENA_VIRTUAL_ECONOMICS_R42_V1';

// Only the virtual Athena lifecycle owns this policy. The actual execution
// mode remains part of the sealed entry, authority scope and database fence.
export function athenaVirtualFeeModel(settings) {
  const raw=settings?.simFeeCents??0;
  const fee=Number(raw);
  if(typeof raw==='boolean'||(typeof raw==='string'&&!raw.trim())||!Number.isFinite(fee)||fee<0)throw new Error('athena_virtual_fee_invalid');
  return {kind:'SIM_PER_CONTRACT',simFeeCents:fee,policyVersion:ATHENA_VIRTUAL_ECONOMICS_POLICY};
}

// Null means legacy/unrelated, including every real capital position. Zero is
// a valid frozen value. A marked but invalid virtual entry is never re-priced.
export function r42AthenaVirtualFeePerContract(entry) {
  const model=entry?.entryConfig?.shadowSaint?.feeModel;
  if(model?.policyVersion===undefined)return null;
  if(entry?.conceptName!=='Athena Exclamation'||entry.executionClass!=='SHADOW_SAINT'
    ||entry.entryConfig?.executionClass!=='SHADOW_SAINT'
    ||entry.entryConfig?.shadowSaint?.parentConcept!=='Athena Exclamation'
    ||entry.entryConfig?.shadowSaint?.version!==SHADOW_PROTOCOL
    ||entry.entryConfig.shadowSaint.brokerOrderAuthority!==false
    ||entry.entryConfig.shadowSaint.portfolioCapitalAuthority!==false
    ||entry.entryOrderId||entry.exitOrderId||entry.entryClientOrderId||entry.exitClientOrderId
    ||model.policyVersion!==ATHENA_VIRTUAL_ECONOMICS_POLICY||model.kind!=='SIM_PER_CONTRACT'
    ||!Number.isFinite(model.simFeeCents)||model.simFeeCents<0
    ||entry.entryConfig.simFeeCents!==model.simFeeCents
    ||!Number.isSafeInteger(entry.count)||entry.count<1
    ||!Number.isFinite(entry.entryFeeCents)
    ||!Number.isFinite(model.simFeeCents*entry.count)
    ||Math.abs(entry.entryFeeCents-model.simFeeCents*entry.count)>1e-9)
    throw new Error('athena_virtual_economic_policy_invalid');
  return model.simFeeCents;
}
export const SHADOW_RUNTIME_LOCK = 'MW-R25-SAVED-RUNTIME-CARD';
// Two durable generations. Never reinterpret an existing legacy hash as a new
// identity or silently migrate a previously BLOCKED/watch claim. Legacy rows
// are accepted only when the FULL historical card still matches today.
// New V2 cards exclude ONLY dashboard reporting-session timestamps; changes to
// reset scope, owner, mode or any canonical trading knob still invalidate them.
const LEGACY_EXECUTION_KEYS=Object.freeze([...new Set([...CANONICAL_NUMERIC_SETTINGS,
  ...CANONICAL_BOOLEAN_SETTINGS,'systemName','ownerId','mode','resetTimestampMs',
  'andromedaThunderWaveLevel'])].filter(k=>k!=='athenaExclamationRealTradeEnabled'
    &&k!=='regularSaintMaxGameMinutes').sort());
const EXECUTION_V2_EXCLUDED_REPORTING_KEYS=new Set(['liveDashboardStartMs','simulationDashboardStartMs']);
const EXECUTION_V2_KEYS=Object.freeze(LEGACY_EXECUTION_KEYS.filter(k=>!EXECUTION_V2_EXCLUDED_REPORTING_KEYS.has(k)));
// R13: immutable attack-scoped execution contract. A settings PATCH on a
// DIFFERENT attack cannot revoke an already claimed Starlight/LP/recovery
// group. Own-card, parent-chain and global risk controls remain inside the
// frozen identity. Never reinterpret a historical V2/legacy claim using V3.
// Retired independent strategies intentionally keep the full historical card.
const R13_CARD_PREFIXES=Object.freeze([
  ['scarletNeedleCapital','sn2'],['scarletNeedle','legacy_scarlet'],
  ['pegasusRyuSeiKenCapital','pr3'],['crystalWallRecovery','cw1'],
  ['crystalWall','legacy_ci1'],['crashRecoveryHunter','starlight'],
  ['crashRecovery','starlight'],['starlightExtinction','starlight'],
  ['greatHorn','gh1'],['sagittariusArrow','sa1'],
  ['lightningPlasma','lp5'],['athenaExclamation','athena'],
  ['momentumHunter','legacy_momentum'],['momentum','legacy_momentum'],
  ['waveSurfer','legacy_wave'],['waveStake','legacy_wave'],
  ['waveMin','legacy_wave'],['waveMax','legacy_wave'],
  ['recoveryHunter','legacy_ci1'],['recoveryStake','legacy_ci1'],
  ['recoveryMin','legacy_ci1'],['recoveryMax','legacy_ci1'],
  ['justiceArrow','legacy_justice'],['pegasus','feeder'],
  ['dragon','feeder'],['phoenix','feeder'],['gemini','feeder'],
]);
const R13_ATTACK_CHAINS=Object.freeze({
  'Athena Exclamation':['athena','feeder'],
  'Crash Recovery Hunter':['athena','starlight','feeder'],
  'Lightning Plasma':['athena','starlight','lp5','feeder'],
  'Great Horn Recovery':['athena','starlight','lp5','gh1','feeder'],
  'Crystal Wall Recovery':['athena','starlight','lp5','gh1','cw1','feeder'],
  'Sagittarius Arrow Recovery':['athena','starlight','sa1','feeder'],
  'Scarlet Needle Recovery':['athena','starlight','sa1','sn2','feeder'],
  'Pegasus Ryu Sei Ken Recovery':['athena','starlight','sa1','sn2','pr3','feeder'],
});
const R13_ATTACK_SCOPE_IDS=Object.freeze({
  'Athena Exclamation':'athena','Crash Recovery Hunter':'starlight',
  'Lightning Plasma':'lp5','Great Horn Recovery':'gh1','Crystal Wall Recovery':'cw1',
  'Sagittarius Arrow Recovery':'sa1','Scarlet Needle Recovery':'sn2',
  'Pegasus Ryu Sei Ken Recovery':'pr3',
});
function r13KeyOwner(key){
  for(const [prefix,owner] of R13_CARD_PREFIXES)if(key.startsWith(prefix))return owner;
  return null; // Include unknown/new keys by default; fail conservatively.
}
const R13_ATTACK_KEYS=Object.freeze(Object.fromEntries(Object.entries(R13_ATTACK_CHAINS).map(([concept,owners])=>{
  const allowed=new Set(owners);
  const keys=EXECUTION_V2_KEYS.filter(k=>{
    // This historical window regulates legacy CI1/Justice watches, not the
    // eight active capital/shadow attack authorizations in this map. Keep the
    // window bound for unmapped legacy concepts through the full V2 contract.
    if(k==='recoveryTrackingHours')return false;
    const owner=r13KeyOwner(k);return owner===null||allowed.has(owner);
  });
  return [concept,Object.freeze(keys)];
})));
function hashCard(settings,keys){return authorityHash(Object.fromEntries(keys.map(k=>[k,settings?.[k]??null])));}
// Read-only R15 diagnostic projection of the same allowlist used by the
// authority hash. No credentials, new authorization, or hash semantics.
export function executionSettingsObservation(settings,concept=null){
  const keys=R13_ATTACK_KEYS[concept]||EXECUTION_V2_KEYS;
  return Object.fromEntries(keys.map(k=>{const v=settings?.[k]??null;
    return[k,typeof v==='string'?v.slice(0,200):v==null||typeof v==='number'||typeof v==='boolean'?v:null];}));
}
export function legacyExecutionSettingsHash(settings){return hashCard(settings,LEGACY_EXECUTION_KEYS);}
export function executionSettingsHash(settings,concept=null){
  const scoped=R13_ATTACK_KEYS[concept];
  if(scoped)return `R13-ATTACK-CARD-V1:${R13_ATTACK_SCOPE_IDS[concept]}:${hashCard(settings,scoped)}`;
  return `R14-EXECUTION-CARD-V2:${hashCard(settings,EXECUTION_V2_KEYS)}`;
}
export function executionSettingsHashMatches(storedHash,settings,concept=null){
  if(typeof storedHash!=='string'||!storedHash)return false;
  if(storedHash.startsWith('R13-ATTACK-CARD-V1:')){
    // A missing concept or wrong attack is never a wildcard match.
    return R13_ATTACK_KEYS[concept]!=null&&storedHash===executionSettingsHash(settings,concept);
  }
  // Frozen pre-R13 claims must retain the original full-card restriction,
  // including every unrelated card. Only newly claimed V3 groups are scoped.
  return storedHash===executionSettingsHash(settings)||storedHash===legacyExecutionSettingsHash(settings);
}


export const CAPITAL_SQL = "(coalesce(execution_class,'CAPITAL') <> 'SHADOW_SAINT' and coalesce(entry_config->>'executionClass','CAPITAL') <> 'SHADOW_SAINT')";
export const SHADOW_SQL = "(execution_class = 'SHADOW_SAINT' or entry_config->>'executionClass' = 'SHADOW_SAINT')";
export const STARLIGHT_SQL = `concept_name='Crash Recovery Hunter' and ${CAPITAL_SQL}`;
const EPS = 1e-8;
const num = (x) => typeof x === 'number' && Number.isFinite(x);
export function shadowScope(settings, fenceRevision = null) {
  const s = settings || {};
  const scope = {systemName:String(s.systemName || ''), ownerId:String(s.ownerId || ''),
    mode:String(s.mode || ''), resetEpoch:Number(s.resetEpoch ?? s.resetTimestampMs ?? 0)};
  if (!scope.systemName || !scope.ownerId || !['LIVE','SIMULATION'].includes(scope.mode)
      || !Number.isSafeInteger(scope.resetEpoch) || scope.resetEpoch < 0) throw new Error('shadow_scope_invalid');
  if (fenceRevision != null) scope.fenceRevision = Number(fenceRevision);
  return scope;
}
export function sameShadowScope(a, b) {
  try {
    const x=shadowScope(a), y=shadowScope(b);
    return ['systemName','ownerId','mode','resetEpoch'].every(k => x[k] === y[k]);
  } catch { return false; }
}
export function entryMatchesShadowScope(entry, scope) {
  return isShadowSaintEntry(entry) && sameShadowScope({ ...entry,
    resetEpoch:entry.shadowEpoch ?? entry.entryConfig?.shadowSaint?.resetEpoch }, scope)
    && entry.archived !== true;
}
export function shadowDanger(entry) {
  const config=entry?.entryConfig || {}, coffin=config.freezingCoffin, aurora=config.aurora;
  if (coffin?.frozen === true && coffin?.enabled === true && Number(coffin.maxDropCents) > 0)
    return Number(coffin.dangerPriceCents);
  if (aurora?.version === AURORA_EXECUTION.version && aurora.frozen === true && Number(aurora.stopDistanceCents) > 0)
    return Number(aurora.dangerPriceCents);
  return NaN;
}
export function shadowEntryCore(entry) {
  return {id:entry.id, systemName:entry.systemName, ownerId:entry.ownerId, mode:entry.mode,
    ticker:entry.ticker, eventTicker:entry.eventTicker, conceptName:entry.conceptName,
    sourceTradeId:entry.sourceTradeId ?? null, sourceFeeder:entry.sourceFeeder ?? null,
    entryPriceCents:entry.entryPriceCents, entryFeeCents:entry.entryFeeCents, count:entry.count,
    openedAtMs:entry.openedAtMs, entryConfig:JSON.parse(JSON.stringify(entry.entryConfig || {}))};
}
export function shadowEntryHash(entry) { return authorityHash(shadowEntryCore(entry)); }
export function shadowAdmissionId(entry, seat = 1) {
  const c=entry.entryConfig || {};
  const authority=c.crystalWallFire || c.justiceArrowFire || c.ci1WallCloneFire || c.athenaFire || c.legacyQualification || c.starlightShadow;
  const source=authority?.authorizationId || authority?.boltId || entry.sourceTradeId;
  if (!source) throw new Error('shadow_entry_source_identity_missing');
  return `SHADOW:${authorityHash({scope:shadowScope({...entry,resetEpoch:c.shadowSaint?.resetEpoch}),
    concept:entry.conceptName,ticker:entry.ticker,source:String(source),seat:Number(seat)})}`;
}
// A legacy funded no-send row may occupy the original virtual admission ID.
// Its immutable financial history is retained; the virtual execution has a
// deterministic, separate identity and still owns that same source entitlement.
export function shadowNoSendAdmissionId(sourceAdmissionId) {
  if(typeof sourceAdmissionId!=='string'||!/^SHADOW:[0-9a-f]{64}$/.test(sourceAdmissionId))
    throw new Error('shadow_source_admission_identity_invalid');
  return `SHADOW:R50:${authorityHash({sourceAdmissionId,executionClass:'SHADOW_SAINT'})}`;
}
export function consumeAskDepth(book,count,limit=99){
  const levels=book?.yesAsks || book?.noBids?.map(l=>({priceCents:100-Number(l.priceCents),count:l.count}));
  if(!Array.isArray(levels)||!Number.isSafeInteger(count)||count<=0)return null;
  let left=count,notional=0,prior=0;const consumedLevels=[];
  for(const level of levels){
    const price=Number(level.priceCents),size=Number(level.count);
    if(!Number.isFinite(price)||!Number.isFinite(size)||price<=0||price>=100||size<0||price<prior)return null;
    prior=price;if(price>limit||left<=0)break;
    const take=Math.min(left,size);if(take>0){left-=take;notional+=take*price;consumedLevels.push({priceCents:price,count:take});}
  }
  const filled=count-left;
  return {full:left<=EPS,filled,avgCents:filled?notional/filled:0,bestCents:consumedLevels[0]?.priceCents||0,consumedLevels};
}
export function validateShadowEntryWitness(entry,now=Date.now()){
  const witness=entry.entryConfig?.shadowSaint?.entryExecution,book=witness?.book,q=witness?.quote;
  if(!book||!q||q.ticker!==entry.ticker||String(q.eventTicker||q.ticker)!==entry.eventTicker
    || (book.ticker!=null&&book.ticker!==entry.ticker))return 'shadow_entry_market_identity_missing';
  for(const at of [Number(q.quoteAtMs),Number(book.updatedAtMs)])
    if(!(at>0)||at>now||now-at>SHADOW_SAINT_QUOTE_MAX_AGE_MS)return 'shadow_entry_evidence_stale_or_future';
  if(q.status!=='active'||q.result||q.bookInvalid||book.sequenceValid===false||book.invalidReason
    || !['REST','WS'].includes(String(book.source)))return 'shadow_entry_market_not_executable';
  const ask=Number(book.yesAsks?.[0]?.priceCents??(100-Number(book.noBids?.[0]?.priceCents))),bid=Number(book.yesBids?.[0]?.priceCents);
  if(!(bid>0&&ask<100&&bid<=ask) || bid!==Number(q.yesBid)||ask!==Number(q.yesAsk))return 'shadow_entry_book_incoherent';
  const execution=consumeAskDepth(book,entry.count,Number(witness.limitPriceCents));
  if(!execution?.full||execution.filled<entry.count||Math.abs(execution.avgCents-Number(witness.averagePriceCents))>EPS
    || Math.round(execution.avgCents)!==entry.entryPriceCents)return 'shadow_entry_execution_not_proven';
  return null;
}
export function validateShadowEntry(entry,now=Date.now()) {
  if (!isShadowSaintEntry(entry) || !isShadowSaintConcept(entry.conceptName)) return 'shadow_class_or_concept_invalid';
  const s=entry.entryConfig?.shadowSaint, config=entry.entryConfig || {};
  if(entry.executionClass !== 'SHADOW_SAINT' || config.executionClass !== 'SHADOW_SAINT') return 'shadow_classification_conflict';
  try { shadowScope({...entry,resetEpoch:s?.resetEpoch}); } catch { return 'shadow_entry_scope_invalid'; }
  if (s?.version !== SHADOW_PROTOCOL || s.brokerOrderAuthority !== false || s.portfolioCapitalAuthority !== false)
    return 'shadow_entry_protocol_invalid';
  if(s.sourceAdmissionId!==undefined){
    try{
      if(entry.conceptName!=='Athena Exclamation'||!Number.isSafeInteger(s.sourceAdmissionSeat)
        ||s.sourceAdmissionSeat<1||s.sourceAdmissionSeat>20
        ||entry.id!==shadowNoSendAdmissionId(s.sourceAdmissionId)
        ||shadowAdmissionId(entry,s.sourceAdmissionSeat)!==s.sourceAdmissionId)
        return 'shadow_source_admission_identity_invalid';
    }catch{return 'shadow_source_admission_identity_invalid';}
  }
  if (!entry.id || !entry.ticker || !entry.eventTicker || entry.status !== 'open'
      || !Number.isSafeInteger(entry.count) || entry.count < 1 || entry.remainingCount !== entry.count
      || !(entry.entryPriceCents > 0 && entry.entryPriceCents < 100)
      || !num(entry.entryFeeCents) || entry.entryFeeCents < 0
      || !Number.isSafeInteger(entry.openedAtMs) || entry.openedAtMs < s.resetEpoch
      || !Number.isFinite(shadowDanger(entry))) return 'shadow_entry_economics_invalid';
  if (entry.entryOrderId || entry.entryClientOrderId || entry.exitOrderId || entry.exitClientOrderId)
    return 'shadow_entry_has_broker_identity';
  if (config.finalEntryConfirmation?.ok !== true) return 'shadow_entry_final_confirmation_missing';
  const a=config.crystalWallFire || config.justiceArrowFire || config.ci1WallCloneFire || config.athenaFire || config.legacyQualification || config.starlightShadow;
  if (!a || (!a.authorizationId && !a.boltId) || !verifyAthenaFireCommandHash(a))
    return 'shadow_entry_sealed_source_missing';
  if (String(a.ticker || '') !== entry.ticker) return 'shadow_entry_authority_ticker_mismatch';
  if(a===config.legacyQualification && (a.kind!=='LEGACY_QUALIFIED_ENTRY_NOT_ATHENA_FIRE'
    || a.concept!==entry.conceptName || a.doctrine?.ok!==true || a.athenaAssessment?.blocked===true))
    return 'shadow_legacy_qualification_invalid';
  if(entry.conceptName==='Crash Recovery Hunter'){
    const stamp=config.starlightShadow, recovery=config.starlightRecovery;
    if(!stamp || a!==stamp || stamp.version!=='APS2-VIRTUAL-STARLIGHT-V1'
      || stamp.authorization!=='VERIFIED_SHADOW_STOP_RECOVERY' || !recovery
      || stamp.parentEntryId!==entry.sourceTradeId || stamp.parentEntryId!==recovery.parentEntryId
      || stamp.parentConcept!==entry.sourceFeeder || stamp.parentConcept!==recovery.parentConcept
      || ['Crash Recovery Hunter','Lightning Plasma'].includes(stamp.parentConcept)
      || stamp.authorizationId!==recovery.authorizationId || stamp.shadowProofHash!==recovery.shadowProofHash
      || recovery.shadowProtocol!==SHADOW_PROTOCOL || !stamp.shadowProofHash
      || stamp.watchRevision!==Number(recovery.revision) || !Number.isSafeInteger(stamp.watchRevision) || stamp.watchRevision<1
      || !Number.isSafeInteger(stamp.seat) || stamp.seat<1 || !Number.isSafeInteger(stamp.maximumSeats)
      || stamp.maximumSeats<stamp.seat || stamp.maximumSeats>20 || !sameShadowScope(stamp,{...entry,resetEpoch:entry.shadowEpoch})
      || stamp.eventTicker!==entry.eventTicker || config.freezingCoffin?.enabled===true)
      return 'shadow_starlight_recovery_stamp_invalid';
  }
  if (!s.entryExecution || s.entryExecution.filled < entry.count || !(s.entryExecution.averagePriceCents > 0))
    return 'shadow_entry_execution_witness_missing';
  if (!s.feeModel || !['SIM_PER_CONTRACT','KALSHI_TAKER_ESTIMATE'].includes(s.feeModel.kind))
    return 'shadow_fee_model_missing';
  if(entry.mode==='SIMULATION' && (s.feeModel.kind!=='SIM_PER_CONTRACT' || !Number.isFinite(s.feeModel.simFeeCents) || s.feeModel.simFeeCents<0))return 'shadow_sim_fee_model_invalid';
  let commonFee;
  try { commonFee=r42AthenaVirtualFeePerContract(entry); }
  catch(error){return error.message;}
  if(entry.mode==='LIVE' && s.feeModel.kind!=='KALSHI_TAKER_ESTIMATE' && commonFee===null)return 'shadow_live_fee_model_invalid';
  return validateShadowEntryWitness(entry,now);
}

export function consumeBidDepth(book, count, limit = 1) {
  const levels=book?.yesBids;
  if (!Array.isArray(levels) || !Number.isSafeInteger(count) || count <= 0) return null;
  let left=count,notional=0,prior=Infinity;
  const consumedLevels=[];
  for (const level of levels) {
    const price=Number(level.priceCents), size=Number(level.count);
    if (!Number.isFinite(price) || !Number.isFinite(size) || price<=0 || price>=100 || size<0 || price>prior)
      return null;
    prior=price;
    if(price<limit || left<=0)break;
    const take=Math.min(left,size);
    if(take>0){consumedLevels.push({priceCents:price,count:take});notional+=take*price;left-=take;}
  }
  const filled=count-left;
  return {full:left<=EPS,filled,avgCents:filled>0?notional/filled:0,
    bestCents:consumedLevels[0]?.priceCents || 0,
    lowestConsumedCents:consumedLevels.at(-1)?.priceCents || 0,consumedLevels};
}
export function shadowExitFee(entry, execution, settlement=false) {
  const commonFee=r42AthenaVirtualFeePerContract(entry);
  if(settlement)return 0;
  if(commonFee!==null)return commonFee*Number(execution.filled);
  const model=entry.entryConfig?.shadowSaint?.feeModel;
  if(model?.kind==='SIM_PER_CONTRACT')return Number(model.simFeeCents)*Number(execution.filled);
  if(model?.kind==='KALSHI_TAKER_ESTIMATE')return execution.consumedLevels.reduce((sum,l)=>sum+
    kalshiGeneralTakerFeeEstimateCents({count:l.count,priceCents:l.priceCents}),0);
  throw new Error('shadow_fee_model_unknown');
}
export function validateShadowObservation(entry, observation, now=Date.now(), {allowSame=false}={}) {
  const q=observation?.quote,b=observation?.book;
  const reject=reason=>({ok:false,reason});
  if (!q || String(q.ticker)!==String(entry.ticker) || String(q.eventTicker||q.ticker)!==String(entry.eventTicker||entry.ticker))
    return reject('shadow_quote_identity_mismatch');
  const quoteAt=Number(q.quoteAtMs), bookAt=Number(b?.updatedAtMs);
  const state=entry.shadowState || {};
  const status=String(q.status||'').toLowerCase(), result=String(q.result||'').toLowerCase();
  // A verified terminal outcome cannot expire like an IOC price. The receipt
  // is minted by MarketHub from a final lifecycle event and sealed into the
  // native close proof. It must match this exact market, outcome and timeline;
  // an old, future or contradictory event is never substituted for finality.
  if(['settled','finalized'].includes(status) && ['yes','no'].includes(result) && q.lifecycleObservation){
    const final=q.lifecycleObservation,eventAt=Number(final.eventAtMs),observedAt=Number(final.observedAtMs);
    if(final.version!=='R50-MARKET-FINALITY-V1'||!['WS','REST'].includes(final.source)
      ||String(final.ticker)!==String(entry.ticker)
      ||String(final.eventTicker)!==String(entry.eventTicker||entry.ticker)
      ||!['settled','finalized'].includes(final.status)||final.result!==result
      ||eventAt!==Number(q.lifecycleObservedAtMs)
      ||!Number.isSafeInteger(eventAt)||!Number.isSafeInteger(observedAt)
      ||eventAt<Number(entry.openedAtMs)||eventAt>observedAt||eventAt>now||observedAt<Number(entry.openedAtMs)||observedAt>now
      ||eventAt<Number(state.lifecycleEventAtMs||0)||observedAt<Number(state.lifecycleObservedAtMs||0))
      return reject('shadow_terminal_evidence_invalid');
    if(!Number.isSafeInteger(entry.remainingCount)||entry.remainingCount<1)
      return reject('shadow_remaining_quantity_invalid');
    return {ok:true,settlement:true,exitPriceCents:result==='yes'?100:0,
      quoteAtMs:Number.isFinite(quoteAt)?quoteAt:0,bookAtMs:0,
      lifecycleEventAtMs:eventAt,lifecycleObservedAtMs:observedAt};
  }
  if (!(quoteAt>0) || !Number.isFinite(quoteAt) || quoteAt>now || now-quoteAt>SHADOW_SAINT_QUOTE_MAX_AGE_MS)
    return reject('shadow_quote_stale_or_future');
  if(quoteAt<Number(state.quoteAtMs||0))return reject('shadow_quote_out_of_order');
  const sameAdapter=q.quoteObservation?.epoch && q.quoteObservation.epoch===state.quoteObservation?.epoch;
  if(sameAdapter && Number(q.quoteObservation.revision)<Number(state.quoteObservation.revision))return reject('shadow_quote_revision_regressed');
  if(['settled','finalized'].includes(status) && ['yes','no'].includes(result))
    return {ok:true,settlement:true,exitPriceCents:result==='yes'?100:0,quoteAtMs:quoteAt,bookAtMs:0};
  if(status!=='active' || result)return reject('shadow_market_not_active_or_finality_unknown');
  if(!b || (b.ticker!=null && String(b.ticker)!==entry.ticker) || q.bookInvalid===true
      || b.sequenceValid===false || b.invalidReason || !['REST','WS'].includes(String(b.source)))
    return reject('shadow_book_untrusted');
  if(!(bookAt>0) || !Number.isFinite(bookAt) || bookAt>now || now-bookAt>SHADOW_SAINT_QUOTE_MAX_AGE_MS)
    return reject('shadow_book_stale_or_future');
  if(bookAt<Number(state.bookAtMs||0))return reject('shadow_book_out_of_order');
  if(!allowSame && quoteAt===Number(state.quoteAtMs||0) && bookAt===Number(state.bookAtMs||0))
    return reject('shadow_duplicate_observation');
  const bid=Number(q.yesBid),ask=Number(q.yesAsk);
  const bookBid=Number(b.yesBids?.[0]?.priceCents);
  const bookAsk=Number(b.yesAsks?.[0]?.priceCents ?? (100-Number(b.noBids?.[0]?.priceCents)));
  if(!(bid>0&&ask>0&&bid<=ask&&ask<100) || bid!==bookBid || ask!==bookAsk)
    return reject('shadow_crossed_or_incoherent_book');
  const count=Number(entry.remainingCount);
  if(!Number.isSafeInteger(count)||count<1)return reject('shadow_remaining_quantity_invalid');
  const exec=consumeBidDepth(b,count);
  if(!exec?.full || exec.filled+EPS<count)return reject('shadow_partial_executable_depth');
  return {ok:true,settlement:false,execution:exec,quoteAtMs:quoteAt,bookAtMs:bookAt};
}
export function buildShadowCloseProof(entry, observation, decision, now=Date.now()) {
  const valid=validateShadowObservation(entry,observation,now,{allowSame:true});
  if(!valid.ok)throw new Error(valid.reason);
  const count=Number(entry.remainingCount);
  const execution=valid.settlement ? {full:true,filled:count,avgCents:valid.exitPriceCents,consumedLevels:[]} : valid.execution;
  const exitFeeCents=shadowExitFee(entry,execution,valid.settlement);
  const entryFeeShare=Number(entry.entryFeeCents)*count/Number(entry.count);
  const pnlCents=Number(entry.pnlCents||0)+(execution.avgCents-Number(entry.entryPriceCents))*count-entryFeeShare-exitFeeCents;
  let reason=String(decision?.reason||'');
  if(valid.settlement)reason=valid.exitPriceCents===100?'settlement_win':'settlement_loss';
  if(!valid.settlement && reason==='hard_stop_loss') {
    const danger=shadowDanger(entry);
    // A delayed stop may carry forward a *persisted* prior trigger. Caller-supplied
    // guard JSON is not an alternative to a verified trigger recorded by the store.
    if(!(pnlCents<0) || !(Number(observation.quote.yesBid)<=danger+EPS || Number(entry.shadowState?.hardStopTriggeredAtMs)>0))
      throw new Error('shadow_negative_frozen_stop_not_proven');
  } else if(!valid.settlement && !(pnlCents>=0)) throw new Error('shadow_profit_exit_is_negative');
  if(!valid.settlement && !['hard_stop_loss','infinity_break','atomic_thunder_cashout','athena_x1_exit',
      'ultimate_profit_guard','apex_profit_guard','protected_runner_exit','golden_eye_exit',
      'protected_runner_intelligence','golden_eye_cashout'].includes(reason))
    throw new Error('shadow_exit_authority_unknown');
  return {version:SHADOW_PROTOCOL,authorization:reason==='hard_stop_loss'?SHADOW_SAINT_ARCHITECTURE.authorization:null,
    parentEntryId:entry.id,entryHash:shadowEntryHash(entry),scope:shadowScope({...entry,resetEpoch:entry.shadowEpoch}),
    expectedRevision:Number(entry.shadowRevision),count,entryPriceCents:entry.entryPriceCents,
    exitPriceCents:execution.avgCents,exitFeeCents,pnlCents,closedAtMs:now,closeReason:reason,
    full:true,filled:count,quoteAtMs:valid.quoteAtMs,bookAtMs:valid.bookAtMs,
    ...(valid.lifecycleObservedAtMs?{evidenceType:'MARKET_FINALITY',
      lifecycleEventAtMs:valid.lifecycleEventAtMs,lifecycleObservedAtMs:valid.lifecycleObservedAtMs}:{}),
    quoteObservation:structuredClone(observation.quote.quoteObservation||null),
    evidenceHash:authorityHash(observation),observation:structuredClone(observation),
    decision:structuredClone(decision),brokerOrderAuthority:false};
}
/** R47: consume the immutable shadow close already committed by the
 * virtual guard. Only Athena's downstream permission changes; no shadow exit
 * strategy, modeled fee, or broker-order authority changes. */
export function verifyAthenaShadowNetLoss(parent,proof,proofHash,scope,now=Date.now()){
  try{
    if(!parent||parent.conceptName!=='Athena Exclamation'||parent.executionClass!=='SHADOW_SAINT'||parent.entryConfig?.executionClass!=='SHADOW_SAINT'
      ||parent.archived===true||parent.status!=='closed'||!entryMatchesShadowScope(parent,scope)
      ||parent.entryOrderId||parent.entryClientOrderId||parent.exitOrderId||parent.exitClientOrderId
      ||parent.remainingCount!==0||!Number.isSafeInteger(parent.count)||parent.count<1||parent.exitFilledCount!==parent.count
      ||!Number.isSafeInteger(parent.closedAtMs)||parent.closedAtMs<parent.openedAtMs||parent.closedAtMs>now
      ||!Number.isFinite(parent.pnlCents)||!(parent.pnlCents<0)||parent.shadowEntryHash!==shadowEntryHash(parent)
      ||!proof||proof.version!==SHADOW_PROTOCOL||proof.parentEntryId!==parent.id||proof.entryHash!==parent.shadowEntryHash
      ||proof.brokerOrderAuthority!==false||proof.full!==true||!sameShadowScope(proof.scope,scope)
      ||proof.count!==parent.count||proof.filled!==parent.count||proof.entryPriceCents!==parent.entryPriceCents
      ||proof.closeReason!==parent.closeReason||proof.closedAtMs!==parent.closedAtMs||proof.exitFeeCents!==parent.exitFeeCents||proof.pnlCents!==parent.pnlCents
      ||!Number.isFinite(proof.exitPriceCents)||proof.exitPriceCents<0||proof.exitPriceCents>100||Math.round(proof.exitPriceCents)!==parent.exitPriceCents
      ||!Number.isFinite(parent.exitNotionalCents)||Math.abs(proof.exitPriceCents*proof.count-parent.exitNotionalCents)>1e-6
      ||!Number.isFinite(parent.entryFeeCents)||parent.entryFeeCents<0||!Number.isFinite(parent.exitFeeCents)||parent.exitFeeCents<0
      ||Math.abs(parent.exitNotionalCents-parent.entryPriceCents*parent.count-parent.entryFeeCents-parent.exitFeeCents-parent.pnlCents)>1e-6
      ||authorityHash(proof)!==proofHash||parent.shadowState?.closeProofHash!==proofHash
      ||authorityHash(parent.shadowState?.closeProof)!==proofHash)return false;
    if(proof.authorization==='VALID_SHADOW_HARD_STOP'&&parent.closeReason==='hard_stop_loss')return true;
    // Existing shadow guard only permits negative market-final exits in
    // addition to proven stops. Recompute its original settlement proof;
    // do not fabricate a stop trigger or reinterpret a profitable exit.
    if(proof.authorization!==null||!['settlement_loss','settlement_win'].includes(parent.closeReason))return false;
    const source={...parent,status:'open',remainingCount:parent.count,pnlCents:0,shadowRevision:proof.expectedRevision};
    if(validateShadowEntry(source,parent.openedAtMs))return false;
    return authorityHash(buildShadowCloseProof(source,proof.observation,proof.decision,proof.closedAtMs))===proofHash;
  }catch{return false;}
}
export function shadowWatchFromProof(entry, proof, settings) {
  const wait=Math.max(0,Math.min(1000,Math.round(Number(settings.crashRecoveryHunterObservationMinutes)||0)))*60_000;
  return {authorizationId:`STARLIGHT-RECOVERY:${entry.id}`,parentEntryId:entry.id,parentConcept:entry.conceptName,
    authorization:SHADOW_SAINT_ARCHITECTURE.authorization,shadowProtocol:SHADOW_PROTOCOL,shadowProofHash:authorityHash(proof),
    ...shadowScope(settings),ticker:entry.ticker,eventTicker:entry.eventTicker,sport:entry.sport||'Unknown',
    armedAtMs:proof.closedAtMs,releaseAtMs:proof.closedAtMs+wait,expiresAtMs:Number.MAX_SAFE_INTEGER,
    stopPriceCents:proof.exitPriceCents,peakSinceArmCents:proof.exitPriceCents,troughSinceArmCents:proof.exitPriceCents,
    crashConfirmedAtMs:0,upwardTicks:0,lastBidCents:proof.exitPriceCents,lastQuoteAtMs:0,
    status:'ARMED',attempts:0,revision:0,updatedAtMs:proof.closedAtMs};
}
