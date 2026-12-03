import { auroraStopWindowView } from './profitGuard.mjs';
import {EXECUTION_REPORT_VERSION,EXECUTION_ATTACKS,actualOpenExposure,unresolvedFundedCapital,executionValuation} from './executionReporting.mjs';
import http from 'node:http';
import { BUILD_INFO } from './authority.mjs';
import { fullTradingDiagnosticFiles, FULL_TRADING_DIAGNOSTIC_MAX_BYTES } from './fullTradingDiagnostic.mjs';
import {collectNativeTradingDiagnostics} from './nativeTradingDiagnostics.mjs';
import {GOLDEN_KEY_PATH,GOLDEN_KEY_VERSION,parseGoldenKeyRequest,collectGoldenKeyPage,buildGoldenKeyPageArchive,collectGoldenKeyCurrentSummary,goldenKeyScopeUnchanged} from './goldenKeyHistoricalDiagnostic.mjs';
import { OPERATOR_ACCESS_VERSION } from './operatorAccess.mjs';
import { FEEDER_CONCEPTS, SHADOW_ATTACK_CONCEPTS, PORTFOLIO_CONCEPTS, isShadowSaintEntry } from './doctrine.mjs';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8'};
const json=(res,status,data)=>{const body=JSON.stringify(data);res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store'});res.end(body);};
const body=async(req)=>{let raw='';for await(const c of req){raw+=c;if(raw.length>2_000_000)throw new Error('Request too large');}return raw?JSON.parse(raw):{};};
const attachment=(res,name,text,type='text/plain; charset=utf-8')=>{const bytes=Buffer.byteLength(String(text??''),'utf8');res.writeHead(200,{'content-type':type,'content-disposition':`attachment; filename="${name}"`,'content-length':String(bytes),'cache-control':'no-store'});res.end(text);};
export const DIAGNOSTIC_EXPORT_MAX_BYTES=1_000_000;
export const DIAGNOSTIC_EXPORT_TARGET_BYTES=950_000;
export const TRADING_LOG_EXPORT_MAX_BYTES=1_000_000;
export const TRADING_LOG_EXPORT_TARGET_BYTES=950_000;
export const DIAGNOSTIC_COLLECTION_TIMEOUT_MS=5_000;
export const TRADING_LOG_COLLECTION_TIMEOUT_MS=5_000;

export const EXPORT_FILE_LIMIT_BYTES=1_000_000;
export const EXPORT_PART_MAX_BYTES=999_999;
export const EXPORT_PACKAGE_MAX_BYTES=1_000_000;
// Diagnostics may refuse an oversized window; trading rows remain untouched.
export const LEDGER_EXPORT_MEMORY_MAX_BYTES=64*1024*1024;
export const LEDGER_EXPORT_SCHEMA='LEDGER-EXPORT-V3-COMBINED-EXECUTION';
const EXPORT_COUNTING_RULES='Each retained sag_entries row is one ledger record. Rejected and unfilled intents are not open positions. A clone group is the shared parent or crash episode, not an independent event. Multiply does not divide counts. Dashboard closed table is the latest 60 rows only and is not the ledger.';

function sha256(text){return createHash('sha256').update(text).digest('hex');}
function crc32(buf){
  let c=0xffffffff;
  for(const b of buf){c^=b;for(let i=0;i<8;i+=1)c=(c>>>1)^(c&1?0xedb88320:0);}
  return (c^0xffffffff)>>>0;
}
export function zipStore(files){
  const locals=[];const centrals=[];let offset=0;
  for(const f of files){
    const name=Buffer.from(f.name);const data=Buffer.isBuffer(f.data)?f.data:Buffer.from(String(f.data),'utf8');
    const crc=crc32(data);const local=Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50,0);local.writeUInt16LE(20,4);local.writeUInt16LE(0,8);
    local.writeUInt32LE(crc,14);local.writeUInt32LE(data.length,18);local.writeUInt32LE(data.length,22);local.writeUInt16LE(name.length,26);
    locals.push(local,name,data);
    const cen=Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50,0);cen.writeUInt16LE(20,4);cen.writeUInt16LE(20,6);cen.writeUInt32LE(crc,16);
    cen.writeUInt32LE(data.length,20);cen.writeUInt32LE(data.length,24);cen.writeUInt16LE(name.length,28);cen.writeUInt32LE(offset,42);
    centrals.push(cen,name);offset+=30+name.length+data.length;
  }
  const central=Buffer.concat(centrals);const end=Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(files.length,8);end.writeUInt16LE(files.length,10);
  end.writeUInt32LE(central.length,12);end.writeUInt32LE(offset,16);
  return Buffer.concat([...locals,central,end]);
}
function num(v){if(v==null)return null;const n=Number(v);return Number.isFinite(n)?n:null;}
function cutoffAfter(at,cutoff){return Number(cutoff)>0&&Number(at)>Number(cutoff);}
function frozenSnapshot(config){
  const c=config&&typeof config==='object'?config:{};
  const fire=c.ci1WallCloneFire||c.crystalWallFire||c.justiceArrowFire||c.athenaFire||{};
  const evidence=fire.decisionEvidence?.ci1WallClone||fire.decisionEvidence?.crystalWall||fire.decisionEvidence?.justiceArrow||c.crystalWall||c.justiceArrow||c.decisionEvidence?.ci1WallClone||{};
  const snap={
    release:c.release||c.sourceRelease||fire.sourceRelease||null,
    executionBuild:c.executionBuild||null,
    resetTimestampMs:num(c.resetTimestampMs),
    stakeCents:num(c.stakeCents??c.configuredStakeCents??fire.stakeCents),
    multiply:num(c.multiply),
    minEntryCents:num(c.operatorMinEntryCents??c.minEntryCents??c.hunter?.minEntryCents??c.model?.minEntryCents??fire.operatorMinEntryCents??evidence.minEntryCents),
    maxEntryCents:num(c.operatorMaxEntryCents??c.maxEntryCents??c.hunter?.maxEntryCents??c.model?.maxEntryCents??fire.operatorMaxEntryCents??evidence.maxEntryCents),
    crashCents:num(c.minCrashCents??evidence.minCrashCents),
    reboundCents:num(c.minReboundCents??evidence.minReboundCents),
    upwardTicks:num(c.minUpwardTicks??evidence.minUpwardTicks),
    profitAuthority:c.profitAuthority||c.exitAuthority||null,
    profitTargetCents:num(c.minProfitNetPerOriginalContractCents??c.athenaExit?.minimumProfitNetPerOriginalContractCents??c.infinityBreak?.minimumNetPerOriginalContractCents??c.economicTarget?.netPerOriginalContractCents),
    auroraDamageControlPercent:num(c.auroraDamageControlPercent),
    lightningContinuation:c.lightningPlasmaScaleIn?{...c.lightningPlasmaScaleIn}:null,
    crashEpisodeId:c.crashEpisodeId||c.crashRecoverySource?.crashEpisodeId||evidence.crashEpisodeId||null,
    lastBidCents:num(evidence.lastBidCents??c.lastBidCents),
    cloneGroupId:c.cloneGroupId||c.parentEntryId||c.sourceTradeId||null,
  };
  const gaps=[];
  for(const k of ['stakeCents','minEntryCents','maxEntryCents','profitAuthority','profitTargetCents'])if(snap[k]==null)gaps.push(`frozen_${k}_not_recorded`);
  const id=sha256(JSON.stringify(snap)).slice(0,16);
  return {id,snap,gaps};
}
// Bounded ledger receipt fields, never raw settings, credentials or API payloads.
// These are persisted financial evidence, not an assertion of a new broker read.
function ledgerFillEvidence(row){
  const pick=(v,keys)=>v&&typeof v==='object'
    ?Object.fromEntries(keys.filter(k=>v[k]!==undefined).map(k=>[k,v[k]])):null;
  return {entry:pick(row.entryConfig?.entryFillProof,['authoritative','orderId','clientOrderId',
    'filledCount','averageFillPriceCents','feePaidCents']),
    exit:pick(row.exitExecutionState,['clientOrderId','orderId','appliedFillCount','appliedFeeCents',
      'appliedNotionalCents','terminal','settlementConfirmed','settlementPriceCents','settlementConfirmedAtMs']),
    settlement:pick(row.exitExecutionState?.brokerSettlementProof,['version','ticker','exchangeIndex',
      'settledAtMs','marketResult','quantity','revenueCents','accountQuantity','accountRevenueCents',
      'entryOrderId','entryClientOrderId','entryFillCount','entryFillFeeCents','verifiedSellCount','verifiedSellFeeCents',
      'inventoryRepresentation','revenueRepresentation','accountNoQuantity','accountNetQuantity',
      'accountNetRevenueCents','accountGrossRevenueCents','accountPairedReleaseCents',
      'ownedBuyQuantity','ownedSellQuantity'])};
}
export function projectLedgerRecord(row,snapshotCutoffMs){
  const config=row.entryConfig||{};
  const frozen=frozenSnapshot(config);
  const opened=num(row.openedAtMs)||0;
  const closed=num(row.closedAtMs);
  const atSnapshot=!(snapshotCutoffMs>0)||opened<=snapshotCutoffMs;
  const closedInSnapshot=closed!=null&&(!(snapshotCutoffMs>0)||closed<=snapshotCutoffMs)&&String(row.status)==='closed';
  const valuationAfterCutoff=cutoffAfter(row.updatedAtMs,snapshotCutoffMs);
  const closedAfterCutoff=String(row.status)==='closed'&&!closedInSnapshot;
  const capital=PORTFOLIO_CONCEPTS.has(row.conceptName)&&!isShadowSaintEntry(row);
  const actualExposure=actualOpenExposure(row);
  const historyUnknown=valuationAfterCutoff||closedAfterCutoff;
  const historicalUnresolved=capital&&unresolvedFundedCapital(row);
  const mark=row.reportValuation||null;
  const settlementUnverified=capital&&row.mode==='LIVE'&&actualExposure
    &&mark?.reason==='broker_settlement_not_reconciled';
  const unresolved=historicalUnresolved||settlementUnverified;
  const recordedFees=historyUnknown?null:(num(row.entryFeeCents)||0)+(num(row.exitFeeCents)||0);
  const recordedRealized=historyUnknown?null:(num(row.pnlCents)||0);
  const fees=unresolved?null:recordedFees;
  const realized=unresolved?null:recordedRealized;
  const unrealized=historyUnknown||unresolved?null:closedInSnapshot?0:capital
    ?actualExposure?(mark?.complete===true?num(mark.unrealizedCents):null):0
    :(num(row.pnlCents)||0);
  const qty=num(row.count)||0;
  const gaps=[...frozen.gaps];
  if(historyUnknown)gaps.push('historical_economic_state_at_cutoff_not_recorded');
  if(historicalUnresolved)gaps.push('funded_historical_position_financial_close_unverified');
  if(settlementUnverified)gaps.push('broker_settlement_not_reconciled');
  if(capital&&actualExposure&&!closedInSnapshot&&unrealized==null)gaps.push('current_executable_mark_unavailable');
  if(row.peakPriceCents==null)gaps.push('peak_not_recorded');
  // HC2-R1: exitAttemptBookMs is the order-book observation TIMESTAMP,
  // not its age at the exit decision. No matching decision timestamp is stored
  // on every row, so historical quote age must remain unknown rather than an
  // epoch-sized value or a fabricated age based on a later ledger update.
  const exitBookAt=num(row.exitAttemptBookMs);
  const exitQuoteObservedAtMs=exitBookAt>0&&!cutoffAfter(exitBookAt,snapshotCutoffMs)?exitBookAt:null;
  gaps.push('exit_quote_age_not_recorded');
  if(exitQuoteObservedAtMs==null)gaps.push('exit_quote_observation_timestamp_unavailable');
  if(!Array.isArray(config.peakObservations))gaps.push('peak_path_not_retained');
  // R17: copy only the bounded, transaction-validated strategy-eligibility
  // witness. An R17 position without this evidence is historical/uncertified:
  // never manufacture a rebound value from the later entry price.
  const r17Concept=String(row.conceptName||'').startsWith('R17:');
  const qualified=config.goldenSaintR17?.signalEligibility;
  const r17Qualification=r17Concept&&qualified?.version==='R17-STORED-SIGNAL-QUALIFICATION-1'&&!historyUnknown
    ?Object.fromEntries(['version','saint','role','cardFingerprint','linkEnabled','reason',
      'quoteAtMs','quoteReceivedAtMs','quoteEpoch','quoteRevision','bidCents','askCents',
      'stopPriceCents','troughSinceArmCents','reboundCents','minimumReboundCents',
      'upwardTicks','minimumUpwardTicks','crashDepthCents','minimumCrashCents',
      'parentOriginalEntryCents','minimumParentRiseCents','observationReleaseAtMs']
      .filter(k=>Object.hasOwn(qualified,k)).map(k=>[k,qualified[k]])):null;
  if(r17Concept&&!r17Qualification)gaps.push('r17_entry_strategy_qualification_not_recorded');
  return {
    positionId:String(row.id),
    executionIds:{entryOrderId:historyUnknown?null:row.entryOrderId||null,entryClientOrderId:row.entryClientOrderId||null,exitOrderId:historyUnknown?null:row.exitOrderId||null,exitClientOrderId:historyUnknown?null:row.exitClientOrderId||null},
    ledgerFillEvidence:capital&&!historyUnknown?ledgerFillEvidence(row):null,
    parentEntryId:config.parentEntryId||row.sourceTradeId||null,
    cloneGroupId:frozen.snap.cloneGroupId||row.sourceTradeId||String(row.id),
    lightningContinuation:config.lightningPlasmaScaleIn?{...config.lightningPlasmaScaleIn}:null,
    crashEpisodeId:frozen.snap.crashEpisodeId,
    ticker:row.ticker,eventTicker:row.eventTicker,side:'YES',marketFamily:String(row.ticker||'').split('-')[0]||null,
    attack:row.conceptName,systemName:row.systemName,ownerId:row.ownerId||null,mode:row.mode,
    executionClass:isShadowSaintEntry(row)?'SHADOW_SAINT':(PORTFOLIO_CONCEPTS.has(row.conceptName)?'CAPITAL':'COSMOS_REFERENCE'),
    shadowProtocol:config.shadowSaint?.version||null,shadowEntryHash:row.shadowEntryHash||null,
    shadowRevision:row.shadowRevision??null,shadowEpoch:row.shadowEpoch??null,
    shadowStopProofHash:config.starlightRecovery?.shadowProofHash||null,
    auroraStopWindow:auroraStopWindowView(row),
    auroraDecision:config.auroraDecision&&typeof config.auroraDecision==='object'?{
      class:config.auroraDecision.class||null,
      requestedPercent:config.auroraDecision.requestedPercent??null,
      effectivePercent:config.auroraDecision.effectivePercent??null,
      originalDenial:config.auroraDecision.originalDenial||null,
      calculatedAuroraStopCents:config.auroraDecision.calculatedAuroraStopCents??null,
      finalStopCents:config.auroraDecision.finalStopCents??null,
      finalStopProtection:config.auroraDecision.finalStopProtection||null,
      brokerAuthority:config.auroraDecision.brokerAuthority===true,
    }:null,
    status:closedInSnapshot?'closed':closedAfterCutoff?'unknown_at_cutoff':row.status,
    capitalPositionConfirmed:capital?(closedInSnapshot?qty>0:historyUnknown?null:actualExposure):null,
    economicStateComplete:!historyUnknown&&!unresolved,financialReconciliationRequired:unresolved,reportingVersion:EXECUTION_REPORT_VERSION,
    financialCloseEvidence:historicalUnresolved?{status:'UNRESOLVED',reason:row.closeReason||row.status,
      economicClosure:false,source:'persisted_broker_flat_or_orphan_evidence'}:null,
    openedAtMs:opened,closedAtMs:closedInSnapshot?closed:null,
    entryPriceCents:num(row.entryPriceCents),exitPriceCents:closedInSnapshot?num(row.exitPriceCents):null,
    quantity:qty,remainingQuantity:historyUnknown?null:num(row.remainingCount),exitFilledQuantity:historyUnknown?null:num(row.exitFilledCount),
    feesCents:fees,recordedFeesCents:recordedFees,realizedNetCents:realized,
    recordedRealizedNetCents:recordedRealized,unrealizedNetCents:unrealized,
    exitReason:closedInSnapshot?row.closeReason||null:null,
    admissionReason:!historyUnknown&&row.status==='rejected'?row.closeReason||null:null,
    // Persisted LOCAL pre-dispatch reason, never inferred from missing fills.
    // This is bounded evidence already stored on the entry, not new broker IO.
    localDispatchProof:capital&&!historyUnknown&&row.status==='rejected'
      &&config.dispatchProof?.version==='HC2-R1-DISPATCH'
      ?{version:'HC2-R1-DISPATCH',
         submitted:typeof config.dispatchProof.submitted==='boolean'?config.dispatchProof.submitted:null,
         reason:typeof config.dispatchProof.reason==='string'?config.dispatchProof.reason.slice(0,180):null,
         atMs:num(config.dispatchProof.atMs)||null}
      :null,
    pendingReason:!historyUnknown&&['entry_pending','exit_pending','pending_recovery','reconciliation_orphaned'].includes(row.status)?row.closeReason||null:null,
    valuation:capital?{priceCents:historyUnknown?null:mark?.priceCents??null,atMs:historyUnknown?null:mark?.atMs??null,source:mark?.source||'unavailable',complete:unrealized!=null,reason:historyUnknown?'historical_economic_state_at_cutoff_not_recorded':mark?.reason||null}:{priceCents:valuationAfterCutoff?null:num(row.currentPriceCents),atMs:valuationAfterCutoff?null:num(row.updatedAtMs),source:'virtual_reference_stored_mark'},
    snapshotId:frozen.id,
    r17Qualification,
    admissionEvidence:config.durableEventAdmission||null,
    starlightBandDecision:config.starlightRecovery?.priceBandDecision||null,
    observations:{peakPriceCents:num(row.peakPriceCents),troughPriceCents:num(row.lowestPriceAfterEntryCents),priceBasis:'stored_column_not_executable_proof',maeCents:num(row.maeCents)},
    exitEvidence:{quoteAgeMs:null,quoteObservedAtMs:exitQuoteObservedAtMs,quoteAgeUnavailableReason:'exit_decision_time_not_recorded',executableFullPositionNet:null,reason:closedInSnapshot?row.closeReason||null:null,note:'A stored peak is not proof a full-position exit was executable.'},
    gaps,includedInSnapshot:atSnapshot,
  };
}
export function reconcileLedger(records){
  const attacks={};
  let nonPositions=0,pending=0,unreconciled=0,open=0,closed=0,wins=0,losses=0,breakeven=0,gains=0,lossesAbs=0,fees=0,realized=0,unrealized=0,contracts=0;
  let unrealizedComplete=true,realizedComplete=true,economicStateComplete=true,feesComplete=true;
  const groups=new Set(),events=new Set();
  for(const r of records){
    const a=attacks[r.attack]||(attacks[r.attack]={open:0,closed:0,pending:0,unreconciled:0,wins:0,losses:0,breakeven:0,realized:0,unrealized:0,knownRealized:0,knownUnrealized:0,realizedComplete:true,unrealizedComplete:true,feesComplete:true,knownFees:0,fees:0,positions:0});
    a.positions++;
    if(r.economicStateComplete===false){economicStateComplete=false;realizedComplete=false;unrealizedComplete=false;feesComplete=false;a.realizedComplete=false;a.unrealizedComplete=false;a.feesComplete=false;}
    if(r.financialReconciliationRequired===true){
      unreconciled++;a.unreconciled++;economicStateComplete=false;
      realizedComplete=false;unrealizedComplete=false;feesComplete=false;
      a.realizedComplete=false;a.unrealizedComplete=false;a.feesComplete=false;
      // A terminal-market LIVE position is still an open, funded ledger
      // position until reconciliation commits its closure. Preserve its
      // count and known partial proceeds; do not turn it into a non-position.
      if(r.status==='reconciliation_orphaned'||r.status==='closed'){
        const knownFees=Number(r.recordedFeesCents??r.feesCents)||0;
        const knownRealized=Number(r.recordedRealizedNetCents)||0;
        fees+=knownFees;a.knownFees+=knownFees;realized+=knownRealized;a.knownRealized+=knownRealized;
        contracts+=Number(r.quantity)||0;groups.add(r.cloneGroupId||r.positionId);events.add(`${r.eventTicker}|${r.attack}`);
        continue;
      }
    }
    const isClosed=r.status==='closed'&&Number(r.quantity)>0;
    const openStatus=['open','entry_pending','exit_pending','pending_recovery'].includes(r.status);
    const isOpen=openStatus&&(r.executionClass==='CAPITAL'?r.capitalPositionConfirmed===true:Number(r.remainingQuantity??r.quantity)>0);
    if(!isClosed&&!isOpen){nonPositions++;if(r.status==='entry_pending'){pending++;a.pending++;}if(r.status==='unknown_at_cutoff'){unrealizedComplete=false;a.unrealizedComplete=false;}continue;}
    contracts+=Number(r.quantity)||0;
    const knownFees=Number(r.recordedFeesCents??r.feesCents)||0;fees+=knownFees;a.knownFees+=knownFees;if(r.feesCents==null){feesComplete=false;a.feesComplete=false;}
    groups.add(r.cloneGroupId||r.positionId);events.add(`${r.eventTicker}|${r.attack}`);
    if(r.realizedNetCents==null){realizedComplete=false;a.realizedComplete=false;
      if(r.financialReconciliationRequired===true){realized+=Number(r.recordedRealizedNetCents)||0;a.knownRealized+=Number(r.recordedRealizedNetCents)||0;}}
    else {realized+=Number(r.realizedNetCents);a.knownRealized+=Number(r.realizedNetCents);}
    if(isClosed){closed++;a.closed++;
      if(r.realizedNetCents>0){wins++;a.wins++;gains+=r.realizedNetCents;}
      else if(r.realizedNetCents<0){losses++;a.losses++;lossesAbs+=Math.abs(r.realizedNetCents);}
      else if(r.realizedNetCents===0){breakeven++;a.breakeven++;}
    }else{open++;a.open++;
      if(r.unrealizedNetCents==null){unrealizedComplete=false;a.unrealizedComplete=false;}
      else{unrealized+=Number(r.unrealizedNetCents);a.knownUnrealized+=Number(r.unrealizedNetCents);}
    }
  }
  for(const a of Object.values(attacks)){a.fees=a.feesComplete?a.knownFees:null;a.realized=a.realizedComplete?a.knownRealized:null;a.unrealized=a.unrealizedComplete?a.knownUnrealized:null;}
  return {nonPositions,pending,unreconciled,economicStateComplete,realizedComplete,unrealizedComplete,feesComplete,open,closed,wins,losses,breakeven,
    grossGainsCents:gains,grossLossesCents:lossesAbs,feesCents:feesComplete?fees:null,knownFeesCents:fees,
    realizedCents:realizedComplete?realized:null,knownRealizedCents:realized,
    unrealizedCents:unrealizedComplete?unrealized:null,knownUnrealizedCents:unrealized,
    combinedCents:unrealizedComplete&&realizedComplete?realized+unrealized:null,contracts,
    perContractRealizedCents:realizedComplete?(contracts?realized/contracts:0):null,
    positions:records.length,confirmedPositions:open+closed,cloneGroups:groups.size,marketAttackEvents:events.size,byAttack:attacks,countingRules:EXPORT_COUNTING_RULES};
}

