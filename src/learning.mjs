import {capitalEconomicsKey,capitalStoredEntryFee,capitalExitFee,capitalPolicyForEntry,capitalOrderFee,validCapitalFeePolicy,legacyR17SimFeePerContract} from './capitalEconomicContinuity.mjs';
import {hasKnownZeroLiveEntryFee} from './executionEconomics.mjs';
import {LatestStateWriter,deadline,profitLearningEntry} from './runtimeMemory.mjs';
import {compactProfitLearningState,resumeDetailedProfitLearningState,PROFIT_LEARNING_STORAGE_REVISION} from './profitLearningStorage.mjs';
import { observationOrder, authorityHash } from './authority.mjs';
import { randomUUID } from 'node:crypto';
import { RECOVERY_MARKET_DROP_CENTS, ULTIMATE_STOP_GUARD, STOP_LOSS_WATCHDOG, STOP_GUARD_RECOVERY_LEARNING, PROFIT_LEARNING_INTELLIGENCE, PROTECTED_RUNNER_INTELLIGENCE, goldenDragonStructureQualifiedAtQuote } from './doctrine.mjs';
import { isConfirmedGameClockState } from './gameClock.mjs';

const minMinutes = (ms) => Math.max(10, Math.round(ms / 60000 * 0.25));

export const SEED_SPORT_PROFILES = [
  ['KXATPMATCH','ATP Tennis',120],['KXATPCHALLENGERMATCH','ATP Challenger Tennis',120],['KXWTAMATCH','WTA Tennis',100],['KXWTACHALLENGERMATCH','WTA Challenger Tennis',100],
  ['KXITFMATCH','ITF Tennis',120],['KXITFWMATCH',"ITF Women's Tennis",100],['KXNBAGAME','NBA Basketball',150],['KXWNBAGAME','WNBA Basketball',130],
  ['KXNHLGAME','NHL Hockey',150],['KXNFLGAME','NFL Football',200],['KXNCAAFGAME','NCAAF Football',200],['KXNCAABGAME','NCAAB Basketball',130],
  ['KXMLBGAME','MLB Baseball',200],['KXSOCCERGAME','Soccer',120],['KXUFCMATCH','UFC MMA',30],['KXNPBGAME','NPB Baseball',200],
].map(([prefix, sportName, min]) => ({ prefix, sportName, typicalDurationMs:min * 60000, minMinutes:minMinutes(min * 60000) }));

export const prefixForTicker = (ticker='') => String(ticker).split('-')[0].toUpperCase();
const EXTRA = [
  [/^KXKBO/,'KBO Baseball',200],[/^KXCPBL/,'CPBL Baseball',200],[/^KXT20|^KXTESTMATCH|CRICKET/,'Cricket',240],
  [/^KXCS2|^KXCSGO/,'CS2',90],[/^KXLOL/,'League of Legends',90],[/^KXVALORANT/,'Valorant',90],
  [/SOCCER|EPL|MLS|NWSL|LALIGA|LIGA2|LIGAMX|BRASILEIRO|ARGPREM|ALLSVENSKAN|UCL|COPPA|DIMAYOR|ECULP|ASEAN/i,'Soccer',120],
  [/^KXWNBA|^KXNBA|NCAAB/,'Basketball',140],[/^KXNFL|NCAAF/,'Football',200],[/^KXMLB|^KXNPB|^KXKBO/,'Baseball',200],
];

export function classifyDeterministic(ticker, title='') {
  const prefix = prefixForTicker(ticker);
  const seed = SEED_SPORT_PROFILES.find((x) => x.prefix === prefix);
  if (seed) return { prefix, sportName:seed.sportName, typicalDurationMs:seed.typicalDurationMs, minMinutes:seed.minMinutes, confidence:'high', source:'manual' };
  const text = `${prefix} ${title}`;
  for (const [re, name, mins] of EXTRA) if (re.test(text)) return { prefix, sportName:name, typicalDurationMs:mins * 60000, minMinutes:minMinutes(mins * 60000), confidence:'low', source:'deterministic' };
  return { prefix, sportName:'Unknown', typicalDurationMs:120 * 60000, minMinutes:30, confidence:'low', source:'deterministic' };
}

const entryBand = (v) => v >= 85 && v <= 89 ? '85-89' : v >= 80 && v <= 84 ? '80-84' : v >= 70 && v <= 79 ? '70-79' : 'other';
const dropBucket = (v) => v <= 10 ? '5-10' : v <= 15 ? '10-15' : '15+';
const gameBucket = (v) => v < 30 ? '0-30' : v < 60 ? '30-60' : '60+';
const troughBucket = (v) => v <= 5 ? '0-5' : v <= 10 ? '5-10' : '10+';
const patternKey = (sport, entry, drop, game, trough) => [sport || 'Unknown', entryBand(entry), dropBucket(drop), gameBucket(game), troughBucket(trough)].join('|');
const avg = (a) => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;
const n = (v, d=0) => Number.isFinite(Number(v)) ? Number(v) : d;

export const LEARNING_RUNTIME_LIMITS = Object.freeze({
  crashStates:768,
  crashSummaryStates:100,
  marketDropKeys:4096,
  durationRecorded:4096,
  completedProfitIds:1000,
});

function rememberBounded(set,key,limit){
  const value=String(key||'');if(!value)return;
  if(set.has(value))set.delete(value);
  set.add(value);
  while(set.size>limit){const oldest=set.values().next().value;if(oldest==null)break;set.delete(oldest);}
}

// R41 SGRL1 uses a dedicated cohort vocabulary instead of the legacy recovery
// pattern buckets. The current 27-60c research band is represented explicitly,
// and game-time buckets match the user's analysis windows before broad fallback.
export const stopGuardEntryBand = (v) => {
  const x=n(v);
  if(x<27)return '<27';
  if(x<=34)return '27-34';
  if(x<=44)return '35-44';
  if(x<=54)return '45-54';
  if(x<=60)return '55-60';
  if(x<=69)return '61-69';
  if(x<=79)return '70-79';
  if(x<=84)return '80-84';
  if(x<=89)return '85-89';
  return '90+';
};
export const stopGuardDropBucket = (v) => {
  const x=Math.max(0,n(v));
  if(x<10)return '0-9';
  if(x<20)return '10-19';
  if(x<30)return '20-29';
  if(x<40)return '30-39';
  return '40+';
};
export const stopGuardGameBucket = (v) => {
  const x=Math.max(0,n(v));
  if(x<20)return '<20';
  if(x<30)return '20-29';
  if(x<40)return '30-39';
  if(x<50)return '40-49';
  if(x<60)return '50-59';
  if(x<90)return '60-89';
  return '90+';
};
export const stopGuardCrashBucket = (state={}) => {
  const phase=String(state?.phase||'').toUpperCase();
  const lower=n(state?.lowerLowCount);
  const rebound=n(state?.reboundCents);
  const upward=n(state?.upwardTicks);
  if(phase==='CRASHING'&&lower>=2&&rebound<STOP_LOSS_WATCHDOG.minimumReboundCents&&upward===0)return 'CRASHING_LOWER_LOW';
  if(phase==='CRASHING')return 'CRASHING';
  if(phase==='REBOUND_CONFIRMED')return 'REBOUND_CONFIRMED';
  if(phase==='NORMAL')return 'NORMAL';
  return 'UNKNOWN';
};

export function stopGuardRecoveryProfileKeys({conceptName='Unknown',sourceFeeder=null,sport='Unknown',entryPriceCents=0,totalDropCents=0,gameMinutes=0,crashBucket='UNKNOWN'}={}){
  const concept=String(conceptName||'Unknown');
  const source=String(sourceFeeder||'none');
  const sp=String(sport||'Unknown');
  const entry=stopGuardEntryBand(entryPriceCents);
  const drop=stopGuardDropBucket(totalDropCents);
  const game=stopGuardGameBucket(gameMinutes);
  const crash=String(crashBucket||'UNKNOWN');
  const key=(specificity,...parts)=>`${STOP_GUARD_RECOVERY_LEARNING.decisionPolicyRevision}|${specificity}|${parts.join('|')}`;
  return [
    {specificity:'exact',profileKey:key('exact',concept,source,sp,entry,drop,game,crash),conceptName:concept,sourceFeeder:source==='none'?null:source,sport:sp,entryBand:entry,dropBucket:drop,gameBucket:game,crashBucket:crash},
    {specificity:'concept_source_entry_drop_game_crash',profileKey:key('concept_source_entry_drop_game_crash',concept,source,entry,drop,game,crash),conceptName:concept,sourceFeeder:source==='none'?null:source,sport:null,entryBand:entry,dropBucket:drop,gameBucket:game,crashBucket:crash},
    {specificity:'concept_sport_entry_drop_game',profileKey:key('concept_sport_entry_drop_game',concept,sp,entry,drop,game),conceptName:concept,sourceFeeder:null,sport:sp,entryBand:entry,dropBucket:drop,gameBucket:game,crashBucket:null},
    {specificity:'concept_entry_drop_game',profileKey:key('concept_entry_drop_game',concept,entry,drop,game),conceptName:concept,sourceFeeder:null,sport:null,entryBand:entry,dropBucket:drop,gameBucket:game,crashBucket:null},
    {specificity:'concept_entry_drop',profileKey:key('concept_entry_drop',concept,entry,drop),conceptName:concept,sourceFeeder:null,sport:null,entryBand:entry,dropBucket:drop,gameBucket:null,crashBucket:null},
    {specificity:'concept_drop',profileKey:key('concept_drop',concept,drop),conceptName:concept,sourceFeeder:null,sport:null,entryBand:null,dropBucket:drop,gameBucket:null,crashBucket:null},
    {specificity:'entry_drop',profileKey:key('entry_drop',entry,drop),conceptName:null,sourceFeeder:null,sport:null,entryBand:entry,dropBucket:drop,gameBucket:null,crashBucket:null},
    {specificity:'global_drop',profileKey:key('global_drop',drop),conceptName:null,sourceFeeder:null,sport:null,entryBand:null,dropBucket:drop,gameBucket:null,crashBucket:null},
  ];
}

// Recovery research has its own causal authority; no financial or order
// authorization is issued here. Never substitute processing time for evidence.
export const SGRL_CAUSAL_REVISION='SGRL1-CAUSAL-A2';
const evidenceNumber=v=>(typeof v==='number'||typeof v==='string'&&v.trim()!==''&&/^-?\d+(?:\.\d+)?$/.test(v))&&Number.isFinite(Number(v))?Number(v):null;
const evidenceTime=v=>{const x=evidenceNumber(v);return Number.isSafeInteger(x)&&x>0?x:null;};
export const SGRL_ECONOMIC_REVISION='SGRL1-EXACT-ECONOMICS-A3';
const exactQuantity=v=>{const x=evidenceNumber(v);return x>0&&Number.isSafeInteger(Math.round(x*100))&&Math.abs(x*100-Math.round(x*100))<1e-6?x:null;};
export function stopGuardQuantityPair(original,residual){
  const o=exactQuantity(original),r=exactQuantity(residual);
  return o!=null&&r!=null&&r<=o+1e-9?{originalCount:o,trackedCount:r}:null;
}
function recoveryBasisFromEntry(entry){
  const q=stopGuardQuantityPair(entry.count,entry.remainingCount),price=evidenceNumber(entry.entryPriceCents),realized=evidenceNumber(entry.pnlCents),fee=evidenceNumber(entry.entryFeeCents);
  if(!q||!(price>0&&price<100)||realized==null||fee==null||fee<0)throw Error('sgrl_entry_economics_unverified');
  // Validate the actual entry, including funded Athena identity. A research
  // counterfactual is NOT an entry or exit and must not relax that validator.
  const policy=capitalPolicyForEntry(entry);
  const legacy=legacyR17SimFeePerContract(entry);
  const fixed=legacy??evidenceNumber(entry.entryConfig?.simFeeCents);
  const feeModel=policy?'FROZEN_CAPITAL':fixed!=null&&fixed>=0?'FIXED_LEGACY':'UNVERIFIED';
  if(policy)capitalStoredEntryFee(entry);
  const trainingVerified=feeModel==='FROZEN_CAPITAL'||(feeModel==='FIXED_LEGACY'&&entry.mode==='SIMULATION'&&Math.abs(fee-fixed*q.originalCount)<1e-7);
  const core={version:SGRL_ECONOMIC_REVISION,...q,entryPriceCents:price,totalEntryFeeCents:fee,allocatedEntryFeeCents:fee*q.trackedCount/q.originalCount,
    baseRealizedPnlCents:realized,feeModel,capitalEconomicPolicy:policy?structuredClone(policy):null,fixedExitFeePerContractCents:feeModel==='FIXED_LEGACY'?fixed:null,trainingVerified};
  return {...core,basisHash:authorityHash(core)};
}
function recoveryBasisForRow(row,state){
  const b=state.economicBasis;
  if(b?.version===SGRL_ECONOMIC_REVISION){
    const {basisHash,...core}=b,q=stopGuardQuantityPair(b.originalCount,b.trackedCount);
    if(basisHash!==authorityHash(core)||!q||!stopGuardQuantityPair(row.original_count,row.tracked_count)
      ||q.originalCount!==Number(row.original_count)||q.trackedCount!==Number(row.tracked_count)
      ||!(evidenceNumber(b.entryPriceCents)>0&&b.entryPriceCents<100)||evidenceNumber(b.totalEntryFeeCents)==null||b.totalEntryFeeCents<0
      ||evidenceNumber(b.allocatedEntryFeeCents)==null||Math.abs(b.allocatedEntryFeeCents-b.totalEntryFeeCents*q.trackedCount/q.originalCount)>1e-7
      ||evidenceNumber(row.entry_fee_cents)==null||Math.abs(b.allocatedEntryFeeCents-Number(row.entry_fee_cents))>1e-7
      ||evidenceNumber(b.baseRealizedPnlCents)==null||b.baseRealizedPnlCents!==evidenceNumber(row.base_realized_pnl_cents)
      ||(b.feeModel==='FROZEN_CAPITAL'?!validCapitalFeePolicy(b.capitalEconomicPolicy):b.feeModel==='FIXED_LEGACY'?evidenceNumber(b.fixedExitFeePerContractCents)==null||b.fixedExitFeePerContractCents<0:b.feeModel!=='UNVERIFIED'))throw Error('sgrl_frozen_economics_invalid');
    return b;
  }
  // Old rows remain research-only. Their rounded price and historic model
  // cannot be silently promoted to exact or certified training evidence.
  const q=stopGuardQuantityPair(row.original_count,row.tracked_count),price=evidenceNumber(row.entry_price_cents),fee=evidenceNumber(row.entry_fee_cents),realized=evidenceNumber(row.base_realized_pnl_cents);
  if(!q||!(price>0&&price<100)||fee==null||fee<0||realized==null)throw Error('sgrl_legacy_economics_unverified');
  const policy=state.capitalEconomicPolicy,fixed=evidenceNumber(state.feePerContractCents);
  if(policy&&!validCapitalFeePolicy(policy))throw Error('sgrl_legacy_fee_policy_invalid');
  return {...q,entryPriceCents:price,allocatedEntryFeeCents:fee,baseRealizedPnlCents:realized,feeModel:policy?'FROZEN_CAPITAL':fixed!=null&&fixed>=0?'FIXED_LEGACY':'UNVERIFIED',capitalEconomicPolicy:policy||null,fixedExitFeePerContractCents:fixed,trainingVerified:false};
}
function recoveryNet(b,price,exec=null){
  let fee=0;
  if(exec){
    const levels=exec.consumedLevels;
    if(!Array.isArray(levels)||!levels.length||levels.some(l=>exactQuantity(l.count)==null||!(evidenceNumber(l.priceCents)>0&&l.priceCents<100)))throw Error('sgrl_executable_levels_unverified');
    const qty=levels.reduce((n,l)=>n+Number(l.count),0),notional=levels.reduce((n,l)=>n+Number(l.count)*Number(l.priceCents),0);
    if(Math.abs(qty-b.trackedCount)>1e-7||Math.abs(notional-price*b.trackedCount)>1e-5)throw Error('sgrl_executable_level_totals_mismatch');
    if(b.feeModel==='FROZEN_CAPITAL')fee=capitalOrderFee(b.capitalEconomicPolicy,{side:'SELL',count:b.trackedCount,priceCents:price,levels});
    else if(b.feeModel==='FIXED_LEGACY')fee=b.fixedExitFeePerContractCents*b.trackedCount;
    else throw Error('sgrl_exit_fee_basis_unverified');
  }
  const net=b.baseRealizedPnlCents+(price-b.entryPriceCents)*b.trackedCount-b.allocatedEntryFeeCents-fee;
  if(!Number.isFinite(net)||!Number.isFinite(fee)||fee<0)throw Error('sgrl_recovery_net_invalid');
  return net;
}
const sameMarket=(q,ticker,eventTicker=null)=>Boolean(q&&typeof ticker==='string'&&ticker.length&&q.ticker===ticker&&(!eventTicker||String(q.eventTicker||q.ticker)===eventTicker));
const finalStatuses=new Set(['settled','finalized']);
const binaryResults=new Set(['yes','no']);
const lower=v=>String(v||'').toLowerCase();
function executableBookWitness(q,book,ticker,eventTicker,now){
  const proof=book?.sgrlBookObservation;
  const at=evidenceTime(proof?.observedAtMs),received=evidenceTime(proof?.receivedAtMs),qa=evidenceTime(q?.quoteAtMs??q?.updatedAtMs);
  if(!sameMarket(q,ticker,eventTicker)||lower(q.status)!=='active'||q.result||q.bookInvalid===true
    ||!book||(book.ticker!=null&&book.ticker!==ticker)||!['REST','WS'].includes(book.source)
    ||book.sequenceValid!==true||book.invalidReason||at==null||received==null||qa==null||at>received||received>now||qa>now
    ||(book.source==='REST'?proof.kind!=='REST_ADAPTER_RECEIPT':!['WS_EXPLICIT_EVENT','WS_ADAPTER_RECEIPT'].includes(proof.kind))
    ||evidenceTime(book.updatedAtMs)==null||at>Number(book.updatedAtMs)
    ||now-at>STOP_GUARD_RECOVERY_LEARNING.maximumBookAgeMs
    ||now-qa>STOP_GUARD_RECOVERY_LEARNING.maximumBookAgeMs)return null;
  const bid=evidenceNumber(book.yesBids?.[0]?.priceCents),noBid=evidenceNumber(book.noBids?.[0]?.priceCents);
  const ask=noBid==null?null:100-noBid;
  if(!(bid>0&&bid<100&&ask>0&&ask<100&&bid<=ask+1e-9)
    ||Math.abs(bid-evidenceNumber(q.yesBid))>1e-8||Math.abs(ask-evidenceNumber(q.yesAsk))>1e-8
    ||evidenceNumber(q.yesBid)==null||evidenceNumber(q.yesAsk)==null)return null;
  return {version:SGRL_CAUSAL_REVISION,ticker,eventTicker:String(q.eventTicker||ticker),source:book.source,
    bookAtMs:at,receivedAtMs:received,timeKind:proof.kind,quoteAtMs:qa,bidCents:bid,askCents:ask,sequence:book.seq??null,stream:book.sid??null};
}
function terminalRecoveryWitness(q,ticker,eventTicker,triggerAt,now){
  if(!sameMarket(q,ticker,eventTicker))return null;
  const f=q.lifecycleObservation,status=lower(q.status),result=lower(q.result);
  const eventAt=evidenceTime(f?.eventAtMs),receivedAt=evidenceTime(f?.observedAtMs);
  if(!finalStatuses.has(status)||!binaryResults.has(result)||f?.version!=='R50-MARKET-FINALITY-V1'
    ||!['REST','WS'].includes(f.source)||f.ticker!==ticker||f.eventTicker!==String(q.eventTicker||ticker)
    ||f.status!==status||f.result!==result||eventAt==null||receivedAt==null
    ||eventAt!==evidenceTime(q.lifecycleObservedAtMs)||eventAt<triggerAt||eventAt>receivedAt||receivedAt>now
    ||(f.source==='WS'?f.researchTimeKind!=='WS_EXPLICIT_EVENT'
      :f.researchTimeKind!=='REST_OBSERVED_FINALITY'||evidenceTime(f.requestedAtMs)==null||Number(f.requestedAtMs)<triggerAt||Number(f.requestedAtMs)>eventAt||eventAt!==receivedAt))return null;
  return {version:f.version,source:f.source,ticker:f.ticker,eventTicker:f.eventTicker,status,result,eventAtMs:eventAt,observedAtMs:receivedAt,researchTimeKind:f.researchTimeKind,requestedAtMs:f.requestedAtMs??null};
}
// Freeze only the entry fields consumed by recovery research, not its entire
// mutable guard/position object. Persist this small snapshot on failed writes.
export function captureStopGuardLearningTrigger(entry,params,q,book){
  const at=evidenceTime(params?.atMs),ticker=String(entry?.ticker||''),eventTicker=String(entry?.eventTicker||ticker);
  const witness=at==null?null:executableBookWitness(q,book,ticker,eventTicker,at);
  const e={};for(const k of ['id','ticker','eventTicker','mode','conceptName','sourceFeeder','marketTitle','gameStartTimeMs','openedAtMs','count','remainingCount','entryPriceCents','currentPriceCents','entryFeeCents','pnlCents','executionClass','economicPolicyKey','entryOrderId','entryClientOrderId'])if(entry?.[k]!==undefined)e[k]=structuredClone(entry[k]);
  // These are the frozen inputs used by the existing fee/identity validator.
  const c=entry?.entryConfig||{};e.entryConfig={};for(const k of ['executionClass','capitalEconomicPolicy','aurora','simFeeCents','gameClockAuthority','athenaCapital','athenaCapitalVersion','entryFillProof','goldenSaintR17'])if(c[k]!==undefined)e.entryConfig[k]=structuredClone(c[k]);
  const coverage=witness&&params?.coverageKind==='causal_from_trigger'?'causal_from_trigger':'partial_from_upgrade';
  const crash=params?.crash||{};
  const options={triggerStage:params?.triggerStage,triggerPriceCents:params?.triggerPriceCents,triggerLossCents:params?.triggerLossCents,dangerLineCents:params?.dangerLineCents,
    crash:{phase:String(crash.phase||'UNKNOWN'),lowerLowCount:n(crash.lowerLowCount),reboundCents:n(crash.reboundCents),upwardTicks:n(crash.upwardTicks)},
    atMs:at,coverageKind:coverage,triggerWitness:witness};
  return {version:SGRL_CAUSAL_REVISION,entry:e,options};
}
function validTriggerWitness(w,entry,at){
  const t=evidenceTime(w?.bookAtMs),q=evidenceTime(w?.quoteAtMs),b=evidenceNumber(w?.bidCents),a=evidenceNumber(w?.askCents);
  return w?.version===SGRL_CAUSAL_REVISION&&w.ticker===entry.ticker&&w.eventTicker===String(entry.eventTicker||entry.ticker)
    &&['REST','WS'].includes(w.source)&&t!=null&&q!=null&&t<=at&&q<=at
    &&evidenceTime(w.receivedAtMs)!=null&&t<=w.receivedAtMs&&w.receivedAtMs<=at
    &&(w.source==='REST'?w.timeKind==='REST_ADAPTER_RECEIPT':['WS_EXPLICIT_EVENT','WS_ADAPTER_RECEIPT'].includes(w.timeKind))
    &&at-t<=STOP_GUARD_RECOVERY_LEARNING.maximumBookAgeMs&&at-q<=STOP_GUARD_RECOVERY_LEARNING.maximumBookAgeMs
    &&b>0&&a<100&&a>=b;
}
export function advanceStopGuardRecoveryState(priorState={}, episode={}, observation={}, now=Date.now()){
  const state=priorState&&priorState.version===STOP_GUARD_RECOVERY_LEARNING.version
    ? structuredClone(priorState)
    : {version:STOP_GUARD_RECOVERY_LEARNING.version,createdAtMs:episode.triggerAtMs,lastObservedAtMs:0,lastExecutableBidCents:null,lastExecutableNetCents:null,maxExecutableBidCents:null,maxExecutableNetCents:null,minExecutableBidCents:null,firstPositiveAtMs:null,positiveConfirmations:0,recoveryPriceCents:null,recoveryNetCents:null,recovered:false,recoveryAtMs:null,trackingComplete:false,completionReason:null,finalResult:null,samples:0};
  if(state.trackingComplete)return state;
  const trigger=evidenceTime(episode.triggerAtMs),observedAt=evidenceTime(observation.observedAtMs),clock=evidenceTime(now);
  // Explicit timestamps only. Terminal evidence is a stronger observation
  // than the last executable book at the same millisecond. It must still
  // pass all independent finality/identity checks below. Never count the
  // same book twice or let an older terminal roll back a newer observation.
  const previousAt=n(state.lastObservedAtMs);
  const sameTimeTerminal=observation.final===true&&observedAt===previousAt
    &&state.lastEvidenceReceipt?.version===SGRL_CAUSAL_REVISION
    &&state.lastEvidenceReceipt.ticker===episode.ticker&&state.lastEvidenceReceipt.eventTicker===episode.eventTicker
    &&evidenceTime(state.lastEvidenceReceipt.bookAtMs)===previousAt;
  if(typeof episode.ticker!=='string'||!episode.ticker||typeof episode.eventTicker!=='string'||!episode.eventTicker||trigger==null||observedAt==null||clock==null||observedAt<trigger||observedAt>clock||trigger>clock
    ||observedAt<previousAt||(observedAt===previousAt&&!sameTimeTerminal))return state;
  const count=evidenceNumber(episode.originalCount);
  if(!(count>0))return state;
  const witness=observation.witness;
  if(observation.final===true){
    const result=lower(observation.finalResult),price=evidenceNumber(observation.settlementPriceCents),net=evidenceNumber(observation.settlementNetCents);
    if(!binaryResults.has(result)||price!==(result==='yes'?100:0)||net==null
      ||witness?.version!=='R50-MARKET-FINALITY-V1'||!['REST','WS'].includes(witness.source)
      ||witness.ticker!==episode.ticker||witness.eventTicker!==episode.eventTicker||!finalStatuses.has(witness.status)||witness.result!==result
      ||evidenceTime(witness.eventAtMs)!==observedAt||evidenceTime(witness.observedAtMs)==null
      ||witness.observedAtMs<observedAt||witness.observedAtMs>clock
      ||(witness.source==='WS'?witness.researchTimeKind!=='WS_EXPLICIT_EVENT'
        :witness.researchTimeKind!=='REST_OBSERVED_FINALITY'||evidenceTime(witness.requestedAtMs)==null||witness.requestedAtMs<trigger||witness.requestedAtMs>observedAt||witness.observedAtMs!==observedAt))return state;
    state.lastObservedAtMs=observedAt;state.lastEvidenceReceipt=structuredClone(witness);delete state.researchError;
    const qualified=net/count+1e-12>=STOP_GUARD_RECOVERY_LEARNING.minimumNetPerOriginalContractCents;
    state.finalResult=result;state.recovered=qualified;state.recoveryAtMs=qualified?observedAt:null;
    state.recoveryPriceCents=qualified?price:null;state.recoveryNetCents=qualified?net:null;
    state.trackingComplete=true;state.completedAtMs=clock;
    state.completionReason=qualified?'settlement_economic_recovery':'market_final_without_economic_recovery';
    state.decisionEvidenceEligible=state.causalEvidenceRevision===SGRL_CAUSAL_REVISION&&state.causalTrainingCandidate===true;
    return state;
  }
  const bid=evidenceNumber(observation.executableBidCents),net=evidenceNumber(observation.executableNetCents);
  if(observation.fullExecutable!==true||!(bid>0&&bid<100)||net==null
    ||clock-observedAt>STOP_GUARD_RECOVERY_LEARNING.maximumBookAgeMs
    ||witness?.version!==SGRL_CAUSAL_REVISION||witness.ticker!==episode.ticker||witness.eventTicker!==episode.eventTicker
    ||!['REST','WS'].includes(witness.source)||evidenceTime(witness.bookAtMs)!==observedAt
    ||evidenceTime(witness.receivedAtMs)==null||witness.receivedAtMs<observedAt||witness.receivedAtMs>clock
    ||(witness.source==='REST'?witness.timeKind!=='REST_ADAPTER_RECEIPT':!['WS_EXPLICIT_EVENT','WS_ADAPTER_RECEIPT'].includes(witness.timeKind))
    ||evidenceTime(witness.quoteAtMs)==null||witness.quoteAtMs>clock||clock-witness.quoteAtMs>STOP_GUARD_RECOVERY_LEARNING.maximumBookAgeMs)return state;
  // A pre-upgrade positive streak or a streak interrupted by a research error
  // may not be joined to a new causal observation to manufacture recovery.
  if(state.researchError||state.lastEvidenceReceipt?.version!==SGRL_CAUSAL_REVISION
    ||!(evidenceTime(state.firstPositiveAtMs)>=trigger)){state.firstPositiveAtMs=null;state.positiveConfirmations=0;}
  delete state.researchError;state.lastObservedAtMs=observedAt;state.lastEvidenceReceipt=structuredClone(witness);
  state.samples=n(state.samples)+1;state.lastExecutableBidCents=bid;state.lastExecutableNetCents=net;
  state.maxExecutableBidCents=state.maxExecutableBidCents==null?bid:Math.max(n(state.maxExecutableBidCents),bid);
  state.minExecutableBidCents=state.minExecutableBidCents==null?bid:Math.min(n(state.minExecutableBidCents),bid);
  state.maxExecutableNetCents=state.maxExecutableNetCents==null?net:Math.max(n(state.maxExecutableNetCents),net);
  const positive=net/count+1e-12>=STOP_GUARD_RECOVERY_LEARNING.minimumNetPerOriginalContractCents;
  if(!positive){state.firstPositiveAtMs=null;state.positiveConfirmations=0;return state;}
  if(!n(state.firstPositiveAtMs)){state.firstPositiveAtMs=observedAt;state.positiveConfirmations=1;}
  else state.positiveConfirmations=n(state.positiveConfirmations)+1;
  if(n(state.positiveConfirmations)>=STOP_GUARD_RECOVERY_LEARNING.minimumPositiveConfirmations
    && observedAt-n(state.firstPositiveAtMs)>=STOP_GUARD_RECOVERY_LEARNING.minimumPositiveDurationMs){
    state.recovered=true;state.recoveryAtMs=observedAt;state.recoveryPriceCents=bid;state.recoveryNetCents=net;
    state.trackingComplete=true;state.completedAtMs=clock;state.completionReason='durable_full_executable_fee_adjusted_recovery';
    state.decisionEvidenceEligible=state.causalEvidenceRevision===SGRL_CAUSAL_REVISION&&state.causalTrainingCandidate===true;
  }
  return state;
}

// A5: a historical eligibility flag is only a candidate, not decision
// authority. Recompute settlement economics from exact durable receipts;
// executable recovery needs both actual positive book receipts and depth.
// This validator has no broker authority and never rewrites historical rows.
function stopGuardBookSample(observation,basis,processedAtMs){
  if(!basis?.basisHash||!Array.isArray(observation?.consumedLevels)||!observation.consumedLevels.length
    ||observation.consumedLevels.length>4096)return null;
  return {observedAtMs:observation.observedAtMs,processedAtMs,priceCents:observation.executableBidCents,
    netCents:observation.executableNetCents,witness:structuredClone(observation.witness),
    levels:observation.consumedLevels.map(l=>({priceCents:Number(l.priceCents),count:Number(l.count)}))};
}
const closeEvidence=(a,b,tol=1e-7)=>evidenceNumber(a)!=null&&evidenceNumber(b)!=null&&Math.abs(Number(a)-Number(b))<=tol;
const sameEvidence=(a,b)=>authorityHash(a)===authorityHash(b);
export function verifyStopGuardDecisionEpisode(row,systemName,cutoff=Date.now()){
  const reject=reason=>({eligible:false,reason});
  try{
    const state=row?.state,stage=row?.trigger_stage,trigger=evidenceTime(row?.trigger_at_ms),complete=evidenceTime(state?.completedAtMs),
      updated=evidenceTime(row?.updated_at_ms),last=evidenceTime(state?.lastObservedAtMs),clock=evidenceTime(cutoff);
    if(row?.system_name!==systemName||row.mode!==STOP_GUARD_RECOVERY_LEARNING.decisionEvidenceMode
      ||!['SLW1','USG1'].includes(stage)||typeof row.original_entry_id!=='string'||!row.original_entry_id
      ||row.id!==`${STOP_GUARD_RECOVERY_LEARNING.version}:${stage}:${row.original_entry_id}`
      ||typeof row.ticker!=='string'||!row.ticker||typeof state?.eventTicker!=='string'||!state.eventTicker
      ||row.coverage_kind!=='causal_from_trigger'||state.coverageKind!=='causal_from_trigger'
      ||row.tracking_complete!==true||state.trackingComplete!==true||state.version!==STOP_GUARD_RECOVERY_LEARNING.version
      ||state.causalEvidenceRevision!==SGRL_CAUSAL_REVISION||state.causalTrainingCandidate!==true||state.decisionEvidenceEligible!==true
      ||state.researchError!=null)return reject('uncertified_scope_or_coverage');
    if(trigger==null||complete==null||updated==null||last==null||clock==null||last<trigger||complete<last||updated<complete||complete>clock
      ||evidenceTime(state.createdAtMs)!==trigger)return reject('causal_time_invalid');
    if(!validTriggerWitness(state.triggerWitness,{ticker:row.ticker,eventTicker:state.eventTicker},trigger))return reject('trigger_receipt_unverified');
    const basis=recoveryBasisForRow(row,state),triggerPrice=evidenceNumber(state.exactTriggerPriceCents),drop=evidenceNumber(state.exactTriggerDropCents);
    if(basis.version!==SGRL_ECONOMIC_REVISION||basis.trainingVerified!==true||!(triggerPrice>0&&triggerPrice<100)
      ||triggerPrice>Number(state.triggerWitness.bidCents)+1e-7
      ||Math.round(basis.entryPriceCents)!==Number(row.entry_price_cents)||Math.round(triggerPrice)!==Number(row.trigger_price_cents)
      ||drop==null||!closeEvidence(drop,Math.max(0,basis.entryPriceCents-triggerPrice))||Math.round(drop)!==Number(row.trigger_drop_cents)
      ||(basis.feeModel==='FIXED_LEGACY'&&!closeEvidence(basis.totalEntryFeeCents,basis.fixedExitFeePerContractCents*basis.originalCount)))return reject('exact_basis_unverified');
    if(typeof row.recovered!=='boolean'||row.recovered!==state.recovered
      ||(row.recovered?evidenceTime(row.recovery_at_ms)!==last||evidenceTime(state.recoveryAtMs)!==last:row.recovery_at_ms!=null||state.recoveryAtMs!=null))return reject('outcome_columns_disagree');
    const ep={ticker:row.ticker,eventTicker:state.eventTicker,originalCount:basis.originalCount,trackedCount:basis.trackedCount,triggerAtMs:trigger};
    const seed={version:STOP_GUARD_RECOVERY_LEARNING.version,causalEvidenceRevision:SGRL_CAUSAL_REVISION,causalTrainingCandidate:true};
    let replay,kind;
    if(['settlement_economic_recovery','market_final_without_economic_recovery'].includes(state.completionReason)){
      // A3/A4 terminal receipts already contain enough causal and exact fee
      // evidence for a fresh validation; do not throw away those proven rows.
      const witness=state.lastEvidenceReceipt,result=witness?.result;
      if(!binaryResults.has(result)||result!==state.finalResult)return reject('terminal_result_unverified');
      const payout=result==='yes'?100:0;
      replay=advanceStopGuardRecoveryState(seed,ep,{observedAtMs:last,final:true,finalResult:result,settlementPriceCents:payout,
        settlementNetCents:recoveryNet(basis,payout),witness},complete);
      kind='verified_terminal_receipt';
    }else if(state.completionReason==='durable_full_executable_fee_adjusted_recovery'){
      const proof=state.recoveryDecisionProof;
      if(!proof||proof.version!==STOP_GUARD_RECOVERY_LEARNING.decisionPolicyRevision)return reject('positive_depth_receipts_not_retained');
      const {proofHash,...body}=proof;
      if(proofHash!==authorityHash(body)||proof.systemName!==systemName||proof.episodeId!==row.id||proof.originalEntryId!==row.original_entry_id
        ||proof.triggerStage!==stage||proof.mode!==row.mode||proof.ticker!==row.ticker||proof.eventTicker!==state.eventTicker
        ||proof.triggerAtMs!==trigger||proof.basisHash!==basis.basisHash)return reject('positive_proof_scope_mismatch');
      const first=proof.first,end=proof.last;
      if(!first||!end||evidenceTime(first.observedAtMs)!==evidenceTime(state.firstPositiveAtMs)
        ||evidenceTime(end.observedAtMs)!==last||!(last>Number(first.observedAtMs))||!sameEvidence(end.witness,state.lastEvidenceReceipt)
        ||!sameEvidence(first,state.positiveEvidenceStart))return reject('positive_proof_sequence_invalid');
      replay=seed;
      for(const sample of [first,end]){
        const at=evidenceTime(sample.observedAtMs),processed=evidenceTime(sample.processedAtMs),price=evidenceNumber(sample.priceCents);
        if(at==null||processed==null||processed>complete||at>processed||!(price>0&&price<100)||
          !(price<=evidenceNumber(sample.witness?.bidCents)+1e-7)||!validTriggerWitness(sample.witness,{ticker:row.ticker,eventTicker:state.eventTicker},processed)||!Array.isArray(sample.levels)||sample.levels.length>4096||
          sample.levels.some(l=>Number(l.priceCents)>Number(sample.witness?.bidCents)+1e-7))return reject('positive_sample_invalid');
        const net=recoveryNet(basis,price,{consumedLevels:sample.levels});
        if(!closeEvidence(net,sample.netCents)||net/basis.originalCount+1e-12<STOP_GUARD_RECOVERY_LEARNING.minimumNetPerOriginalContractCents)return reject('positive_sample_economics_invalid');
        replay=advanceStopGuardRecoveryState(replay,ep,{observedAtMs:at,fullExecutable:true,executableBidCents:price,executableNetCents:net,witness:sample.witness},processed);
      }
      if(replay.completedAtMs!==complete)return reject('positive_completion_time_mismatch');
      kind='verified_executable_receipts';
    }else return reject('outcome_censored_or_unverified');
    if(replay.trackingComplete!==true||replay.decisionEvidenceEligible!==true||replay.recovered!==row.recovered
      ||replay.lastObservedAtMs!==last||replay.completionReason!==state.completionReason
      ||(row.recovered&&(!closeEvidence(replay.recoveryNetCents,state.recoveryNetCents)||!closeEvidence(replay.recoveryPriceCents,state.recoveryPriceCents))))return reject('outcome_replay_mismatch');
    return {eligible:true,kind,proofHash:authorityHash({id:row.id,systemName,stage,trigger,complete,last,kind,basisHash:basis.basisHash,
      witness:state.lastEvidenceReceipt,proof:state.recoveryDecisionProof??null,outcome:row.recovered})};
  }catch{return reject('durable_evidence_invalid');}
}

// Validate before consuming the bounded training sample. Pages are ordered by
// native immutable read-snapshot (updated_at_ms DESC, id ASC). We never
// silently treat a truncated page of invalid rows as an empty valid corpus.
export async function compileStopGuardDecisionCorpus(systemName,readPage,cutoff=Date.now()){
  const max=STOP_GUARD_RECOVERY_LEARNING.maximumEpisodes,pageSize=256;
  const accepted=[],excluded={},counts={terminal:0,executable:0};let cursor=null,scanned=0,exhausted=false;
  while(accepted.length<max){
    const page=await readPage({cursor,limit:pageSize});
    if(!Array.isArray(page)||page.length>pageSize)throw Error('sgrl_corpus_page_invalid');
    if(!page.length){exhausted=true;break;}
    for(const row of page){
      const at=evidenceTime(row?.updated_at_ms),id=row?.id;
      if(at==null||typeof id!=='string'||!id||(cursor&&(at>cursor.updatedAtMs||(at===cursor.updatedAtMs&&id<=cursor.id))))throw Error('sgrl_corpus_cursor_not_advancing');
      cursor={updatedAtMs:at,id};scanned++;
      const proof=verifyStopGuardDecisionEpisode(row,systemName,cutoff);
      if(!proof.eligible){excluded[proof.reason]=(excluded[proof.reason]||0)+1;continue;}
      accepted.push({row,proof});counts[proof.kind==='verified_terminal_receipt'?'terminal':'executable']++;
      if(accepted.length===max)break;
    }
    if(accepted.length===max)break;
    if(page.length<pageSize){exhausted=true;break;}
  }
  let profileCount=0;const byStage={};
  for(const stage of ['SLW1','USG1']){
    const buckets=new Map();
    for(const {row} of accepted){
      if(row.trigger_stage!==stage)continue;
      const keys=stopGuardRecoveryProfileKeys({conceptName:row.concept_name,sourceFeeder:row.source_feeder,sport:row.sport,
        entryPriceCents:row.state.economicBasis.entryPriceCents,totalDropCents:row.state.exactTriggerDropCents,
        gameMinutes:n(row.game_minutes_at_entry),crashBucket:row.crash_bucket});
      for(const key of keys){let b=buckets.get(key.profileKey);if(!b){b={meta:key,total:0,recovered:0,duration:0};buckets.set(key.profileKey,b);}
        b.total++;if(row.recovered){b.recovered++;b.duration+=Number(row.recovery_at_ms)-Number(row.trigger_at_ms);}}
    }
    byStage[stage]=[...buckets.values()].map(({meta,total,recovered,duration})=>({...meta,totalObservations:total,recoveredCount:recovered,
      avgTimeToRecoverMs:recovered?Math.round(duration/recovered):0,confidenceLevel:total>=30?'high':total>=STOP_GUARD_RECOVERY_LEARNING.minimumProfileObservations?'medium':'low',updatedAtMs:cutoff}));
    profileCount+=byStage[stage].length;
  }
  const summary={profiles:profileCount,observations:accepted.length,recovered:accepted.filter(x=>x.row.recovered).length,
    scanned,excluded,verifiedTerminal:counts.terminal,verifiedExecutable:counts.executable,exhausted,cutoffMs:cutoff,
    corpusHash:authorityHash(accepted.map(x=>[x.row.id,x.proof.proofHash])),policyRevision:STOP_GUARD_RECOVERY_LEARNING.decisionPolicyRevision};
  return {byStage,summary};
}

function aggregateStopGuardRows(rows = []) {
  const total = rows.reduce((s, x) => s + n(x.total_observations), 0);
  const recovered = rows.reduce((s, x) => s + n(x.recovered_count), 0);
  const alpha = ULTIMATE_STOP_GUARD.betaPriorAlpha;
  const beta = ULTIMATE_STOP_GUARD.betaPriorBeta;
  const smoothedRate = (recovered + alpha) / Math.max(1, total + alpha + beta);
  const recoveryWeight = rows.reduce((s, x) => s + Math.max(0, n(x.recovered_count)), 0);
  const avgRecoveryTimeMs = recoveryWeight > 0
    ? rows.reduce((s, x) => s + Math.max(0, n(x.avg_time_to_recover_ms)) * Math.max(0, n(x.recovered_count)), 0) / recoveryWeight
    : 0;
  return { totalObservations:total, recoveredCount:recovered, smoothedRecoveryRate:smoothedRate, avgRecoveryTimeMs:Math.round(avgRecoveryTimeMs) };
}



export const profitLearningEntryBand = (v) => {
  const x=n(v);
  if(x>=90)return '90+';
  if(x>=85)return '85-89';
  if(x>=80)return '80-84';
  if(x>=70)return '70-79';
  if(x>=50)return '50-69';
  return '<50';
};