export function compactLedgerExportRecord(row,snapshotCutoffMs){
  // Raw proof/book trees have never been included by this exporter. Project
  // immediately after each DB page, before retaining the resumable job.
  const f=frozenSnapshot(row.entryConfig||{});
  return {memoryProjectionVersion:'OOM1',record:projectLedgerRecord(row,snapshotCutoffMs),frozenId:f.id,frozen:f.snap};
}

export function buildLedgerExportPackage({records,meta,maxBytes=EXPORT_PART_MAX_BYTES}){
  const cap=Math.max(1000,Math.min(EXPORT_PART_MAX_BYTES,Math.floor(Number(maxBytes)||EXPORT_PART_MAX_BYTES)));
  if(cap>=EXPORT_FILE_LIMIT_BYTES)throw new Error('export_cap_must_be_below_1000000');
  const cutoff=Number(meta.snapshotCutoffMs)||0;
  const projected=records.map(r=>r.memoryProjectionVersion==='OOM1'?r.record:projectLedgerRecord(r,cutoff)).filter(r=>r.includedInSnapshot);
  const snaps=new Map();
  for(const raw of records){const f=raw.memoryProjectionVersion==='OOM1'?{id:raw.frozenId,snap:raw.frozen}:frozenSnapshot(raw.entryConfig||{});if(!snaps.has(f.id))snaps.set(f.id,f.snap);}
  const primary=projected.filter(r=>EXECUTION_ATTACKS.includes(r.attack)&&r.executionClass==='CAPITAL'
    &&(!meta.ownerId||r.ownerId===meta.ownerId)&&(!meta.mode||r.mode===meta.mode)
    &&Number(r.openedAtMs)>=Number(meta.resetTimestampMs||0));
  const capital=projected.filter(r=>r.executionClass==='CAPITAL');
  const virtual=projected.filter(r=>r.executionClass==='SHADOW_SAINT');
  const reference=projected.filter(r=>r.executionClass==='COSMOS_REFERENCE');
  const totals={...reconcileLedger(primary),basis:'STARLIGHT_AND_LIGHTNING_CAPITAL_EXECUTION'};
  const strategyBreakdown=Object.fromEntries(EXECUTION_ATTACKS.map(name=>[name,reconcileLedger(primary.filter(r=>r.attack===name))]));
  const accountTotals={...reconcileLedger(capital),basis:'ACCOUNT_CAPITAL_LEDGER_INCLUDING_LEGACY_NOT_BROKER_BALANCE'};
  const virtualTotals={...reconcileLedger(virtual),basis:'VIRTUAL_COUNTERFACTUAL_NOT_ACCOUNT_MONEY'};
  const cosmosTotals={...reconcileLedger(reference),basis:'COSMOS_REFERENCE_ONLY'};
  const expected=Number(meta.expectedCount??projected.length);
  const coverage={expected,exported:projected.length,missing:Math.max(0,expected-projected.length),duplicateIds:[...new Set(projected.map((r)=>r.positionId))].length===projected.length?[]:projected.map((r)=>r.positionId).filter((id,i,a)=>a.indexOf(id)!==i),gaps:[...(meta.gaps||[])]};
  coverage.unexpected=Math.max(0,projected.length-expected);
  if(coverage.unexpected)coverage.gaps.push('exported_count_above_expected');
  if(coverage.missing)coverage.gaps.push('exported_count_below_expected');
  const header={exporterBuild:BUILD_INFO,schemaVersion:LEDGER_EXPORT_SCHEMA,exportId:meta.exportId,systemName:meta.systemName,ownerId:meta.ownerId||null,exportedAtMs:Number(meta.exportedAtMs||cutoff),exportTiming:{version:'ET2-SEPARATE-FINANCIAL-AND-RUNTIME',financialSnapshotCutoffMs:cutoff,collectionStartedAtMs:Number(meta.collectionStartedAtMs||cutoff),collectionRunStartedAtMs:Number(meta.collectionRunStartedAtMs||cutoff),runtimeDiagnosticsCollectedAtMs:Number(meta.runtimeDiagnosticsCollectedAtMs||cutoff),collectionFinishedAtMs:Number(meta.collectionFinishedAtMs||cutoff),resumedAtMs:meta.resumedAtMs??null,resumed:Boolean(meta.resumed),legacyExportedAtMsMeans:'financial_snapshot_cutoff',runtimeMayPostdateFinancialCutoff:Number(meta.runtimeDiagnosticsCollectedAtMs||cutoff)>cutoff},periodFromMs:Number(meta.periodFromMs||meta.resetTimestampMs||0),periodToMs:Number(meta.periodToMs||cutoff),resetTimestampMs:meta.resetTimestampMs||0,snapshotCutoffMs:cutoff,mode:meta.mode||null,summaryOnly:false};
  const files=[];
  const pack=(name,obj)=>{const text=JSON.stringify(obj);const bytes=Buffer.byteLength(text,'utf8');if(bytes>cap)throw new Error(`export_part_over_cap:${name}:${bytes}`);files.push({name,text,bytes,sha256:sha256(text),records:Array.isArray(obj.records)?obj.records.length:Array.isArray(obj.snapshots)?obj.snapshots.length:0,kind:obj.kind||'json'});};
  const chunks=[];let cur=[];let size=Buffer.byteLength(JSON.stringify({...header,part:1,records:[]}),'utf8');
  for(const rec of projected){
    const piece=Buffer.byteLength(JSON.stringify(rec),'utf8')+1;
    if(cur.length&&size+piece>cap-256){chunks.push(cur);cur=[];size=Buffer.byteLength(JSON.stringify({...header,part:chunks.length+1,records:[]}),'utf8');}
    cur.push(rec);size+=piece;
  }
  if(cur.length||!chunks.length)chunks.push(cur);
  const newest=[...projected].sort((a,b)=>Number(b.openedAtMs||0)-Number(a.openedAtMs||0)||String(b.positionId).localeCompare(String(a.positionId)));
  // MW-R25 evidence priority: executable Athena/Starlight entries and exits
  // cannot be displaced by high-volume Pegasus/Dragon/Phoenix shadow rows.
  // Preserve existing package byte limits and disclose omitted rows honestly.
  const executable=newest.filter(r=>r.executionClass==='CAPITAL');
  const shadows=newest.filter(r=>!executable.includes(r));
  const hasOpenState=r=>['open','exit_pending','entry_pending','pending_recovery'].includes(String(r.status));
  const openFirst=[...executable.filter(hasOpenState),
    ...executable.filter(r=>!hasOpenState(r)),
    ...shadows.filter(r=>String(r.status)==='open'),
    ...shadows.filter(r=>String(r.status)!=='open')];
  const tradeBudget=700_000;
  const keptTrades=[];let tradeBytes=0;
  for(const rec of openFirst){
    const piece=Buffer.byteLength(JSON.stringify(rec),'utf8')+1;
    if(tradeBytes+piece>tradeBudget)continue;
    keptTrades.push(rec);tradeBytes+=piece;
  }
  coverage.tradesOmitted=Math.max(0,projected.length-keptTrades.length);
  coverage.rawTradeRowsExpected=projected.length;
  coverage.rawTradeRowsSelected=keptTrades.length;
  coverage.rawTradeRowsOmitted=coverage.tradesOmitted;
  coverage.fullRawTradeCoverage=coverage.tradesOmitted===0 && coverage.missing===0 && coverage.unexpected===0 && coverage.duplicateIds.length===0;
  const keptIds=new Set(keptTrades.map(r=>r.positionId));
  coverage.executableTradesOmitted=executable.filter(r=>!keptIds.has(r.positionId)).length;
  coverage.shadowTradesOmitted=shadows.filter(r=>!keptIds.has(r.positionId)).length;
  if(coverage.tradesOmitted)coverage.gaps.push('older_trades_omitted_to_keep_download_under_1mb');
  if(coverage.executableTradesOmitted)coverage.gaps.push('executable_trade_history_exceeds_single_export_budget_use_time_windows');
  const tradeChunks=[];let curTrade=[];let tradeSize=Buffer.byteLength(JSON.stringify({...header,part:1,records:[]}),'utf8');
  for(const rec of keptTrades){
    const piece=Buffer.byteLength(JSON.stringify(rec),'utf8')+1;
    if(curTrade.length&&(tradeSize+piece>Math.min(cap-256,60000)
      ||(curTrade[0].executionClass==='CAPITAL')!==(rec.executionClass==='CAPITAL'))){tradeChunks.push(curTrade);curTrade=[];tradeSize=Buffer.byteLength(JSON.stringify({...header,part:tradeChunks.length+1,records:[]}),'utf8');}
    curTrade.push(rec);tradeSize+=piece;
  }
  if(curTrade.length||!tradeChunks.length)tradeChunks.push(curTrade);
  tradeChunks.forEach((records,i)=>pack(`trades-${String(i+1).padStart(3,'0')}.json`,{...header,kind:'trades',part:i+1,partCount:tradeChunks.length,partName:`trades-${String(i+1).padStart(3,'0')}.json`,records,omittedOlderTrades:coverage.tradesOmitted}));
  const snapList=[...snaps.entries()].map(([id,snapshot])=>({id,snapshot}));
  // Partition by encoded bytes, never by a percentage of rows. Oversized raw
  // rows are losslessly split into UTF-8/base64 fragments with a whole-row hash.
  const packList=(prefix,key,items,extra={})=>{
    const parts=[];let part=[];
    const overhead=Buffer.byteLength(JSON.stringify({...header,kind:prefix,part:999999,partCount:999999,...extra,[key]:[]}),'utf8');
    let size=overhead;
    for(const item of items){
      const bytes=Buffer.byteLength(JSON.stringify(item),'utf8');
      if(size+bytes+(part.length?1:0)>cap && part.length){parts.push(part);part=[];size=overhead;}
      if(overhead+bytes>cap)throw new Error(`export_record_over_cap:${prefix}`);
      size+=bytes+(part.length?1:0);part.push(item);
    }
    if(part.length||!parts.length)parts.push(part);
    parts.forEach((values,i)=>pack(`${prefix}-${String(i+1).padStart(3,'0')}.json`,{...header,kind:prefix,part:i+1,partCount:parts.length,...extra,[key]:values}));
  };
  coverage.snapshotRecordsAvailable=snapList.length;
  coverage.snapshotRecordsSelected=Math.min(snapList.length,40);
  coverage.snapshotRecordsOmitted=Math.max(0,snapList.length-40);
  packList('snapshots','snapshots',snapList.slice(0,40),{note:'Newest frozen entry extracts only. Older snapshots omitted to keep the download at or under 1 MB.'});
  coverage.rawEvidenceOmitted=true;
  coverage.gaps.push('raw_entry_evidence_omitted_to_keep_download_under_1mb');
  const summary={...header,kind:'diagnostic-summary',summaryOnly:true,completeDataset:'Financial totals cover collected cutoff rows; raw trade and frozen snapshots may be omitted. See coverage and manifest.',coverage,totals,strategyBreakdown,accountTotals,virtualTotals,cosmosTotals,health:meta.health||null,settingsAtExport:meta.settingsAtExport||null,settingsAtExportRole:'current_configuration_not_a_substitute_for_missing_frozen_snapshots',unrecoverable:['peak_path_observations_not_retained','legacy_pre_r25_configuration_change_log_not_retained','executable_full_position_exit_net_not_retained_unless_stored_on_the_row'],dashboardDifference:'Homepage closed table is capped at 60 recent rows. Ledger financial totals describe collected cutoff rows; the downloaded raw trade files may omit older records.',entryChokeDiagnostics:meta.entryChokeDiagnostics||null,starlightRecovery:meta.starlightRecovery||{available:false,reason:'not_collected'},lightningPlasmaScaleIn:meta.lightningPlasmaScaleIn||{available:false,reason:'not_collected'},sagittariusArrowDiagnostics:meta.sagittariusArrowDiagnostics||{available:false,reason:'not_collected'},greatHornDiagnostics:meta.greatHornDiagnostics||{available:false,reason:'not_collected'},liveSettlementReconciliation:meta.liveSettlementReconciliation||{available:false,reason:'not_collected'},lightningContinuation:meta.lightningContinuation||{available:false,reason:'not_collected'},financialSnapshotNote:'Financial records use a fixed cutoff; runtime diagnostics are observed separately at exportTiming.runtimeDiagnosticsCollectedAtMs and may be newer. Missing records and marks are not zero profit.'};
  pack('diagnostic-summary.json',{...summary,part:1,partCount:1,runtime:meta.runtime||null,unavailable:summary.unrecoverable});
  const logBody=projected.map((r)=>[r.positionId,r.ticker,r.attack,r.mode,r.executionClass,r.status,r.entryPriceCents,r.exitPriceCents,r.quantity,r.realizedNetCents,r.exitReason||'-',r.snapshotId,(r.gaps||[]).join(',')].join('|'));
  const logParts=[];let buf=[];
  const stamp=(i,n)=>['=== SAGITTARIUS LEDGER ===',`system=${meta.systemName}`,`export_id=${meta.exportId}`,`exported_at_ms=${header.exportedAtMs}`,`period_from_ms=${header.periodFromMs}`,`period_to_ms=${header.periodToMs}`,`part=${i}`,`part_count=${n}`,`collection_complete=${coverage.missing===0}`,EXPORT_COUNTING_RULES,'columns=position_id|ticker|attack|mode|execution_class|status|entry_cents|exit_cents|quantity|net_cents|reason|snapshot_id|gaps'];
  for(const line of logBody){const trial=[...buf,line].join('\n');if(buf.length&&Buffer.byteLength(stamp(1,1).join('\n')+'\n'+trial,'utf8')>cap-128){logParts.push(buf);buf=[line];}else buf.push(line);}
  if(buf.length||!logParts.length)logParts.push(buf);
  logParts.forEach((lines,i)=>{const name=`trading-log-${String(i+1).padStart(3,'0')}.txt`;const text=[...stamp(i+1,logParts.length),...lines,''].join('\n');files.push({name,text,bytes:Buffer.byteLength(text,'utf8'),sha256:sha256(text),records:lines.length,kind:'trading-log'});});
  const manifest={...header,kind:'manifest',part:1,partCount:1,collectionComplete:coverage.missing===0&&coverage.unexpected===0&&coverage.duplicateIds.length===0&&!coverage.gaps.includes('ledger_page_unavailable_runtime_snapshot_only'),files:files.map((f)=>({name:f.name,bytes:f.bytes,sha256:f.sha256,records:f.records,kind:f.kind})),expectedTotals:totals,strategyBreakdown,accountTotals,virtualTotals,cosmosTotals,coverage,countingRules:EXPORT_COUNTING_RULES};
  const manifestText=JSON.stringify(manifest);
  files.unshift({name:'manifest.json',text:manifestText,bytes:Buffer.byteLength(manifestText,'utf8'),sha256:sha256(manifestText),records:projected.length,kind:'manifest'});
  if(files.some((f)=>f.bytes>=EXPORT_FILE_LIMIT_BYTES||f.bytes>cap))throw new Error('export_part_over_cap');
  const budget=Math.min(900_000,Math.max(50_000,Math.floor(Number(meta.packageMaxBytes)||900_000)));
  const ranked=[...files].sort((a,b)=>{
    const rank=(f)=>f.kind==='manifest'?0:f.kind==='diagnostic-summary'?1:f.name.startsWith('trades-')?2:f.kind==='trading-log'?3:f.kind==='snapshots'?4:9;
    return rank(a)-rank(b);
  });
  const kept=[];let used=0;
  for(const f of ranked){
    if(used+f.bytes>budget)continue;
    kept.push(f);used+=f.bytes;
  }
  // Both metadata files are indispensable forensic evidence. An exhausted
  // package budget must never return a ZIP missing the diagnostic summary or
  // silently discard its full accounting/coverage context.
  for(const kind of ['manifest','diagnostic-summary']){
    if(kept.some(f=>f.kind===kind))continue;
    const essential=files.find(f=>f.kind===kind);
    if(!essential)throw new Error(`export_essential_metadata_missing:${kind}`);
    kept.push(essential);
  }
  const mandatoryBytes=kept.filter(f=>f.kind==='manifest'||f.kind==='diagnostic-summary')
    .reduce((n,f)=>n+f.bytes,0);
  if(mandatoryBytes>budget)throw new Error('export_essential_metadata_exceeds_package_budget_use_smaller_window');
  // The package may omit files AFTER the frozen ledger summary was generated.
  // Finalize BOTH manifest and diagnostic-summary with the exact rows shipped,
  // never confuse selection-budget coverage with the download's actual coverage.
  // If these metadata updates exceed the byte budget, drop the lowest-priority
  // nonessential part and recalculate rather than silently exceed the limit.
  let omitted=[];
  for(let pass=0;pass<=files.length;pass++){
    omitted=files.filter(f=>!kept.includes(f)).map(f=>f.name);
    const actualTradeRows=kept.filter(f=>f.kind==='trades').reduce((n,f)=>n+f.records,0);
    const actualCapitalRows=kept.filter(f=>f.kind==='trades').reduce((n,f)=>
      n+JSON.parse(f.text).records.filter(r=>r.executionClass==='CAPITAL').length,0);
    const actualSnapshots=kept.filter(f=>f.kind==='snapshots').reduce((n,f)=>n+f.records,0);
    const packageCoverage={...coverage,packageCapped:omitted.length>0,
      executableTradesOmitted:executable.length-actualCapitalRows,
      shadowTradesOmitted:shadows.length-(actualTradeRows-actualCapitalRows),
      packageExecutableTradeRowsIncluded:actualCapitalRows,
      packageExecutableTradeRowsOmitted:executable.length-actualCapitalRows,
      packageRawTradeRowsIncluded:actualTradeRows,
      packageRawTradeRowsOmitted:Math.max(0,coverage.rawTradeRowsExpected-actualTradeRows),
      packageSnapshotRecordsIncluded:actualSnapshots,
      packageSnapshotRecordsOmitted:Math.max(0,coverage.snapshotRecordsAvailable-actualSnapshots),
      fullRawTradeCoverage:actualTradeRows===coverage.rawTradeRowsExpected
        &&coverage.missing===0&&coverage.unexpected===0&&coverage.duplicateIds.length===0,
      gaps:[...new Set([...(omitted.length?[...coverage.gaps,'package_capped_at_1mb_newest_kept']:coverage.gaps),
        ...(actualCapitalRows<executable.length?['executable_trade_history_exceeds_single_export_budget_use_time_windows']:[])])]};
    const summaryPart=kept.find(f=>f.kind==='diagnostic-summary');
    if(summaryPart){
      const body=JSON.parse(summaryPart.text);
      body.coverage=packageCoverage;
      summaryPart.text=JSON.stringify(body);
      summaryPart.bytes=Buffer.byteLength(summaryPart.text,'utf8');
      summaryPart.sha256=sha256(summaryPart.text);
      if(summaryPart.bytes>cap)throw new Error('export_diagnostic_summary_over_cap');
    }
    const manifestPart=kept.find(f=>f.kind==='manifest');
    if(manifestPart){
      const body=JSON.parse(manifestPart.text);
      body.coverage=packageCoverage;
      body.omittedFiles=omitted;
      body.files=kept.filter(f=>f.kind!=='manifest').map(f=>({name:f.name,bytes:f.bytes,sha256:f.sha256,records:f.records,kind:f.kind}));
      body.packageBudgetBytes=budget;
      body.packageBytesMeaning='uncompressed_member_payload_bytes_excluding_zip_headers';
      // A manifest cannot count its own bytes before its final metadata is
      // serialized. Converge the decimal byte count to a fixed point, so the
      // declared number exactly matches every uncompressed member actually
      // shipped. The ZIP's framing bytes are separate.
      let payloadBytes=kept.reduce((n,f)=>n+f.bytes,0);
      for(let sizePass=0;sizePass<12;sizePass++){
        body.packageBytes=payloadBytes;
        manifestPart.text=JSON.stringify(body);
        manifestPart.bytes=Buffer.byteLength(manifestPart.text,'utf8');
        const next=kept.reduce((n,f)=>n+f.bytes,0);
        if(next===payloadBytes)break;
        payloadBytes=next;
        if(sizePass===11)throw new Error('export_manifest_payload_size_unstable');
      }
      manifestPart.sha256=sha256(manifestPart.text);
      if(manifestPart.bytes>cap)throw new Error('export_manifest_over_cap');
    }
    if(kept.reduce((n,f)=>n+f.bytes,0)<=budget)break;
    const victim=[...kept].reverse().find(f=>f.kind!=='manifest'&&f.kind!=='diagnostic-summary');
    if(!victim)throw new Error('export_essential_metadata_exceeds_package_budget');
    kept.splice(kept.indexOf(victim),1);
    if(pass===files.length)throw new Error('export_package_metadata_budget_unresolved');
  }
  const zipFiles=kept.map((f)=>({name:f.name,data:Buffer.from(f.text,'utf8')}));
  const zip=zipStore(zipFiles);
  if(zip.length>EXPORT_PACKAGE_MAX_BYTES){
    // Never replace the exact-membership manifest with a stale one while
    // silently dropping ZIP parts. A hard-cap breach must be explicit so the
    // operator can request a smaller bounded export window instead.
    throw new Error('export_zip_hard_cap_exceeded_use_smaller_window');
  }
  return {collectionComplete:manifest.collectionComplete&&omitted.length===0,manifest:JSON.parse(kept.find((f)=>f.kind==='manifest').text),files:kept,zip,packageCapped:omitted.length>0,packageBytes:zip.length};
}