export function profitLearningProfileKeys({conceptName='',sourceFeeder='',sport='Unknown',entryPriceCents=0,economicPolicyKey='LEGACY_UNSEPARATED'}={}){
  const concept=String(conceptName||'Unknown');
  const source=String(sourceFeeder||'none');
  const sp=String(sport||'Unknown');
  const band=profitLearningEntryBand(entryPriceCents);
  return [
    {specificity:'exact',profileKey:`exact|${concept}|${source}|${sp}|${band}`,conceptName:concept,sourceFeeder:source==='none'?null:source,sport:sp,entryBand:band},
    {specificity:'concept_sport_band',profileKey:`concept_sport_band|${concept}|${sp}|${band}`,conceptName:concept,sourceFeeder:null,sport:sp,entryBand:band},
    {specificity:'concept_band',profileKey:`concept_band|${concept}|${band}`,conceptName:concept,sourceFeeder:null,sport:null,entryBand:band},
    {specificity:'concept',profileKey:`concept|${concept}`,conceptName:concept,sourceFeeder:null,sport:null,entryBand:null},
    {specificity:'global',profileKey:'global',conceptName:null,sourceFeeder:null,sport:null,entryBand:null},
  ].map(k=>economicPolicyKey&&economicPolicyKey!=='LEGACY_UNSEPARATED'?{...k,profileKey:`${economicPolicyKey}|${k.profileKey}`} : k);
}

export function recommendProfitRetentionRatio({totalObservations=0,oneTickPullbacks=0,oneTickRecoveries=0,collapseCount=0,avgPostExitRegretRate=0}={}){
  const cold=PROTECTED_RUNNER_INTELLIGENCE.coldStartRetentionRatio;
  const total=Math.max(0,n(totalObservations));
  const pull=Math.max(0,n(oneTickPullbacks));
  const recover=Math.max(0,n(oneTickRecoveries));
  if(total<PROFIT_LEARNING_INTELLIGENCE.minimumProfileObservations||pull<PROFIT_LEARNING_INTELLIGENCE.minimumPullbackObservations)return cold;
  const continuation=(recover+2)/(pull+4); // Beta(2,2) smoothing.
  const collapse=(Math.max(0,n(collapseCount))+1)/(total+2); // Beta(1,1) smoothing.
  let ratio=cold;
  if(continuation>=0.75&&collapse<=0.35)ratio=0.86;
  else if(continuation>=0.60&&collapse<=0.45)ratio=0.89;
  else if(continuation<=0.35||collapse>=0.60)ratio=0.96;
  else if(continuation<=0.50)ratio=0.94;
  const regret=Math.max(0,Math.min(2,n(avgPostExitRegretRate)));
  if(regret>=0.25&&collapse<0.50)ratio-=0.02;
  else if(regret<=0.05&&collapse>0.40)ratio+=0.01;
  return Math.max(PROTECTED_RUNNER_INTELLIGENCE.minimumRetentionRatio,Math.min(PROTECTED_RUNNER_INTELLIGENCE.maximumRetentionRatio,Math.round(ratio*100)/100));
}

// PRI1-R2 learns in the same discrete economic unit used by execution: net
// cents per remaining contract that the runner is permitted to give back.
// This avoids the R32 unit conflict where a percentage retention target was
// routinely dominated by the mandatory one-cent contract tick. A promoted
// cohort can widen to 4c when one-tick pullbacks usually recover, or tighten
// to 2c when collapses dominate. Cold start is the evidence-backed 3c runner.
export function recommendProfitRunnerGivebackCents({totalObservations=0,oneTickPullbacks=0,oneTickRecoveries=0,collapseCount=0,avgPostExitRegretRate=0}={}){
  const cold=PROTECTED_RUNNER_INTELLIGENCE.coldStartRunnerGivebackNetPerContractCents;
  const lo=PROTECTED_RUNNER_INTELLIGENCE.minimumRunnerGivebackNetPerContractCents;
  const hi=PROTECTED_RUNNER_INTELLIGENCE.maximumRunnerGivebackNetPerContractCents;
  const total=Math.max(0,n(totalObservations));
  const pull=Math.max(0,n(oneTickPullbacks));
  const recover=Math.max(0,n(oneTickRecoveries));
  if(total<PROFIT_LEARNING_INTELLIGENCE.minimumProfileObservations||pull<PROFIT_LEARNING_INTELLIGENCE.minimumPullbackObservations)return cold;
  const continuation=(recover+2)/(pull+4);
  const collapse=(Math.max(0,n(collapseCount))+1)/(total+2);
  let giveback=cold;
  if(continuation>=0.75&&collapse<=0.35)giveback=4;
  else if(continuation>=0.60&&collapse<=0.45)giveback=4;
  else if(continuation<=0.35||collapse>=0.60)giveback=2;
  else if(continuation<=0.50)giveback=2;
  const regret=Math.max(0,Math.min(2,n(avgPostExitRegretRate)));
  if(regret>=0.25&&collapse<0.50)giveback+=1;
  else if(regret<=0.05&&collapse>0.40)giveback-=1;
  return Math.max(lo,Math.min(hi,Math.round(giveback)));
}

function initialProfitLearningState(entry, sport='Unknown', now=Date.now(),researchDetails=true){
  const originalCount=Math.max(0,n(entry?.count));
  const state={
    version:PROFIT_LEARNING_INTELLIGENCE.version,
    phase:'TRACKING',
    createdAtMs:now,lastObservedAtMs:null,lastPersistedAtMs:0,
    maxExecutableBidCents:null,maxExecutableNetCents:null,maxExecutableAtMs:null,
    lastExecutableBidCents:null,lastExecutableNetCents:null,
    oneTickPullbackCount:0,oneTickRecoveryCount:0,pullbackOpen:null,
    postExitMaxExecutableBidCents:null,postExitMaxExecutableNetCents:null,postExitMaxAtMs:null,
    postExitMinExecutableBidCents:null,postExitMinExecutableNetCents:null,postExitMinAtMs:null,
    actualRealizedNetCents:null,actualExitVwapCents:null,actualExitAtMs:null,closeReason:null,
    terminalNetCents:null,finalResult:null,trackingComplete:false,
    cohort:{conceptName:String(entry?.conceptName||'Unknown'),sourceFeeder:entry?.sourceFeeder||null,sport:String(sport||'Unknown'),entryBand:profitLearningEntryBand(entry?.entryPriceCents)},
    originalCount,economicPolicyKey:entry.economicPolicyKey||capitalEconomicsKey(entry),economicMode:String(entry.mode||''),
  };
  if(!researchDetails)return compactProfitLearningState(state,{copy:false});
  return {...state,observations:[],shadow:{
    PMH1:{version:'PMH1',harvestedFraction:0,harvestedNetCents:0,stages:{}},
    DBR1:{version:'DBR1',harvestedFraction:0,harvestedNetCents:0,stages:{}},
  }};
}

function updateShadowProfitPolicies(state, entry, observation){
  if(!observation.fullExecutable||!Number.isFinite(Number(observation.executableNetCents)))return state;
  const original=Math.max(1e-9,n(state.originalCount,n(entry?.count,1)));
  const favorable=n(observation.executableBidCents)-n(entry?.entryPriceCents);
  const perOriginalNet=n(observation.executableNetCents)/original;
  const shadow={...(state.shadow||{})};
  for(const [name,policy] of Object.entries(PROFIT_LEARNING_INTELLIGENCE.shadowPolicies||{})){
    const prior={version:name,harvestedFraction:0,harvestedNetCents:0,stages:{},...(shadow[name]||{})};
    const stages={...(prior.stages||{})};
    let harvestedFraction=n(prior.harvestedFraction),harvestedNetCents=n(prior.harvestedNetCents);
    for(const [move,frac] of policy.stages||[]){
      const key=String(move);
      if(stages[key]||favorable+1e-9<move)continue;
      const available=Math.max(0,1-harvestedFraction);
      const take=Math.min(available,n(frac));
      if(take<=0)continue;
      const net=take*original*perOriginalNet;
      harvestedFraction+=take;harvestedNetCents+=net;
      stages[key]={atMs:observation.observedAtMs,bidCents:n(observation.executableBidCents),netCents:net,fraction:take};
    }
    shadow[name]={...prior,harvestedFraction,harvestedNetCents,stages};
  }
  return {...state,shadow};
}

function advanceProfitLearningStateCore(priorState, entry, observation, now, copyPrior,researchDetails=true){
  // Do not expose the owned-state fast path outside the buffer's synchronous
  // observation reducer; public callers retain the original copy contract.
  const state=priorState&&priorState.version===PROFIT_LEARNING_INTELLIGENCE.version
    ?(!researchDetails&&priorState.storageRevision!==PROFIT_LEARNING_STORAGE_REVISION
      ?compactProfitLearningState(priorState,{copy:copyPrior})
      :(researchDetails?resumeDetailedProfitLearningState(priorState,now,{copy:copyPrior})
        :(copyPrior?structuredClone(priorState):priorState)))
    :initialProfitLearningState(entry,observation.sport||'Unknown',now,researchDetails);
  const observedAtMs=Math.max(1,n(observation.observedAtMs,now));
  state.lastObservedAtMs=observedAtMs;
  if(!observation.fullExecutable||!Number.isFinite(Number(observation.executableBidCents))||!Number.isFinite(Number(observation.executableNetCents)))return state;
  const bid=n(observation.executableBidCents),net=n(observation.executableNetCents);
  const priorPeakBid=state.maxExecutableBidCents==null?bid:n(state.maxExecutableBidCents);
  const priorPeakNet=state.maxExecutableNetCents==null?net:n(state.maxExecutableNetCents);
  if(state.pullbackOpen&&bid+1e-9>=n(state.pullbackOpen.peakBidCents)){
    state.oneTickRecoveryCount=n(state.oneTickRecoveryCount)+1;
    state.pullbackOpen=null;
  }
  if(!state.pullbackOpen&&priorPeakNet>0&&bid<=priorPeakBid-1+1e-9){
    state.oneTickPullbackCount=n(state.oneTickPullbackCount)+1;
    state.pullbackOpen={peakBidCents:priorPeakBid,peakNetCents:priorPeakNet,startedAtMs:observedAtMs};
  }
  if(state.maxExecutableNetCents==null||net>n(state.maxExecutableNetCents)+1e-9){state.maxExecutableNetCents=net;state.maxExecutableAtMs=observedAtMs;}
  if(state.maxExecutableBidCents==null||bid>n(state.maxExecutableBidCents)+1e-9)state.maxExecutableBidCents=bid;
  state.lastExecutableBidCents=bid;state.lastExecutableNetCents=net;
  if(!researchDetails)return state;
  const obs=Array.isArray(state.observations)?state.observations:[];
  const last=obs.at(-1);
  if(!last||n(last.bidCents)!==bid||Math.abs(n(last.netCents)-net)>1e-6||observedAtMs-n(last.t)>=PROFIT_LEARNING_INTELLIGENCE.persistenceIntervalMs){
    state.observations=[...obs,{t:observedAtMs,bidCents:bid,netCents:net,full:true}].slice(-PROFIT_LEARNING_INTELLIGENCE.maximumTimelinePoints);
  }
  return updateShadowProfitPolicies(state,entry,{...observation,observedAtMs,executableBidCents:bid,executableNetCents:net,fullExecutable:true});
}

export function advanceProfitLearningState(priorState, entry, observation={}, now=Date.now()){
  return advanceProfitLearningStateCore(priorState, entry, observation, now, true);
}

export function advanceCompactProfitLearningState(priorState,entry,observation={},now=Date.now()){
  return advanceProfitLearningStateCore(priorState,entry,observation,now,true,false);
}

export function profitEpisodeMetrics(state={}){
  const maxNet=Math.max(0,n(state.maxExecutableNetCents));
  const postMax=Math.max(0,n(state.postExitMaxExecutableNetCents));
  const postMin=state.postExitMinExecutableNetCents==null?null:n(state.postExitMinExecutableNetCents);
  const terminal=n(state.terminalNetCents);
  const actual=n(state.actualRealizedNetCents);
  const best=Math.max(maxNet,postMax,terminal,0);
  return {
    oneTickPullbacks:Math.max(0,n(state.oneTickPullbackCount)),
    oneTickRecoveries:Math.max(0,n(state.oneTickRecoveryCount)),
    // A profit exit is protective evidence if the full original position later
    // became aggregate-negative at any observed executable point, even when the
    // market subsequently recovered before settlement. Terminal-only scoring
    // would systematically undercount exactly the collapses PRI1 is meant to avoid.
    collapse:maxNet>0&&((postMin!=null&&postMin<0)||terminal<0)?1:0,
    peakCaptureRate:maxNet>0?actual/maxNet:0,
    postExitRegretRate:best>0?Math.max(0,best-actual)/best:0,
    maxExecutableNetCents:maxNet,postExitMinExecutableNetCents:postMin,bestCounterfactualNetCents:best,
  };
}

export const CRASH_INTELLIGENCE = Object.freeze({
  version:'CI1',
  persistenceIntervalMs:30_000,
  persistenceRevision:'CI1-P3-ISOLATED-RETRY',
  maximumPersistenceConcurrency:1,
  maximumPendingTickers:2048,
  maximumPendingEpisodesPerTicker:64,
  persistenceFailureRetryMs:5_000,
  persistenceMaximumRetryMs:300_000,
  maximumQuarantinedRecords:512,
});
const CRASH_TERMINAL_STATUSES = new Set(['finalized','settled']);
const crashNumber = (v, fallback=0) => Number.isFinite(Number(v)) ? Number(v) : fallback;

export const CRASH_RESEARCH_PROFILE = Object.freeze({
  minCrashCents:15,minReboundCents:7,minReclaimRate:0.40,stableObservations:3,upwardTicks:2,episodeResetRate:0.80,
  strategicAuthority:false,role:'feature_and_reference_episode_detection_only',
});

export function crashSettings(_settings = {}) {
  // R51: these thresholds are internal observation geometry only. They can
  // create research/Dragon context for Bolt/Athena, but they are not operator
  // Attack settings and can never veto an Athena FIRE command.
  return { ...CRASH_RESEARCH_PROFILE };
}

function initialCrashState(q = {}, now = Date.now()) {
  const bid = crashNumber(q.yesBid, 0);
  return {
    version:CRASH_INTELLIGENCE.version,
    ticker:String(q.ticker || ''),
    eventTicker:String(q.eventTicker || q.ticker || ''),
    marketTitle:String(q.title || ''),
    sport:'Unknown',
    phase:'NORMAL',
    episodeCount:0,
    episodeIndex:0,
    episodeId:null,
    rollingPeakCents:bid > 0 ? bid : 0,
    preCrashPeakCents:0,
    troughCents:0,
    crashDepthCents:0,
    crashStartedAtMs:null,
    troughAtMs:null,
    reboundConfirmedAtMs:null,
    goldenReboundConfirmedAtMs:null,
    goldenEntryReady:false,
    resetAtMs:null,
    stableObservations:0,
    upwardTicks:0,
    lowerLowCount:0,
    reboundLostCount:0,
    reboundCents:0,
    reclaimRate:0,
    entryReady:false,
    lastBidCents:bid > 0 ? bid : 0,
    lastAskCents:crashNumber(q.yesAsk, 0),
    lastObservationAtMs:bid > 0 ? now : null,
    lastEpisodeId:null,
    lastResetAtMs:null,
    pendingEntrySignal:null,
    goldenPendingSignal:null,
    finalResult:null,
    updatedAtMs:now,
  };
}

function crashSignalSnapshot(state) {
  if (!state?.episodeId) return null;
  return {
    version:CRASH_INTELLIGENCE.version,
    episodeId:String(state.episodeId),
    ticker:String(state.ticker || ''),
    eventTicker:String(state.eventTicker || state.ticker || ''),
    episodeIndex:Number(state.episodeIndex || 0),
    preCrashPeakCents:Number(state.preCrashPeakCents || 0),
    troughCents:Number(state.troughCents || 0),
    crashDepthCents:Number(state.crashDepthCents || 0),
    reboundCents:Number(state.reboundCents || 0),
    reclaimRate:Number(state.reclaimRate || 0),
    stableObservations:Number(state.stableObservations || 0),
    upwardTicks:Number(state.upwardTicks || 0),
    lowerLowCount:Number(state.lowerLowCount || 0),
    reboundLostCount:Number(state.reboundLostCount || 0),
    crashStartedAtMs:Number(state.crashStartedAtMs || 0),
    troughAtMs:Number(state.troughAtMs || 0),
    reboundConfirmedAtMs:Number(state.reboundConfirmedAtMs || 0),
    goldenReboundConfirmedAtMs:Number(state.goldenReboundConfirmedAtMs || 0),
    goldenEntryReady:Boolean(state.goldenEntryReady),
    lastBidCents:Number(state.lastBidCents || 0),
    lastAskCents:Number(state.lastAskCents || 0),
    sport:String(state.sport || 'Unknown'),
  };
}

export function crashEpisodeFromState(state, overrideState = null) {
  if (!state?.episodeId) return null;
  return {
    id:String(state.episodeId),
    systemName:null,
    ticker:String(state.ticker || ''),
    eventTicker:String(state.eventTicker || state.ticker || ''),
    episodeIndex:Number(state.episodeIndex || 0),
    sport:String(state.sport || 'Unknown'),
    marketTitle:String(state.marketTitle || ''),
    state:String(overrideState || state.phase || 'CRASHING'),
    preCrashPeakCents:Number(state.preCrashPeakCents || 0),
    troughCents:Number(state.troughCents || 0),
    crashDepthCents:Number(state.crashDepthCents || 0),
    crashStartedAtMs:Number(state.crashStartedAtMs || 0),
    troughAtMs:Number(state.troughAtMs || state.crashStartedAtMs || 0),
    reboundConfirmedAtMs:state.reboundConfirmedAtMs || null,
    resetAtMs:state.resetAtMs || null,
    stableObservations:Number(state.stableObservations || 0),
    upwardTicks:Number(state.upwardTicks || 0),
    lowerLowCount:Number(state.lowerLowCount || 0),
    reboundLostCount:Number(state.reboundLostCount || 0),
    reboundCents:Number(state.reboundCents || 0),
    reclaimRate:Number(state.reclaimRate || 0),
    finalResult:state.finalResult || null,
    updatedAtMs:Number(state.updatedAtMs || Date.now()),
  };
}

// CI1 is intentionally a pure price-structure state machine. It does not know
// about Hunter entry bands, stakes, GCA1 authorization, R13 exposure locking,
// or execution depth. Those remain downstream StrategyEngine responsibilities.
// This separation lets learning count every crash episode without turning a
// telemetry event into exposure by itself.
export function advanceCrashState(priorState, q = {}, settings = {}, now = Date.now()) {
  const cfg = crashSettings(settings);
  // R45 Mega Wave: Golden Dragon is retired from active runtime. Preserve
  // legacy fields/readers for historical audit, but never produce new Golden
  // candidates unless an explicitly legacy settings object requests it. The
  // canonical R45 settings schema has no goldenDragonEnabled key, so normal
  // runtime is deterministically false.
  const goldenRuntimeEnabled = false; // retired runtime invariant; legacy settings cannot reactivate Golden production
  const bid = crashNumber(q.yesBid, 0);
  const ask = crashNumber(q.yesAsk, 0);
  const ticker = String(q.ticker || priorState?.ticker || '');
  const eventTicker = String(q.eventTicker || priorState?.eventTicker || ticker);
  const title = String(q.title || priorState?.marketTitle || '');
  const status = String(q.status || '').toLowerCase();
  const terminal = CRASH_TERMINAL_STATUSES.has(status) && Boolean(q.result);
  const prior = priorState && typeof priorState === 'object' ? structuredClone(priorState) : initialCrashState({ ...q, ticker, eventTicker, title }, now);
  const seenAt = Number(prior.lastObservationAtMs || 0);
  const order=observationOrder(prior.quoteObservation,q.quoteObservation,seenAt,now);
  const changed=bid!==Number(prior.lastBidCents||0)||ask!==Number(prior.lastAskCents||0);
  if (seenAt>0 && (order<0 || (order===0 && changed))) return {state:prior,transition:'STALE_OBSERVATION',distinct:false,newLow:false,episode:null};
  prior.version = CRASH_INTELLIGENCE.version;
  if(q.quoteObservation)prior.quoteObservation=structuredClone(q.quoteObservation);
  prior.ticker = ticker;
  prior.eventTicker = eventTicker;
  prior.marketTitle = title;

  if (prior.phase === 'FINAL') return { state:prior, transition:'NONE', distinct:false, newLow:false, episode:null };
  if (terminal) {
    const activeEpisode = prior.episodeId ? { ...prior, phase:'FINAL', finalResult:String(q.result), updatedAtMs:now } : null;
    const next = { ...prior, phase:'FINAL', entryReady:false, goldenEntryReady:false, reboundConfirmedAtMs:null, goldenReboundConfirmedAtMs:null, pendingEntrySignal:null, goldenPendingSignal:null, finalResult:String(q.result), lastBidCents:bid || prior.lastBidCents || 0, lastAskCents:ask || prior.lastAskCents || 0, lastObservationAtMs:now, updatedAtMs:now };
    return { state:next, transition:'FINAL', distinct:true, newLow:false, episode:activeEpisode ? crashEpisodeFromState(activeEpisode, 'FINAL') : null };
  }
  if (!(bid > 0) || !(ask > 0) || bid > ask) return { state:prior, transition:'NONE', distinct:false, newLow:false, episode:null };

  const distinct = bid !== Number(prior.lastBidCents || 0) || ask !== Number(prior.lastAskCents || 0);
  if (!distinct) {
    // R59/CI1-F1: a fresh observation can legitimately confirm an unchanged
    // price. Structural counters must not advance, but causal freshness must.
    // R58 returned the old timestamp unchanged here, so A8 could reject a
    // market as ci1_state_stale while the exact quote itself was only
    // milliseconds old. Preserve phase/counters/pending signals verbatim and
    // refresh observation time only. Duplicate observations remain
    // `distinct:false`, so they do not schedule periodic CI1 persistence.
    const refreshed={...prior,lastObservationAtMs:now,updatedAtMs:now};
    return { state:refreshed, transition:'OBSERVATION_REFRESHED', distinct:false, newLow:false, episode:null };
  }

  if (prior.phase === 'NORMAL') {
    // R27 GPI2: CI1's pendingEntrySignal remains immutable for CRH/Dragon
    // provenance, but Golden owns a separate exact-episode continuation that
    // can mature after CI1 has reset the episode. This prevents a stricter
    // Golden doctrine from being permanently frozen below qualification.
    let goldenPendingSignal = goldenRuntimeEnabled
      ? (prior.goldenPendingSignal
        ? structuredClone(prior.goldenPendingSignal)
        : prior.pendingEntrySignal?.episodeId ? structuredClone(prior.pendingEntrySignal) : null)
      : null;
    if (goldenRuntimeEnabled && goldenPendingSignal?.episodeId) {
      const pendingTrough=Number(goldenPendingSignal.troughCents || 0);
      if (!(pendingTrough>0) || bid<pendingTrough) {
        goldenPendingSignal=null;
      } else {
        const pendingPreviousBid=Number(goldenPendingSignal.lastBidCents || goldenPendingSignal.troughCents || 0);
        const pendingStable=Number(goldenPendingSignal.stableObservations || 0)+1;
        const pendingUpward=pendingPreviousBid>0 && bid>pendingPreviousBid
          ? Number(goldenPendingSignal.upwardTicks || 0)+1
          : pendingPreviousBid>0 && bid<pendingPreviousBid ? 0 : Number(goldenPendingSignal.upwardTicks || 0);
        const pendingDepth=Math.max(1,Number(goldenPendingSignal.crashDepthCents || 0));
        const pendingRebound=Math.max(0,bid-pendingTrough);
        const pendingReclaim=pendingRebound/pendingDepth;
        const candidate={...goldenPendingSignal,stableObservations:pendingStable,upwardTicks:pendingUpward,reboundCents:pendingRebound,reclaimRate:pendingReclaim,lastBidCents:bid,lastAskCents:ask};
        const structure=goldenDragonStructureQualifiedAtQuote(candidate,{yesBid:bid,yesAsk:ask},settings);
        const legacyClock=Number(goldenPendingSignal.goldenReboundConfirmedAtMs || goldenPendingSignal.reboundConfirmedAtMs || 0);
        const legacyClockValid=legacyClock>0 && legacyClock>=Number(goldenPendingSignal.troughAtMs || 0);
        const priorGoldenReady=goldenPendingSignal.goldenEntryReady===true || (!Object.hasOwn(goldenPendingSignal,'goldenEntryReady') && structure.ok && legacyClockValid);
        goldenPendingSignal={
          ...candidate,
          goldenEntryReady:structure.ok,
          goldenReboundConfirmedAtMs:structure.ok ? (priorGoldenReady && legacyClockValid ? legacyClock : now) : null,
          updatedAtMs:now,
        };
      }
    }
    const rollingPeak = Math.max(Number(prior.rollingPeakCents || 0), bid);
    const depth = Math.max(0, rollingPeak - bid);
    if (depth + 1e-9 >= cfg.minCrashCents) {
      const episodeIndex = Number(prior.episodeCount || 0) + 1;
      const episodeId = `CRASH:${ticker}:${episodeIndex}:${now}`;
      const next = {
        ...prior,
        phase:'CRASHING', episodeCount:episodeIndex, episodeIndex, episodeId,
        rollingPeakCents:rollingPeak, preCrashPeakCents:rollingPeak, troughCents:bid, crashDepthCents:depth,
        crashStartedAtMs:now, troughAtMs:now, reboundConfirmedAtMs:null, resetAtMs:null,
        goldenReboundConfirmedAtMs:null, goldenEntryReady:false,
        stableObservations:0, upwardTicks:0, reboundCents:0, reclaimRate:0, entryReady:false, pendingEntrySignal:null, goldenPendingSignal:null,
        lastBidCents:bid, lastAskCents:ask, lastObservationAtMs:now, finalResult:null, updatedAtMs:now,
      };
      return { state:next, transition:'CRASH_STARTED', distinct:true, newLow:true, episode:crashEpisodeFromState(next) };
    }
    const next = { ...prior, goldenPendingSignal, rollingPeakCents:rollingPeak, lastBidCents:bid, lastAskCents:ask, lastObservationAtMs:now, updatedAtMs:now };
    return { state:next, transition:rollingPeak > Number(prior.rollingPeakCents || 0) ? 'PEAK_UPDATED' : 'OBSERVED', distinct:true, newLow:false, episode:null };
  }

  // Any active episode stays one episode while lower lows are still being
  // discovered. A lower low invalidates an earlier rebound signal but does not
  // manufacture a second crash. A second episode can start only after the first
  // has reclaimed the configured reset fraction and returned to NORMAL.
  const previousBid = Number(prior.lastBidCents || 0);
  const isNewLow = bid < Number(prior.troughCents || bid);
  if (isNewLow) {
    const depth = Math.max(0, Number(prior.preCrashPeakCents || 0) - bid);
    const next = {
      ...prior, phase:'CRASHING', troughCents:bid, crashDepthCents:depth, troughAtMs:now,
      // R27 GPI1: a lower low starts a new recovery attempt inside the same
      // crash episode. Any confirmation timestamp from the invalidated rebound
      // belongs to the old trough and must not survive into the new attempt.
      // Otherwise Golden Dragon's rebound-freshness gate can reject a genuinely
      // fresh recovery as stale because it is comparing against an impossible
      // timestamp that predates the current trough.
      reboundConfirmedAtMs:null,
      goldenReboundConfirmedAtMs:null, goldenEntryReady:false,
      stableObservations:0, upwardTicks:0, lowerLowCount:Number(prior.lowerLowCount || 0)+1, reboundCents:0, reclaimRate:0, entryReady:false,
      lastBidCents:bid, lastAskCents:ask, lastObservationAtMs:now, updatedAtMs:now,
    };
    return { state:next, transition:'NEW_LOW', distinct:true, newLow:true, episode:crashEpisodeFromState(next) };
  }

  const stableObservations = Number(prior.stableObservations || 0) + 1;
  // R27 GPI1 migration hardening: R26 may have persisted an impossible
  // confirmation timestamp that predates the current trough while the state
  // still says REBOUND_CONFIRMED. Treat that clock as invalid immediately so
  // the first distinct post-upgrade quote establishes a current-attempt clock.
  const priorCi1Clock=Number(prior.reboundConfirmedAtMs || 0);
  const currentTroughAt=Number(prior.troughAtMs || prior.crashStartedAtMs || 0);
  const priorCi1ClockValid=priorCi1Clock>0 && (!(currentTroughAt>0) || priorCi1Clock>=currentTroughAt);
  const upwardTicks = previousBid > 0 && bid > previousBid
    ? Number(prior.upwardTicks || 0) + 1
    : previousBid > 0 && bid < previousBid ? 0 : Number(prior.upwardTicks || 0);
  const reboundCents = Math.max(0, bid - Number(prior.troughCents || bid));
  const depth = Math.max(1, Number(prior.crashDepthCents || Number(prior.preCrashPeakCents || 0) - Number(prior.troughCents || 0)));
  const reclaimRate = reboundCents / depth;
  let goldenEntryReady=false;
  let goldenReboundConfirmedAtMs=null;
  if(goldenRuntimeEnabled){
    const goldenCandidate={...prior,stableObservations,upwardTicks,reboundCents,reclaimRate,lastBidCents:bid,lastAskCents:ask};
    const goldenStructure=goldenDragonStructureQualifiedAtQuote(goldenCandidate,{yesBid:bid,yesAsk:ask},settings);
    const priorGoldenClock=Number(prior.goldenReboundConfirmedAtMs || 0);
    const legacyGoldenClock=priorGoldenClock || Number(prior.reboundConfirmedAtMs || 0);
    const legacyGoldenClockValid=legacyGoldenClock>0 && legacyGoldenClock>=Number(prior.troughAtMs || 0);
    const priorGoldenStructure=goldenDragonStructureQualifiedAtQuote(prior,{yesBid:Number(prior.lastBidCents||0),yesAsk:Number(prior.lastAskCents||0)},settings);
    const priorGoldenReady=prior.goldenEntryReady===true || (!Object.hasOwn(prior,'goldenEntryReady') && priorGoldenStructure.ok && legacyGoldenClockValid);
    goldenEntryReady=goldenStructure.ok;
    goldenReboundConfirmedAtMs=goldenEntryReady ? (priorGoldenReady && legacyGoldenClockValid ? legacyGoldenClock : now) : null;
  }

  // Once a structurally confirmed rebound has existed for at least one prior
  // distinct observation, an >=80% reclaim closes that episode and establishes
  // a fresh rolling peak. Delaying reset by one observation prevents a single
  // gap quote from both creating and instantly erasing an actionable signal.
  if (prior.phase === 'REBOUND_CONFIRMED' && reclaimRate + 1e-12 >= cfg.episodeResetRate) {
    const completed = {
      ...prior, stableObservations, upwardTicks, reboundCents, reclaimRate, goldenEntryReady, goldenReboundConfirmedAtMs, resetAtMs:now,
      // A persisted R26 impossible clock must not be frozen into the immutable
      // CRH/Dragon snapshot during an immediate post-upgrade reset.
      reboundConfirmedAtMs:priorCi1ClockValid ? priorCi1Clock : now,
      lastBidCents:bid, lastAskCents:ask, lastObservationAtMs:now, updatedAtMs:now,
    };
    const episode = crashEpisodeFromState(completed, 'RESET');
    const next = {
      ...initialCrashState({ ...q, ticker, eventTicker, title }, now),
      episodeCount:Number(prior.episodeCount || 0),
      rollingPeakCents:bid,
      lastEpisodeId:String(prior.episodeId || ''),
      lastResetAtMs:now,
      // Preserve the already-confirmed episode as an immutable pending signal.
      // This closes the debounce race where a fast >=80% recovery could reset
      // the learning episode before CRH1 reaches its last execution boundary.
      // A subsequent qualifying crash clears this pending signal above.
      pendingEntrySignal:crashSignalSnapshot(completed),
      goldenPendingSignal:goldenRuntimeEnabled ? crashSignalSnapshot(completed) : null,
      updatedAtMs:now,
    };
    return { state:next, transition:'EPISODE_RESET', distinct:true, newLow:false, episode };
  }

  const requiredReboundCents = Math.max(cfg.minReboundCents, Math.ceil(depth * cfg.minReclaimRate - 1e-12));
  const qualified = stableObservations >= cfg.stableObservations
    && upwardTicks >= cfg.upwardTicks
    && reboundCents >= requiredReboundCents
    && reclaimRate + 1e-12 >= cfg.minReclaimRate;
  const priorReady = prior.phase === 'REBOUND_CONFIRMED' && prior.entryReady === true;
  const next = {
    ...prior,
    phase:qualified ? 'REBOUND_CONFIRMED' : 'CRASHING',
    stableObservations, upwardTicks, reboundCents, reclaimRate, entryReady:qualified, goldenEntryReady, goldenReboundConfirmedAtMs,
    reboundLostCount:(!qualified && priorReady) ? Number(prior.reboundLostCount || 0)+1 : Number(prior.reboundLostCount || 0),
    // R27 GPI1 lifecycle invariant: the actionable confirmation clock exists
    // iff the *current* recovery attempt is structurally confirmed. A newly
    // confirmed/reconfirmed rebound receives the current observation time;
    // losing confirmation clears it. This also self-heals persisted R26 states
    // carrying a stale timestamp while phase/entryReady are no longer confirmed.
    reboundConfirmedAtMs: qualified ? (priorReady && priorCi1ClockValid ? priorCi1Clock : now) : null,
    lastBidCents:bid, lastAskCents:ask, lastObservationAtMs:now, updatedAtMs:now,
  };
  const transition = qualified && !priorReady ? 'REBOUND_CONFIRMED' : !qualified && priorReady ? 'REBOUND_LOST' : 'OBSERVED';
  return { state:next, transition, distinct:true, newLow:false, episode:crashEpisodeFromState(next) };
}

export class LearningEngine {
  constructor(db, systemName,{profitLearningDetails=false}={}) {
    this.db = db;
    this.systemName = systemName;
    // Explicit opt-in supports bounded offline diagnostics; production callers
    // retain all operational learning without collecting hypothetical policies.
    this.profitLearningDetails=profitLearningDetails===true;
    this.marketDropKeys = new Set();
    this.durationRecorded = new Set();
    this.crashStates = new Map();
    this.crashLastPersistMs = new Map();
    this.crashLastScheduledMs = new Map();
    // R51-HF2/CI1-P2: quote storms must never retain one async PostgreSQL
    // promise per quote. Persistence is keyed by ticker, latest-state-wins,
    // with distinct episode IDs retained inside that bounded ticker job.
    this.crashPersistPending = new Map();
    this.crashPersistActive = new Set();
    this.crashPersistWorkerPromise = null;
    this.crashPersistRetryTimer = null;
    this.crashPersistTotalScheduled = 0;
    this.crashPersistTotalCoalesced = 0;
    this.crashPersistTotalCompleted = 0;
    this.crashPersistTotalFailed = 0;
    this.crashPersistTotalDropped = 0;
    this.crashPersistMaxObservedPending = 0;
    this.crashPersistLastError = null;
    this.crashPersistQuarantined = new Map();
    this.crashPersistTotalQuarantined = 0;
    this.crashPersistTotalSuppressed = 0;
    this.crashPersistQuarantineEvicted = 0;
    this.crashPersistTotalPartial = 0;
    this.goldenDragonHistory = [];
    this.profitObservationDirty=new Set();
    this.profitObservationRevision=new Map();
    this.profitObservationForce=new Set();
    this.profitObservationEntries=new Map();
    this.profitObservationErrors=new Map();
    this.profitObservationDue=new Map();this.profitObservationRetryAtMs=new Map();
    this.profitObservationTimer=null;this.profitObservationTimerAtMs=0;
    this.profitObservationSchedulingClosed=false;
    this.profitPersistenceActive=new Map();this.profitLifecyclePending=new Map();
    this.profitLifecycleRevision=new Map();this.profitLifecycleNeedsRefresh=new Set();
    this.profitObservationStats={observations:0,eligibilitySkipped:0,writerEligibilitySkipped:0,
      snapshots:0,persisted:0,forced:0,deadlineWakes:0,failed:0,maxDueKeys:0};
    this.profitObservationWriter=new LatestStateWriter({concurrency:2,onError:(error,id)=>{
      if(this.completedProfitIds.has(id))return;
      this.profitObservationDirty.add(id);this.profitObservationErrors.set(id,String(error?.message||error).slice(0,200));
      this.profitObservationRetryAtMs.set(id,Date.now()+PROFIT_LEARNING_INTELLIGENCE.persistenceIntervalMs);
      this.profitObservationStats.failed++;
    },onSettled:id=>this.scheduleProfitObservation(id)});
    this.researchInputGenerations=new Map();this.researchAggregationPending=new Map();
    this.researchAggregationStats={checks:0,skipped:0,runs:0,generationErrors:0,coalesced:0,forcedRuns:0};
    this.profitRebuildPromise=null;this.profitRebuildDirty=false;
    this.profitRebuildStats={requested:0,runs:0,coalesced:0,active:0,maxActive:0,lastRows:0,lastMs:0};
    this.profitStates = new Map();
    this.profitMeta = new Map();
    this.profitLastPersistMs = new Map();
    this.completedProfitIds = new Set();
    this.profitProfilesCache = new Map();
    // R41: quote-driven, fast-scan and full-scan research can overlap. Guard
    // each persisted wound row so concurrent telemetry passes can never race a
    // durability confirmation or overwrite a newer SGRL1 state.
    this.stopGuardRecoveryTrackingLocks = new Set();
    this.stopGuardResearchRetryAfter = new Map();
  }

  async init() {
    await this.db.seedSportProfiles(SEED_SPORT_PROFILES);
    // R59/RGM4: Golden Dragon has been retired from active runtime since R45,
    // and no production caller consumes goldenDragonSurvivalProfile(). Loading
    // up to 5,000 historical crash rows into every Railway process therefore
    // spent memory/startup DB work with zero trading authority. Keep the legacy
    // compatibility API but leave its in-process corpus empty; the durable
    // historical rows remain untouched in PostgreSQL and Athena uses its own
    // dedicated bounded training readers.
    this.goldenDragonHistory = [];
    if (typeof this.db.crashMarketStates === 'function') {
      const rows = await this.db.crashMarketStates(this.systemName,{limit:LEARNING_RUNTIME_LIMITS.crashStates}).catch(() => []);
      for (const row of rows || []) {
        const state = row?.state && typeof row.state === 'object' ? structuredClone(row.state) : {};
        const ticker = String(row?.ticker || state.ticker || '');
        if (!ticker) continue;
        state.version = CRASH_INTELLIGENCE.version;
        state.ticker = ticker;
        state.eventTicker = String(row?.event_ticker || state.eventTicker || ticker);
        state.marketTitle = String(row?.market_title || state.marketTitle || '');
        state.sport = String(row?.sport || state.sport || 'Unknown');
        state.episodeCount = Math.max(Number(row?.episode_count || 0), Number(state.episodeCount || 0));
        this.crashStates.set(ticker, state);
        const persistedAt=Number(row?.updated_at_ms || state.updatedAtMs || 0);
        this.crashLastPersistMs.set(ticker,persistedAt);
        this.crashLastScheduledMs.set(ticker,persistedAt);
      }
      this.pruneCrashRuntime();
    }
    if (typeof this.db.profitEpisodes === 'function') {
      const rows = await this.db.profitEpisodes(this.systemName,{complete:false,limit:5000,compact:!this.profitLearningDetails}).catch(()=>[]);
      for(const row of rows||[]){
        this.hydrateProfitLearningRow(row);
      }
    }
    if (typeof this.db.completedProfitEpisodeIds === 'function') {
      const ids=await this.db.completedProfitEpisodeIds(this.systemName,{limit:LEARNING_RUNTIME_LIMITS.completedProfitIds}).catch(()=>[]);
      for(const id of [...(ids||[])].reverse())rememberBounded(this.completedProfitIds,id,LEARNING_RUNTIME_LIMITS.completedProfitIds);
    }
    if (typeof this.db.profitProfiles === 'function') {
      const rows = await this.db.profitProfiles(this.systemName).catch(()=>[]);
      for (const row of rows || []) this.cacheProfitProfile(row);
    }
    // A process can die after a completed PLI1 episode is durably persisted but
    // before its derived cohort profile is rebuilt. Rebuild once at startup so
    // no completed trade can be silently omitted from future retention policy.
    if (typeof this.db.profitEpisodes === 'function' && typeof this.db.upsertProfitProfile === 'function') {
      await this.rebuildProfitProfiles().catch(()=>{});
    }
  }

  async classify(ticker, title='') {
    const d = classifyDeterministic(ticker, title);
    let p = await this.db.sportProfile(d.prefix);
    if (!p) {
      await this.db.ensureSportProfile(d);
      p = await this.db.sportProfile(d.prefix);
    }
    return p || {
      ticker_prefix:d.prefix,
      detected_sport_name:d.sportName,
      typical_duration_ms:d.typicalDurationMs,
      min_game_minutes_for_hunter:d.minMinutes,
      confidence_level:d.confidence,
      source:d.source,
    };
  }

  resourceSnapshot() {
    return {
      profitObservationPersistence:{...this.profitObservationWriter.snapshot(),...this.profitObservationStats,storageRevision:PROFIT_LEARNING_STORAGE_REVISION,researchDetails:this.profitLearningDetails,deadlineKeys:this.profitObservationDue.size,deadlineTimers:this.profitObservationTimer?1:0,lifecyclePending:this.profitLifecyclePending.size,lifecycleRefreshNeeded:this.profitLifecycleNeedsRefresh.size,activePersistence:this.profitPersistenceActive.size,dirty:this.profitObservationDirty.size,errors:this.profitObservationErrors.size,retainedEntrySummaries:this.profitObservationEntries.size},
      profitProfileRebuild:{...this.profitRebuildStats},researchAggregation:{...this.researchAggregationStats},
      crashStates:this.crashStates.size,
      crashPersistClocks:this.crashLastPersistMs.size,
      crashPersistence:{
        revision:CRASH_INTELLIGENCE.persistenceRevision,
        maxConcurrency:CRASH_INTELLIGENCE.maximumPersistenceConcurrency,
        maximumPendingTickers:CRASH_INTELLIGENCE.maximumPendingTickers,
        active:this.crashPersistActive.size,
        pending:this.crashPersistPending.size,
        totalScheduled:this.crashPersistTotalScheduled,
        totalCoalesced:this.crashPersistTotalCoalesced,
        totalCompleted:this.crashPersistTotalCompleted,
        totalFailed:this.crashPersistTotalFailed,
        totalDropped:this.crashPersistTotalDropped,
        maxObservedPending:this.crashPersistMaxObservedPending,
        lastError:this.crashPersistLastError,
        retrying:[...this.crashPersistPending.values()].filter(job=>Number(job.nextAttemptAtMs||0)>Date.now()).length,
        quarantined:this.crashPersistQuarantined.size,
        maximumQuarantinedRecords:CRASH_INTELLIGENCE.maximumQuarantinedRecords,
        totalQuarantined:this.crashPersistTotalQuarantined,
        totalSuppressed:this.crashPersistTotalSuppressed,
        quarantineEvicted:this.crashPersistQuarantineEvicted,
        totalPartiallyPersisted:this.crashPersistTotalPartial,
        quarantineDurability:'bounded_process_memory',
        recentQuarantine:[...this.crashPersistQuarantined.values()].slice(-5).map(({kind,ticker,id,code,field,firstAtMs,lastAtMs,suppressed})=>({kind,ticker,id,code,field,firstAtMs,lastAtMs,suppressed})),
      },
      crashStateLimit:LEARNING_RUNTIME_LIMITS.crashStates,
      historicalCrashEpisodes:this.goldenDragonHistory.length,
      profitStates:this.profitStates.size,
      profitMetadata:this.profitMeta.size,
      completedProfitRefs:this.completedProfitIds.size,
      completedProfitRefLimit:LEARNING_RUNTIME_LIMITS.completedProfitIds,
      profitProfiles:this.profitProfilesCache.size,
      marketDropKeys:this.marketDropKeys.size,
      marketDropKeyLimit:LEARNING_RUNTIME_LIMITS.marketDropKeys,
      durationRecorded:this.durationRecorded.size,
      durationRecordedLimit:LEARNING_RUNTIME_LIMITS.durationRecorded,
    };
  }