export async function collectLedgerExport(engine,options={}){
  // Never build a promise tail for repeated downloads. Busy is explicit and
  // retryable; the in-flight collection continues under its original scope.
  if(engine.ledgerExportInFlight)throw new Error('ledger_export_busy_retry_after_current_download');
  const task=collectLedgerExportJob(engine,options);engine.ledgerExportInFlight=task;
  try{return await task;}finally{
    if(engine.ledgerExportInFlight===task)engine.ledgerExportInFlight=null;
    engine.ledgerExportMemory={...(engine.ledgerExportMemory||{}),active:false,
      retainedRows:engine.ledgerExportJob?.rows?.length||0,retainedProjectedBytes:engine.ledgerExportJob?.rowsBytes||0};
  }
}

async function collectLedgerExportJob(engine,{budgetMs=15000,pageLimit=80,maxPages=100,pressureAtRequest=false,fromMs=0,toMs=0}={}){
  const contextKey=()=>JSON.stringify([engine.settings?.systemName,engine.settings?.ownerId,engine.settings?.mode,engine.settings?.resetTimestampMs||0,fromMs,toMs]);
  const key=contextKey();
  const runStartedAtMs=Date.now();
  const existing=engine.ledgerExportJob?.status==='partial'&&engine.ledgerExportJob.contextKey===key?engine.ledgerExportJob:null;
  const collectionStartedAtMs=existing?.collectionStartedAtMs||runStartedAtMs;
  const settings=existing?.settings||structuredClone(engine.settings||{});
  const cutoff=existing?.snapshotCutoffMs||Date.now();
  const reset=Number(settings.resetTimestampMs)||0;
  const mode=settings.mode||null;
  const exportId=existing?.exportId||`exp-${cutoff}`;
  const rows=Array.isArray(existing?.rows)?[...existing.rows]:[];
  let rowsBytes=Number(existing?.rowsBytes||0);
  engine.ledgerExportMemory={active:true,retainedRows:rows.length,retainedProjectedBytes:rowsBytes,maximumProjectedBytes:LEDGER_EXPORT_MEMORY_MAX_BYTES};
  // Compact market observations at the export cutoff, not prices obtained after
  // a later page/resume. A missing observation produces an explicit data gap.
  const quoteSnapshot=existing?.quoteSnapshot||new Map();
  if(!existing){for(const [ticker,q] of (engine.market?.quotes||new Map())){
    if(quoteSnapshot.size>=8192)break;
    if(q)quoteSnapshot.set(ticker,{ticker:q.ticker,status:q.status,result:q.result,yesBid:q.yesBid,yesAsk:q.yesAsk,quoteAtMs:q.quoteAtMs,updatedAtMs:q.updatedAtMs,bookInvalid:q.bookInvalid});
  }}
  let cursor=existing?.cursor||{afterOpenedAtMs:0,afterId:''};
  let expected=existing?.expected??null;
  const started=Date.now();
  const limit=Math.max(1,Math.min(100,Math.floor(Number(pageLimit)||80)));
  let pages=0;
  while(pages<Math.max(1,Number(maxPages)||1)&&Date.now()-started<Math.max(1,Number(budgetMs)||1)){
    pages+=1;
    const page=typeof engine.db?.ledgerExportPage==='function'?await engine.db.ledgerExportPage(settings.systemName,{limit,afterOpenedAtMs:cursor.afterOpenedAtMs,afterId:cursor.afterId,resetTimestampMs:reset,mode,ownerId:settings.ownerId,fromMs,toMs,snapshotCutoffMs:cutoff}):[];
    if(expected==null&&typeof engine.db?.ledgerExportCount==='function')expected=await engine.db.ledgerExportCount(settings.systemName,{resetTimestampMs:reset,mode,ownerId:settings.ownerId,fromMs,toMs,snapshotCutoffMs:cutoff});
    if(contextKey()!==key){engine.ledgerExportJob=null;throw new Error('export_context_changed_retry');}
    if(!page.length){cursor=null;break;}
    for(const row of page){
      if(PORTFOLIO_CONCEPTS.has(row.conceptName)&&!isShadowSaintEntry(row))row.reportValuation=executionValuation(row,quoteSnapshot.get(row.ticker)||null,settings,cutoff);
    }
    for(const row of page){
      const compact=compactLedgerExportRecord(row,cutoff),bytes=Buffer.byteLength(JSON.stringify(compact),'utf8');
      if(rowsBytes+bytes>LEDGER_EXPORT_MEMORY_MAX_BYTES){
        // Fail clearly; never return misleading complete totals or delete DB
        // records. Existing fromMs/toMs windows can export the same history.
        engine.ledgerExportJob=null;
        throw new Error('ledger_export_memory_window_too_large_use_smaller_fromMs_toMs');
      }
      rows.push(compact);rowsBytes+=bytes;
    }
    engine.ledgerExportMemory={active:true,retainedRows:rows.length,retainedProjectedBytes:rowsBytes,maximumProjectedBytes:LEDGER_EXPORT_MEMORY_MAX_BYTES};
    const last=page[page.length-1];cursor={afterOpenedAtMs:Number(last.openedAtMs)||0,afterId:String(last.id)};
    if(page.length<limit){cursor=null;break;}
    await new Promise((resolve)=>setImmediate(resolve));
  }
  const incomplete=Boolean(cursor);
  if(incomplete){
    // R5 financial-integrity gate: a partial oldest-first traversal can omit
    // the newest CAPITAL records. Freeze the resumable job and report progress
    // without constructing a financially misleading ZIP, triggering heavy
    // downstream diagnostic reads, or claiming any partial P/L as complete.
    const knownExpected=Math.max(rows.length+1,Number(expected)||0);
    engine.ledgerExportJob={status:'partial',exportId,snapshotCutoffMs:cutoff,cursor,
      rows,rowsBytes,expected,contextKey:key,settings,quoteSnapshot,collectionStartedAtMs};
    return {built:null,incomplete:true,cursor,exportId,progress:{
      collectedRows:rows.length,expectedRows:knownExpected,
      missingRows:Math.max(0,knownExpected-rows.length),
      snapshotCutoffMs:cutoff}};
  }
  const gaps=[];
  if(pressureAtRequest)gaps.push('collected_while_resource_pressure');
  const runtimeCollectionStartedAtMs=Date.now();
  let durableStarlight={available:false,reason:'starlight_store_not_supported'};
  try{
    if(typeof engine.db?.starlightExportSnapshot==='function')durableStarlight=await engine.db.starlightExportSnapshot({
      systemName:settings.systemName,ownerId:settings.ownerId,mode,resetEpoch:reset,
    },{limit:128});
  }catch(error){durableStarlight={available:false,reason:'starlight_store_unavailable',error:String(error?.message||error).slice(0,240)};}
  const starlightRecovery={runtime:engine.starlightRecoveryDiagnostics?.(32)||null,durable:durableStarlight};
  let lightningContinuation={available:false,reason:'not_supported'};
  try{if(typeof engine.db?.lightningContinuationDiagnostic==='function')lightningContinuation={available:true,...await engine.db.lightningContinuationDiagnostic(settings,{limit:32})};}catch(error){lightningContinuation={available:false,reason:String(error?.message||error).slice(0,240)};}
  let sagittariusArrowDiagnostics={available:false,reason:'not_supported'};
  try{
    if(typeof engine.db?.sagittariusArrowDiagnosticSnapshot==='function')
      sagittariusArrowDiagnostics=await engine.db.sagittariusArrowDiagnosticSnapshot(settings,
        {limit:48,fromMs:fromMs||reset,toMs:toMs||cutoff});
  }catch(error){sagittariusArrowDiagnostics={available:false,reason:'sa1_diagnostic_query_failed',
    error:String(error?.message||error).slice(0,240)};}
  engine.sa1FenceStamp=sagittariusArrowDiagnostics?.fence||null;
  let greatHornDiagnostics={available:false,reason:'not_supported'};
  try{
    if(typeof engine.db?.greatHornDiagnosticSnapshot==='function')
      greatHornDiagnostics=await engine.db.greatHornDiagnosticSnapshot(settings,
        {limit:48,fromMs:fromMs||reset,toMs:toMs||cutoff});
  }catch(error){greatHornDiagnostics={available:false,reason:'gh1_diagnostic_query_failed',
    error:String(error?.message||error).slice(0,240)};}
  let crystalWallRecoveryDiagnostics={available:false,reason:'not_supported'};
  try{
    if(typeof engine.db?.crystalWallRecoveryDiagnosticSnapshot==='function')
      crystalWallRecoveryDiagnostics=await engine.db.crystalWallRecoveryDiagnosticSnapshot(settings,
        {limit:48,fromMs:fromMs||reset,toMs:toMs||cutoff});
  }catch(error){crystalWallRecoveryDiagnostics={available:false,reason:'cw1_diagnostic_query_failed',
    error:String(error?.message||error).slice(0,240)};}
  const runtimeDiagnosticsCollectedAtMs=Date.now();
  const built=buildLedgerExportPackage({records:rows,meta:{
    collectionStartedAtMs,collectionRunStartedAtMs:runStartedAtMs,
    runtimeDiagnosticsStartedAtMs:runtimeCollectionStartedAtMs,
    runtimeDiagnosticsCollectedAtMs,collectionFinishedAtMs:runtimeDiagnosticsCollectedAtMs,
    resumed:Boolean(existing),resumedAtMs:existing?runStartedAtMs:null,
    starlightRecovery,lightningContinuation,sagittariusArrowDiagnostics,greatHornDiagnostics,crystalWallRecoveryDiagnostics,lightningPlasmaScaleIn:engine.lightningPlasmaScaleInRuntime?.()||null,liveSettlementReconciliation:{version:'LSR-EXIT-PENDING-DIAGNOSTICS-V1',latest:(engine.liveSettlementProbeHistory||[]).slice(-12),legacyFundedOrphans:engine.liveFinancialOrphans||{status:'not_yet_reconciled',count:null}},exportId,systemName:settings.systemName,ownerId:settings.ownerId,resetTimestampMs:reset,snapshotCutoffMs:cutoff,mode,expectedCount:incomplete?Math.max(rows.length+1,Number(expected)||0):expected??rows.length,health:engine.health||null,exportedAtMs:cutoff,periodFromMs:fromMs||reset,periodToMs:toMs||cutoff,settingsAtExport:settings,runtime:{health:engine.health||null,pressure:engine.resourcePressureState||null,
      sagittariusArrow:{version:'SA1-OPEN-PARENT-V2',enabled:settings.sagittariusArrowEnabled===true,fence:engine.sa1FenceStamp||null,
        observer:engine.sagittariusArrowObserverStatus||null,replay:engine.sagittariusArrowReplayStatus||null,
        lastObserverSuccessMs:Number(engine.sagittariusArrowLastObserverSuccessMs||0),
        queuedWatchIds:engine.sagittariusArrowWakeIds?.size||0,
        lastDenial:engine.sagittariusArrowLastDenial||null},
      greatHorn:{version:'GH1-ROOT1-RUNTIME-DIAGNOSTICS',enabled:settings.greatHornEnabled===true,
        observer:engine.greatHornObserverStatus||null,replay:engine.greatHornReplayStatus||null,
        lastObserverSuccessMs:Number(engine.greatHornLastObserverSuccessMs||0),
        queuedWatchIds:engine.greatHornWakeIds?.size||0,
        queuedTickers:engine.greatHornWakeTickers?.size||0,
        priorityTickers:engine.greatHornPriorityTickers?.size||0},
      crystalWallRecovery:{version:'CW1-RECOVERY-RUNTIME-DIAGNOSTICS',enabled:settings.crystalWallRecoveryEnabled===true,
        observer:engine.crystalWallRecoveryObserverStatus||null,replay:engine.crystalWallRecoveryReplayStatus||null,
        lastObserverSuccessMs:Number(engine.crystalWallRecoveryLastObserverSuccessMs||0),
        queuedWatchIds:engine.crystalWallRecoveryWakeIds?.size||0,
        queuedTickers:engine.crystalWallRecoveryWakeTickers?.size||0,
        priorityTickers:engine.crystalWallRecoveryPriorityTickers?.size||0}},entryChokeDiagnostics:{
      entryAdmission:engine.entryAdmissionSnapshot?.()||null,
      candidateFunnel:(()=>{const f=engine.entryCandidateFunnelSummary?.()||null;return f?{...f,recent:(f.recent||[]).slice(0,24)}:null;})(),
      entryPipeline:(()=>{const p=engine.strategy?.entryPipelineSummary?.()||null;return p?{...p,recent:(p.recent||[]).slice(0,24)}:null;})(),
      boltFilters:engine.atomicThunderBolt?.chokeDiagnosticSummary?.()||null,
      sportingAuthority:(()=>{const v=engine.gameClock?.discoveryReceiptSnapshot?.();if(!v)return null;
        const receipts=(v.receipts||[]).filter(r=>r.entryIntent).slice(-12).map(r=>({eventTicker:r.eventTicker,
          completedAtMs:r.completedAtMs,phase:r.phase,reason:r.reason,authorized:r.authorized,
          discoveryReason:r.discoveryReason,source:r.source,proof:r.proof,liveType:r.liveType||null,
          expectedMatchType:r.expectedMatchType||null,seriesError:r.seriesError,directError:r.directError,
          exactReason:r.exact?.reason||null,catalogueDetails:(r.directCatalogue?.details||r.catalogue?.details||[]).slice(0,4)}));
        return {version:v.version,totalResolutions:v.totalResolutions,retainedReceipts:v.retainedReceipts,
          latestEntryReceipts:receipts,scope:'bounded latest entry receipts; full diagnostic retains extended proof'};})(),
    },gaps}});
  engine.ledgerExportJob=incomplete?{status:'partial',exportId,snapshotCutoffMs:cutoff,cursor,rows,rowsBytes,expected,contextKey:key,settings,quoteSnapshot,collectionStartedAtMs}:{status:'complete',exportId,snapshotCutoffMs:cutoff};
  return {built,incomplete,cursor:engine.ledgerExportJob.cursor||null,exportId};
}