  pruneCrashRuntime({limit=LEARNING_RUNTIME_LIMITS.crashStates,protectedTickers=[]}={}) {
    const target=Math.max(128,Math.floor(Number(limit)||LEARNING_RUNTIME_LIMITS.crashStates));
    if(this.crashStates.size<=target)return 0;
    const protectedSet=new Set([...(protectedTickers||[])].map(String));
    for(const ticker of this.crashPersistActive)protectedSet.add(String(ticker));
    for(const ticker of this.crashPersistPending.keys())protectedSet.add(String(ticker));
    const removable=[...this.crashStates.entries()]
      .filter(([ticker,state])=>{
        if(protectedSet.has(String(ticker)))return false;
        const phase=String(state?.phase||'NORMAL');
        if(state?.entryReady===true||state?.pendingEntrySignal?.episodeId||state?.goldenPendingSignal?.episodeId)return false;
        return phase==='FINAL'||phase==='NORMAL';
      })
      .sort((a,b)=>n(a[1]?.lastObservationAtMs,a[1]?.updatedAtMs)-n(b[1]?.lastObservationAtMs,b[1]?.updatedAtMs));
    let removed=0;
    for(const [ticker] of removable){
      if(this.crashStates.size<=target)break;
      this.crashStates.delete(ticker);
      this.crashLastPersistMs.delete(ticker);
      this.crashLastScheduledMs.delete(ticker);
      removed++;
    }
    return removed;
  }

  compactForMemoryPressure({limit=512,protectedTickers=[]}={}) {
    const before=this.crashStates.size;
    const removed=this.pruneCrashRuntime({limit,protectedTickers});
    return {before,after:this.crashStates.size,removed,limit:Math.max(128,Math.floor(Number(limit)||512))};
  }

  resetCrashRuntime() {
    this.crashStates.clear();
    this.crashLastPersistMs.clear();
    this.crashLastScheduledMs.clear();
  }

  crashState(ticker) {
    const state = this.crashStates.get(String(ticker || ''));
    return state ? structuredClone(state) : null;
  }

  crashEntrySignal(ticker) {
    const state = this.crashStates.get(String(ticker || ''));
    if (!state) return null;
    if (state.phase === 'REBOUND_CONFIRMED' && state.entryReady === true && state.episodeId) {
      return crashSignalSnapshot(state);
    }
    if (state.phase === 'NORMAL' && state.pendingEntrySignal?.episodeId) {
      return structuredClone(state.pendingEntrySignal);
    }
    return null;
  }

  // R27 GPI2: Golden consumes its own live exact-episode candidate instead of
  // CI1's CRH-oriented immutable pending snapshot. Active crash episodes are
  // visible even before CI1 entryReady becomes true, allowing Golden's own
  // structural doctrine to decide qualification. After CI1 reset, the separate
  // goldenPendingSignal continues to mature without mutating CRH provenance.
  goldenDragonEntrySignal(ticker) {
    const state=this.crashStates.get(String(ticker || ''));
    if(!state)return null;
    let raw=null;
    if ((state.phase==='CRASHING'||state.phase==='REBOUND_CONFIRMED') && state.episodeId) raw=crashSignalSnapshot(state);
    else if(state.phase==='NORMAL'&&state.goldenPendingSignal?.episodeId) raw=structuredClone(state.goldenPendingSignal);
    else if(state.phase==='NORMAL'&&state.pendingEntrySignal?.episodeId) raw=structuredClone(state.pendingEntrySignal); // R26 migration fallback.
    if(!raw?.episodeId)return null;
    const ci1Clock=Number(raw.reboundConfirmedAtMs || 0);
    const goldenClock=Number(raw.goldenReboundConfirmedAtMs || 0);
    return {...raw,ci1ReboundConfirmedAtMs:ci1Clock,reboundConfirmedAtMs:goldenClock || ci1Clock || 0};
  }


  goldenDragonSurvivalProfile(signal = {}) {
    const rows = Array.isArray(this.goldenDragonHistory) ? this.goldenDragonHistory : [];
    const sport = String(signal.sport || 'Unknown');
    const episodeIndex = Math.max(1, Number(signal.episodeIndex || 1));
    const crashDepth = Number(signal.crashDepthCents || 0);
    const signalPrice = Number(signal.signalPriceCents || signal.validatedAskCents || 0);
    const crashBucket = crashDepth < 25 ? '15-24' : crashDepth < 40 ? '25-39' : '40+';
    const priceBucket = signalPrice < 60 ? '<60' : signalPrice < 70 ? '60-69' : signalPrice < 80 ? '70-79' : signalPrice < 90 ? '80-89' : '90+';
    const episodeBucket = episodeIndex === 1 ? '1' : episodeIndex === 2 ? '2' : '3+';
    const unique = (list) => {
      const seen=new Set(), out=[];
      for (const r of list) { const t=String(r?.ticker || ''); if(!t || seen.has(t)) continue; seen.add(t); out.push(r); }
      return out;
    };
    const classify=(r)=>({
      sport:String(r?.sport || 'Unknown'),
      crashBucket:Number(r?.crash_depth_cents||0)<25?'15-24':Number(r?.crash_depth_cents||0)<40?'25-39':'40+',
      episodeBucket:Number(r?.episode_index||1)===1?'1':Number(r?.episode_index||1)===2?'2':'3+',
      priceBucket:Number(r?.dragon_signal?.signalAskCents||0)>0?(Number(r?.dragon_signal?.signalAskCents||0)<60?'<60':Number(r?.dragon_signal?.signalAskCents||0)<70?'60-69':Number(r?.dragon_signal?.signalAskCents||0)<80?'70-79':Number(r?.dragon_signal?.signalAskCents||0)<90?'80-89':'90+'):null,
    });
    const tiers=[
      ['sport_crash_episode_price',(r,c)=>c.sport===sport&&c.crashBucket===crashBucket&&c.episodeBucket===episodeBucket&&c.priceBucket===priceBucket],
      ['sport_crash_episode',(r,c)=>c.sport===sport&&c.crashBucket===crashBucket&&c.episodeBucket===episodeBucket],
      ['sport_crash',(r,c)=>c.sport===sport&&c.crashBucket===crashBucket],
      ['sport',(r,c)=>c.sport===sport],
      ['global',()=>true],
    ];
    for (const [specificity,pred] of tiers) {
      const sample=unique(rows.filter((r)=>pred(r,classify(r))));
      if (sample.length < 8 && specificity !== 'global') continue;
      const wins=sample.filter((r)=>String(r.final_result).toLowerCase()==='yes').length;
      const smoothed=(wins+2)/(sample.length+4);
      return {specificity,totalObservations:sample.length,successes:wins,smoothedSurvivalRate:smoothed,crashBucket,episodeBucket,priceBucket,sport};
    }
    return {specificity:'none',totalObservations:0,successes:0,smoothedSurvivalRate:0.5,crashBucket,episodeBucket,priceBucket,sport};
  }

  crashLearningSummary() {
    // R54/RGM3: aggregate over live references and deep-clone only the bounded
    // display tail. The prior implementation cloned every CI1 state every SSE
    // refresh, creating large transient allocation waves with no trade authority.
    const states=[...this.crashStates.values()];
    let marketsWithCrash=0,totalEpisodes=0,multipleCrashMarkets=0,activeCrashes=0,reboundConfirmed=0,finalized=0;
    for(const x of states){
      const episodes=Number(x?.episodeCount||0);
      if(episodes>0)marketsWithCrash++;
      totalEpisodes+=episodes;
      if(episodes>1)multipleCrashMarkets++;
      if(x?.phase==='CRASHING')activeCrashes++;
      if(x?.phase==='REBOUND_CONFIRMED'&&x?.entryReady)reboundConfirmed++;
      if(x?.phase==='FINAL')finalized++;
    }
    const recent=[...states]
      .sort((a,b)=>Number(b?.updatedAtMs||0)-Number(a?.updatedAtMs||0))
      .slice(0,LEARNING_RUNTIME_LIMITS.crashSummaryStates)
      .map((x)=>structuredClone(x));
    return {
      version:CRASH_INTELLIGENCE.version,trackedMarkets:states.length,marketsWithCrash,totalEpisodes,multipleCrashMarkets,
      activeCrashes,reboundConfirmed,finalized,states:recent,statesIncluded:recent.length,statesOmitted:Math.max(0,states.length-recent.length),
    };
  }

  queueCrashPersistence(state, episode = null, { important=false, finalResult=null } = {}) {
    const ticker=String(state?.ticker||'');
    if(!ticker)return false;
    const now=Number(state?.updatedAtMs||Date.now());
    let job=this.crashPersistPending.get(ticker)||null;
    if(!job&&this.crashPersistPending.size>=CRASH_INTELLIGENCE.maximumPendingTickers){
      // Shed only telemetry work, never trading/protection. Prefer evicting the
      // oldest periodic state snapshot; important/final transitions displace a
      // periodic job if the defensive hard cap is ever reached.
      const candidates=[...this.crashPersistPending.entries()]
        .filter(([,x])=>x?.important!==true&&!x?.finalResult)
        .sort((a,b)=>Number(a[1]?.scheduledAtMs||0)-Number(b[1]?.scheduledAtMs||0));
      const victim=candidates[0]?.[0]||null;
      if(victim){this.crashPersistPending.delete(victim);this.crashPersistTotalDropped++;}
      else if(!important&&!finalResult){this.crashPersistTotalDropped++;return false;}
      else{
        const oldest=[...this.crashPersistPending.entries()].sort((a,b)=>Number(a[1]?.scheduledAtMs||0)-Number(b[1]?.scheduledAtMs||0))[0]?.[0];
        if(oldest){this.crashPersistPending.delete(oldest);this.crashPersistTotalDropped++;}
      }
    }
    if(job)this.crashPersistTotalCoalesced++;
    else job={ticker,state:null,episodes:new Map(),important:false,finalResult:null,scheduledAtMs:now};
    job.state=structuredClone(state);
    job.important=job.important||important===true;
    job.finalResult=finalResult||job.finalResult||null;
    job.scheduledAtMs=now;
    if(episode?.id){
      job.episodes.set(String(episode.id),structuredClone(episode));
      while(job.episodes.size>CRASH_INTELLIGENCE.maximumPendingEpisodesPerTicker){
        const first=job.episodes.keys().next().value;
        if(first==null)break;
        job.episodes.delete(first);this.crashPersistTotalDropped++;
      }
    }
    this.crashPersistPending.set(ticker,job);
    this.crashLastScheduledMs.set(ticker,now);
    this.crashPersistTotalScheduled++;
    this.crashPersistMaxObservedPending=Math.max(this.crashPersistMaxObservedPending,this.crashPersistPending.size);
    this.startCrashPersistWorker();
    return true;
  }

  async persistCrashRecord(kind,id,record,write) {
    const ticker=String(record?.ticker||'');
    const key=`${kind}|${ticker}|${String(id)}`;
    const quarantined=this.crashPersistQuarantined.get(key);
    if(quarantined){
      // A locally identified invalid field can be retried once corrected.
      // An unknown PostgreSQL data/constraint error requires investigation;
      // changing only a quote timestamp must never re-arm the poison record.
      if(quarantined.field&&Number.isFinite(Number(record?.[quarantined.field]??0))){
        this.crashPersistQuarantined.delete(key);
      }else{
        quarantined.record=structuredClone(record);quarantined.lastAtMs=Date.now();
        quarantined.suppressed++;this.crashPersistTotalSuppressed++;
        return false;
      }
    }
    try{await write();return true;}
    catch(error){
      const code=String(error?.code||'');
      const deterministic=code==='CRASH_EPISODE_INVALID_PRICE'||/^22/.test(code)||['23502','23514'].includes(code);
      if(!deterministic)throw error;
      const now=Date.now();
      this.crashPersistTotalFailed++;this.crashPersistTotalQuarantined++;
      this.crashPersistLastError=String(error?.message||error).slice(0,240);
      this.crashPersistQuarantined.set(key,{kind,ticker,id:String(id),code,
        field:code==='CRASH_EPISODE_INVALID_PRICE'?String(error.field||''):null,
        record:structuredClone(record),firstAtMs:now,lastAtMs:now,suppressed:0});
      while(this.crashPersistQuarantined.size>CRASH_INTELLIGENCE.maximumQuarantinedRecords){
        const oldest=this.crashPersistQuarantined.keys().next().value;
        this.crashPersistQuarantined.delete(oldest);this.crashPersistQuarantineEvicted++;this.crashPersistTotalDropped++;
      }
      return false;
    }
  }

  async persistCrashJob(job) {
    const state=job?.state;
    if(!state?.ticker)return true;
    const now=Number(state.updatedAtMs||Date.now());
    let complete=true;
    if(typeof this.db.upsertCrashMarketState==='function'){
      const record={
        systemName:this.systemName,ticker:state.ticker,eventTicker:state.eventTicker,marketTitle:state.marketTitle,
        sport:state.sport||'Unknown',episodeCount:Number(state.episodeCount||0),state,updatedAtMs:now,
      };
      complete=await this.persistCrashRecord('state',state.ticker,record,()=>this.db.upsertCrashMarketState(record))&&complete;
    }
    if(typeof this.db.upsertCrashEpisode==='function'){
      for(const episode of job.episodes?.values?.()||[]){
        const record={...episode,systemName:this.systemName};
        complete=await this.persistCrashRecord('episode',episode.id,record,()=>this.db.upsertCrashEpisode(record))&&complete;
      }
    }
    if(job.finalResult&&typeof this.db.finalizeCrashEpisodes==='function'){
      const record={ticker:state.ticker,finalResult:job.finalResult,updatedAtMs:now};
      complete=await this.persistCrashRecord('final',state.ticker,record,
        ()=>this.db.finalizeCrashEpisodes(this.systemName,state.ticker,job.finalResult,now))&&complete;
    }
    if(complete){
      this.crashLastPersistMs.set(String(state.ticker),now);
      if(!this.crashPersistQuarantined.size&&![...this.crashPersistPending.values()].some(job=>Number(job.retryFailures||0)>0))this.crashPersistLastError=null;
    }
    return complete;
  }

  startCrashPersistWorker() {
    if(this.crashPersistWorkerPromise||!this.crashPersistPending.size)return this.crashPersistWorkerPromise;
    // A delayed retry belongs to its failed ticker, never to the whole lane.
    // Newly queued healthy tickers can run while another ticker backs off.
    if(this.crashPersistRetryTimer){clearTimeout(this.crashPersistRetryTimer);this.crashPersistRetryTimer=null;}
    this.crashPersistWorkerPromise=(async()=>{
      while(this.crashPersistPending.size){
        const ready=[...this.crashPersistPending.entries()].find(([,job])=>Number(job.nextAttemptAtMs||0)<=Date.now());
        if(!ready)break;
        const [ticker,job]=ready;
        this.crashPersistPending.delete(ticker);
        this.crashPersistActive.add(ticker);
        try{
          const complete=await this.persistCrashJob(job);
          if(complete)this.crashPersistTotalCompleted++;
          else this.crashPersistTotalPartial++;
        }catch(error){
          this.crashPersistTotalFailed++;this.crashPersistLastError=String(error?.message||error).slice(0,240);
          // Merge an in-flight failure with its latest pending observation.
          // Preserve distinct episodes, but do not let new quote timestamps
          // erase the failed ticker's retry budget or accelerate its retry.
          const newer=this.crashPersistPending.get(ticker)||null;
          const retry=newer||{...job,episodes:new Map(job.episodes||[])};
          if(newer){
            for(const [id,episode] of job.episodes||[])if(!newer.episodes.has(id))newer.episodes.set(id,episode);
            newer.important=newer.important||job.important;
            newer.finalResult=newer.finalResult||job.finalResult;
          }
          retry.retryFailures=Math.min(32,Math.max(Number(job.retryFailures||0),Number(retry.retryFailures||0))+1);
          const delay=Math.min(CRASH_INTELLIGENCE.persistenceMaximumRetryMs,
            CRASH_INTELLIGENCE.persistenceFailureRetryMs*2**Math.min(16,retry.retryFailures-1));
          retry.nextAttemptAtMs=Date.now()+delay;
          while(retry.episodes.size>CRASH_INTELLIGENCE.maximumPendingEpisodesPerTicker){
            retry.episodes.delete(retry.episodes.keys().next().value);this.crashPersistTotalDropped++;
          }
          this.crashPersistPending.set(ticker,retry);
        }finally{this.crashPersistActive.delete(ticker);}
      }
    })().finally(()=>{
      this.crashPersistWorkerPromise=null;
      if(this.crashPersistPending.size){
        const nextAt=Math.min(...[...this.crashPersistPending.values()].map(job=>Number(job.nextAttemptAtMs||0)));
        this.crashPersistRetryTimer=setTimeout(()=>{
          this.crashPersistRetryTimer=null;this.startCrashPersistWorker();
        },Math.max(1,nextAt-Date.now()));
        this.crashPersistRetryTimer.unref?.();
      }
    });
    return this.crashPersistWorkerPromise;
  }

  async flushCrashPersistence(timeoutMs=2_000) {
    const deadline=Date.now()+Math.max(0,Number(timeoutMs)||0);
    while((this.crashPersistPending.size||this.crashPersistWorkerPromise)&&Date.now()<deadline){
      this.startCrashPersistWorker();
      const worker=this.crashPersistWorkerPromise;
      if(!worker)break;
      const remaining=Math.max(0,deadline-Date.now());
      let timer=null;
      try{await Promise.race([worker,new Promise((resolve)=>{timer=setTimeout(resolve,remaining);})]);}
      finally{if(timer)clearTimeout(timer);}
      // Shutdown must not turn an intentionally delayed retry into a hot loop.
      if([...this.crashPersistPending.values()].every(job=>Number(job.nextAttemptAtMs||0)>Date.now()))break;
    }
    return this.crashPersistPending.size===0&&!this.crashPersistWorkerPromise&&!this.crashPersistQuarantined.size;
  }

  persistCrashState(state, episode = null) {
    // Compatibility surface only. All CI1 persistence, including any future
    // caller of this legacy helper, must traverse the keyed bounded worker.
    return this.queueCrashPersistence(state,episode,{important:true});
  }

  async markDragonSignal(ticker, episodeId, signal = {}) {
    if (!episodeId || typeof this.db.markCrashEpisodeDragonSignal !== 'function') return;
    await this.db.markCrashEpisodeDragonSignal(this.systemName, String(episodeId), {
      version:'DRAGON-V1',
      ticker:String(ticker || ''),
      signalAtMs:Number(signal.signalAtMs || Date.now()),
      signalBidCents:Number(signal.signalBidCents || 0),
      signalAskCents:Number(signal.signalAskCents || 0),
      gameMinutes:Number.isFinite(Number(signal.gameMinutes)) ? Number(signal.gameMinutes) : null,
      episodeIndex:Number(signal.episodeIndex || 0),
    }, Number(signal.signalAtMs || Date.now()));
  }

  observeCrashQuote(q, settings, now = Date.now()) {
    const ticker = String(q?.ticker || '');
    if (!ticker) return null;
    const prior = this.crashStates.get(ticker) || null;
    const result = advanceCrashState(prior, q, settings, now);
    const state = result.state;
    const d = classifyDeterministic(ticker, q?.title || state.marketTitle || '');
    state.sport = d.sportName || 'Unknown';
    state.eventTicker = String(q?.eventTicker || state.eventTicker || ticker);
    state.marketTitle = String(q?.title || state.marketTitle || ticker);
    if (result.episode) {
      result.episode.sport = state.sport;
      result.episode.eventTicker = state.eventTicker;
      result.episode.marketTitle = state.marketTitle;
      result.episode.updatedAtMs = now;
    }
    this.crashStates.set(ticker, state);
    this.pruneCrashRuntime();
    const important = ['CRASH_STARTED','NEW_LOW','REBOUND_CONFIRMED','REBOUND_LOST','EPISODE_RESET','FINAL'].includes(result.transition);
    const lastPersist = Math.max(Number(this.crashLastPersistMs.get(ticker) || 0),Number(this.crashLastScheduledMs.get(ticker)||0));
    const due = result.distinct && now - lastPersist >= CRASH_INTELLIGENCE.persistenceIntervalMs;
    if ((important || due) && (typeof this.db.upsertCrashMarketState === 'function' || typeof this.db.upsertCrashEpisode === 'function')) {
      this.queueCrashPersistence(state,result.episode,{important,finalResult:result.transition==='FINAL'?state.finalResult:null});
    }
    return { ...result, state:structuredClone(state), episode:result.episode ? structuredClone(result.episode) : null };
  }

  async onHardStop(trade) {
    const exists = (await this.db.recoveryObservations(this.systemName, { limit:5000 })).some((x) => x.original_entry_id === trade.id);
    if (exists) return;
    const profile = await this.classify(trade.ticker, trade.marketTitle);
    const exit = trade.exitPriceCents || trade.currentPriceCents;
    const clock = trade.entryConfig?.gameClockAuthority;
    const clockStart = isConfirmedGameClockState(clock, trade.eventTicker || trade.ticker) ? Number(clock.startTimeMs || 0) : 0;
    const gameMinutes = clockStart ? Math.max(0, Math.round(((trade.closedAtMs || Date.now()) - clockStart) / 60000)) : 0;
    await this.db.createRecoveryObservation({
      id:`STOP:${trade.id}`, systemName:this.systemName, originalEntryId:trade.id, ticker:trade.ticker, conceptName:trade.conceptName,
      sport:profile.detected_sport_name || 'Unknown', entryPriceCents:trade.entryPriceCents, exitPriceCents:exit,
      dropCents:Math.max(0, trade.entryPriceCents - exit), gameMinutesAtEntry:gameMinutes, exitAtMs:trade.closedAtMs || Date.now(),
      prices:[], troughCents:exit, reboundCents:0, recovered:false, trackingComplete:false, settled:false, updatedAtMs:Date.now(),
    });
  }

  async trackRecovery(quotes, settings, {maximum=32}={}) {
    const now = Date.now();
    const windowMs = (settings.recoveryTrackingHours || 24) * 3600000;
    const open = await this.db.recoveryObservations(this.systemName, { complete:false, limit:5000 });
    // R13: bounded per-cadence write load; rotate across the same fetched
    // population instead of issuing 5,000 serial UPDATEs before scanning.
    const size=Math.min(open.length,Math.max(1,Math.min(64,Math.floor(Number(maximum)||32))));
    const offset=open.length?(Number(this.recoveryResearchCursor||0)%open.length):0;
    const selected=Array.from({length:size},(_,i)=>open[(offset+i)%open.length]);
    this.recoveryResearchCursor=open.length?(offset+size)%open.length:0;
    for (const o of selected) {
      const q = quotes.get(o.ticker);
      if (!q) continue;
      const price = q.yesBid > 0 && q.yesAsk > 0 ? Math.round((q.yesBid + q.yesAsk) / 2) : (q.yesBid || q.yesAsk || q.lastPrice || 0);
      if (price <= 0) continue;
      let prices = Array.isArray(o.prices) ? o.prices : [];
      prices = [...prices, { t:now, p:price }].slice(-500);
      const trough = Math.min(Number(o.trough_cents) || price, price);
      const recovered = Boolean(o.recovered) || price >= Number(o.entry_price_cents);
      const recoveryAt = Number(o.recovery_at_ms) || (recovered ? now : null);
      const settled = Boolean(q.result) && (q.status === 'finalized' || q.status === 'determined' || price === 0 || price === 100);
      const complete = recovered || settled || now - Number(o.exit_at_ms) >= windowMs;
      await this.db.updateRecoveryObservation(o.id, {
        prices, troughCents:trough, reboundCents:Math.max(0, price - trough), recovered, recoveryAtMs:recoveryAt,
        timeToRecoverMs:recovered ? Math.max(0, recoveryAt - Number(o.exit_at_ms)) : 0,
        trackingComplete:complete, settled, finalResult:q.result || null, updatedAtMs:now,
      });
    }
  }

  async beginStopGuardRecoveryEpisode(entry,{triggerStage='SLW1',triggerPriceCents=0,triggerLossCents=0,dangerLineCents=0,crash=null,coverageKind='causal_from_trigger',atMs=Date.now(),triggerWitness=null}={}){
    if(typeof this.db?.createStopGuardRecoveryEpisode!=='function'||!entry?.id)return null;
    const stage=String(triggerStage||'SLW1').toUpperCase();
    if(!['SLW1','USG1'].includes(stage))return null;
    const triggerAt=evidenceTime(atMs);
    if(triggerAt==null||triggerAt>Date.now()||!['SIMULATION','LIVE'].includes(entry.mode)||!entry.ticker)return null;
    const coverage=coverageKind==='causal_from_trigger'&&evidenceTime(entry.openedAtMs)!=null&&Number(entry.openedAtMs)<=triggerAt&&validTriggerWitness(triggerWitness,entry,triggerAt)?'causal_from_trigger':'partial_from_upgrade';
    const profile=await this.classify(entry.ticker,entry.marketTitle||'');
    const clock=entry?.entryConfig?.gameClockAuthority;
    const clockStart=isConfirmedGameClockState(clock,entry.eventTicker||entry.ticker)?n(clock?.startTimeMs):n(entry.gameStartTimeMs);
    const gameMinutesAtEntry=clockStart>0&&n(entry.openedAtMs)>=clockStart?Math.max(0,Math.floor((n(entry.openedAtMs)-clockStart)/60000)):0;
    const crashState=crash&&typeof crash==='object'?crash:(this.crashState(entry.ticker)||{});
    const economicBasis=recoveryBasisFromEntry(entry);
    const {originalCount,trackedCount,allocatedEntryFeeCents:allocatedEntryFee,baseRealizedPnlCents}=economicBasis;
    const feePerContract=economicBasis.fixedExitFeePerContractCents;
    const trigger=n(triggerPriceCents,n(entry.currentPriceCents));
    const episode={
      id:`${STOP_GUARD_RECOVERY_LEARNING.version}:${stage}:${entry.id}`,systemName:this.systemName,originalEntryId:String(entry.id),triggerStage:stage,
      ticker:String(entry.ticker||''),mode:String(entry.mode||'SIMULATION'),conceptName:String(entry.conceptName||'Unknown'),sourceFeeder:entry.sourceFeeder||null,
      sport:String(profile?.detected_sport_name||'Unknown'),entryPriceCents:economicBasis.entryPriceCents,triggerPriceCents:trigger,
      triggerDropCents:Math.max(0,n(entry.entryPriceCents)-trigger),triggerLossCents:Math.max(0,n(triggerLossCents)),dangerLineCents:Math.max(0,n(dangerLineCents)),
      gameMinutesAtEntry,crashBucket:stopGuardCrashBucket(crashState),originalCount,trackedCount,entryFeeCents:allocatedEntryFee,baseRealizedPnlCents,triggerAtMs:n(atMs,Date.now()),
      trackingComplete:false,recovered:false,recoveryAtMs:null,coverageKind:coverage,
      state:{version:STOP_GUARD_RECOVERY_LEARNING.version,economicBasis,exactTriggerPriceCents:trigger,exactTriggerDropCents:Math.max(0,economicBasis.entryPriceCents-trigger),feePerContractCents:feePerContract,economicPolicyKey:entry.economicPolicyKey||capitalEconomicsKey(entry),capitalEconomicPolicy:entry.entryConfig?.capitalEconomicPolicy||null,coverageKind:coverage,decisionEvidenceEligible:false,causalEvidenceRevision:SGRL_CAUSAL_REVISION,causalTrainingCandidate:entry.mode===STOP_GUARD_RECOVERY_LEARNING.decisionEvidenceMode&&coverage==='causal_from_trigger'&&economicBasis.trainingVerified,eventTicker:String(entry.eventTicker||entry.ticker),triggerWitness:coverage==='causal_from_trigger'?structuredClone(triggerWitness):null,crashAtTrigger:{phase:String(crashState?.phase||'UNKNOWN'),lowerLowCount:n(crashState?.lowerLowCount),reboundCents:n(crashState?.reboundCents),upwardTicks:n(crashState?.upwardTicks)},createdAtMs:n(atMs,Date.now())},
      updatedAtMs:Date.now(),
    };
    const stored=await this.db.createStopGuardRecoveryEpisode(episode);
    const actualCoverage=String(stored?.coverage_kind||stored?.coverageKind||coverage)==='partial_from_upgrade'?'partial_from_upgrade':'causal_from_trigger';
    if(!stored)return null;
    return {...episode,coverageKind:actualCoverage,state:{...episode.state,coverageKind:actualCoverage,decisionEvidenceEligible:false,causalTrainingCandidate:episode.state.causalTrainingCandidate&&actualCoverage==='causal_from_trigger'}};
  }

  async trackStopGuardRecovery(quotes,settings,market,{ticker=null,maximum=null}={}){
    if(typeof this.db?.stopGuardRecoveryEpisodes!=='function'||typeof this.db?.updateStopGuardRecoveryEpisode!=='function'||!market)return {tracked:0,completed:0,recovered:0};
    // Oldest attempted row first across the entire durable population, not
    // rotation inside a truncated newest slice. Both workers share the queue.
    const cap=Math.max(1,Math.min(64,Math.floor(Number(maximum??(ticker?20:24))||24)));
    const selectionAt=Date.now();
    for(const [id,retryAt] of this.stopGuardResearchRetryAfter)if(retryAt<=selectionAt)this.stopGuardResearchRetryAfter.delete(id);
    const excludeIds=[...new Set([...this.stopGuardRecoveryTrackingLocks,...this.stopGuardResearchRetryAfter.keys()])];
    const selected=await this.db.stopGuardRecoveryEpisodes(this.systemName,{complete:false,ticker,limit:cap,oldestFirst:true,excludeIds});
    const windowMs=Math.max(1,n(settings?.recoveryTrackingHours,24))*3600000;
    let tracked=0,completed=0,recovered=0,errors=0,conflicts=0;
    for(const row of selected){
      const lockKey=String(row?.id||'');
      if(!lockKey||row.system_name!==this.systemName||row.tracking_complete===true||this.stopGuardRecoveryTrackingLocks.has(lockKey))continue;
      this.stopGuardRecoveryTrackingLocks.add(lockKey);
      try{
        const before=row.state&&typeof row.state==='object'?row.state:{};
        let state=structuredClone(before),accepted=false,observation=null;
        const trigger=evidenceTime(row.trigger_at_ms);let eventTicker=state.eventTicker?String(state.eventTicker):null;
        const episode={ticker:row.ticker,eventTicker,originalCount:n(row.original_count),trackedCount:n(row.tracked_count,n(row.original_count)),triggerAtMs:trigger};
        // Never promote historical incomplete states into newly certified data.
        if(state.causalEvidenceRevision!==SGRL_CAUSAL_REVISION){
          state.legacyCausalEvidence={lastObservedAtMs:state.lastObservedAtMs??null,firstPositiveAtMs:state.firstPositiveAtMs??null,positiveConfirmations:state.positiveConfirmations??0};
          state.version=STOP_GUARD_RECOVERY_LEARNING.version;state.causalEvidenceRevision=SGRL_CAUSAL_REVISION;state.causalTrainingCandidate=false;state.decisionEvidenceEligible=false;
          state.lastObservedAtMs=0;state.firstPositiveAtMs=null;state.positiveConfirmations=0;delete state.lastEvidenceReceipt;
        }
        const priorAt=evidenceTime(state.lastObservedAtMs);
        if(priorAt!=null&&(priorAt> Date.now()||trigger!=null&&priorAt<trigger)){
          state.legacyCausalEvidence={...state.legacyCausalEvidence,invalidLastObservedAtMs:priorAt};
          state.causalTrainingCandidate=false;state.decisionEvidenceEligible=false;state.lastObservedAtMs=0;
          state.firstPositiveAtMs=null;state.positiveConfirmations=0;delete state.lastEvidenceReceipt;
        }
        const fail=reason=>{state={...state,researchError:{reason,atMs:Date.now()},decisionEvidenceEligible:false};errors++;};
        try{
          if(trigger==null||trigger>Date.now())throw Error('sgrl_trigger_time_invalid');
          const basis=recoveryBasisForRow(row,state);
          if(basis.trainingVerified!==true)state.causalTrainingCandidate=false;
          let q=market.getQuote?.(row.ticker)||quotes?.get?.(row.ticker)||null;
          if(!q||market.quoteAgeMs?.(row.ticker,Date.now())>30000)q=await market.refreshTicker?.(row.ticker).catch?.(()=>q)||q;
          if(!eventTicker&&sameMarket(q,row.ticker)){eventTicker=String(q.eventTicker||row.ticker);episode.eventTicker=eventTicker;state.eventTicker=eventTicker;state.causalTrainingCandidate=false;}
          // A terminal price/status without the adapter's lifecycle receipt is
          // not evidence. Try the normal verified refresh, never mint a time.
          if(finalStatuses.has(lower(q?.status))||q?.result){
            let witness=terminalRecoveryWitness(q,row.ticker,eventTicker,trigger,Date.now());
            if(!witness&&typeof market.verifyTickerSnapshot==='function'){
              const result=await market.verifyTickerSnapshot(row.ticker,{maxAgeMs:STOP_GUARD_RECOVERY_LEARNING.maximumBookAgeMs}).catch(()=>null);
              const candidate=result?.quote;
              const terminalContradiction=q?.result&&candidate?.result&&lower(q.result)!==lower(candidate.result);
              if(result?.marketFresh===true&&!terminalContradiction)witness=terminalRecoveryWitness(candidate,row.ticker,eventTicker,trigger,Date.now());
            }
            if(!witness)throw Error('sgrl_terminal_receipt_invalid');
            const payout=witness.result==='yes'?100:0;
            const net=recoveryNet(basis,payout);
            observation={observedAtMs:witness.eventAtMs,final:true,finalResult:witness.result,settlementPriceCents:payout,settlementNetCents:net,witness};
          }else if(q){
            await market.ensureFreshBook?.(row.ticker,STOP_GUARD_RECOVERY_LEARNING.maximumBookAgeMs).catch?.(()=>null);
            // Re-read status AFTER book I/O. It can have become terminal.
            const freshQ=market.getQuote?.(row.ticker)||q,book=market.getBook?.(row.ticker),now=Date.now();
            if(finalStatuses.has(lower(freshQ?.status))||freshQ?.result){
              const w=terminalRecoveryWitness(freshQ,row.ticker,eventTicker,trigger,now);
              if(!w)throw Error('sgrl_terminal_receipt_invalid');
              const payout=w.result==='yes'?100:0;
              observation={observedAtMs:w.eventAtMs,final:true,finalResult:w.result,settlementPriceCents:payout,settlementNetCents:recoveryNet(basis,payout),witness:w};
            }else{
              const witness=executableBookWitness(freshQ,book,row.ticker,eventTicker,now);
              if(!witness||witness.bookAtMs<trigger)throw Error('sgrl_book_receipt_invalid');
              // Do not redo economics for a known duplicate or old observation.
              if(witness.bookAtMs>n(state.lastObservedAtMs)){
                const count=basis.trackedCount;
                const exec=market.executableBid?.(row.ticker,count,1);
                if(!exec?.full||n(exec.filled)+1e-9<count||!(evidenceNumber(exec.avgCents)>0&&evidenceNumber(exec.avgCents)<100))throw Error('sgrl_executable_depth_unavailable');
                const bid=Number(exec.avgCents),net=recoveryNet(basis,bid,exec);
                observation={observedAtMs:witness.bookAtMs,fullExecutable:true,executableBidCents:bid,executableNetCents:net,witness,consumedLevels:exec.consumedLevels};
              }
            }
          }else throw Error('sgrl_market_unavailable');
          if(observation&&observation.observedAtMs>trigger+windowMs)throw Error('sgrl_observation_outside_research_window');
          if(observation){
            // A streak started before this evidence format has no stored first
            // receipt. Start a new proof sequence without moving the watermark.
            if(observation.final!==true&&state.firstPositiveAtMs&&state.positiveEvidenceStart?.observedAtMs!==state.firstPositiveAtMs){
              state.firstPositiveAtMs=null;state.positiveConfirmations=0;delete state.positiveEvidenceStart;
            }
            const processedAtMs=Date.now(),next=advanceStopGuardRecoveryState(state,episode,observation,processedAtMs);
            accepted=n(next.lastObservedAtMs)>n(state.lastObservedAtMs)||(!state.trackingComplete&&next.trackingComplete===true);
            if(accepted){
              // Persist only the two observations needed to reproduce the
              // positive streak. Old counters without receipts remain research.
              if(observation.final===true||!next.firstPositiveAtMs)delete next.positiveEvidenceStart;
              else {
                const sample=stopGuardBookSample(observation,basis,processedAtMs);
                if(next.firstPositiveAtMs===observation.observedAtMs){
                  if(sample)next.positiveEvidenceStart=sample;else delete next.positiveEvidenceStart;
                }
                if(next.trackingComplete&&next.recovered===true){
                  if(sample&&next.positiveEvidenceStart?.observedAtMs===next.firstPositiveAtMs){
                    const body={version:STOP_GUARD_RECOVERY_LEARNING.decisionPolicyRevision,systemName:row.system_name,episodeId:row.id,
                      originalEntryId:row.original_entry_id??null,triggerStage:row.trigger_stage,mode:row.mode,ticker:row.ticker,eventTicker,
                      triggerAtMs:trigger,basisHash:basis.basisHash,first:next.positiveEvidenceStart,last:sample};
                    next.recoveryDecisionProof={...body,proofHash:authorityHash(body)};
                  }else delete next.recoveryDecisionProof;
                }
              }
            }
            state=next;
          }
        }catch(error){fail(String(error?.message||error).slice(0,160));}
        const now=Date.now();
        // A timeout without proven terminal outcome is censored, not a negative
        // example. A valid in-window terminal receipt can close it normally.
        if(!state.trackingComplete&&trigger!=null&&now-trigger>=windowMs){state={...state,trackingComplete:true,recovered:false,recoveryAtMs:null,decisionEvidenceEligible:false,completionReason:'research_window_censored',completedAtMs:now};}
        const committed=await this.db.updateStopGuardRecoveryEpisode(row.id,{state,trackingComplete:Boolean(state.trackingComplete),recovered:Boolean(state.recovered),recoveryAtMs:state.recoveryAtMs||null,updatedAtMs:Math.max(now,n(row.updated_at_ms)+1)}, {systemName:this.systemName,triggerAtMs:row.trigger_at_ms,updatedAtMs:row.updated_at_ms,state:row.state});
        if(committed!==true){conflicts++;continue;}
        if(accepted)tracked++;
        if(state.trackingComplete&&!row.tracking_complete){completed++;if(state.recovered)recovered++;}
      }catch(error){
        errors++;
        // If a row cannot even persist its attempt, temporarily move it out of
        // this process's selection. Do not lose it or spin on it forever.
        this.stopGuardResearchRetryAfter.set(lockKey,Date.now()+5000);
        while(this.stopGuardResearchRetryAfter.size>8192)this.stopGuardResearchRetryAfter.delete(this.stopGuardResearchRetryAfter.keys().next().value);
      }
      finally{this.stopGuardRecoveryTrackingLocks.delete(lockKey);}
    }
    return {tracked,completed,recovered,errors,conflicts};
  }

  runResearchAggregation(family,operation,{skippedValue=undefined,force=false}={}){
    const key=String(family),pending=this.researchAggregationPending.get(key);
    if(pending&&!pending.closed){
      this.researchAggregationStats.coalesced++;
      if(force)pending.forceRequested=true;
      return pending.promise;
    }
    // One active promise and one coalesced force bit per family. Force arriving
    // during the generation lookup promotes this pass; after the corpus read
    // starts it owns a further pass, included in the same returned promise.
    const slot={forceRequested:Boolean(force),promise:null,closed:false};
    const run=Promise.resolve().then(async()=>{
      try{
      let result;
      do{
        let forced=slot.forceRequested;slot.forceRequested=false;
        let generation=null;
        if(typeof this.db.researchInputGeneration==='function'){
          this.researchAggregationStats.checks++;
          try{generation=await this.db.researchInputGeneration(this.systemName,key);}
          catch{this.researchAggregationStats.generationErrors++;}
        }
        forced=forced||slot.forceRequested;slot.forceRequested=false;
        const usable=typeof generation==='string'&&generation.length>0;
        if(!forced&&usable&&this.researchInputGenerations.get(key)===generation){
          this.researchAggregationStats.skipped++;result=skippedValue;
        }else{
          // An unsuccessful forced rebuild must not inherit an earlier token
          // that would let the next ordinary retry incorrectly skip its work.
          this.researchInputGenerations.delete(key);
          if(forced)this.researchAggregationStats.forcedRuns++;
          result=await operation();this.researchAggregationStats.runs++;
          // Capture before reading the corpus. Never acknowledge a generation
          // first observed after the rebuild; it may contain newer evidence.
          if(usable)this.researchInputGenerations.set(key,generation);
        }
      }while(slot.forceRequested);
      return result;
      }finally{slot.closed=true;}
    }).finally(()=>{if(this.researchAggregationPending.get(key)===slot)this.researchAggregationPending.delete(key);});
    slot.promise=run;this.researchAggregationPending.set(key,slot);return run;
  }

  aggregateStopGuardProfiles(options={}){
    return this.runResearchAggregation('stop_guard',()=>this._aggregateStopGuardProfiles(),
      {...options,skippedValue:{profiles:0,observations:0,unchanged:true}});
  }

  async _aggregateStopGuardProfiles(){
    if(typeof this.db?.rebuildStopGuardDecisionCorpus!=='function')return {profiles:0,observations:0,publicationUnavailable:true};
    const mode=STOP_GUARD_RECOVERY_LEARNING.decisionEvidenceMode;
    return this.db.rebuildStopGuardDecisionCorpus(this.systemName,mode,
      STOP_GUARD_RECOVERY_LEARNING.decisionPolicyRevision,(readPage,cutoff)=>compileStopGuardDecisionCorpus(this.systemName,readPage,cutoff));
  }

  async stopGuardDecisionProfile(triggerStage,{ticker,title='',conceptName='Unknown',sourceFeeder=null,mode='SIMULATION',entryPriceCents=0,totalDropCents=0,gameMinutes=0,crashBucket:crashBucketOverride=null,minimumObservations=STOP_GUARD_RECOVERY_LEARNING.minimumProfileObservations}={}){
    const sportProfile=await this.classify(ticker,title);const sport=sportProfile.detected_sport_name||'Unknown';
    const crashBucket=crashBucketOverride?String(crashBucketOverride):stopGuardCrashBucket(this.crashState(ticker)||{});
    const keys=stopGuardRecoveryProfileKeys({conceptName,sourceFeeder,sport,entryPriceCents,totalDropCents,gameMinutes,crashBucket});
    if(typeof this.db?.stopGuardProfiles!=='function')return {totalObservations:0,recoveredCount:0,smoothedRecoveryRate:0.5,avgRecoveryTimeMs:0,sport,specificity:'cold_start',entryBand:stopGuardEntryBand(entryPriceCents),dropBucket:stopGuardDropBucket(totalDropCents),gameBucket:stopGuardGameBucket(gameMinutes),crashBucket,confidence:'low',evidenceVersion:STOP_GUARD_RECOVERY_LEARNING.version,decisionEvidenceMode:STOP_GUARD_RECOVERY_LEARNING.decisionEvidenceMode,decisionPolicyRevision:STOP_GUARD_RECOVERY_LEARNING.decisionPolicyRevision};
    // The execution mode identifies financial ownership, not the training corpus.
    // Both guards must read the one authorized causal SIMULATION cohort.
    // Never broaden this read to LIVE-labeled or unqualified historical rows.
    if(!['SIMULATION','LIVE'].includes(mode))throw Error('sgrl1_invalid_execution_mode');
    const rows=await this.db.stopGuardProfiles(this.systemName,{triggerStage,mode:STOP_GUARD_RECOVERY_LEARNING.decisionEvidenceMode,profileKeys:keys.map(k=>k.profileKey)});
    const validRows=rows.filter(r=>{
      const total=Number(r.total_observations),recovered=Number(r.recovered_count),duration=Number(r.avg_time_to_recover_ms);
      return r.system_name===this.systemName&&r.trigger_stage===triggerStage
        &&r.mode===STOP_GUARD_RECOVERY_LEARNING.decisionEvidenceMode
        &&r.total_observations!=null&&r.recovered_count!=null&&r.avg_time_to_recover_ms!=null
        &&keys.some(k=>k.profileKey===r.profile_key)
        &&Number.isSafeInteger(total)&&total>0&&total<=STOP_GUARD_RECOVERY_LEARNING.maximumEpisodes&&Number.isSafeInteger(recovered)&&recovered>=0&&recovered<=total
        &&Number.isFinite(duration)&&duration>=0;
    });
    const byKey=new Map(validRows.map(r=>[String(r.profile_key),r]));
    let chosen=null;
    for(const key of keys){const row=byKey.get(key.profileKey);if(row&&n(row.total_observations)>=minimumObservations){chosen={key,row};break;}}
    if(!chosen){for(const key of keys){const row=byKey.get(key.profileKey);if(row){chosen={key,row};break;}}}
    if(!chosen)return {totalObservations:0,recoveredCount:0,smoothedRecoveryRate:0.5,avgRecoveryTimeMs:0,sport,specificity:'cold_start',entryBand:stopGuardEntryBand(entryPriceCents),dropBucket:stopGuardDropBucket(totalDropCents),gameBucket:stopGuardGameBucket(gameMinutes),crashBucket,confidence:'low',evidenceVersion:STOP_GUARD_RECOVERY_LEARNING.version,decisionEvidenceMode:STOP_GUARD_RECOVERY_LEARNING.decisionEvidenceMode,decisionPolicyRevision:STOP_GUARD_RECOVERY_LEARNING.decisionPolicyRevision};
    const total=n(chosen.row.total_observations),recovered=n(chosen.row.recovered_count);const alpha=ULTIMATE_STOP_GUARD.betaPriorAlpha,beta=ULTIMATE_STOP_GUARD.betaPriorBeta;
    return {totalObservations:total,recoveredCount:recovered,smoothedRecoveryRate:(recovered+alpha)/Math.max(1,total+alpha+beta),avgRecoveryTimeMs:n(chosen.row.avg_time_to_recover_ms),sport,specificity:chosen.key.specificity,entryBand:stopGuardEntryBand(entryPriceCents),dropBucket:stopGuardDropBucket(totalDropCents),gameBucket:stopGuardGameBucket(gameMinutes),crashBucket,confidence:total>=30?'high':total>=minimumObservations?'medium':'low',evidenceVersion:STOP_GUARD_RECOVERY_LEARNING.version,decisionEvidenceMode:STOP_GUARD_RECOVERY_LEARNING.decisionEvidenceMode,decisionPolicyRevision:STOP_GUARD_RECOVERY_LEARNING.decisionPolicyRevision,profileKey:chosen.key.profileKey};
  }