export function ledgerExportIncomplete(engine,reason){
  return {collectionComplete:false,status:'queued',reason,exportId:engine?.ledgerExportJob?.exportId||null,retry:'GET /api/diagnostics/download'};
}


function deadline(promise,timeoutMs,label){
  const ms=Math.max(1,Math.floor(Number(timeoutMs)||1));
  let timer;
  const timeout=new Promise((_,reject)=>{
    timer=setTimeout(()=>reject(new Error(`${label}_timeout_after_${ms}ms`)),ms);
  });
  return Promise.race([Promise.resolve(promise),timeout]).finally(()=>clearTimeout(timer));
}

function runtimeOnlyIncidentDiagnostic(engine,error){
  const settings=engine?.settings&&typeof engine.settings==='object'?structuredClone(engine.settings):{};
  const health=engine?.health&&typeof engine.health==='object'?structuredClone(engine.health):{};
  const entryQueue=engine?.entryEvaluationQueue?.snapshot?.()||null;
  const protectionQueue=engine?.quoteProtectionQueue?.snapshot?.()||null;
  let entryPipeline=null,resourceUsage=null;
  try{entryPipeline=engine?.strategy?.entryPipelineSummary?.()||null;}catch{}
  try{resourceUsage=engine?.resourceUsageSnapshot?.()||null;}catch{}
  return {
    settings,health,resourceUsage,
    riskControls:{
      incidentDiagnosticFallback:'RUNTIME_ONLY_NO_DB',
      advisoryLockIsolation:'DEDICATED_LOCK_POOL',
      advisoryLockPoolMaximumConnections:2,
      resourceGovernor:resourceUsage?.version||'RGM5',
      resourceGovernorTradingAuthority:false,
      entryEvaluationBackpressure:entryQueue,
      quoteProtectionBackpressure:protectionQueue,
    },
    entryPipeline,
    incidentRuntime:{
      collectionComplete:false,
      reason:String(error?.message||error||'diagnostic_collection_failed'),
      capturedAtMs:Date.now(),
      lastError:engine?.lastError||health?.lastError||null,
      lastFullScanMs:Number(engine?.lastFullScanMs||0),
      scanRequested:Boolean(engine?.scanRequested),
      running:Boolean(engine?.running),
      protectedTickerCount:Number(engine?.protectedTickers?.size||0),
      recoveryPriorityTickerCount:Number(engine?.recoveryPriorityTickers?.size||0),
      feederPriorityTickerCount:Number(engine?.feederPriorityTickers?.size||0),
      crashPriorityTickerCount:Number(engine?.crashPriorityTickers?.size||0),
    },
    diagnosticExport:{
      version:'DX2',collectionComplete:false,incidentFallback:true,
      fallbackScope:'runtime_only_no_database_queries',
      hardMaximumBytes:DIAGNOSTIC_EXPORT_MAX_BYTES,targetMaximumBytes:DIAGNOSTIC_EXPORT_TARGET_BYTES,
    },
  };
}

export async function collectDiagnosticData(engine,{timeoutMs=DIAGNOSTIC_COLLECTION_TIMEOUT_MS}={}){
  // R54/RGM3: explicit historical diagnostics yield to open-trade safety under
  // memory pressure. Runtime-only incident evidence requires no history fanout.
  if(engine?.resourceResearchDeferred===true)return runtimeOnlyIncidentDiagnostic(engine,new Error('diagnostic_deferred_resource_pressure'));
  try{return await deadline(engine.diagnostics(),timeoutMs,'diagnostic_collection');}
  catch(error){return runtimeOnlyIncidentDiagnostic(engine,error);}
}

export async function collectTradingLogText(engine,{timeoutMs=TRADING_LOG_COLLECTION_TIMEOUT_MS}={}){
  if(engine?.resourceResearchDeferred===true){
    const e=runtimeOnlyIncidentDiagnostic(engine,new Error('trading_log_deferred_resource_pressure'));
    return [
      '=== SAGITTARIUS TRADING LOG EXPORT FALLBACK ===',
      'collection_complete=false',
      'fallback_scope=runtime_only_no_database_queries',
      `reason=${String(e.incidentRuntime.reason).replace(/[\r\n]+/g,' ')}`,
      `captured_at_ms=${e.incidentRuntime.capturedAtMs}`,
      `running=${e.incidentRuntime.running}`,
      `last_error=${String(e.incidentRuntime.lastError||'').replace(/[\r\n]+/g,' ')}`,
      `entry_backpressure=${JSON.stringify(e.riskControls.entryEvaluationBackpressure)}`,
      `protection_backpressure=${JSON.stringify(e.riskControls.quoteProtectionBackpressure)}`,
      `resource_usage=${JSON.stringify(e.resourceUsage||null)}`,
      'Full historical trade rows were deferred because RGM5 is protecting trading memory.',
    ].join('\n');
  }
  try{return await deadline(engine.tradingLogText(),timeoutMs,'trading_log_collection');}
  catch(error){
    const e=runtimeOnlyIncidentDiagnostic(engine,error);
    return [
      '=== SAGITTARIUS TRADING LOG EXPORT FALLBACK ===',
      'collection_complete=false',
      'fallback_scope=runtime_only_no_database_queries',
      `reason=${String(e.incidentRuntime.reason).replace(/[\r\n]+/g,' ')}`,
      `captured_at_ms=${e.incidentRuntime.capturedAtMs}`,
      `running=${e.incidentRuntime.running}`,
      `last_error=${String(e.incidentRuntime.lastError||'').replace(/[\r\n]+/g,' ')}`,
      `entry_backpressure=${JSON.stringify(e.riskControls.entryEvaluationBackpressure)}`,
      `protection_backpressure=${JSON.stringify(e.riskControls.quoteProtectionBackpressure)}`,
      `resource_usage=${JSON.stringify(e.resourceUsage||null)}`,
      'Full historical trade rows were unavailable within the bounded collection window; this file is an incident snapshot, not a complete trading log.',
    ].join('\n');
  }
}

function utf8Prefix(text,maxBytes){
  const value=String(text??'');
  const buf=Buffer.from(value,'utf8');
  if(buf.length<=maxBytes)return value;
  let end=Math.max(0,Math.min(buf.length,maxBytes));
  while(end>0 && end<buf.length && (buf[end]&0xc0)===0x80)end-=1;
  return buf.subarray(0,end).toString('utf8');
}