  async stopGuardRecoverySummary(){
    if(typeof this.db?.stopGuardRecoverySummary==='function'){
      const row=await this.db.stopGuardRecoverySummary(this.systemName,STOP_GUARD_RECOVERY_LEARNING.decisionEvidenceMode);
      return {version:STOP_GUARD_RECOVERY_LEARNING.version,role:STOP_GUARD_RECOVERY_LEARNING.role,tracked:n(row?.tracked),complete:n(row?.complete),recovered:n(row?.recovered),causalFromTrigger:n(row?.causal_from_trigger),partialFromUpgrade:n(row?.partial_from_upgrade),decisionEligibleComplete:n(row?.published_observations),decisionEligibleRecovered:n(row?.published_recovered),decisionCandidateComplete:n(row?.decision_eligible_complete),decisionCandidateRecovered:n(row?.decision_eligible_recovered),decisionPublication:row?.publication||null,decisionEvidenceMode:STOP_GUARD_RECOVERY_LEARNING.decisionEvidenceMode,decisionPolicyRevision:STOP_GUARD_RECOVERY_LEARNING.decisionPolicyRevision};
    }
    if(typeof this.db?.stopGuardRecoveryEpisodes!=='function')return {version:STOP_GUARD_RECOVERY_LEARNING.version,tracked:0,complete:0,recovered:0,decisionEvidenceMode:STOP_GUARD_RECOVERY_LEARNING.decisionEvidenceMode};
    const rows=await this.db.stopGuardRecoveryEpisodes(this.systemName,{limit:STOP_GUARD_RECOVERY_LEARNING.maximumEpisodes});
    const causal=rows.filter(r=>String(r.coverage_kind||r.state?.coverageKind||'')==='causal_from_trigger');
    const partial=rows.filter(r=>String(r.coverage_kind||r.state?.coverageKind||'')==='partial_from_upgrade');
    const eligible=causal.filter(r=>verifyStopGuardDecisionEpisode(r,this.systemName).eligible);
    return {version:STOP_GUARD_RECOVERY_LEARNING.version,role:STOP_GUARD_RECOVERY_LEARNING.role,tracked:rows.length,complete:rows.filter(r=>r.tracking_complete).length,recovered:rows.filter(r=>r.tracking_complete&&r.recovered).length,causalFromTrigger:causal.length,partialFromUpgrade:partial.length,decisionEligibleComplete:eligible.filter(r=>r.tracking_complete).length,decisionEligibleRecovered:eligible.filter(r=>r.tracking_complete&&r.recovered).length,decisionEvidenceMode:STOP_GUARD_RECOVERY_LEARNING.decisionEvidenceMode};
  }

  async learnMarketDrops(trackers, quotes) {
    const now = Date.now();
    for (const t of trackers) {
      let h = [];
      try { h = Array.isArray(t.price_history) ? t.price_history : JSON.parse(t.price_history || '[]'); } catch {}
      if (h.length < 2) continue;
      const asks = h.map((x) => Number(x.ask ?? x)).filter((x) => Number.isFinite(x) && x > 0);
      if (asks.length < 2) continue;
      const peak = Math.max(...asks);
      const current = asks.at(-1);
      if (peak < 50 || peak > 95 || peak - current < RECOVERY_MARKET_DROP_CENTS) continue;
      const peakIndex = asks.lastIndexOf(peak);
      const peakTime = Number(h[peakIndex]?.t || t.first_seen_ms || now);
      const key = `MKT:${t.ticker}:${peakTime}`;
      if (this.marketDropKeys.has(key)) continue;
      const existing = typeof this.db.recoveryObservationByOriginalEntryId==='function'
        ? await this.db.recoveryObservationByOriginalEntryId(this.systemName,key)
        : (await this.db.recoveryObservations(this.systemName, { limit:5000 })).find((x) => x.original_entry_id === key);
      if (existing) { rememberBounded(this.marketDropKeys,key,LEARNING_RUNTIME_LIMITS.marketDropKeys); continue; }
      const q = quotes.get(t.ticker);
      if (!q) continue;
      const profile = await this.classify(t.ticker, t.market_title);
      // R17: never let a legacy/pre-GCA tracker timestamp contaminate learned
      // game-time buckets. Unknown clock truth stays in the conservative 0
      // bucket until GCA1 has positively authorized the lower-bound start.
      const gameStart = isConfirmedGameClockState(t.game_clock_state, t.event_ticker || t.ticker) ? Number(t.game_start_time_ms) || 0 : 0;
      const gm = gameStart ? Math.max(0, Math.round((now - gameStart) / 60000)) : 0;
      await this.db.createRecoveryObservation({
        id:`${key}:${randomUUID().slice(0,8)}`, systemName:this.systemName, originalEntryId:key, ticker:t.ticker, conceptName:'MarketObserver',
        sport:profile.detected_sport_name || 'Unknown', entryPriceCents:peak, exitPriceCents:current, dropCents:peak-current,
        gameMinutesAtEntry:gm, exitAtMs:now, prices:[{ t:now, p:current }], troughCents:current, reboundCents:0,
        recovered:false, trackingComplete:false, settled:false, updatedAtMs:now,
      });
      rememberBounded(this.marketDropKeys,key,LEARNING_RUNTIME_LIMITS.marketDropKeys);
    }
  }

  aggregatePatterns(options={}){return this.runResearchAggregation('recovery',()=>this._aggregatePatterns(),options);}

  async _aggregatePatterns() {
    const obs = await this.db.recoveryObservations(this.systemName, { complete:true, limit:5000 });
    const buckets = new Map();
    for (const o of obs) {
      const troughBelow = Number(o.exit_price_cents) - Number(o.trough_cents);
      const key = patternKey(o.sport, Number(o.entry_price_cents), Number(o.drop_cents), Number(o.game_minutes_at_entry), troughBelow);
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(o);
    }
    for (const [key, list] of buckets) {
      const rec = list.filter((x) => x.recovered);
      const [sport, eb, db, gb, tb] = key.split('|');
      await this.db.upsertPattern({
        systemName:this.systemName, patternKey:key, sport, entryBand:eb, dropBucket:db, gameBucket:gb, troughBucket:tb,
        total:list.length, recovered:rec.length, rate:Math.round(rec.length / list.length * 100) / 100,
        avgTrough:Math.round(avg(list.map((x) => Number(x.trough_cents)))),
        avgRebound:Math.round(avg(list.map((x) => Number(x.rebound_cents)))),
        avgTime:Math.round(avg(rec.map((x) => Number(x.time_to_recover_ms)))),
        confidence:list.length >= 15 ? 'high' : list.length >= 5 ? 'medium' : 'low',
      });
    }
  }

  async recoveryRate(ticker, title, entryPrice, drop, gameMinutes, minObs) {
    const p = await this.classify(ticker, title);
    const patterns = await this.db.patterns(this.systemName);
    const matches = patterns.filter((x) => x.sport === (p.detected_sport_name || 'Unknown')
      && x.entry_price_band === entryBand(entryPrice)
      && x.drop_bucket === dropBucket(drop)
      && x.game_minutes_bucket === gameBucket(gameMinutes));
    const total = matches.reduce((s, x) => s + Number(x.total_observations), 0);
    if (total < minObs) return null;
    const recovered = matches.reduce((s, x) => s + Number(x.recovered_count), 0);
    return { recoveryRate:total ? recovered / total : 0, totalObservations:total, confidence:total >= 15 ? 'high' : total >= 5 ? 'medium' : 'low', sport:p.detected_sport_name || 'Unknown' };
  }

  // R41 SGRL1 is the sole historical decision evidence for U-SG1/SLW1.
  // Legacy sag_recovery_patterns remain available to Recovery Hunter/Athena
  // research but cannot authorize a Stop Guard hold or veto a live exit.
  async stopGuardProfile(args = {}) {
    return this.stopGuardDecisionProfile('USG1',{...args,minimumObservations:args.minimumObservations??ULTIMATE_STOP_GUARD.minimumLearningObservations});
  }

  async lossWatchdogProfile(args = {}) {
    return this.stopGuardDecisionProfile('SLW1',{...args,minimumObservations:args.minimumObservations??STOP_LOSS_WATCHDOG.minimumLearningObservations});
  }

  cacheProfitProfile(profile={}){
    const profileKey=String(profile.profile_key||profile.profileKey||'');
    if(!profileKey)return null;
    const row={
      profile_key:profileKey,
      specificity:String(profile.specificity||'global'),
      concept_name:profile.concept_name??profile.conceptName??null,
      source_feeder:profile.source_feeder??profile.sourceFeeder??null,
      sport:profile.sport??null,
      entry_band:profile.entry_band??profile.entryBand??null,
      total_observations:n(profile.total_observations??profile.totalObservations),
      one_tick_pullbacks:n(profile.one_tick_pullbacks??profile.oneTickPullbacks),
      one_tick_recoveries:n(profile.one_tick_recoveries??profile.oneTickRecoveries),
      collapse_count:n(profile.collapse_count??profile.collapseCount),
      avg_peak_capture_rate:n(profile.avg_peak_capture_rate??profile.avgPeakCaptureRate),
      avg_post_exit_regret_rate:n(profile.avg_post_exit_regret_rate??profile.avgPostExitRegretRate),
      recommended_retention_ratio:n(profile.recommended_retention_ratio??profile.recommendedRetentionRatio,PROTECTED_RUNNER_INTELLIGENCE.coldStartRetentionRatio),
      confidence_level:String(profile.confidence_level||profile.confidenceLevel||'low'),
      state:profile.state&&typeof profile.state==='object'?structuredClone(profile.state):{},
      updated_at_ms:n(profile.updated_at_ms??profile.updatedAtMs),
    };
    const prior=this.profitProfilesCache.get(profileKey);
    if(!prior||n(row.updated_at_ms)>=n(prior.updated_at_ms))this.profitProfilesCache.set(profileKey,row);
    return structuredClone(this.profitProfilesCache.get(profileKey));
  }

  profitRetentionProfileCached(entry={}){
    const id=String(entry?.id||'');
    const meta=id?this.profitMeta.get(id):null;
    const deterministic=classifyDeterministic(entry?.ticker||meta?.ticker||'',entry?.marketTitle||'');
    const cohort={
      conceptName:String(meta?.conceptName||entry?.conceptName||'Unknown'),
      sourceFeeder:meta?.sourceFeeder??entry?.sourceFeeder??null,
      sport:String(meta?.sport||deterministic.sportName||'Unknown'),
      entryPriceCents:n(meta?.entryPriceCents,entry?.entryPriceCents),economicPolicyKey:entry.economicPolicyKey||capitalEconomicsKey(entry),
    };
    const cold={version:PROFIT_LEARNING_INTELLIGENCE.version,retentionRatio:PROTECTED_RUNNER_INTELLIGENCE.coldStartRetentionRatio,runnerGivebackCents:PROTECTED_RUNNER_INTELLIGENCE.coldStartRunnerGivebackNetPerContractCents,specificity:'cold_start',totalObservations:0,oneTickPullbacks:0,oneTickRecoveries:0,continuationRate:0.5,collapseRate:0.25,avgPeakCaptureRate:0,avgPostExitRegretRate:0,confidence:'low',promoted:false};
    for(const key of profitLearningProfileKeys(cohort)){
      const row=this.profitProfilesCache.get(key.profileKey);if(!row)continue;
      const total=n(row.total_observations),pull=n(row.one_tick_pullbacks);
      if(total<PROFIT_LEARNING_INTELLIGENCE.minimumProfileObservations||pull<PROFIT_LEARNING_INTELLIGENCE.minimumPullbackObservations)continue;
      const runnerGivebackCents=Math.max(
        PROTECTED_RUNNER_INTELLIGENCE.minimumRunnerGivebackNetPerContractCents,
        Math.min(
          PROTECTED_RUNNER_INTELLIGENCE.maximumRunnerGivebackNetPerContractCents,
          n(row.state?.recommendedRunnerGivebackCents,recommendProfitRunnerGivebackCents({
            totalObservations:total,oneTickPullbacks:pull,oneTickRecoveries:n(row.one_tick_recoveries),
            collapseCount:n(row.collapse_count),avgPostExitRegretRate:n(row.avg_post_exit_regret_rate),
          })),
        ),
      );
      return {version:PROFIT_LEARNING_INTELLIGENCE.version,retentionRatio:Math.max(PROTECTED_RUNNER_INTELLIGENCE.minimumRetentionRatio,Math.min(PROTECTED_RUNNER_INTELLIGENCE.maximumRetentionRatio,n(row.recommended_retention_ratio,PROTECTED_RUNNER_INTELLIGENCE.coldStartRetentionRatio))),runnerGivebackCents,specificity:String(row.specificity||key.specificity),profileKey:key.profileKey,totalObservations:total,oneTickPullbacks:pull,oneTickRecoveries:n(row.one_tick_recoveries),continuationRate:Math.max(0,Math.min(1,n(row.state?.continuationRate,(n(row.one_tick_recoveries)+2)/(pull+4)))),collapseRate:Math.max(0,Math.min(1,n(row.state?.collapseRate,(n(row.collapse_count)+1)/(total+2)))),avgPeakCaptureRate:n(row.avg_peak_capture_rate),avgPostExitRegretRate:n(row.avg_post_exit_regret_rate),confidence:String(row.confidence_level||'medium'),promoted:true};
    }
    return cold;
  }

  profitLearningState(entryId){const id=String(entryId||'');const s=this.profitStates.get(id);if(s)return structuredClone(s);return this.completedProfitIds.has(id)?{version:PROFIT_LEARNING_INTELLIGENCE.version,phase:'COMPLETE',trackingComplete:true,resident:false}:null;}

  async ensureProfitLearningMeta(entry){
    const id=String(entry?.id||'');if(!id)return null;
    let meta=this.profitMeta.get(id);
    if(meta)return meta;
    let sport='Unknown';
    try{sport=(await this.classify(entry.ticker,entry.marketTitle||'')).detected_sport_name||'Unknown';}catch{}
    meta={id,systemName:this.systemName,ticker:String(entry.ticker||''),eventTicker:String(entry.eventTicker||entry.ticker||''),conceptName:String(entry.conceptName||'Unknown'),sourceFeeder:entry.sourceFeeder||null,sport,entryPriceCents:n(entry.entryPriceCents),originalCount:n(entry.count),openedAtMs:n(entry.openedAtMs,Date.now()),closedAtMs:entry.closedAtMs==null?null:n(entry.closedAtMs)};
    this.profitMeta.set(id,meta);return meta;
  }

  hydrateProfitLearningRow(row){
    if(!row?.id||!row.state||typeof row.state!=='object'
      ||row.state.version!==PROFIT_LEARNING_INTELLIGENCE.version)return false;
    const id=String(row.id),state=this.profitLearningDetails
      ?resumeDetailedProfitLearningState(row.state,Date.now())
      :compactProfitLearningState(row.state,{legacyDetailIsDurable:true});
    this.profitStates.set(id,state);
    this.profitMeta.set(id,{
      id,systemName:this.systemName,ticker:String(row.ticker||''),eventTicker:String(row.event_ticker||row.ticker||''),conceptName:String(row.concept_name||'Unknown'),
      sourceFeeder:row.source_feeder||null,sport:String(row.sport||'Unknown'),entryPriceCents:n(row.entry_price_cents),originalCount:n(row.original_count),openedAtMs:n(row.opened_at_ms),closedAtMs:row.closed_at_ms==null?null:n(row.closed_at_ms),
    });
    this.profitLastPersistMs.set(id,n(row.updated_at_ms));return true;
  }

  releaseProfitLearningRuntime(id){
    this.profitObservationEntries.delete(id);this.profitObservationRevision.delete(id);
    this.profitObservationDirty.delete(id);this.profitObservationForce.delete(id);this.profitObservationErrors.delete(id);
    this.profitObservationDue.delete(id);this.profitObservationRetryAtMs.delete(id);this.profitLifecycleNeedsRefresh.delete(id);
    this.profitStates.delete(id);this.profitMeta.delete(id);this.profitLastPersistMs.delete(id);
  }

  async restoreProfitLifecycleOwnership(entry){
    if(typeof this.db.profitEpisode!=='function')return false;
    const id=String(entry?.id||'');
    // A bounded startup/completion cache is not proof that a durable episode
    // does not exist. A failed lookup must not turn old evidence into zeroes.
    const row=await this.db.profitEpisode(id,{compact:!this.profitLearningDetails});
    if(!row)return false;
    if(String(row.id)!==id||String(row.system_name)!==this.systemName||String(row.ticker)!==String(entry.ticker))
      throw new Error('profit_episode_restore_identity_mismatch');
    if(row.tracking_complete===true||String(row.tracking_complete)==='true'){
      rememberBounded(this.completedProfitIds,id,LEARNING_RUNTIME_LIMITS.completedProfitIds);
      this.profitLifecycleRevision.set(id,n(this.profitLifecycleRevision.get(id))+1);
      this.profitObservationDirty.delete(id);this.profitObservationForce.delete(id);this.profitObservationDue.delete(id);
      // Existing ordinary work cannot overwrite a complete DB row. Fence its
      // callback and let ownership settle before releasing resident references.
      await this.profitObservationWriter.idle(id);
      await this.profitPersistenceActive.get(id)?.catch(()=>{});
      this.releaseProfitLearningRuntime(id);this.requestProfitProfileRebuild();return true;
    }
    if(!this.profitStates.has(id)&&!this.hydrateProfitLearningRow(row))throw new Error('profit_episode_restore_state_invalid');
    return false;
  }

  createProfitLearningState(entry,sport='Unknown',now=Date.now()){
    return initialProfitLearningState(entry,sport,now,this.profitLearningDetails);
  }

  profitLearningStatus(entryId){
    const id=String(entryId||''),state=this.profitStates.get(id);
    if(state)return {version:state.version,phase:state.phase,trackingComplete:Boolean(state.trackingComplete),
      lastObservedAtMs:state.lastObservedAtMs??null,storageRevision:state.storageRevision||null};
    return this.completedProfitIds.has(id)?{version:PROFIT_LEARNING_INTELLIGENCE.version,
      phase:'COMPLETE',trackingComplete:true,resident:false}:null;
  }

  async persistProfitLearning(entry,state,{force=false,trackingComplete=null,expectedLifecycleRevision=null,meta:knownMeta=null}={}){
    if(typeof this.db.upsertProfitEpisode!=='function')return false;
    const id=String(entry?.id||'');if(!id)return false;
    // All writes for an episode, including lifecycle writes outside the
    // observation lane, commit in call order. This map retains active work only.
    const previous=this.profitPersistenceActive.get(id);
    const write=async()=>{
      const meta=knownMeta||await this.ensureProfitLearningMeta(entry);if(!meta)return false;
      if(expectedLifecycleRevision!=null&&n(this.profitLifecycleRevision.get(id))!==expectedLifecycleRevision)return false;
      const complete=trackingComplete==null?Boolean(state.trackingComplete):Boolean(trackingComplete);
      if(this.completedProfitIds.has(id)&&!complete)return false;
      const now=Date.now(),last=n(this.profitLastPersistMs.get(id));
      if(!force&&this.profitLastPersistMs.has(id)&&now-last<PROFIT_LEARNING_INTELLIGENCE.persistenceIntervalMs){
        this.profitObservationStats.writerEligibilitySkipped++;return false;
      }
      const snapshot=structuredClone(state);this.profitObservationStats.snapshots++;
      const result=await this.db.upsertProfitEpisode({...meta,closedAtMs:entry.closedAtMs??meta.closedAtMs,
        trackingComplete:complete,state:snapshot,updatedAtMs:now,allowCompletedCorrection:false});
      // PostgreSQL may reject stale or completed-episode updates. Such a
      // rejection is not a durable acknowledgement, even if the query resolves.
      if(result?.persisted===false)return false;
      this.profitLastPersistMs.set(id,now);this.profitObservationStats.persisted++;
      if(force)this.profitObservationStats.forced++;
      return true;
    };
    const run=(previous?previous.catch(()=>{}).then(write):Promise.resolve().then(write));
    this.profitPersistenceActive.set(id,run);
    try{return await run;}
    finally{if(this.profitPersistenceActive.get(id)===run)this.profitPersistenceActive.delete(id);}
  }