export function serializeTradingLogDownload(text,maxBytes=TRADING_LOG_EXPORT_MAX_BYTES){
  const hard=Math.min(TRADING_LOG_EXPORT_MAX_BYTES,Math.max(100_000,Math.floor(Number(maxBytes)||TRADING_LOG_EXPORT_MAX_BYTES)));
  const target=Math.min(hard,TRADING_LOG_EXPORT_TARGET_BYTES);
  const source=String(text??'');
  const sourceBytes=Buffer.byteLength(source,'utf8');
  if(sourceBytes<=hard)return{text:source,bytes:sourceBytes,truncated:false,sourceBytes};
  const footer=(kept,omitted)=>`\n=== EXPORT COMPACTED ===\nTLX1 hard cap: ${hard} bytes | source bytes: ${sourceBytes} | kept bytes: ${kept} | omitted bytes: ${omitted}\nOlder/lower-priority detail was omitted to keep this download browser-safe. Open positions and newest records are emitted first.\n`;
  let reserve=Buffer.byteLength(footer(0,sourceBytes),'utf8')+256;
  let prefix=utf8Prefix(source,Math.max(1,Math.min(target,hard-reserve)));
  const newline=prefix.lastIndexOf('\n');
  if(newline>0)prefix=prefix.slice(0,newline);
  let kept=Buffer.byteLength(prefix,'utf8');
  let out=prefix+footer(kept,Math.max(0,sourceBytes-kept));
  let bytes=Buffer.byteLength(out,'utf8');
  if(bytes>hard){
    const fixedFooter=footer(0,sourceBytes);
    prefix=utf8Prefix(prefix,Math.max(1,hard-Buffer.byteLength(fixedFooter,'utf8')-64));
    const nl=prefix.lastIndexOf('\n');if(nl>0)prefix=prefix.slice(0,nl);
    kept=Buffer.byteLength(prefix,'utf8');out=prefix+footer(kept,Math.max(0,sourceBytes-kept));bytes=Buffer.byteLength(out,'utf8');
  }
  if(bytes>hard)throw new Error(`trading_log_export_exceeds_hard_cap:${bytes}:${hard}`);
  return{text:out,bytes,truncated:true,sourceBytes};
}
const diagnosticPath=(o,path)=>path.reduce((v,k)=>v?.[k],o);
function compactDiagnosticValue(value,depth=0){
  if(value==null||typeof value==='number'||typeof value==='boolean')return value;
  if(typeof value==='string')return value.length<=512?value:`${value.slice(0,500)}...[truncated ${value.length-500} chars]`;
  if(depth>=5)return Array.isArray(value)?`[array ${value.length} items]`:'[object compacted]';
  if(Array.isArray(value))return value.slice(0,50).map((x)=>compactDiagnosticValue(x,depth+1));
  if(typeof value==='object'){const out={};for(const [k,v] of Object.entries(value).slice(0,80))out[k]=compactDiagnosticValue(v,depth+1);return out;}
  return String(value).slice(0,512);
}
const trimDiagnosticArray=(d,path,keep)=>{const a=diagnosticPath(d,path);if(!Array.isArray(a)||a.length<=keep)return null;const before=a.length;a.length=keep;return {section:path.join('.'),available:before,included:keep,omitted:before-keep};};
export function serializeDiagnosticDownload(data,maxBytes=DIAGNOSTIC_EXPORT_MAX_BYTES){
  const hard=Math.min(DIAGNOSTIC_EXPORT_MAX_BYTES,Math.max(100_000,Math.floor(Number(maxBytes)||DIAGNOSTIC_EXPORT_MAX_BYTES)));
  const target=Math.min(hard,DIAGNOSTIC_EXPORT_TARGET_BYTES);
  let d=structuredClone(data||{});
  d.diagnosticExport={...(d.diagnosticExport||{}),version:'DX2',hardMaximumBytes:hard,targetMaximumBytes:target,serialization:'compact_json',hardCapEnforced:true,truncatedSections:[]};
  const encode=()=>JSON.stringify(d);
  let text=encode(),bytes=Buffer.byteLength(text,'utf8');
  const plan=[
    [['feederSignalIntelligence','records'],300],
    [['snapshots'],150],
    [['crashEpisodes'],250],
    [['patterns'],250],
    [['trackedMarkets'],250],
    [['liveMarkets'],75],
    [['openFeeders'],150],
    [['audit'],40],
    [['sports'],75],
    [['closedHunters'],150],
    [['crashLearning','states'],150],
    [['feederSignalIntelligence','records'],100],
  ];
  for(const [path,minimum] of plan){
    const a=diagnosticPath(d,path);if(!Array.isArray(a))continue;
    while(bytes>target&&a.length>minimum){const next=Math.max(minimum,Math.floor(a.length*0.7));const meta=trimDiagnosticArray(d,path,next);if(meta){const prev=d.diagnosticExport.truncatedSections.find((x)=>x.section===meta.section);if(prev){prev.included=meta.included;prev.omitted=prev.available-meta.included;}else d.diagnosticExport.truncatedSections.push(meta);}text=encode();bytes=Buffer.byteLength(text,'utf8');}
  }
  if(bytes>hard){
    const fsi=d.feederSignalIntelligence||{};
    const essential={
      settings:d.settings,riskControls:d.riskControls,health:d.health,resourceUsage:d.resourceUsage,balance:d.balance,brokerContext:d.brokerContext,
      performance:d.performance,conceptStats:d.conceptStats,feederSummary:d.feederSummary,goldenPipeline:d.goldenPipeline,goldenFeedSummary:d.goldenFeedSummary,
      entryPipeline:d.entryPipeline,entryCandidateFunnel:d.entryCandidateFunnel,entryPathConfiguration:d.entryPathConfiguration,openHunters:d.openHunters,closedHunters:Array.isArray(d.closedHunters)?d.closedHunters.slice(0,100):[],
      trackerSummary:d.trackerSummary,recoveryTracking:d.recoveryTracking,profitLearning:d.profitLearning,stopGuardRecoveryLearning:d.stopGuardRecoveryLearning,
      athena:d.athena,goldenEye:d.goldenEye,scanner:d.scanner,audit:Array.isArray(d.audit)?d.audit.slice(0,25):[],
      feederSignalIntelligence:{version:fsi.version,role:fsi.role,executionAuthority:fsi.executionAuthority,entryAuthority:fsi.entryAuthority,athenaDecisionAuthority:fsi.athenaDecisionAuthority,analysisStakeCents:fsi.analysisStakeCents,referenceProfitThresholdsCents:fsi.referenceProfitThresholdsCents,horizonMs:fsi.horizonMs,summary:fsi.summary,records:[],recordsAvailable:fsi.recordsAvailable||0,recordsIncluded:0,recordsOmitted:fsi.recordsAvailable||0,recordsCompact:true,rawObservationsIncluded:false},
      diagnosticExport:{...(d.diagnosticExport||{}),version:'DX2',essentialFallback:true,truncatedSections:[...(d.diagnosticExport?.truncatedSections||[]),{section:'diagnostic_export',reason:'hard_cap_essential_fallback'}]},
    };
    d=essential;text=JSON.stringify(d);bytes=Buffer.byteLength(text,'utf8');
  }
  if(bytes>hard){
    d=compactDiagnosticValue({settings:d.settings,riskControls:d.riskControls,health:d.health,resourceUsage:d.resourceUsage,balance:d.balance,brokerContext:d.brokerContext,performance:d.performance,conceptStats:d.conceptStats,feederSummary:d.feederSummary,entryPipeline:d.entryPipeline,entryCandidateFunnel:d.entryCandidateFunnel,entryPathConfiguration:d.entryPathConfiguration,auroraExecution:d.auroraExecution,atomicThunderBolt:d.atomicThunderBolt,infinityBreak:d.infinityBreak,legacyAtomicThunder:d.legacyAtomicThunder,openHunters:Array.isArray(d.openHunters)?d.openHunters.slice(0,50):[],stopGuardRecoveryLearning:d.stopGuardRecoveryLearning,profitLearning:d.profitLearning,athena:d.athena,goldenEye:d.goldenEye,scanner:d.scanner,audit:Array.isArray(d.audit)?d.audit.slice(0,10):[],diagnosticExport:{version:'DX2',hardMaximumBytes:hard,targetMaximumBytes:target,serialization:'compact_json',hardCapEnforced:true,emergencyMinimalFallback:true,priority:'safety_runtime_open_positions_profit_loss_authorities_then_recent_research'}});
    text=JSON.stringify(d);bytes=Buffer.byteLength(text,'utf8');
  }
  if(bytes>hard){
    d=compactDiagnosticValue({settings:d.settings,riskControls:d.riskControls,health:d.health,resourceUsage:d.resourceUsage,performance:d.performance,openHunters:Array.isArray(d.openHunters)?d.openHunters.slice(0,25):[],auroraExecution:d.auroraExecution,atomicThunderBolt:d.atomicThunderBolt,infinityBreak:d.infinityBreak,legacyAtomicThunder:d.legacyAtomicThunder,entryPipeline:d.entryPipeline,entryCandidateFunnel:d.entryCandidateFunnel,stopGuardRecoveryLearning:d.stopGuardRecoveryLearning,scanner:d.scanner,diagnosticExport:{version:'DX2',hardMaximumBytes:hard,targetMaximumBytes:target,serialization:'compact_json',hardCapEnforced:true,ultraMinimalFallback:true,priority:'open_positions_and_safety_authorities'}});
    text=JSON.stringify(d);bytes=Buffer.byteLength(text,'utf8');
  }
  if(bytes>hard)throw new Error(`diagnostic_export_exceeds_hard_cap:${bytes}:${hard}`);
  for(let i=0;i<3;i+=1){d.diagnosticExport.actualBytes=bytes;text=JSON.stringify(d);const next=Buffer.byteLength(text,'utf8');if(next===bytes){bytes=next;break;}bytes=next;}
  if(bytes>hard){delete d.diagnosticExport.actualBytes;text=JSON.stringify(d);bytes=Buffer.byteLength(text,'utf8');}
  return {text,bytes,data:d};
}
// The dashboard is an observer, not a trading or financial authority.
// A stalled authoritative state read must never hold an HTTP connection
// indefinitely. Do not cancel or duplicate the underlying engine collection:
// its existing singleflight promise safely owns the in-flight DB work.
export const OPERATOR_STATE_HTTP_DEADLINE_MS=12_000;
export async function readOperatorStateWithinDeadline(engine,{deadlineMs=OPERATOR_STATE_HTTP_DEADLINE_MS}={}){
  let timer;
  try{
    return await Promise.race([
      Promise.resolve().then(()=>engine.state()),
      new Promise((_,reject)=>{
        timer=setTimeout(()=>{const error=new Error('operator_state_timeout');error.code='OPERATOR_STATE_TIMEOUT';reject(error);},deadlineMs);
        timer.unref?.();
      }),
    ]);
  }finally{if(timer!==undefined)clearTimeout(timer);}
}
const operatorStateStage=(engine)=>{
  // A rejected state read is no longer in flight. Report the durable failure
  // stage, not the idle marker installed by the fail-closed cleanup.
  const stage=String(engine?.stateCollectionPromise?engine?.operatorStateCollectionStage||'unknown'
    :engine?.operatorStateLastFailureStage||engine?.operatorStateCollectionStage||'unknown');
  return ['financial_performance','shadow_projection','legacy_exposure','optional_telemetry','final_projection','idle'].includes(stage)
    ?stage:'unknown';
};
const bootView=(runtime)=>({
  status:runtime.boot?.status||'unknown',
  startedAtMs:runtime.boot?.startedAtMs||0,
  lastAttemptMs:runtime.boot?.lastAttemptMs||0,
  attempts:runtime.boot?.attempts||0,
  lastError:runtime.boot?.lastError||null,
  lastErrorStage:runtime.boot?.lastErrorStage||null,
  lastErrorMessage:runtime.boot?.lastErrorMessage||null,
});

// Operator-only, non-authoritative market marks. NO Kalshi REST calls,
// database reads, position ownership changes, or realized/unrealized P/L.
// In particular a public settlement outcome is not a broker settlement.
export const CAPITAL_MARK_STREAM_VERSION='CAPITAL-MARKS-READONLY-R1';
export function capitalMarkView(engine,now=Date.now()) {
  const settings=engine?.settings,hub=engine?.market;
  if(!settings||!hub?.protectionPriority?.open||!['LIVE','SIMULATION'].includes(settings.mode))return null;
  const start=Number((settings.mode==='LIVE'?settings.liveDashboardStartMs:settings.simulationDashboardStartMs)||0);
  const scopeKey=JSON.stringify([String(settings.systemName),String(settings.ownerId),String(settings.mode),
    Number(settings.resetTimestampMs||0),start]);
  // Runtime protection's last completed sweep is the active-position set.
  // MarketHub pins can outlive a closed position, so they are not proof of
  // current exposure and must not consume the bounded stream capacity.
  const active=engine?.protectedTickers instanceof Set?engine.protectedTickers:hub.protectionPriority.open;
  const marks=[];
  for(const ticker of active){
    if(marks.length>=128)break;
    if(typeof ticker!=='string'||!ticker)continue;
    const q=hub.getQuote?.(ticker),book=hub.getBook?.(ticker);
    const at=Number(q?.quoteAtMs||q?.updatedAtMs||0);
    const bid=Number(q?.yesBid);
    const valid=q?.ticker===ticker&&String(q?.status||'').toLowerCase()==='active'
      &&q?.bookInvalid===false&&book?.sequenceValid===true
      &&Number.isFinite(bid)&&bid>0&&bid<=100
      &&Number(book?.yesBids?.[0]?.priceCents)===bid
      &&Number(book?.updatedAtMs)>0&&Number(book.updatedAtMs)<=now
      &&now-Number(book.updatedAtMs)<=15_000
      &&at>0&&at<=now&&now-at<=15_000;
    // Explicit null is an unavailable mark. Never send an old bid as fresh.
    marks.push({ticker,priceCents:valid?bid:null,observedAtMs:valid?at:null});
  }
  return {version:CAPITAL_MARK_STREAM_VERSION,generatedAtMs:now,scopeKey,marks};
}