  // Every accepted observation still advances the exact operational reducer.
  // Only research detail and ineligible persistence work are omitted.
  bufferProfitObservation(entry,observation={}){
    const id=String(entry?.id||'');if(!id)return false;
    const old=this.profitStates.get(id);
    if(this.completedProfitIds.has(id)||this.profitLifecyclePending.has(id)
      ||old?.trackingComplete||old?.phase==='POST_EXIT_TRACKING')return false;
    const compact=profitLearningEntry(entry),sport=this.profitMeta.get(id)?.sport||old?.cohort?.sport||'Unknown';
    const prior=old||this.createProfitLearningState(compact,sport,Date.now());
    const prevPeak=n(prior.maxExecutableNetCents),prevPullbacks=n(prior.oneTickPullbackCount),prevRecoveries=n(prior.oneTickRecoveryCount);
    const next=advanceProfitLearningStateCore(prior,compact,{...observation,sport},Date.now(),false,this.profitLearningDetails);
    this.profitStates.set(id,next);this.profitObservationEntries.set(id,compact);
    this.profitObservationRevision.set(id,(this.profitObservationRevision.get(id)||0)+1);
    if(n(next.maxExecutableNetCents)!==prevPeak||n(next.oneTickPullbackCount)!==prevPullbacks||n(next.oneTickRecoveryCount)!==prevRecoveries){
      this.profitObservationForce.add(id);this.profitObservationRetryAtMs.delete(id);
    }
    this.profitObservationStats.observations++;
    this.profitObservationDirty.add(id);this.scheduleProfitObservation(id);return true;
  }

  profitObservationEligibleAt(id,now=Date.now()){
    const retry=n(this.profitObservationRetryAtMs.get(id));
    const ordinary=this.profitObservationForce.has(id)||!this.profitLastPersistMs.has(id)
      ?now:n(this.profitLastPersistMs.get(id))+PROFIT_LEARNING_INTELLIGENCE.persistenceIntervalMs;
    return Math.max(ordinary,retry);
  }

  deferProfitObservation(id,atMs){
    if(this.profitObservationSchedulingClosed)return;
    this.profitObservationDue.set(id,atMs);
    this.profitObservationStats.maxDueKeys=Math.max(this.profitObservationStats.maxDueKeys,this.profitObservationDue.size);
    this.armProfitObservationDeadline(atMs);
  }

  armProfitObservationDeadline(atMs=null){
    if(this.profitObservationSchedulingClosed)return;
    let next=atMs==null?Infinity:atMs;
    if(atMs==null)for(const due of this.profitObservationDue.values())if(due<next)next=due;
    if(!Number.isFinite(next)){if(this.profitObservationTimer)clearTimeout(this.profitObservationTimer);
      this.profitObservationTimer=null;this.profitObservationTimerAtMs=0;return;}
    if(this.profitObservationTimer&&this.profitObservationTimerAtMs<=next)return;
    if(this.profitObservationTimer)clearTimeout(this.profitObservationTimer);
    this.profitObservationTimerAtMs=next;
    this.profitObservationTimer=setTimeout(()=>{
      this.profitObservationTimer=null;this.profitObservationTimerAtMs=0;
      if(this.profitObservationSchedulingClosed)return;
      this.profitObservationStats.deadlineWakes++;
      const now=Date.now();
      for(const [id,due] of this.profitObservationDue){
        if(due>now)continue;this.profitObservationDue.delete(id);this.scheduleProfitObservation(id);
      }
      this.armProfitObservationDeadline();
    },Math.max(1,Math.min(2_147_483_647,next-Date.now())));
    this.profitObservationTimer.unref?.();
  }

  closeProfitObservationScheduling(){
    this.profitObservationSchedulingClosed=true;
    if(this.profitObservationTimer)clearTimeout(this.profitObservationTimer);
    this.profitObservationTimer=null;this.profitObservationTimerAtMs=0;this.profitObservationDue.clear();
  }

  scheduleProfitObservation(id){
    id=String(id);
    if(!this.profitObservationDirty.has(id)){this.profitObservationDue.delete(id);return false;}
    const entry=this.profitObservationEntries.get(id),state=this.profitStates.get(id);
    if(!entry||!state||state.trackingComplete||state.phase==='POST_EXIT_TRACKING')return false;
    if(this.profitObservationWriter.active.has(id)||this.profitObservationWriter.pending.has(id))return false;
    const now=Date.now(),eligible=this.profitObservationEligibleAt(id,now);
    if(eligible>now){this.profitObservationStats.eligibilitySkipped++;this.deferProfitObservation(id,eligible);return false;}
    if(this.profitObservationSchedulingClosed&&!this.profitObservationForce.has(id))return false;
    this.profitObservationDue.delete(id);
    const lifecycleRevision=n(this.profitLifecycleRevision.get(id));
    return this.profitObservationWriter.enqueue(id,async()=>{
      if(!this.profitObservationDirty.has(id)||n(this.profitLifecycleRevision.get(id))!==lifecycleRevision)return;
      const now=Date.now(),eligible=this.profitObservationEligibleAt(id,now);
      if(eligible>now){this.profitObservationStats.writerEligibilitySkipped++;this.deferProfitObservation(id,eligible);return;}
      const entry=this.profitObservationEntries.get(id);if(!entry)throw new Error('profit_observation_entry_missing');
      const meta=await this.ensureProfitLearningMeta(entry);if(!meta)throw new Error('profit_observation_metadata_missing');
      if(n(this.profitLifecycleRevision.get(id))!==lifecycleRevision)return;
      const state=this.profitStates.get(id);if(!state||state.trackingComplete||state.phase==='POST_EXIT_TRACKING')return;
      // Metadata retrieval can overlap another write. Check eligibility before
      // snapshot allocation as well as inside the actual serial writer.
      const afterMeta=Date.now(),next=this.profitObservationEligibleAt(id,afterMeta);
      if(next>afterMeta){this.profitObservationStats.writerEligibilitySkipped++;this.deferProfitObservation(id,next);return;}
      state.cohort={...state.cohort,sport:meta.sport};
      const revision=this.profitObservationRevision.get(id),force=this.profitObservationForce.has(id);
      const persisted=await this.persistProfitLearning(entry,state,{force,expectedLifecycleRevision:lifecycleRevision,meta});
      if(persisted&&this.profitObservationRevision.get(id)===revision){
        this.profitObservationDirty.delete(id);this.profitObservationForce.delete(id);this.profitObservationErrors.delete(id);
        this.profitObservationRetryAtMs.delete(id);this.profitObservationDue.delete(id);
      }else if(!persisted&&n(this.profitLifecycleRevision.get(id))===lifecycleRevision
        &&this.profitObservationEligibleAt(id,Date.now())<=Date.now()){
        throw new Error('profit_observation_persistence_unconfirmed');
      }
    });
  }

  retryProfitObservations(){
    if(this.profitRebuildDirty&&!this.profitRebuildPromise)this.requestProfitProfileRebuild();
    for(const id of this.profitObservationDirty)this.scheduleProfitObservation(id);
    this.armProfitObservationDeadline();
  }

  async flushProfitObservation(id,timeoutMs=2000){
    id=String(id);
    if(this.profitObservationDirty.has(id)){this.profitObservationForce.add(id);this.profitObservationRetryAtMs.delete(id);}
    this.scheduleProfitObservation(id);
    const done=await deadline(this.profitObservationWriter.idle(id).then(()=>true),timeoutMs,false);
    return done&&!this.profitObservationErrors.has(id)&&!this.profitObservationDirty.has(id);
  }

  async flushProfitObservations(timeoutMs=2000){
    for(const id of this.profitObservationDirty){this.profitObservationForce.add(id);this.profitObservationRetryAtMs.delete(id);this.scheduleProfitObservation(id);}
    const done=await this.profitObservationWriter.flush(timeoutMs);
    return done&&this.profitObservationErrors.size===0&&this.profitObservationDirty.size===0;
  }

  async observeProfitOpportunity(entry,observation={}){
    const id=String(entry?.id||'');if(!id)return null;
    if(this.completedProfitIds.has(id)||this.profitLifecyclePending.has(id))return this.profitLearningState(id);
    const meta=await this.ensureProfitLearningMeta(entry);if(!meta)return null;
    this.bufferProfitObservation(entry,{...observation,sport:meta.sport});
    await this.profitObservationWriter.idle(id);
    return this.profitLearningState(id);
  }

  runProfitLifecycle(entry,operation){
    const id=String(entry?.id||'');if(!id)return Promise.resolve(null);
    const previous=this.profitLifecyclePending.get(id);
    const run=(previous?previous.catch(()=>{}):Promise.resolve()).then(async()=>{
      try{
      if(this.completedProfitIds.has(id))return this.profitLearningState(id);
      if(!this.profitStates.has(id)||!this.profitLastPersistMs.has(id)
        ||this.profitLifecycleNeedsRefresh.has(id)||this.profitObservationErrors.has(id)){
        if(await this.restoreProfitLifecycleOwnership(entry))return this.profitLearningState(id);
        this.profitLifecycleNeedsRefresh.delete(id);
      }
      if(!await this.flushProfitObservation(id,0))throw new Error('profit_observation_persistence_unconfirmed');
      this.profitLifecycleRevision.set(id,n(this.profitLifecycleRevision.get(id))+1);
      return await operation();
      }catch(error){
        if(this.profitStates.has(id)||this.profitObservationDirty.has(id))this.profitLifecycleNeedsRefresh.add(id);
        throw error;
      }
    });
    this.profitLifecyclePending.set(id,run);
    return run.finally(()=>{
      if(this.profitLifecyclePending.get(id)===run)this.profitLifecyclePending.delete(id);
      if(this.completedProfitIds.has(id))this.profitLifecycleRevision.delete(id);
    });
  }

  markProfitExit(entry,options={}){return this.runProfitLifecycle(entry,()=>this._markProfitExit(entry,options));}

  async _markProfitExit(entry,{realizedNetCents=null,exitVwapCents=null,closedAtMs=null,closeReason=null}={}){
    const id=String(entry?.id||'');if(!id)return null;
    const meta=await this.ensureProfitLearningMeta(entry);if(!meta)return null;
    const prior=this.profitStates.get(id)||this.createProfitLearningState(entry,meta.sport,Date.now());
    const state={...prior,phase:'POST_EXIT_TRACKING',actualRealizedNetCents:realizedNetCents==null?n(entry.pnlCents):n(realizedNetCents),actualExitVwapCents:exitVwapCents==null?(entry.exitPriceCents==null?null:n(entry.exitPriceCents)):n(exitVwapCents),actualExitAtMs:n(closedAtMs,entry.closedAtMs||Date.now()),closeReason:String(closeReason||entry.closeReason||''),trackingComplete:false,lastObservedAtMs:Date.now()};
    this.profitStates.set(id,state);meta.closedAtMs=state.actualExitAtMs;this.profitMeta.set(id,meta);
    if(!await this.persistProfitLearning({...entry,closedAtMs:state.actualExitAtMs},state,{force:true})){
      if(await this.restoreProfitLifecycleOwnership(entry))return this.profitLearningState(id);
      throw new Error('profit_exit_persistence_unconfirmed');
    }
    return structuredClone(state);
  }

  observeProfitPostExit(entry,options={}){return this.runProfitLifecycle(entry,()=>this._observeProfitPostExit(entry,options));}

  async _observeProfitPostExit(entry,{executableBidCents=null,executableNetCents=null,observedAtMs=Date.now(),finalResult=null,terminalNetCents=null}={}){
    const id=String(entry?.id||'');if(!id)return null;
    const meta=await this.ensureProfitLearningMeta(entry);if(!meta)return null;
    const prior=this.profitStates.get(id)||this.createProfitLearningState(entry,meta.sport,Date.now());
    const state={...prior,phase:'POST_EXIT_TRACKING',lastObservedAtMs:observedAtMs};
    if(Number.isFinite(Number(executableNetCents))&&Number.isFinite(Number(executableBidCents))){
      if(state.postExitMaxExecutableNetCents==null||n(executableNetCents)>n(state.postExitMaxExecutableNetCents)+1e-9){state.postExitMaxExecutableNetCents=n(executableNetCents);state.postExitMaxExecutableBidCents=n(executableBidCents);state.postExitMaxAtMs=observedAtMs;}
      if(state.postExitMinExecutableNetCents==null||n(executableNetCents)<n(state.postExitMinExecutableNetCents)-1e-9){state.postExitMinExecutableNetCents=n(executableNetCents);state.postExitMinExecutableBidCents=n(executableBidCents);state.postExitMinAtMs=observedAtMs;}
    }
    if(finalResult!=null)state.finalResult=String(finalResult||'').toLowerCase()||null;
    if(terminalNetCents!=null&&Number.isFinite(Number(terminalNetCents)))state.terminalNetCents=n(terminalNetCents);
    this.profitStates.set(id,state);const persisted=await this.persistProfitLearning(entry,state,{force:Boolean(finalResult)});
    if(finalResult&&!persisted){
      if(await this.restoreProfitLifecycleOwnership(entry))return this.profitLearningState(id);
      throw new Error('profit_terminal_persistence_unconfirmed');
    }
    return structuredClone(state);
  }

  finalizeProfitLearning(entry,options={}){return this.runProfitLifecycle(entry,()=>this._finalizeProfitLearning(entry,options));}

  async _finalizeProfitLearning(entry,{finalResult=null,terminalNetCents=null,reason='research_window_complete'}={}){
    const id=String(entry?.id||'');if(!id)return null;
    const meta=await this.ensureProfitLearningMeta(entry);if(!meta)return null;
    const prior=this.profitStates.get(id)||this.createProfitLearningState(entry,meta.sport,Date.now());
    const state={...prior,phase:'COMPLETE',trackingComplete:true,completedAtMs:Date.now(),completionReason:reason,finalResult:finalResult==null?prior.finalResult:(String(finalResult||'').toLowerCase()||null),terminalNetCents:terminalNetCents==null?prior.terminalNetCents:n(terminalNetCents)};
    if(state.actualRealizedNetCents==null)state.actualRealizedNetCents=n(entry.pnlCents);
    if(state.actualExitAtMs==null)state.actualExitAtMs=n(entry.closedAtMs,Date.now());
    if(this.profitLearningDetails&&Number.isFinite(Number(state.terminalNetCents))){
      const terminal=n(state.terminalNetCents),shadow={...(state.shadow||{})};
      for(const [name,priorShadow] of Object.entries(shadow)){
        const harvestedFraction=Math.max(0,Math.min(1,n(priorShadow?.harvestedFraction)));
        const runnerFraction=Math.max(0,1-harvestedFraction);
        shadow[name]={...priorShadow,runnerFraction,terminalRunnerNetCents:runnerFraction*terminal,finalCounterfactualNetCents:n(priorShadow?.harvestedNetCents)+runnerFraction*terminal};
      }
      state.shadow=shadow;
    }
    // Publish completion only after its durable write. Failed finalization
    // remains retryable, rather than leaving a falsely COMPLETE resident state.
    if(!await this.persistProfitLearning({...entry,closedAtMs:state.actualExitAtMs},state,{force:true,trackingComplete:true})){
      if(await this.restoreProfitLifecycleOwnership(entry))return this.profitLearningState(id);
      throw new Error('profit_finalization_persistence_unconfirmed');
    }
    rememberBounded(this.completedProfitIds,id,LEARNING_RUNTIME_LIMITS.completedProfitIds);
    this.releaseProfitLearningRuntime(id);
    // Aggregate from durable episodes. A burst of closes must NOT attach one
    // waiter/entry snapshot per close to an indefinitely busy global rebuild.
    this.requestProfitProfileRebuild();
    return structuredClone(state);
  }

  requestProfitProfileRebuild(){
    this.profitRebuildDirty=true;
    if(this.profitRebuildPromise){this.profitRebuildStats.requested++;this.profitRebuildStats.coalesced++;return false;}
    void this.rebuildProfitProfiles().catch(error=>{this.profitRebuildStats.lastError=String(error?.message||error).slice(0,300);});
    return true;
  }

  async flushProfitProfileRebuild(timeoutMs=2000){
    if(this.profitRebuildDirty&&!this.profitRebuildPromise)this.requestProfitProfileRebuild();
    if(!this.profitRebuildPromise)return !this.profitRebuildDirty;
    return deadline(this.profitRebuildPromise.then(()=>true,()=>false),timeoutMs,false);
  }

  rebuildProfitProfiles(){
    this.profitRebuildStats.requested++;this.profitRebuildDirty=true;
    if(this.profitRebuildPromise){this.profitRebuildStats.coalesced++;return this.profitRebuildPromise;}
    const run=(async()=>{let result=[];
      // Calls arriving during a read request one further read, so a just-
      // completed episode is not omitted from the final profile refresh.
      while(this.profitRebuildDirty){this.profitRebuildDirty=false;
        const started=Date.now();this.profitRebuildStats.active++;this.profitRebuildStats.maxActive=Math.max(this.profitRebuildStats.maxActive,this.profitRebuildStats.active);
        try{result=await this._rebuildProfitProfiles();this.profitRebuildStats.runs++;this.profitRebuildStats.lastError=null;}
        catch(error){this.profitRebuildDirty=true;this.profitRebuildStats.failures=(this.profitRebuildStats.failures||0)+1;throw error;}
        finally{this.profitRebuildStats.active--;this.profitRebuildStats.lastMs=Date.now()-started;}
      }return result;
    })().finally(()=>{if(this.profitRebuildPromise===run)this.profitRebuildPromise=null;});
    this.profitRebuildPromise=run;return run;
  }

  _rebuildProfitProfiles(options={}){return this.runResearchAggregation('profit',()=>this._rebuildProfitProfilesFromRows(),{...options,skippedValue:[]});}

  async _rebuildProfitProfilesFromRows(){
    if(typeof this.db.profitEpisodes!=='function'||typeof this.db.upsertProfitProfile!=='function')return [];
    const rows=typeof this.db.profitProfileEpisodes==='function'
      ?await this.db.profitProfileEpisodes(this.systemName,{limit:10000})
      :await this.db.profitEpisodes(this.systemName,{complete:true,limit:10000});
    this.profitRebuildStats.lastRows=rows.length;
    const buckets=new Map();
    for(const row of rows||[]){
      const state=row?.state&&typeof row.state==='object'?row.state:{};
      if(state.version!==PROFIT_LEARNING_INTELLIGENCE.version)continue;
      const keys=profitLearningProfileKeys({conceptName:row.concept_name,sourceFeeder:row.source_feeder,sport:row.sport,entryPriceCents:row.entry_price_cents,economicPolicyKey:state.economicPolicyKey||'LEGACY_UNSEPARATED'});
      const m=profitEpisodeMetrics(state);
      for(const key of keys){if(!buckets.has(key.profileKey))buckets.set(key.profileKey,{key,metrics:[]});buckets.get(key.profileKey).metrics.push(m);}
    }
    const out=[];
    for(const {key,metrics} of buckets.values()){
      const total=metrics.length,pull=metrics.reduce((a,x)=>a+x.oneTickPullbacks,0),recover=metrics.reduce((a,x)=>a+x.oneTickRecoveries,0),collapse=metrics.reduce((a,x)=>a+x.collapse,0);
      const capture=avg(metrics.map(x=>x.peakCaptureRate).filter(Number.isFinite));
      const regret=avg(metrics.map(x=>x.postExitRegretRate).filter(Number.isFinite));
      const ratio=recommendProfitRetentionRatio({totalObservations:total,oneTickPullbacks:pull,oneTickRecoveries:recover,collapseCount:collapse,avgPostExitRegretRate:regret});
      const runnerGivebackCents=recommendProfitRunnerGivebackCents({totalObservations:total,oneTickPullbacks:pull,oneTickRecoveries:recover,collapseCount:collapse,avgPostExitRegretRate:regret});
      const p={systemName:this.systemName,profileKey:key.profileKey,specificity:key.specificity,conceptName:key.conceptName,sourceFeeder:key.sourceFeeder,sport:key.sport,entryBand:key.entryBand,totalObservations:total,oneTickPullbacks:pull,oneTickRecoveries:recover,collapseCount:collapse,avgPeakCaptureRate:capture,avgPostExitRegretRate:regret,recommendedRetentionRatio:ratio,confidenceLevel:total>=30?'high':total>=PROFIT_LEARNING_INTELLIGENCE.minimumProfileObservations?'medium':'low',state:{version:PROFIT_LEARNING_INTELLIGENCE.version,continuationRate:(recover+2)/(pull+4),collapseRate:(collapse+1)/(total+2),recommendedRunnerGivebackCents:runnerGivebackCents},updatedAtMs:Date.now()};
      await this.db.upsertProfitProfile(p);this.cacheProfitProfile(p);out.push(p);
    }
    return out;
  }

  async profitRetentionProfile(entry){
    await this.ensureProfitLearningMeta(entry).catch(()=>null);
    return this.profitRetentionProfileCached(entry);
  }

  profitLearningSummary(){
    const states=[...this.profitStates.values()];
    const residentComplete=states.filter(x=>x.trackingComplete).length;
    return {version:PROFIT_LEARNING_INTELLIGENCE.version,tracked:states.length+this.completedProfitIds.size,complete:residentComplete+this.completedProfitIds.size,postExitTracking:states.filter(x=>x.phase==='POST_EXIT_TRACKING').length,active:states.filter(x=>!x.trackingComplete&&x.phase!=='POST_EXIT_TRACKING').length,residentStates:states.length,completedReferenceCache:this.completedProfitIds.size};
  }

  async learnDurations(quotes) {
    const now = Date.now();
    for (const q of quotes.values()) {
      if (!q.result || q.occurrenceTimeMs <= 0 || !['determined','finalized'].includes(q.status)) continue;
      if (this.durationRecorded.has(q.ticker)) continue;
      const d = now - q.occurrenceTimeMs;
      if (d <= 0 || d > 24 * 3600000) continue;
      const prefix = prefixForTicker(q.ticker);
      await this.classify(q.ticker, q.title);
      if(typeof this.db.recordSportDurationOnce==='function')await this.db.recordSportDurationOnce(this.systemName,q.ticker,prefix,d);
      else await this.db.recordSportDuration(prefix, d);
      rememberBounded(this.durationRecorded,q.ticker,LEARNING_RUNTIME_LIMITS.durationRecorded);
    }
  }
}