export function startServer(runtime,port,rootDir){const clients=new Set(),blockedClients=new WeakSet();
const maxClients=64;let pushing=false,lastPushAtMs=0;const push=async()=>{const engine=runtime.engine;if(pushing||!clients.size||!engine)return;const pressure=String(engine.resourcePressureState||'GREEN');const cadence=['PRESSURE','TRADE_PRIORITY','HARD_RESEARCH_SHED'].includes(pressure)?5000:pressure==='COMPACT'?3000:2000;const now=Date.now();if(now-lastPushAtMs<cadence)return;pushing=true;try{const state=await readOperatorStateWithinDeadline(engine);if(!clients.size)return;lastPushAtMs=Date.now();const serializeStartedAt=Date.now();const payload=JSON.stringify(state);const serializeMs=Math.max(0,Date.now()-serializeStartedAt);engine.recordOperatorPayload?.({bytes:Buffer.byteLength(payload,'utf8'),serializeMs,sse:true});const msg=`data: ${payload}\n\n`;for(const r of clients){if(blockedClients.has(r))continue;const accepted=r.write(msg);if(accepted===false){blockedClients.add(r);r.once('drain',()=>blockedClients.delete(r));}}}catch{}finally{pushing=false;}};const timer=setInterval(push,1000);
// Fast lightweight market marks share the SAME SSE connection as full state.
// Keep the expensive state+DB cadence unchanged under memory pressure.
let lastMarkPushAtMs=0;
const pushMarks=()=>{
  const engine=runtime.engine;
  if(!engine||!clients.size||Date.now()-lastMarkPushAtMs<500)return;
  const view=capitalMarkView(engine);
  if(!view?.marks?.length)return;
  lastMarkPushAtMs=Date.now();
  const message=`event: capital_marks\ndata: ${JSON.stringify(view)}\n\n`;
  for(const r of clients){
    if(blockedClients.has(r))continue;
    if(r.write(message)===false){blockedClients.add(r);r.once('drain',()=>blockedClients.delete(r));}
  }
};
const marksTimer=setInterval(pushMarks,500);
  const server=http.createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost');const engine=runtime.engine;
    res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Content-Security-Policy',"frame-ancestors 'none'");
    // Cross-origin writes are refused in both passwordless SIM and protected
    // LIVE. This does not replace upstream network access protection.
    if(!['GET','HEAD','OPTIONS'].includes(req.method)){
      const origin=req.headers.origin;
      let unsafe=req.headers['sec-fetch-site']==='cross-site';
      if(origin){try{unsafe=unsafe||new URL(origin).host!==req.headers.host;}catch{unsafe=true;}}
      if(unsafe)return json(res,403,{error:'cross_origin_operator_write_rejected'});
    }
    // The verified SIM control must remain reachable even if the full
    // dashboard health/financial projection cannot be collected.
    if(['/api/simulation-control','/api/cosmo-status'].includes(u.pathname)&&!engine)return json(res,503,{error:'engine_booting'});
    if(u.pathname==='/api/cosmo-status'&&req.method==='GET')return json(res,200,engine.cosmoStatusView());
    if(u.pathname==='/api/simulation-control'&&req.method==='GET')return json(res,200,engine.simulationControlView());
    if(u.pathname==='/api/simulation-control'&&req.method==='POST'){
      const b=await body(req);
      const actions={start:'resumeSimulation',reconcile:'reconcileSimulationControl',stop:'stopSimulationControl',reset:'resetSimulationControl',scan:'scanSimulationControl'};
      if(!Object.hasOwn(actions,b?.action))return json(res,400,{error:'invalid_simulation_control_action'});
      try{return json(res,200,await engine[actions[b.action]](b.expected));}
      catch(error){return json(res,409,{error:String(error?.message||error),control:engine.simulationControlView()});}
    }
    engine?.recomputeHealth?.();
    // Railway uses /health strictly as container liveness. Trading readiness is
    // intentionally separate so a slow Kalshi websocket or database retry can
    // never make Railway kill an otherwise healthy HTTP process.
    if(u.pathname==='/health')return json(res,200,{ok:true,processAlive:true,build:BUILD_INFO,boot:bootView(runtime),engineReady:Boolean(engine),tradingReady:Boolean(engine&&!engine.health.degraded),
      // Read-only, query-free diagnosis: a liveness success must not be
      // mistaken for a successful financial snapshot or a verified UI.
      operatorState:{inFlight:Boolean(engine?.stateCollectionPromise),stage:operatorStateStage(engine),
        inFlightAgeMs:engine?.stateCollectionPromise?Math.max(0,Date.now()-Number(engine.operatorStateCollectionStartedAtMs||Date.now())):null,
        lastCompletedAtMs:engine?.operatorStateLastCompletedAtMs||null,
        lastFailedAtMs:engine?.operatorStateLastFailedAtMs||null,
        lastFailureStage:engine?.operatorStateLastFailureStage||null,
        lastFailureCode:engine?.operatorStateLastFailureCode||null,
        failures:Number(engine?.operatorStateFailures||0),collections:Number(engine?.stateCollectionCount||0),
        optionalReadsInFlight:Number(engine?.operatorOptionalLane?.inflight?.size||0),
        optionalReadsRefused:Number(engine?.operatorOptionalLane?.refused||0)},
      controlPlaneAuthConfigured:false,controlPlaneAuthVersion:OPERATOR_ACCESS_VERSION,simulationPasswordRequired:false,livePasswordRequired:false,networkAccessRestrictionRequiredForLive:true});
    // Railway deployment admission: engine must have completed durable boot.
    // Exchange degraded state is NOT a deployment-startup failure: trading
    // admission and safety gating remain independently fail-closed.
    if(u.pathname==='/deployment-ready'){const ready=Boolean(engine&&runtime.boot?.status==='running');return json(res,ready?200:503,{ok:ready,ready,engineReady:Boolean(engine),boot:bootView(runtime)});}
    if(u.pathname==='/ready'){if(!engine)return json(res,503,{ok:false,ready:false,boot:bootView(runtime),controlPlaneAuthConfigured:false});engine.recomputeHealth();const h=engine.health,ready=!h.degraded;return json(res,ready?200:503,{ok:ready,ready,controlPlaneAuthConfigured:false,restOk:h.restOk,websocketOk:h.websocketOk,websocketFresh:h.websocketFresh,reconciliationOk:h.reconciliationOk,protectionOk:h.protectionOk,protectionFresh:h.protectionFresh,scannerFresh:h.scannerFresh,shadowSchemaReady:h.shadowSchemaReady,shadowWorkerFresh:h.shadowWorkerFresh,shadowWorkerOk:h.shadowWorkerOk,operational:h.operational||null,reconciliationFresh:h.reconciliationFresh,shadowLastError:h.shadowLastError,lastWsMessageMs:h.lastWsMessageMs,lastProtectionMs:h.lastProtectionMs,lastFullScanMs:engine.lastFullScanMs,lastError:h.lastError||null});}
    // No application-level username/password, Basic challenge, or pairing link.
    // Cross-origin write rejection above is unchanged. Restrict deployment
    // ingress before allowing access to real-money operator controls.
    if(u.pathname==='/api/events'){
      if(clients.size>=maxClients)return json(res,503,{error:'operator_stream_capacity_reached'});
      res.writeHead(200,{'content-type':'text/event-stream','cache-control':'no-cache','connection':'keep-alive'});
      res.write('retry: 2000\n\n');clients.add(res);
      req.on('close',()=>{clients.delete(res);blockedClients.delete(res);});return;}
    if(u.pathname.startsWith('/api/')&&!engine)return json(res,503,{error:'engine_booting',boot:bootView(runtime)});
    if(u.pathname==='/api/shadow-saints/proof'&&req.method==='GET'){
      const evidence=await engine.shadowProofDiagnostic(u.searchParams.get('parentId'));
      return json(res,evidence?200:404,evidence||{error:'shadow_parent_not_found_in_current_scope'});
    }
    if(u.pathname==='/api/shadow-saints'&&req.method==='GET'){
      // The client can select a historical read-only epoch view, but it cannot
      // choose the owner, system, mode or reset epoch used for authorization.
      const history=u.searchParams.get('history')||'current';
      if(!['current','previous'].includes(history))return json(res,400,{error:'invalid_shadow_history_period'});
      const page=await engine.shadowDiagnostics({history,limit:Number(u.searchParams.get('limit')||100),
        status:u.searchParams.get('status')||null,
        beforeOpenedAtMs:u.searchParams.has('beforeOpenedAtMs')?Number(u.searchParams.get('beforeOpenedAtMs')):undefined,
        beforeId:u.searchParams.get('beforeId')||''});
      return json(res,200,{...page,rows:page.rows.map(e=>engine.compactShadowDiagnostic(e))});
    }
    if(u.pathname==='/api/capital-trades'&&req.method==='GET'){
      // Pure history read: scope is server-owned, never accepted from the URL.
      // Trading authority, order endpoints and LIVE protections are untouched.
      const status=u.searchParams.get('status');
      if(!['open','closed'].includes(status))return json(res,400,{error:'invalid_capital_history_status'});
      const limitText=u.searchParams.get('limit');
      if(limitText!==null&&(!/^\d{1,3}$/.test(limitText)||Number(limitText)<1||Number(limitText)>100))
        return json(res,400,{error:'invalid_capital_history_limit'});
      const hasBefore=u.searchParams.has('beforeAtMs')||u.searchParams.has('beforeId');
      if(hasBefore&&(!/^(0|[1-9]\d{0,15})$/.test(u.searchParams.get('beforeAtMs')||'')
          ||!(u.searchParams.get('beforeId')||'').trim()||String(u.searchParams.get('beforeId')).length>256))
        return json(res,400,{error:'invalid_capital_history_cursor'});
      const cutoffText=u.searchParams.get('snapshotCutoffMs');
      if(cutoffText!==null&&!/^(0|[1-9]\d{0,15})$/.test(cutoffText))
        return json(res,400,{error:'invalid_capital_history_cutoff'});
      if(typeof engine.db?.capitalTradeHistoryPage!=='function')return json(res,503,{error:'capital_history_reader_unavailable'});
      const scope={systemName:engine.settings.systemName,ownerId:engine.settings.ownerId,
        mode:engine.settings.mode,resetTimestampMs:Number(engine.settings.resetTimestampMs||0),
        dashboardStartMs:Number((engine.settings.mode==='LIVE'?engine.settings.liveDashboardStartMs:engine.settings.simulationDashboardStartMs)||0)};
      const page=await engine.db.capitalTradeHistoryPage(scope.systemName,{...scope,status,
        limit:limitText===null?100:Number(limitText),
        beforeAtMs:hasBefore?Number(u.searchParams.get('beforeAtMs')):null,
        beforeId:hasBefore?u.searchParams.get('beforeId'):null,
        snapshotCutoffMs:cutoffText===null?null:Number(cutoffText)});
      return json(res,200,{...page,rows:page.rows.map(row=>engine.compactDashboardEntry(row))});
    }
    if(u.pathname==='/api/state'&&req.method==='GET'){
      try{return json(res,200,await readOperatorStateWithinDeadline(engine));}
      catch(error){
        const timedOut=error?.code==='OPERATOR_STATE_TIMEOUT';
        // Never echo SQL, credentials, broker payloads or exception messages.
        // HTTP 503 is an explicit unavailable observation, NOT an engine
        // boot failure or permission to use old capital figures.
        const stage=operatorStateStage(engine);
        console.error(JSON.stringify({event:'operator_state_read_failed',
          code:timedOut?'operator_state_timeout':'operator_state_unavailable',stage}));
        return json(res,503,{error:timedOut?'operator_state_timeout':'operator_state_unavailable',
          stage,engineReady:true,retryAfterMs:2000});
      }
    }
    if(u.pathname==='/api/operational-health'&&req.method==='GET'){
      engine.recomputeHealth();return json(res,engine.health.degraded?503:200,{health:engine.health,operational:engine.operational?.snapshot(engine.settings,engine.operationalQueues())||null,
        database:engine.db?.resourceSnapshot?.()||null,brokerRequests:engine.kalshi?.resourceSnapshot?.()||null});
    }
    if(u.pathname==='/api/settings'&&req.method==='PATCH')return json(res,200,await engine.patchSettings(await body(req)));
    if(u.pathname==='/api/mode'&&req.method==='POST'){
      const b=await body(req);
      try{
        const settings=await engine.setMode(b.mode,b.confirmation);
        return json(res,200,{ok:true,mode:settings?.mode,liveArmed:settings?.liveArmed===true,settings});
      }catch(error){
        const reason=String(error?.message||error||'mode_change_denied').slice(0,240);
        const code=String(error?.code||'').slice(0,80);
        // A financial ownership discrepancy must NOT be classified as a
        // transient transport outage inviting automatic re-arm retries.
        const reconciliation=code==='broker_reconciliation_not_clean';
        const reconciliationSubreason=reconciliation
          ?String(error?.reconciliationReason||engine.health?.lastReconciliationReason||'reconciliation_not_clean').slice(0,100)
          :null;
        const input=/invalid_mode_request|Type ENABLE LIVE TRADING|ALLOW_LIVE_TRADING is false|clone_deployment_binding_required|Engine is stopped/.test(reason);
        const conflict=/already_armed|superseded|live_arm_superseded/.test(reason);
        const recoverableReconciliation=reconciliation&&['scope_changed_during_snapshot',
          'account_generation_changed'].includes(reconciliationSubreason);
        const transport=/timeout|ECONN|ETIMEDOUT|429|temporarily|unavailable/i.test(reason);
        const status=conflict||reconciliation&&!recoverableReconciliation?409
          :recoverableReconciliation||transport?503:input?400:500;
        const retryable=status===503;
        const category=status===409?'state_conflict':status===503?'temporary_dependency'
          :status===400?'invalid_input':'internal';
        const safeReason=reconciliation?(reconciliationSubreason?('broker_reconciliation_not_clean:'+reconciliationSubreason):'broker_reconciliation_not_clean'):reason;
        return json(res,status,{
          ok:false,error:safeReason,reason:safeReason,code:code||null,
          reconciliationSubreason,category,retryable,
          mode:engine.settings?.mode||null,liveArmed:engine.settings?.liveArmed===true,
          protectedInvariant:'live_authorization_and_broker_proof',
        });
      }
    }
    if(u.pathname==='/api/engine'&&req.method==='POST'){const b=await body(req);if(typeof b?.active!=='boolean')return json(res,400,{error:'invalid_engine_active_request'});return json(res,200,await engine.setEngine(b.active));}
    if(u.pathname==='/api/run-scan'&&req.method==='POST'){engine.requestScan({urgent:true});return json(res,202,{ok:true,requested:true});}
    if(u.pathname==='/api/reset-defaults'&&req.method==='POST')return json(res,200,await engine.resetOperatorSettingsToFactory());
    if(u.pathname==='/api/reset-dashboard'&&req.method==='POST')return json(res,200,await engine.resetDashboard());
    if(u.pathname==='/api/reset-simulation'&&req.method==='POST'){
      const archived=await engine.resetSimulation(),receipt=engine.simulationResetReceipt;
      if(!receipt||receipt.mode!=='SIMULATION'||Number(receipt.toEpoch)!==Number(engine.settings.resetTimestampMs))throw new Error('simulation_reset_receipt_unverified');
      return json(res,200,{archived,receipt});
    }
    if(u.pathname==='/api/emergency-exit'&&req.method==='POST')return json(res,200,await engine.emergencyExit(await body(req)));
    if(u.pathname==='/api/manual-cashout'&&req.method==='POST')return json(res,200,await engine.manualCashout(await body(req)));
    if(u.pathname==='/api/credentials'&&req.method==='POST')return json(res,403,{error:'q17_credentials_mutation_disabled'});
    if(u.pathname==='/api/test-connection'&&req.method==='POST')return json(res,200,await engine.testConnection({authenticate:true}));
    if(u.pathname==='/api/diagnostics'&&req.method==='GET')return json(res,200,await collectDiagnosticData(engine));
    if(u.pathname===GOLDEN_KEY_PATH&&req.method==='GET'){
      try{
        const request=parseGoldenKeyRequest(engine.settings,u.searchParams);
        const page=await collectGoldenKeyPage(engine,request);
        if(!goldenKeyScopeUnchanged(engine.settings,request))return json(res,409,{error:'golden_key_scope_changed_start_new_export'});
        const {zip,manifest}=buildGoldenKeyPageArchive(request,page,zipStore,BUILD_INFO);
        const fileName=`sagittarius-golden-key-${request.scope.mode.toLowerCase()}-${request.cutoffMs}-page-${request.page}.zip`;
        res.writeHead(200,{'content-type':'application/zip','content-disposition':`attachment; filename="${fileName}"`,'content-length':String(zip.length),'cache-control':'no-store',
          'x-golden-key-version':GOLDEN_KEY_VERSION,'x-golden-key-next-cursor':manifest.nextCursor||'',
          'x-golden-key-scanned':String(manifest.scannedThrough),'x-golden-key-expected':String(manifest.expectedRecordsAtFirstPage),
          'x-golden-key-page':String(manifest.page),'x-golden-key-traversal-complete':String(manifest.traversalComplete)});
        return res.end(zip);
      }catch(error){
        const status=[400,409,503].includes(error?.status)?error.status:503;
        return json(res,status,{version:GOLDEN_KEY_VERSION,error:status===503&&!error?.status?'golden_key_report_unavailable':String(error?.code||'golden_key_report_unavailable').slice(0,100),retryAfterMs:status===503?2500:null});
      }
    }
    if(u.pathname==='/api/diagnostics/full-trading/download'&&req.method==='GET'){
      try{
        const nativeFunnel=await collectNativeTradingDiagnostics(engine);
        const goldenKey=await collectGoldenKeyCurrentSummary(engine);
        const built=fullTradingDiagnosticFiles(engine, Date.now(),nativeFunnel);
        let files=built.files;
        let zip=zipStore(files);
        if(zip.length>FULL_TRADING_DIAGNOSTIC_MAX_BYTES){
          files=files.filter(f=>['diagnostic-manifest.json','live-mode-authorization.json','trading-choke-analysis.json','athena-golden-saints-lifecycle.json','diagnostic-coverage.json','linked-trading-funnel.json','native-trading-funnel.json','sporting-authority-receipts.json'].includes(f.name));
          zip=zipStore(files);
          if(zip.length>FULL_TRADING_DIAGNOSTIC_MAX_BYTES){
            files=files.filter(f=>['diagnostic-manifest.json','live-mode-authorization.json','diagnostic-coverage.json','sporting-authority-receipts.json'].includes(f.name));
            zip=zipStore(files);
          }
        }
        if(zip.length>FULL_TRADING_DIAGNOSTIC_MAX_BYTES)return json(res,503,{error:'full_trading_diagnostic_size_limit'});
        // Never evict an existing operational section just to fit new research.
        // The manifest reports exactly which research payload was included.
        const packGoldenKey=(value,includeFile=true)=>{
          const next=files.map(f=>{
            if(f.name!=='diagnostic-manifest.json')return f;
            const manifest=JSON.parse(String(f.data));
            manifest.goldenKeyHistoricalResearch={version:GOLDEN_KEY_VERSION,downloadPath:GOLDEN_KEY_PATH,summaryStatus:value.status,summaryReason:value.reason||null,summaryIncluded:includeFile,summaryFile:includeFile?'golden-key-current-summary.json':null};
            return {...f,data:JSON.stringify(manifest)};
          });
          if(includeFile)next.push({name:'golden-key-current-summary.json',data:JSON.stringify(value)});
          return zipStore(next);
        };
        // Native summary and runtime manifest may have been collected across a
        // reset or mode change: never attach a mismatched report as current.
        const summaryScope=goldenKey.scope;
        const compatible=goldenKey.status!=='AVAILABLE'||(summaryScope?.systemName===engine.settings.systemName&&summaryScope?.ownerId===engine.settings.ownerId&&summaryScope?.mode===engine.settings.mode&&summaryScope?.resetEpoch===Number(engine.settings.resetTimestampMs||0)&&summaryScope?.dashboardStartMs===Number((engine.settings.mode==='LIVE'?engine.settings.liveDashboardStartMs:engine.settings.simulationDashboardStartMs)||0));
        const safeGoldenKey=compatible?goldenKey:{version:GOLDEN_KEY_VERSION,status:'UNAVAILABLE',reason:'golden_key_scope_changed_start_new_export'};
        let enriched=packGoldenKey(safeGoldenKey);
        if(enriched.length>FULL_TRADING_DIAGNOSTIC_MAX_BYTES){
          const omitted={version:GOLDEN_KEY_VERSION,status:'OMITTED',reason:'full_diagnostic_byte_budget',downloadPath:GOLDEN_KEY_PATH};
          enriched=packGoldenKey(omitted);
          if(enriched.length>FULL_TRADING_DIAGNOSTIC_MAX_BYTES)enriched=packGoldenKey(omitted,false);
        }
        if(enriched.length>FULL_TRADING_DIAGNOSTIC_MAX_BYTES)return json(res,503,{error:'full_trading_diagnostic_size_limit'});
        zip=enriched;
        const stamp=new Date().toISOString().replace(/[:.]/g,'-');
        res.writeHead(200,{'content-type':'application/zip','content-disposition':`attachment; filename="sagittarius-full-trading-diagnostic-${stamp}.zip"`,'cache-control':'no-store'});
        res.end(zip);
      }catch(error){
        json(res,500,{error:'full_trading_diagnostic_failed',message:String(error?.message||error).slice(0,180)});
      }
      return;
    }
    if((u.pathname==='/api/diagnostics/download'||u.pathname==='/api/trading-logs/download')&&req.method==='GET'&&typeof engine.db?.ledgerExportPage!=='function'){
      const cutoff=Date.now();
      const built=buildLedgerExportPackage({records:[],meta:{exportId:`exp-${cutoff}`,systemName:engine.settings?.systemName||'SAGITTARIUS',ownerId:engine.settings?.ownerId||null,resetTimestampMs:Number(engine.settings?.resetTimestampMs)||0,snapshotCutoffMs:cutoff,exportedAtMs:cutoff,periodFromMs:Number(engine.settings?.resetTimestampMs)||0,periodToMs:cutoff,mode:engine.settings?.mode||null,expectedCount:0,settingsAtExport:engine.settings||null,runtime:{health:engine.health||null},gaps:['ledger_page_unavailable_runtime_snapshot_only']}});
      res.writeHead(200,{'content-type':'application/zip','content-disposition':'attachment; filename="sagittarius-ledger-incomplete.zip"','content-length':String(built.zip.length),'cache-control':'no-store','x-collection-complete':'false'});
      return res.end(built.zip);
    }
    if((u.pathname==='/api/diagnostics/download'||u.pathname==='/api/trading-logs/download')&&req.method==='GET'){
      const collected=await collectLedgerExport(engine,{pressureAtRequest:engine.resourceResearchDeferred===true,fromMs:Number(u.searchParams.get('fromMs')||0),toMs:Number(u.searchParams.get('toMs')||0)});
      // R5: an INCOMPLETE DB traversal is not an authoritative capital ledger.
      // Under pressure the oldest-first, resumable 100-page budget may end
      // before recent LIVE positions. R4 exposed 22/43 closed positions while
      // 3,188 source rows were still uncollected. Never offer that preliminary
      // ZIP as final financial history. The next GET resumes the same frozen
      // cutoff/cursor until ALL source rows have been visited.
      if(collected.incomplete){
        res.setHeader('Retry-After','1');
        return json(res,202,{status:'collecting',collectionComplete:false,
          financialTotalsComplete:false,exportId:collected.exportId,
          ...collected.progress,retryAfterMs:1000,
          message:'Ledger export is incomplete. Financial totals are NOT authoritative; repeat this download to resume the same frozen collection.'});
      }
      const manifest=collected.built.manifest;
      const coverage=manifest.coverage||{};
      if(manifest.collectionComplete!==true||Number(coverage.missing||0)>0){
        // A cursor exhausted without matching the frozen count is evidence of
        // concurrent change, query scope conflict, or data loss. No archive.
        return json(res,409,{status:'ledger_collection_mismatch',
          financialTotalsComplete:false,exportId:collected.exportId,
          collectedRows:Number(coverage.exported||0),expectedRows:Number(coverage.expected||0),
          message:'Frozen ledger count does not match the collected rows. Do not treat partial totals as account history.'});
      }
      const name=`sagittarius-ledger-${new Date(manifest.snapshotCutoffMs).toISOString().replace(/[:.]/g,'-')}.zip`;
      res.writeHead(200,{'content-type':'application/zip','content-disposition':`attachment; filename="${name}"`,
        'content-length':String(collected.built.zip.length),'cache-control':'no-store',
        'x-financial-collection-complete':'true',
        'x-collection-complete':String(collected.built.collectionComplete),
        'x-raw-evidence-omitted':String(Boolean(coverage.rawEvidenceOmitted||coverage.packageRawTradeRowsOmitted||coverage.packageSnapshotRecordsOmitted))});
      return res.end(collected.built.zip);
    }
    if(u.pathname==='/api/athena/download'&&req.method==='GET'){const d=engine.athenaBrainDocument();return attachment(res,`SAGITTARIUS-ATHENA-A3-ECONOMIC-SURVIVAL-MEMORY.json`,JSON.stringify(d,null,2),'application/json; charset=utf-8');}
    if(u.pathname==='/api/athena/install'&&req.method==='POST')return json(res,200,await engine.installAthenaBrain(await body(req)));
    if(u.pathname==='/api/athena/rebuild'&&req.method==='POST')return json(res,200,await engine.rebuildAthenaBrain());
    if(req.method!=='GET')return json(res,404,{error:'not_found'});
    const rel=u.pathname==='/'?'index.html':normalize(u.pathname).replace(/^[/\\]+/,'');if(rel.includes('..'))return json(res,403,{error:'forbidden'});const file=join(rootDir,'public',rel);try{const data=await readFile(file);res.writeHead(200,{'content-type':mime[extname(file)]||'application/octet-stream','cache-control':'no-store'});res.end(data);}catch{const data=await readFile(join(rootDir,'public','index.html'));res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'});res.end(data);}
  }catch(e){json(res,500,{error:String(e?.message||e)});}});
  server.endOperatorStreams=()=>{
    // SSE responses otherwise keep server.close() pending indefinitely during
    // SIGTERM, starving the engine's orderly persistence/lock release.
    for(const client of clients){try{client.end();}catch{}}
    clients.clear();
  };
  server.headersTimeout=15_000;server.requestTimeout=30_000;server.keepAliveTimeout=5000;server.maxConnections=128;
  server.listen(port,'0.0.0.0');server.on('close',()=>{clearInterval(timer);clearInterval(marksTimer);});return server;
}
