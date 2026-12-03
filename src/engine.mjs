import {CosmoAggregateRead,cosmoBookKey,inCosmoBook,operatorViewKey} from './cosmoContinuity.mjs';
import {isAthenaCapitalEntry,isAthenaCapitalNetLossCandidate} from './doctrine.mjs';
import {capitalStoredEntryFee,capitalExitFee} from './capitalEconomicContinuity.mjs';
import { liveArmingReconciliationDecision } from './liveArmingDecision.mjs';
import { reconciliationFailureEvidence } from './reconciliationFailureEvidence.mjs';
import {R17_GOLDEN_CAPITAL_CONCEPTS} from './doctrine.mjs';
import { auroraStopWindowView } from './profitGuard.mjs';
import {financialHistoryState,unresolvedFundedCapital} from './executionReporting.mjs';
import {hasKnownZeroLiveEntryFee,liveRecoveryCollateralRequirement} from './executionEconomics.mjs';
import {createQ17LiveCashWitness,q17LiveOwnedPositionDisposition} from './q17LiveCapitalAdmissibility.mjs';
import {OperationalMonitor,QueueBudget,BoundedCoalescingQueue,scopeKey,validateBalance,validateRestingOrders,ownOrderIssues} from './operationalSafety.mjs';
import {qualifiedGoldSaintLiveAdmission} from './liveQualifiedAdmission.mjs';



import {deliverOperationalAlert,alertWebhookConfigured} from './operationalWatchdog.mjs';
import {randomUUID} from 'node:crypto';
import {MemoryTelemetry,MEMORY_REPAIR_VERSION} from './runtimeMemory.mjs';
import {GOLDEN_SAINTS,applyGoldenSaintCardPatch} from './goldenSaintCards.mjs';
import {GoldenSaintRuntime} from './goldenSaintExecution.mjs';
import {r17CardFingerprintCacheSnapshot} from './goldenSaintDomain.mjs';
import {TradingLiveness,BoundedDiagnosticReporter} from './tradingLiveness.mjs';
import {athenaStarlightTriggerConfig,athenaStarlightTriggerDecision,ATHENA_STARLIGHT_TRIGGER_VERSION} from './athenaStarlightTrigger.mjs';
import {BUILD_INFO,authorityHash} from './authority.mjs';
import {createGreatHornCapitalEntry} from './greatHornSimCapital.mjs';
import {greatHornSeatPlan} from './greatHornRecovery.mjs';
import {dispatchGreatHornLiveIntent} from './q17LiveRecoveryAdapter.mjs';
import {runGreatHornSequentialSeats,greatHornAskDepth} from './greatHornSeatScheduler.mjs';
import {prepareGreatHornExecutionBook} from './greatHornExecutionBook.mjs';
import {crystalWallRecoverySeatPlan} from './crystalWallRecovery.mjs';
import {createCrystalWallCapitalEntry} from './crystalWallSimCapital.mjs';
import {dispatchCrystalWallLiveIntent} from './q17LiveRecoveryAdapter.mjs';
import {runGreatHornSequentialSeats as runCrystalWallSequentialSeats,greatHornAskDepth as crystalWallRecoveryAskDepth} from './greatHornSeatScheduler.mjs';
import {prepareGreatHornExecutionBook as prepareCrystalWallExecutionBook} from './greatHornExecutionBook.mjs';
import {sagittariusArrowSeatPlan} from './sagittariusArrowRecovery.mjs';
import {createSagittariusArrowCapitalEntry} from './sagittariusArrowSimCapital.mjs';
import {dispatchSagittariusArrowLiveIntent} from './q17LiveRecoveryAdapter.mjs';
import {runGreatHornSequentialSeats as runSagittariusArrowSequentialSeats,greatHornAskDepth as sagittariusArrowAskDepth} from './greatHornSeatScheduler.mjs';
import {prepareSagittariusArrowExecutionBook} from './sagittariusArrowExecutionBook.mjs';
import {scarletNeedleCapitalSeatPlan} from './scarletNeedleCapitalRecovery.mjs';
import {createScarletNeedleCapitalCapitalEntry} from './scarletNeedleCapitalSimCapital.mjs';
import {dispatchScarletNeedleCapitalLiveIntent} from './q17LiveRecoveryAdapter.mjs';
import {runGreatHornSequentialSeats as runScarletNeedleCapitalSequentialSeats,greatHornAskDepth as scarletNeedleCapitalAskDepth} from './greatHornSeatScheduler.mjs';
import {prepareGreatHornExecutionBook as prepareScarletNeedleCapitalExecutionBook} from './greatHornExecutionBook.mjs';
import {pegasusRyuSeiKenCapitalSeatPlan} from './pegasusRyuSeiKenCapitalRecovery.mjs';
import {createPegasusRyuSeiKenCapitalCapitalEntry} from './pegasusRyuSeiKenCapitalSimCapital.mjs';
import {dispatchPegasusRyuSeiKenCapitalLiveIntent} from './q17LiveRecoveryAdapter.mjs';
import {runGreatHornSequentialSeats as runPegasusRyuSeiKenCapitalSequentialSeats,greatHornAskDepth as pegasusRyuSeiKenCapitalAskDepth} from './greatHornSeatScheduler.mjs';
import {prepareGreatHornExecutionBook as preparePegasusRyuSeiKenCapitalExecutionBook} from './greatHornExecutionBook.mjs';
import {STARLIGHT_SHADOW_VERSION} from './shadowStarlight.mjs';
import {STARLIGHT_CAPITAL_VERSION,starlightNoSendRetryGeneration,starlightLocalNoSendProof,starlightCapitalSeatFunded} from './starlightCapital.mjs';
import {modelCloneCertifiedLocalNoSend,modelCloneCapitalId,MODEL_CLONE_CAPITAL_VERSION,MODEL_CLONE_MAX_RETRY_GENERATION} from './modelCloneCapital.mjs';
import {verifiedLiveCapitalParentEntryFill} from './liveParentEntryProof.mjs';
import {independentSeatState} from './independentRecoveryLifecycle.mjs';
import {LP_CONTINUATION_VERSION,lightningParentEligibility,observePlasmaGeometry,plasmaGeometryEligibility,lightningObservationStartMs} from './lightningShadowContinuation.mjs';
import {lightningCapitalSeatPlan} from './lightningCapitalLifecycle.mjs';
import {EXECUTION_REPORT_VERSION,LIGHTNING_REPORT_VERSION,EXECUTION_ATTACKS,lightningCapital,greatHornCapital,executionCapital,actualOpenExposure,crystalWallRecoveryCapital,executionScopeMatches,dashboardReportingStartMs,executionValuation,statisticsFromRows,statisticsFromSnapshot,simulationAccountValue,combineExecutionStats} from './executionReporting.mjs';
import { SHADOW_PROTOCOL, executionSettingsHash, executionSettingsHashMatches, shadowScope, sameShadowScope, entryMatchesShadowScope, validateShadowObservation, r42AthenaVirtualFeePerContract } from './shadowProtocol.mjs';
import { setTimeout as sleep } from 'node:timers/promises';
import { createHash } from 'node:crypto';
import { env, freshInstallSettings, factoryOperatorSettingsPatch, startupSettingsPreservation, sanitizeRuntimeSettings, preserveExecutionArm, kalshiAccountSnapshot, brokerLedgerGaps, sharedAccountBook, normalizeStartupExecutionMode, deploymentConfigRecord, liveResumeShouldDeferBrokerRead, EDITABLE_NUMERIC_SETTINGS, EDITABLE_BOOLEAN_SETTINGS, SETTINGS_MIGRATION_FLAGS, RELEASE } from './config.mjs';
import { Database, LOW_PRIORITY_DB_PERSISTENCE } from './db.mjs';
import { KalshiClient } from './kalshi.mjs';
import { MarketHub } from './market.mjs';
import { LearningEngine, classifyDeterministic } from './learning.mjs';
import { Athena, ATHENA_BRAIN, ATHENA_B2, AthenaCommander } from './athena.mjs';
import { StrategyEngine, starlightRecoverySignalState, starlightRecoveryQuoteOrder, stampLiveEpoch, activeCosmoSources, lightningPlasmaFieldSelection, anotherDimensionQualification, crystalWallSignalState, justiceArrowSignalState, independentCi1SignalState, isModelEnabled, recoverySignalState, plasmaSignalState, isProfitableExecutableParent, followUpConfirmationState, lightningPlasmaScaleInDecision, attackMultiplySeats, lightningPlasmaLossMayArmStarlight } from './strategy.mjs';
import { ci1EpisodeConsumptionKey, ci1EpisodeEntryConsumes, shadowSportingLifecycleReason } from './strategy.mjs';
import {captureExecutionAuthority,executionAuthorityCurrent,ci1ScopeSelectors,classifyEntryRetry,ci1StableConsumption,directAttackRouteRefusal} from './r50ExecutionContract.mjs';
import { ProfitGuard, evaluateShadowWithOriginalGuard } from './profitGuard.mjs';
import { GoldenEye } from './goldenEye.mjs';
import { FEEDER_SIGNAL_INTELLIGENCE } from './feederSignalIntel.mjs';
import { PhoenixCosmoEngine } from './phoenix.mjs';
import { PORTFOLIO_CONCEPTS, ACTIVE_PORTFOLIO_CONCEPTS, RETIRED_PORTFOLIO_CONCEPTS, FEEDER_CONCEPTS, ACTIVE_FEEDER_CONCEPTS, RETIRED_FEEDER_CONCEPTS, SHADOW_ATTACK_CONCEPTS, SHADOW_SAINT_ARCHITECTURE, isShadowSaintConcept, isShadowSaintEntry, SHADOW_SAINT_QUOTE_MAX_AGE_MS, executionMarketFamilyExclusion, MARKET_FAMILY_EXECUTION_EXCLUSION, EXECUTION_ATTACK_DISPLAY, GALACTIC_EXPLOSION, CI1_WALL_CLONE, COSMO_ROUTING, LIGHTNING_PLASMA, PHOENIX_COSMO, ATHENA_EXCLAMATION, SCARLET_NEEDLE, CRYSTAL_WALL, GEMINI_UNIVERSE, ANOTHER_DIMENSION, SAGITTARIUS_JUSTICE_ARROW, AURORA_EXECUTION, kalshiGeneralTakerFeeEstimateCents, computeLiveStatus, MOMENTUM, RECOVERY, ULTIMATE_STOP_GUARD, STOP_LOSS_WATCHDOG, STOP_GUARD_RECOVERY_LEARNING, ULTIMATE_PROFIT_GUARD, APEX_PROFIT_GUARD, PROTECTED_RUNNER_INTELLIGENCE, PROFIT_LEARNING_INTELLIGENCE, ATHENA_EXIT_INTELLIGENCE, GOLDEN_EYE, ATOMIC_THUNDER, ATOMIC_THUNDER_BOLT, ATOMIC_THUNDER_PATTERN_GUARDIAN, COSMO_SHADOW_TRADING, ATHENA_COMMANDER, ARAYASHIKI, INFINITY_BREAK, POST_EXIT_RESEARCH } from './doctrine.mjs';
import { GameClockAuthority, GAME_CLOCK_AUTHORITY, isConfirmedGameClockState, isEntryAuthorizedGameClockState, normalizeGameClockState,
  metadataBindingReceipts,metadataBindingForTicker,applyMetadataBindingResolutions,metadataClockConflictForEvent,researchSeriesForMarket } from './gameClock.mjs';
import {EventClockRuntime,latestSameEventClockState,expireGameClockAuthorization,restoreGameClockState} from './gameClockRuntime.mjs';
import {TradingFunnel} from './tradingFunnel.mjs';
import { AtomicThunderBoltEngine } from './opportunity.mjs';

const openLike = (s) => ['open', 'entry_pending', 'exit_pending', 'pending_recovery'].includes(s);
const centsNum = (v) => Number.isFinite(Number(v)) ? Number(v) : 0;
const waitUntil = async (ms) => { if (ms > 0) await sleep(ms); };
const FINAL_STATUSES = new Set(['finalized', 'settled']);
const PROTECTION_BACKUP_MS = 1500;
const GOLD_SAINT_ATTACKS = new Set(['Wave Surfer','Crash Recovery Hunter','Recovery Hunter','Momentum Hunter','Lightning Plasma','Scarlet Needle']);
const stableHash=(value)=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const rounded=(v,p=4)=>Number.isFinite(Number(v))?Number(Number(v).toFixed(p)):null;
export function ownerTradingConfigurationFingerprint(settings={}){
  const keys=[...new Set([...EDITABLE_NUMERIC_SETTINGS,...EDITABLE_BOOLEAN_SETTINGS,
    'goldenSaints','systemName','ownerId','mode','resetTimestampMs'])].filter(key=>
      !SETTINGS_MIGRATION_FLAGS.includes(key)&&!['liveArmed','liveOwnerAuthorized'].includes(key)).sort();
  return authorityHash(Object.fromEntries(keys.filter(key=>Object.hasOwn(settings,key)).map(key=>[key,settings[key]])));
}
export const ENTRY_CANDIDATE_FUNNEL = Object.freeze({version:'ECF1',maximumCandidates:512,maximumRecent:80});
export const DATABASE_PRESSURE_ISOLATION = Object.freeze({
  version:'DBPI2',
  referenceSignalSweepMs:30_000,
  stateSnapshotTtlMs:1_500,
  stateDbFanoutMaximum:2,
  entryEvaluationConcurrency:2,
  quoteProtectionConcurrency:3,
  ordinaryPoolReservedHeadroom:3,
  lowPriorityPersistenceConcurrency:LOW_PRIORITY_DB_PERSISTENCE.maximumConcurrency,
  lowPriorityPersistenceMaximumPending:LOW_PRIORITY_DB_PERSISTENCE.maximumPending,
  lowPriorityPersistenceScope:LOW_PRIORITY_DB_PERSISTENCE.scope,
  lowPriorityPersistenceMaximumBatchBytes:LOW_PRIORITY_DB_PERSISTENCE.maximumBatchBytes,
  fsiPersistenceRevision:FEEDER_SIGNAL_INTELLIGENCE.persistenceRevision,
  fsiPersistenceBatchSize:FEEDER_SIGNAL_INTELLIGENCE.persistenceBatchSize,
  quoteProtectionScope:'REAL_HUNTERS_ONLY',
});

// R68/OPI1: the browser/operator plane is deliberately compact and isolated
// from diagnostic/history payloads. Dynamic trading truth is still refreshed
// every dashboard state cycle, while slow observability summaries are cached
// briefly so UI polling can never become a PostgreSQL workload generator.
export const OPERATOR_PLANE_ISOLATION = Object.freeze({
  version:'OPI1',
  slowTelemetryTtlMs:10_000,
  targetStateBytes:220_000,
  maximumClosedRows:60,
  maximumAuditRows:20,
  role:'compact_dashboard_state_and_cached_observability_separate_from_diagnostics',
});

export const ENTRY_ADMISSION_CONTROL = Object.freeze({
  version:'EAC4',
  maximumTrackedEvents:2048,
  role:'non_capital_signal_admission_independent_of_regular_capital_window',
});


export const BROKER_OWNERSHIP_RECONCILIATION = Object.freeze({
  version:'BOR1',
  policyRevision:'BOR1-R2-ZERO-INVENTORY-ORPHAN-QUARANTINE',
  role:'owner_wide_exact_exit_receipt_recovery_plus_zero_inventory_orphan_quarantine_without_pnl_inference',
});

const REFERENCE_SIGNAL_SWEEP_MS = DATABASE_PRESSURE_ISOLATION.referenceSignalSweepMs;
const STATE_SNAPSHOT_TTL_MS = DATABASE_PRESSURE_ISOLATION.stateSnapshotTtlMs;
const STATE_DB_FANOUT_MAX = DATABASE_PRESSURE_ISOLATION.stateDbFanoutMaximum;
const ENTRY_EVALUATION_CONCURRENCY = DATABASE_PRESSURE_ISOLATION.entryEvaluationConcurrency;
const QUOTE_PROTECTION_CONCURRENCY = DATABASE_PRESSURE_ISOLATION.quoteProtectionConcurrency;
const PROTECTION_FRESH_MS = 10_000;
const WS_FRESH_MS = 70_000;
const SCANNER_FRESH_MS = 7 * 60_000;
const DISPLAY_QUOTE_FRESH_MS = 15_000;
const LIVE_RESTART_REARM_RETRY_MS = 5_000;

// R67/RGM5 is an active trade-priority resource governor. It may compact or
// defer only reconstructable diagnostics/research state. It never shrinks the
// live executable market/protection set, delays Aurora/Infinity/reconciliation,
// rejects Athena FIRE, or changes any trading authority based on memory.
export const RUNTIME_RESOURCE_GOVERNOR = Object.freeze({
  version:'RGM5',
  preferredRssCeilingMiB:425,
  warningRssMiB:450,
  criticalRssMiB:500,
  greenBelowMiB:400,
  compactAtMiB:400,
  pressureAtMiB:450,
  tradePriorityAtMiB:475,
  hardResearchShedAtMiB:490,
  hardCeilingMiB:500,
  sampleIntervalMs:5000,
  // R58 diagnostics showed systems already sitting around 425-448 MiB while
  // only in COMPACT. Begin reconstructable-state compaction at that first
  // pressure tier instead of waiting until 450 MiB. Protected/live/crash
  // tickers are never evicted by LearningEngine's pruning contract.
  crashStateLimits:Object.freeze({GREEN:768,COMPACT:512,PRESSURE:384,TRADE_PRIORITY:320,HARD_RESEARCH_SHED:256}),
  fsiObservationLimits:Object.freeze({GREEN:96,COMPACT:64,PRESSURE:64,TRADE_PRIORITY:64,HARD_RESEARCH_SHED:64}),
  tradingAuthority:false,
});


export const RECOVERY_WATCH_EXECUTION_GOVERNOR = Object.freeze({
  version:'RWG1',
  minimumPriceChangeRetryMs:1_000,
  unchangedReadyRetryMs:5_000,
  exposureBlockedRetryMs:5_000,
  genericExecutionBlockedRetryMs:2_000,
  maximumWatchesPerAttack:256,
  role:'state_change_aware_recovery_execution_retry_without_quote_rate_rest_churn',
});

async function mapLimit(items, limit, fn) {
  const rows = Array.from(items || []);
  if (!rows.length) return [];
  const out = new Array(rows.length);
  let cursor = 0;
  const workers = Array.from({ length: Math.max(1, Math.min(Math.floor(Number(limit) || 1), rows.length)) }, async () => {
    while (true) {
      const i = cursor; cursor += 1;
      if (i >= rows.length) return;
      out[i] = await fn(rows[i], i);
    }
  });
  await Promise.all(workers);
  return out;
}


// HF3 bounded coalescing executor. Repeated quote events for the same logical
// work key never create an unbounded chain of promises: while one run is active
// only the latest rerun request is retained. Global concurrency is capped so
// entry evaluation cannot consume every database connection and starve
// protection, reconciliation, diagnostics, or HTTP state requests.
// Calendar strategy totals for the non-SQL/diagnostic path, using the same
// Europe/Madrid calendar as PostgreSQL, not rolling UTC durations.
export function starlightPeriodTotals(rows,now=Date.now()){
  const formatter=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'});
  const local=ms=>{const p=Object.fromEntries(formatter.formatToParts(new Date(ms)).map(x=>[x.type,x.value]));
    const day=Date.UTC(Number(p.year),Number(p.month)-1,Number(p.day));return {year:p.year,month:p.year+'-'+p.month,day};};
  const n=local(now),weekStart=n.day-((new Date(n.day).getUTCDay()+6)%7)*86400000;
  const out={dayRealizedCents:0,weekRealizedCents:0,monthRealizedCents:0,yearRealizedCents:0};
  for(const e of rows){if(e.status!=='closed'||e.conceptName!=='Crash Recovery Hunter'||isShadowSaintEntry(e)||!e.closedAtMs)continue;
    const t=local(e.closedAtMs),pnl=Number(e.pnlCents)||0;
    if(t.day===n.day)out.dayRealizedCents+=pnl;
    if(t.day>=weekStart&&t.day<=n.day)out.weekRealizedCents+=pnl;
    if(t.month===n.month)out.monthRealizedCents+=pnl;
    if(t.year===n.year)out.yearRealizedCents+=pnl;
  }return out;
}

export class CoalescingWorkQueue extends BoundedCoalescingQueue {}

function brokerPositionCount(p) {
  // This engine trades YES; negative inventory is NO, not owned YES.
  return Math.max(0,Number(p.position_fp ?? p.position ?? p.market_position ?? 0));
}

// Retained as the R14 deterministic fallback primitive and regression oracle.
// R17/GCA1 no longer uses occurrence_datetime as the sole clock authority: it
// first seeks official milestone live evidence and only falls back to this
// conservative rule when occurrence has actually passed. Broad trading
// activity alone can never authorize a Hunter clock.
export function resolveObservedGameStart({ priorStart = 0, liveStatus = 'unknown', occurrenceTimeMs = 0, now = Date.now() } = {}) {
  const prior = Number(priorStart || 0);
  const occurrence = Number(occurrenceTimeMs || 0);
  if (!Number.isFinite(occurrence) || occurrence <= 0 || occurrence > now) return 0;
  if (Number.isFinite(prior) && prior >= occurrence && prior <= now) return prior;
  return String(liveStatus || '').toLowerCase() === 'live' ? now : 0;
}


export function entryAdmissionDecision({ quote=null, mode='SIMULATION', minGameMinutes=0, maxGameMinutes=0, now=Date.now() }={}) {
  const state=quote?.gameClockState&&typeof quote.gameClockState==='object'?quote.gameClockState:{};
  const phase=String(state.phase||'UNKNOWN');
  const minMs=Math.max(0,Number(minGameMinutes||0))*60_000;
  const configuredMaxMinutes=Math.max(0,Number(maxGameMinutes||0));
  const maxMs=configuredMaxMinutes>0?configuredMaxMinutes*60_000:0;
  const t=Number(now);
  if(phase==='FINAL')return{action:'BLOCK',reason:'game_final',nextEligibleAtMs:null};
  if(phase==='CONFLICT')return{action:'BLOCK',reason:'game_clock_conflict',nextEligibleAtMs:null};
  const expectedEvent=String(quote?.eventTicker||quote?.ticker||'');
  const start=Number(state.actualStartMs||0);
  if(phase==='CONFIRMED'&&isConfirmedGameClockState(state,expectedEvent)&&start>0){
    if(!isEntryAuthorizedGameClockState(state,expectedEvent,t))
      return{action:'PROBE',reason:'clock_live_status_refresh_required',nextEligibleAtMs:null};
    const nextEligibleAtMs=start+minMs;
    if(Number.isFinite(t)&&t+1e-9<nextEligibleAtMs)return{action:'BLOCK',reason:'minimum_game_time_wait',nextEligibleAtMs,startTimeMs:start};
    const lastEligibleAtMs=maxMs>0?start+maxMs:null;
    if(lastEligibleAtMs!=null&&Number.isFinite(t)&&t-1e-9>lastEligibleAtMs)return{action:'BLOCK',reason:'maximum_game_time_exceeded',nextEligibleAtMs:null,lastEligibleAtMs,startTimeMs:start};
    return{action:'ALLOW',reason:maxMs>0?'confirmed_entry_window':'confirmed_minimum_elapsed',nextEligibleAtMs,startTimeMs:start,lastEligibleAtMs};
  }
  // Trading activity is never sporting-time authority. It may not age,
  // deny, or open the owner window.
  return{action:'PROBE',reason:'clock_authority_probe_required',nextEligibleAtMs:null};
}

// R28: these callers create reference/shadow signals, never regular capital.
// Preserve terminal/conflict refusal; missing/stale starts and owner capital
// windows do not suppress observations. Gold Saint execution owns those gates.
export function shadowSignalAdmissionDecision({quote=null}={}){
  if(!quote?.ticker)return {action:'BLOCK',reason:'market_identity_missing'};
  const state=quote.gameClockState||{};
  if(state.phase==='FINAL')return {action:'BLOCK',reason:'game_final'};
  if(state.phase==='CONFLICT')return {action:'BLOCK',reason:'game_clock_conflict'};
  if(quote.result||['closed','determined','settled','finalized'].includes(String(quote.status||'').toLowerCase()))
    return {action:'BLOCK',reason:'game_market_terminal'};
  return {action:'ALLOW',reason:'non_capital_signal_observation',authority:'SHADOW_ONLY'};
}
export function entryChainAdmissionDecision({quote=null,stage='ATOMIC_GREEN'}={}){
  const normalizedStage=['NEW_PRE_BOLT','ACTIVE_PRE_BOLT'].includes(stage)?'ATOMIC_GREEN':stage==='POST_ATB2'?'POST_BOLT':String(stage||'ATOMIC_GREEN');
  return {...shadowSignalAdmissionDecision({quote}),stage:normalizedStage};
}

// R60-HF1 simulation reset mutation barrier. Reset invalidates the epoch,
// blocks new SIM work, and drains only already-entered entry work before the
// archive boundary. This covers both Cosmos shadow commits and real Attacks.
export class SimulationMutationGate {
  constructor(){this.epoch=0;this.blocked=false;this.active=0;this.waiters=[];}
  capture(){return{epoch:this.epoch,blocked:this.blocked};}
  enter(token){
    if(this.blocked||!token||token.blocked===true||Number(token.epoch)!==this.epoch)return null;
    this.active+=1;let released=false;
    return()=>{if(released)return;released=true;this.active=Math.max(0,this.active-1);if(this.active===0){const waiters=this.waiters.splice(0);for(const resolve of waiters)resolve();}};
  }
  async blockAndDrain({timeoutMs=15000}={}){
    if(this.blocked)throw new Error('simulation_reset_already_in_progress');
    this.blocked=true;this.epoch+=1;
    if(this.active>0)await new Promise((resolve,reject)=>{
      let timer;
      const done=()=>{clearTimeout(timer);const i=this.waiters.indexOf(done);if(i>=0)this.waiters.splice(i,1);resolve();};
      this.waiters.push(done);
      timer=setTimeout(()=>{const i=this.waiters.indexOf(done);if(i>=0)this.waiters.splice(i,1);
        reject(new Error('simulation_reset_drain_timeout'));},Math.max(1,Math.min(30000,Number(timeoutMs)||15000)));
    });
    return{epoch:this.epoch,active:this.active};
  }
  release(){this.blocked=false;}
  snapshot(){return{version:'SIM-RESET-GATE-V2',epoch:this.epoch,blocked:this.blocked,active:this.active,waiting:this.waiters.length};}
}

// HF2 crash orchestration is independent of any one Cosmo source. CI1 wakes
// the Starlight lane; any active Cosmo may then nominate the market.
export function crashPipelineReadyFromState(state) {
  return Boolean(state && typeof state === 'object' && state.entryReady === true);
}

export class SagittariusEngine {
  constructor() {
    this.db = new Database(env.databaseUrl);
    this.settings = freshInstallSettings();
    this.credentials = null;
    this.credentialsRevision = 0;
    this.operational = new OperationalMonitor();
    this.workBudget = new QueueBudget();
    this.operationalInstanceId = randomUUID();
    this.balance = null;
    this.brokerPositions = [];
    this.running = false;
    this.scanRequested = false;
    // HF3: serialize dashboard/settings mutations so rapid one-by-one topology
    // toggles cannot persist out of order across PostgreSQL pool clients.
    this.settingsMutationTail = Promise.resolve();
    this.simulationMutationGate = new SimulationMutationGate();
    this.simulationResetPromise = null;
    this.simulationResetPending = null;
    this.intelligenceHydration = {legacyAthena:'IDLE',athenaCommander:'IDLE',atomicThunderResearch:'IDLE',lastError:null,startedAtMs:0,completedAtMs:0};
    this.intelligenceHydrationPromise = null;
    this.cyclePromise = null;
    this.protectionLoopPromise = null;
    this.startedAtMs = Date.now();
    this.resourceSampleAtNs = process.hrtime.bigint();
    this.resourceCpuUsage = process.cpuUsage();
    this.resourceGovernorTimer = null;
    this.resourcePressureState = 'GREEN';
    this.resourceResearchDeferred = false;
    this.resourceGovernorTransitions = 0;
    this.resourceGovernorActions = 0;
    this.resourceGovernorLastActionAtMs = 0;
    this.resourceGovernorLastResult = null;
    this.lastFullScanMs = 0;
    this.lastDiscoveryMs = 0;
    this.lastSnapshotMs = 0;
    this.lastReferenceSweepMs = 0;
    this.lastPostExitResearchMs = 0;
    this.lastScanMarkets = [];
    this.lastError = null;
    // HF5: all dashboard/SSE/diagnostic consumers share one bounded state
    // collector. This prevents multiple browser requests from each fanning out
    // large PostgreSQL reads while trading work is active.
    this.stateSnapshotCache = null;
    this.stateSnapshotAtMs = 0;
    this.stateCollectionPromise = null;
    this.stateCollectionCount = 0;
    this.operatorTelemetryCache = null;
    this.operatorTelemetryAtMs = 0;
    this.operatorTelemetryPromise = null;
    this.operatorPlaneStats = {version:OPERATOR_PLANE_ISOLATION.version,collections:0,lastCollectionMs:0,maxCollectionMs:0,averageCollectionMs:0,lastPayloadBytes:0,maxPayloadBytes:0,ssePushes:0,lastSsePushAtMs:0,lastSerializeMs:0,maxSerializeMs:0};
    this.quoteProtectionTimers = new Map();
    this.quoteProtectionQueue = new CoalescingWorkQueue({budget:this.workBudget,onDeferred:()=>{this.scanRequested=true;},
      maxConcurrency:QUOTE_PROTECTION_CONCURRENCY,
      onError:async(error,ticker)=>{await this.db.audit('error','profit_guard_quote_backpressure',{ticker,message:String(error?.message||error)}).catch(()=>{});},
    });
    this.entryEvaluationQueue = new CoalescingWorkQueue({budget:this.workBudget,onDeferred:()=>{this.scanRequested=true;},
      maxConcurrency:ENTRY_EVALUATION_CONCURRENCY,
      onError:async(error,key)=>{await this.db.audit('error','entry_evaluation_backpressure',{key,message:String(error?.message||error)}).catch(()=>{});},
    });
    this.phoenixSignalQueue = new CoalescingWorkQueue({budget:this.workBudget,onDeferred:()=>{this.scanRequested=true;},
      maxConcurrency:1,
      onError:async(error,key)=>{await this.db.audit('warning','phoenix_signal_backpressure',{key,message:String(error?.message||error)}).catch(()=>{});},
    });
    this.eventClockRuntime = new EventClockRuntime();
    this.entryAdmissionStats = {version:ENTRY_ADMISSION_CONTROL.version,allowed:0,blockedBeforeQueue:0,probeAllowed:0,probeCoalesced:0,byReason:{}};
    // R60/ECF1: one bounded identity follows an opportunity from COSMO_GREEN to
    // OPENED. These maps are telemetry/dedup only; they never grant authority.
    this.entryCandidateFunnel = new Map();
    this.entryCandidateFunnelTotals = {uniqueCandidates:0,byStage:{}};
    this.entryCandidateFunnelRecent = [];
    this.athenaDecisionMemo = new Map();
    this.athenaDecisionInFlight = new Set();
    this.entryDecisionDedupStats = {athenaEvaluated:0,athenaUnchangedSuppressed:0,athenaInFlightSuppressed:0,athenaChangedStateRetries:0};
    this.scarletContinuationInFlight = new Set();
    this.scarletContinuationStats = {version:SCARLET_NEEDLE.version,eligible:0,authorized:0,attempted:0,opened:0,blocked:0,duplicateSuppressed:0,maxRepeatBlocked:0,modeMismatchBlocked:0,lastEvent:null};
    this.scarletContinuationQueue = new CoalescingWorkQueue({budget:this.workBudget,onDeferred:()=>{this.scanRequested=true;},
      maxConcurrency:1,
      onError:async(error,key)=>{await this.db.audit('error','scarlet_continuation_queue',{key,message:String(error?.message||error)}).catch(()=>{});},
    });
    this.crystalWallContinuationInFlight = new Set();
    this.crystalWallWatches = new Map();
    this.crystalWallContinuationStats = {version:CRYSTAL_WALL.version,policyRevision:CRYSTAL_WALL.policyRevision,eligible:0,authorized:0,attempted:0,opened:0,blocked:0,watching:0,duplicateSuppressed:0,expired:0,ownedSource:0,trackedSource:0,lastEvent:null};
    this.crystalWallContinuationQueue = new CoalescingWorkQueue({budget:this.workBudget,onDeferred:()=>{this.scanRequested=true;},
      maxConcurrency:1,
      onError:async(error,key)=>{await this.db.audit('error','crystal_wall_v3_queue',{key,message:String(error?.message||error)}).catch(()=>{});},
    });
    // R63 Gemini shadow universe. Another Dimension is deliberately isolated from
    // the ordinary Cosmo source class: it observes active Cosmos but can never
    // become an Atomic Thunder/Lightning Plasma source. Quote work is memory-only;
    // durable open/close transitions are serialized on one bounded worker.
    this.activeCosmosByTicker = new Map();
    this.anotherDimensionSourcePeaks = new Map();
    this.anotherDimensionOpenByTicker = new Map();
    this.anotherDimensionRecent = new Map();
    this.anotherDimensionRuntime = new Map();
    this.geminiOpenAttemptBookMs = new Map();
    this.anotherDimensionQueue = new CoalescingWorkQueue({budget:this.workBudget,onDeferred:()=>{this.scanRequested=true;},
      maxConcurrency:1,
      onError:async(error,key)=>{await this.db.audit('error','another_dimension_queue',{key,message:String(error?.message||error)}).catch(()=>{});},
    });
    this.anotherDimensionStats = {version:ANOTHER_DIMENSION.version,qualified:0,opened:0,profitClosed:0,lossClosed:0,realizedPnlCents:0,blocked:0,lastEvent:null};
    this.justiceArrowInFlight = new Set();
    this.justiceArrowWatches = new Map();
    this.starlightRecoveryWatches = new Map();
    this.independentRecoveryWatches = new Map();
    this.starlightRecoveryInFlight = new Set();
    this.starlightRecoveryQuoteJobs=new Map();
    this.starlightRecoveryPendingQuotes=new Map();
    this.starlightRecoveryArmWrites=new Map();
    this.starlightRecoveryStats = {armed:0,qualified:0,opened:0,blocked:0,expired:0,selfChainBlocked:0,orphanReconciliations:0,orphansArmed:0,pendingQuoteReorders:0,pendingQuoteOverflows:0,lastEvent:null,lastOrphanReconciliation:null,lastOrphanError:null,lastRehydrateError:null};
    this.justiceArrowQueue = new CoalescingWorkQueue({budget:this.workBudget,onDeferred:()=>{this.scanRequested=true;},
      maxConcurrency:1,
      onError:async(error,key)=>{await this.db.audit('error','justice_arrow_v2_queue',{key,message:String(error?.message||error)}).catch(()=>{});},
    });
    this.justiceArrowStats = {version:SAGITTARIUS_JUSTICE_ARROW.version,policyRevision:SAGITTARIUS_JUSTICE_ARROW.policyRevision,eligible:0,authorized:0,attempted:0,opened:0,blocked:0,watching:0,duplicateSuppressed:0,expired:0,ownedSource:0,trackedSource:0,modeMismatchBlocked:0,lastEvent:null};
    this.ci1CloneWatches = new Map();
    this.ci1CloneInFlight = new Set();
    this.ci1ConsumedEpisodes = new Set();
    this.ci1EpisodeReservations = new Set();
    this.ci1CloneStats = {version:CI1_WALL_CLONE.version,policyRevision:CI1_WALL_CLONE.policyRevision,eligible:0,authorized:0,attempted:0,opened:0,blocked:0,watching:0,lastEvent:null};
    this.ci1CloneQueue = new CoalescingWorkQueue({budget:this.workBudget,onDeferred:()=>{this.scanRequested=true;},
      maxConcurrency:1,
      onError:async(error,key)=>{await this.db.audit('error','ci1_wall_clone_queue',{key,message:String(error?.message||error)}).catch(()=>{});},
    });
    this.lightningPlasmaContinuationInFlight = new Set();
    this.lightningPlasmaWatches = new Map();
    this.lightningPlasmaContinuationStats = {version:LIGHTNING_PLASMA.version,eligible:0,authorized:0,attempted:0,opened:0,blocked:0,watching:0,duplicateSuppressed:0,maxRepeatBlocked:0,selfParentBlocked:0,modeMismatchBlocked:0,lastEvent:null};
    this.lightningPlasmaContinuationQueue = new CoalescingWorkQueue({budget:this.workBudget,onDeferred:()=>{this.scanRequested=true;},
      maxConcurrency:1,
      onError:async(error,key)=>{await this.db.audit('error','lightning_plasma_continuation_queue',{key,message:String(error?.message||error)}).catch(()=>{});},
    });
    // R61-HF1: a dashboard settings write is only reported as verified after
    // the persisted PostgreSQL runtime record has been read back and the
    // edited fields match exactly. This telemetry never changes frozen trade
    // economics or grants trading authority.
    this.settingsPersistence = {version:'SETTINGS-PERSISTENCE-R1',lastVerifiedAtMs:0,lastKeys:[],lastValues:{},lastError:null};
    this.protectedTickers = new Set();
    // R33: short-lived, locally confirmed fill pins survive a full protection
    // index read that began BEFORE the entry's durable fill was committed.
    // An authoritative sweep supersedes them; these pins never authorize SELL.
    this.recentFundedProtectionPins = new Map();
    this.protectionWakeMetrics = {version:'R33-FAST-PROTECTION',confirmedFillWakes:0,
      cachedBookFastWakes:0,awaitingFreshBook:0,lastConfirmedFillAtMs:0,
      evaluations:0,lastQuoteToEvaluationMs:null,maxQuoteToEvaluationMs:0,
      recentQuoteToEvaluationMs:[]};
    this.goldenEyeTimer = null;
    this.goldenEyeEvaluationPromise = null;
    this.goldenEyeExecutionPromise = null;
    this.goldenEyeRerunRequested = false;
    this.goldenEye = null;
    this.feederSignalIntel = null;
    this.phoenixCosmo = null;
    this.atomicThunderBolt = null;
    this.athenaCommander = null;
    this.legacyAthena = null;
    // R20/RH1 keeps stopped-source tickers subscribed and lets fresh quote
    // events wake Recovery Hunter instead of waiting for the next 5-minute
    // full scan. The set contains only still-eligible hard-stop sources.
    this.recoveryPriorityTickers = new Set();
    // GH1 watches outlive closed Lightning inventory and remain subscribed.
    // Kept separate because Starlight's refresh replaces its own priority set.

    this.sagittariusArrowPriorityTickers=new Set();
    this.sagittariusArrowWakeIds=new Set();
    this.sagittariusArrowWakeTickers=new Set();
    this.sagittariusArrowLastQuoteWakeMs=new Map();
    this.sagittariusArrowDiagnosticThrottle=new Map();
    this.sagittariusArrowLastDirectRefreshMs=new Map();
    this.sagittariusArrowReplayInFlight=false;
    this.sagittariusArrowObserverInFlight=false;
    this.sagittariusArrowObserverStatus=null;

    this.scarletNeedleCapitalPriorityTickers=new Set();
    this.scarletNeedleCapitalWakeIds=new Set();
    this.scarletNeedleCapitalWakeTickers=new Set();
    this.scarletNeedleCapitalLastQuoteWakeMs=new Map();
    this.scarletNeedleCapitalDiagnosticThrottle=new Map();
    this.scarletNeedleCapitalLastDirectRefreshMs=new Map();
    this.scarletNeedleCapitalReplayInFlight=false;
    this.scarletNeedleCapitalObserverInFlight=false;
    this.scarletNeedleCapitalObserverStatus=null;

    this.pegasusRyuSeiKenCapitalPriorityTickers=new Set();
    this.pegasusRyuSeiKenCapitalWakeIds=new Set();
    this.pegasusRyuSeiKenCapitalWakeTickers=new Set();
    this.pegasusRyuSeiKenCapitalLastQuoteWakeMs=new Map();
    this.pegasusRyuSeiKenCapitalDiagnosticThrottle=new Map();
    this.pegasusRyuSeiKenCapitalLastDirectRefreshMs=new Map();
    this.pegasusRyuSeiKenCapitalReplayInFlight=false;
    this.pegasusRyuSeiKenCapitalObserverInFlight=false;
    this.pegasusRyuSeiKenCapitalObserverStatus=null;
    this.greatHornPriorityTickers = new Set();
    // GH1-P0: bounded event-driven wake; durable watches remain PostgreSQL-owned.
    // Priority IDs/tickers are hints, not entry authorizations or financial state.
    this.greatHornWakeIds=new Set();
    this.greatHornWakeTickers=new Set();
    this.greatHornLastQuoteWakeMs=new Map();
    this.greatHornLastDirectRefreshMs=new Map();
    this.greatHornDiagnosticThrottle=new Map();
    // CW1 is separate from GH: independent durable-watches and bounded queues.
    this.crystalWallRecoveryPriorityTickers=new Set();
    this.crystalWallRecoveryWakeIds=new Set();
    this.crystalWallRecoveryWakeTickers=new Set();
    this.crystalWallRecoveryLastQuoteWakeMs=new Map();
    this.crystalWallRecoveryLastDirectRefreshMs=new Map();
    this.crystalWallRecoveryDiagnosticThrottle=new Map();
    this.recoveryEvaluationTimers = new Map();
    // R45 keeps existing active reference-feeder tickers hot so ordinary
    // active Cosmo -> Athena candidates are
    // evaluated from fresh WebSocket quotes instead of only at scan boundaries.
    this.feederPriorityTickers = new Set();
    this.feederHunterEvaluationTimers = new Map();
    this.athenaOpportunityTimers = new Map();
    // R46/LP1 is triggered only when Cosmo materializes, never by the raw quote
    // stream. One sliding quiet timer collects a short burst into a Plasma field
    // without reintroducing HF6/HF7 entry-queue pressure.
    this.lightningPlasmaTimer = null;
    this.lightningPlasmaEvaluationPromise = null;
    this.lightningPlasmaRerunRequested = false;
    // R13: bounded LP-V5 discovery wake. This is a scheduling hint only;
    // the durable PostgreSQL parent proof and broker execution gates still decide.
    this.lightningScaleInWakeQueued = false;
    this.lightningScaleInWakePending = false;
    this.lightningScaleInWakeTimer = null;
    this.lastLightningScaleInQuoteWakeMs = 0;
    // R21/CI1 keeps any active crash episode subscribed through its rebound or
    // terminal/reset transition. CRH1 evaluation is separately debounced and
    // remains subordinate to RH1 on a stopped-source ticker.
    this.crashPriorityTickers = new Set();
    this.crashRecoveryEvaluationTimers = new Map();
    this.reconcileTimer = null;
    this.reconcilePromise = null;
    // LIVE restart continuity: mode=LIVE is the durable operator intent. The
    // runtime arm itself remains transient/fail-closed and is restored only
    // after the normal health, broker-reconciliation and protection gates pass.
    this.startupLiveResumeRequested = false;
    this.runtimeBootId=randomUUID();
    this.runtimeStartedAtMs=Date.now();
    this.liveArmTransitions=[];
    this.liveAutoRearmTimer = null;
    this.liveAutoRearmPromise = null;
    this.liveAutoRearmLastReason = null;
    this.cycleFailureCount = 0;
    this.health = {
      restOk: false,
      websocketOk: false,
      websocketFresh: false,
      reconciliationOk: true,
      protectionOk: true,
      protectionFresh: false,
      goldenEyeOk: true,
      goldenEyeLastError: null,
      scannerFresh: false,
      degraded: true,
      dbOk: true,
      lastRestOkMs: 0,
      lastWsMessageMs: 0,
      lastDiscoveryMs: 0,
      lastProtectionMs: 0,
      lastQuoteProtectionMs: 0,
      lastError: null,
    };
    this.speed = {
      lastLoopMs: 0,
      avgCycleMs: 0,
      maxCycleMs: 0,
      checksCompleted: 0,
      fetchFailures: 0,
      closedThisLoop: 0,
      mode: 'idle',
    };
  }

  queueScarletContinuation(entry) {
    const id=String(entry?.id||'');
    if(!id)return false;
    if(!(this.scarletContinuationQueue instanceof CoalescingWorkQueue)){
      this.scarletContinuationQueue=new CoalescingWorkQueue({budget:this.workBudget,onDeferred:()=>{this.scanRequested=true;},maxConcurrency:1,onError:async(error,key)=>{await this.db.audit('error','scarlet_continuation_queue',{key,message:String(error?.message||error)}).catch(()=>{});}});
    }
    return this.scarletContinuationQueue.enqueue(`close:${id}`,()=>this.handleScarletContinuation(entry));
  }

  scarletContinuationRuntime() {
    if(!(this.scarletContinuationInFlight instanceof Set))this.scarletContinuationInFlight=new Set();
    if(!this.scarletContinuationStats||typeof this.scarletContinuationStats!=='object')this.scarletContinuationStats={version:SCARLET_NEEDLE.version,eligible:0,authorized:0,attempted:0,opened:0,blocked:0,duplicateSuppressed:0,maxRepeatBlocked:0,modeMismatchBlocked:0,lastEvent:null};
    return this.scarletContinuationStats;
  }

  async handleScarletContinuation(parentEntry) {
    const stats=this.scarletContinuationRuntime();
    const s=this.settings||{};
    const parentId=String(parentEntry?.id||''),ticker=String(parentEntry?.ticker||'');
    const record=(status,data={})=>{stats.lastEvent={status,atMs:Date.now(),parentEntryId:parentId,ticker,...data};return stats.lastEvent;};
    return {status:'IGNORED',reason:'follow_up_retired_athena_initial_entry'};
    if(!parentId||!ticker||parentEntry?.status!=='closed'||Number(parentEntry?.remainingCount||0)>1e-9)return {status:'IGNORED',reason:'not_fully_closed'};
    if(!isProfitableExecutableParent(parentEntry))return {status:'IGNORED',reason:'not_profitable_executable_parent'};
    if(String(parentEntry.conceptName||'')==='Scarlet Needle')return {status:'IGNORED',reason:'self_parent_blocked'};
    const parentCrystalWall=parentEntry?.entryConfig?.crystalWall||{};
    if(s.scarletNeedleEnabled!==true)return {status:'IGNORED',reason:'scarlet_disabled'};
    if(String(parentEntry.systemName||'')!==String(s.systemName)||String(parentEntry.ownerId||'')!==String(s.ownerId)){
      stats.blocked+=1;record('BLOCKED',{reason:'owner_or_system_mismatch'});return {status:'BLOCKED',reason:'owner_or_system_mismatch'};
    }
    if(String(parentEntry.mode||'')!==String(s.mode||'')){
      stats.modeMismatchBlocked+=1;stats.blocked+=1;record('BLOCKED',{reason:'mode_changed_since_parent_close'});return {status:'BLOCKED',reason:'mode_changed_since_parent_close'};
    }
    const maxRepeats=Math.max(0,Math.min(SCARLET_NEEDLE.maximumConfigurableRepeats,Math.floor(Number(s.scarletNeedleMaxRepeats??SCARLET_NEEDLE.defaultMaxRepeats))));
    if(maxRepeats<=0)return {status:'IGNORED',reason:'repeat_limit_zero'};
    const repeatIndex=1,rootEntryId=parentId;
    stats.eligible+=1;
    const authorizationId=`SCARLET-CONTINUATION:${parentId}:${repeatIndex}`;
    if(this.scarletContinuationInFlight.has(authorizationId)){
      stats.duplicateSuppressed+=1;record('DUPLICATE_SUPPRESSED',{authorizationId,repeatIndex,maxRepeats,rootEntryId,scope:'local'});return {status:'DUPLICATE_SUPPRESSED',reason:'local_in_flight'};
    }
    this.scarletContinuationInFlight.add(authorizationId);
    let unlock=null;
    const baseEpisode=(decision={})=>({id:authorizationId,systemName:s.systemName,sourceRelease:RELEASE,cohortId:String(s.resetTimestampMs||''),ticker,eventTicker:String(parentEntry.eventTicker||ticker),side:'YES',sport:String(parentEntry.sport||'Unknown'),boltAtMs:Number(parentEntry.closedAtMs||Date.now()),boltSnapshot:{version:SCARLET_NEEDLE.version,authority:SCARLET_NEEDLE.strategicEntryAuthority,parentEntryId:parentId,rootEntryId,repeatIndex,maxRepeats},athenaDecision:decision,fireCommand:{},attackSelected:'Scarlet Needle',entryId:null,entryAtMs:null,outcome:{},trackingComplete:false,updatedAtMs:Date.now()});
    const terminal=async(reason,data={})=>{
      stats.blocked+=1;record('BLOCKED',{reason,authorizationId,repeatIndex,maxRepeats,rootEntryId,...data});
      const decision={decision:'BLOCKED',reason,strategicAuthority:false,scarletNeedleContinuation:{version:SCARLET_NEEDLE.version,status:'BLOCKED',terminal:true,authorizationId,parentEntryId:parentId,rootEntryId,repeatIndex,maxRepeats,...data}};
      await this.db.upsertOpportunityEpisode(baseEpisode(decision)).catch(()=>{});
      await this.db.audit('info','scarlet_continuation_blocked',{authorizationId,parentEntryId:parentId,rootEntryId,ticker,repeatIndex,maxRepeats,reason,...data}).catch(()=>{});
      return {status:'BLOCKED',reason,authorizationId,repeatIndex,maxRepeats};
    };
    try{
      if(typeof this.db.acquireHunterTickerLock!=='function')return terminal('continuation_lock_unavailable');
      unlock=await this.db.acquireHunterTickerLock(s.systemName,`scarlet-continuation:${parentId}`);
      if(!unlock){stats.duplicateSuppressed+=1;record('DUPLICATE_SUPPRESSED',{authorizationId,repeatIndex,maxRepeats,rootEntryId,scope:'database_lock'});return {status:'DUPLICATE_SUPPRESSED',reason:'database_lock_busy'};}
      const existing=typeof this.db.opportunityEpisode==='function'?await this.db.opportunityEpisode(authorizationId).catch(()=>null):null;
      const existingStatus=String(existing?.athenaDecision?.scarletNeedleContinuation?.status||existing?.athenaDecision?.decision||'');
      if(existing?.entryId||['OPENED','BLOCKED'].includes(existingStatus)){
        stats.duplicateSuppressed+=1;record('DUPLICATE_SUPPRESSED',{authorizationId,repeatIndex,maxRepeats,rootEntryId,scope:'durable_episode',existingStatus,entryId:existing?.entryId||null});return {status:'DUPLICATE_SUPPRESSED',reason:'durable_authorization_already_consumed',entryId:existing?.entryId||null};
      }
      const authorizedAtMs=Date.now();
      const lineage={version:SCARLET_NEEDLE.version,status:'AUTHORIZED',terminal:false,authorizationId,parentEntryId:parentId,rootEntryId,repeatIndex,maxRepeats,parentConcept:String(parentEntry.conceptName||''),parentCrystalWallVersion:String(parentCrystalWall.version||''),parentCrashEpisodeId:String(parentCrystalWall.crashEpisodeId||''),parentCloseReason:String(parentEntry.closeReason||''),parentRealizedPnlCents:Number(parentEntry.pnlCents||0),parentExitPriceCents:Number(parentEntry.exitPriceCents||0),parentClosedAtMs:Number(parentEntry.closedAtMs||0),authorizedAtMs,athenaApprovalRequired:false,athenaSoulVetoApplied:false,ordinaryGameClockBypassed:true,fullConfiguredSizeRequired:true,fullExecutionSafetyRequired:true,normalStrategicDiscoveryBypassed:true,profitTargetNetPerOriginalContractCents:Number(s.scarletNeedleInfinityNetPerOriginalContractCents??SCARLET_NEEDLE.defaultInfinityNetPerOriginalContractCents)};
      await this.db.upsertOpportunityEpisode(baseEpisode({decision:'AUTHORIZED',reason:'crystal_wall_win_authorized_scarlet_continuation',strategicAuthority:false,scarletNeedleContinuation:lineage}));
      stats.authorized+=1;record('AUTHORIZED',{authorizationId,repeatIndex,maxRepeats,rootEntryId});
      const refreshed=await this.freshExecutionSnapshot(ticker);
      if(!refreshed?.marketFresh||!refreshed?.bookFresh||!refreshed?.quote)return terminal('fresh_executable_market_unavailable');
      const q={...refreshed.quote,ticker,eventTicker:String(refreshed.quote.eventTicker||refreshed.quote.ticker||ticker)};
      const expectedEvent=String(parentEntry.eventTicker||ticker),status=String(q.status||'').toLowerCase();
      if(String(q.eventTicker||ticker)!==expectedEvent)return terminal('event_identity_mismatch',{expectedEventTicker:expectedEvent,freshEventTicker:q.eventTicker||null});
      if(status!=='active'||Boolean(q.result))return terminal('market_not_active',{status:status||null,result:q.result||null});
      const parentExit=Number(parentEntry.exitPriceCents||0);
      const handoffAsk=Number(q.yesAsk||0),handoffBid=Number(q.yesBid||0);
      if(!(handoffAsk>0)||!(handoffBid>0)||handoffBid>handoffAsk)return terminal('invalid_fresh_handoff_quote',{parentExitPriceCents:parentExit,askCents:handoffAsk,bidCents:handoffBid});
      stats.attempted+=1;record('ATTEMPTED',{authorizationId,repeatIndex,maxRepeats,rootEntryId,bidCents:Number(q.yesBid||0),askCents:Number(q.yesAsk||0)});
      const opened=await this.strategy.executeScarletContinuation(q,parentEntry,{authorizationId,rootEntryId,repeatIndex,maxRepeats,authorizedAtMs});
      if(!opened)return terminal(this.strategy?.lastAthenaFireAbort||'hard_safety_or_execution_blocked');
      stats.opened+=1;record('OPENED',{authorizationId,repeatIndex,maxRepeats,rootEntryId,entryId:opened.id,entryPriceCents:Number(opened.entryPriceCents||0)});
      const openedDecision={decision:'OPENED',reason:'scarlet_continuation_opened',strategicAuthority:false,scarletNeedleContinuation:{...lineage,status:'OPENED',terminal:true,entryId:opened.id,entryAtMs:Number(opened.openedAtMs||Date.now()),entryPriceCents:Number(opened.entryPriceCents||0)}};
      const current=typeof this.db.opportunityEpisode==='function'?await this.db.opportunityEpisode(authorizationId).catch(()=>null):null;
      await this.db.upsertOpportunityEpisode({...baseEpisode(openedDecision),...(current||{}),athenaDecision:openedDecision,fireCommand:structuredClone(opened.entryConfig?.athenaFire||current?.fireCommand||{}),entryId:opened.id,entryAtMs:Number(opened.openedAtMs||Date.now()),attackSelected:'Scarlet Needle',updatedAtMs:Date.now()}).catch(()=>{});
      await this.db.audit('info','scarlet_continuation_opened',{authorizationId,parentEntryId:parentId,rootEntryId,ticker,repeatIndex,maxRepeats,entryId:opened.id,entryPriceCents:Number(opened.entryPriceCents||0),closeToEntryLatencyMs:Math.max(0,Number(opened.openedAtMs||Date.now())-Number(parentEntry.closedAtMs||authorizedAtMs))}).catch(()=>{});
      return {status:'OPENED',authorizationId,repeatIndex,maxRepeats,entry:opened};
    }catch(error){
      await this.db.audit('error','scarlet_continuation_failed',{authorizationId,parentEntryId:parentId,rootEntryId,ticker,repeatIndex,maxRepeats,message:String(error?.message||error)}).catch(()=>{});
      return terminal('continuation_exception',{message:String(error?.message||error)});
    }finally{
      if(unlock)await unlock().catch(()=>{});
      this.scarletContinuationInFlight.delete(authorizationId);
    }
  }

  async freshExecutionSnapshot(ticker) {
    if(typeof this.market?.verifyTickerSnapshot==='function')return this.market.verifyTickerSnapshot(ticker).catch(()=>null);
    if(typeof this.market?.refreshTickerVerified==='function')return this.market.refreshTickerVerified(ticker).catch(()=>null);
    const quote=typeof this.market?.refreshTicker==='function'?await this.market.refreshTicker(ticker).catch(()=>null):null;
    return quote?{quote,marketFresh:true,bookFresh:Boolean(this.market?.getBook?.(ticker))}:null;
  }

  recoveryWatchShouldQueue(prior,signal,now,{isNew=false}={}) {
    if(isNew||signal?.terminal)return true;
    if(!signal?.qualified)return false;
    const at=Math.max(1,Number(now)||Date.now()),last=Math.max(0,Number(prior?.lastAttemptQueuedAtMs||0));
    if(at<Number(prior?.retryNotBeforeMs||0))return false;
    const wasReady=String(prior?.status||'')==='READY';
    const bid=Number(signal?.bidCents??signal?.lastBidCents??-1),ask=Number(signal?.askCents??-1);
    const priceChanged=Number(prior?.lastAttemptBidCents??-1)!==bid||Number(prior?.lastAttemptAskCents??-1)!==ask;
    if(!wasReady)return true;
    if(priceChanged&&at-last>=RECOVERY_WATCH_EXECUTION_GOVERNOR.minimumPriceChangeRetryMs)return true;
    return at-last>=RECOVERY_WATCH_EXECUTION_GOVERNOR.unchangedReadyRetryMs;
  }

  stampRecoveryWatchAttempt(map,authorizationId,signal,now=Date.now()) {
    const id=String(authorizationId||''),prior=map?.get?.(id);if(!prior)return null;
    const next={...prior,lastAttemptQueuedAtMs:Number(now)||Date.now(),lastAttemptBidCents:Number(signal?.bidCents ?? signal?.lastBidCents ?? prior.lastBidCents ?? 0),lastAttemptAskCents:Number(signal?.askCents ?? prior.lastAttemptAskCents ?? 0)};
    map.set(id,next);return next;
  }

  setRecoveryWatchBackoff(map,authorizationId,reason,delayMs) {
    const id=String(authorizationId||''),prior=map?.get?.(id);if(!prior)return null;
    const delay=Math.max(0,Math.floor(Number(delayMs)||0));
    const next={...prior,retryReason:String(reason||'execution_blocked'),retryNotBeforeMs:Date.now()+delay};
    map.set(id,next);return next;
  }

  // Crystal Wall V3 is never armed by a close callback. Crash intelligence
  // on the quote stream is the sole trigger. Keep this compatibility method as
  // an inert surface so an old callback cannot recreate the V2 post-stop path.
  queueCrystalWallContinuation(_entry) { return false; }

  crystalWallContinuationRuntime() {
    if(!(this.crystalWallContinuationInFlight instanceof Set))this.crystalWallContinuationInFlight=new Set();
    if(!(this.crystalWallWatches instanceof Map))this.crystalWallWatches=new Map();
    if(!this.crystalWallContinuationStats||typeof this.crystalWallContinuationStats!=='object')this.crystalWallContinuationStats={version:CRYSTAL_WALL.version,policyRevision:CRYSTAL_WALL.policyRevision,eligible:0,authorized:0,attempted:0,opened:0,blocked:0,watching:0,duplicateSuppressed:0,expired:0,ownedSource:0,trackedSource:0,lastEvent:null};
    return this.crystalWallContinuationStats;
  }

  dropCrystalWallWatch(authorizationId) {
    if(!(this.crystalWallWatches instanceof Map))return null;
    const id=String(authorizationId||''),prior=this.crystalWallWatches.get(id)||null;
    if(!prior)return null;
    this.crystalWallWatches.delete(id);
    const ticker=String(prior?.ticker||'');
    if(ticker&&this.recoveryPriorityTickers instanceof Set){
      const cwStill=[...this.crystalWallWatches.values()].some((w)=>String(w?.ticker||'')===ticker&&!w?.terminal&&String(w?.status||'')!=='EXPIRED');
      const jaStill=[...(this.justiceArrowWatches||new Map()).values()].some((w)=>String(w?.ticker||'')===ticker&&!w?.terminal&&String(w?.status||'')!=='EXPIRED');
      if(!cwStill&&!jaStill)this.recoveryPriorityTickers.delete(ticker);
    }
    return prior;
  }

  observeCrystalWallQuote(q, crashState) {
    const s=this.settings||{};
    if(s.recoveryHunterEnabled!==true||!q?.ticker)return false;
    const ticker=String(q.ticker),now=Date.now();
    const minCrash=Math.max(0,Math.floor(Number.isFinite(Number(s.crystalWallMinCrashCents))?Number(s.crystalWallMinCrashCents):CRYSTAL_WALL.defaultMinCrashCents));
    let newAuthorizationId=null;
    if(crashState?.episodeId){
      const peak=Math.max(0,Number(crashState.preCrashPeakCents||0));
      const trough=Math.max(0,Number(crashState.troughCents||0));
      const crashDepth=Math.max(Number(crashState.crashDepthCents||0),peak>0&&trough>0?peak-trough:0);
      if(crashDepth+1e-9>=minCrash){
        const crashEpisodeId=String(crashState.episodeId),authorizationId=`CRYSTAL-WALL-V3:${crashEpisodeId}`;
        newAuthorizationId=authorizationId;
        let watch=this.crystalWallWatches.get(authorizationId);
        if(!watch){
          // A distinct new CI1 episode supersedes an unconsumed older watch on
          // the same ticker. The old episode remains durable audit history but
          // can no longer race the new trough for execution authority.
          for(const [id,prior] of this.crystalWallWatches){
            if(String(prior?.ticker||'')===ticker&&String(id)!==authorizationId)this.dropCrystalWallWatch(id);
          }
          watch={authorizationId,crashEpisodeId,ticker,eventTicker:String(q.eventTicker||q.ticker),sport:String(crashState.sport||'Unknown'),
            crashStartedAtMs:Number(crashState.crashStartedAtMs||crashState.startedAtMs||now),authorizedAtMs:now,preCrashPeakCents:peak,
            troughCents:trough||Number(q.yesBid||0),troughAtMs:Number(crashState.troughAtMs||now),crashDepthCents:crashDepth,
            upwardTicks:0,lastBidCents:Number(q.yesBid||0),lastAttemptQueuedAtMs:0,status:'CRASH_ARMED'};
          this.crystalWallWatches.set(authorizationId,watch);
          const stats=this.crystalWallContinuationRuntime();stats.eligible+=1;stats.lastEvent={status:'CRASH_ARMED',atMs:now,authorizationId,crashEpisodeId,ticker,crashDepthCents:crashDepth};
          if(this.recoveryPriorityTickers instanceof Set)this.recoveryPriorityTickers.add(ticker);
        }
      }
    }

    // Continue advancing an already-armed watch even after CI1 resets its own
    // research episode to NORMAL. This prevents a temporary liquidity/spread
    // block at the first +5c rebound from permanently choking Crystal Wall.
    const watches=[...this.crystalWallWatches.values()].filter((w)=>String(w?.ticker||'')===ticker);
    for(const prior of watches){
      const signal=crystalWallSignalState(prior,q,s,now);
      const watch={...prior,...signal,authorizationId:String(prior.authorizationId),crashEpisodeId:String(prior.crashEpisodeId),ticker,eventTicker:String(q.eventTicker||prior.eventTicker||ticker),preCrashPeakCents:Math.max(Number(prior.preCrashPeakCents||0),Number(crashState?.preCrashPeakCents||0)),updatedAtMs:now,status:signal.terminal?'EXPIRED':signal.qualified?'READY':signal.reason==='tracking_new_low'?'TRACKING_TROUGH':'REBOUND_CONFIRMING'};
      if(!signal.qualified&&!signal.terminal){watch.retryNotBeforeMs=0;watch.retryReason=null;}
      this.crystalWallWatches.set(String(watch.authorizationId),watch);
      // RWG1: queue authorization/terminal transitions immediately. READY work
      // is price/state-aware: a changed executable quote may retry at 1 Hz, an
      // unchanged READY book only every 5 s, and explicit execution blockers
      // install their own backoff. This removes the former 4/s REST retry loop.
      const isNew=String(watch.authorizationId)===String(newAuthorizationId)&&Number(prior.lastAttemptQueuedAtMs||0)===0;
      if(this.recoveryWatchShouldQueue(prior,signal,now,{isNew})){
        this.stampRecoveryWatchAttempt(this.crystalWallWatches,String(watch.authorizationId),signal,now);
        this.queueCrystalWallWatch(String(watch.authorizationId));
      }
    }
    while(this.crystalWallWatches.size>RECOVERY_WATCH_EXECUTION_GOVERNOR.maximumWatchesPerAttack){const oldest=this.crystalWallWatches.keys().next().value;this.dropCrystalWallWatch(oldest);}
    return watches.length>0;
  }

  queueCrystalWallWatch(authorizationOrTicker) {
    const key=String(authorizationOrTicker||'');
    if(!key||!(this.crystalWallWatches instanceof Map))return false;
    const watches=this.crystalWallWatches.has(key)?[this.crystalWallWatches.get(key)]:[...this.crystalWallWatches.values()].filter((w)=>String(w?.ticker||'')===key);
    if(!watches.length)return false;
    if(!(this.crystalWallContinuationQueue instanceof CoalescingWorkQueue))this.crystalWallContinuationQueue=new CoalescingWorkQueue({budget:this.workBudget,onDeferred:()=>{this.scanRequested=true;},maxConcurrency:1,onError:async(error,k)=>{await this.db.audit('error','crystal_wall_v3_queue',{key:k,message:String(error?.message||error)}).catch(()=>{});}});
    for(const watch of watches)this.crystalWallContinuationQueue.enqueue(`crash:${String(watch.authorizationId)}`,()=>this.attemptCrystalWallAttack(String(watch.authorizationId)));
    return true;
  }

  async attemptCrystalWallAttack(authorizationId) {
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }

  async hydrateCrystalWallV3() {
    this.crystalWallWatches=new Map();
    this.ci1CloneWatches=new Map();
    if(this.settings?.recoveryHunterEnabled!==true||typeof this.db?.opportunityEpisodes!=='function')return;
    const windowMs=Math.max(1,Number(this.settings.recoveryTrackingHours||24))*3600000;
    const sinceMs=Date.now()-windowMs;
    const episodes=await this.db.opportunityEpisodes(this.settings.systemName,{limit:1000,trackingComplete:false,sinceMs}).catch(()=>[]);
    for(const ep of episodes||[]){
      const cw=ep?.athenaDecision?.crystalWall;
      if(String(cw?.version||'')!==CRYSTAL_WALL.version||String(cw?.policyRevision||CRYSTAL_WALL.policyRevision)!==CRYSTAL_WALL.policyRevision)continue;
      const state=String(cw?.status||ep?.athenaDecision?.decision||'').toUpperCase();
      if(ep?.entryId||cw?.terminal===true||['OPENED','EXPIRED','BLOCKED'].includes(state))continue;
      const crashEpisodeId=String(cw?.crashEpisodeId||ep?.boltSnapshot?.crashEpisodeId||'');
      const ticker=String(ep?.ticker||cw?.ticker||'');
      if(!crashEpisodeId||!ticker)continue;
      const authorizationId=String(cw?.authorizationId||ep.id||`CRYSTAL-WALL-V3:${crashEpisodeId}`);
      const watch={
        authorizationId,crashEpisodeId,ticker,eventTicker:String(ep?.eventTicker||cw?.eventTicker||ticker),sport:String(ep?.sport||'Unknown'),
        crashStartedAtMs:Number(ep?.boltAtMs||cw?.crashStartedAtMs||0),authorizedAtMs:Number(cw?.authorizedAtMs||ep?.updatedAtMs||Date.now()),
        preCrashPeakCents:Number(cw?.preCrashPeakCents||ep?.boltSnapshot?.preCrashPeakCents||0),troughCents:Number(cw?.troughCents||0),
        troughAtMs:Number(cw?.troughAtMs||0),crashDepthCents:Number(cw?.crashDepthCents||ep?.boltSnapshot?.crashDepthCents||0),
        reboundCents:Number(cw?.reboundCents||0),upwardTicks:Number(cw?.upwardTicks||0),lastBidCents:Number(cw?.lastBidCents||cw?.troughCents||0),
        lastAttemptQueuedAtMs:0,status:'RESTART_REHYDRATED',sourceKind:String(cw?.sourceKind||'TRACKED_MARKET'),coexistingEntryIds:[...(cw?.coexistingEntryIds||[])].map(String),
      };
      this.crystalWallWatches.set(authorizationId,watch);
      if(this.recoveryPriorityTickers instanceof Set)this.recoveryPriorityTickers.add(ticker);
    }
    const stats=this.crystalWallContinuationRuntime();
    stats.lastEvent=this.crystalWallWatches.size?{status:'RESTART_REHYDRATED',atMs:Date.now(),activeWatches:this.crystalWallWatches.size}:stats.lastEvent;
  }

  rememberAnotherDimension(entry) {
    if(!entry?.id)return;
    if(!(this.anotherDimensionRecent instanceof Map))this.anotherDimensionRecent=new Map();
    if(!(this.anotherDimensionOpenByTicker instanceof Map))this.anotherDimensionOpenByTicker=new Map();
    this.anotherDimensionRecent.delete(String(entry.id));
    this.anotherDimensionRecent.set(String(entry.id),entry);
    while(this.anotherDimensionRecent.size>ANOTHER_DIMENSION.maximumRecentResults){
      const oldest=this.anotherDimensionRecent.keys().next().value;
      this.anotherDimensionRecent.delete(oldest);
    }
    if(openLike(entry.status))this.anotherDimensionOpenByTicker.set(String(entry.ticker),entry);
    else if(this.anotherDimensionOpenByTicker.get(String(entry.ticker))?.id===entry.id)this.anotherDimensionOpenByTicker.delete(String(entry.ticker));
  }

  async hydrateAnotherDimension() {
    this.anotherDimensionOpenByTicker=new Map();
    this.anotherDimensionRecent=new Map();
    this.anotherDimensionRuntime=new Map();
    this.geminiOpenAttemptBookMs=new Map();
    if(typeof this.db?.entriesByConcept!=='function')return;
    const rows=await this.db.entriesByConcept(this.settings.systemName,'Another Dimension',{limit:ANOTHER_DIMENSION.maximumRecentResults}).catch(()=>[]);
    for(const entry of (rows||[]).slice().reverse())this.rememberAnotherDimension(entry);
  }

  anotherDimensionRuntimeState(entry) {
    const id=String(entry?.id||'');
    if(!id)return null;
    if(!(this.anotherDimensionRuntime instanceof Map))this.anotherDimensionRuntime=new Map();
    let state=this.anotherDimensionRuntime.get(id);
    if(!state){
      state={confirmations:0,firstConfirmationAtMs:0,lastBookMs:0,peakPriceCents:Number(entry.entryPriceCents||0),lowestPriceAfterEntryCents:Number(entry.entryPriceCents||0),maeCents:Number(entry.maeCents||0),maeAtMs:entry.maeAtMs||null,lastEvaluation:null};
      this.anotherDimensionRuntime.set(id,state);
    }
    return state;
  }

  evaluateAnotherDimensionExit(entry,q,{now=Date.now(),finalize=false}={}) {
    if(!entry?.id||entry.conceptName!=='Another Dimension'||!openLike(entry.status)||!q)return null;
    const state=this.anotherDimensionRuntimeState(entry);
    const count=Math.max(1,Number(entry.remainingCount??entry.count??0));
    const entryPrice=Number(entry.entryPriceCents||0);
    const entryFee=Number(entry.entryFeeCents||0);
    const bid=Number(q.yesBid||0);
    const required=Math.max(1,Math.floor(Number(entry.entryConfig?.virtualInfinity?.requiredFreshConfirmations??INFINITY_BREAK.defaultRequiredFreshConfirmations)));
    const targetPerContract=Math.max(0.01,Number(entry.entryConfig?.virtualInfinity?.minimumNetPerOriginalContractCents??ANOTHER_DIMENSION.minimumNetPerOriginalContractCents));
    const targetNet=targetPerContract*count;
    const setEvaluation=(extra={})=>{
      state.lastEvaluation={
        universe:'Gemini',attack:'Another Dimension',evaluatedAtMs:now,entryPriceCents:entryPrice,
        currentBidCents:bid,requiredCount:count,confirmations:Number(state.confirmations||0),requiredConfirmations:required,
        targetNetPerOriginalContractCents:targetPerContract,targetNetCents:targetNet,
        ...extra,
      };
      return state.lastEvaluation;
    };
    if(bid>0){
      if(bid>state.peakPriceCents)state.peakPriceCents=bid;
      if(!(state.lowestPriceAfterEntryCents>0)||bid<state.lowestPriceAfterEntryCents){state.lowestPriceAfterEntryCents=bid;state.maeCents=Math.max(0,entryPrice-bid);state.maeAtMs=now;}
    }
    const status=String(q.status||'').toLowerCase();
    if(Boolean(q.result)||FINAL_STATUSES.has(status)){
      const payout=String(q.result||'').toLowerCase()==='yes'?100:0;
      const pnl=(payout-entryPrice)*count-entryFee;
      setEvaluation({action:'CLOSE',holdReason:null,settlement:true,fullPositionExecutable:true,executableCount:count,executableAverageBidCents:payout,executableNetPnlCents:pnl,bookMs:Number(q.updatedAtMs||now)});
      return{action:'CLOSE',closeReason:pnl>0?ANOTHER_DIMENSION.profitableCloseReason:ANOTHER_DIMENSION.lossCloseReason,exitPriceCents:payout,exitAverageCents:payout,exitFeeCents:0,pnlCents:pnl,bookMs:Number(q.updatedAtMs||now),peakPriceCents:state.peakPriceCents,lowestPriceAfterEntryCents:state.lowestPriceAfterEntryCents,maeCents:state.maeCents,maeAtMs:state.maeAtMs,settlement:true};
    }
    const cfg=entry.entryConfig?.virtualInfinity||{};
    const maxBookAge=Math.max(100,Number(cfg.maximumBookAgeMs??INFINITY_BREAK.defaultMaximumBookAgeMs));
    const bookAge=typeof this.market?.bookAgeMs==='function'?this.market.bookAgeMs(entry.ticker,now):Infinity;
    const quoteAge=typeof this.market?.quoteAgeMs==='function'?this.market.quoteAgeMs(entry.ticker,now):Infinity;
    if(bookAge>maxBookAge||quoteAge>maxBookAge||q.bookInvalid){
      setEvaluation({action:'HOLD',holdReason:q.bookInvalid?'invalid_book':'stale_quote_or_book',bookAgeMs:Number.isFinite(bookAge)?bookAge:null,quoteAgeMs:Number.isFinite(quoteAge)?quoteAge:null,maximumBookAgeMs:maxBookAge,fullPositionExecutable:false,executableCount:0,executableAverageBidCents:null,executableNetPnlCents:null});
      return null;
    }
    const executable=this.market?.executableBid?.(entry.ticker,count);
    const executableCount=Math.max(0,Number(executable?.filled||0));
    const fullExecutable=Boolean(executable?.full)&&executableCount+1e-9>=count&&Number.isFinite(Number(executable?.avgCents));
    if(!fullExecutable){
      state.confirmations=0;state.firstConfirmationAtMs=0;state.lastBookMs=0;
      setEvaluation({action:'HOLD',holdReason:'insufficient_full_position_executable_depth',bookAgeMs:bookAge,quoteAgeMs:quoteAge,maximumBookAgeMs:maxBookAge,fullPositionExecutable:false,executableCount,executableAverageBidCents:Number.isFinite(Number(executable?.avgCents))?Number(executable.avgCents):null,executableNetPnlCents:null});
      return null;
    }
    const avgBid=Number(executable.avgCents),bestBid=Number(executable.bestCents??bid);
    const bookMs=Number(this.market?.getBook?.(entry.ticker)?.updatedAtMs||q.updatedAtMs||now);
    const exitFee=String(entry.mode||this.settings.mode||'SIMULATION').toUpperCase()==='LIVE'
      ? kalshiGeneralTakerFeeEstimateCents({count,priceCents:Math.max(0,Math.min(100,avgBid))})
      : Math.max(0,Number(entry.entryConfig?.simFeeCents??this.settings.simFeeCents??0))*count;
    const pnl=(avgBid-entryPrice)*count-entryFee-exitFee;
    const danger=Number(entry.entryConfig?.aurora?.dangerPriceCents??entry.stopPriceCents??0);
    if(danger>0&&bestBid<=danger+1e-9){
      state.confirmations=0;state.firstConfirmationAtMs=0;state.lastBookMs=0;
      setEvaluation({action:'CLOSE',holdReason:null,closeReason:ANOTHER_DIMENSION.lossCloseReason,bookAgeMs:bookAge,quoteAgeMs:quoteAge,bookMs,fullPositionExecutable:true,executableCount,executableAverageBidCents:avgBid,executableBestBidCents:bestBid,executableExitFeeCents:exitFee,executableNetPnlCents:pnl,auroraDangerPriceCents:danger,auroraTouch:true,confirmations:0});
      return{action:'CLOSE',closeReason:ANOTHER_DIMENSION.lossCloseReason,exitPriceCents:Math.round(avgBid),exitAverageCents:avgBid,exitFeeCents:exitFee,pnlCents:pnl,bookMs,peakPriceCents:state.peakPriceCents,lowestPriceAfterEntryCents:state.lowestPriceAfterEntryCents,maeCents:state.maeCents,maeAtMs:state.maeAtMs,auroraTouch:true};
    }
    if(pnl+1e-9<targetNet){
      state.confirmations=0;state.firstConfirmationAtMs=0;state.lastBookMs=0;
      setEvaluation({action:'HOLD',holdReason:'below_plus_one_net_target',bookAgeMs:bookAge,quoteAgeMs:quoteAge,bookMs,fullPositionExecutable:true,executableCount,executableAverageBidCents:avgBid,executableBestBidCents:bestBid,executableExitFeeCents:exitFee,executableNetPnlCents:pnl,auroraDangerPriceCents:danger,confirmations:0});
      return null;
    }
    const windowMs=Math.max(250,Number(cfg.confirmationWindowMs??INFINITY_BREAK.defaultConfirmationWindowMs));
    if(finalize){
      const confirmationFresh=state.confirmations>=required&&state.firstConfirmationAtMs>0&&now-state.firstConfirmationAtMs<=windowMs;
      if(!confirmationFresh){
        setEvaluation({action:'HOLD',holdReason:'profit_confirmation_expired_before_commit',bookAgeMs:bookAge,quoteAgeMs:quoteAge,bookMs,fullPositionExecutable:true,executableCount,executableAverageBidCents:avgBid,executableBestBidCents:bestBid,executableExitFeeCents:exitFee,executableNetPnlCents:pnl,auroraDangerPriceCents:danger,confirmations:Number(state.confirmations||0)});
        return null;
      }
      setEvaluation({action:'CLOSE',holdReason:null,closeReason:ANOTHER_DIMENSION.profitableCloseReason,bookAgeMs:bookAge,quoteAgeMs:quoteAge,bookMs,fullPositionExecutable:true,executableCount,executableAverageBidCents:avgBid,executableBestBidCents:bestBid,executableExitFeeCents:exitFee,executableNetPnlCents:pnl,auroraDangerPriceCents:danger,confirmations:Number(state.confirmations||0),finalRevalidation:true});
      return{action:'CLOSE',closeReason:ANOTHER_DIMENSION.profitableCloseReason,exitPriceCents:Math.round(avgBid),exitAverageCents:avgBid,exitFeeCents:exitFee,pnlCents:pnl,bookMs,peakPriceCents:state.peakPriceCents,lowestPriceAfterEntryCents:state.lowestPriceAfterEntryCents,maeCents:state.maeCents,maeAtMs:state.maeAtMs,confirmations:state.confirmations,finalRevalidation:true};
    }
    if(bookMs===state.lastBookMs){
      setEvaluation({action:'HOLD',holdReason:'waiting_for_fresh_confirmation_book',bookAgeMs:bookAge,quoteAgeMs:quoteAge,bookMs,fullPositionExecutable:true,executableCount,executableAverageBidCents:avgBid,executableBestBidCents:bestBid,executableExitFeeCents:exitFee,executableNetPnlCents:pnl,auroraDangerPriceCents:danger,confirmations:Number(state.confirmations||0)});
      return null;
    }
    if(!state.firstConfirmationAtMs||now-state.firstConfirmationAtMs>windowMs){state.confirmations=1;state.firstConfirmationAtMs=now;}
    else state.confirmations+=1;
    state.lastBookMs=bookMs;
    if(state.confirmations<required){
      setEvaluation({action:'HOLD',holdReason:`profit_confirmation_${state.confirmations}_of_${required}`,bookAgeMs:bookAge,quoteAgeMs:quoteAge,bookMs,fullPositionExecutable:true,executableCount,executableAverageBidCents:avgBid,executableBestBidCents:bestBid,executableExitFeeCents:exitFee,executableNetPnlCents:pnl,auroraDangerPriceCents:danger,confirmations:state.confirmations});
      return null;
    }
    setEvaluation({action:'CLOSE_PENDING_COMMIT',holdReason:null,bookAgeMs:bookAge,quoteAgeMs:quoteAge,bookMs,fullPositionExecutable:true,executableCount,executableAverageBidCents:avgBid,executableBestBidCents:bestBid,executableExitFeeCents:exitFee,executableNetPnlCents:pnl,auroraDangerPriceCents:danger,confirmations:state.confirmations});
    return{action:'CLOSE',closeReason:ANOTHER_DIMENSION.profitableCloseReason,exitPriceCents:Math.round(avgBid),exitAverageCents:avgBid,exitFeeCents:exitFee,pnlCents:pnl,bookMs,peakPriceCents:state.peakPriceCents,lowestPriceAfterEntryCents:state.lowestPriceAfterEntryCents,maeCents:state.maeCents,maeAtMs:state.maeAtMs,confirmations:state.confirmations};
  }

  observeAnotherDimensionQuote(q) {
    if(!q?.ticker||!this.strategy)return;
    const ticker=String(q.ticker);
    const sources=this.activeCosmosByTicker?.get?.(ticker)||[];
    for(const source of sources){
      const id=String(source?.id||'');if(!id)continue;
      if(!(this.anotherDimensionSourcePeaks instanceof Map))this.anotherDimensionSourcePeaks=new Map();
      const prior=Math.max(Number(source.entryPriceCents||0),Number(source.peakPriceCents||0),Number(this.anotherDimensionSourcePeaks.get(id)||0));
      const next=Math.max(prior,Number(q.yesBid||0));
      this.anotherDimensionSourcePeaks.set(id,next);
    }
    const open=this.anotherDimensionOpenByTicker.get(ticker);
    if(open&&openLike(open.status)){
      const decision=this.evaluateAnotherDimensionExit(open,q);
      if(decision?.action==='CLOSE'){
        this.anotherDimensionQueue.enqueue(`close:${open.id}`,async()=>{
          const durable=typeof this.db?.entryById==='function'?await this.db.entryById(open.id).catch(()=>null):open;
          if(!durable||!openLike(durable.status)||durable.conceptName!=='Another Dimension')return;
          // Re-prove the market/book at commit time, but do NOT demand a third
          // book merely because the second qualifying book already completed the
          // configured confirmation sequence. R62 re-ran the normal evaluator on
          // the same book and accidentally canceled every profitable close.
          let freshQ=this.market?.getQuote?.(ticker)||q;
          if(typeof this.market?.verifyTickerSnapshot==='function'||typeof this.market?.refreshTickerVerified==='function'){
            const refreshed=await this.freshExecutionSnapshot(ticker);
            if(!refreshed?.marketFresh||!refreshed?.bookFresh||!refreshed?.quote)return;
            freshQ=refreshed.quote;
          }
          const finalDecision=this.evaluateAnotherDimensionExit(durable,freshQ,{finalize:true});
          if(finalDecision?.action!=='CLOSE')return;
          const closed=await this.strategy.closeAnotherDimensionShadow(durable,finalDecision);
          if(closed)this.rememberAnotherDimension(closed);
        });
      }
      return;
    }
    if(!this.running||!this.referenceSignalGate().allowed)return;
    if(this.settings?.geminiEnabled!==true)return;
    if(!sources.length)return;
    const entryWorkRevision=this.runtimeSettingsSafetyRevision||0;
    const queuedScope={...this.settings};
    const entryStillCurrent=()=>this.running===true
      &&entryWorkRevision===(this.runtimeSettingsSafetyRevision||0)
      &&sameShadowScope(queuedScope,this.settings)&&this.referenceSignalGate().allowed;
    // Same visible market book should produce at most one durable Gemini-open
    // attempt. This bounds DB/lock churn without changing the qualification.
    const bookMs=Number(this.market?.getBook?.(ticker)?.updatedAtMs||q.updatedAtMs||0);
    if(bookMs>0&&Number(this.geminiOpenAttemptBookMs?.get?.(ticker)||0)===bookMs)return;
    for(const source of sources){
      const peak=this.anotherDimensionSourcePeaks.get(String(source.id));
      const qualification=anotherDimensionQualification(source,q,this.settings,{sourcePeakCents:peak});
      if(!qualification.ok)continue;
      if(bookMs>0){
        if(!(this.geminiOpenAttemptBookMs instanceof Map))this.geminiOpenAttemptBookMs=new Map();
        this.geminiOpenAttemptBookMs.set(ticker,bookMs);
        while(this.geminiOpenAttemptBookMs.size>2048)this.geminiOpenAttemptBookMs.delete(this.geminiOpenAttemptBookMs.keys().next().value);
      }
      this.anotherDimensionStats.qualified+=1;
      this.anotherDimensionStats.lastEvent={status:'QUALIFIED',atMs:Date.now(),universe:'Gemini',attack:'Another Dimension',sourceTradeId:source.id,ticker,riseCents:qualification.riseCents,pullbackCents:qualification.pullbackCents};
      this.anotherDimensionQueue.enqueue(`open:${ticker}`,async()=>{
        if(!entryStillCurrent()||this.anotherDimensionOpenByTicker.has(ticker))return;
        const durable=typeof this.db?.entryById==='function'?await this.db.entryById(source.id).catch(()=>null):source;
        if(!entryStillCurrent()||!durable||durable.archived===true
          ||!openLike(durable.status)||!ACTIVE_FEEDER_CONCEPTS.has(String(durable.conceptName||'')))return;
        let unlock=null;
        try{
          if(typeof this.db?.acquireHunterTickerLock==='function')unlock=await this.db.acquireHunterTickerLock(this.settings.systemName,`gemini-another-dimension:${ticker}`);
          if(typeof this.db?.acquireHunterTickerLock==='function'&&!unlock){this.anotherDimensionStats.blocked+=1;return;}
          if(!entryStillCurrent())return;
          const freshQ=this.market?.getQuote?.(ticker)||q;
          const opened=await this.strategy.createAnotherDimensionShadow(durable,freshQ,{
            sourcePeakCents:this.anotherDimensionSourcePeaks.get(String(durable.id)),isCurrent:entryStillCurrent});
          if(opened&&entryStillCurrent()){this.anotherDimensionStats.opened+=1;this.rememberAnotherDimension(opened);this.anotherDimensionStats.lastEvent={status:'OPENED',atMs:Date.now(),universe:'Gemini',attack:'Another Dimension',entryId:opened.id,sourceTradeId:opened.sourceTradeId,ticker};}
        }finally{if(unlock)await unlock().catch(()=>{});}
      });
      break;
    }
  }

  // Compatibility surface only: SJA2 is never authorized by a Gemini /
  // Another Dimension close. Retaining this inert callback makes old event
  // wiring harmless during rolling deployments.
  queueJusticeArrowContinuation(_entry) { return false; }
  async handleJusticeArrowContinuation() { return {status:'IGNORED',reason:'justice_arrow_v2_independent_crash_authority'}; }

  justiceArrowRuntime() {
    if(!(this.justiceArrowInFlight instanceof Set))this.justiceArrowInFlight=new Set();
    if(!(this.justiceArrowWatches instanceof Map))this.justiceArrowWatches=new Map();
    if(!this.justiceArrowStats||typeof this.justiceArrowStats!=='object')this.justiceArrowStats={version:SAGITTARIUS_JUSTICE_ARROW.version,policyRevision:SAGITTARIUS_JUSTICE_ARROW.policyRevision,eligible:0,authorized:0,attempted:0,opened:0,blocked:0,watching:0,duplicateSuppressed:0,expired:0,ownedSource:0,trackedSource:0,modeMismatchBlocked:0,lastEvent:null};
    return this.justiceArrowStats;
  }

  dropJusticeArrowWatch(authorizationId) {
    if(!(this.justiceArrowWatches instanceof Map))return null;
    const id=String(authorizationId||''),prior=this.justiceArrowWatches.get(id)||null;
    if(!prior)return null;
    this.justiceArrowWatches.delete(id);
    const ticker=String(prior?.ticker||'');
    if(ticker&&this.recoveryPriorityTickers instanceof Set){
      const cwStill=[...(this.crystalWallWatches||new Map()).values()].some((w)=>String(w?.ticker||'')===ticker&&!w?.terminal&&String(w?.status||'')!=='EXPIRED');
      const jaStill=[...this.justiceArrowWatches.values()].some((w)=>String(w?.ticker||'')===ticker&&!w?.terminal&&String(w?.status||'')!=='EXPIRED');
      if(!cwStill&&!jaStill)this.recoveryPriorityTickers.delete(ticker);
    }
    return prior;
  }

  observeJusticeArrowQuote(q, crashState) {
    const s=this.settings||{};
    if(s.justiceArrowEnabled!==true||!q?.ticker)return false;
    const ticker=String(q.ticker),now=Date.now();
    const minCrash=Math.max(0,Math.floor(Number.isFinite(Number(s.justiceArrowMinCrashCents))?Number(s.justiceArrowMinCrashCents):SAGITTARIUS_JUSTICE_ARROW.defaultMinCrashCents));
    let newAuthorizationId=null;
    if(crashState?.episodeId){
      const peak=Math.max(0,Number(crashState.preCrashPeakCents||0));
      const trough=Math.max(0,Number(crashState.troughCents||0));
      const crashDepth=Math.max(Number(crashState.crashDepthCents||0),peak>0&&trough>0?peak-trough:0);
      if(crashDepth+1e-9>=minCrash){
        const crashEpisodeId=String(crashState.episodeId),authorizationId=`JUSTICE-ARROW-V2:${crashEpisodeId}`;
        newAuthorizationId=authorizationId;
        let watch=this.justiceArrowWatches.get(authorizationId);
        if(!watch){
          for(const [id,prior] of this.justiceArrowWatches){
            if(String(prior?.ticker||'')===ticker&&String(id)!==authorizationId)this.dropJusticeArrowWatch(id);
          }
          watch={authorizationId,crashEpisodeId,ticker,eventTicker:String(q.eventTicker||q.ticker),sport:String(crashState.sport||'Unknown'),
            crashStartedAtMs:Number(crashState.crashStartedAtMs||crashState.startedAtMs||now),authorizedAtMs:now,preCrashPeakCents:peak,
            troughCents:trough||Number(q.yesBid||0),troughAtMs:Number(crashState.troughAtMs||now),crashDepthCents:crashDepth,
            upwardTicks:0,lastBidCents:Number(q.yesBid||0),lastAttemptQueuedAtMs:0,status:'CRASH_ARMED'};
          this.justiceArrowWatches.set(authorizationId,watch);
          const stats=this.justiceArrowRuntime();stats.eligible+=1;stats.lastEvent={status:'CRASH_ARMED',atMs:now,authorizationId,crashEpisodeId,ticker,crashDepthCents:crashDepth};
          if(this.recoveryPriorityTickers instanceof Set)this.recoveryPriorityTickers.add(ticker);
        }
      }
    }

    // SJA2 has the same continuity contract as Crystal Wall: after a crash is
    // armed, CI1 may reset its research state without erasing the live recovery
    // watch. This is essential when liquidity/spread blocks the first rebound.
    const watches=[...this.justiceArrowWatches.values()].filter((w)=>String(w?.ticker||'')===ticker);
    for(const prior of watches){
      const signal=justiceArrowSignalState(prior,q,s,now);
      const watch={...prior,...signal,authorizationId:String(prior.authorizationId),crashEpisodeId:String(prior.crashEpisodeId),ticker,eventTicker:String(q.eventTicker||prior.eventTicker||ticker),preCrashPeakCents:Math.max(Number(prior.preCrashPeakCents||0),Number(crashState?.preCrashPeakCents||0)),updatedAtMs:now,status:signal.terminal?'EXPIRED':signal.qualified?'READY':signal.reason==='tracking_new_low'?'TRACKING_TROUGH':'REBOUND_CONFIRMING'};
      if(!signal.qualified&&!signal.terminal){watch.retryNotBeforeMs=0;watch.retryReason=null;}
      this.justiceArrowWatches.set(String(watch.authorizationId),watch);
      const isNew=String(watch.authorizationId)===String(newAuthorizationId)&&Number(prior.lastAttemptQueuedAtMs||0)===0;
      if(this.recoveryWatchShouldQueue(prior,signal,now,{isNew})){
        this.stampRecoveryWatchAttempt(this.justiceArrowWatches,String(watch.authorizationId),signal,now);
        this.queueJusticeArrowWatch(String(watch.authorizationId));
      }
    }
    while(this.justiceArrowWatches.size>RECOVERY_WATCH_EXECUTION_GOVERNOR.maximumWatchesPerAttack){const oldest=this.justiceArrowWatches.keys().next().value;this.dropJusticeArrowWatch(oldest);}
    return watches.length>0;
  }

  // SE2-R5 post-Aurora recovery watches. Entry is impossible until the watch
  // and every consumed quote have been durably committed with revision CAS.
  // Completed/expired parents retain a terminal DB row; restart never re-arms.
  starlightRecoveryRuntime(){
    if(!(this.starlightRecoveryWatches instanceof Map))this.starlightRecoveryWatches=new Map();
    if(!(this.starlightRecoveryInFlight instanceof Set))this.starlightRecoveryInFlight=new Set();
    if(!(this.starlightRecoveryQuoteJobs instanceof Map))this.starlightRecoveryQuoteJobs=new Map();
    if(!(this.starlightRecoveryPendingQuotes instanceof Map))this.starlightRecoveryPendingQuotes=new Map();
    if(!(this.starlightRecoveryArmWrites instanceof Map))this.starlightRecoveryArmWrites=new Map();
    if(!(this.starlightKnownParents instanceof Set))this.starlightKnownParents=new Set();
    if(!this.starlightRecoveryStats)this.starlightRecoveryStats={armed:0,qualified:0,opened:0,blocked:0,expired:0,selfChainBlocked:0,orphanReconciliations:0,orphansArmed:0,pendingQuoteReorders:0,pendingQuoteOverflows:0,lastEvent:null,lastOrphanReconciliation:null,lastOrphanError:null,lastRehydrateError:null};
    return this.starlightRecoveryStats;
  }

  starlightScopeMatches(w){
    const s=this.settings||{};
    return String(w.systemName)===String(s.systemName)
      &&String(w.ownerId)===String(s.ownerId)
      &&String(w.mode)===String(s.mode)
      &&Number(w.resetEpoch||0)===Number(s.resetTimestampMs||0);
  }

  armStarlightRecovery(entry){
    // New shadows enter through acceptCommittedShadowStop ONLY. Legacy real
    // watches already in PostgreSQL remain recoverable; do not mint new watches
    // from pre-cutover rows or caller-supplied closed-record JSON.
    if(isShadowSaintEntry(entry) || this.db?.shadowArchitectureRequired===true)return false;
    const s=this.settings||{},stats=this.starlightRecoveryRuntime();
    if(s.crashRecoveryHunterEnabled!==true||!entry?.id||!entry?.ticker)return false;
    const family=executionMarketFamilyExclusion(entry?.ticker,s,{concept:entry?.conceptName});
    if(family.blocked){
      void this.db?.audit?.('info','starlight_arm_market_family_blocked',{parentEntryId:entry?.id,ticker:entry?.ticker,reason:family.reason,primaryRule:family.primaryRule}).catch?.(()=>{});
      return false;
    }
    const concept=String(entry.conceptName||''),reason=String(entry.closeReason||'');
    if(concept==='Crash Recovery Hunter'){stats.selfChainBlocked++;return false;}
    // LP-SCALEIN-V1 hard rule: a Lightning Plasma loss never arms Starlight and
    // never creates a follow-up of any kind.
    if(!lightningPlasmaLossMayArmStarlight(entry)){
      stats.lpLossNoFollowUp=(stats.lpLossNoFollowUp||0)+1;
      return false;
    }
    if(String(entry.status)!=='closed'||reason!=='hard_stop_loss'||!ACTIVE_PORTFOLIO_CONCEPTS.has(concept)||entry.archived===true)return false;
    if(String(entry.mode)!==String(s.mode)||String(entry.systemName)!==String(s.systemName)
      ||String(entry.ownerId)!==String(s.ownerId))return false;
    const now=Date.now(),closedAt=Number(entry.closedAtMs||0),epoch=Number(s.resetTimestampMs||0);
    const obsMin=Math.max(0,Math.min(1000,Math.round(Number(s.crashRecoveryHunterObservationMinutes)||0)));
    // SE2-R6: after a stop-loss, the watch's lifetime is governed by market
    // finality, not a hidden six-hour cap. The configured observation only
    // determines EARLIEST eligibility; it does not prescribe an expiry.
    if(!Number.isFinite(closedAt)||closedAt<=0||closedAt>now+2000||closedAt<epoch)return false;
    const id=`STARLIGHT-RECOVERY:${entry.id}`;
    if(this.starlightKnownParents.has(id)||this.starlightRecoveryWatches.has(id))return false;
    const stopPrice=Number(entry.exitPriceCents??entry.currentPriceCents);
    if(!Number.isFinite(stopPrice)||stopPrice<0||stopPrice>100)return false;
    this.starlightKnownParents.add(id);
    const shadowParent=entry?.entryConfig?.executionClass===SHADOW_SAINT_ARCHITECTURE.classification;
    const watch={authorizationId:id,parentEntryId:String(entry.id),parentConcept:concept,
      authorization:shadowParent?SHADOW_SAINT_ARCHITECTURE.authorization:'REAL_PARENT_HARD_STOP',
      systemName:String(s.systemName),ownerId:String(s.ownerId),mode:String(s.mode),resetEpoch:epoch,
      ticker:String(entry.ticker),eventTicker:String(entry.eventTicker||entry.ticker),sport:String(entry.sport||'Unknown'),
      armedAtMs:closedAt,releaseAtMs:closedAt+obsMin*60_000,expiresAtMs:Number.MAX_SAFE_INTEGER,
      stopPriceCents:stopPrice,peakSinceArmCents:stopPrice,troughSinceArmCents:stopPrice,
      crashConfirmedAtMs:0,upwardTicks:0,lastBidCents:stopPrice,lastQuoteAtMs:0,
      status:'ARMED',attempts:0,revision:0,updatedAtMs:now};
    this.armStarlightModelClones(entry,watch);
    this.starlightRecoveryWatches.set(id,watch);
    const canPersist=typeof this.db?.insertStarlightWatch==='function';
    const persist=canPersist?this.db.insertStarlightWatch(watch).then(async(saved)=>{
      // A timeout can happen AFTER the insert committed. Read by its exact
      // scoped identity rather than inventing a second parent watch.
      const existing=saved||await this.db.starlightWatch?.(watch);
      if(!existing){
        const active=this.starlightRecoveryWatches.get(id);
        if(active)this.starlightRecoveryWatches.set(id,{...active,status:'PERSIST_FAILED'});
        return false;
      }
      const active=this.starlightRecoveryWatches.get(id);
      if(active){
        if(['CONSUMED','BLOCKED','EXPIRED'].includes(String(existing.status)))this.starlightRecoveryWatches.delete(id);
        else this.starlightRecoveryWatches.set(id,{...existing.watch,revision:Number(existing.revision)});
      }
      return true;
    }).catch((error)=>{
      const active=this.starlightRecoveryWatches.get(id);
      if(active)this.starlightRecoveryWatches.set(id,{...active,status:'PERSIST_FAILED'});
      void this.db?.audit?.('error','starlight_arm_persistence_failed',{authorizationId:id,error:String(error?.message||error)}).catch?.(()=>{});
      return false;
    }):Promise.resolve(false);
    this.starlightRecoveryArmWrites.set(id,persist);
    void persist.finally(()=>this.starlightRecoveryArmWrites.delete(id));
    stats.armed++;
    stats.lastEvent={status:'ARMED',atMs:now,authorizationId:id,ticker:entry.ticker,parentConcept:concept};
    if(this.recoveryPriorityTickers instanceof Set)this.recoveryPriorityTickers.add(String(entry.ticker));
    if(s.crashRecoveryHunterLinkEnabled===true){
      this.starlightLinkJob=(async()=>{
        const write=this.starlightRecoveryArmWrites?.get(id);
        // RCV2: initial Link admission uses the same ticker lane as durable
        // recovery and resumed seats. The previous direct call bypassed RCV1
        // and could collide with another same-ticker recovery parent.
        if(write && !(await write))return {status:'WATCHING',reason:'watch_persistence_pending'};
        return this.scheduleStarlightLink(id)
          ?{status:'QUEUED',reason:'ticker_recovery_lane_claimed'}
          :{status:'WATCHING',reason:'ticker_recovery_lane_busy'};
      })().catch((error)=>{
        void this.db?.audit?.('error','starlight_link_failed',{authorizationId:id,message:String(error?.message||error)}).catch?.(()=>{});
        return {status:'ERROR',reason:String(error?.message||error)};
      });
    }
    return true;
  }


  armStarlightModelClones(entry, starlightWatch){
    // R46-R6: Plasma and Arrow are independent Athena-loss watches.
    // They are no longer clones of the Starlight watch.
    return;
    const s=this.settings||{};
    if(!(this.starlightModelClones instanceof Map))this.starlightModelClones=new Map();
    const concepts=[];
    if(s.lightningPlasmaEnabled===true)concepts.push('Lightning Plasma');
    if(s.sagittariusArrowEnabled===true)concepts.push('Sagittarius Arrow Recovery');
    const stored=new Map((starlightWatch.modelClones||[]).map(c=>[c.id,c]));
    const clones=[];
    for(const concept of concepts){
      const id=`STARLIGHT-CLONE:${concept}:${entry.id||starlightWatch.parentEntryId}`;
      if(this.starlightModelClones.has(id)){clones.push(this.starlightModelClones.get(id));continue;}
      const prior=stored.get(id)||{};
      const clone={...starlightWatch,id,concept,starlightModelClone:true,
        parentEntryId:entry.id||starlightWatch.parentEntryId,status:prior.status||'ARMED',settingsSource:'STARLIGHT',
        lastAttemptReason:prior.lastAttemptReason||null,attempts:Number(prior.attempts||0),
        openedSeatIds:[...(prior.openedSeatIds||[])],maximumSeats:Number(prior.maximumSeats||0)||null,childId:prior.childId||null};
      this.starlightModelClones.set(id,clone);
      clones.push(clone);
    }
    starlightWatch.modelClones=clones.map(c=>({id:c.id,concept:c.concept,status:c.status,openedSeatIds:[...(c.openedSeatIds||[])],maximumSeats:c.maximumSeats||null,childId:c.childId||null,lastAttemptReason:c.lastAttemptReason||null,attempts:Number(c.attempts||0)}));
  }

  armIndependentRecovery(entry, concept){
    const s=this.settings||{};
    // R15: new LP authority is exclusively a filled CAPITAL Starlight parent.
    // Existing independent LP intents remain available to broker reconciliation.
    if(concept!=='Sagittarius Arrow Recovery')return false;
    if(!(this.independentRecoveryWatches instanceof Map))this.independentRecoveryWatches=new Map();
    if(!entry?.id||!entry?.ticker)return false;
    const enabled = concept==='Lightning Plasma' ? s.lightningPlasmaEnabled===true
      : concept==='Sagittarius Arrow Recovery' ? s.sagittariusArrowEnabled===true : false;
    if(!enabled)return false;
    const id=`INDEPENDENT:${concept}:${entry.id}`;
    if(this.independentRecoveryWatches.has(id))return false;
    const stopPrice=Number(entry.exitPriceCents??entry.currentPriceCents);
    if(!Number.isFinite(stopPrice)||stopPrice<0||stopPrice>100)return false;
    const now=Date.now(),closedAt=Number(entry.closedAtMs||now);
    const obsKey=concept==='Lightning Plasma'?'lightningPlasmaObservationMinutes'
      :concept==='Sagittarius Arrow Recovery'?'sagittariusArrowObservationMinutes'
      :'crashRecoveryHunterObservationMinutes';
    const obsMin=Math.max(0,Math.min(1000,Math.round(Number(s[obsKey])||0)));
    const watch={authorizationId:id,parentEntryId:String(entry.id),parentConcept:'Athena Exclamation',
      concept,authorization:'VALID_SHADOW_HARD_STOP',
      systemName:String(s.systemName),ownerId:String(s.ownerId),mode:String(s.mode),
      resetEpoch:Number(s.resetTimestampMs||0),
      ticker:String(entry.ticker),eventTicker:String(entry.eventTicker||entry.ticker),
      sport:String(entry.sport||'Unknown'),
      armedAtMs:closedAt,releaseAtMs:closedAt+obsMin*60_000,expiresAtMs:Number.MAX_SAFE_INTEGER,
      stopPriceCents:stopPrice,peakSinceArmCents:stopPrice,troughSinceArmCents:stopPrice,
      crashConfirmedAtMs:0,upwardTicks:0,lastBidCents:stopPrice,lastQuoteAtMs:0,
      status:'ARMED',attempts:0,revision:0,updatedAtMs:now,independentRecovery:true,
      link:concept==='Lightning Plasma'?s.lightningPlasmaLinkEnabled===true:s.sagittariusArrowLinkEnabled===true};
    this.independentRecoveryWatches.set(id,watch);
    if(typeof this.db?.insertIndependentWatch==='function'){
      void this.db.insertIndependentWatch(watch).then(saved=>{
        if(saved){
          const active=this.independentRecoveryWatches.get(id);
          if(active)this.independentRecoveryWatches.set(id,{...active,revision:Number(saved.revision)});
        }
      }).catch(error=>{
        this.independentRecoveryBootPending=true;
        this.independentRecoveryLastError=String(error?.message||error);
      });
    }
    return true;
  }

  independentGeometrySettings(concept, s){
    const overlay={...s};
    if(concept==='Lightning Plasma'){
      overlay.crashRecoveryHunterMinCrashCents=Number(s.lightningPlasmaMinCrashCents||0);
      overlay.crashRecoveryHunterMinReboundCents=Number(s.lightningPlasmaMinReboundCents||0);
      overlay.crashRecoveryHunterMinUpwardTicks=Number(s.lightningPlasmaMinUpwardTicks||0);
      overlay.crashRecoveryMinEntryCents=Number(s.lightningPlasmaMinEntryCents||0);
      overlay.crashRecoveryMaxEntryCents=Number(s.lightningPlasmaMaxEntryCents??100);
      overlay.crashRecoveryHunterObservationMinutes=Number(s.lightningPlasmaObservationMinutes||0);
    }else if(concept==='Sagittarius Arrow Recovery'){
      overlay.crashRecoveryHunterMinCrashCents=Number(s.sagittariusArrowMinCrashCents||0);
      overlay.crashRecoveryHunterMinReboundCents=Number(s.sagittariusArrowMinReboundCents||0);
      overlay.crashRecoveryHunterMinUpwardTicks=Number(s.sagittariusArrowMinUpwardTicks||0);
      overlay.crashRecoveryMinEntryCents=Number(s.sagittariusArrowMinEntryCents||0);
      overlay.crashRecoveryMaxEntryCents=Number(s.sagittariusArrowMaxEntryCents??100);
      overlay.crashRecoveryHunterObservationMinutes=Number(s.sagittariusArrowObservationMinutes||0);
    }
    return overlay;
  }

  async rehydrateIndependentRecovery(){
    const s=this.settings||{};
    if(!(this.independentRecoveryWatches instanceof Map))this.independentRecoveryWatches=new Map();
    if(typeof this.db?.independentWatches!=='function')return 0;
    const scope={systemName:s.systemName,ownerId:s.ownerId,mode:s.mode,resetEpoch:Number(s.resetTimestampMs||0)};
    let rows=[];
    try{
      // Retry a previously failed initial insert using the same immutable ID.
      for(const w of this.independentRecoveryWatches.values()){
        if(Number(w.revision)>0||w.concept!=='Sagittarius Arrow Recovery')continue;
        if(typeof this.db.insertIndependentWatch==='function')await this.db.insertIndependentWatch(w);
      }
      rows=await this.db.independentWatches(scope);
    }catch(error){
      this.independentRecoveryBootPending=true;
      this.independentRecoveryLastError=String(error?.message||error);
      throw error;
    }
    let n=0,retryRequired=false;
    for(const watch of rows||[]){
      if(['CONSUMED','BLOCKED','EXPIRED'].includes(String(watch.status)))continue;
      const id=String(watch.authorizationId||'');
      if(!id)continue;
      if(['systemName','ownerId','mode'].some(k=>String(watch[k])!==String(s[k]))
        ||Number(watch.resetEpoch)!==Number(s.resetTimestampMs||0))continue;
      const prior=this.independentRecoveryWatches.get(id);
      // A concurrent quote evaluator can already have committed a newer CAS.
      if(prior&&Number(prior.revision)>Number(watch.revision))continue;
      try{
        const book=await this.independentRecoverySeatBook(watch);
        const next={...watch,status:book.status,maximumSeats:book.maximumSeats,
          openedSeatIds:book.fundedIds,childId:book.pendingIds?.[0]||book.fundedIds?.at(-1)||null,
          lastAttemptReason:book.reason};
        const changed=next.status!==watch.status||JSON.stringify(next.openedSeatIds)!==JSON.stringify(watch.openedSeatIds||[])
          ||Number(next.maximumSeats)!==Number(watch.maximumSeats||0);
        if(changed&&Number(watch.revision)>0){
          const committed=await this.db.updateIndependentWatch(next,Number(watch.revision));
          if(!committed||Number(committed.revision)!==Number(watch.revision)+1){
            retryRequired=true;
            continue;
          }
          next.revision=Number(committed.revision);next.status=committed.status;
        }
        this.independentRecoveryWatches.set(id,next);
      }catch(error){
        this.independentRecoveryBootPending=true;
        this.independentRecoveryLastError=String(error?.message||error);
        throw error;
      }
      n++;
    }
    this.independentRecoveryBootPending=retryRequired;
    this.independentRecoveryLastError=null;
    return n;
  }

  async independentRecoverySeatBook(watch){
    if(typeof this.db?.independentRecoverySeatRows!=='function')
      throw new Error('independent_scoped_seat_reader_unavailable');
    const rows=await this.db.independentRecoverySeatRows(watch);
    return independentSeatState(rows,watch,this.settings);
  }

  async evaluateIndependentRecovery(){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }

  async evaluateStarlightModelClones(){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }

  async cloneSeatsFromBook(watch){
    // No 5,000-row truncated global scan and no in-memory fallback on a read
    // failure. The durable parent/owner/mode/reset-scoped book is authoritative.
    if(typeof this.db?.starlightModelCloneSeatRows!=='function')
      return {ok:false,reason:'clone_scoped_seat_reader_unavailable'};
    let rows;
    try{rows=await this.db.starlightModelCloneSeatRows(watch);}catch{
      return {ok:false,reason:'clone_scoped_seat_read_failed'};
    }
    if(!Array.isArray(rows))return {ok:false,reason:'clone_scoped_seat_result_invalid'};
    const fundedIds=[],unresolvedIds=[],occupiedSeats=[],retryGenerations={};
    const bySeat=new Map();
    for(const row of rows){
      const seat=Number(row.entryConfig?.modelCloneCapital?.seat),epoch=Number(row.entryConfig?.modelCloneCapital?.resetEpoch);
      const generation=Number(row.entryConfig?.modelCloneCapital?.attemptGeneration??0);
      const stamp=row.entryConfig?.modelCloneCapital;
      if(!row.id||row.entryConfig?.starlightModelClone!==true
        ||stamp?.version!==MODEL_CLONE_CAPITAL_VERSION
        ||row.conceptName!==watch.concept||stamp?.concept!==watch.concept
        ||stamp?.positionId!==row.id||String(stamp?.parentEntryId)!==String(watch.parentEntryId)
        ||String(row.sourceTradeId)!==String(watch.parentEntryId)
        ||String(row.ownerId)!==String(watch.ownerId)||String(row.systemName)!==String(watch.systemName)
        ||String(row.mode)!==String(watch.mode)||epoch!==Number(watch.resetEpoch)
        ||!Number.isSafeInteger(seat)||seat<1||seat>20
        ||!Number.isSafeInteger(generation)||generation<0||generation>MODEL_CLONE_MAX_RETRY_GENERATION
        ||row.id!==modelCloneCapitalId({systemName:watch.systemName,ownerId:watch.ownerId,
          mode:watch.mode,resetEpoch:watch.resetEpoch,parentEntryId:watch.parentEntryId,
          concept:watch.concept,seat,attemptGeneration:generation}))
        return {ok:false,reason:'clone_scoped_seat_identity_conflict'};
      const set=bySeat.get(seat)||[];set.push({row,generation});bySeat.set(seat,set);
    }
    for(const [seat,attempts] of bySeat){
      attempts.sort((a,b)=>a.generation-b.generation);
      for(let j=0;j<attempts.length;j++){
        if(attempts[j].generation!==j)
          return {ok:false,reason:'clone_no_send_attempt_history_gap'};
        if(j<attempts.length-1&&!modelCloneCertifiedLocalNoSend(attempts[j].row))
          return {ok:false,reason:'clone_previous_attempt_not_proven_unsent'};
      }
      const latest=attempts[attempts.length-1],row=latest.row;
      const funded=['open','closed','exit_pending','pending_recovery'].includes(String(row.status))
        &&(row.mode!=='LIVE'||verifiedLiveCapitalParentEntryFill(row).ok===true);
      if(funded){fundedIds.push(row.id);occupiedSeats.push(seat);}
      else if(modelCloneCertifiedLocalNoSend(row)
        &&latest.generation<MODEL_CLONE_MAX_RETRY_GENERATION){
        retryGenerations[seat]=latest.generation+1;
      }else{unresolvedIds.push(row.id);occupiedSeats.push(seat);}
    }
    return {ok:true,fundedIds,unresolvedIds,occupiedSeats,retryGenerations};
  }

  persistCloneSeatProgress(parentEntryId, clone){
    const parentId=`STARLIGHT-RECOVERY:${parentEntryId}`;
    const parent=this.starlightRecoveryWatches?.get(parentId);
    if(!parent)return;
    const stamp={id:clone.id,concept:clone.concept,status:clone.status,
      openedSeatIds:[...(clone.openedSeatIds||[])],maximumSeats:clone.maximumSeats||null,
      childId:clone.childId||null,lastAttemptReason:clone.lastAttemptReason||null,
      attempts:Number(clone.attempts||0)};
    parent.modelClones=[...(parent.modelClones||[]).filter(c=>c.id!==clone.id),stamp];
    if(!(Number(parent.revision)>0)
      ||typeof this.db?.mergeStarlightModelCloneProgress!=='function')return;
    this.cloneSeatWrites=this.cloneSeatWrites||new Map();
    const run=async()=>{
      for(let attempt=0;attempt<2;attempt++){
        const current=this.starlightRecoveryWatches.get(parentId);
        if(!current)return;
        const saved=await this.db.mergeStarlightModelCloneProgress(current,stamp);
        if(saved){
          // The DB updates only the child progress. Its revision is exactly
          // the previous parent authority revision, never bumped by bookkeeping.
          const merged={...current,...saved.watch,revision:Number(saved.revision),status:saved.status};
          this.starlightRecoveryWatches.set(parentId,merged);
          return;
        }
        const fresh=await this.db.starlightWatch?.(current);
        if(!fresh?.watch || !['WATCHING','READY','EXECUTING','CONSUMED'].includes(fresh.status))return;
        if(fresh.watch.shadowProofHash!==current.shadowProofHash
           ||fresh.watch.parentEntryId!==current.parentEntryId)return;
        this.starlightRecoveryWatches.set(parentId,{...fresh.watch,revision:Number(fresh.revision),status:fresh.status});
      }
    };
    const prev=this.cloneSeatWrites.get(parentId)||Promise.resolve();
    const next=prev.then(run,run);
    this.cloneSeatWrites.set(parentId,next.catch(()=>{}));
  }

  starlightChildMatchesWatch(child,watch){
    if(!child?.id||!watch)return false;
    const epoch=isShadowSaintEntry(child)?child.shadowEpoch:child.entryConfig?.starlightRecovery?.resetEpoch;
    if(watch.virtualGroupVersion===STARLIGHT_CAPITAL_VERSION
      && (isShadowSaintEntry(child)||child.entryConfig?.starlightCapital?.version!==STARLIGHT_CAPITAL_VERSION))return false;
    if(watch.virtualGroupVersion===STARLIGHT_SHADOW_VERSION&&!isShadowSaintEntry(child))return false;
    return child.conceptName==='Crash Recovery Hunter' && child.sourceTradeId===watch.parentEntryId
      && child.systemName===watch.systemName && child.ownerId===watch.ownerId && child.mode===watch.mode
      && child.ticker===watch.ticker && child.eventTicker===watch.eventTicker
      && Number(epoch)===Number(watch.resetEpoch);
  }

  // RC1: A previously rejected, never-dispatched child stays in the audit
  // ledger, but must not masquerade as a LIVE broker position after a
  // transactionally verified release. The durable marker is minted ONLY by
  // rearmStarlightAfterVerifiedUnsubmittedRejection after locking and proving
  // ALL sibling child intents terminal and unreceipted. Never infer this
  // exception merely from an entry's status or missing broker receipt.
  starlightRearmedTerminalIntent(child,watch){
    return Boolean(child?.id&&watch?.mode==='LIVE'
      &&watch.virtualGroupVersion===STARLIGHT_CAPITAL_VERSION
      &&Number(watch.rearmedNoSubmitAtMs)>0
      &&Array.isArray(watch.rearmedNoSubmitChildIds)
      &&watch.rearmedNoSubmitChildIds.length>0&&watch.rearmedNoSubmitChildIds.length<=64
      &&watch.rearmedNoSubmitChildIds.includes(String(child.id))
      &&this.starlightChildMatchesWatch(child,watch)
      &&child.status==='rejected'
      &&['sc1_intent_receipted_or_changed','live_entry_not_dispatched'].includes(child.closeReason)
      &&starlightLocalNoSendProof(child.entryConfig)
      &&child.entryClientOrderId&&!child.entryOrderId&&!child.exitOrderId
      &&Number(child.remainingCount)===0
      &&Number(child.entryFeeCents||0)===0
      &&Number(child.exitFeeCents||0)===0
      &&Number(child.exitFilledCount||0)===0
      &&Number(child.exitNotionalCents||0)===0);
  }

  // RCV1: a single Starlight recovery admission lane per exact ticker and
  // execution scope.  A parent-level in-flight set alone allowed several
  // independent Athena stops to contend repeatedly for the same seat-1
  // StrategyEngine lock.  Queue the retry at the caller rather than relaxing
  // that lock, its atomic database fence, or Multiply's parent/seat authority.
  claimStarlightRecoveryTicker(watch){
    if(!watch?.ticker)return null;
    if(!(this.starlightRecoveryTickerOwners instanceof Map))this.starlightRecoveryTickerOwners=new Map();
    const key=JSON.stringify([watch.systemName,watch.ownerId,watch.mode,Number(watch.resetEpoch),watch.ticker]);
    if(this.starlightRecoveryTickerOwners.has(key)){
      const stats=this.starlightRecoveryRuntime();
      stats.tickerBusyDeferrals=Number(stats.tickerBusyDeferrals||0)+1;
      return null;
    }
    const token={authorizationId:String(watch.authorizationId||''),startedAtMs:Date.now()};
    this.starlightRecoveryTickerOwners.set(key,token);
    return ()=>{if(this.starlightRecoveryTickerOwners.get(key)===token)this.starlightRecoveryTickerOwners.delete(key);};
  }

  // Chain integrity: a complete virtual Multiply group must contain each
  // independent seat 1..N exactly once. A row count alone is not proof of
  // N authorized seats (e.g. duplicate seat #1 cannot consume a five-seat watch).
  starlightGroupSeatProof(seats,watch){
    const target=Number(watch?.maximumSeats);
    if(!Number.isSafeInteger(target)||target<1||target>20||!Array.isArray(seats))
      return {ok:false,complete:false,reason:'aps2_group_target_invalid',used:new Set()};
    const used=new Set();
    let funded=0;
    const capital=watch.virtualGroupVersion===STARLIGHT_CAPITAL_VERSION;
    for(const child of seats){
      if(!this.starlightChildMatchesWatch(child,watch))
        return {ok:false,complete:false,reason:'aps2_group_child_identity_mismatch',used};
      const stamp=capital?child.entryConfig?.starlightCapital:child.entryConfig?.starlightShadow;
      if(capital && (isShadowSaintEntry(child)||stamp?.version!==STARLIGHT_CAPITAL_VERSION))
        return {ok:false,complete:false,reason:'sc1_capital_group_class_changed',used};
      const seat=Number(stamp?.seat);
      if(!Number.isSafeInteger(seat)||seat<1||seat>target||used.has(seat))
        return {ok:false,complete:false,reason:'aps2_group_seat_integrity_invalid',used};
      used.add(seat);
      if(!capital || starlightCapitalSeatFunded(child))funded+=1;
    }
    // R15-R5: pending seats occupy the seat (no duplicate BUY) but do not complete the group.
    const complete=capital?used.size===target&&funded===target:used.size===target;
    return {ok:true,complete,funded,reason:complete?null:'live_fill_unconfirmed',used};
  }

  starlightGroupClaim(watch,settings=this.settings){
    // Freeze one group's seat budget and operator card. Later changes cannot
    // retroactively grant more seats to the same parent.
    return {virtualGroupVersion:settings?.starlightExtinctionRealTradeEnabled===true
        ?STARLIGHT_CAPITAL_VERSION:STARLIGHT_SHADOW_VERSION,
      maximumSeats:watch.maximumSeats??attackMultiplySeats(settings,'Crash Recovery Hunter'),
      groupSettingsHash:watch.groupSettingsHash??executionSettingsHash(settings,'Crash Recovery Hunter')};
  }

  async resumeStarlightShadowGroups({maximum=16,seatBudget=16}={}){
    if(!this.shadowEntryGate().allowed||this.settings.crashRecoveryHunterEnabled!==true)return 0;
    this.starlightRecoveryRuntime();
    const pending=[...this.starlightRecoveryWatches.values()].filter(w=>
      [STARLIGHT_SHADOW_VERSION,STARLIGHT_CAPITAL_VERSION].includes(w.virtualGroupVersion)
        && w.status==='EXECUTING' && this.starlightScopeMatches(w));
    if(!pending.length)return 0;
    const offset=Number(this.starlightShadowResumeCursor||0)%pending.length;
    const batch=Array.from({length:Math.min(maximum,pending.length)},(_,i)=>pending[(offset+i)%pending.length]);
    this.starlightShadowResumeCursor=(offset+batch.length)%pending.length;
    let admitted=0;
    for(const candidate of batch){
      if(admitted>=seatBudget)break;
      const id=candidate.authorizationId;
      if(this.starlightRecoveryInFlight.has(id)||this.starlightRecoveryQuoteJobs?.has(id))continue;
      if(Number(candidate.retryNotBeforeMs||0)>Date.now())continue;
      const releaseTicker=this.claimStarlightRecoveryTicker(candidate);
      if(!releaseTicker)continue;
      this.starlightRecoveryInFlight.add(id);
      try{
        const row=await this.db.starlightWatch(candidate);
        if(!row||row.status!=='EXECUTING'){if(row&&['CONSUMED','BLOCKED','EXPIRED'].includes(row.status))this.starlightRecoveryWatches.delete(id);continue;}
        const watch={...row.watch,status:row.status,revision:Number(row.revision)};
        if(![STARLIGHT_SHADOW_VERSION,STARLIGHT_CAPITAL_VERSION].includes(watch.virtualGroupVersion)
          ||!this.starlightScopeMatches(watch))continue;
        this.starlightRecoveryWatches.set(id,watch);
        const settings=this.settings;
        if(!executionSettingsHashMatches(watch.groupSettingsHash,settings,'Crash Recovery Hunter')){
          // R12 cross-boundary safety: a settings update is NOT permission to
          // steal an EXECUTING LIVE capital watch's revision. A real BUY may
          // be in flight despite an empty funded-seat projection. Hold for
          // broker reconciliation; do not BLOCK or auto-rearm by inference.
          if(watch.virtualGroupVersion===STARLIGHT_CAPITAL_VERSION&&watch.mode==='LIVE'){
            this.starlightRecoveryStats.lastEvent={status:'RECONCILING',atMs:Date.now(),
              authorizationId:id,reason:'sc1_executing_settings_changed_require_broker_reconciliation'};
            continue;
          }
          const blocked={...watch,status:'BLOCKED',lastAttemptReason:'aps2_group_operator_card_changed'};
          const saved=await this.db.updateStarlightWatch(blocked,watch.revision);
          if(saved)this.starlightRecoveryWatches.delete(id);
          continue;
        }
        const seats=watch.virtualGroupVersion===STARLIGHT_CAPITAL_VERSION
          ?await this.db.starlightCapitalSeats(watch,watch.parentEntryId)
          :await this.db.starlightShadowSeats(watch,watch.parentEntryId);
        // R12: source-origin, committed no-send evidence OR a verified local
        // rejected child can release a claim. Empty funded seats and a string
        // lastAttemptReason are NOT broker non-transmission proof. SQL checks
        // ALL linked children under the watch lock before changing revision.
        if(watch.virtualGroupVersion===STARLIGHT_CAPITAL_VERSION
          && Array.isArray(seats)&&seats.length===0&&watch.mode==='LIVE'){
          if(watch.consumePending!==true
            &&typeof this.db.rearmStarlightAfterVerifiedUnsubmittedRejection==='function'){
            const released=await this.db.rearmStarlightAfterVerifiedUnsubmittedRejection(watch).catch(()=>null);
            if(released?.status==='WATCHING'){
              this.starlightRecoveryWatches.set(id,{...released.watch,status:released.status,revision:Number(released.revision)});
              continue; // New BUY only after a new quote/authorization pass.
            }
          }
          // Legacy unproven claims remain quarantined for broker + SQL audit.
          continue;
        }
        const proof=this.starlightGroupSeatProof(seats,watch);
        if(!proof.ok)throw new Error(proof.reason);
        const used=proof.used;
        const target=Number(watch.maximumSeats);
        if(proof.complete){await this.consumeStarlightRecoveryWatch(watch,seats[0].id);continue;}
        if(typeof this.market.ensureFreshBook==='function')await this.market.ensureFreshBook(watch.ticker,5000);
        const q=this.market.getQuote(watch.ticker);
        if(!q||Number(q.quoteAtMs)>Date.now()||Date.now()-Number(q.quoteAtMs)>5000)continue;
        if(q.result||q.status!=='active'){
          if(q.result||['settled','finalized','closed','determined'].includes(q.status)){
            const done=await this.db.updateStarlightWatch({...watch,status:'BLOCKED',lastAttemptReason:'market_finalized'},watch.revision);
            if(done)this.starlightRecoveryWatches.delete(id);
          }
          continue;
        }
        const rise=await this.starlightAthenaRiseDecision(watch,q,settings);
        if(!rise.ok)continue;
        if(watch.link!==true&&!starlightRecoverySignalState(watch,q,settings,Date.now(),{liveEpoch:this.market?.quoteEpoch||''}).qualified)continue;
        const generation=starlightNoSendRetryGeneration(watch);
        if(watch.virtualGroupVersion===STARLIGHT_CAPITAL_VERSION&&generation===null)
          throw new Error('sc1_resume_retry_proof_invalid');
        const snapshot={...watch,version:watch.link?'SE2-R10-STARLIGHT-LINK':'SE2-R5-DURABLE-STOP-LOSS-RECOVERY',
          ...(watch.virtualGroupVersion===STARLIGHT_CAPITAL_VERSION?{noSendRetryGeneration:generation}:{}),
          ...(rise.enabled?{athenaTrigger:rise.stamp}:{})};
        const usedBefore=used.size;
        let childRejectedWithoutFill=false;
        for(let seat=1;seat<=target&&admitted<seatBudget;seat++){
          if(used.has(seat))continue;
          const entry=await this.strategy.createHunter('Crash Recovery Hunter',structuredClone(q),Number(settings.crashRecoveryStakeCents||500),0,{
            sourceFeeder:watch.parentConcept,sourceTradeId:watch.parentEntryId,
            starlightRecovery:true,starlightRecoverySnapshot:snapshot,stackIndex:seat,stackSeat:seat>1,
            stackParentId:seats[0]?.id||null});
          if(!entry)break;
          if(!this.starlightChildMatchesWatch(entry,watch))throw new Error('aps2_resumed_child_identity_invalid');
          // A rejected database intent has zero broker-funded inventory and
          // cannot consume an SC1 Multiply seat, even if createHunter returns
          // the rejected row after a failed release CAS. Preserve the exact
          // EXECUTING claim for an atomic no-send rearm check on the next tick.
          if(watch.virtualGroupVersion===STARLIGHT_CAPITAL_VERSION && entry.status==='rejected'){
            childRejectedWithoutFill=true;
            break;
          }
          seats.push(entry);used.add(seat);admitted++;
        }
        if(used.size===target){await this.consumeStarlightRecoveryWatch(watch,seats[0].id);continue;}
        if(used.size>usedBefore)continue;
        // No seat was admitted: preserve all already-committed seats and
        // parent proof; retry after a short durable backoff.  Otherwise a
        // busy ticker can churn thousands of revisions without progress.
        const latest=[...(this.strategy?.entryPipelineEvents||[])].reverse().find(e=>
          e?.concept==='Crash Recovery Hunter'&&String(e?.starlightRecoveryParentEntryId||'')===String(watch.parentEntryId)
          &&e?.status==='BLOCKED');
        const reason=childRejectedWithoutFill?'aps2_group_child_not_in_verified_seats'
          :latest?.reason||'starlight_group_seat_deferred';
        const retry={...watch,status:'EXECUTING',lastAttemptReason:String(reason),
          lastAttemptAtMs:Date.now(),retryNotBeforeMs:Date.now()+2_000};
        const saved=await this.db.updateStarlightWatch(retry,watch.revision);
        if(saved)this.starlightRecoveryWatches.set(id,{...retry,revision:Number(saved.revision)});
        else{
          const current=await this.db.starlightWatch(watch);
          if(current&&current.status==='EXECUTING')this.starlightRecoveryWatches.set(id,{...current.watch,revision:Number(current.revision)});
          else this.starlightRecoveryWatches.delete(id);
        }
      }catch(error){
        // Resume exceptions must survive restart, not merely exist in a
        // rolling process log. Preserve EXECUTING until committed seats are
        // reconciled; never turn an uncertain admission into a new BUY.
        const live=this.starlightRecoveryWatches.get(id)||candidate;
        if(live?.status==='EXECUTING')await this.recordStarlightLinkUncertainClaim(
          live,'aps2_shadow_group_resume_deferred',error);
        try{await this.db.audit('warning','aps2_shadow_group_resume_deferred',{
          authorizationId:id,systemName:candidate.systemName,ownerId:candidate.ownerId,
          mode:candidate.mode,resetEpoch:candidate.resetEpoch,
          reason:String(error?.message||error).slice(0,180)});}catch{}
      }finally{releaseTicker();this.starlightRecoveryInFlight.delete(id);}
    }
    return admitted;
  }

  async consumeStarlightRecoveryWatch(watch,childId){
    const id=String(watch?.authorizationId||'');
    const child=String(childId||'');
    if(!id||!child)return false;
    if([STARLIGHT_SHADOW_VERSION,STARLIGHT_CAPITAL_VERSION].includes(watch.virtualGroupVersion)){
      const seats=watch.virtualGroupVersion===STARLIGHT_CAPITAL_VERSION
        ?await this.db.starlightCapitalSeats(watch,watch.parentEntryId)
        :await this.db.starlightShadowSeats(watch,watch.parentEntryId);
      const proof=this.starlightGroupSeatProof(seats,watch);
      const memberRow=Array.isArray(seats)?seats.find(seat=>String(seat?.id||'')===child):null;
      const member=Boolean(memberRow);
      const funded=watch.virtualGroupVersion!==STARLIGHT_CAPITAL_VERSION || starlightCapitalSeatFunded(memberRow);
      const denial=!proof.ok?proof.reason:!member?'aps2_group_child_not_in_verified_seats':!funded?'live_fill_unconfirmed':null;
      if(!proof.ok || !proof.complete || !member || !funded){
        // A partial legitimate group remains retryable; malformed seat proof
        // is recorded under the watch CAS so the denial survives a restart.
        const incomplete={...watch,status:'EXECUTING',consumePending:false,
          ...(denial?{lastAttemptReason:denial}:{})};
        if(denial && Number(watch.revision)>0){
          const saved=await this.db.updateStarlightWatch(incomplete,Number(watch.revision));
          if(saved)incomplete.revision=Number(saved.revision);
          else return false; // competing writer owns this revision
        }
        this.starlightRecoveryWatches.set(id,incomplete);
        return false;
      }
    }
    const next={...watch,status:'CONSUMED',recoveredChildId:child,consumedAtMs:Date.now()};
    const revision=Number(watch.revision||0);
    if(typeof this.db?.updateStarlightWatch!=='function' || !(revision>0)){
      this.starlightRecoveryWatches.set(id,{...next,status:'EXECUTING',consumePending:true});
      return false;
    }
    try{
      const saved=await this.db.updateStarlightWatch(next,revision);
      if(saved){
        this.starlightRecoveryWatches.delete(id);
        return true;
      }
      const current=typeof this.db?.starlightWatch==='function'?await this.db.starlightWatch(watch):null;
      if(current && String(current.status)==='CONSUMED'){
        this.starlightRecoveryWatches.delete(id);
        return String(current.watch?.recoveredChildId||'')===child;
      }
      if(current && ['BLOCKED','EXPIRED'].includes(String(current.status))){
        this.starlightRecoveryWatches.delete(id);
        return false;
      }
      if(current && Number(current.revision)>0 && !['CONSUMED','BLOCKED','EXPIRED'].includes(String(current.status))){
        // The first CAS lost a race. A new revision may have changed either the
        // group or its seats; never consume based on the pre-race proof.
        if([STARLIGHT_SHADOW_VERSION,STARLIGHT_CAPITAL_VERSION].includes(watch.virtualGroupVersion)){
          const latest=current.watch;
          if(!latest||String(latest.authorizationId)!==id||String(latest.parentEntryId)!==String(watch.parentEntryId)
            ||Number(latest.maximumSeats)!==Number(watch.maximumSeats)
            ||!sameShadowScope(latest,watch)||String(latest.ticker)!==String(watch.ticker)
            ||String(latest.eventTicker||'')!==String(watch.eventTicker||''))return false;
          const currentSeats=latest.virtualGroupVersion===STARLIGHT_CAPITAL_VERSION
            ?await this.db.starlightCapitalSeats(latest,latest.parentEntryId)
            :await this.db.starlightShadowSeats(latest,latest.parentEntryId);
          const latestProof=this.starlightGroupSeatProof(currentSeats,latest);
          const member=Array.isArray(currentSeats)&&currentSeats.some(seat=>String(seat?.id||'')===child);
          if(!latestProof.ok||!latestProof.complete||!member){
            const held={...latest,status:'EXECUTING',consumePending:false,
              lastAttemptReason:!latestProof.ok?latestProof.reason:!member?'aps2_group_child_not_in_verified_seats':'aps2_group_incomplete_after_revision_change'};
            const saved=await this.db.updateStarlightWatch(held,Number(current.revision));
            if(saved)this.starlightRecoveryWatches.set(id,{...held,revision:Number(saved.revision)});
            return false;
          }
        }
        const retry=await this.db.updateStarlightWatch({...current.watch,revision:Number(current.revision),status:'CONSUMED',recoveredChildId:child,consumedAtMs:Date.now()},Number(current.revision));
        if(retry){this.starlightRecoveryWatches.delete(id);return true;}
      }
    }catch{
      this.starlightRecoveryWatches.set(id,{...next,status:'EXECUTING',revision,consumePending:true});
      return false;
    }
    this.starlightRecoveryWatches.set(id,{...next,status:'EXECUTING',revision,consumePending:true});
    return false;
  }


  starlightLinkRejectReason(authorizationId,ticker,parentEntryId){
    const scoped=this.strategy?.starlightLinkRejectByAuth?.get(String(authorizationId||''));
    if(scoped)return String(scoped);
    const rows=this.strategy?.entryPipelineEvents||[];
    const parent=String(parentEntryId||'');
    for(let i=rows.length-1;i>=0;i--){
      const e=rows[i];
      if(e?.concept!=='Crash Recovery Hunter'||String(e.ticker)!==String(ticker)||String(e.status)!=='BLOCKED')continue;
      if(parent && String(e.starlightRecoveryParentEntryId||'')!==parent)continue;
      return String(e.reason||e.stage||'link_not_filled_at_stop');
    }
    return 'link_not_filled_at_stop';
  }

  starlightLinkRejectIsPermanent(reason){
    // Only a reason that cannot become eligible later is permanent.
    // A missing book, a lock, or a status that is not explicitly dead must retry.
    // Quote/book/fee/band misses may recover on a fresh executable market;
    // only genuinely terminal states permanently block a verified Link.
    return ['stop_price_invalid','market_result_present','stop_loss_recovery_only','market_finalized'].includes(String(reason||''));
  }


  scheduleStarlightLink(authorizationId){
    const id=String(authorizationId||'');
    if(!id)return false;
    if(!(this.starlightRecoveryInFlight instanceof Set))this.starlightRecoveryInFlight=new Set();
    if(this.starlightRecoveryInFlight.has(id))return false;
    const watch=this.starlightRecoveryWatches?.get(id);
    if(!watch||!this.starlightScopeMatches(watch))return false;
    const releaseTicker=this.claimStarlightRecoveryTicker(watch);
    if(!releaseTicker)return false; // fair round-robin wake retries this parent
    this.starlightRecoveryInFlight.add(id);
    void this.attemptStarlightLinkEntry(id).catch((error)=>{
      void this.db?.audit?.('error','starlight_link_backpressure',{authorizationId:id,code:String(error?.code||''),message:String(error?.message||error).slice(0,180)}).catch?.(()=>{});
    }).finally(()=>{releaseTicker();this.starlightRecoveryInFlight.delete(id);});
    return true;
  }

  async blockLightningOriginWatch(watch){
    if(lightningPlasmaLossMayArmStarlight({conceptName:watch?.parentConcept}))return false;
    const id=String(watch?.authorizationId||'');
    if(!id || !Number.isSafeInteger(Number(watch.revision)) || Number(watch.revision)<1
      || typeof this.db?.updateStarlightWatch!=='function')
      return true; // fail closed even when persistence is unavailable
    const cause=String(watch?.parentConcept)==='Lightning Plasma'
      ?'lightning_plasma_parent_no_follow_up':'starlight_parent_not_athena';
    const blocked={...watch,status:'BLOCKED',lastAttemptReason:cause};
    const saved=await this.db.updateStarlightWatch(blocked,Number(watch.revision));
    if(saved)this.starlightRecoveryWatches.delete(id);
    else this.starlightRecoveryWatches.delete(id); // stale revision: never retry from stale state
    return true;
  }

  async starlightAthenaRiseDecision(watch, quote, settings=this.settings, verified=null){
    const cfg=athenaStarlightTriggerConfig(settings,watch?.parentConcept);
    if(!cfg.enabled)return {ok:true,enabled:false,reason:'athena_starlight_trigger_not_active'};
    if(!cfg.valid)return {ok:false,...cfg,reason:'athena_starlight_trigger_setting_invalid'};
    const proof=verified||await this.db.verifiedShadowStop?.(watch.parentEntryId,shadowScope(settings));
    if(!proof || proof.proofHash!==watch.shadowProofHash
      || Number(proof.watch?.revision)!==Number(watch.revision)
      || String(proof.watch?.status)!==String(watch.status))
      return {ok:false,...cfg,reason:'athena_starlight_shadow_stop_not_verified'};
    return athenaStarlightTriggerDecision({settings,parent:proof.parent,watch,quote,liveEpoch:this.market?.quoteEpoch||''});
  }

  starlightAthenaTriggerObservation(decision){
    return {version:ATHENA_STARLIGHT_TRIGGER_VERSION,reason:decision.reason,
      thresholdCents:decision.thresholdCents??null,originalEntryPriceCents:decision.originalEntryPriceCents??null,
      requiredBidCents:decision.requiredBidCents??null,observedBidCents:decision.observedBidCents??null};
  }

  async recordStarlightAthenaTriggerWait(watch, decision){
    const evidence=this.starlightAthenaTriggerObservation(decision);
    // Coalesce unchanged diagnostics; no unbounded write per market tick.
    if(JSON.stringify(watch.athenaTriggerObservation)===JSON.stringify(evidence))return;
    const next={...watch,athenaTriggerObservation:evidence,lastAttemptReason:decision.reason};
    const saved=await this.db.updateStarlightWatch(next,Number(watch.revision));
    if(saved)this.starlightRecoveryWatches.set(watch.authorizationId,{...next,revision:Number(saved.revision)});
    else {
      const current=await this.db.starlightWatch?.(watch);
      if(current && !['CONSUMED','BLOCKED','EXPIRED'].includes(String(current.status)))
        this.starlightRecoveryWatches.set(watch.authorizationId,{...current.watch,revision:Number(current.revision)});
      else this.starlightRecoveryWatches.delete(watch.authorizationId);
    }
  }

  // Persist errors against the SAME durable watch revision. A failed child
  // lookup or uncertain INSERT is never authority to launch a second entry.
  // Resume/reconcile must inspect the parent-scoped committed seats first.
  async recordStarlightLinkUncertainClaim(claimed,reason,error=null,{terminal=false}={}){
    const id=String(claimed?.authorizationId||''),revision=Number(claimed?.revision||0);
    const next={...claimed,status:terminal?'BLOCKED':'EXECUTING',
      lastAttemptReason:String(reason||'starlight_execution_uncertain'),
      lastAttemptAtMs:Date.now(),retryNotBeforeMs:Date.now()+2000,
      lastExecutionError:error==null?null:String(error?.message||error).slice(0,180)};
    if(!(revision>0)||typeof this.db?.updateStarlightWatch!=='function'){
      this.starlightRecoveryWatches?.set(id,{...next,lastAttemptReason:'starlight_denial_persistence_unavailable'});
      return false;
    }
    try{
      const saved=await this.db.updateStarlightWatch(next,revision);
      if(saved){
        if(terminal)this.starlightRecoveryWatches?.delete(id);
        else this.starlightRecoveryWatches?.set(id,{...next,revision:Number(saved.revision)});
        await this.db?.audit?.('warning','starlight_link_durable_entry_exception',{
          authorizationId:id,parentEntryId:claimed.parentEntryId,systemName:claimed.systemName,
          ownerId:claimed.ownerId,mode:claimed.mode,resetEpoch:claimed.resetEpoch,
          reason:next.lastAttemptReason,message:next.lastExecutionError}).catch?.(()=>{});
        return true;
      }
      // CAS conflict: read the authority's latest state; never overwrite it.
      const current=await this.db.starlightWatch?.(claimed);
      if(current&& !['BLOCKED','EXPIRED','CONSUMED'].includes(String(current.status)))
        this.starlightRecoveryWatches?.set(id,{...current.watch,status:current.status,revision:Number(current.revision)});
      else this.starlightRecoveryWatches?.delete(id);
    }catch(writeError){
      this.starlightRecoveryWatches?.set(id,{...next,lastAttemptReason:'starlight_denial_persistence_failed'});
      this.starlightRecoveryStats.lastError=String(writeError?.message||writeError).slice(0,180);
      try{await this.db?.audit?.('error','starlight_denial_persist_failed',{
        authorizationId:id,parentEntryId:claimed.parentEntryId,reason:next.lastAttemptReason,
        message:this.starlightRecoveryStats.lastError});}catch{}
    }
    return false;
  }

  async attemptStarlightLinkEntry(authorizationId){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }

  // SE2-R8 durable stop-loss outbox reconciliation. Close events are already
  // committed before the asynchronous recovery callback; a crash or DB outage
  // between those operations must never make a valid parent disappear. This
  // compact query sees stopped parents even among millions of shadow entries.
  async reconcileStarlightStopLossParents({maximum=64}={}){
    this.starlightRecoveryRuntime();
    const s=this.settings||{};
    if(s.crashRecoveryHunterEnabled!==true||typeof this.db?.unwatchedStarlightStoppedParents!=='function')
      return {examined:0,armed:0,pending:false};
    if(this.starlightStopLossReconcileJob)return this.starlightStopLossReconcileJob;
    const run=(async()=>{
      const scope={systemName:s.systemName,ownerId:s.ownerId,mode:s.mode,resetEpoch:Number(s.resetTimestampMs||0)};
      const rows=await this.db.unwatchedStarlightStoppedParents(scope,{limit:maximum,
        conceptNames:['Athena Exclamation']});
      let armed=0,failed=0;
      for(const row of rows){
        if(!this.starlightScopeMatches({...row,resetEpoch:scope.resetEpoch}) ||
          !lightningPlasmaLossMayArmStarlight(row) ||
          String(row.status)!=='closed'||String(row.closeReason)!=='hard_stop_loss')continue;
        const id=`STARLIGHT-RECOVERY:${row.id}`;
        const inProgress=this.starlightRecoveryArmWrites.get(id);
        if(inProgress)await inProgress;
        const existing=this.starlightRecoveryWatches.get(id);
        if(existing && Number(existing.revision)>0 && existing.status!=='PERSIST_FAILED')continue;
        // No durable row exists in the database result. Recreate the arm from
        // the EXACT original close event, never from current clock time.
        if(existing){this.starlightRecoveryWatches.delete(id);this.starlightKnownParents.delete(id);}
        else if(this.starlightKnownParents.has(id))this.starlightKnownParents.delete(id);
        if(!this.armStarlightRecovery(row))continue;
        const committed=await this.starlightRecoveryArmWrites.get(id);
        if(committed)armed++;else failed++;
      }
      this.starlightRecoveryStats.orphanReconciliations=(this.starlightRecoveryStats.orphanReconciliations||0)+1;
      this.starlightRecoveryStats.orphansArmed=(this.starlightRecoveryStats.orphansArmed||0)+armed;
      this.starlightRecoveryStats.lastOrphanReconciliation={atMs:Date.now(),examined:rows.length,armed,failed,
        backlogPossible:rows.length>=Math.max(1,Math.min(128,Number(maximum)||64))};
      return {examined:rows.length,armed,failed};
    })();
    this.starlightStopLossReconcileJob=run;
    try{return await run;}finally{if(this.starlightStopLossReconcileJob===run)this.starlightStopLossReconcileJob=null;}
  }

  async *starlightRecoveryRehydratePages(scope){
    if(typeof this.db?.pageStarlightRecoveryWatches!=='function'){
      // Compatibility with isolated test stores only.
      yield await this.db.listStarlightWatches(scope);
      return;
    }
    let cursor=null;
    // A failed or non-advancing cursor must not present incomplete hydration
    // as success; the existing recovery boot retry machinery handles errors.
    for(let page=0;page<2048;page++){
      const rows=await this.db.pageStarlightRecoveryWatches(scope,{
        limit:512,afterUpdatedAtMs:cursor?.atMs??null,afterAuthorizationId:cursor?.id??''});
      if(!Array.isArray(rows)||rows.length>512)throw new Error('starlight_rehydrate_page_invalid');
      if(!rows.length)return;
      const last=rows.at(-1),atMs=Number(last?.updated_at_ms),id=String(last?.authorization_id||'');
      if(!Number.isSafeInteger(atMs)||atMs<0||!id
        ||(cursor && (atMs<cursor.atMs || (atMs===cursor.atMs && id<=cursor.id))))
        throw new Error('starlight_rehydrate_cursor_not_advancing');
      yield rows;
      if(rows.length<512)return;
      cursor={atMs,id};
    }
    throw new Error('starlight_rehydrate_page_budget_exhausted');
  }

  async rehydrateStarlightRecovery(){
    const s=this.settings||{};
    this.starlightRecoveryRuntime();
    if(s.crashRecoveryHunterEnabled!==true||typeof this.db?.listStarlightWatches!=='function')return 0;
    const scope={systemName:s.systemName,ownerId:s.ownerId,mode:s.mode,resetEpoch:Number(s.resetTimestampMs||0)};
    // A SIM/LIVE switch or reset during an awaited read invalidates this pass.
    // Never certify the new scope using the old scope's watch history.
    const generation=this.starlightRecoveryScopeRevision||0;
    const assertScope=()=>{
      if(!sameShadowScope(this.settings,scope)||generation!==(this.starlightRecoveryScopeRevision||0)){
        this.starlightRecoveryBootPending=true;
        throw new Error('starlight_rehydrate_scope_changed');
      }
    };
    // Database errors are not treated as an empty list: execution stays
    // fail-closed if its authoritative watch history cannot be read.
    let storedCount=0;
    for await(const stored of this.starlightRecoveryRehydratePages(scope)){
    assertScope();
    storedCount+=stored.length;
    for(const row of stored){
      assertScope();
      let watch={...row.watch,revision:Number(row.revision)};
      if(!this.starlightScopeMatches(watch))continue;
      if(!lightningPlasmaLossMayArmStarlight({conceptName:watch.parentConcept})){
        await this.blockLightningOriginWatch(watch);
        continue;
      }
      this.starlightKnownParents.add(String(watch.authorizationId));
      if(String(row.status)==='CONSUMED'){
        // A funded Starlight child may consume its own watch; parallel R31
        // model-clones remain independent, parent-scoped, and must reconstruct
        // their durable seats on restart. Never reopen Starlight itself.
        if(Array.isArray(watch.modelClones)&&watch.modelClones.length>0)
          this.armStarlightModelClones({id:watch.parentEntryId,ticker:watch.ticker},watch);
        continue;
      }
      if(['BLOCKED','EXPIRED'].includes(String(row.status)))continue;
      // Upgrade an R5 in-progress watch in place. CAS protects overlapping
      // Railway workers; retain all original stop/quote/rebound evidence.
      if(Number(watch.expiresAtMs)!==Number.MAX_SAFE_INTEGER){
        const revised={...watch,expiresAtMs:Number.MAX_SAFE_INTEGER,updatedAtMs:Date.now()};
        const committed=await this.db.updateStarlightWatch(revised,watch.revision);
        if(!committed){
          const current=await this.db.starlightWatch?.(watch);
          if(!current || ['CONSUMED','BLOCKED','EXPIRED'].includes(String(current.status)))continue;
          watch={...current.watch,revision:Number(current.revision)};
          if(Number(watch.expiresAtMs)!==Number.MAX_SAFE_INTEGER)continue; // another writer owns upgrade
        }else watch={...revised,revision:Number(committed.revision)};
      }
      assertScope();
      if(watch.virtualGroupVersion===STARLIGHT_SHADOW_VERSION && watch.status==='EXECUTING'){
        this.starlightRecoveryWatches.set(String(watch.authorizationId),watch);continue;
      }
      if(String(watch.status)==='EXECUTING' && typeof this.db?.entryByConceptSourceTradeId==='function'){
        try{
          const child=await this.db.entryByConceptSourceTradeId(s.systemName,'Crash Recovery Hunter',watch.parentEntryId,{ownerId:watch.ownerId,mode:watch.mode,resetEpoch:watch.resetEpoch});
          if(child?.id && this.starlightChildMatchesWatch(child,watch)){
            const consumed=await this.consumeStarlightRecoveryWatch(watch,child.id);
            if(consumed)continue;
          }
        }catch{ /* keep EXECUTING; do not consume without a confirmed child */ }
        // The incomplete-group consumer can CAS-update a watch's revision.
        // Reload authoritative DB truth: re-inserting the old page snapshot
        // makes the later recovery CAS fail and drops this LIVE claim from RAM.
        // A read failure is not evidence of a consumed parent; fail the boot
        // pass so its independent retry can rehydrate it safely.
        const current=await this.db.starlightWatch(watch);
        if(!current||!current.watch)throw new Error('starlight_rehydrate_claim_truth_unavailable');
        if(['CONSUMED','BLOCKED','EXPIRED'].includes(String(current.status)))continue;
        watch={...current.watch,status:current.status,revision:Number(current.revision)};
        assertScope();
      }
      this.starlightRecoveryWatches.set(String(watch.authorizationId),watch);
      this.armStarlightModelClones({id:watch.parentEntryId,ticker:watch.ticker},watch);
    }
    }
    assertScope();
    // SE2-R8: reconcile orphaned hard stops from a SQL-filtered durable
    // outbox, rather than arbitrarily taking the latest 5,000 ledger rows.
    // In-memory test stores lacking the query retain their compatibility path.
    let imported=0;
    if(typeof this.db.unwatchedStarlightStoppedParents==='function'){
      const recovered=await this.reconcileStarlightStopLossParents({maximum:128});
      imported=Number(recovered.armed||0);
    }else{
      const rows=typeof this.db.entries==='function'?await this.db.entries(s.systemName,{limit:5000}):[];
      const children=new Set(rows.filter(e=>String(e.conceptName||'')==='Crash Recovery Hunter'&&String(e.mode)===String(s.mode)&&String(e.ownerId)===String(s.ownerId))
        .map(e=>String(e.sourceTradeId||e.entryConfig?.starlightRecovery?.parentEntryId||'')));
      for(const row of rows){
        const id=`STARLIGHT-RECOVERY:${row.id}`;
        if(this.starlightKnownParents.has(id)||children.has(String(row.id)))continue;
        if(String(row.status)!=='closed'||String(row.closeReason)!=='hard_stop_loss')continue;
        if(this.armStarlightRecovery(row)){
          imported++;
          await this.starlightRecoveryArmWrites.get(id);
        }
      }
    }
    // An uncertain pre-restart execution must reconcile by parent-derived
    // child identity before becoming retryable; pending broker BUYs remain owned.
    // A linked entry row alone is NEVER proof of a funded Multiply group.
    // The earlier pass already invokes consumeStarlightRecoveryWatch with
    // seat/lineage proof. Rejected and entry_pending capital children remain
    // EXECUTING for the bounded no-send/broker reconciliation worker.
    assertScope();
    for(const [id,prior] of this.starlightRecoveryWatches){
      assertScope();
      if(!sameShadowScope(prior,scope)||String(prior.status)!=='EXECUTING'||prior.virtualGroupVersion===STARLIGHT_SHADOW_VERSION)continue;
      const child=await this.db?.entryByConceptSourceTradeId?.(s.systemName,'Crash Recovery Hunter',prior.parentEntryId,{ownerId:prior.ownerId,mode:prior.mode,resetEpoch:prior.resetEpoch});
      assertScope();
      if(child){
        // Even a valid child may be pending, rejected, or one seat of an
        // incomplete group. Only the verified group consumer may mark CONSUMED.
        continue;
      }
      if(s.mode==='LIVE')continue; // No child does not prove no broker submit.
      const next={...prior,status:'WATCHING',retryNotBeforeMs:Date.now()+2000};
      const saved=await this.db.updateStarlightWatch(next,prior.revision);
      if(saved)this.starlightRecoveryWatches.set(id,{...next,revision:Number(saved.revision)});
      else throw new Error('starlight_rehydrate_sim_claim_cas_changed');
    }
    await this.refreshRecoveryPriorityTickers();
    assertScope();
    this.starlightRecoveryBootPending=false;
    return imported+storedCount;
  }

  // SE2-R8: Starlight must see successive DISTINCT upward observations.
  // R7 coalesced every in-flight quote into just the latest one, systematically
  // losing the operator-required tick count when PostgreSQL commits were slow.
  // Persist each bounded, ordered batch as ONE revisioned geometry update;
  // final execution still revalidates only the newest committed fresh quote.
  // OOM1: quote callbacks must not await an already-running watch task.
  // One worker owns each watch; following quotes append bounded evidence,
  // without building a new Promise.all/reaction graph for every market tick.
  bufferStarlightRecoveryQuote(id,q){
    const pending=this.starlightRecoveryPendingQuotes.get(id)||[],last=pending.at(-1);
    const terminal=Boolean(q.result)||['finalized','settled','closed','determined'].includes(String(q.status||q.liveStatus||'').toLowerCase());
    const order=last?starlightRecoveryQuoteOrder({lastQuoteAtMs:Number(last.quoteAtMs||last.updatedAtMs||last.quoteObservation?.observedAtMs||0),lastQuoteEpoch:String(last.quoteObservation?.epoch||''),lastQuoteRevision:Number(last.quoteObservation?.revision||0)},stampLiveEpoch(q,this.market?.quoteEpoch)):1;
    if(last&&order<=0&&!terminal){this.starlightRecoveryStats.pendingQuoteReorders=(this.starlightRecoveryStats.pendingQuoteReorders||0)+1;return false;}
    // Exact fields consumed by the ORIGINAL recovery reducer and ordering check.
    const compact={};for(const key of ['ticker','yesBid','yesAsk','status','liveStatus','result','quoteAtMs','updatedAtMs','bookInvalid'])compact[key]=q[key];
    compact.quoteObservation=q.quoteObservation?{...q.quoteObservation}:null;
    pending.push(compact);
    if(pending.length>128){pending.shift();this.starlightRecoveryStats.pendingQuoteOverflows=(this.starlightRecoveryStats.pendingQuoteOverflows||0)+1;}
    this.starlightRecoveryPendingQuotes.set(id,pending);return true;
  }

  enqueueStarlightRecoveryQuote(q){
    if(!q?.ticker||this.settings?.crashRecoveryHunterEnabled!==true)return false;
    this.starlightRecoveryRuntime();
    const terminal=Boolean(q.result)||['finalized','settled','closed','determined'].includes(String(q.status||q.liveStatus||'').toLowerCase());
    const link=this.settings.crashRecoveryHunterLinkEnabled===true;
    this.starlightTerminalQuoteJobs||=new Map();
    let accepted=false;
    void this.evaluateStarlightModelClones();
    void this.evaluateIndependentRecovery();
    for(const [id,w] of this.starlightRecoveryWatches){
      if(String(w.ticker)!==String(q.ticker)||!this.starlightScopeMatches(w)||['CONSUMED','EXPIRED','BLOCKED'].includes(String(w.status)))continue;
      if(link&&!terminal){if(['ARMED','READY','WATCHING'].includes(String(w.status)))this.scheduleStarlightLink(id);continue;}
      const jobs=link?this.starlightTerminalQuoteJobs:this.starlightRecoveryQuoteJobs;
      if(jobs.has(id)){if(!link)this.bufferStarlightRecoveryQuote(id,q);accepted=true;continue;}
      const task=this.observeStarlightRecoveryQuote(q,{onlyId:id});
      if(link)jobs.set(id,task);
      // One error observer per WORKER, not per incoming quote.
      void task.catch(error=>{this.starlightRecoveryStats.lastError=String(error?.message||error).slice(0,500);
        return this.db?.audit?.('error','starlight_quote_worker_failed',{id,message:this.starlightRecoveryStats.lastError}).catch?.(()=>{});
      }).finally(()=>{if(link&&jobs.get(id)===task)jobs.delete(id);});
      accepted=true;
    }
    return accepted;
  }

  async observeStarlightRecoveryQuote(q,{onlyId=null}={}){
    if(this.settings?.crashRecoveryHunterLinkEnabled===true){
      const ticker=String(q?.ticker||'');
      const terminal=Boolean(q?.result)||['finalized','settled','closed','determined'].includes(String(q?.status||q?.liveStatus||'').toLowerCase());
      for(const watch of [...(this.starlightRecoveryWatches?.values?.()||[])]){
        if((onlyId&&String(watch.authorizationId)!==String(onlyId))||String(watch.ticker)!==ticker||!this.starlightScopeMatches(watch))continue;
        // R12 connected-failure closure: an EXECUTING capital or shadow watch
        // is owned by its order/fill reconciliation lane. A terminal quote
        // must NOT overwrite the exact parent revision while a real BUY may
        // be pending, partially filled or awaiting a durable exit obligation.
        // Market finality is still handled by the position/protection path.
        if(watch.status==='EXECUTING')continue;
        if(terminal && !['CONSUMED','BLOCKED','EXPIRED'].includes(String(watch.status))){
          const blocked={...watch,status:'BLOCKED',terminalReason:'market_finalized',terminalAtMs:Date.now(),lastAttemptReason:'market_finalized'};
          if(typeof this.db?.updateStarlightWatch==='function' && Number(watch.revision)>0){
            const saved=await this.db.updateStarlightWatch(blocked,Number(watch.revision)).catch(()=>null);
            if(saved)this.starlightRecoveryWatches.set(watch.authorizationId,{...blocked,revision:Number(saved.revision)});
          }else this.starlightRecoveryWatches.set(watch.authorizationId,blocked);
          continue;
        }
        if(['ARMED','READY','WATCHING'].includes(String(watch.status)))this.scheduleStarlightLink(watch.authorizationId);
      }
      return false;
    }

    const s=this.settings||{};
    if(s.crashRecoveryHunterEnabled!==true||!q?.ticker)return false;
    this.starlightRecoveryRuntime();
    const ticker=String(q.ticker);
    const ids=[...this.starlightRecoveryWatches.values()]
      .filter(w=>(!onlyId||String(w.authorizationId)===String(onlyId))&&String(w.ticker)===ticker&&this.starlightScopeMatches(w)
        &&!['CONSUMED','EXPIRED','BLOCKED'].includes(String(w.status))
        // Executing virtual groups own their revision until admission or
        // reconciliation finishes. A quote writer (including another worker)
        // must never invalidate the SQL parent's frozen watchRevision.
        &&w.status!=='EXECUTING')
      .map(w=>String(w.authorizationId));
    if(!ids.length)return false;
    const cap=128;
    await Promise.all(ids.map(async id=>{
      if(!this.bufferStarlightRecoveryQuote(id,q))return;
      if(this.starlightRecoveryQuoteJobs.has(id))return this.starlightRecoveryQuoteJobs.get(id);
      const task=(async()=>{
        const arm=this.starlightRecoveryArmWrites.get(id);
        if(arm && !(await arm))return;
        for(;;){
          const packet=this.starlightRecoveryPendingQuotes.get(id);
          this.starlightRecoveryPendingQuotes.delete(id);
          if(!packet?.length)break;
          let before=this.starlightRecoveryWatches.get(id);
          if(!before||!this.starlightScopeMatches(before))break;
          if(!Number(before.revision)||before.status==='PERSIST_FAILED'){
            let durable=await this.db.starlightWatch?.(before);
            if(!durable){
              const saved=await this.db.insertStarlightWatch({...before,status:'ARMED'});
              durable=saved||await this.db.starlightWatch?.(before);
            }
            if(!durable)break;
            if(['CONSUMED','BLOCKED','EXPIRED'].includes(String(durable.status))){
              this.starlightRecoveryWatches.delete(id);break;
            }
            before={...durable.watch,revision:Number(durable.revision)};
            this.starlightRecoveryWatches.set(id,before);
          }
          if(before.status==='EXECUTING'||['CONSUMED','EXPIRED','BLOCKED'].includes(before.status))break;
          let state=before,accepted=0,terminalMarket=false;
          for(const quote of packet){
            const terminal=Boolean(quote.result)||['finalized','settled','closed','determined']
              .includes(String(quote.status||quote.liveStatus||'').toLowerCase());
            // Pure timestamp/adapter revisions with identical prices carry no
            // new crash, rebound or uptick information. Do not write 27 whole
            // PostgreSQL watch rows for one redundant market observation.
            // Market finality and any changed executable ask are never skipped.
            if(!terminal && !quote.bookInvalid && Number(state.lastQuoteAtMs||0)>0
              && Number(state.lastBidCents)===Number(quote.yesBid)
              && Number(state.lastAskCents)===Number(quote.yesAsk)){
              this.starlightRecoveryStats.redundantQuotesSkipped=(this.starlightRecoveryStats.redundantQuotesSkipped||0)+1;
              continue;
            }
            const next=starlightRecoverySignalState(state,quote,this.settings,Date.now(),{advance:true,liveEpoch:this.market?.quoteEpoch||''});
            const terminalStatus=String(quote.status||quote.liveStatus||'').toLowerCase();
            terminalMarket=Boolean(quote.result)||['finalized','settled','closed','determined'].includes(terminalStatus);
            if(terminalMarket){
              state={...next,lastSignalReason:next.reason,terminalReason:'market_finalized',terminalAtMs:Date.now()};
              accepted++;break;
            }
            if(['duplicate_quote','quote_out_of_order','quote_stale_or_future','quote_pre_stop'].includes(next.reason))continue;
            state={...next,lastSignalReason:next.reason};
            accepted++;
          }
          if(!accepted)continue;
          const status=terminalMarket?'BLOCKED':Date.now()>Number(before.expiresAtMs)?'EXPIRED':before.status==='EXECUTING'&&before.virtualGroupVersion===STARLIGHT_SHADOW_VERSION?'EXECUTING':state.qualified?'READY':'WATCHING';
          const record={...state,status};
          delete record.qualified;delete record.reason;
          const saved=await this.db.updateStarlightWatch(record,before.revision);
          if(!saved){
            const latest=await this.db.starlightWatch?.(before);
            if(latest && !['CONSUMED','BLOCKED','EXPIRED'].includes(String(latest.status)))
              this.starlightRecoveryWatches.set(id,{...latest.watch,revision:Number(latest.revision)});
            else this.starlightRecoveryWatches.delete(id);
            break;
          }
          const persisted={...record,revision:Number(saved.revision)};
          if(status==='EXPIRED'||status==='BLOCKED'){
            this.starlightRecoveryWatches.delete(id);
            if(status==='EXPIRED')this.starlightRecoveryStats.expired++;
            else this.starlightRecoveryStats.blocked++;
            break;
          }
          this.starlightRecoveryWatches.set(id,persisted);
          if(status==='READY'&&this.shadowEntryGate().allowed){
            this.starlightRecoveryStats.qualified++;
            this.queueStarlightRecovery(id);
          }
        }
      })();
      this.starlightRecoveryQuoteJobs.set(id,task);
      try{await task;}finally{
        if(this.starlightRecoveryQuoteJobs.get(id)===task)this.starlightRecoveryQuoteJobs.delete(id);
        // Recover a packet queued after the last empty read. Preserve its
        // order; never flatten it back into one quote during a slow DB write.
        const trailing=this.starlightRecoveryPendingQuotes.get(id);
        if(trailing?.length){
          this.starlightRecoveryPendingQuotes.delete(id);
          for(const item of trailing)await this.observeStarlightRecoveryQuote(item,{onlyId:id});
        }
      }
    }));
    return true;
  }

  // SE2-R7: Recovery is a post-exit obligation, not a subscriber to the
  // ordinary discovery feed. REST seeds update the market cache without
  // emitting onQuote; a stopped ticker with no further WS traffic would never
  // be evaluated. Poll ONLY active watch tickers, with a hard per-pass budget
  // and staggered rotation. REST quotes enter the SAME durable observer as WS.
  async refreshStarlightRecoveryMarketQuotes({maximum=6}={}){
    if(this.settings?.crashRecoveryHunterEnabled!==true)return {polled:0,observed:0};
    const tickers=[...new Set([...(this.starlightRecoveryWatches?.values?.()||[])]
      .filter(w=>this.starlightScopeMatches(w)&&!['CONSUMED','BLOCKED','EXPIRED'].includes(String(w.status))&&(w.status!=='EXECUTING'||w.virtualGroupVersion===STARLIGHT_SHADOW_VERSION))
      .map(w=>String(w.ticker||'')).filter(Boolean))].sort();
    if(!tickers.length)return {polled:0,observed:0};
    const cap=Math.max(1,Math.min(12,Math.floor(Number(maximum)||6)));
    const offset=Number(this.starlightRecoveryRestCursor||0)%tickers.length;
    const batch=Array.from({length:Math.min(cap,tickers.length)},(_,i)=>tickers[(offset+i)%tickers.length]);
    this.starlightRecoveryRestCursor=(offset+batch.length)%tickers.length;
    let observed=0,failed=0,bookRefreshed=0;
    await Promise.all(batch.map(async ticker=>{
      try{
        // An invalid or expired WS orderbook cannot be cured by getMarket()
        // alone. MarketHub.seed() deliberately inherits bookInvalid from its
        // prior cache; without verified-book recovery Starlight can watch an
        // otherwise tradable rebound forever without becoming eligible.
        const cached=this.market?.getQuote?.(ticker);
        const book=this.market?.getBook?.(ticker);
        const maxAge=Math.max(250,Number(this.settings.infinityBreakMaximumBookAgeMs||5_000));
        const bookAge=book?.updatedAtMs?Date.now()-Number(book.updatedAtMs):Infinity;
        if(typeof this.market?.ensureFreshBook==='function' &&
          (cached?.bookInvalid===true||!book||book?.sequenceValid===false||bookAge>maxAge)){
          await this.market.ensureFreshBook(ticker,maxAge);
          bookRefreshed++;
        }
        const revision=Number(this.market?.quoteRevision||0);
        const fresh=await this.kalshi?.getMarket?.(ticker);
        if(!fresh||String(fresh.ticker||'')!==ticker)return;
        // The adapter guards REST/WS revision ordering. Never forge quote time
        // or count unchanged quotes as additional upward ticks.
        const accepted=this.market?.seed?.(fresh,{requestRevision:revision,emit:true});
        if(accepted && String(accepted.ticker||'')===ticker)observed++;
      }catch(error){
        failed++;
        try{await this.db?.audit?.('warning','starlight_rest_watch_poll_failed',{ticker,message:String(error?.message||error)});}catch{}
      }
    }));
    return {polled:batch.length,observed,failed,bookRefreshed};
  }

  // SE2-R7: A READY watch is a durable eligible command. If the entry gate
  // was unavailable at the qualifying quote, or the previous execution failed
  // transiently, do not require a second WS price movement to retry. Every
  // wakeup rechecks the SAME latest committed quote and all safety controls.
  async wakeStarlightRecoveryWatches({maximum=16}={}){
    if(this.settings?.crashRecoveryHunterEnabled!==true||!this.shadowEntryGate().allowed)return 0;
    const resumed=await this.resumeStarlightShadowGroups({maximum});
    const candidates=[...(this.starlightRecoveryWatches?.values?.()||[])]
      .filter(w=>!(w.status==='EXECUTING'&&[STARLIGHT_SHADOW_VERSION,STARLIGHT_CAPITAL_VERSION].includes(w.virtualGroupVersion))&&this.starlightScopeMatches(w)&&(this.settings?.crashRecoveryHunterLinkEnabled===true?['ARMED','READY','WATCHING'].includes(String(w.status)):['READY','WATCHING','EXECUTING'].includes(String(w.status))));
    if(!candidates.length)return resumed;
    // Rotate rather than indefinitely starving watches after the first 16.
    const cap=Math.max(1,Math.min(32,Math.floor(Number(maximum)||16)));
    const offset=Number(this.starlightRecoveryWakeCursor||0)%candidates.length;
    const scope=Array.from({length:Math.min(cap,candidates.length)},(_,i)=>candidates[(offset+i)%candidates.length]);
    this.starlightRecoveryWakeCursor=(offset+scope.length)%candidates.length;
    let awake=resumed;
    if(this.settings?.crashRecoveryHunterLinkEnabled===true){
      // RCV3: READY is a durable nonexecuted watch, not a consumed signal.
      // An OFF-to-ON toggle or restored READY watch must be scheduled through
      // the same ticker lane; the Link entry handler rechecks every gate.
      for(const current of scope){
        const w=this.starlightRecoveryWatches.get(String(current.authorizationId));
        if(!w||!this.starlightScopeMatches(w)||this.starlightRecoveryInFlight?.has(String(w.authorizationId)))continue;
        if(!['ARMED','READY','WATCHING'].includes(String(w.status))){
          if(!(String(w.status)==='EXECUTING' && w.resultWritePending===true && Number(w.retryNotBeforeMs||0)<=Date.now()))continue;
        }else if(Number(w.retryNotBeforeMs||0)>Date.now())continue;
        if(this.scheduleStarlightLink(w.authorizationId))awake++;
      }
      return awake;
    }
    for(const current of scope){
      const w=this.starlightRecoveryWatches.get(String(current.authorizationId));
      if(!w||!this.starlightScopeMatches(w)||this.starlightRecoveryInFlight?.has(String(w.authorizationId)))continue;
      if(w.status==='EXECUTING'){
        if(w.consumePending===true){
          try{
            const pendingChild=await this.db.entryByConceptSourceTradeId(this.settings.systemName,'Crash Recovery Hunter',w.parentEntryId,{ownerId:w.ownerId,mode:w.mode,resetEpoch:w.resetEpoch});
            if(pendingChild?.id && this.starlightChildMatchesWatch(pendingChild,w)){
              const consumed=await this.consumeStarlightRecoveryWatch(w,pendingChild.id);
              if(consumed)continue;
            }
          }catch{ /* keep EXECUTING; never consume without a confirmed child */ }
        }
        if(Date.now()-Number(w.claimAtMs||0)<30_000)continue;
        // Broker submits are preceded by a durable child intent. A missing
        // entry can be retried only after a successful authoritative lookup.
        try{
          const child=await this.db.entryByConceptSourceTradeId(this.settings.systemName,'Crash Recovery Hunter',w.parentEntryId,{ownerId:w.ownerId,mode:w.mode,resetEpoch:w.resetEpoch});
          if(!child && this.settings.mode==='LIVE'){
            // R12: this maintenance path is currently excluded for capital
            // EXECUTING groups, but must still be safe if scheduling changes.
            // No durable proof -> NO rearm, irrespective of reason string.
            if(w.consumePending!==true && typeof this.db.rearmStarlightAfterVerifiedUnsubmittedRejection==='function'){
              const released=await this.db.rearmStarlightAfterVerifiedUnsubmittedRejection(w).catch(()=>null);
              if(released?.status==='WATCHING'){
                this.starlightRecoveryWatches.set(String(w.authorizationId),
                  {...released.watch,status:'WATCHING',revision:Number(released.revision)});
                this.starlightRecoveryStats.lastEvent={status:'WATCHING',
                  atMs:Date.now(),authorizationId:w.authorizationId,reason:'sc1_verified_pre_dispatch_rejection_rearmed'};
                continue;
              }
            }
            this.starlightRecoveryStats.lastEvent={status:'BROKER_RECONCILIATION_REQUIRED',
              atMs:Date.now(),authorizationId:w.authorizationId,reason:'live_claim_without_authoritative_child'};
            continue;
          }
          // A found child without full parent lineage is NOT a consumed
          // recovery. Preserve the EXECUTING claim for reconciliation.
          if(child && !this.starlightChildMatchesWatch(child,w))
            throw new Error('starlight_recovery_child_lineage_mismatch');
          const next=child?{...w,status:'CONSUMED',recoveredChildId:child.id}
            :{...w,status:'WATCHING',retryNotBeforeMs:Date.now()+2_000,lastAttemptReason:'recovered_stale_execution_claim'};
          const saved=await this.db.updateStarlightWatch(next,w.revision);
          if(saved){if(child)this.starlightRecoveryWatches.delete(String(w.authorizationId));
            else this.starlightRecoveryWatches.set(String(w.authorizationId),{...next,revision:Number(saved.revision)});}
        }catch(error){try{await this.db?.audit?.('warning','starlight_stale_claim_reconciliation_pending',{authorizationId:w.authorizationId,message:String(error?.message||error)});}catch{}}
        continue;
      }
      const q=this.market?.getQuote?.(w.ticker);
      if(!q)continue;
      const signal=starlightRecoverySignalState(w,q,this.settings,Date.now(),{liveEpoch:this.market?.quoteEpoch||''});
      if(!signal.qualified)continue;
      if(w.status==='WATCHING'){
        try{
          const saved=await this.db.updateStarlightWatch({...w,status:'READY',lastSignalReason:'qualified_on_recovery_wakeup'},w.revision);
          if(!saved)continue;
          this.starlightRecoveryWatches.set(String(w.authorizationId),{...w,status:'READY',revision:Number(saved.revision),lastSignalReason:'qualified_on_recovery_wakeup'});
        }catch(error){try{await this.db?.audit?.('warning','starlight_ready_wakeup_persist_failed',{authorizationId:w.authorizationId,message:String(error?.message||error)});}catch{}continue;}
      }
      if(this.queueStarlightRecovery(w.authorizationId))awake++;
    }
    return awake;
  }

  // SE2-R9: Starlight is an independent post-stop execution obligation.
  // Recovery liveness must not depend on the ordinary scan loop completing
  // a potentially long protection/learning/REST cycle. Each maintenance lane
  // is independently scheduled, bounded to ONE outstanding operation, and
  // reports its last success/error. A slow REST poll cannot delay READY wakes.
  startStarlightRecoveryMaintenance({wakeMs=3_000,restMs=15_000,orphanMs=60_000,bootMs=30_000}={}){
    if(this.starlightRecoveryMaintenanceTimers?.length)return false;
    this.starlightRecoveryMaintenanceTimers=[];
    this.starlightRecoveryMaintenanceBusy=new Set();
    this.starlightRecoveryMaintenanceState ||= {};
    const lanes=[
      ['wake',wakeMs,async()=>{
        this.starlightRecoveryLastWakeMs=Date.now();
        return this.wakeStarlightRecoveryWatches({maximum:16});
      }],
      ['rest',restMs,async()=>{
        this.starlightRecoveryLastPollMs=Date.now();
        return this.refreshStarlightRecoveryMarketQuotes({maximum:6});
      }],
      ['orphan',orphanMs,async()=>{
        this.starlightRecoveryLastOrphanCheckMs=Date.now();
        return this.reconcileStarlightStopLossParents({maximum:64});
      }],
      ['boot',bootMs,async()=>{
        if(!this.starlightRecoveryBootPending)return 'not_required';
        await this.rehydrateStarlightRecovery();
        await this.rehydrateIndependentRecovery();
        this.starlightRecoveryBootPending=false;
        return 'rehydrated';
      }],
      ['independent',bootMs,async()=>{
        if(!this.independentRecoveryBootPending)return 'not_required';
        await this.rehydrateIndependentRecovery();
        return 'rehydrated';
      }],
    ];
    for(const [name,intervalMs,job] of lanes){
      const tick=()=>{
        if(!this.running || this.starlightRecoveryMaintenanceBusy.has(name))return;
        this.starlightRecoveryMaintenanceBusy.add(name);
        const started=Date.now();
        void Promise.resolve().then(job).then(()=>{
          this.starlightRecoveryMaintenanceState[name]={lastSuccessAtMs:Date.now(),lastDurationMs:Date.now()-started,error:null};
        }).catch(async(error)=>{
          const message=String(error?.message||error);
          this.starlightRecoveryMaintenanceState[name]={lastFailureAtMs:Date.now(),lastDurationMs:Date.now()-started,error:message};
          if(name==='boot')this.starlightRecoveryStats.lastRehydrateError=message;
          if(name==='orphan')this.starlightRecoveryStats.lastOrphanError=message;
          this.queueRuntimeDiagnostic(()=>this.db?.audit?.('warning','starlight_maintenance_failed',{lane:name,message}));
        }).finally(()=>this.starlightRecoveryMaintenanceBusy.delete(name));
      };
      const timer=setInterval(tick,Math.max(10,Number(intervalMs)||10));
      timer.unref?.();
      this.starlightRecoveryMaintenanceTimers.push(timer);
    }
    return true;
  }

  stopStarlightRecoveryMaintenance(){
    for(const timer of this.starlightRecoveryMaintenanceTimers||[])clearInterval(timer);
    this.starlightRecoveryMaintenanceTimers=[];
  }

  queueStarlightRecovery(authorizationId){
    this.starlightRecoveryRuntime();
    const id=String(authorizationId||'');
    if(!id)return false;
    if(!this.starlightExecutionQueue)this.starlightExecutionQueue=new CoalescingWorkQueue({budget:this.workBudget,onDeferred:()=>{this.scanRequested=true;},maxConcurrency:2,maxPending:128,
      onError:async(error,key)=>{this.starlightRecoveryStats.lastEvent={status:'ERROR',authorizationId:key,
        reason:String(error?.message||error),atMs:Date.now()};
        await this.db?.audit?.('error','starlight_execution_failed',{id:key,message:String(error?.message||error)});}});
    // Overflow remains a durable watch and is picked up by regular maintenance.
    return this.starlightExecutionQueue.enqueue(id,async()=>{
      if(this.starlightRecoveryInFlight.has(id))return;
      const watch=this.starlightRecoveryWatches?.get(id);
      if(!watch||!this.starlightScopeMatches(watch))return;
      // RCV2: the Link-OFF READY queue (and its Link-ON compatibility path)
      // previously bypassed the RCV1 per-ticker claim. Coalesced queue
      // concurrency is per watch, not per ticker; two valid recovery parents
      // could enter StrategyEngine's same-ticker seat lock simultaneously.
      // A busy ticker remains durably READY/EXECUTING and is retried by the
      // independent maintenance lane; it is never consumed or discarded.
      const releaseTicker=this.claimStarlightRecoveryTicker(watch);
      if(!releaseTicker)return {status:'WATCHING',reason:'ticker_recovery_lane_busy'};
      this.starlightRecoveryInFlight.add(id);
      try{return await this.attemptStarlightRecovery(id);}finally{
        releaseTicker();
        this.starlightRecoveryInFlight.delete(id);
      }
    });
  }

  async attemptStarlightRecovery(authorizationId){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }

  currentCrashWatch(concept, authorizationId, episodeId) {
    const watch=concept==='Recovery Hunter'?this.crystalWallWatches?.get(String(authorizationId))
      :concept==='Sagittarius Justice Arrow'?this.justiceArrowWatches?.get(String(authorizationId))
      :this.ci1CloneWatches?.get(this.ci1CloneWatchKey(concept,authorizationId));
    return watch && String(watch.crashEpisodeId)===String(episodeId)?watch:null;
  }

  ci1CloneWatchKey(concept, authorizationId,settings=this.settings){return ci1EpisodeConsumptionKey(concept,authorizationId,settings);}

  r50ExecutionAuthority(concept='Athena Exclamation'){return captureExecutionAuthority(this.settings,this.runtimeSettingsSafetyRevision||0,concept);}
  r50AuthorityCurrent(authority){return executionAuthorityCurrent(authority,this.settings,this.runtimeSettingsSafetyRevision||0);}
  // Every wake belongs to an existing CI1 watch or FIRE memo. The
  // authoritative owners bound the index; no arbitrary hint eviction.
  r50AthenaWakeOwner(w){
    const owner=w.watchKey?this.ci1CloneWatches?.get(w.watchKey):this.athenaDecisionMemo?.get(String(w.boltId));
    return owner&&(w.watchKey?owner.executionAuthority?.hash:owner.authorityHash)===w.authority.hash?owner:null;
  }
  r50DeferAthena(ticker,eventTicker,authority,disposition,expiresAtMs,watchKey=null,boltId=null){
    if(!['WATCHING','RECONCILING'].includes(disposition?.status)||!this.r50AuthorityCurrent(authority))return false;
    if(!(this.r50AthenaWaits instanceof Map))this.r50AthenaWaits=new Map();
    const now=Date.now(),expiry=Number(expiresAtMs||Number.MAX_SAFE_INTEGER);
    const w={ticker:String(ticker),watchKey,boltId,eventTicker:String(eventTicker||ticker),authority,disposition:{...disposition},expiresAtMs:expiry};
    if(expiry<=now||!this.r50AthenaWakeOwner(w))return false;
    const key=JSON.stringify([String(ticker),watchKey||`FIRE:${boltId}`]);
    this.r50AthenaWaits.set(key,w);
    this.r50ScheduleAthenaWake(Math.min(expiry,disposition.retryNotBeforeMs??expiry));return true;
  }
  r50WakeAthena(w,now=Date.now()){
    const owner=this.r50AthenaWakeOwner(w);
    if(!owner)return true;
    const prior=owner.retryNotBeforeMs;owner.retryNotBeforeMs=now;
    const accepted=w.watchKey?this.ci1CloneQueue?.enqueue(w.watchKey,()=>this.attemptCi1WallCloneAttack(w.watchKey)):this.queueAthenaOpportunityEvaluation(w.ticker);
    if(accepted!==true){owner.retryNotBeforeMs=prior;w.disposition.retryNotBeforeMs=now+1000;this.scanRequested=true;return false;}
    return true;
  }
  r50ScheduleAthenaWake(nextAt=null){
    if(!this.running)return;
    // O(1) admission to the wake scheduler; scan the owner index only on
    // a drain or a clock event, never once per pending watch per quote.
    let at=Number.isFinite(nextAt)?nextAt:Infinity;
    if(!Number.isFinite(nextAt)){
      const now=Date.now(),hash=this.r50ExecutionAuthority().hash;
      for(const [key,w] of this.r50AthenaWaits||[]){
        if(w.expiresAtMs<=now||w.authority.hash!==hash||!this.r50AthenaWakeOwner(w)){this.r50AthenaWaits.delete(key);continue;}
        at=Math.min(at,w.expiresAtMs,w.disposition.retryNotBeforeMs??w.expiresAtMs);
      }
    }
    if(!Number.isFinite(at))return;
    if(this.r50AthenaWakeTimer&&this.r50AthenaWakeAt<=at)return;
    if(this.r50AthenaWakeTimer)clearTimeout(this.r50AthenaWakeTimer);
    this.r50AthenaWakeAt=at;
    this.r50AthenaWakeTimer=setTimeout(()=>{
      this.r50AthenaWakeTimer=null;this.r50AthenaWakeAt=null;
      const now=Date.now(),hash=this.r50ExecutionAuthority().hash;let processed=0;
      for(const [key,w] of this.r50AthenaWaits||[]){
        if(w.expiresAtMs<=now||w.authority.hash!==hash||!this.r50AthenaWakeOwner(w)){this.r50AthenaWaits.delete(key);continue;}
        if(processed<32&&w.disposition.retryNotBeforeMs<=now){
          processed++;if(this.r50WakeAthena(w,now))this.r50AthenaWaits.delete(key);
        }
      }
      this.r50ScheduleAthenaWake();
    },Math.max(125,Math.min(2147483647,at-Date.now())));
    this.r50AthenaWakeTimer.unref?.();
  }

  registerObservationWatch(concept, watch={}){
    if(!watch?.authorizationId||!watch?.crashEpisodeId||directAttackRouteRefusal(concept))return false;
    const row={...watch,concept,parentAuthorizationId:watch.parentAuthorizationId||null};
    if(concept==='Recovery Hunter'){
      if(!(this.crystalWallWatches instanceof Map))this.crystalWallWatches=new Map();
      this.crystalWallWatches.set(String(watch.authorizationId),{...this.crystalWallWatches.get(String(watch.authorizationId)),...row});
    }else if(concept==='Sagittarius Justice Arrow'){
      if(!(this.justiceArrowWatches instanceof Map))this.justiceArrowWatches=new Map();
      this.justiceArrowWatches.set(String(watch.authorizationId),{...this.justiceArrowWatches.get(String(watch.authorizationId)),...row});
    }else{
      if(!(this.ci1CloneWatches instanceof Map))this.ci1CloneWatches=new Map();
      const key=this.ci1CloneWatchKey(concept,watch.authorizationId);
      const authority=this.r50ExecutionAuthority(concept);
      if(row.executionAuthority&&row.executionAuthority.hash!==authority.hash)return false;
      this.ci1CloneWatches.set(key,{...this.ci1CloneWatches.get(key),...row,executionAuthority:authority});
    }
    return true;
  }

  observeCi1WallCloneQuotes(q, crashState) {
    const s=this.settings||{};
    if(!q?.ticker)return false;
    if(!(this.ci1CloneWatches instanceof Map))this.ci1CloneWatches=new Map();
    const ticker=String(q.ticker),now=Date.now();
    const saints=(CI1_WALL_CLONE.saints||[]).filter((concept)=>concept!=='Recovery Hunter'&&concept!=='Sagittarius Justice Arrow'&&concept!=='Crash Recovery Hunter'&&!directAttackRouteRefusal(concept)&&isModelEnabled(s,concept));
    if(!saints.length)return false;
    let armed=false;
    if(crashState?.episodeId){
      const peak=Math.max(0,Number(crashState.preCrashPeakCents||0));
      const trough=Math.max(0,Number(crashState.troughCents||0));
      const crashDepth=Math.max(Number(crashState.crashDepthCents||0),peak>0&&trough>0?peak-trough:0);
      for(const concept of saints){
        const authority=this.r50ExecutionAuthority(concept);
        const specMin=concept==='Momentum Hunter'?Number(s.momentumHunterMinCrashCents||0)
          :concept==='Wave Surfer'?Number(s.waveSurferMinCrashCents||0)
          :concept==='Crash Recovery Hunter'?Number(s.crashRecoveryHunterMinCrashCents||0)
          :concept==='Scarlet Needle'?Number(s.scarletNeedleMinCrashCents||0)
          :concept==='Lightning Plasma'?Number(s.lightningPlasmaMinCrashCents||0)
          :Number(s.athenaExclamationMinCrashCents||0);
        const minCrash=Math.max(0,Math.floor(Number.isFinite(specMin)?specMin:CI1_WALL_CLONE.minCrashCents));
        if(!(crashDepth+1e-9>=minCrash))continue;
        const crashEpisodeId=String(crashState.episodeId);
        const authorizationId=`CI1-WALL-CLONE:${concept}:${crashEpisodeId}`;
        const key=this.ci1CloneWatchKey(concept,authorizationId);
        if(this.ci1ConsumedEpisodes?.has(ci1EpisodeConsumptionKey(concept,crashEpisodeId,s)))continue;
        if(!this.ci1CloneWatches.get(key)||this.ci1CloneWatches.get(key).executionAuthority?.hash!==authority.hash){
          for(const [id,prior] of this.ci1CloneWatches){
            if(String(prior?.ticker||'')===ticker&&String(prior?.concept||'')===concept&&id!==key){
              this.ci1CloneWatches.delete(id);
              this.strategy?.discardObservationWait?.(concept,ticker,prior.crashEpisodeId,'episode_superseded');
            }
          }
          this.ci1CloneWatches.set(key,{authorizationId,crashEpisodeId,concept,ticker,eventTicker:String(q.eventTicker||q.ticker),sport:String(crashState.sport||'Unknown'),
            crashStartedAtMs:Number(crashState.crashStartedAtMs||crashState.startedAtMs||now),authorizedAtMs:now,preCrashPeakCents:peak,
            troughCents:trough||Number(q.yesBid||0),troughAtMs:Number(crashState.troughAtMs||now),crashDepthCents:crashDepth,
            upwardTicks:0,lastBidCents:Number(q.yesBid||0),lastAttemptQueuedAtMs:0,status:'CRASH_ARMED',executionAuthority:authority});
          this.ci1CloneStats.eligible+=1;
          armed=true;
        }
      }
    }
    const watches=[...this.ci1CloneWatches.entries()].filter(([,w])=>String(w?.ticker||'')===ticker);
    for(const [priorKey,prior] of watches){
      const concept=String(prior.concept||'');
      const routeRefusal=directAttackRouteRefusal(concept);
      if(routeRefusal){this.ci1CloneWatches.delete(priorKey);this.strategy?.discardObservationWait?.(concept,ticker,prior.crashEpisodeId,routeRefusal);continue;}
      const authority=this.r50ExecutionAuthority(concept);
      if(prior.executionAuthority?.hash!==authority.hash){this.ci1CloneWatches.delete(priorKey);continue;}
      if(!saints.includes(concept))continue;
      const signal=independentCi1SignalState(concept,prior,q,s,now);
      const watch={...prior,...signal,authorizationId:String(prior.authorizationId),crashEpisodeId:String(prior.crashEpisodeId),concept,ticker,eventTicker:String(q.eventTicker||prior.eventTicker||ticker),preCrashPeakCents:Math.max(Number(prior.preCrashPeakCents||0),Number(crashState?.preCrashPeakCents||0)),updatedAtMs:now,status:signal.terminal?'EXPIRED':signal.qualified?'READY':signal.reason==='tracking_new_low'?'TRACKING_TROUGH':'REBOUND_CONFIRMING'};
      const key=this.ci1CloneWatchKey(concept,watch.authorizationId);
      if(signal.terminal){
        this.ci1CloneWatches.delete(key);
        this.strategy?.discardObservationWait?.(concept,ticker,watch.crashEpisodeId,signal.reason||'market_terminal');
        continue;
      }
      this.ci1CloneWatches.set(key,watch);
      if(signal.qualified && Number(watch.retryNotBeforeMs||0)<=now && this.shadowEntryGate().allowed){
        this.ci1CloneQueue.enqueue(key,()=>this.attemptCi1WallCloneAttack(key));
      }
    }
    return watches.length>0||armed;
  }

  async attemptCi1WallCloneAttack(watchKey) {
    const s=structuredClone(this.settings||{});
    const watch=this.ci1CloneWatches.get(String(watchKey));
    if(!watch)return {status:'IGNORED',reason:'watch_missing'};
    const authority=watch.executionAuthority||this.r50ExecutionAuthority(watch.concept);
    const stillCurrent=()=>this.r50AuthorityCurrent(authority);
    const sameWatch=()=>this.ci1CloneWatches.get(String(watchKey))?.executionAuthority?.hash===watch.executionAuthority?.hash;
    if(!stillCurrent()){if(sameWatch())this.ci1CloneWatches.delete(String(watchKey));return {status:'REQUALIFY',reason:'execution_authority_changed'};}
    if(Number(watch.retryNotBeforeMs||0)>Date.now())return {status:'WATCHING',reason:watch.retryReason||'execution_retry_wait',retryNotBeforeMs:watch.retryNotBeforeMs};
    const concept=String(watch.concept||'');
    const defer=(reason,detail={})=>{
      // A five-second command can expire while its original crash watch
      // remains valid. Requalify; never extend the old command itself.
      const retry=classifyEntryRetry(/^(ci1_wall_clone_fire_expired|r45_athena_authority_expired)$/.test(reason)?'fresh_command_required':reason,{attempt:Number(watch.r50Attempts||0),expiresAtMs:watch.expiresAtMs,nextEligibleAtMs:detail.nextEligibleAtMs});
      if(sameWatch()){
        if(['TERMINAL','EXPIRED','REQUALIFY'].includes(retry.status))this.ci1CloneWatches.delete(String(watchKey));
        else this.ci1CloneWatches.set(String(watchKey),{...this.ci1CloneWatches.get(String(watchKey)),retryNotBeforeMs:retry.retryNotBeforeMs,retryReason:retry.reason,retryTrigger:retry.trigger,r50Attempts:Number(watch.r50Attempts||0)+1});
      }
      if(retry.status==='REQUALIFY')this.scanRequested=true;
      if(concept==='Athena Exclamation')this.r50DeferAthena(watch.ticker,watch.eventTicker,authority,retry,watch.expiresAtMs,String(watchKey));
      this.ci1CloneStats.watching+=1;this.ci1CloneStats.lastEvent={...retry,atMs:Date.now(),concept,ticker:watch.ticker};return retry;
    };
    const gate=this.shadowEntryGate();
    if(!gate.allowed)return defer(gate.reason||'entry_gate_not_ready');
    if(concept==='Crash Recovery Hunter'){this.ci1CloneWatches.delete(String(watchKey));return {status:'IGNORED',reason:'starlight_stop_loss_only'};}
    const directRouteRefusal=directAttackRouteRefusal(concept);
    if(directRouteRefusal){if(sameWatch())this.ci1CloneWatches.delete(String(watchKey));return {status:'TERMINAL',reason:directRouteRefusal};}
    if(!isModelEnabled(s,concept)){this.ci1CloneWatches.delete(String(watchKey));return {status:'IGNORED',reason:'model_disabled'};}
    if(this.ci1CloneInFlight.has(String(watchKey)))return {status:'IGNORED',reason:'in_flight'};
    const episodeKey=ci1EpisodeConsumptionKey(concept,watch.crashEpisodeId,s);
    if(this.ci1EpisodeReservations.has(episodeKey))return defer('episode_execution_in_flight');
    if(this.ci1ConsumedEpisodes.has(episodeKey)){
      this.ci1CloneWatches.delete(String(watchKey));
      this.ci1CloneStats.blocked+=1;
      this.ci1CloneStats.lastEvent={status:'BLOCKED',atMs:Date.now(),concept,ticker:watch.ticker,reason:'one_entry_per_crash_episode'};
      return {status:'BLOCKED',reason:'one_entry_per_crash_episode'};
    }
    this.ci1CloneInFlight.add(String(watchKey));
    this.ci1EpisodeReservations.add(episodeKey);
    try{
      if(await this.ci1EpisodeConsumed(concept,watch.crashEpisodeId,s)){
        if(!this.ci1ConsumedEpisodes.has(episodeKey))return defer('owned_order_pending');
        if(sameWatch())this.ci1CloneWatches.delete(String(watchKey));
        this.strategy?.discardObservationWait?.(concept,watch.ticker,watch.crashEpisodeId,'episode_consumed');
        this.ci1CloneStats.blocked+=1;
        this.ci1CloneStats.lastEvent={status:'BLOCKED',atMs:Date.now(),concept,ticker:watch.ticker,reason:'one_entry_per_crash_episode'};
        return {status:'BLOCKED',reason:'one_entry_per_crash_episode'};
      }
      if(!stillCurrent())return defer('execution_authority_changed');
      const q=this.market?.getQuote?.(watch.ticker)||null;
      if(!q)return defer('quote_missing');
      this.ci1CloneStats.attempted+=1;
      const outcome={};
      const opened=await this.strategy.executeIndependentCi1Attack(concept,q,watch,{executionAuthority:authority,outcome});
      if(!opened)return defer(outcome.reason||'execution_refusal_unspecified',outcome);
      if(opened.status==='entry_pending')return defer('owned_order_pending');
      if(opened.status==='rejected')return defer('execution_rejected_recheck');
      if(sameWatch())this.ci1CloneWatches.delete(String(watchKey));
      if(ci1StableConsumption(opened)&&ci1EpisodeEntryConsumes(opened,s,concept,watch.crashEpisodeId)){
        this.ci1ConsumedEpisodes.add(episodeKey);
        this.strategy?.discardObservationWait?.(concept,watch.ticker,watch.crashEpisodeId,'episode_consumed');
      }
      if(['entry_pending','exit_pending'].includes(opened.status)){
        this.ci1CloneStats.lastEvent={status:'RECONCILING',atMs:Date.now(),concept,ticker:watch.ticker,id:opened.id};
        return {status:'RECONCILING',id:opened.id,concept};
      }
      if(opened.status!=='open')return {status:'BLOCKED',reason:'non_open_owned_entry',id:opened.id};
      this.ci1CloneStats.opened+=1;
      this.ci1CloneStats.lastEvent={status:'OPENED',atMs:Date.now(),concept,ticker:watch.ticker,id:opened.id};
      if(this.recoveryPriorityTickers instanceof Set)this.recoveryPriorityTickers.add(watch.ticker);
      return {status:'OPENED',id:opened.id,concept};
    }catch(error){
      this.ci1CloneStats.blocked+=1;
      const current=this.ci1CloneWatches.get(String(watchKey));
      if(current&&sameWatch()){
        current.retryNotBeforeMs=Date.now()+15_000;
        current.retryReason='ci1_wall_clone_exception';
        this.ci1CloneWatches.set(String(watchKey),current);
      }
      await this.db.audit('error','ci1_wall_clone_failed',{concept,ticker:watch.ticker,message:String(error?.message||error)}).catch(()=>{});
      return defer('ci1_wall_clone_exception');
    }finally{
      this.ci1CloneInFlight.delete(String(watchKey));
      this.ci1EpisodeReservations.delete(episodeKey);
    }
  }

  async ci1EpisodeConsumed(concept, episodeId,settings=this.settings){
    const key=ci1EpisodeConsumptionKey(concept,episodeId,settings);
    if(this.ci1ConsumedEpisodes.has(key))return true;
    if(typeof this.db?.entryByConceptSourceTradeId!=='function')throw Error('r50_episode_lookup_unavailable');
    const existing=await this.db.entryByConceptSourceTradeId(settings.systemName,concept,episodeId,ci1ScopeSelectors(settings));
    if(!ci1EpisodeEntryConsumes(existing,settings,concept,episodeId))return false;
    if(ci1StableConsumption(existing))this.ci1ConsumedEpisodes.add(key);
    return true;
  }

  async hydrateCi1ConsumedEpisodes(){
    const settings=structuredClone(this.settings),authority=this.r50ExecutionAuthority();
    if(!(this.ci1ConsumedEpisodes instanceof Set))this.ci1ConsumedEpisodes=new Set();
    if(typeof this.db?.listCi1ConsumedEpisodes!=='function')return;
    const rows=await this.db.listCi1ConsumedEpisodes(settings.systemName,settings.mode,ci1ScopeSelectors(settings)).catch(()=>[]);
    if(!this.r50AuthorityCurrent(authority))return;
    // Merge, not replace: a concurrent successful admission must not be lost
    // while restart hydration is reading the committed snapshot.
    for(const row of rows||[])if(ci1StableConsumption(row)&&ci1EpisodeEntryConsumes(row,settings,row.conceptName,row.sourceTradeId))
      this.ci1ConsumedEpisodes.add(ci1EpisodeConsumptionKey(row.conceptName,row.sourceTradeId,settings));
  }

  queueJusticeArrowWatch(authorizationOrTicker) {
    const key=String(authorizationOrTicker||'');
    if(!key||!(this.justiceArrowWatches instanceof Map))return false;
    const watches=this.justiceArrowWatches.has(key)?[this.justiceArrowWatches.get(key)]:[...this.justiceArrowWatches.values()].filter((w)=>String(w?.ticker||'')===key);
    if(!watches.length)return false;
    if(!(this.justiceArrowQueue instanceof CoalescingWorkQueue))this.justiceArrowQueue=new CoalescingWorkQueue({budget:this.workBudget,onDeferred:()=>{this.scanRequested=true;},maxConcurrency:1,onError:async(error,k)=>{await this.db.audit('error','justice_arrow_v2_queue',{key:k,message:String(error?.message||error)}).catch(()=>{});}});
    for(const watch of watches)this.justiceArrowQueue.enqueue(`crash:${String(watch.authorizationId)}`,()=>this.attemptJusticeArrowAttack(String(watch.authorizationId)));
    return true;
  }

  async attemptJusticeArrowAttack(authorizationId) {
    const stats=this.justiceArrowRuntime(),s=this.settings||{};
    const watch=this.justiceArrowWatches.get(String(authorizationId));
    if(!watch)return {status:'IGNORED',reason:'watch_missing'};
    const ticker=String(watch.ticker||''),crashEpisodeId=String(watch.crashEpisodeId||'');
    const record=(status,data={})=>{stats.lastEvent={status,atMs:Date.now(),authorizationId:String(authorizationId),crashEpisodeId,ticker,...data};return stats.lastEvent;};
    if(s.justiceArrowEnabled!==true){this.dropJusticeArrowWatch(String(authorizationId));return {status:'IGNORED',reason:'justice_arrow_disabled'};}
    const windowMs=Math.max(1,Number(s.recoveryTrackingHours||24))*3600000;
    if(Number(watch.crashStartedAtMs||0)>0&&Date.now()-Number(watch.crashStartedAtMs)>windowMs){
      this.dropJusticeArrowWatch(String(authorizationId));stats.expired+=1;record('EXPIRED',{reason:'tracking_window_elapsed'});return {status:'EXPIRED',reason:'tracking_window_elapsed'};
    }
    if(this.justiceArrowInFlight.has(String(authorizationId))){stats.duplicateSuppressed+=1;return {status:'DUPLICATE_SUPPRESSED',reason:'local_in_flight'};}
    this.justiceArrowInFlight.add(String(authorizationId));
    let unlock=null;
    const baseEpisode=(decision={},fireCommand={})=>({id:String(authorizationId),systemName:s.systemName,sourceRelease:RELEASE,cohortId:String(s.resetTimestampMs||''),ticker,eventTicker:String(watch.eventTicker||ticker),side:'YES',sport:String(watch.sport||'Unknown'),boltAtMs:Number(watch.crashStartedAtMs||watch.authorizedAtMs||Date.now()),boltSnapshot:{version:SAGITTARIUS_JUSTICE_ARROW.version,policyRevision:SAGITTARIUS_JUSTICE_ARROW.policyRevision,authority:SAGITTARIUS_JUSTICE_ARROW.strategicEntryAuthority,crashEpisodeId,preCrashPeakCents:Number(watch.preCrashPeakCents||0),crashDepthCents:Number(watch.crashDepthCents||0)},athenaDecision:decision,fireCommand,attackSelected:'Sagittarius Justice Arrow',entryId:null,entryAtMs:null,outcome:{},trackingComplete:false,updatedAtMs:Date.now()});
    try{
      if(typeof this.db.acquireHunterTickerLock==='function'){
        unlock=await this.db.acquireHunterTickerLock(s.systemName,`justice-arrow-v2:${String(authorizationId)}`);
        if(!unlock){stats.duplicateSuppressed+=1;return {status:'DUPLICATE_SUPPRESSED',reason:'database_lock_busy'};}
      }
      const existing=typeof this.db.opportunityEpisode==='function'?await this.db.opportunityEpisode(String(authorizationId)).catch(()=>null):null;
      const existingState=String(existing?.athenaDecision?.justiceArrow?.status||existing?.athenaDecision?.decision||'');
      if(existing?.entryId||['OPENED','EXPIRED','BLOCKED'].includes(existingState)){
        this.dropJusticeArrowWatch(String(authorizationId));stats.duplicateSuppressed+=1;record('DUPLICATE_SUPPRESSED',{existingState,entryId:existing?.entryId||null});return {status:'DUPLICATE_SUPPRESSED',reason:'durable_episode_consumed'};
      }
      if(!existing){
        const lineage={version:SAGITTARIUS_JUSTICE_ARROW.version,policyRevision:SAGITTARIUS_JUSTICE_ARROW.policyRevision,status:'CRASH_ARMED',terminal:false,authorizationId:String(authorizationId),crashEpisodeId,ticker,eventTicker:String(watch.eventTicker||ticker),authorizedAtMs:Number(watch.authorizedAtMs||Date.now()),preCrashPeakCents:Number(watch.preCrashPeakCents||0),troughCents:Number(watch.troughCents||0),crashDepthCents:Number(watch.crashDepthCents||0),fixedStakeCents:Number(s.justiceArrowStakeCents),stakeMultiplier:1,stakeMultiplierAllowed:false,oneEntryPerCrashEpisode:true,profitAuthority:ATHENA_EXIT_INTELLIGENCE.version};
        await this.db.upsertOpportunityEpisode(baseEpisode({decision:'AUTHORIZED',reason:'ci1_crash_authorized_justice_arrow_v2',strategicAuthority:true,justiceArrow:lineage}));
        stats.authorized+=1;record('AUTHORIZED',{crashDepthCents:Number(watch.crashDepthCents||0)});
      }
      if(watch.terminal||String(watch.status)==='EXPIRED'){
        const decision={decision:'EXPIRED',reason:'market_final',strategicAuthority:true,justiceArrow:{version:SAGITTARIUS_JUSTICE_ARROW.version,status:'EXPIRED',terminal:true,authorizationId:String(authorizationId),crashEpisodeId}};
        await this.db.upsertOpportunityEpisode({...baseEpisode(decision),...(existing||{}),athenaDecision:decision,trackingComplete:true,updatedAtMs:Date.now()}).catch(()=>{});
        this.dropJusticeArrowWatch(String(authorizationId));stats.expired+=1;record('EXPIRED',{reason:'market_final'});return {status:'EXPIRED',reason:'market_final'};
      }
      const gate=this.shadowEntryGate();
      if(!gate.allowed){this.setRecoveryWatchBackoff(this.justiceArrowWatches,String(authorizationId),gate.reason,RECOVERY_WATCH_EXECUTION_GOVERNOR.genericExecutionBlockedRetryMs);stats.watching+=1;record('WATCHING',{reason:gate.reason});return {status:'WATCHING',reason:gate.reason};}
      // RWG1: durable crash authorization is cheap; REST execution proof is
      // reserved for an actually READY websocket-driven recovery watch.
      if(String(watch.status||'')!=='READY'){stats.watching+=1;record('WATCHING',{reason:'rebound_not_ready',watchStatus:String(watch.status||'')});return {status:'WATCHING',reason:'rebound_not_ready'};}
      // A same-attack position on this exact ticker cannot execute until the
      // existing position closes. Detect that before REST verification so an
      // impossible candidate cannot create quote-rate REST/WS recovery churn.
      const openRows=typeof this.db?.openEntriesByTicker==='function'?await this.db.openEntriesByTicker(s.systemName,ticker).catch(()=>[]):[];
      const coexisting=openRows.filter((e)=>PORTFOLIO_CONCEPTS.has(String(e.conceptName||''))&&openLike(e.status)&&String(e.ownerId||s.ownerId)===String(s.ownerId)&&String(e.mode||s.mode)===String(s.mode));
      const sameConcept=coexisting.filter((e)=>String(e.conceptName||'')==='Sagittarius Justice Arrow');
      if(s.galacticExplosionEnabled!==true && sameConcept.length){
        this.setRecoveryWatchBackoff(this.justiceArrowWatches,String(authorizationId),'ticker_exposure_active',RECOVERY_WATCH_EXECUTION_GOVERNOR.exposureBlockedRetryMs);
        stats.watching+=1;record('WATCHING',{reason:'ticker_exposure_active',existingEntryIds:sameConcept.map((e)=>String(e.id))});return {status:'WATCHING',reason:'ticker_exposure_active'};
      }
      const parentLike=coexisting.filter((e)=>String(e.conceptName||'')!=='Sagittarius Justice Arrow');
      const sourceKind=parentLike.length?'OWNED_REAL_POSITION':'TRACKED_MARKET';
      // Use the already sequence-aligned websocket quote for the strategic
      // READY recheck. Strategy.prepareEntryExecution performs the one required
      // fresh REST market+book proof at the actual execution boundary.
      const cached=this.market?.getQuote?.(ticker)||null;
      if(!cached||cached.bookInvalid===true){this.setRecoveryWatchBackoff(this.justiceArrowWatches,String(authorizationId),'canonical_book_not_ready',RECOVERY_WATCH_EXECUTION_GOVERNOR.genericExecutionBlockedRetryMs);stats.watching+=1;record('WATCHING',{reason:'canonical_book_not_ready'});return {status:'WATCHING',reason:'canonical_book_not_ready'};}
      const q={...cached,ticker,eventTicker:String(cached.eventTicker||cached.ticker||ticker)};
      const status=String(q.status||'').toLowerCase();
      if(String(q.eventTicker||ticker)!==String(watch.eventTicker||ticker)){stats.blocked+=1;record('BLOCKED',{reason:'event_identity_mismatch'});return {status:'BLOCKED',reason:'event_identity_mismatch'};}
      if(status!=='active'||Boolean(q.result)){
        const decision={decision:'EXPIRED',reason:'market_not_active',strategicAuthority:true,justiceArrow:{version:SAGITTARIUS_JUSTICE_ARROW.version,status:'EXPIRED',terminal:true,authorizationId:String(authorizationId),crashEpisodeId}};
        await this.db.upsertOpportunityEpisode({...baseEpisode(decision),...(existing||{}),athenaDecision:decision,trackingComplete:true,updatedAtMs:Date.now()}).catch(()=>{});
        this.dropJusticeArrowWatch(String(authorizationId));stats.expired+=1;record('EXPIRED',{reason:'market_not_active'});return {status:'EXPIRED',reason:'market_not_active'};
      }
      const signal=justiceArrowSignalState(watch,q,s,Date.now());
      const updated={...watch,...signal,updatedAtMs:Date.now(),status:signal.qualified?'READY':signal.reason==='tracking_new_low'?'TRACKING_TROUGH':'REBOUND_CONFIRMING'};
      this.justiceArrowWatches.set(String(authorizationId),updated);
      if(!signal.qualified){stats.watching+=1;record('WATCHING',{reason:signal.reason,troughCents:signal.troughCents,reboundCents:signal.reboundCents,upwardTicks:signal.upwardTicks});return {status:'WATCHING',reason:signal.reason};}
      const executionWatch={...updated,...signal,sourceKind,coexistingEntryIds:parentLike.map((e)=>String(e.id))};
      stats.attempted+=1;if(sourceKind==='OWNED_REAL_POSITION')stats.ownedSource+=1;else stats.trackedSource+=1;record('ATTEMPTED',{sourceKind,bidCents:signal.bidCents,askCents:signal.askCents,troughCents:signal.troughCents,reboundCents:signal.reboundCents,upwardTicks:signal.upwardTicks});
      const opened=await this.strategy.executeJusticeArrowAttack(q,executionWatch);
      if(!opened){this.setRecoveryWatchBackoff(this.justiceArrowWatches,String(authorizationId),'hard_safety_liquidity_or_capacity_blocked',RECOVERY_WATCH_EXECUTION_GOVERNOR.genericExecutionBlockedRetryMs);stats.watching+=1;record('WATCHING',{reason:'hard_safety_liquidity_or_capacity_blocked',sourceKind});return {status:'WATCHING',reason:'hard_safety_liquidity_or_capacity_blocked'};}
      this.dropJusticeArrowWatch(String(authorizationId));
      stats.opened+=1;record('OPENED',{sourceKind,entryId:opened.id,entryPriceCents:Number(opened.entryPriceCents||0),count:Number(opened.count||0)});
      const lineage=structuredClone(opened.entryConfig?.justiceArrow||executionWatch);
      const openedDecision={decision:'OPENED',reason:'justice_arrow_v2_crash_rebound_opened',strategicAuthority:true,justiceArrow:{...lineage,status:'OPENED',terminal:true,entryId:opened.id,entryAtMs:Number(opened.openedAtMs||Date.now()),entryPriceCents:Number(opened.entryPriceCents||0)}};
      const current=typeof this.db.opportunityEpisode==='function'?await this.db.opportunityEpisode(String(authorizationId)).catch(()=>null):existing;
      await this.db.upsertOpportunityEpisode({...baseEpisode(openedDecision,structuredClone(opened.entryConfig?.justiceArrowFire||{})),...(current||{}),athenaDecision:openedDecision,fireCommand:structuredClone(opened.entryConfig?.justiceArrowFire||{}),entryId:opened.id,entryAtMs:Number(opened.openedAtMs||Date.now()),attackSelected:'Sagittarius Justice Arrow',updatedAtMs:Date.now()}).catch(()=>{});
      await this.db.audit('info','justice_arrow_v2_opened',{authorizationId:String(authorizationId),crashEpisodeId,ticker,sourceKind,coexistingEntryIds:executionWatch.coexistingEntryIds,entryId:opened.id,entryPriceCents:Number(opened.entryPriceCents||0),count:Number(opened.count||0),troughCents:Number(signal.troughCents||0),reboundCents:Number(signal.reboundCents||0),fixedStakeCents:Number(s.justiceArrowStakeCents),stakeMultiplier:1,profitAuthority:opened.entryConfig?.profitAuthority||null}).catch(()=>{});
      return {status:'OPENED',authorizationId:String(authorizationId),entry:opened};
    }catch(error){
      stats.blocked+=1;record('BLOCKED',{reason:'justice_arrow_v2_exception',message:String(error?.message||error)});await this.db.audit('error','justice_arrow_v2_failed',{authorizationId:String(authorizationId),crashEpisodeId,ticker,message:String(error?.message||error)}).catch(()=>{});return {status:'BLOCKED',reason:'justice_arrow_v2_exception'};
    }finally{
      if(unlock)await unlock().catch(()=>{});
      this.justiceArrowInFlight.delete(String(authorizationId));
    }
  }

  async hydrateJusticeArrowV2() {
    this.justiceArrowWatches=new Map();
    if(this.settings?.justiceArrowEnabled!==true||typeof this.db?.opportunityEpisodes!=='function')return;
    const windowMs=Math.max(1,Number(this.settings.recoveryTrackingHours||24))*3600000;
    const sinceMs=Date.now()-windowMs;
    const episodes=await this.db.opportunityEpisodes(this.settings.systemName,{limit:1000,trackingComplete:false,sinceMs}).catch(()=>[]);
    for(const ep of episodes||[]){
      const ja=ep?.athenaDecision?.justiceArrow;
      if(String(ja?.version||'')!==SAGITTARIUS_JUSTICE_ARROW.version||String(ja?.policyRevision||SAGITTARIUS_JUSTICE_ARROW.policyRevision)!==SAGITTARIUS_JUSTICE_ARROW.policyRevision)continue;
      const state=String(ja?.status||ep?.athenaDecision?.decision||'').toUpperCase();
      if(ep?.entryId||ja?.terminal===true||['OPENED','EXPIRED','BLOCKED'].includes(state))continue;
      const crashEpisodeId=String(ja?.crashEpisodeId||ep?.boltSnapshot?.crashEpisodeId||'');
      const ticker=String(ep?.ticker||ja?.ticker||'');
      if(!crashEpisodeId||!ticker)continue;
      const authorizationId=String(ja?.authorizationId||ep.id||`JUSTICE-ARROW-V2:${crashEpisodeId}`);
      const watch={
        authorizationId,crashEpisodeId,ticker,eventTicker:String(ep?.eventTicker||ja?.eventTicker||ticker),sport:String(ep?.sport||'Unknown'),
        crashStartedAtMs:Number(ep?.boltAtMs||ja?.crashStartedAtMs||0),authorizedAtMs:Number(ja?.authorizedAtMs||ep?.updatedAtMs||Date.now()),
        preCrashPeakCents:Number(ja?.preCrashPeakCents||ep?.boltSnapshot?.preCrashPeakCents||0),troughCents:Number(ja?.troughCents||0),
        troughAtMs:Number(ja?.troughAtMs||0),crashDepthCents:Number(ja?.crashDepthCents||ep?.boltSnapshot?.crashDepthCents||0),
        reboundCents:Number(ja?.reboundCents||0),upwardTicks:Number(ja?.upwardTicks||0),lastBidCents:Number(ja?.lastBidCents||ja?.troughCents||0),
        lastAttemptQueuedAtMs:0,status:'RESTART_REHYDRATED',sourceKind:String(ja?.sourceKind||'TRACKED_MARKET'),coexistingEntryIds:[...(ja?.coexistingEntryIds||[])].map(String),
      };
      this.justiceArrowWatches.set(authorizationId,watch);
      if(this.recoveryPriorityTickers instanceof Set)this.recoveryPriorityTickers.add(ticker);
    }
    const stats=this.justiceArrowRuntime();
    stats.lastEvent=this.justiceArrowWatches.size?{status:'RESTART_REHYDRATED',atMs:Date.now(),activeWatches:this.justiceArrowWatches.size}:stats.lastEvent;
  }

  queueLightningPlasmaContinuation(entry) {
    const id=String(entry?.id||'');
    if(!id)return false;
    if(!(this.lightningPlasmaContinuationQueue instanceof CoalescingWorkQueue)){
      this.lightningPlasmaContinuationQueue=new CoalescingWorkQueue({budget:this.workBudget,onDeferred:()=>{this.scanRequested=true;},maxConcurrency:1,onError:async(error,key)=>{await this.db.audit('error','lightning_plasma_continuation_queue',{key,message:String(error?.message||error)}).catch(()=>{});}});
    }
    return this.lightningPlasmaContinuationQueue.enqueue(`close:${id}`,()=>this.handleLightningPlasmaContinuation(entry));
  }

  queueLightningPlasmaWatch(ticker) {
    const exact=String(ticker||'');
    if(!exact||!(this.lightningPlasmaWatches instanceof Map))return false;
    const watches=[...this.lightningPlasmaWatches.values()].filter((w)=>String(w?.ticker||'')===exact);
    if(!watches.length)return false;
    if(!(this.lightningPlasmaContinuationQueue instanceof CoalescingWorkQueue)){
      this.lightningPlasmaContinuationQueue=new CoalescingWorkQueue({budget:this.workBudget,onDeferred:()=>{this.scanRequested=true;},maxConcurrency:1,onError:async(error,key)=>{await this.db.audit('error','lightning_plasma_continuation_queue',{key,message:String(error?.message||error)}).catch(()=>{});}});
    }
    for(const watch of watches)this.lightningPlasmaContinuationQueue.enqueue(`close:${String(watch.parentShadow?.id||watch.authorizationId)}`,()=>this.handleLightningPlasmaContinuation(watch.parentShadow));
    return true;
  }

  lightningPlasmaContinuationRuntime() {
    if(!(this.lightningPlasmaContinuationInFlight instanceof Set))this.lightningPlasmaContinuationInFlight=new Set();
    if(!(this.lightningPlasmaWatches instanceof Map))this.lightningPlasmaWatches=new Map();
    if(!this.lightningPlasmaContinuationStats||typeof this.lightningPlasmaContinuationStats!=='object')this.lightningPlasmaContinuationStats={version:LIGHTNING_PLASMA.version,eligible:0,authorized:0,attempted:0,opened:0,blocked:0,watching:0,duplicateSuppressed:0,maxRepeatBlocked:0,selfParentBlocked:0,modeMismatchBlocked:0,lastEvent:null};
    return this.lightningPlasmaContinuationStats;
  }

  async handleLightningPlasmaContinuation(parentShadow) {
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }

  async attemptLightningPlasmaContinuation(watch) {
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }

  async init() {
    await this.db.init();
    // A clone identity is durable database authority, not an operator setting.
    // A copied database bound to another Railway service fails during init.
    this.cloneIdentity=this.db.cloneIdentity;
    if(!this.cloneIdentity?.tag)throw new Error('clone_identity_initialization_failed');
    // Preserve the raw *persisted* arm only for boot forensic evidence. The
    // startup normalizer below still disarms unconditionally BEFORE this value
    // can become executable engine state. Never restore authority from disk.
    const loadedSettings = await this.db.loadSettings(freshInstallSettings(),{preserveRuntimeArm:true});
    const ownerConfigurationBefore=ownerTradingConfigurationFingerprint(loadedSettings);
    const persistedArmedAtBoot=loadedSettings.mode==='LIVE'&&loadedSettings.liveArmed===true;
    if(typeof this.db.loadSettingsRevision==='function')this.settingsPersistence.lastRevision=await this.db.loadSettingsRevision();
    const startupMode = normalizeStartupExecutionMode(loadedSettings, env.allowLiveTrading);
    this.settings = startupMode.settings;
    // The database loader already supplies fresh-install defaults for missing
    // fields. Seal legacy card migrations BEFORE any can overwrite saved values.
    const preserved = startupSettingsPreservation(this.settings,{preserveCard:true});
    this.settings = preserved.settings;
    if (this.settings.card20261006SessionApplied !== true) {
      const card = factoryOperatorSettingsPatch();
      const keep = { mode: this.settings.mode, liveArmed: this.settings.liveArmed === true, engineActive: this.settings.engineActive !== false, systemName: this.settings.systemName, ownerId: this.settings.ownerId, resetTimestampMs: this.settings.resetTimestampMs ?? null };
      this.settings = { ...this.settings, ...card, ...keep, card20261006SessionApplied: true };
      await this.db.saveSettings(this.settings);
      await this.db.audit('info', 'card_20261006_session_applied', { release: RELEASE }).catch(() => {});
    }
    if (this.settings.card20261007LiveApplied !== true) {
      const card = factoryOperatorSettingsPatch();
      const keep = { mode: this.settings.mode, liveArmed: this.settings.liveArmed === true, engineActive: this.settings.engineActive !== false, systemName: this.settings.systemName, ownerId: this.settings.ownerId, resetTimestampMs: this.settings.resetTimestampMs ?? null };
      this.settings = { ...this.settings, ...card, ...keep, card20261007LiveApplied: true };
      await this.db.saveSettings(this.settings);
      await this.db.audit('info', 'card_20261007_live_applied', { release: RELEASE }).catch(() => {});
    }
    if (this.settings.card20261008Applied !== true) {
      const card = factoryOperatorSettingsPatch();
      const keep = { mode: this.settings.mode, liveArmed: this.settings.liveArmed === true, engineActive: this.settings.engineActive !== false, systemName: this.settings.systemName, ownerId: this.settings.ownerId, resetTimestampMs: this.settings.resetTimestampMs ?? null };
      this.settings = { ...this.settings, ...card, ...keep, card20261008Applied: true };
      await this.db.saveSettings(this.settings);
      await this.db.audit('info', 'card_20261008_applied', { release: RELEASE }).catch(() => {});
    }
    if (!preserved.overwrite) {
      this.settings = preserved.settings;
      if (preserved.sealed.length) {
        await this.db.saveSettings(this.settings);
        await this.db.audit('info', 'settings_migration_flags_sealed', { release: RELEASE, sealed: preserved.sealed }).catch(() => {});
      }
    } else if (this.settings.factoryTradingProfile20261005Applied !== true) {
      const factory = factoryOperatorSettingsPatch();
      this.settings = { ...this.settings, ...factory, factoryTradingProfile20261005Applied: true, mode: this.settings.mode, liveArmed: false, engineActive: this.settings.engineActive !== false, systemName: this.settings.systemName, ownerId: this.settings.ownerId, resetTimestampMs: this.settings.resetTimestampMs ?? null };
      await this.db.saveSettings(this.settings);
      await this.db.audit('info', 'factory_trading_profile_applied', { release: RELEASE, profile: '2026-10-05-TRADING-BOX' }).catch(() => {});
    }
    if (this.settings.athenaArrowCloneApplied !== true) {
      const s = this.settings;
      this.settings = { ...s,
        athenaExclamationEnabled: s.justiceArrowEnabled === true,
        athenaExclamationAthenaX1Enabled: s.justiceArrowAthenaX1Enabled !== false,
        athenaExclamationStakeCents: s.justiceArrowStakeCents,
        athenaExclamationMinEntryCents: s.justiceArrowMinEntryCents,
        athenaExclamationMaxEntryCents: s.justiceArrowMaxEntryCents,
        athenaExclamationMinCrashCents: s.justiceArrowMinCrashCents,
        athenaExclamationMinReboundCents: s.justiceArrowMinReboundCents,
        athenaExclamationMinUpwardTicks: s.justiceArrowMinUpwardTicks,
        athenaExclamationMinProfitNetPerOriginalContractCents: s.justiceArrowMinProfitNetPerOriginalContractCents,
        athenaExclamationMultiply: s.justiceArrowMultiply,
        athenaArrowCloneApplied: true,
      };
      await this.db.saveSettings(this.settings);
      await this.db.audit('info', 'athena_arrow_clone_applied', { release: RELEASE }).catch(() => {});
    }
    if (this.settings.winningCard20261005Applied !== true) {
      const card = factoryOperatorSettingsPatch();
      const keep = { mode: this.settings.mode, liveArmed: this.settings.liveArmed === true, engineActive: this.settings.engineActive !== false, systemName: this.settings.systemName, ownerId: this.settings.ownerId, resetTimestampMs: this.settings.resetTimestampMs ?? null };
      this.settings = { ...this.settings, ...card, ...keep, winningCard20261005Applied: true };
      await this.db.saveSettings(this.settings);
      await this.db.audit('info', 'winning_card_20261005_applied', { release: RELEASE }).catch(() => {});
    }
    if (this.settings.card20261006Applied !== true) {
      const card = factoryOperatorSettingsPatch();
      const keep = { mode: this.settings.mode, liveArmed: this.settings.liveArmed === true, engineActive: this.settings.engineActive !== false, systemName: this.settings.systemName, ownerId: this.settings.ownerId, resetTimestampMs: this.settings.resetTimestampMs ?? null };
      this.settings = { ...this.settings, ...card, ...keep, card20261006Applied: true };
      await this.db.saveSettings(this.settings);
      await this.db.audit('info', 'card_20261006_applied', { release: RELEASE }).catch(() => {});
    }
    const ownerConfigurationAfter=ownerTradingConfigurationFingerprint(this.settings);
    this.settingsUpgradeEvidence={version:'R28-SETTINGS-PRESERVATION-1',
      beforeFingerprint:ownerConfigurationBefore,afterFingerprint:ownerConfigurationAfter,
      preserved:ownerConfigurationBefore===ownerConfigurationAfter,
      modeNormalizationReason:startupMode.reason||null,
      scope:'loaded_owner_trading_configuration_excludes_transient_arm_and_migration_markers'};
    // Q17-R4/R5 card-copy migrations are historical only. R15 restores the
    // existing LP-V5 route using the operator's own saved Plasma card. Keep
    // every saved value and migration flag exactly as loaded, including an
    // explicit zero rise; upgrading must never enable or reconfigure trading.
    // Owner 2026-11-07: a successful deploy of a running LIVE system must keep
    // trading. Do not require a fresh Enable Live click. The existing health-gated
    // restart path restores the arm only after credentials, reconciliation and
    // protection are up. A stopped engine, Simulation recovery, or a deployment
    // that disallows LIVE stays disarmed. liveArmed stays false until that path
    // commits, so no order is possible before the safety checks pass.
    const startupArmed=persistedArmedAtBoot;
    // Durable owner authorization is distinct from the temporary startup disarm.
    // A previous explicit Enable LIVE, or a still-persisted arm from before this
    // boot, is proof. A persisted false arm with no durable flag cannot be
    // distinguished from an intentional disarm, so it fails closed.
    const durableAuthorized=this.settings.liveOwnerAuthorized===true || startupArmed===true;
    if(durableAuthorized && this.settings.liveOwnerAuthorized!==true)this.settings.liveOwnerAuthorized=true;
    const resumeLive=this.settings.mode==='LIVE'
      && startupMode.recovered!==true
      && env.allowLiveTrading===true
      && this.settings.engineActive===true
      && durableAuthorized===true;
    this.startupLiveResumeRequested = resumeLive;
    this.settings.liveArmed = false;
    this.startupLiveDisarmNotice=this.settings.mode==='LIVE'?{
      version:resumeLive?'LIVE-STARTUP-RESUME-V1':'LIVE-STARTUP-DISARM-V2',
      atMs:Date.now(),bootId:this.runtimeBootId,
      priorPersistedArmed:startupArmed,authorizationRequired:!resumeLive,
      reason:resumeLive?'prior_authorized_live_resume_scheduled':(this.settings.mode==='LIVE'&&!durableAuthorized?'live_authorization_not_proven':'manual_live_reauthorization_required')
    }:null;
    this.recordLiveArmTransition(resumeLive?'startup_live_resume_scheduled':'startup_fail_closed',
      {mode:this.settings.mode,liveArmed:startupArmed,engineActive:this.settings.engineActive},this.settings);
    await this.db.saveSettings(this.settings);
    if(resumeLive){
      await Promise.resolve(this.db.audit?.('info','live_arm_resume_scheduled_on_restart',{
        release:RELEASE,bootId:this.runtimeBootId,
        deploymentFingerprint:BUILD_INFO.deploymentFingerprint||null,
        priorMode:this.settings.mode,priorArmed:startupArmed,
        engineActive:this.settings.engineActive===true,
        reason:'successful_deploy_keeps_running_live'
      })).catch(()=>{});
    } else if(startupArmed || this.settings.mode==='LIVE'){
      await Promise.resolve(this.db.audit?.('info','live_arm_cleared_on_restart',{
        release:RELEASE,bootId:this.runtimeBootId,
        deploymentFingerprint:BUILD_INFO.deploymentFingerprint||null,
        priorMode:this.settings.mode,priorArmed:startupArmed,
        engineActive:this.settings.engineActive===true,
        reason:'startup_fail_closed_manual_rearm_required'
      })).catch(()=>{});
      if(this.settings.mode==='LIVE')console.warn(JSON.stringify({
        event:'sag_operational_warning',code:'live_disarmed_manual_rearm_required',
        bootId:this.runtimeBootId,deploymentFingerprint:BUILD_INFO.deploymentFingerprint||null,
        priorPersistedArmed:startupArmed,liveArmed:false,mode:'LIVE'
      }));
    }
    if (startupMode.recovered) {
      await this.db.saveSettings(this.settings);
      await this.db.audit('warning', 'startup_mode_recovered_to_simulation', {
        release: RELEASE, priorMode:'LIVE', mode:'SIMULATION', reason:startupMode.reason,
        allowLiveTrading:env.allowLiveTrading, engineActive:this.settings.engineActive === true,
      }).catch(() => {});
    }
    // Migration flags may have committed additional card revisions on boot.
    // Capture the final post-migration database revision before watches run.
    if(typeof this.db.loadSettingsRevision==='function')this.settingsPersistence.lastRevision=await this.db.loadSettingsRevision();
    await this.db.saveDeploymentConfig(deploymentConfigRecord());
    const stored = await this.db.loadCredentials();
    this.credentialsRevision = Number(this.credentialsRevision || 0) + 1;
    this.credentials = stored || ((env.kalshiApiKeyId && env.kalshiPrivateKeyPem)
      ? { keyId: env.kalshiApiKeyId, privateKeyPem: env.kalshiPrivateKeyPem }
      : null);
    // The historical SIM strategy expects authenticated market-price WebSocket
    // subscriptions. These credentials are for FEED ACCESS ONLY; Q-17's hard
    // broker transport and mode fences make all account/order writes impossible.
    if(!this.credentials?.keyId || !this.credentials?.privateKeyPem)
      throw new Error('q17_market_feed_credentials_required');
    this.kalshi = new KalshiClient(this.credentials || {}, env.kalshiBaseUrl, env.kalshiFallbackBaseUrl);
    this.kalshi.setCloneIdentity(this.cloneIdentity);
    // Durable installation identity comes exclusively from this clone's
    // own database; no shared service or registry participates in startup.
    await this.db.audit('info','clone_ownership_initialized',{
      cloneTag:this.cloneIdentity.tag,deploymentBound:this.cloneIdentity.deploymentBound,
      ownership:'independent_local'
    }).catch(()=>{});
    // Each funding transfer journals against the CURRENT owner, including
    // after settings changes. Credentials and trader controls are unchanged.
    // Q-17: no funding-transfer adapter is installed.
    this.gameClock = new GameClockAuthority({
      kalshi: this.kalshi,
      audit: (event, data) => this.db.audit('info', event, data),
    });
    this.learning = new LearningEngine(this.db, this.settings.systemName);
    await this.learning.init();
    this.legacyAthena = new Athena({
      db:this.db, systemName:this.settings.systemName, sourceRelease:RELEASE,
      audit:(event,data)=>this.db.audit('info',event,data),
    });
    // R60-HF1: legacy Athena is research/read-only context. It starts neutral
    // and hydrates after the executable runtime is already alive.
    // R52: Athena-C2 is the single economic strategic entry commander. The R50 Athena
    // object remains loaded only for creation-era/legacy compatibility.
    this.athenaCommander = new AthenaCommander({
      db:this.db, systemName:this.settings.systemName, sourceRelease:RELEASE,
      getSettings:()=>this.settings, legacyAthena:this.legacyAthena,
      audit:(event,data)=>this.db.audit('info',event,data),
    });
    // AthenaCommander can rank immediately from live GREEN geometry using its
    // neutral memory. Historical economic memory is optional enrichment only.
    this.athena = this.athenaCommander;
    this.phoenixCosmo = new PhoenixCosmoEngine({ getSettings:()=>this.settings });
    this.market = new MarketHub({
      kalshi: this.kalshi,
      wsUrl: env.kalshiWsUrl,
      fallbackWsUrl: env.kalshiFallbackWsUrl,
      getCredentials: () => this.credentials,
      onStatus: (ok, ts) => {
        this.health.websocketOk = ok;
        this.health.lastWsMessageMs = ts || this.health.lastWsMessageMs;
        this.recomputeHealth();
      },
      onQuote: (q) => {
        // LP-V5: capture every observed bid transition on a *real capital*
        // parent before the optional nonpriority research sampling gate.
        // No SQL/network work is performed on the WebSocket callback.
        if(q?.ticker && this.lpV5ParentsByTicker?.has(q.ticker)){
          if(!(this.lpV5Geometry instanceof Map))this.lpV5Geometry=new Map();
          if(!(this.lpV5WakeSignals instanceof Map))this.lpV5WakeSignals=new Map();
          let advanced=false;
          for(const parent of this.lpV5ParentsByTicker.get(q.ticker)){
            if(lightningObservationStartMs(parent)===null||Number(q.quoteAtMs||q.updatedAtMs||0)<lightningObservationStartMs(parent))continue;
            const previous=this.lpV5Geometry.get(parent.id)||parent.lpObservation||null;
            const next=observePlasmaGeometry(previous,q,parent.entryPriceCents);
            if(next){
              this.lpV5Geometry.set(parent.id,next);
              if(Number(next.lastQuoteAtMs||0)>Number(previous?.lastQuoteAtMs||0)){
                const signal=lightningPlasmaScaleInDecision({starlight:parent,quote:q,
                  settings:this.settings||{},observation:next,existingPlasmaForParent:0});
                // Only a changed executable opportunity wakes SQL. Repeated
                // unchanged book chatter still advances geometry/freshness,
                // while the bounded backup scan rechecks cash and denials.
                const signature=JSON.stringify([Number(q.yesBid),Number(q.yesAsk),signal.ok,
                  Number(parent.lpContinuation?.revision||0)]);
                const previousSignal=this.lpV5WakeSignals.get(parent.id);
                this.lpV5WakeSignals.set(parent.id,signature);
                if(signal.ok&&signature!==previousSignal)advanced=true;
              }
            }
          }
          if(advanced)this.queueLightningScaleInWake({ticker:q.ticker,quoteDriven:true});
        }
        // R17 exact quote notification is critical for rebound/upward-tick
        // continuity. It performs NO SQL or network I/O on this callback.
        // The old research debounce below returned early before calling R17,
        // silently deleting fast rising ticks and losing LIVE/SIM parity.
        this.r17?.onQuote(q);
        // A genuine new quote at the same price is still a Phoenix confirmation.
        // Observe the canonical price receipt before the generic research debounce.
        this.observePhoenixReferenceQuote(q);
        // Unchanged chatter on a non-protected ticker does no work for 2s.
        // A price move, an open position, or a watch always runs the full path.
        if(q?.ticker){
          const watch=this.market?.protectionPriority;
          const hot=watch?.open?.has(q.ticker)===true;
          if(!hot){
            if(!(this.quoteWorkStamp instanceof Map))this.quoteWorkStamp=new Map();
            const stamp=this.quoteWorkStamp.get(q.ticker);
            const bid=Number(q.yesBid)||0, ask=Number(q.yesAsk)||0, nowQ=Date.now();
            // Unchanged research does no work at all. A real move is seen
            // within 1s. This is the 40k/min entry-check loop from the ledger.
            if(stamp && stamp.bid===bid && stamp.ask===ask)return;
            if(stamp && nowQ-stamp.atMs<1_000)return;
            this.quoteWorkStamp.set(q.ticker,{bid,ask,atMs:nowQ});
            if(this.quoteWorkStamp.size>1500){const first=this.quoteWorkStamp.keys().next().value;this.quoteWorkStamp.delete(first);}
          }
        }
        try { this.atomicThunderBolt?.observeCounterfactual?.(q,Date.now()); } catch {}
        this.queueQuoteProtection(q?.ticker);
        // R17 was already notified above the optional research debounce.
        this.queueGoldenEyeEvaluation(q?.ticker);
        // SE2-R6: this is an independent post-stop-loss watcher, not a
        // subscriber to CI1 crash-learning admissibility. CI1 may be absent,
        // stale, or resetting while Starlight still must observe the quote.
        if(q?.ticker)this.enqueueStarlightRecoveryQuote(q);
        // R59/CI1-F1: update causal crash state before the quote is allowed to
        // wake Atomic Thunder/A8. R58 queued Athena first and only then updated
        // CI1, which let a fresh market quote race a stale crash-state snapshot.
        if (q?.ticker && this.learning) {
          try {
            const observedAtMs=Math.min(Date.now(),Math.max(1,Number(q?.quoteAtMs||q?.updatedAtMs||Date.now())));
            const result=this.learning.observeCrashQuote(q,this.settings,observedAtMs);
            const state = result?.state;
            if (result?.transition !== 'STALE_OBSERVATION') {
              if (state?.phase === 'CRASHING' || state?.phase === 'REBOUND_CONFIRMED') this.crashPriorityTickers.add(q.ticker);
              else if (state?.phase === 'NORMAL' || state?.phase === 'FINAL') this.crashPriorityTickers.delete(q.ticker);
              this.observeCrystalWallQuote(q,state);
              this.observeJusticeArrowQuote(q,state);
              this.observeCi1WallCloneQuotes(q,state);
            }
          } catch(e) {
            void this.db.audit('error','crash_intelligence_quote',{ticker:q.ticker,message:String(e?.message||e)}).catch(()=>{});
          }
        }
        // R63 Gemini / Another Dimension observes the already-cached quote/book state.
        // This call performs no SQL/network I/O on the quote hot path; only a
        // qualified open/close transition is coalesced onto its bounded worker.
        try { this.observeAnotherDimensionQuote(q); } catch(error) {
          void this.db.audit('error','another_dimension_quote_observer',{ticker:q?.ticker||null,message:String(error?.message||error)}).catch(()=>{});
        }
        this.queueAthenaOpportunityEvaluation(q?.ticker);
        if(q?.ticker)this.queueLightningPlasmaWatch(q.ticker);
        // A fresh quote must wake an unresolved GH loss without waiting for a
        // five-second observer. Never touch PostgreSQL in the WS callback.

        if(q?.ticker&&this.sagittariusArrowPriorityTickers.has(q.ticker))
          this.queueSagittariusArrowWake({ticker:q.ticker,quoteDriven:true});

        if(q?.ticker&&this.scarletNeedleCapitalPriorityTickers.has(q.ticker))
          this.queueScarletNeedleCapitalWake({ticker:q.ticker,quoteDriven:true});

        if(q?.ticker&&this.pegasusRyuSeiKenCapitalPriorityTickers.has(q.ticker))
          this.queuePegasusRyuSeiKenCapitalWake({ticker:q.ticker,quoteDriven:true});
        if(q?.ticker&&this.greatHornPriorityTickers.has(q.ticker))
          this.queueGreatHornWake({ticker:q.ticker,quoteDriven:true});
        if(q?.ticker&&this.crystalWallRecoveryPriorityTickers.has(q.ticker))
          this.queueCrystalWallWake({ticker:q.ticker,quoteDriven:true});
      },
      onPrivate: () => this.queueReconcile(),
    });
    // R60 removes FSI1 from the live process. Its historical module/schema stay
    // readable for audits, but quote-rate observation/persistence was redundant
    // with visible Cosmos shadow trades and was the largest reconstructable
    // memory/DB pressure source in R59.
    this.feederSignalIntel = null;
    this.atomicThunderBolt = new AtomicThunderBoltEngine({
      db:this.db, market:this.market, getSettings:()=>this.settings,
      systemName:this.settings.systemName, sourceRelease:RELEASE,
      audit:(event,data)=>this.db.audit('info',event,data),
      onOpportunityCompleted:(episode)=>this.athenaCommander?.learnEpisode?.(episode),
      onCandidateStage:(event)=>this.recordEntryCandidateStage(event),
    });
    // Counterfactual restart hydration is research-only. The authoritative
    // COSMO_GREEN detector is live immediately and does not wait for history.
    this.profitGuard = new ProfitGuard({
      db: this.db,
      kalshi: this.kalshi,
      market: this.market,
      learning: this.learning,
      athena: this.legacyAthena,
      getSettings: () => this.settings,
      onOpportunityCompleted: (episode) => this.athenaCommander?.learnEpisode?.(episode),
      onPositionClosed: (entry) => {
        // R17: no legacy chain may mint a NEW capital child. The original
        // ProfitGuard still reconciles/closes and protects funded legacy
        // positions; their historical P&L and receipts are never erased.
        if(entry?.conceptName==='Sagittarius Arrow Recovery' && !isShadowSaintEntry(entry)
          &&entry.parentEntryId){
          void this.db.shadowStore?.settleFromLinkedArrow?.(entry.parentEntryId,entry);
        }
        if(isAthenaCapitalNetLossCandidate(entry)){
          void this.r17?.armAthena(entry.id).catch(error=>{void this.db.audit('error','r45_athena_capital_recovery_arm_failed',{parentId:entry.id,reason:String(error?.message||error)}).catch(()=>{});});
        }else if(R17_GOLDEN_CAPITAL_CONCEPTS.includes(entry?.conceptName)&&entry.conceptName!=='R17:Pisces'
          &&entry.status==='closed'&&Number(entry.remainingCount)===0&&Number(entry.pnlCents)<0){
          void this.r17?.armCapitalLoss(entry).catch(error=>{
            void this.db.audit('error','r17_capital_recovery_arm_failed',{
              parentId:entry.id,reason:String(error?.message||error)}).catch(()=>{});
          });
        }

      },
    });
    this.goldenEye = new GoldenEye({
      db:this.db, market:this.market, getSettings:()=>this.settings,
      audit:(event,data)=>this.db.audit('info',event,data),
    });
    await this.goldenEye.init();
    await this.rehydrateIndependentRecovery().catch(()=>{});
    await this.rehydrateStarlightRecovery().catch(async(error)=>{
      this.starlightRecoveryBootPending=true;
      this.starlightRecoveryStats.lastRehydrateError=String(error?.message||error);
      try{await this.db.audit('error','starlight_rehydrate_retry_required',{message:String(error?.message||error)});}catch{}
      return 0;
    });
    this.strategy = new StrategyEngine({
      db: this.db,
      kalshi: this.kalshi,
      market: this.market,
      learning: this.learning,
      getCurrentCrashWatch: (concept,id,episode)=>this.currentCrashWatch(concept,id,episode),getCurrentStarlightWatch:(id)=>this.starlightRecoveryWatches?.get(String(id))||null,registerObservationWatch:(concept,watch)=>this.registerObservationWatch(concept,watch),
      athena: this.legacyAthena,
      getSettings: () => this.settings,
      getExecutionRevision:()=>this.runtimeSettingsSafetyRevision||0,
      getLiveReady: (capitalConcept=null) => capitalConcept==='Athena Exclamation'?this.isGoldSaintLiveReady():(capitalConcept==='Lightning Plasma'||capitalConcept==='Sagittarius Arrow Recovery')?this.isLiveReadyForQ17Recovery():this.isLiveReady(),
      refreshGameClock: (q, options) => this.refreshGameClockForQuote(q, options),
      athenaCapitalClockPreflight: q => this.r17?.regularClockPreflight(q,'ATHENA'),
      athenaCapitalClockDecision: q => this.r17?.regularClockDecision(q,'ATHENA'),
      onHunterOpened: (entry) => {
        // R33: use only durable open/exit-pending positions or a broker-proven
        // partial fill. Ambiguous unfilled entry_pending attempts cannot create
        // a funded-protection pin. No new broker dispatch authority is granted.
        this.registerFundedEntryProtection(entry);
      },
      onFeederOpened: (entry) => {
        if(!inCosmoBook(entry,this.settings))return;
        this.invalidateStateSnapshot();
        if(entry?.ticker)this.feederPriorityTickers.add(entry.ticker);
        if(entry?.ticker&&ACTIVE_FEEDER_CONCEPTS.has(String(entry.conceptName||''))){
          const ticker=String(entry.ticker),rows=this.activeCosmosByTicker.get(ticker)||[];
          if(!rows.some((x)=>String(x.id)===String(entry.id)))this.activeCosmosByTicker.set(ticker,[...rows,entry]);
          this.anotherDimensionSourcePeaks.set(String(entry.id),Math.max(Number(entry.entryPriceCents||0),Number(entry.peakPriceCents||0)));
        }
        this.queueAthenaOpportunityEvaluation(entry?.ticker);
      },
      onShadowAttackOpened: (entry) => {
        // A shadow Starlight has no authority to open a capital Arrow clone.
        this.rememberAnotherDimension(entry);
        this.invalidateStateSnapshot();
        if(entry?.ticker){const wanted=new Set(this.market?.wanted||[]);wanted.add(entry.ticker);this.market?.setWanted?.([...wanted]);}
      },
      onShadowAttackClosed: (entry) => {
        this.rememberAnotherDimension(entry);
        this.anotherDimensionRuntime.delete(String(entry?.id||''));
        if(Number(entry?.pnlCents||0)>0&&String(entry?.closeReason||'')===ANOTHER_DIMENSION.profitableCloseReason){this.anotherDimensionStats.profitClosed+=1;}
        else if(entry?.status==='closed'){
          this.anotherDimensionStats.lossClosed+=1;
          // AU1: Lightning Plasma follows profitable real Attacks, not Gemini shadow losses.
        }
        if(entry?.status==='closed')this.anotherDimensionStats.realizedPnlCents=Number(this.anotherDimensionStats.realizedPnlCents||0)+Number(entry?.pnlCents||0);
        this.anotherDimensionStats.lastEvent={status:'CLOSED',atMs:Date.now(),entryId:entry?.id||null,ticker:entry?.ticker||null,closeReason:entry?.closeReason||null,pnlCents:Number(entry?.pnlCents||0)};
        this.invalidateStateSnapshot();
      },
      onEntryPipeline: (row) => this.recordEntryPipelineCandidateStage(row),
      captureSimulationMutationToken: () => this.simulationMutationGate.capture(),
      enterSimulationMutation: (token) => this.simulationMutationGate.enter(token),
    });
    await this.strategy.init({backgroundResearch:true});
    this.r17=new GoldenSaintRuntime(this);
    await this.hydrateAnotherDimension();
    await this.hydrateCrystalWallV3();
    await this.hydrateJusticeArrowV2();
    await this.hydrateCi1ConsumedEpisodes();
    await this.refreshFeederPriorityTickers();
    await this.refreshSagittariusArrowPriorityTickers();
    await this.refreshScarletNeedleCapitalPriorityTickers();
    await this.refreshPegasusRyuSeiKenCapitalPriorityTickers();
    await this.refreshGreatHornPriorityTickers();
    await this.refreshCrystalWallPriorityTickers();
    const trackers = typeof this.db?.trackerHistoryRows==='function'
      ? await this.db.trackerHistoryRows(this.settings.systemName,100)
      : await this.db.trackers(this.settings.systemName,100);
    this.market.hydrateHistories(trackers);
    if(this.shuttingDown)throw new Error('engine_boot_canceled');
    await this.db.initOperationalSchema();
    if(this.shuttingDown)throw new Error('engine_boot_canceled');
    this.running = true;
    this.installOperationalMonitoring();
    // R54/RGM3 starts only after all trading authorities are hydrated. The
    // first pass immediately compacts non-authoritative startup residue; a
    // detached unref'ed interval keeps pressure governance independent from
    // protection and scanner cadence.
    this.applyResourceGovernance({force:true});
    this.resourceGovernorTimer=setInterval(()=>{try{this.applyResourceGovernance();}catch{}},RUNTIME_RESOURCE_GOVERNOR.sampleIntervalMs);
    this.resourceGovernorTimer.unref?.();
    // R61 Scarlet Needle has no delayed/restart arm state. Crystal-Wall-win continuation
    // is authorized only by a newly persisted profitable close event.
    this.market.start();
    // SIM retains the exact public-market startup path. An already-selected
    // LIVE installation must restore authenticated broker truth BEFORE any
    // health-gated automatic rearm can run; never invent reconciliation green.
    await this.testConnection().catch((e) => { this.recordError('startup_market_or_broker_connection',e); });
    if(this.settings.mode==='LIVE'){
      this.health.reconciliationOk=false;
      await this.reconcileBroker().catch((e)=>this.recordError('startup_live_reconciliation',e));
    }else this.health.reconciliationOk=true;
    // R17 retires the Starlight/GH/CW/Arrow/SN/PR new-entry workers; LIVE
    // protection and reconciliation loops remain running below.
    // R33: complete a startup read of authoritative owned exposure before the
    // market scanner can begin admitting entries. A failed sweep remains a
    // protection-health failure and cannot silently make LIVE entries ready.
    await this.runProtectionSweep('startup_verified_open').catch(error=>this.recordError('startup_protection_index',error));
    this.r17.start();
    this.protectionLoopPromise = this.protectionLoop();
    this.cyclePromise = this.cycleLoop();
    this.startBackgroundIntelligenceHydration();
    if (this.startupLiveResumeRequested) this.scheduleLiveAutoRearm(0);
    return this;
  }

  operationalQueues(){
    return Object.values(this).filter(value=>value instanceof BoundedCoalescingQueue);
  }

  queueRuntimeDiagnostic(task){
    this.runtimeDiagnosticReporter ||= new BoundedDiagnosticReporter();
    return this.runtimeDiagnosticReporter.submit(task);
  }

  queueQuoteProtectionResearch(ticker){
    if(this.resourceResearchDeferred===true||this.shuttingDown===true)return false;
    const settings={...this.settings},identity=scopeKey(settings);
    this.quoteProtectionResearchReporter ||= new BoundedDiagnosticReporter();
    return this.quoteProtectionResearchReporter.submit(async()=>{
      if(this.running!==true||this.shuttingDown===true||this.resourceResearchDeferred===true||scopeKey(this.settings)!==identity)return;
      try{await this.learning?.trackStopGuardRecovery?.(this.market?.quotes,settings,this.market,{ticker});}
      catch(error){this.queueRuntimeDiagnostic(()=>this.db.audit('warning','stop_guard_recovery_tracking',{ticker,message:String(error?.message||error)}));}
    });
  }

  tradingLivenessRecorder(){
    this.tradingLiveness ||= new TradingLiveness();
    return this.tradingLiveness;
  }

  installOperationalMonitoring(){
    if(this.operationalInstalled)return;
    this.operationalInstalled=true;
    this.operational ||= new OperationalMonitor();
    const monitored={runProtectionSweep:'protection',fullScan:'scanner',reconcileBroker:'reconciliation',
      sweepShadowSaints:'shadow'};
    for(const [method,name] of Object.entries(monitored)){
      if(typeof this[method]!=='function')continue;
      if(name!=='reconciliation')this.operational.requireWorker(name);
      const original=this[method].bind(this);
      this[method]=(...args)=>this.operational.run(name,()=>original(...args));
    }
    this.kalshi.onAccountMutation=(mutation={})=>{
      const id=String(mutation?.clientOrderId||'');
      const localTag=this.cloneIdentity?.tag;
      const ownBuy=mutation?.method==='POST'&&mutation?.apiPath==='/portfolio/events/orders'
        &&mutation?.side==='bid'&&typeof localTag==='string'
        &&id.startsWith(`sagc-${localTag}-`);
      if(ownBuy&&mutation?.phase==='before_send')try{this.tradingLivenessRecorder().brokerDispatch(mutation,this.settings);}catch{}
      this.operational.invalidateAccount(ownBuy?'q17_owned_buy_in_flight':'broker_account_mutation');
      // Re-establish the fresh account proof promptly instead of leaving a
      // committed own BUY as a long-lived GLOBAL entry choke.
      if(mutation?.phase==='finished')this.queueReconcile?.();
    };
    this.operational.requireWorker('persistence');
    this.operational.budget=this.workBudget;
    this.operational.initialized=true;
    this.operationalTimer=setInterval(()=>this.operationalTick(),2000);
    this.operationalTimer.unref?.();
    this.operationalTick();
  }

  /** Persist bounded, structured, per-parent GH decisions. Financial truth and
   * repeatable queries live in sag_entries / watches / seats, not this cache. */
  async recordGreatHornDecision(event,data={},throttleMs=0){
    const now=Date.now();
    if(throttleMs>0){
      const key=[event,data.parentId||data.watchId||'',data.reason||''].join('|');
      if(now-(this.greatHornDiagnosticThrottle.get(key)||0)<throttleMs)return;
      this.greatHornDiagnosticThrottle.set(key,now);
      while(this.greatHornDiagnosticThrottle.size>256)
        this.greatHornDiagnosticThrottle.delete(this.greatHornDiagnosticThrottle.keys().next().value);
    }
    const context={version:'GH1-ROOT1',systemName:this.settings?.systemName||null,
        ownerId:this.settings?.ownerId||null,mode:this.settings?.mode||null,
        resetEpoch:Number(this.settings?.resetTimestampMs||0),...data,atMs:now};
    return this.queueRuntimeDiagnostic(()=>this.db.audit(event.includes('denied')||event.includes('failed')||event.includes('blocked')?'warning':'info',event,context));
  }
  /** Event-driven, bounded, coalesced wake. Durable parent-watch rows ensure
   * that a crash at any instruction boundary is repaired by restart replay.
   * Never submit an order from the callback or quote hot path. */
  queueGreatHornWake({watchId=null,ticker=null,quoteDriven=false}={}){
    if(this.shuttingDown||!this.running||this.settings?.engineActive!==true||this.settings?.greatHornEnabled!==true)return;
    if(quoteDriven){
      const now=Date.now(),last=this.greatHornLastQuoteWakeMs.get(String(ticker))||0;
      if(now-last<250)return;
      this.greatHornLastQuoteWakeMs.set(String(ticker),now);
      while(this.greatHornLastQuoteWakeMs.size>256)
        this.greatHornLastQuoteWakeMs.delete(this.greatHornLastQuoteWakeMs.keys().next().value);
    }
    if(watchId && this.greatHornWakeIds.size<256)this.greatHornWakeIds.add(String(watchId));
    if(ticker && this.greatHornWakeTickers.size<128)this.greatHornWakeTickers.add(String(ticker));
    // Always retain the five-second durable sweep as an overload fallback.
    if(this.greatHornWakeIds.size||this.greatHornWakeTickers.size)
      queueMicrotask(()=>{void this.runGreatHornObserver({immediate:true});});
  }
  async runGreatHornObserver({immediate=false}={}){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }

  /** Restart recovery for a Lightning close that committed before its GH callback.
   * Best-effort bounded sweeps never participate in financial exit authority.
   * Restarting the process merely starts the idempotent scan again.
   */
  async replayGreatHornMissedParents(){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }

  /** GH1 SIM-owned fill or LIVE durable pending intent per independently
   * validated executable quote. Native release gate additionally controls LIVE.
   * Financial exits and broker reconciliation never depend on that entry gate.
   */
  async executeGreatHornCapitalSeat(watch,priorQuote){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }

  /** GH1-SIM3: each eligible recovery group can consume all remaining
   * Multiply seats during ONE qualified observation. Each seat independently
   * refreshes the REST book and independently passes the atomic DB admission.
   * On any denied/uncertain seat, stop immediately: never force the remaining
   * seats and never count a failed/unknown broker outcome as a fill.
   */
  async observeGreatHornWatches({priorityWatchIds=[],priorityTickers=[]}={}){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }


  // MEGAWAVE SA1: isolated recovery observer and protected transaction.
  async recordSagittariusArrowDecision(event,data={},throttleMs=0){
    const now=Date.now();
    if(throttleMs>0){
      const key=[event,data.parentId||data.watchId||'',data.reason||''].join('|');
      if(now-(this.sagittariusArrowDiagnosticThrottle.get(key)||0)<throttleMs)return;
      this.sagittariusArrowDiagnosticThrottle.set(key,now);
      while(this.sagittariusArrowDiagnosticThrottle.size>256)
        this.sagittariusArrowDiagnosticThrottle.delete(this.sagittariusArrowDiagnosticThrottle.keys().next().value);
    }
    const context={version:'SA1-ROOT1',systemName:this.settings?.systemName||null,
        ownerId:this.settings?.ownerId||null,mode:this.settings?.mode||null,
        resetEpoch:Number(this.settings?.resetTimestampMs||0),...data,atMs:now};
    return this.queueRuntimeDiagnostic(()=>this.db.audit(event.includes('denied')||event.includes('failed')||event.includes('blocked')?'warning':'info',event,context));
  }
  /** Event-driven, bounded, coalesced wake. Durable parent-watch rows ensure
   * that a crash at any instruction boundary is repaired by restart replay.
   * Never submit an order from the callback or quote hot path. */
  queueSagittariusArrowWake({watchId=null,ticker=null,quoteDriven=false}={}){
    if(this.shuttingDown||!this.running||this.settings?.engineActive!==true||this.settings?.sagittariusArrowEnabled!==true)return;
    if(quoteDriven){
      const now=Date.now(),last=this.sagittariusArrowLastQuoteWakeMs.get(String(ticker))||0;
      if(now-last<250)return;
      this.sagittariusArrowLastQuoteWakeMs.set(String(ticker),now);
      while(this.sagittariusArrowLastQuoteWakeMs.size>256)
        this.sagittariusArrowLastQuoteWakeMs.delete(this.sagittariusArrowLastQuoteWakeMs.keys().next().value);
    }
    if(watchId && this.sagittariusArrowWakeIds.size<256)this.sagittariusArrowWakeIds.add(String(watchId));
    if(ticker && this.sagittariusArrowWakeTickers.size<128)this.sagittariusArrowWakeTickers.add(String(ticker));
    // Always retain the five-second durable sweep as an overload fallback.
    if(this.sagittariusArrowWakeIds.size||this.sagittariusArrowWakeTickers.size)
      queueMicrotask(()=>{void this.runSagittariusArrowObserver({immediate:true});});
  }
  async runSagittariusArrowObserver({immediate=false}={}){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }

  /** Restart recovery for a Lightning close that committed before its GH callback.
   * Best-effort bounded sweeps never participate in financial exit authority.
   * Restarting the process merely starts the idempotent scan again.
   */

  armSagittariusArrowFromStarlightOpen(entry){
    const id=String(entry?.id||'');
    if(!id||this.settings?.sagittariusArrowEnabled!==true)return;
    void this.db.armSagittariusArrowWatchFromOpenStarlight(id).then(armed=>{
      if(armed?.ok){
        this.sagittariusArrowPriorityTickers.add(String(entry.ticker||''));
        this.queueSagittariusArrowWake({watchId:armed.watchId,ticker:entry.ticker});
      }else{
        this.sagittariusArrowLastDenial={atMs:Date.now(),parentId:id,ticker:entry?.ticker,reason:armed?.reason||'unknown'};
        void this.recordSagittariusArrowDecision('sa1_open_parent_denied',
        {parentId:id,ticker:entry?.ticker,reason:armed?.reason||'unknown'});
      }
    }).catch(error=>void this.recordSagittariusArrowDecision('sa1_open_parent_arm_failed',
      {parentId:id,reason:String(error?.message||error)}));
  }

  async replaySagittariusArrowMissedParents(){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }

  /** SA1 SIM-owned fill or LIVE durable pending intent per independently
   * validated executable quote. Native release gate additionally controls LIVE.
   * Financial exits and broker reconciliation never depend on that entry gate.
   */
  async executeSagittariusArrowCapitalSeat(watch,priorQuote){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }

  /** SA1-SIM3: each eligible recovery group can consume all remaining
   * Multiply seats during ONE qualified observation. Each seat independently
   * refreshes the REST book and independently passes the atomic DB admission.
   * On any denied/uncertain seat, stop immediately: never force the remaining
   * seats and never count a failed/unknown broker outcome as a fill.
   */
  async observeSagittariusArrowWatches({priorityWatchIds=[],priorityTickers=[]}={}){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }


  // MEGAWAVE SN2: isolated recovery observer and protected transaction.
  async recordScarletNeedleCapitalDecision(event,data={},throttleMs=0){
    const now=Date.now();
    if(throttleMs>0){
      const key=[event,data.parentId||data.watchId||'',data.reason||''].join('|');
      if(now-(this.scarletNeedleCapitalDiagnosticThrottle.get(key)||0)<throttleMs)return;
      this.scarletNeedleCapitalDiagnosticThrottle.set(key,now);
      while(this.scarletNeedleCapitalDiagnosticThrottle.size>256)
        this.scarletNeedleCapitalDiagnosticThrottle.delete(this.scarletNeedleCapitalDiagnosticThrottle.keys().next().value);
    }
    const context={version:'SN2-ROOT1',systemName:this.settings?.systemName||null,
        ownerId:this.settings?.ownerId||null,mode:this.settings?.mode||null,
        resetEpoch:Number(this.settings?.resetTimestampMs||0),...data,atMs:now};
    return this.queueRuntimeDiagnostic(()=>this.db.audit(event.includes('denied')||event.includes('failed')||event.includes('blocked')?'warning':'info',event,context));
  }
  /** Event-driven, bounded, coalesced wake. Durable parent-watch rows ensure
   * that a crash at any instruction boundary is repaired by restart replay.
   * Never submit an order from the callback or quote hot path. */
  queueScarletNeedleCapitalWake({watchId=null,ticker=null,quoteDriven=false}={}){
    if(this.shuttingDown||!this.running||this.settings?.engineActive!==true||this.settings?.scarletNeedleCapitalEnabled!==true)return;
    if(quoteDriven){
      const now=Date.now(),last=this.scarletNeedleCapitalLastQuoteWakeMs.get(String(ticker))||0;
      if(now-last<250)return;
      this.scarletNeedleCapitalLastQuoteWakeMs.set(String(ticker),now);
      while(this.scarletNeedleCapitalLastQuoteWakeMs.size>256)
        this.scarletNeedleCapitalLastQuoteWakeMs.delete(this.scarletNeedleCapitalLastQuoteWakeMs.keys().next().value);
    }
    if(watchId && this.scarletNeedleCapitalWakeIds.size<256)this.scarletNeedleCapitalWakeIds.add(String(watchId));
    if(ticker && this.scarletNeedleCapitalWakeTickers.size<128)this.scarletNeedleCapitalWakeTickers.add(String(ticker));
    // Always retain the five-second durable sweep as an overload fallback.
    if(this.scarletNeedleCapitalWakeIds.size||this.scarletNeedleCapitalWakeTickers.size)
      queueMicrotask(()=>{void this.runScarletNeedleCapitalObserver({immediate:true});});
  }
  async runScarletNeedleCapitalObserver({immediate=false}={}){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }

  /** Restart recovery for a Lightning close that committed before its GH callback.
   * Best-effort bounded sweeps never participate in financial exit authority.
   * Restarting the process merely starts the idempotent scan again.
   */
  async replayScarletNeedleCapitalMissedParents(){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }

  /** SN2 SIM-owned fill or LIVE durable pending intent per independently
   * validated executable quote. Native release gate additionally controls LIVE.
   * Financial exits and broker reconciliation never depend on that entry gate.
   */
  async executeScarletNeedleCapitalCapitalSeat(watch,priorQuote){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }

  /** SN2-SIM3: each eligible recovery group can consume all remaining
   * Multiply seats during ONE qualified observation. Each seat independently
   * refreshes the REST book and independently passes the atomic DB admission.
   * On any denied/uncertain seat, stop immediately: never force the remaining
   * seats and never count a failed/unknown broker outcome as a fill.
   */
  async observeScarletNeedleCapitalWatches({priorityWatchIds=[],priorityTickers=[]}={}){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }


  // MEGAWAVE PR3: isolated recovery observer and protected transaction.
  async recordPegasusRyuSeiKenCapitalDecision(event,data={},throttleMs=0){
    const now=Date.now();
    if(throttleMs>0){
      const key=[event,data.parentId||data.watchId||'',data.reason||''].join('|');
      if(now-(this.pegasusRyuSeiKenCapitalDiagnosticThrottle.get(key)||0)<throttleMs)return;
      this.pegasusRyuSeiKenCapitalDiagnosticThrottle.set(key,now);
      while(this.pegasusRyuSeiKenCapitalDiagnosticThrottle.size>256)
        this.pegasusRyuSeiKenCapitalDiagnosticThrottle.delete(this.pegasusRyuSeiKenCapitalDiagnosticThrottle.keys().next().value);
    }
    const context={version:'PR3-ROOT1',systemName:this.settings?.systemName||null,
        ownerId:this.settings?.ownerId||null,mode:this.settings?.mode||null,
        resetEpoch:Number(this.settings?.resetTimestampMs||0),...data,atMs:now};
    return this.queueRuntimeDiagnostic(()=>this.db.audit(event.includes('denied')||event.includes('failed')||event.includes('blocked')?'warning':'info',event,context));
  }
  /** Event-driven, bounded, coalesced wake. Durable parent-watch rows ensure
   * that a crash at any instruction boundary is repaired by restart replay.
   * Never submit an order from the callback or quote hot path. */
  queuePegasusRyuSeiKenCapitalWake({watchId=null,ticker=null,quoteDriven=false}={}){
    if(this.shuttingDown||!this.running||this.settings?.engineActive!==true||this.settings?.pegasusRyuSeiKenCapitalEnabled!==true)return;
    if(quoteDriven){
      const now=Date.now(),last=this.pegasusRyuSeiKenCapitalLastQuoteWakeMs.get(String(ticker))||0;
      if(now-last<250)return;
      this.pegasusRyuSeiKenCapitalLastQuoteWakeMs.set(String(ticker),now);
      while(this.pegasusRyuSeiKenCapitalLastQuoteWakeMs.size>256)
        this.pegasusRyuSeiKenCapitalLastQuoteWakeMs.delete(this.pegasusRyuSeiKenCapitalLastQuoteWakeMs.keys().next().value);
    }
    if(watchId && this.pegasusRyuSeiKenCapitalWakeIds.size<256)this.pegasusRyuSeiKenCapitalWakeIds.add(String(watchId));
    if(ticker && this.pegasusRyuSeiKenCapitalWakeTickers.size<128)this.pegasusRyuSeiKenCapitalWakeTickers.add(String(ticker));
    // Always retain the five-second durable sweep as an overload fallback.
    if(this.pegasusRyuSeiKenCapitalWakeIds.size||this.pegasusRyuSeiKenCapitalWakeTickers.size)
      queueMicrotask(()=>{void this.runPegasusRyuSeiKenCapitalObserver({immediate:true});});
  }
  async runPegasusRyuSeiKenCapitalObserver({immediate=false}={}){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }

  /** Restart recovery for a Lightning close that committed before its GH callback.
   * Best-effort bounded sweeps never participate in financial exit authority.
   * Restarting the process merely starts the idempotent scan again.
   */
  async replayPegasusRyuSeiKenCapitalMissedParents(){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }

  /** PR3 SIM-owned fill or LIVE durable pending intent per independently
   * validated executable quote. Native release gate additionally controls LIVE.
   * Financial exits and broker reconciliation never depend on that entry gate.
   */
  async executePegasusRyuSeiKenCapitalCapitalSeat(watch,priorQuote){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }

  /** PR3-SIM3: each eligible recovery group can consume all remaining
   * Multiply seats during ONE qualified observation. Each seat independently
   * refreshes the REST book and independently passes the atomic DB admission.
   * On any denied/uncertain seat, stop immediately: never force the remaining
   * seats and never count a failed/unknown broker outcome as a fill.
   */
  async observePegasusRyuSeiKenCapitalWatches({priorityWatchIds=[],priorityTickers=[]}={}){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }


  // CW1: isolated second-recovery observer and capital admission; GH methods above remain unchanged.
  /** Persist bounded, structured, per-parent GH decisions. Financial truth and
   * repeatable queries live in sag_entries / watches / seats, not this cache. */
  async recordCrystalWallDecision(event,data={},throttleMs=0){
    const now=Date.now();
    if(throttleMs>0){
      const key=[event,data.parentId||data.watchId||'',data.reason||''].join('|');
      if(now-(this.crystalWallRecoveryDiagnosticThrottle.get(key)||0)<throttleMs)return;
      this.crystalWallRecoveryDiagnosticThrottle.set(key,now);
      while(this.crystalWallRecoveryDiagnosticThrottle.size>256)
        this.crystalWallRecoveryDiagnosticThrottle.delete(this.crystalWallRecoveryDiagnosticThrottle.keys().next().value);
    }
    const context={version:'CW1-ROOT1',systemName:this.settings?.systemName||null,
        ownerId:this.settings?.ownerId||null,mode:this.settings?.mode||null,
        resetEpoch:Number(this.settings?.resetTimestampMs||0),...data,atMs:now};
    return this.queueRuntimeDiagnostic(()=>this.db.audit(event.includes('denied')||event.includes('failed')||event.includes('blocked')?'warning':'info',event,context));
  }
  /** Event-driven, bounded, coalesced wake. Durable parent-watch rows ensure
   * that a crash at any instruction boundary is repaired by restart replay.
   * Never submit an order from the callback or quote hot path. */
  queueCrystalWallWake({watchId=null,ticker=null,quoteDriven=false}={}){
    if(this.shuttingDown||!this.running||this.settings?.engineActive!==true||this.settings?.crystalWallRecoveryEnabled!==true)return;
    if(quoteDriven){
      const now=Date.now(),last=this.crystalWallRecoveryLastQuoteWakeMs.get(String(ticker))||0;
      if(now-last<250)return;
      this.crystalWallRecoveryLastQuoteWakeMs.set(String(ticker),now);
      while(this.crystalWallRecoveryLastQuoteWakeMs.size>256)
        this.crystalWallRecoveryLastQuoteWakeMs.delete(this.crystalWallRecoveryLastQuoteWakeMs.keys().next().value);
    }
    if(watchId && this.crystalWallRecoveryWakeIds.size<256)this.crystalWallRecoveryWakeIds.add(String(watchId));
    if(ticker && this.crystalWallRecoveryWakeTickers.size<128)this.crystalWallRecoveryWakeTickers.add(String(ticker));
    // Always retain the five-second durable sweep as an overload fallback.
    if(this.crystalWallRecoveryWakeIds.size||this.crystalWallRecoveryWakeTickers.size)
      queueMicrotask(()=>{void this.runCrystalWallObserver({immediate:true});});
  }
  async runCrystalWallObserver({immediate=false}={}){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }

  /** Restart recovery for a GreatHorn close that committed before its GH callback.
   * Best-effort bounded sweeps never participate in financial exit authority.
   * Restarting the process merely starts the idempotent scan again.
   */
  async replayCrystalWallMissedParents(){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }

  /** CW1 SIM-owned fill or LIVE durable pending intent per independently
   * validated executable quote. Native release gate additionally controls LIVE.
   * Financial exits and broker reconciliation never depend on that entry gate.
   */
  async executeCrystalWallCapitalSeat(watch,priorQuote){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }

  /** CW1-SIM3: each eligible recovery group can consume all remaining
   * Multiply seats during ONE qualified observation. Each seat independently
   * refreshes the REST book and independently passes the atomic DB admission.
   * On any denied/uncertain seat, stop immediately: never force the remaining
   * seats and never count a failed/unknown broker outcome as a fill.
   */
  async observeCrystalWallWatches({priorityWatchIds=[],priorityTickers=[]}={}){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }

  operationalTick(){
    if(!this.running||this.shuttingDown)return;
    try{
      this.scheduleDatabaseAvailabilityRecovery();
      this.operational.requireWorker('reconciliation',this.settings?.mode==='LIVE' && env.allowLiveTrading===true);
      // Account evidence must not depend on a five-minute discovery scan.
      const pacing=this.kalshi?.localBalancePacingSnapshot?.()||{};
      const lastFail=this.kalshi?.lastRequestFailure||null;
      // A later market-data failure must not hide a recent BALANCE 429.
      // The broker client keeps the balance-specific timestamp independently.
      const balance429AtMs=Number(pacing.last429AtMs||0);
      const deferAccount=liveResumeShouldDeferBrokerRead({
        fleetSafeActive:pacing.fleetSafeActive===true,
        lastFailureStatus:balance429AtMs>0?429:lastFail?.status,
        lastFailureEndpoint:balance429AtMs>0?'balance':lastFail?.endpoint,
        lastFailureAtMs:balance429AtMs>0?balance429AtMs:lastFail?.atMs
      });
      // Broker balance GETs use an account-wide no-burst budget even when
      // deployments are intentionally independent. Place periodic polls in
      // distinct durable clone-tag phases, rather than synchronizing on the
      // same five-second process timer or sampling random intervals that may
      // repeatedly overlap at the two-second monitor resolution.
      // This is scheduling ONLY: no shared portfolio coordinator, cached
      // balance proof, change to the 30-second account TTL, or BUY permission.
      const accountPollNow=Date.now(),accountPeriodMs=12_000;
      if(this.settings?.mode==='LIVE' && env.allowLiveTrading===true){
        // The authenticated account worker is independent of SIM scanner time.
        // Clone-tag staggered polling prevents a synchronized three-clone burst.
        if(!Number.isSafeInteger(this.accountPollPhaseMs)){
          const tag=String(this.cloneIdentity?.tag||'');
          this.accountPollPhaseMs=/^[0-9a-f]{8,}$/i.test(tag)
            ?Number.parseInt(tag.slice(0,8),16)%accountPeriodMs
            :Math.floor(Math.random()*accountPeriodMs);
        }
        if(balance429AtMs>0&&balance429AtMs!==this.lastAccount429RephasedAtMs){
          // A clone that did collide must not retry future cycles in the
          // same account bucket. Random rephasing never removes the guard.
          this.lastAccount429RephasedAtMs=balance429AtMs;
          this.accountPollPhaseMs=(this.accountPollPhaseMs+2_000+Math.floor(Math.random()*8_000))%accountPeriodMs;
          this.nextAccountPollAtMs=NaN;
        }
        const nextPhaseSlot=(minimumDelayMs)=>{
          const earliest=accountPollNow+minimumDelayMs,phase=this.accountPollPhaseMs;
          return Math.ceil((earliest-phase)/accountPeriodMs)*accountPeriodMs+phase;
        };
        if(deferAccount){
          // Keep the next attempt on this clone's NEW phase, after the
          // original 15-second cooldown. No accidental extra 15-second wait,
          // and no off-phase burst the moment the defer flag clears.
          const last429Ms=balance429AtMs||Number(lastFail?.atMs||0);
          const remainingMs=Math.max(2_000,last429Ms+15_000-accountPollNow);
          this.nextAccountPollAtMs=nextPhaseSlot(remainingMs);
        }else if(!Number.isFinite(this.nextAccountPollAtMs)){
          // Engine startup already performs an authenticated connection test
          // and full reconciliation. Do not duplicate those GETs immediately.
          this.nextAccountPollAtMs=nextPhaseSlot(6_000);
        }else if(accountPollNow>=this.nextAccountPollAtMs){
          this.lastAccountPollAtMs=accountPollNow;
          this.nextAccountPollAtMs=nextPhaseSlot(10_000);
          void this.reconcileBroker().catch(()=>{});
        }
      }
      const now=Date.now();
      // Idempotent missed-notification replay; all candidate IDs are revalidated
      // under database locks. Never block broker protection or exit callbacks.

      if(this.settings.sagittariusArrowEnabled===true&&!this.sagittariusArrowReplayInFlight
        && now-Number(this.sagittariusArrowLastReplayMs||0)>15000){
        this.sagittariusArrowLastReplayMs=now;this.sagittariusArrowReplayInFlight=true;
        void this.replaySagittariusArrowMissedParents().catch(error=>this.recordSagittariusArrowDecision('sa1_replay_failed',{reason:String(error?.message||error)}))
          .finally(()=>{this.sagittariusArrowReplayInFlight=false;});
      }
      if(this.settings.sagittariusArrowEnabled===true&&!this.sagittariusArrowObserverInFlight
        &&now-Number(this.sagittariusArrowLastObserverMs||0)>=5000){
        this.sagittariusArrowLastObserverMs=now;
        void this.runSagittariusArrowObserver().catch(error=>this.recordSagittariusArrowDecision('sa1_observer_failed',{reason:String(error?.message||error)}));
      }

      if(this.settings.scarletNeedleCapitalEnabled===true&&!this.scarletNeedleCapitalReplayInFlight
        && now-Number(this.scarletNeedleCapitalLastReplayMs||0)>15000){
        this.scarletNeedleCapitalLastReplayMs=now;this.scarletNeedleCapitalReplayInFlight=true;
        void this.replayScarletNeedleCapitalMissedParents().catch(error=>this.recordScarletNeedleCapitalDecision('sn2_replay_failed',{reason:String(error?.message||error)}))
          .finally(()=>{this.scarletNeedleCapitalReplayInFlight=false;});
      }
      if(this.settings.scarletNeedleCapitalEnabled===true&&!this.scarletNeedleCapitalObserverInFlight
        &&now-Number(this.scarletNeedleCapitalLastObserverMs||0)>=5000){
        this.scarletNeedleCapitalLastObserverMs=now;
        void this.runScarletNeedleCapitalObserver().catch(error=>this.recordScarletNeedleCapitalDecision('sn2_observer_failed',{reason:String(error?.message||error)}));
      }

      if(this.settings.pegasusRyuSeiKenCapitalEnabled===true&&!this.pegasusRyuSeiKenCapitalReplayInFlight
        && now-Number(this.pegasusRyuSeiKenCapitalLastReplayMs||0)>15000){
        this.pegasusRyuSeiKenCapitalLastReplayMs=now;this.pegasusRyuSeiKenCapitalReplayInFlight=true;
        void this.replayPegasusRyuSeiKenCapitalMissedParents().catch(error=>this.recordPegasusRyuSeiKenCapitalDecision('pr3_replay_failed',{reason:String(error?.message||error)}))
          .finally(()=>{this.pegasusRyuSeiKenCapitalReplayInFlight=false;});
      }
      if(this.settings.pegasusRyuSeiKenCapitalEnabled===true&&!this.pegasusRyuSeiKenCapitalObserverInFlight
        &&now-Number(this.pegasusRyuSeiKenCapitalLastObserverMs||0)>=5000){
        this.pegasusRyuSeiKenCapitalLastObserverMs=now;
        void this.runPegasusRyuSeiKenCapitalObserver().catch(error=>this.recordPegasusRyuSeiKenCapitalDecision('pr3_observer_failed',{reason:String(error?.message||error)}));
      }

      if(this.settings.greatHornEnabled===true && !this.greatHornReplayInFlight
        && (!this.lastGreatHornReplayMs||Date.now()-this.lastGreatHornReplayMs>=15000)){
        this.lastGreatHornReplayMs=Date.now();this.greatHornReplayInFlight=true;
        void this.replayGreatHornMissedParents().catch(error=>{
          this.greatHornReplayStatus={atMs:Date.now(),error:String(error?.message||error)};
          const status=this.greatHornReplayStatus;this.queueRuntimeDiagnostic(()=>this.db?.audit?.('error','gh1_parent_replay_failed',status));
        }).finally(()=>{this.greatHornReplayInFlight=false;});
      }
      // Fair, nonoverlapping low-frequency GH observation, independent of
      // protective exits/reconciliation. A failed worker cannot block them.
      if(this.settings.greatHornEnabled===true &&
        !this.greatHornObserverInFlight && (!this.lastGreatHornObserverMs||Date.now()-this.lastGreatHornObserverMs>=5000)){
        this.lastGreatHornObserverMs=Date.now();
        void this.runGreatHornObserver();
      }
      // CW1 independently replays Great Horn closed-loss notifications and samples
      // its durable watches. Never block GH, reconciliation or protection.
      if(this.settings.crystalWallRecoveryEnabled===true&&!this.crystalWallRecoveryReplayInFlight
        &&(!this.lastCrystalWallReplayMs||Date.now()-this.lastCrystalWallReplayMs>=15000)){
        this.lastCrystalWallReplayMs=Date.now();this.crystalWallRecoveryReplayInFlight=true;
        void this.replayCrystalWallMissedParents().catch(error=>{
          this.crystalWallRecoveryReplayStatus={atMs:Date.now(),error:String(error?.message||error)};
          const status=this.crystalWallRecoveryReplayStatus;this.queueRuntimeDiagnostic(()=>this.db?.audit?.('error','cw1_parent_replay_failed',status));
        }).finally(()=>{this.crystalWallRecoveryReplayInFlight=false;});
      }
      if(this.settings.crystalWallRecoveryEnabled===true&&!this.crystalWallRecoveryObserverInFlight
        &&(!this.lastCrystalWallObserverMs||Date.now()-this.lastCrystalWallObserverMs>=5000)){
        this.lastCrystalWallObserverMs=Date.now();void this.runCrystalWallObserver();
      }
      this.recomputeHealth();
      if(this.operational.workerSnapshot().some(w=>w.name==='persistence'&&w.stalled))this.reportOperationalPersistenceFailure();
      if(!this.operationalPersisting&&(!this.lastOperationalPersistMs||Date.now()-this.lastOperationalPersistMs>=10_000)){
        this.lastOperationalPersistMs=Date.now();
        this.operationalPersisting=this.operational.run('persistence',async()=>{
          const state=this.operational.snapshot(this.settings,this.operationalQueues());
          const key=scopeKey(this.settings)+'|'+this.operationalInstanceId;state.queueBudget=this.workBudget?.snapshot?.();
          state.externalAlertConfigured=alertWebhookConfigured();
          if(typeof this.db.operationalStorageStats==='function'&&(!this.lastStorageProbeMs||Date.now()-this.lastStorageProbeMs>=300_000)){
            this.lastStorageProbeMs=Date.now();
            try{this.operationalStorage={...await this.db.operationalStorageStats(),observedAtMs:Date.now(),ok:true};}catch{this.operationalStorage={ok:false,observedAtMs:Date.now()};}
          }
          state.storage=this.operationalStorage||null;
          if(typeof this.db.saveOperationalState!=='function')throw new Error('operational_schema_unavailable');
          await this.db.saveOperationalState(key,this.operationalInstanceId,state);
          await this.db.syncOperationalAlerts(key,state.reasons);
          if(alertWebhookConfigured()){
            const alerts=await this.db.operationalAlertsDue(key,2,scopeKey(this.settings)+'|');
            for(const alert of alerts){
              let delivered=false;
              try{delivered=(await deliverOperationalAlert({event:'sag_operational_alert',scope:alert.scope||key,code:alert.code,state:alert.state,revision:Number(alert.revision),atMs:Date.now()})).delivered===true;}catch{}
              await this.db.recordOperationalAlertDelivery(alert.scope||key,alert.code,Number(alert.revision),delivered);
            }
          }
        }).catch(()=>{this.reportOperationalPersistenceFailure();}).finally(()=>{this.operationalPersisting=null;});
      }
    }catch(error){this.operational.fail('operational_monitor_failure');}
  }

  reportOperationalPersistenceFailure(){
    // Persistence can be the failed subsystem. Alert without waiting for it,
    // retaining one sender and a bounded retry interval, never a promise queue.
    if(this.operationalFallbackSending||Date.now()-Number(this.lastOperationalFallbackAtMs||0)<60_000)return;
    this.lastOperationalFallbackAtMs=Date.now();
    const event={event:'sag_operational_critical',code:'operational_persistence_failed',atMs:Date.now(),instanceId:this.operationalInstanceId};
    console.error(JSON.stringify(event));
    if(!alertWebhookConfigured())return;
    this.operationalFallbackSending=deliverOperationalAlert(event).catch(()=>{}).finally(()=>{this.operationalFallbackSending=null;});
  }

  startBackgroundIntelligenceHydration(){
    if(this.intelligenceHydrationPromise)return this.intelligenceHydrationPromise;
    const startedAtMs=Date.now();
    this.intelligenceHydration={legacyAthena:'LOADING',athenaCommander:'LOADING',atomicThunderResearch:'LOADING',lastError:null,startedAtMs,completedAtMs:0};
    const legacy=Promise.resolve().then(()=>this.legacyAthena?.init?.()).then(()=>{this.intelligenceHydration={...this.intelligenceHydration,legacyAthena:this.legacyAthena?.loadError?'FAILED':'READY',lastError:this.legacyAthena?.loadError||this.intelligenceHydration.lastError};return this.legacyAthena?.brain||null;}).catch((error)=>{this.intelligenceHydration={...this.intelligenceHydration,legacyAthena:'FAILED',lastError:String(error?.message||error)};return null;});
    const commander=Promise.resolve().then(()=>this.athenaCommander?.refreshLearning?.()).then((memory)=>{this.intelligenceHydration={...this.intelligenceHydration,athenaCommander:'READY'};return memory;}).catch((error)=>{this.intelligenceHydration={...this.intelligenceHydration,athenaCommander:'FAILED',lastError:String(error?.message||error)};return null;});
    const atomic=Promise.resolve().then(()=>this.atomicThunderBolt?.init?.()).then((r)=>{this.intelligenceHydration={...this.intelligenceHydration,atomicThunderResearch:'READY'};return r;}).catch((error)=>{this.intelligenceHydration={...this.intelligenceHydration,atomicThunderResearch:'FAILED',lastError:String(error?.message||error)};return null;});
    const run=Promise.allSettled([legacy,commander,atomic]).then(async()=>{
      this.intelligenceHydration={...this.intelligenceHydration,completedAtMs:Date.now()};
      await this.db.audit('info','background_intelligence_hydration_complete',{release:RELEASE,legacyAthena:this.intelligenceHydration.legacyAthena,athenaCommander:this.intelligenceHydration.athenaCommander,atomicThunderResearch:this.intelligenceHydration.atomicThunderResearch,lastError:this.intelligenceHydration.lastError,tradingBlocked:false}).catch(()=>{});
      return this.intelligenceHydration;
    }).finally(()=>{if(this.intelligenceHydrationPromise===run)this.intelligenceHydrationPromise=null;});
    this.intelligenceHydrationPromise=run;
    return run;
  }

  recomputeHealth() {
    const now = Date.now();
    this.health.protectionOk = this.profitGuard?.protectionOk !== false;
    this.health.protectionFresh = this.health.lastProtectionMs > 0 && now - this.health.lastProtectionMs <= PROTECTION_FRESH_MS;
    const goldenEyeRequired = this.settings?.goldenEyeEnabled === true
      && (this.settings?.mode !== 'LIVE' || this.settings?.goldenEyeLiveEnabled === true);
    this.health.goldenEyeOk = !goldenEyeRequired || this.goldenEye?.healthy !== false;
    this.health.goldenEyeLastError = this.goldenEye?.lastError || null;
    // CLOSING/retired sockets cannot keep LIVE ready until a delayed close
    // callback arrives. Include bounded feed reasons in the existing export.
    const marketFeed=this.market?.connectionHealthSnapshot?.()||null;
    this.health.marketFeed=marketFeed;
    // Independent diagnostic state: overall socket health is not sufficient
    // evidence of fresh executable bids for every open capital position.
    // Never silently change LIVE arming or financial decision gates here.
    this.health.protectedMarketData=marketFeed?.protectedMarkets||null;
    this.health.protectedMarketVisibilityDegraded=marketFeed?.protectedMarkets?.allFresh===false;
    this.health.brokerRequests=this.kalshi?.resourceSnapshot?.()||null;
    this.health.balancePacing=this.kalshi?.localBalancePacingSnapshot?.()||{scope:'unavailable'};
    // Nonsecret, per-installation identity; no shared broker registry.
    this.health.cloneIsolation={version:'SAG-CLONE-ISOLATION-V1',
      cloneTag:this.cloneIdentity?.tag||null,
      installationBound:this.cloneIdentity?.deploymentBound===true,
      ownership:'independent_local'};
    this.health.controlStateDiagnostics={version:'LIVE-ARM-TRANSITIONS-V2',
      bootId:this.runtimeBootId,startedAtMs:this.runtimeStartedAtMs,
      deploymentFingerprint:BUILD_INFO.deploymentFingerprint||null,
      startupDisarm:this.startupLiveDisarmNotice||null,
      liveOrderAuthorization:{mode:this.settings.mode,armed:this.settings.liveArmed===true,
        newBuyAuthorizedByMode:this.settings.mode==='LIVE'&&this.settings.liveArmed===true,
        reason:this.settings.mode==='LIVE'&&this.settings.liveArmed!==true?(this.startupLiveResumeRequested?'live_resume_scheduled_waiting_for_health':'manual_live_reauthorization_required'):null},
      recent:[...this.liveArmTransitions]};
    this.health.websocketFresh = this.health.websocketOk && (!marketFeed || marketFeed.connected===true)
      && this.health.lastWsMessageMs > 0 && now >= this.health.lastWsMessageMs
      && now - this.health.lastWsMessageMs <= WS_FRESH_MS;
    this.health.scannerFresh = this.lastFullScanMs > 0 && now - this.lastFullScanMs <= SCANNER_FRESH_MS;
    this.health.dbOk = this.db?.dbInterrupted !== true;
    // Liveness remains separate from readiness. A stopped/failed virtual worker
    // must be visible and cannot silently authorize new capital exposure.
    const shadowRequired = this.db?.shadowArchitectureRequired === true;
    this.health.shadowSchemaReady = !shadowRequired || this.db.shadowSchemaReady === true;
    this.health.shadowWorkerFresh = !shadowRequired || Boolean(sameShadowScope(this.settings,this.shadowSaintStats?.lastSuccessScope)
      && this.shadowSaintStats?.lastSuccessAtMs > 0
      && now - this.shadowSaintStats.lastSuccessAtMs >= 0
      && now - this.shadowSaintStats.lastSuccessAtMs <= 60_000);
    this.health.shadowWorkerOk = !shadowRequired || this.shadowSaintStats?.degraded !== true;
    this.health.shadowLastError = shadowRequired ? this.shadowSaintStats?.lastError || null : null;
    this.health.degraded = !(
      this.health.restOk
      && this.health.websocketFresh
      && this.health.reconciliationOk
      && this.health.protectionOk
      && this.health.protectionFresh
      && this.health.goldenEyeOk
      && this.health.scannerFresh
      && this.health.shadowSchemaReady
      && this.health.shadowWorkerFresh
      && this.health.shadowWorkerOk
      && this.health.dbOk
    );
    if(this.operational){
      const ops=this.operational.snapshot(this.settings,this.operationalQueues());
      this.health.operational=ops;
      this.health.reconciliationFresh=this.settings.mode!=='LIVE'||ops.account.ok;
      this.health.degraded=this.health.degraded||ops.state!=='HEALTHY';
    }
    this.health.lastError = this.lastError;
  }

  recordError(event, e) {
    this.lastError = String(e?.message || e);
    this.health.lastError = this.lastError;
    this.recomputeHealth();
    void this.db.audit('error', event, { message: this.lastError }).catch(() => {});
  }

  // Proof of an authoritative, database-backed full protection sweep ONLY.
  // Quote-triggered ticker protection has a different completion scope and
  // must never reset this timer or suppress the next mandatory full sweep.
  markProtection() {
    const wasStale=!this.health.lastProtectionMs || Date.now()-this.health.lastProtectionMs>PROTECTION_FRESH_MS;
    this.health.lastProtectionMs = Date.now();
    this.recomputeHealth();
    if(wasStale&&this.settings?.mode==='LIVE'&&this.settings?.liveArmed===true)
      this.r17?.onLiveAdmissionRestored?.();
  }

  markQuoteProtection() {
    this.health.lastQuoteProtectionMs=Date.now();
    this.recomputeHealth();
  }

  async runProtectionSweep(source = 'backup') {
    try {
      this.operational?.heartbeat?.('protection');
      const indexStartedAtMs=Date.now();
      const count = await this.profitGuard.sweep();
      const authoritative=new Set(this.profitGuard.activeTickers || []);
      // An entry may be committed while the DB read is in flight. Preserve
      // only those already verified fill callbacks newer than that read. All
      // older pins must either appear in the authoritative index or expire.
      const now=Date.now();
      for(const [ticker,registeredAtMs] of this.recentFundedProtectionPins||[]){
        if(authoritative.has(ticker))this.recentFundedProtectionPins.delete(ticker);
        else if(Number(registeredAtMs)>=indexStartedAtMs && now-Number(registeredAtMs)<=15_000)
          authoritative.add(ticker);
        else this.recentFundedProtectionPins.delete(ticker);
      }
      this.protectedTickers = authoritative;
      // Pin newly discovered protected exposure without waiting for a scanner
      // cycle. Full DB-scoped scans still retire protection pins authoritatively.
      for(const ticker of this.protectedTickers)this.market?.pinOpenTicker?.(ticker);
      // Full sweeps complete before this timestamp is recorded. Reporting only:
      // never confer trade/exit authority from a scheduling-health metric.
      for(const ticker of this.protectedTickers)this.market?.noteProtectionEvaluation?.(ticker);
      this.markProtection();
      return count;
    } catch (e) {
      this.recomputeHealth();
      this.queueRuntimeDiagnostic(()=>this.db.audit('error', 'profit_guard_sweep', { source, message: String(e?.message || e) }));
      throw e;
    }
  }

  async runReferenceSignalSweep(source = 'reference_30s') {
    try {
      await this.strategy?.expirePhoenixSignals?.(Date.now()).catch(async(error)=>{await this.db.audit('warning','phoenix_expiry_sweep',{source,message:String(error?.message||error)}).catch(()=>{});});
      const count=await this.profitGuard.referenceSweep();
      this.lastReferenceSweepMs=Date.now();
      return count;
    } catch(e) {
      await this.db.audit('warning','reference_signal_sweep',{source,message:String(e?.message||e)}).catch(()=>{});
      return 0;
    }
  }

  async runPostExitResearchIfDue(source='post_exit',force=false) {
    const now=Date.now();
    // Post-exit counterfactual research has no protection or entry authority.
    // Under RGM3 pressure it yields completely; forced diagnostic/manual work
    // remains available and ordinary cadence resumes once pressure clears.
    if(!force&&this.resourceResearchDeferred===true)return 0;
    if(!force&&now-this.lastPostExitResearchMs<POST_EXIT_RESEARCH.sweepIntervalMs)return 0;
    // Set the cadence marker before starting the bounded work so overlapping
    // full/fast phases cannot fan out duplicate post-exit market refreshes.
    this.lastPostExitResearchMs=now;
    try{return await this.profitGuard.trackPostExit();}
    catch(error){await this.db.audit('warning','post_exit_research_sweep',{source,message:String(error?.message||error)}).catch(()=>{});return 0;}
  }

  // R33: this callback is invoked ONLY after the owning strategy has written
  // its entry/confirmed-fill receipt durably. A fully unfilled or ambiguous
  // entry_pending attempt must never be promoted into a funded position.
  registerFundedEntryProtection(entry) {
    const ticker=String(entry?.ticker||'');
    if(!ticker||isShadowSaintEntry(entry))return false;
    const status=String(entry?.status||'');
    if(!['open','exit_pending','entry_pending'].includes(status))return false;
    const s=this.settings||{};
    if(entry?.systemName!=null&&String(entry.systemName)!==String(s.systemName))return false;
    if(entry?.ownerId!=null&&String(entry.ownerId)!==String(s.ownerId))return false;
    if(entry?.mode!=null&&String(entry.mode)!==String(s.mode))return false;
    if(status==='entry_pending'){
      const proof=entry?.entryConfig?.entryFillProof;
      if(entry?.mode!=='LIVE'||proof?.authoritative!==true
        ||!(Number(proof.filledCount)>0)
        ||!entry.entryClientOrderId||!entry.entryOrderId
        ||(proof.orderId&&String(proof.orderId)!==String(entry.entryOrderId))
        ||(proof.clientOrderId&&String(proof.clientOrderId)!==String(entry.entryClientOrderId)))return false;
    }
    this.protectedTickers.add(ticker);
    this.recentFundedProtectionPins||=new Map();
    this.recentFundedProtectionPins.set(ticker,Date.now());
    if(this.recentFundedProtectionPins.size>128){
      const first=this.recentFundedProtectionPins.keys().next().value;
      this.recentFundedProtectionPins.delete(first);
    }
    this.market?.pinOpenTicker?.(ticker);
    this.profitGuard?.registerInfinityBreakFastWake?.(entry,s);
    this.invalidateStateSnapshot?.();
    this.queueGoldenEyeEvaluation?.(ticker);
    this.queueLightningScaleInWake?.({parent:entry});
    try{this.tradingLivenessRecorder().confirmedFill(entry,s);
      if(entry.mode==='LIVE'&&entry.entryConfig?.entryFillProof?.authoritative===true&&Number(entry.entryConfig.entryFillProof.filledCount)>0&&entry.entryOrderId)
        this.recordTradingFunnelStage({candidateId:entry.id,parentEntryId:entry.entryConfig?.goldenSaintR17?.parentEntryId,ticker:entry.ticker,eventTicker:entry.eventTicker,stage:'live_order_broker_confirmed',status:'progress'});
    }catch{}
    const metrics=this.protectionWakeMetrics;
    if(metrics){metrics.confirmedFillWakes++;metrics.lastConfirmedFillAtMs=Date.now();}
    // The fresh cached book is evaluated immediately. If it is unavailable,
    // rely on the newly pinned WebSocket feed and existing backup sweep; no
    // extra REST polling or market-wide scan is introduced by this callback.
    const quote=this.market?.getQuote?.(ticker);
    const book=this.market?.getBook?.(ticker);
    const age=Number(this.market?.quoteAgeMs?.(ticker));
    const bookAge=Date.now()-Number(book?.updatedAtMs||0);
    if(quote&&!quote.bookInvalid&&book&&book.sequenceValid!==false
      &&Number.isFinite(age)&&age>=0&&age<=2_500
      &&bookAge>=0&&bookAge<=2_500){
      if(metrics)metrics.cachedBookFastWakes++;
      this.queueQuoteProtection(ticker,{immediate:true});
    }else if(metrics)metrics.awaitingFreshBook++;
    return true;
  }

  queueQuoteProtection(ticker,{immediate=false}={}) {
    if (!ticker || !this.running || !this.profitGuard || !this.protectedTickers.has(ticker)) return;
    const enqueue=()=>{
      const queue=this.quoteProtectionQueue||(this.quoteProtectionQueue=new CoalescingWorkQueue({budget:this.workBudget,onDeferred:()=>{this.scanRequested=true;},maxConcurrency:QUOTE_PROTECTION_CONCURRENCY}));
      queue.enqueue(String(ticker), async()=>{
        try {
          // In-memory only: bounded quote-to-evaluation latency telemetry.
          // A quote timestamp cannot grant authority to SELL, which still
          // requires its own fresh executable book and durable broker guards.
          const metrics=this.protectionWakeMetrics;
          const quote=this.market?.getQuote?.(ticker);
          const received=Number(quote?.quoteObservation?.receivedAtMs||quote?.updatedAtMs||0);
          if(metrics&&received>0&&Date.now()>=received){
            const lag=Math.max(0,Date.now()-received);
            metrics.evaluations++;
            metrics.lastQuoteToEvaluationMs=lag;
            metrics.maxQuoteToEvaluationMs=Math.max(metrics.maxQuoteToEvaluationMs,lag);
            metrics.recentQuoteToEvaluationMs.push(lag);
            if(metrics.recentQuoteToEvaluationMs.length>64)metrics.recentQuoteToEvaluationMs.shift();
          }
          await this.profitGuard.protectTicker(ticker);
          this.market?.noteProtectionEvaluation?.(ticker);
          // R10: a quote-specific check is not proof that authoritative
          // DB-backed exposure has been refreshed for ALL live positions.
          this.markQuoteProtection();
          // The protection operation has completed. Historical stop-guard
          // research must not own its slot while waiting for optional SQL.
          this.queueQuoteProtectionResearch(ticker);
        } catch (e) {
          this.queueRuntimeDiagnostic(()=>this.db.audit('error', 'profit_guard_quote', { ticker, message: String(e?.message || e) }));
          this.recomputeHealth();
        }
      });
    };
    // IB1-R2: when an Infinity-protected position is within two cents of its
    // exact frozen target, bypass only the 125ms debounce. Work remains fully
    // bounded/coalesced by the existing protection queue and cannot fan out.
    const fastInfinity=Boolean(this.profitGuard.shouldFastWakeInfinity?.(ticker,this.market?.getQuote?.(ticker)));
    if(immediate||fastInfinity){
      const pending=this.quoteProtectionTimers.get(ticker);
      if(pending){clearTimeout(pending);this.quoteProtectionTimers.delete(ticker);}
      enqueue();
      return;
    }
    if (this.quoteProtectionTimers.has(ticker)) return;
    const timer = setTimeout(() => {
      this.quoteProtectionTimers.delete(ticker);
      enqueue();
    }, 125);
    this.quoteProtectionTimers.set(ticker, timer);
  }

  observePhoenixReferenceQuote(q){
    if(!this.running||!this.settings?.engineActive||this.settings?.phoenixEnabled!==true||this.shuttingDown||this.simulationResetPending||this.simulationMutationGate?.blocked||!this.phoenixCosmo||!q?.ticker)return;
    // Canonical revision/receipt: repeated metadata/lifecycle packets do not
    // count as confirmations, even if the caller's wall clock advances.
    const o=q.quoteObservation,at=Number(o?.receivedAtMs||q.quoteAtMs||q.updatedAtMs||0);
    if(!Number.isFinite(at)||at<=0||o?.source==='LIFECYCLE'||Date.now()-at>5000||at>Date.now()+1000)return;
    const stamp=JSON.stringify([o?.epoch||'',o?.revision??null,at]);
    this.phoenixQuoteStamp??=new Map();
    const prior=this.phoenixQuoteStamp.get(q.ticker);
    if(prior?.stamp===stamp||prior?.at>=at)return;
    this.phoenixQuoteStamp.set(q.ticker,{stamp,at});
    if(this.phoenixQuoteStamp.size>1500)this.phoenixQuoteStamp.delete(this.phoenixQuoteStamp.keys().next().value);
    try{
      const phoenix=this.phoenixCosmo.observe(q,at);
      if(phoenix?.qualified)this.queuePhoenixSignal(phoenix,q);
    }catch(error){void Promise.resolve(this.db?.audit?.('warning','phoenix_quote_observer',{ticker:q.ticker,message:String(error?.message||error)})).catch(()=>{});}
  }

  queuePhoenixSignal(qualification,q=null) {
    const ticker=String(qualification?.ticker||q?.ticker||'');
    if(!ticker||!this.running||!this.strategy||!this.referenceSignalGate().allowed)return;
    const entryWorkRevision=this.runtimeSettingsSafetyRevision||0;
    const queuedScope={...this.settings};
    const entryStillCurrent=()=>this.running===true
      &&entryWorkRevision===(this.runtimeSettingsSafetyRevision||0)
      &&sameShadowScope(queuedScope,this.settings)&&this.referenceSignalGate().allowed;
    const simulationToken=this.settings?.mode==='SIMULATION'?this.simulationMutationGate.capture():null;
    const queue=this.phoenixSignalQueue;
    queue.enqueue(`phoenix:${ticker}`,async()=>{
      if(!entryStillCurrent())return;
      let releaseSimulationWork=null;
      if(this.settings?.mode==='SIMULATION'){
        releaseSimulationWork=this.simulationMutationGate.enter(simulationToken);
        if(!releaseSimulationWork)return;
      }
      try{
        const live=this.market?.getQuote?.(ticker)||q;
        if(!live)return;
        await this.strategy.materializePhoenixSignal(live,qualification,Date.now(),{isCurrent:entryStillCurrent});
      }finally{try{releaseSimulationWork?.();}catch{}}
    });
  }

  queueAthenaOpportunityEvaluation(ticker) {
    if (!ticker || !this.running || !this.strategy || !this.atomicThunderBolt || !this.athenaCommander) return false;
    if (!this.shadowEntryGate().allowed) return false;
    const simulationToken=this.settings?.mode==='SIMULATION'?this.simulationMutationGate.capture():null;
    const entryWorkRevision=this.runtimeSettingsSafetyRevision||0;
    // R28: regular-capital timing cannot veto non-capital Athena observations.
    // Existing per-ticker queue coalescing bounds work without dropping siblings.
    if(!this.shouldQueueInitialExposure(ticker,{allowProbe:true}))return false;
    if (this.athenaOpportunityTimers.has(ticker)) return true;
    const timer=setTimeout(()=>{
      this.athenaOpportunityTimers.delete(ticker);
      // An old quote timer must not become a new trade after ENGINE OFF/ON.
      if(entryWorkRevision!==(this.runtimeSettingsSafetyRevision||0)||!this.shadowEntryGate().allowed)return;
      const queue=this.entryEvaluationQueue||(this.entryEvaluationQueue=new CoalescingWorkQueue({budget:this.workBudget,onDeferred:()=>{this.scanRequested=true;},maxConcurrency:ENTRY_EVALUATION_CONCURRENCY}));
      const accepted=queue.enqueue(`athena:${ticker}`,async()=>{
        // Already activated queue callbacks can run in a later microtask.
        // Never transplant their authority to a new ENGINE ON generation.
        if(entryWorkRevision!==(this.runtimeSettingsSafetyRevision||0)||!this.shadowEntryGate().allowed)return;
        let releaseSimulationWork=null;
        if(this.settings?.mode==='SIMULATION'){
          releaseSimulationWork=this.simulationMutationGate.enter(simulationToken);
          if(!releaseSimulationWork)return;
        }
        try{
          const q=this.market?.getQuote?.(ticker);if(!q)return;
          await this.evaluateNewGenerationOpportunities(new Map([[ticker,q]]),{onlyTicker:ticker});
        }catch(e){this.queueRuntimeDiagnostic(()=>this.db.audit('error','athena_opportunity_quote_evaluation',{ticker,message:String(e?.message||e)}));}
        finally{try{releaseSimulationWork?.();}catch{}}
      });
      if(!accepted){
        this.scanRequested=true;
        const authority=this.r50ExecutionAuthority();
        for(const [boltId,memo] of this.athenaDecisionMemo||[])if(memo.ticker===ticker&&memo.authorityHash===authority.hash&&memo.retryNotBeforeMs!=null)
          this.r50DeferAthena(ticker,memo.eventTicker,authority,{status:memo.status||'WATCHING',trigger:memo.trigger,reason:memo.reason,retryNotBeforeMs:Date.now()+1000},memo.expiresAtMs,null,boltId);
      }
    },125);
    this.athenaOpportunityTimers.set(ticker,timer);
    return true;
  }

  async evaluateNewGenerationOpportunities(marketMap,{onlyTicker=null,onContextUnavailable=null}={}) {
    if (!this.shadowEntryGate().allowed || !this.atomicThunderBolt || !this.athenaCommander || !this.strategy) return [];
    // Telemetry/dedup state is constructor-owned in production, but keep the
    // authority path self-healing for focused harnesses and restart/recovery
    // edges. These maps can only suppress duplicate work; they never authorize
    // an entry.
    if(!(this.athenaDecisionMemo instanceof Map))this.athenaDecisionMemo=new Map();
    if(!(this.athenaDecisionInFlight instanceof Set))this.athenaDecisionInFlight=new Set();
    if(!this.entryDecisionDedupStats||typeof this.entryDecisionDedupStats!=='object')this.entryDecisionDedupStats={athenaEvaluated:0,athenaUnchangedSuppressed:0,athenaInFlightSuppressed:0,athenaChangedStateRetries:0};
    const s=structuredClone(this.settings), now=Date.now(),executionAuthority=this.r50ExecutionAuthority();
    const current=()=>this.r50AuthorityCurrent(executionAuthority);
    const candidates=[];
    for(const [ticker,q] of marketMap||[]){
      if((onlyTicker&&ticker!==onlyTicker)||!q)continue;
      const admission=this.entryChainAdmissionForQuote(q,{lane:'ANY',now});
      if(admission.action!=='ALLOW'){
        this.noteEntryAdmission(admission.reason,'blockedBeforeQueue');
        continue;
      }
      this.recordTradingFunnelStage({candidateId:`shadow:${q.ticker}:${q.quoteObservation?.epoch||''}:${q.quoteObservation?.revision||q.quoteAtMs||q.updatedAtMs||0}`,ticker:q.ticker,eventTicker:q.eventTicker||q.ticker,stage:'shadow_signal_candidate',status:'progress'});
      candidates.push(q);
    }
    if(!candidates.length)return[];
    const recoveryCutoff=Date.now()-Math.max(1,Number(s.recoveryTrackingHours||24))*3600000;
    let openRows,recoveryRows;
    try{[openRows,recoveryRows]=await Promise.all([
      (typeof this.db?.openEntryContext==='function'
        ?this.db.openEntryContext(s.systemName,{
          tickers:candidates.map(q=>String(q.ticker||'')),concepts:[...ACTIVE_FEEDER_CONCEPTS],
        })
        :typeof this.db?.openEntries==='function'?this.db.openEntries(s.systemName):this.db.entries(s.systemName,{limit:5000})),
      Promise.resolve().then(()=>typeof this.db?.recoverySourceEntries==='function'?this.db.recoverySourceEntries(s.systemName,{sinceMs:recoveryCutoff}):this.db.entries(s.systemName,{limit:5000})).catch(()=>null),
    ]);
    if(!Array.isArray(openRows))throw new Error('entry_context_invalid');
    }catch(error){
      this.entryContextUnavailableCount=Number(this.entryContextUnavailableCount||0)+1;
      if(current()){
        this.noteEntryAdmission('entry_context_unavailable','blockedBeforeQueue');
        onContextUnavailable?.('entry_context_unavailable');
        this.noteSimulationProgress('athena_blocked',this.operatorStateViewKey(),{reason:'entry_context_unavailable'});
        this.queueRuntimeDiagnostic?.(()=>this.db.audit?.('warning','entry_context_unavailable',{code:String(error?.code||error?.name||'error').slice(0,64)}));
      }
      return [];
    }
    if(!current())return [];
    const rows=openRows;
    const cosmosRows=activeCosmoSources(rows,s,{now});
    const recoveryContextVerified=Array.isArray(recoveryRows);
    if(!recoveryContextVerified){
      this.recoveryContextUnavailableCount=Number(this.recoveryContextUnavailableCount||0)+1;
      this.queueRuntimeDiagnostic?.(()=>this.db.audit?.('warning','optional_recovery_context_unavailable',{}));
    }
    const recoveryLosses=!recoveryContextVerified?[]:typeof this.db?.recoverySourceEntries==='function'?recoveryRows:this.strategy.recoverySourcesFromEntries(recoveryRows,s);
    const observations=await this.strategy.recoveryObservationsBySource(recoveryLosses.map((e)=>e.id)).catch(()=>new Map());
    const maxRays=Math.max(1,Math.floor(Number(s.lightningPlasmaMaxStrikes||1)));
    // One ray can never reserve more than its equal share of the operator's
    // total field budget. The DB reservation below authoritatively caps both
    // ray count and aggregate budget across processes.
    const fieldBudgetCents=Math.max(1,Number(s.lightningPlasmaFieldStakeCents||0));
    const rayStakeCents=Math.max(1,Math.floor(fieldBudgetCents/maxRays));
    // R59/LP1-F2: Plasma fields are defined by independently qualified *Cosmos*,
    // never by the number of active Atomic Thunder Bolts. Build one current
    // field from the exact source quotes available in MarketHub/this scan.
    const plasmaMarketMap=new Map();
    for(const source of cosmosRows){const quote=marketMap?.get?.(source.ticker)||this.market?.getQuote?.(source.ticker)||null;if(quote)plasmaMarketMap.set(String(source.ticker),quote);}
    const plasmaField=s.lightningPlasmaEnabled===true?lightningPlasmaFieldSelection(cosmosRows,plasmaMarketMap,s,now):{fieldId:null,sourceCount:0,independentEventCount:0,minCosmos:LIGHTNING_PLASMA.minCosmos,minStrikes:LIGHTNING_PLASMA.minStrikes,maxStrikes:maxRays,qualifies:false,candidates:[]};
    const fieldWindowMs=Math.max(1000,Number(s.lightningPlasmaFieldWindowSeconds??LIGHTNING_PLASMA.fieldWindowMs/1000)*1000);
    const fieldExpiresAtMs=plasmaField.qualifies&&plasmaField.candidates.length?Math.min(...plasmaField.candidates.map(x=>Number(x?.qualification?.observedAtMs||now)+fieldWindowMs)):now;
    const fieldId=plasmaField.fieldId||null;
    const plasmaByTicker=new Map((plasmaField.candidates||[]).map(x=>[String(x?.source?.ticker||''),x]));
    const created=[];
    for(const original of candidates){
      if(!current())break;
      const q={...original};
      // R52: Athena's historical sport profiles are only useful when the live
      // Bolt receives the same deterministic classification. Do this locally
      // with zero database work so quote-rate evaluation cannot create a new
      // pressure path.
      const detectedSport=classifyDeterministic(q.ticker,q.title||q.marketTitle||'')?.sportName||'Unknown';
      if(!q.sport||String(q.sport)==='Unknown')q.sport=detectedSport;
      if(!q.sportName||String(q.sportName)==='Unknown')q.sportName=detectedSport;
      const state=q.gameClockState||{};
      if(isConfirmedGameClockState(state,q.eventTicker||q.ticker)&&Number(state.startTimeMs)>0)q.gameMinutes=Math.max(0,(now-Number(state.startTimeMs))/60000);
      const cosmos=cosmosRows.filter(e=>String(e.ticker||'')===String(q.ticker||''));
      // Keep CI1 current for Dragon/Crash-Recovery specialist context and
      // historical research. It has no veto over the R60 GREEN command path.
      // Use the quote's own observation time, not wall-clock now, so an actually
      // stale quote cannot manufacture a fresh crash-state timestamp.
      if(typeof this.learning?.observeCrashQuote==='function'){
        const observedAtMs=Math.min(Date.now(),Math.max(1,Number(q?.quoteAtMs||q?.updatedAtMs||Date.now())));
        try{this.learning.observeCrashQuote(q,s,observedAtMs);}catch(error){await this.db.audit('warning','ci1_candidate_refresh_failed',{ticker:q.ticker,message:String(error?.message||error)}).catch(()=>{});}
      }
      const crashSignal=typeof this.learning?.crashEntrySignal==='function'?this.learning.crashEntrySignal(q.ticker):null;
      const crashState=typeof this.learning?.crashState==='function'?this.learning.crashState(q.ticker):null;
      const recoverySource=recoveryLosses.filter(e=>String(e.ticker||'')===String(q.ticker||'')).sort((a,b)=>Number(b.closedAtMs||0)-Number(a.closedAtMs||0))[0]||null;
      let recoveryContext=null;
      if(recoverySource){
        const obs=observations.get(String(recoverySource.id))||null;
        const bid=Number(q.yesBid||0),exit=Number(recoverySource.exitPriceCents||0),persisted=Number(obs?.trough_cents||0);
        const trough=[bid,exit,persisted].filter(v=>v>0).reduce((a,b)=>Math.min(a,b),Infinity);
        recoveryContext={eligible:true,sourceTradeId:recoverySource.id,sourceConcept:recoverySource.conceptName,troughCents:Number.isFinite(trough)?trough:exit,reboundCents:Number.isFinite(trough)?Math.max(0,bid-trough):0,observationId:obs?.id||null};
      }
      const plasmaStrike=plasmaByTicker.get(String(q.ticker||''))||null;
      const aeCandidate=this.activeAthenaExclamationCandidate(q.ticker,now);
      const preliminaryFieldContext={version:LIGHTNING_PLASMA.version,fieldId,lightningPlasmaQualified:plasmaField.qualifies===true,currentTickerEligible:Boolean(plasmaStrike),currentEventEligible:Boolean(plasmaStrike),sourceCount:Number(plasmaField.sourceCount||0),cosmoCount:cosmos.length,independentEventCount:Number(plasmaField.independentEventCount||0),minCosmos:Number(plasmaField.minCosmos||LIGHTNING_PLASMA.minCosmos),minStrikes:Number(plasmaField.minStrikes||LIGHTNING_PLASMA.minStrikes),maxRays,rayStakeCents,fieldBudgetCents,expiresAtMs:fieldExpiresAtMs,sourceCosmoId:plasmaStrike?.source?.id||null,athenaExclamationCandidate:aeCandidate,goldSaintCount:Number(aeCandidate?.saintCount||0)};
      // This private context uses non-feeders only as a concept multiset.
      // ATB.detect below owns the actual feature calculation; full fresh
      // financial authority is read independently at execution boundaries.
      const openEntriesOnTicker=(rows||[]).filter(e=>String(e.ticker||'')===String(q.ticker||'')&&openLike(e.status));
      const atbAdmission=await this.resolveEntryChainAdmission(q,{lane:'ATB',forceProbe:true});
      let bolt=null;
      if(atbAdmission.action==='ALLOW')bolt=await this.atomicThunderBolt.detect(q,{cosmos,crashSignal,crashState,recoveryContext,fieldContext:preliminaryFieldContext,now});
      else await this.db.audit('info','atomic_thunder_green_admission_blocked',{ticker:q.ticker,eventTicker:q.eventTicker||q.ticker,reason:atbAdmission.reason,stage:atbAdmission.stage||null,lastEligibleAtMs:atbAdmission.lastEligibleAtMs||null,readyAtMs:atbAdmission.readyAtMs||null}).catch(()=>{});
      if(!bolt)continue;
      // Recheck non-capital lifecycle only. Regular capital will independently
      // prove actual start and fresh LIVE evidence at its execution boundary.
      const postBoltAdmission=await this.resolveEntryChainAdmission(q,{lane:'POST_BOLT',forceProbe:true});
      if(postBoltAdmission.action!=='ALLOW'){
        await this.db.audit('info','post_bolt_clock_admission_blocked',{boltId:bolt.id,ticker:q.ticker,eventTicker:q.eventTicker||q.ticker,reason:postBoltAdmission.reason,lastEligibleAtMs:postBoltAdmission.lastEligibleAtMs||null}).catch(()=>{});
        this.recordEntryCandidateStage({candidateId:this.candidateIdForBolt(bolt),boltId:bolt.id,ticker:q.ticker,eventTicker:q.eventTicker||q.ticker,stage:'POST_BOLT_BLOCKED',status:'BLOCKED',reason:postBoltAdmission.reason});
        continue;
      }
      if(isConfirmedGameClockState(q.gameClockState,q.eventTicker||q.ticker)&&Number(q.gameClockState.startTimeMs)>0)q.gameMinutes=Math.max(0,(Date.now()-Number(q.gameClockState.startTimeMs))/60000);
      const eventAdmission=await this.strategy.hunterEventAdmissionState(q).catch(()=>null);
      if(!eventAdmission){await this.db.audit('warning','post_bolt_event_policy_unavailable',{boltId:bolt.id,ticker:q.ticker}).catch(()=>{});this.recordEntryCandidateStage({candidateId:this.candidateIdForBolt(bolt),boltId:bolt.id,ticker:q.ticker,eventTicker:q.eventTicker||q.ticker,stage:'POST_BOLT_BLOCKED',status:'BLOCKED',reason:'event_policy_unavailable'});continue;}
      if(eventAdmission.eventCapBlocked && s.galacticExplosionEnabled!==true){await this.db.audit('info','post_bolt_event_cap_blocked',{boltId:bolt.id,ticker:q.ticker,eventTicker:eventAdmission.eventTicker,activeEntries:eventAdmission.activeEntries,maxEntriesPerTrade:eventAdmission.maxEntriesPerTrade}).catch(()=>{});this.recordEntryCandidateStage({candidateId:this.candidateIdForBolt(bolt),boltId:bolt.id,ticker:q.ticker,eventTicker:q.eventTicker||q.ticker,stage:'POST_BOLT_BLOCKED',status:'BLOCKED',reason:'event_entry_cap'});continue;}
      const athenaExclamationEligible=Boolean(preliminaryFieldContext.athenaExclamationCandidate);
      if(eventAdmission.cooldownBlocked&&!athenaExclamationEligible){await this.db.audit('info','post_bolt_cooldown_blocked',{boltId:bolt.id,ticker:q.ticker,eventTicker:eventAdmission.eventTicker,hunterCooldownMinutes:eventAdmission.hunterCooldownMinutes,cooldownScope:eventAdmission.cooldownScope,latestHunterEntryMs:eventAdmission.latestHunterEntryMs}).catch(()=>{});this.recordEntryCandidateStage({candidateId:this.candidateIdForBolt(bolt),boltId:bolt.id,ticker:q.ticker,eventTicker:q.eventTicker||q.ticker,stage:'POST_BOLT_BLOCKED',status:'BLOCKED',reason:'hunter_cooldown'});continue;}
      const fieldContext={...preliminaryFieldContext};
      if(!current())break;
      const commandContext={cosmos,crashSignal,crashState,recoveryContext,recoverySource,fieldContext,entryAdmission:eventAdmission,openEntriesOnTicker,executionAuthority,executionOutcome:{}};
      const candidateId=this.candidateIdForBolt(bolt),decisionFingerprint=stableHash([executionAuthority.hash,this.athenaStateFingerprint({bolt,q,crashState,cosmos,recoveryContext,fieldContext,eventAdmission,openEntriesOnTicker:commandContext.openEntriesOnTicker})]);
      const priorDecision=this.athenaDecisionMemo.get(String(bolt.id));
      if(priorDecision?.fingerprint===decisionFingerprint&&(priorDecision?.retryNotBeforeMs==null||Date.now()<priorDecision.retryNotBeforeMs)){this.entryDecisionDedupStats.athenaUnchangedSuppressed+=1;continue;}
      if(priorDecision?.pendingEntryId&&priorDecision.authorityHash===executionAuthority.hash){
        const owned=await this.db.entryById(priorDecision.pendingEntryId).catch(()=>null);
        if(!current())continue;
        if(!owned||owned.status==='entry_pending'){
          const retry=classifyEntryRetry('owned_order_pending',{expiresAtMs:bolt.expiresAtMs,attempt:priorDecision.attempt});
          Object.assign(priorDecision,retry);this.r50DeferAthena(q.ticker,q.eventTicker,executionAuthority,retry,bolt.expiresAtMs,null,String(bolt.id));continue;
        }
        if(owned.status!=='rejected'){this.atomicThunderBolt.consume(bolt.id,q.ticker);priorDecision.status='COMPLETED';priorDecision.retryNotBeforeMs=null;continue;}
        // A rejected row is only eligible to be reconsidered. The locked
        // repository must still certify no-send before another reservation.
      }
      if(this.athenaDecisionInFlight.has(String(bolt.id))){this.entryDecisionDedupStats.athenaInFlightSuppressed+=1;continue;}
      if(priorDecision)this.entryDecisionDedupStats.athenaChangedStateRetries+=1;
      this.athenaDecisionInFlight.add(String(bolt.id));this.entryDecisionDedupStats.athenaEvaluated+=1;
      let decision=null;
      try{
      decision=await this.athenaCommander.decide(bolt,commandContext);
      if(!current())continue;
      const memo={fingerprint:decisionFingerprint,decision:String(decision?.decision||''),reason:String(decision?.reason||''),atMs:Date.now(),ticker:q.ticker,eventTicker:q.eventTicker||q.ticker,authorityHash:executionAuthority.hash,expiresAtMs:bolt.expiresAtMs,attempt:Number(priorDecision?.attempt||0)+1};
      this.setBoundedRuntimeMap(this.athenaDecisionMemo,String(bolt.id),memo,ENTRY_CANDIDATE_FUNNEL.maximumCandidates);
      this.atomicThunderBolt.noteDecision(bolt,decision);
      if(decision.decision!=='FIRE'){
        this.recordEntryCandidateStage({candidateId,boltId:bolt.id,ticker:q.ticker,eventTicker:q.eventTicker||q.ticker,stage:decision.decision==='WATCH'?'ATHENA_WATCH':'ATHENA_REJECT',status:'BLOCKED',reason:decision.reason||String(decision.decision||'reject').toLowerCase()});
        continue;
      }
      this.recordEntryCandidateStage({candidateId,boltId:bolt.id,ticker:q.ticker,eventTicker:q.eventTicker||q.ticker,stage:'ATHENA_FIRE',status:'PASS',reason:decision.reason||'fire'});
      // AE1 qualifications now originate only from a real Athena-selected Gold
      // Saint. Recording the vote has no authority over the current FIRE and
      // cannot execute a Big Bang by itself; it may form a durable candidate
      // for a future Bolt on this exact ticker.
      if(GOLD_SAINT_ATTACKS.has(String(decision.selectedAttack||''))){
        try{
          if(typeof this.strategy?.athenaExclamation?.recordQualification==='function')await this.strategy.athenaExclamation.recordQualification({conceptName:String(decision.selectedAttack),ticker:q.ticker,eventTicker:q.eventTicker||q.ticker,qualifiedAtMs:Date.now(),priceCents:Number(q.yesAsk||0),bidCents:Number(q.yesBid||0),sourceFeeder:cosmos?.[0]?.conceptName||null,sourceTradeId:cosmos?.[0]?.id||null,gameMinutes:q.gameMinutes??null,qualificationSnapshot:{version:'A3-GOLD-SAINT-Q1',boltId:bolt.id,commandHash:decision.fireCommand?.commandHash||null,selectedAttack:String(decision.selectedAttack),fieldContext:structuredClone(fieldContext)}});
        }catch(error){await this.db.audit('warning','athena_gold_saint_vote_failed',{boltId:bolt.id,ticker:q.ticker,concept:decision.selectedAttack,message:String(error?.message||error)}).catch(()=>{});}
      }
      if(!current()){this.athenaDecisionMemo.delete(String(bolt.id));continue;}
      const plasmaReservation=null;
      this.recordEntryCandidateStage({candidateId,boltId:bolt.id,ticker:q.ticker,eventTicker:q.eventTicker||q.ticker,stage:'EXECUTION_ELIGIBLE',status:'PASS',reason:'fire_and_hard_preconditions_ready'});
      let e=null;
      try{e=await this.strategy.executeAthenaFire(q,bolt,decision,commandContext);}
      catch(error){
        const retry=classifyEntryRetry('execution_exception',{expiresAtMs:bolt.expiresAtMs,attempt:memo.attempt});
        Object.assign(memo,retry);if(decision.selectedAttack==='Athena Exclamation')this.r50DeferAthena(q.ticker,q.eventTicker,executionAuthority,retry,bolt.expiresAtMs,null,String(bolt.id));
        this.recordEntryCandidateStage({candidateId,boltId:bolt.id,ticker:q.ticker,eventTicker:q.eventTicker||q.ticker,stage:'EXECUTION_BLOCKED',status:'BLOCKED',reason:'execution_exception'});
        throw error;
      }
      if(!e){
        // R13 visibility only: previously a FIRE that returned no position
        // disappeared from the entry-funnel summary. Retain all original
        // deduplication, receipt and broker idempotency behavior unchanged.
        const retry=classifyEntryRetry(commandContext.executionOutcome.reason||'execution_refusal_unspecified',{expiresAtMs:bolt.expiresAtMs,attempt:memo.attempt,nextEligibleAtMs:commandContext.executionOutcome.nextEligibleAtMs});
        Object.assign(memo,retry);if(decision.selectedAttack==='Athena Exclamation')this.r50DeferAthena(q.ticker,q.eventTicker,executionAuthority,retry,bolt.expiresAtMs,null,String(bolt.id));
        this.recordEntryCandidateStage({candidateId,boltId:bolt.id,ticker:q.ticker,eventTicker:q.eventTicker||q.ticker,stage:'EXECUTION_BLOCKED',status:'BLOCKED',reason:retry.reason});
      }
      if(e&&decision.selectedAttack==='Athena Exclamation'&&e.status==='entry_pending'){
        const retry=classifyEntryRetry('owned_order_pending',{expiresAtMs:bolt.expiresAtMs,attempt:memo.attempt});
        Object.assign(memo,retry,{pendingEntryId:e.id});
        this.r50DeferAthena(q.ticker,q.eventTicker,executionAuthority,retry,bolt.expiresAtMs,null,String(bolt.id));
      }else if(e){
        created.push(e);this.atomicThunderBolt.consume(bolt.id,q.ticker);
        memo.status=['entry_pending','exit_pending'].includes(e.status)?'RECONCILING':'COMPLETED';memo.retryNotBeforeMs=null;
        if(plasmaReservation?.ok)await this.db.linkLightningPlasmaReservation({systemName:s.systemName,fieldId,boltId:bolt.id,entryId:e.id}).catch(()=>{});
      }
      }finally{this.athenaDecisionInFlight.delete(String(bolt.id));}
    }
    return created;
  }

  queueGoldenEyeEvaluation(ticker) {
    if (!ticker || !this.running || !this.goldenEye || !this.protectedTickers.has(ticker)) return;
    if (this.goldenEyeExecutionPromise) {
      this.goldenEyeRerunRequested = true;
      return;
    }
    if (this.goldenEyeEvaluationPromise) {
      this.goldenEyeRerunRequested = true;
      return;
    }
    if (this.goldenEyeTimer) return;
    this.goldenEyeTimer = setTimeout(() => {
      this.goldenEyeTimer = null;
      void this.runGoldenEyeEvaluation('quote_event').catch(async (e) => {
        this.recomputeHealth();
        await this.db.audit('error','golden_eye_evaluation',{message:String(e?.message||e)}).catch(()=>{});
      });
    }, GOLDEN_EYE.minimumSampleIntervalMs);
  }

  async runGoldenEyeEvaluation(source = 'quote_event') {
    if (!this.goldenEye || this.goldenEyeExecutionPromise) return null;
    if (this.goldenEyeEvaluationPromise) {
      this.goldenEyeRerunRequested = true;
      return this.goldenEyeEvaluationPromise;
    }
    this.goldenEyeEvaluationPromise = (async () => {
      const entries = (typeof this.db.openGoldenEyeObservationEntries === 'function'
        ? await this.db.openGoldenEyeObservationEntries(this.settings.systemName)
        : typeof this.db.openHunterEntries === 'function'
        ? await this.db.openHunterEntries(this.settings.systemName)
        : (await this.db.openEntries(this.settings.systemName)).filter((e)=>PORTFOLIO_CONCEPTS.has(e.conceptName)))
        .filter((e) => e.status === 'open');
      const observed = await this.goldenEye.observe(entries, Date.now());
      this.recomputeHealth();
      const signal = observed?.signal;
      if (!signal) return observed;

      const hasFrozenGoldenEye = entries.some((e) => String(e?.entryConfig?.profitAuthority || '') === GOLDEN_EYE.version);
      // Current enablement controls new authority assignment, but already-open
      // SIM Hunters whose immutable snapshot delegated profit authority to
      // Golden Eye must remain protected if the operator later toggles the
      // setting. LIVE autonomy remains separately fail-closed.
      const simulationAllowed = this.settings.mode === 'SIMULATION'
        && (this.settings.goldenEyeEnabled === true || hasFrozenGoldenEye);
      const liveAllowed = this.settings.mode === 'LIVE'
        && this.settings.goldenEyeEnabled === true
        && this.settings.goldenEyeLiveEnabled === true
        && this.goldenEye.healthy === true
        && this.isLiveReady();
      if (!simulationAllowed && !liveAllowed) {
        await this.db.audit('info','golden_eye_shadow_signal',{...signal,source,mode:this.settings.mode,enabled:this.settings.goldenEyeEnabled===true,liveEnabled:this.settings.goldenEyeLiveEnabled===true,healthy:this.goldenEye.healthy===true});
        return observed;
      }

      this.goldenEyeExecutionPromise = (async () => {
        const result = await this.manualCashout({ allProfitable:true }, 'golden_eye_cashout');
        await this.goldenEye.noteExecution(signal,result,Date.now());
        this.recomputeHealth();
        await this.db.audit(result.errorCount>0?'warning':'info','golden_eye_cashout',{...signal,source,closedCount:result.closedCount,partialCount:result.partialCount,pendingCount:result.pendingCount,skippedCount:result.skippedCount,errorCount:result.errorCount,totalProfitCents:result.totalProfitCents});
        return result;
      })();
      try { await this.goldenEyeExecutionPromise; } finally { this.goldenEyeExecutionPromise = null; }
      return observed;
    })();
    try {
      return await this.goldenEyeEvaluationPromise;
    } finally {
      this.goldenEyeEvaluationPromise = null;
      if (this.goldenEyeRerunRequested && !this.goldenEyeExecutionPromise && this.running) {
        this.goldenEyeRerunRequested = false;
        queueMicrotask(() => {
          void this.runGoldenEyeEvaluation('quote_rerun').catch(async (e) => {
            this.recomputeHealth();
            await this.db.audit('error','golden_eye_evaluation',{message:String(e?.message||e)}).catch(()=>{});
          });
        });
      }
    }
  }

  setBoundedRuntimeMap(map,key,value,limit=ENTRY_CANDIDATE_FUNNEL.maximumCandidates){
    if(map.has(key))map.delete(key);map.set(key,value);
    while(map.size>limit){const first=map.keys().next().value;map.delete(first);}
  }

  recordTradingFunnelStage(event={}){
    this.linkedTradingFunnel ||= new TradingFunnel();
    return this.linkedTradingFunnel.record(event,this.settings);
  }
  tradingFunnelSnapshot(){
    this.linkedTradingFunnel ||= new TradingFunnel();
    return this.linkedTradingFunnel.snapshot(this.settings);
  }

  recordEntryCandidateStage(event={}){
    try{this.recordTradingFunnelStage(event);}catch{}
    const candidateId=String(event.candidateId||event.preBoltId||'');if(!candidateId)return null;
    // Keep the telemetry hook safe for focused/unit harnesses that construct an
    // Engine from its prototype, and for any future recovery path that invokes
    // the hook before the normal constructor-owned runtime maps are hydrated.
    // These are telemetry/dedup structures only; lazily creating them can never
    // grant trading authority.
    if(!(this.entryCandidateFunnel instanceof Map))this.entryCandidateFunnel=new Map();
    if(!this.entryCandidateFunnelTotals||typeof this.entryCandidateFunnelTotals!=='object')this.entryCandidateFunnelTotals={uniqueCandidates:0,byStage:{}};
    if(!this.entryCandidateFunnelTotals.byStage||typeof this.entryCandidateFunnelTotals.byStage!=='object')this.entryCandidateFunnelTotals.byStage={};
    if(!Array.isArray(this.entryCandidateFunnelRecent))this.entryCandidateFunnelRecent=[];
    if(!this.entryDecisionDedupStats||typeof this.entryDecisionDedupStats!=='object')this.entryDecisionDedupStats={athenaEvaluated:0,athenaUnchangedSuppressed:0,athenaInFlightSuppressed:0,athenaChangedStateRetries:0};
    const stage=String(event.stage||'UNKNOWN'),status=String(event.status||'INFO'),reason=event.reason==null?null:String(event.reason),atMs=Number(event.atMs||Date.now());
    let rec=this.entryCandidateFunnel.get(candidateId);
    if(!rec){rec={candidateId,ticker:String(event.ticker||''),eventTicker:String(event.eventTicker||event.ticker||''),boltId:event.boltId||null,firstAtMs:atMs,lastAtMs:atMs,currentStage:stage,currentStatus:status,currentReason:reason,stages:{}};this.entryCandidateFunnelTotals.uniqueCandidates+=1;}
    rec.ticker=String(event.ticker||rec.ticker||'');rec.eventTicker=String(event.eventTicker||rec.eventTicker||rec.ticker||'');rec.boltId=event.boltId||rec.boltId||null;rec.lastAtMs=atMs;rec.currentStage=stage;rec.currentStatus=status;rec.currentReason=reason;
    if(!rec.stages[stage]){rec.stages[stage]={status,reason,atMs};this.entryCandidateFunnelTotals.byStage[stage]=Number(this.entryCandidateFunnelTotals.byStage[stage]||0)+1;}
    else rec.stages[stage]={...rec.stages[stage],status,reason,lastAtMs:atMs};
    this.setBoundedRuntimeMap(this.entryCandidateFunnel,candidateId,rec);
    this.entryCandidateFunnelRecent.push({candidateId,boltId:rec.boltId,ticker:rec.ticker,eventTicker:rec.eventTicker,stage,status,reason,atMs});
    if(this.entryCandidateFunnelRecent.length>ENTRY_CANDIDATE_FUNNEL.maximumRecent)this.entryCandidateFunnelRecent.splice(0,this.entryCandidateFunnelRecent.length-ENTRY_CANDIDATE_FUNNEL.maximumRecent);
    return rec;
  }

  recordEntryPipelineCandidateStage(row={}){
    try{this.tradingLivenessRecorder().event(row,this.settings);}catch{}
    const candidateId=String(row?.candidateId||'');if(!candidateId)return;
    if(row.stage==='OPENED'&&row.status==='PASS')this.recordEntryCandidateStage({candidateId,boltId:row.boltId||null,ticker:row.ticker,eventTicker:row.eventTicker,stage:'OPENED',status:'PASS',reason:row.reason||'open',atMs:row.atMs});
    else if(row.status==='BLOCKED')this.recordEntryCandidateStage({candidateId,boltId:row.boltId||null,ticker:row.ticker,eventTicker:row.eventTicker,stage:'EXECUTION_BLOCKED',status:'BLOCKED',reason:row.reason||String(row.stage||'execution').toLowerCase(),atMs:row.atMs});
  }

  entryCandidateFunnelSummary(){
    if(!(this.entryCandidateFunnel instanceof Map))this.entryCandidateFunnel=new Map();
    if(!this.entryCandidateFunnelTotals||typeof this.entryCandidateFunnelTotals!=='object')this.entryCandidateFunnelTotals={uniqueCandidates:0,byStage:{}};
    if(!Array.isArray(this.entryCandidateFunnelRecent))this.entryCandidateFunnelRecent=[];
    if(!this.entryDecisionDedupStats||typeof this.entryDecisionDedupStats!=='object')this.entryDecisionDedupStats={athenaEvaluated:0,athenaUnchangedSuppressed:0,athenaInFlightSuppressed:0,athenaChangedStateRetries:0};
    const currentByStage={},currentByReason={};
    for(const rec of this.entryCandidateFunnel.values()){currentByStage[rec.currentStage]=Number(currentByStage[rec.currentStage]||0)+1;if(rec.currentReason)currentByReason[rec.currentReason]=Number(currentByReason[rec.currentReason]||0)+1;}
    return{version:ENTRY_CANDIDATE_FUNNEL.version,maximumCandidates:ENTRY_CANDIDATE_FUNNEL.maximumCandidates,uniqueCandidates:Number(this.entryCandidateFunnelTotals.uniqueCandidates||0),retainedCandidates:this.entryCandidateFunnel.size,byStage:{...(this.entryCandidateFunnelTotals.byStage||{})},currentByStage,currentByReason,dedup:{...this.entryDecisionDedupStats},recent:this.entryCandidateFunnelRecent.slice().reverse()};
  }

  candidateIdForBolt(bolt){return String(bolt?.preBoltClearance?.preBoltId||bolt?.id||'');}

  activeAthenaExclamationCandidate(ticker,now=Date.now()){
    const ae=this.strategy?.athenaExclamation,id=ae?.activeEventByTicker?.get?.(String(ticker||''));if(!id)return null;
    const event=ae?.events?.get?.(String(id))||null;
    if(!event||Number(event.expiresAtMs||0)<=Number(now)||Number(event.saintCount||0)<ATHENA_EXCLAMATION.minimumSaints)return null;
    return{id:String(event.id),ticker:String(event.ticker||ticker||''),eventTicker:String(event.eventTicker||event.ticker||ticker||''),saintCount:Number(event.saintCount||0),combination:[...(event.combination||[])],createdAtMs:Number(event.createdAtMs||0),expiresAtMs:Number(event.expiresAtMs||0)};
  }

  executionBookState(ticker,requested=1,limitCents=null){
    const count=Math.max(1,Math.floor(Number(requested||1)));
    if(typeof this.market?.executableAsk!=='function')return null;
    try{
      const exec=this.market.executableAsk(String(ticker||''),count,limitCents==null?undefined:Number(limitCents));
      if(!exec)return{requested:count,filled:0,full:false,bestCents:null,avgCents:null};
      return{requested:count,filled:Math.max(0,Math.floor(Number(exec.filled||0))),full:exec.full===true,bestCents:Number.isFinite(Number(exec.bestCents))?Number(exec.bestCents):null,avgCents:Number.isFinite(Number(exec.avgCents))?Number(Number(exec.avgCents).toFixed(4)):null};
    }catch{return null;}
  }

  athenaStateFingerprint({bolt,q,crashState,cosmos=[],recoveryContext=null,fieldContext=null,eventAdmission=null,openEntriesOnTicker=[]}={}){
    const now=Date.now(),f=bolt?.features||{},marketObserved=Number(f.marketObservedAtMs||q?.quoteAtMs||q?.updatedAtMs||0),ciAt=Number(crashState?.lastObservationAtMs||crashState?.updatedAtMs||0);
    const cosmosState=(cosmos||[]).map(x=>[String(x.id||''),String(x.conceptName||''),Number(x.openedAtMs||0),String(x.entryConfig?.dragonSource?.episodeId||''),Number(x.entryConfig?.phoenixSource?.signalAtMs||0)]).sort((a,b)=>String(a[0]).localeCompare(String(b[0])));
    const eligible=(f.eligibleAttacks||[]).map(x=>[String(x.concept||''),Number(x.plannedEntryCents||0),Number(x.requiredTargetBidCents||0),x.targetFeasible!==false]).sort((a,b)=>String(a[0]).localeCompare(String(b[0])));
    const requested=Math.max(1,...(f.eligibleAttacks||[]).map(x=>Math.max(1,Math.floor(Number(x?.count||0)))));
    const executionBook=this.executionBookState(q?.ticker||bolt?.ticker,requested,Number(q?.yesAsk||f.askCents||0));
    return stableHash({boltId:String(bolt?.id||''),bid:Number(q?.yesBid||f.bidCents||0),ask:Number(q?.yesAsk||f.askCents||0),status:String(q?.status||''),result:String(q?.result||''),marketFresh:marketObserved>0&&now-marketObserved<=ARAYASHIKI.maximumMarketAgeMs,historySamples:Number(f.historySamples||0),currentUp:Number(f.currentUpwardTicks??0),currentLower:Number(f.currentLowerLowCount??0),currentCrash:rounded(f.currentCrashDepthCents),currentRebound:rounded(f.currentReboundCents),currentReclaim:rounded(f.currentReclaimRate),move30:rounded(f.recentMove30Cents),v15:rounded(f.velocity15CentsPerSec),v30:rounded(f.velocity30CentsPerSec),eligible,executionBook,crash:{present:!!crashState,fresh:ciAt>0&&now-ciAt<=ARAYASHIKI.maximumCrashStateAgeMs,phase:String(crashState?.phase||''),episodeId:String(crashState?.episodeId||''),lastEpisodeId:String(crashState?.lastEpisodeId||''),lastResetAtMs:Number(crashState?.lastResetAtMs||0),entryReady:crashState?.entryReady===true,bid:Number(crashState?.lastBidCents||0),ask:Number(crashState?.lastAskCents||0),reclaim:rounded(crashState?.reclaimRate)},cosmos:cosmosState,recovery:recoveryContext?{id:String(recoveryContext.sourceTradeId||''),trough:Number(recoveryContext.troughCents||0),rebound:Number(recoveryContext.reboundCents||0)}:null,field:{plasmaId:String(fieldContext?.fieldId||''),plasma:fieldContext?.lightningPlasmaQualified===true,plasmaTicker:fieldContext?.currentTickerEligible===true,independent:Number(fieldContext?.independentEventCount||0),aeId:String(fieldContext?.athenaExclamationCandidate?.id||''),aeSaints:Number(fieldContext?.athenaExclamationCandidate?.saintCount||0)},admission:{eventCap:eventAdmission?.eventCapBlocked===true,cooldownScope:String(eventAdmission?.cooldownScope||''),blockedConcepts:[...(eventAdmission?.cooldownBlockedConcepts||[])].sort(),active:Number(eventAdmission?.activeEntries||0)},open:[...(openEntriesOnTicker||[])].map(x=>String(x.conceptName||'')).sort(),memoryHash:String(this.athenaCommander?.memory?.memoryHash||'')});
  }

  noteEntryAdmission(reason,field){
    const stats=this.entryAdmissionStats||(this.entryAdmissionStats={version:ENTRY_ADMISSION_CONTROL.version,allowed:0,blockedBeforeQueue:0,probeAllowed:0,probeCoalesced:0,byReason:{}});
    stats[field]=Number(stats[field]||0)+1;
    const key=String(reason||'unknown');stats.byReason[key]=Number(stats.byReason[key]||0)+1;
  }

  entryAdmissionSnapshot(){
    const stats=this.entryAdmissionStats||{};
    return{version:ENTRY_ADMISSION_CONTROL.version,role:ENTRY_ADMISSION_CONTROL.role,allowed:Number(stats.allowed||0),blockedBeforeQueue:Number(stats.blockedBeforeQueue||0),byReason:{...(stats.byReason||{})},clock:this.eventClockRuntime?.snapshot?.()||null};
  }

  entryChainAdmissionForQuote(q,{lane='ANY'}={}){
    const stage=['POST_BOLT','POST_ATB2'].includes(lane)?'POST_BOLT':'ATOMIC_GREEN';
    if(!q?.ticker)return entryChainAdmissionDecision({quote:q,stage});
    const current=this.market?.getQuote?.(q.ticker),event=String(q.eventTicker||q.ticker);
    // This is observation admission only. Use the same causal event state
    // before ATB and after BOLT; never let a copied historical conflict veto
    // a newer exact proof. No provider request on this hot path.
    const clock=this.currentGameClockState?.(event);
    const related=[q,current,clock?{ticker:q.ticker,eventTicker:event,gameClockState:clock}:null].filter(Boolean);
    const terminal=related.some(x=>x.result||['closed','determined','disputed','settled','finalized','amended','canceled','cancelled'].includes(String(x.status||'').toLowerCase()));
    if(terminal)return {action:'BLOCK',reason:'game_market_terminal',stage};
    const mismatch=related.some(x=>String(x.eventTicker||x.ticker)!==event||(x.gameClockState?.eventTicker&&String(x.gameClockState.eventTicker)!==event));
    if(mismatch)return {action:'BLOCK',reason:'clock_event_identity_mismatch',stage};
    if(related.some(x=>['FINAL','CONFLICT'].includes(x.gameClockState?.phase))){
      const reason=shadowSportingLifecycleReason(...related);
      if(reason)return {action:'BLOCK',reason,stage};
      return {action:'ALLOW',reason:'non_capital_signal_observation',authority:'SHADOW_ONLY',stage};
    }
    return entryChainAdmissionDecision({quote:q,stage});
  }

  async resolveEntryChainAdmission(q,{lane='ANY'}={}){
    return this.entryChainAdmissionForQuote(q,{lane});
  }

  shouldQueueInitialExposure(ticker){
    const q=this.market?.getQuote?.(ticker);if(!q)return false;
    const decision=this.entryChainAdmissionForQuote(q);
    this.noteEntryAdmission(decision.reason,decision.action==='ALLOW'?'allowed':'blockedBeforeQueue');
    return decision.action==='ALLOW';
  }

  admittedInitialExposureMap(marketMap){
    const admitted=new Map();
    for(const [ticker,q] of marketMap||[]){
      const decision=this.entryChainAdmissionForQuote(q);
      this.noteEntryAdmission(decision.reason,decision.action==='ALLOW'?'allowed':'blockedBeforeQueue');
      if(decision.action==='ALLOW')admitted.set(ticker,q);
    }
    return admitted;
  }

  async refreshFeederPriorityTickers() {
    if (!this.db || !this.settings?.systemName) {
      this.feederPriorityTickers = new Set();
      this.activeCosmosByTicker = new Map();
      this.anotherDimensionSourcePeaks = new Map();
      return this.feederPriorityTickers;
    }
    const settings={...this.settings};
    const rows = (typeof this.db.openFeederEntries === 'function'
      ? await this.db.openFeederEntries(settings.systemName)
      : await this.db.openEntries(settings.systemName).catch(() => [])
    );
    if(!sameShadowScope(settings,this.settings))return this.feederPriorityTickers;
    const active=activeCosmoSources(rows || [],settings,{now:Date.now()});
    this.feederPriorityTickers = new Set(active.map((e) => e.ticker).filter(Boolean));
    const byTicker=new Map(),activeIds=new Set();
    for(const e of active){
      const ticker=String(e?.ticker||''),id=String(e?.id||'');if(!ticker||!id)continue;
      activeIds.add(id);
      const list=byTicker.get(ticker)||[];list.push(e);byTicker.set(ticker,list);
      const prior=Number(this.anotherDimensionSourcePeaks.get(id)||0);
      this.anotherDimensionSourcePeaks.set(id,Math.max(prior,Number(e.entryPriceCents||0),Number(e.peakPriceCents||0)));
    }
    this.activeCosmosByTicker=byTicker;
    for(const id of [...this.anotherDimensionSourcePeaks.keys()])if(!activeIds.has(id))this.anotherDimensionSourcePeaks.delete(id);
    return this.feederPriorityTickers;
  }

  // R51 compatibility wrappers.  These names are retained only so an older
  // callback cannot accidentally reopen the distributed R50 entry graph.
  // Every real new-generation exposure is routed back through Bolt -> Athena.
  queueLightningPlasmaEvaluation() {
    if (!this.running || this.settings.lightningPlasmaEnabled !== true) return;
    for (const q of this.lastScanMarkets || []) this.queueAthenaOpportunityEvaluation(q?.ticker);
  }

  queueFeederHunterEvaluation(ticker) {
    this.queueAthenaOpportunityEvaluation(ticker);
  }

  async refreshSagittariusArrowPriorityTickers(){
    if(this.settings?.sagittariusArrowEnabled!==true){
      this.sagittariusArrowPriorityTickers=new Set();return this.sagittariusArrowPriorityTickers;
    }
    if(typeof this.db?.sagittariusArrowActiveTickers!=='function')
      throw new Error('sa1_durable_market_subscription_unavailable');
    const tickers=await this.db.sagittariusArrowActiveTickers(this.settings,{limit:256});
    this.sagittariusArrowPriorityTickers=new Set(tickers);
    if(tickers.length && this.market?.setWanted){
      const wanted=new Set(this.market?.wanted||[]);
      for(const ticker of tickers)wanted.add(ticker);
      this.market.setWanted([...wanted]);
    }
    return this.sagittariusArrowPriorityTickers;
  }


  async refreshScarletNeedleCapitalPriorityTickers(){
    if(this.settings?.scarletNeedleCapitalEnabled!==true){
      this.scarletNeedleCapitalPriorityTickers=new Set();return this.scarletNeedleCapitalPriorityTickers;
    }
    if(typeof this.db?.scarletNeedleCapitalActiveTickers!=='function')
      throw new Error('sn2_durable_market_subscription_unavailable');
    const tickers=await this.db.scarletNeedleCapitalActiveTickers(this.settings,{limit:256});
    this.scarletNeedleCapitalPriorityTickers=new Set(tickers);
    if(tickers.length && this.market?.setWanted){
      const wanted=new Set(this.market?.wanted||[]);
      for(const ticker of tickers)wanted.add(ticker);
      this.market.setWanted([...wanted]);
    }
    return this.scarletNeedleCapitalPriorityTickers;
  }


  async refreshPegasusRyuSeiKenCapitalPriorityTickers(){
    if(this.settings?.pegasusRyuSeiKenCapitalEnabled!==true){
      this.pegasusRyuSeiKenCapitalPriorityTickers=new Set();return this.pegasusRyuSeiKenCapitalPriorityTickers;
    }
    if(typeof this.db?.pegasusRyuSeiKenCapitalActiveTickers!=='function')
      throw new Error('pr3_durable_market_subscription_unavailable');
    const tickers=await this.db.pegasusRyuSeiKenCapitalActiveTickers(this.settings,{limit:256});
    this.pegasusRyuSeiKenCapitalPriorityTickers=new Set(tickers);
    if(tickers.length && this.market?.setWanted){
      const wanted=new Set(this.market?.wanted||[]);
      for(const ticker of tickers)wanted.add(ticker);
      this.market.setWanted([...wanted]);
    }
    return this.pegasusRyuSeiKenCapitalPriorityTickers;
  }


  async refreshGreatHornPriorityTickers(){
    if(this.settings?.greatHornEnabled!==true){
      this.greatHornPriorityTickers=new Set();return this.greatHornPriorityTickers;
    }
    if(typeof this.db?.greatHornActiveTickers!=='function')
      throw new Error('gh1_durable_market_subscription_unavailable');
    const tickers=await this.db.greatHornActiveTickers(this.settings,{limit:256});
    this.greatHornPriorityTickers=new Set(tickers);
    if(tickers.length && this.market?.setWanted){
      const wanted=new Set(this.market?.wanted||[]);
      for(const ticker of tickers)wanted.add(ticker);
      this.market.setWanted([...wanted]);
    }
    return this.greatHornPriorityTickers;
  }

  async refreshCrystalWallPriorityTickers(){
    if(this.settings?.crystalWallRecoveryEnabled!==true){
      this.crystalWallRecoveryPriorityTickers=new Set();return this.crystalWallRecoveryPriorityTickers;
    }
    if(typeof this.db?.crystalWallRecoveryActiveTickers!=='function')
      throw new Error('cw1_durable_market_subscription_unavailable');
    const tickers=await this.db.crystalWallRecoveryActiveTickers(this.settings,{limit:256});
    this.crystalWallRecoveryPriorityTickers=new Set(tickers);
    if(tickers.length && this.market?.setWanted){
      const wanted=new Set(this.market?.wanted||[]);
      for(const ticker of tickers)wanted.add(ticker);
      this.market.setWanted([...wanted]);
    }
    return this.crystalWallRecoveryPriorityTickers;
  }

  async refreshRecoveryPriorityTickers() {
    if (!this.strategy) {
      this.recoveryPriorityTickers = new Set();
      return this.recoveryPriorityTickers;
    }
    // SE2-R6: a finalized market may stop publishing websocket quotes, so
    // retire its durable Starlight watch during scanner refresh as well.
    // Otherwise an unrestricted-lifetime watch could pin the same closed
    // ticker forever after its final onQuote notification was missed.
    if(this.settings?.crashRecoveryHunterEnabled===true&&this.starlightRecoveryWatches instanceof Map){
      const finalTickers=new Set();
      for(const w of this.starlightRecoveryWatches.values()){
        if(!this.starlightScopeMatches(w))continue;
        if(['CONSUMED','EXPIRED','BLOCKED','EXECUTING'].includes(String(w.status)))continue;
        const q=this.market?.getQuote?.(w.ticker);
        if(!q)continue;
        const status=String(q.status||q.liveStatus||'').toLowerCase();
        if(q.result||['finalized','settled','closed','determined'].includes(status))finalTickers.add(String(w.ticker));
      }
      for(const ticker of finalTickers){
        const terminalQuote=this.market?.getQuote?.(ticker);
        if(terminalQuote)await this.observeStarlightRecoveryQuote(terminalQuote);
      }
    }
    // CW3/SJA2: scanner priority is the bounded union of live crash-rebound
    // watches. Neither specialist may evict the other's armed ticker during a
    // refresh/restart. Active CI1 CRASHING/REBOUND_CONFIRMED tickers are also
    // carried independently by crashPriorityTickers.
    const watches=[];
    if(this.settings.recoveryHunterEnabled===true&&this.crystalWallWatches instanceof Map)watches.push(...this.crystalWallWatches.values());
    if(this.settings.justiceArrowEnabled===true&&this.justiceArrowWatches instanceof Map)watches.push(...this.justiceArrowWatches.values());
    if(this.settings.crashRecoveryHunterEnabled===true&&this.starlightRecoveryWatches instanceof Map)
      watches.push(...[...this.starlightRecoveryWatches.values()].filter(w=>this.starlightScopeMatches(w)));
    this.recoveryPriorityTickers = new Set(watches.filter((w)=>!w?.terminal
      &&!['EXPIRED','CONSUMED','BLOCKED'].includes(String(w?.status||''))
      &&!(String(w?.authorizationId||'').startsWith('STARLIGHT-RECOVERY:')&&Date.now()>Number(w?.expiresAtMs||0)))
      .map((w)=>String(w?.ticker||'')).filter(Boolean));
    await this.refreshSagittariusArrowPriorityTickers();
    await this.refreshScarletNeedleCapitalPriorityTickers();
    await this.refreshPegasusRyuSeiKenCapitalPriorityTickers();
    await this.refreshGreatHornPriorityTickers();
    await this.refreshCrystalWallPriorityTickers();
    return this.recoveryPriorityTickers;
  }

  queueRecoveryEvaluation(ticker) {
    this.queueAthenaOpportunityEvaluation(ticker);
  }

  refreshCrashPriorityTickers() {
    const terminal=(ticker)=>{const q=this.market?.getQuote?.(ticker);return Boolean(q?.result)||['closed','settled','finalized','determined'].includes(String(q?.status||'').toLowerCase());};
    const states=this.learning?.crashStates instanceof Map?[...this.learning.crashStates.values()]:(this.learning?.crashLearningSummary?.().states||[]);
    const active=new Set(states.filter(x=>(x.phase==='CRASHING'||x.phase==='REBOUND_CONFIRMED')&&!terminal(x.ticker)).map(x=>x.ticker).filter(Boolean));
    // Executable watches remain subscribed even after CI1 leaves the display's
    // active phase. Remove only terminal watches; never clear owned positions or
    // the durable consumed-episode ledger, and never reset on a trade counter.
    for(const map of [this.crystalWallWatches,this.justiceArrowWatches,this.ci1CloneWatches]){
      if(!(map instanceof Map))continue;
      for(const [id,watch] of map){
        if(watch.terminal||watch.status==='EXPIRED'||terminal(watch.ticker)){map.delete(id);continue;}
        if(watch.ticker)active.add(watch.ticker);
      }
    }
    this.crashPriorityTickers=active;
    return active;
  }

  queueCrashRecoveryEvaluation(ticker) {
    this.queueAthenaOpportunityEvaluation(ticker);
  }


  async acceptCommittedShadowStop(parentId,scope) {
    if(!sameShadowScope(this.settings,scope))throw new Error('shadow_stop_scope_changed');
    // The R17 repository validates Athena's authenticated immutable close
    // and scoped settings INSIDE its watch-insert transaction. The retired
    // Starlight authorization reader must not be consulted here at all.
    const armed=await (this.r17?this.r17.armAthena(parentId):this.db.goldenSaintStore.armAthena(parentId,this.settings));
    if(armed?.ok!==true||!armed.proofHash)
      throw new Error(armed?.reason||'r17_athena_watch_persist_failed');
    if(!sameShadowScope(this.settings,scope))throw new Error('shadow_stop_scope_changed_after_arm');
    // R17 watches are committed before acknowledging the shadow outbox.
    // Failure leaves the PENDING proof for idempotent replay after restart.
    await this.db.markShadowStopDelivered(parentId,armed.proofHash,scope);
    return {parentEntryId:parentId,proofHash:armed.proofHash,...armed};
  }

  // R13: parent-open/quote wake is NOT capital authority. It only causes the
  // existing, single-flight, DB-backed LP-V5 sweep to check its normal gates.
  // A receipt-uncertain or merely pending parent cannot trigger this fast path.
  queueLightningScaleInWake({parent=null,ticker=null,quoteDriven=false}={}){
    const s=this.settings||{};
    if(!this.running||this.shuttingDown||s.engineActive!==true||s.lightningPlasmaEnabled!==true)return false;
    if(parent){
      const c=parent.entryConfig||{};
      if(parent.conceptName!=='Crash Recovery Hunter'||parent.executionClass!=='CAPITAL'
        ||c.executionClass!=='CAPITAL'||c.starlightCapital?.version!==STARLIGHT_CAPITAL_VERSION
        ||parent.status!=='open'||!(Number(parent.remainingCount)>0)
        ||parent.archived===true||!parent.ticker
        ||String(parent.systemName)!==String(s.systemName)
        ||String(parent.ownerId)!==String(s.ownerId)
        ||String(parent.mode)!==String(s.mode)
        ||Number(parent.shadowEpoch)!==Number(s.resetTimestampMs||0)
        ||Number(parent.openedAtMs||0)<Number(s.resetTimestampMs||0)
        ||(parent.mode==='LIVE'&&!verifiedLiveCapitalParentEntryFill(parent).ok))return false;
      ticker=parent.ticker;
    }else if(!ticker||!this.lpV5ParentsByTicker?.has(ticker))return false;
    if(quoteDriven){
      // A global time throttle used to discard a new qualifying ticker or
      // short rise after an unrelated frame. Coalesce work, never the wake:
      // one running scan and one trailing flag bound all quote bursts.
      this.lastLightningScaleInQuoteWakeMs=Date.now();
    }
    this.lightningSweepIdle=false;
    this.lightningScaleInWakePending=true;
    if(this.lightningScaleInWakeQueued)return true;
    this.lightningScaleInWakeQueued=true;
    queueMicrotask(()=>{void this.flushLightningScaleInWake();});
    return true;
  }

  async flushLightningScaleInWake(){
    try{
      // A new event while a sweep is in flight gets one bounded follow-up.
      // Never run parallel LP-V5 DB/BUY scans or spin on a hot quote stream.
      for(let pass=0;pass<2;pass++){
        this.lightningScaleInWakePending=false;
        const running=this.lightningPlasmaScaleInPromise;
        if(running)await running.catch(()=>{});
        if(!this.running||this.shuttingDown||this.settings?.engineActive!==true
          ||this.settings?.lightningPlasmaEnabled!==true)return;
        this.lastLightningSweepAtMs=Date.now();
        const active=await this.sweepLightningPlasmaScaleIn();
        this.lightningSweepIdle=!(Number(active)>0);
        if(!this.lightningScaleInWakePending)break;
      }
    }catch(error){
      try{this.recordError?.('lightning_parent_open_wake_failure',error);}catch{}
    }finally{
      this.lightningScaleInWakeQueued=false;
      if(this.lightningScaleInWakePending){
        // Yield after two scans so protection and broker callbacks can run.
        // Keep one timer for all later frames; waiting five seconds here
        // loses an otherwise executable transient move.
        if(this.running&&!this.shuttingDown&&this.settings?.engineActive===true){
          this.lightningScaleInWakeQueued=true;
          this.lightningScaleInWakeTimer=setTimeout(()=>{
            this.lightningScaleInWakeTimer=null;
            void this.flushLightningScaleInWake();
          },0);
          this.lightningScaleInWakeTimer.unref?.();
        }else this.lightningScaleInWakePending=false;
      }
    }
  }

  async sweepShadowSaints(){
    let scope;
    try{scope=shadowScope(this.settings);}
    catch(error){return {ok:false,reason:'shadow_scope_invalid',sweepOpenEntries:0};}
    if(this.shadowSweepPromise){
      if(JSON.stringify(this.shadowSweepScope)!==JSON.stringify(scope)){
        this.shadowPendingWake=true;
        this.shadowPendingWakeScope=scope;
        return {ok:false,reason:'shadow_sweep_scope_pending',sweepOpenEntries:0};
      }
      return this.shadowSweepPromise;
    }
    this.shadowSweepScope=scope;
    const task=this._sweepShadowSaints().finally(()=>{
      if(this.shadowSweepPromise===task)this.shadowSweepPromise=null;
      if(this.shadowPendingWake&&sameShadowScope(this.settings,this.shadowPendingWakeScope||{})){
        this.shadowPendingWake=false;
        void this.sweepShadowSaints().catch(()=>{});
      }
    });
    this.shadowSweepPromise=task;
    return task;
  }

  async _sweepShadowSaints(){
    const settings=structuredClone(this.settings||{});
    const stats=this.shadowSaintStats||(this.shadowSaintStats={version:SHADOW_PROTOCOL,examined:0,closed:0,
      armed:0,waits:0,conflicts:0,errors:0,lastStartedAtMs:0,lastSuccessAtMs:0,lastError:null,degraded:false});
    const token=settings.mode==='SIMULATION'?this.simulationMutationGate?.capture():null;
    const isCurrent=()=>this.shadowStopping!==true&&sameShadowScope(this.settings,settings);
    if(isCurrent())stats.lastStartedAtMs=Date.now();
    let scope,hadError=false,sweepOpenEntries=0;
    const denyParentLocally=async(parentId,error)=>{
      const reason=String(error?.message||error).slice(0,200);
      if(!['r17_authenticated_athena_proof_required','r17_not_verified_athena_loss',
        'r17_athena_proof_lineage_mismatch','r17_athena_time_market_invalid',
        'r17_athena_scope_mismatch'].includes(reason))return false;
      // One invalid parent's capital authority is refused, not the entire
      // shadow worker. Real database/protection failures still fail closed.
      if(isCurrent()){stats.errors++;stats.parentProofDenials=Number(stats.parentProofDenials||0)+1;
        stats.lastParentProofDenial={parentId:String(parentId).slice(0,256),reason,atMs:Date.now()};}
      // A durable invalid proof can be replayed repeatedly until addressed.
      // Limit optional audit IO; never weaken the authority check.
      this.shadowProofAuditThrottle ||= new Map();
      const last=Number(this.shadowProofAuditThrottle.get(parentId)||0),at=Date.now();
      if(at-last>=60_000){
        this.shadowProofAuditThrottle.delete(parentId);
        this.shadowProofAuditThrottle.set(parentId,at);
        if(this.shadowProofAuditThrottle.size>128)
          this.shadowProofAuditThrottle.delete(this.shadowProofAuditThrottle.keys().next().value);
        await this.db.audit('warning','r17_athena_parent_proof_denied',
          {parentId,reason,scope}).catch(()=>{});
      }
      return true;
    };
    try{
      scope=await this.db.captureShadowScope(settings);
      const rows=await this.db.openShadowEntriesPage(scope,{limit:32});
      sweepOpenEntries=rows.length;
      for(const entry of rows){
        if(!isCurrent())break;
        let release=null;
        try{
          if(!entryMatchesShadowScope(entry,scope))throw new Error('shadow_work_page_scope_mismatch');
          if(settings.mode==='SIMULATION' && this.simulationMutationGate){
            release=this.simulationMutationGate.enter(token);if(!release)break;
          }
          const observation=structuredClone({quote:this.market?.getQuote?.(entry.ticker)||null,
            book:this.market?.getBook?.(entry.ticker)||null});
          const valid=validateShadowObservation(entry,observation,Date.now(),{allowSame:true});
          stats.examined++;
          if(!valid.ok){
            await this.db.recordShadowWait(entry,scope,valid.reason,{isCurrent});stats.waits++;continue;
          }
          const evaluation=await evaluateShadowWithOriginalGuard(entry,observation,
            {settings,learning:this.learning,athena:this.legacyAthena||this.athena});
          if(evaluation.deferred){
            await this.db.recordShadowWait(entry,scope,evaluation.reason,{isCurrent});stats.waits++;continue;
          }
          const result=await this.db.commitShadowEvaluation(entry,observation,evaluation,scope,{isCurrent});
          if(!result.ok){stats.conflicts++;continue;}
          if(result.closed){
            stats.closed++;
            // The just-committed Athena proof must wake the ten R17 watches
            // immediately, not wait for an unrelated Starlight watcher or
            // the next periodic pending-outbox scan. A failed post-commit arm
            // remains PENDING for the durable retry; never undo the close.
            if(result.entry?.conceptName==='Athena Exclamation'&&Number(result.entry.pnlCents)<0&&result.proofHash&&isCurrent()){
              try{await this.acceptCommittedShadowStop(result.entry.id,scope);stats.armed++;}
              catch(error){
                if(!(await denyParentLocally(result.entry.id,error))){
                  hadError=true;if(isCurrent()){stats.errors++;stats.lastError=String(error?.message||error).slice(0,500);}
                  await this.db.audit('error','r17_athena_post_close_arm_failed',{
                    parentId:result.entry.id,reason:stats.lastError}).catch(()=>{});
                }
              }
            }
            if(this.settings?.sagittariusArrowEnabled===true){
              const id=String(result.entry?.id||entry.id);
              void Promise.resolve({ok:false,reason:'sa1_arms_on_open'}).then(armed=>{
                if(armed?.ok){
                  this.sagittariusArrowPriorityTickers.add(String(entry.ticker));
                  this.queueSagittariusArrowWake({watchId:armed.watchId,ticker:entry.ticker});
                }else void this.recordSagittariusArrowDecision('sa1_shadow_parent_denied',
                  {parentId:id,ticker:entry.ticker,reason:armed?.reason||'unknown'});
              }).catch(error=>void this.recordSagittariusArrowDecision('sa1_shadow_parent_arm_failed',
                {parentId:id,reason:String(error?.message||error)}));
            }
          }
        }catch(error){
          const message=String(error?.message||error).slice(0,500);
          if(message==='shadow_runtime_transaction_busy'){
            stats.waits++;
            if(isCurrent())await this.db.recordShadowWait(entry,scope,'shadow_runtime_transaction_busy',{isCurrent}).catch(()=>{});
            continue;
          }
          hadError=true;if(isCurrent()){stats.errors++;stats.lastError=message;}
          if(isCurrent())await this.db.recordShadowWait(entry,scope,stats.lastError,{isCurrent}).catch(()=>{});
          await this.db.audit('error','shadow_lifecycle_failed',{id:entry.id,scope,message:stats.lastError}).catch(()=>{});
        }finally{release?.();}
      }
      if(isCurrent()){
        const replayScope=JSON.stringify([scope.systemName,scope.ownerId,scope.mode,scope.resetEpoch]);
        const after=this.shadowPendingCursorScope===replayScope?this.shadowPendingCursor:null;
        const pending=await this.db.pendingShadowStops(scope,{limit:32,after});
        if(isCurrent()){
          this.shadowPendingCursorScope=replayScope;
          this.shadowPendingCursor=pending.length===32?pending[pending.length-1]:null;
        }
        sweepOpenEntries+=pending.length;
        for(const parentId of pending){
          if(!isCurrent())break;
          try{
            await this.acceptCommittedShadowStop(parentId,scope);stats.armed++;
          }catch(error){
            if(await denyParentLocally(parentId,error))continue;
            throw error;
          }
        }
      }
      if(!hadError&&isCurrent()){stats.lastSuccessAtMs=Date.now();stats.lastSuccessScope=shadowScope(settings);stats.lastError=null;}
    }catch(error){
      hadError=true;
      // A17: old-scope errors are counted as obsolete, not as current health.
      if(isCurrent()){stats.errors++;stats.lastError=String(error?.message||error).slice(0,500);
        await this.db?.audit?.('error','shadow_sweep_failed',{message:stats.lastError}).catch(()=>{});}
    }
    if(isCurrent()){stats.degraded=hadError;if(this.health)this.recomputeHealth();}
    else this.shadowObsoleteCompletions=(this.shadowObsoleteCompletions||0)+1;
    return {...stats,sweepOpenEntries:hadError?0:sweepOpenEntries};
  }

  compactShadowDiagnostic(e){
    return {id:e.id,ticker:e.ticker,eventTicker:e.eventTicker,conceptName:e.conceptName,mode:e.mode,
      executionClass:'SHADOW_SAINT',status:e.status,count:e.count,remainingCount:e.remainingCount,
      entryPriceCents:e.entryPriceCents,currentPriceCents:e.currentPriceCents,exitPriceCents:e.exitPriceCents,
      entryFeeCents:e.entryFeeCents,exitFeeCents:e.exitFeeCents,pnlCents:e.pnlCents,closeReason:e.closeReason,
      openedAtMs:e.openedAtMs,closedAtMs:e.closedAtMs,shadowRevision:e.shadowRevision,
      shadowLastEvaluatedAtMs:e.shadowLastEvaluatedAtMs,shadowEpoch:e.shadowEpoch,waitReason:e.shadowState?.waitReason||null,
      verifiedProtocol:e.entryConfig?.shadowSaint?.version===SHADOW_PROTOCOL,
      virtualEconomicPolicy:e.entryConfig?.shadowSaint?.feeModel?.policyVersion||null,
      virtualFeeModel:e.entryConfig?.shadowSaint?.feeModel?.kind||null,
      frozenVirtualFeePerContractCents:e.entryConfig?.shadowSaint?.feeModel?.simFeeCents??null,
      sourceTradeId:e.sourceTradeId||null,sourceFeeder:e.sourceFeeder||null,continuation:e.lpContinuation||null,
      virtualRecoveryVersion:e.entryConfig?.starlightShadow?.version||null,
      virtualCloseProofHash:e.shadowState?.closeProofHash||null,
      recovery:e.recovery||null,shadowProofHash:e.shadowProofHash||null,deliveryStatus:e.shadowDeliveryStatus||null,stopPriceCents:e.stopPriceCents};
  }

  async shadowProofDiagnostic(parentId) {
    if(typeof parentId !== 'string' || !parentId || parentId.length > 1000)
      throw new Error('shadow_proof_parent_id_invalid');
    return this.db.shadowProofDiagnostic(parentId,shadowScope(this.settings));
  }

  async shadowDiagnostics({limit=100,status=null,beforeOpenedAtMs,beforeId,history='current'}={}){
    if(!['current','previous'].includes(history))throw new Error('shadow_diagnostic_history_invalid');
    const scope=shadowScope(this.settings);
    const [rows,summary]=await Promise.all([
      this.db.shadowDiagnostics(scope,{limit,status,beforeOpenedAtMs,beforeId,history}),this.db.shadowSummary(scope)]);
    const cap=Math.max(1,Math.min(200,Number(limit)||100)),last=rows.at(-1);
    return {version:SHADOW_PROTOCOL,classification:'VIRTUAL_ONLY',scope,history,summary,worker:this.shadowSaintStats||null,rows,
      nextCursor:rows.length===cap&&last?{beforeOpenedAtMs:last.openedAtMs,beforeId:last.id}:null};
  }

  async sweepLightningPlasmaScaleIn(){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }

  async _sweepLightningPlasmaScaleIn(){
    // R17: retired new-capital attack; historical fills/exits use independent
    // reconciliation and protection services. No new order may be minted.
    return {ok:false,reason:'r17_retired_legacy_capital_path'};
  }

  async refreshLightningContinuationQuotes(parents,{maximum=6}={}){
    const at=Date.now();
    const tickers=[...new Set(parents.map(p=>p.ticker).filter(Boolean))].filter(t=>{
      const q=this.market?.getQuote?.(t),qt=Number(q?.quoteAtMs||q?.updatedAtMs||0);
      return !q||q.bookInvalid||!qt||qt>at||at-qt>4000;
    });
    if(!tickers.length)return {polled:0};
    const offset=Number(this.lightningRestCursor||0)%tickers.length;
    const batch=Array.from({length:Math.min(Math.max(1,maximum),tickers.length)},(_,i)=>tickers[(offset+i)%tickers.length]);
    this.lightningRestCursor=(offset+batch.length)%tickers.length;
    let failed=0;
    await mapLimit(batch,2,async(ticker)=>{
      try{
        if(typeof this.market?.ensureFreshBook==='function')await this.market.ensureFreshBook(ticker,5000);
        const revision=Number(this.market?.quoteRevision||0);
        const fresh=await this.kalshi?.getMarket?.(ticker);
        if(fresh?.ticker===ticker)this.market?.seed?.(fresh,{requestRevision:revision,emit:true});
      }catch{failed++;}
    });
    const stats=this.lightningPlasmaScaleInRuntime();stats.lastRestRefresh={atMs:at,polled:batch.length,failed};
    return stats.lastRestRefresh;
  }

  async lightningPlasmaSeatsForParent(parentId){
    const s=this.settings||{};
    const id=String(parentId||'');
    if(!id)return 0;
    if(typeof this.db?.lightningPlasmaSeatRows==='function'){
      try{
        const plan=lightningCapitalSeatPlan(await this.db.lightningPlasmaSeatRows(id,s),s,id);
        if(!plan.ok)throw new Error(plan.reason);
        return plan.occupied;
      }catch(error){
        throw new Error(`lp_scalein_durable_seat_query_unavailable:${String(error?.message||error)}`);
      }
    }
    // Open-only fallback loses closed children and can replay a seat after a
    // restart. LP capital admission requires the complete durable seat ledger.
    throw new Error('lp_scalein_durable_seat_query_unavailable:pool_missing');
  }

  lightningPlasmaScaleInRuntime(){
    if(!this.lightningPlasmaScaleInStats||typeof this.lightningPlasmaScaleInStats!=='object')
      this.lightningPlasmaScaleInStats={version:LP_CONTINUATION_VERSION,examined:0,attempted:0,opened:0,pending:0,blocked:0,lastChecks:[],lastMultiplySeats:[],lastEvent:null,lastError:null};
    return this.lightningPlasmaScaleInStats;
  }

  // R10: Reference-signal and observation bookkeeping is non-protection
  // work. Schedule it as ONE bounded, sequential background task instead of
  // awaiting it inside the 1.5s/5s protection loop. An unresponsive read must
  // never prevent the next genuinely completed, DB-backed protection sweep.
  // No worker heartbeat, timestamp or protection-success proof is fabricated.
  scheduleProtectionMaintenance(now=Date.now()) {
    if(!this.running || this.protectionMaintenancePromise)return false;
    const task=Promise.resolve().then(async()=>{
      if(now-this.lastReferenceSweepMs>=REFERENCE_SIGNAL_SWEEP_MS)
        await this.runReferenceSignalSweep('reference_30s');
      if(!this.strategy?.observationWaits||this.strategy?.observationRestoreState==='failed')
        await Promise.resolve(this.strategy?.restoreObservationWaits?.()).catch(()=>{});
      await Promise.resolve(this.strategy?.releaseObservationWaits?.(now)).catch(()=>{});
    }).catch(error=>{
      // This bookkeeping task has no independent LIVE entry authority. Retain
      // a diagnostic without marking protected exposure as inspected.
      this.protectionMaintenanceLastError=String(error?.message||error).slice(0,180);
      void Promise.resolve(this.db?.audit?.('warning','reference_observation_maintenance_failed',
        {message:this.protectionMaintenanceLastError})).catch(()=>{});
    }).finally(()=>{
      if(this.protectionMaintenancePromise===task)this.protectionMaintenancePromise=null;
    });
    this.protectionMaintenancePromise=task;
    return true;
  }

  async protectionLoop() {
    while (this.running) {
      try {
        this.operational?.heartbeat?.('protection');
        const now=Date.now();
        const openCount=this.protectedTickers?.size||0;
        // A zero-sized cached set is NOT proof of zero durable positions.
        // Complete the authoritative DB-backed sweep at a bounded idle cadence;
        // only success updates protection worker evidence and freshness.
        const protectionCadenceMs=openCount>3?1000:openCount>0?3000:5000;
        if(now - this.health.lastProtectionMs >= protectionCadenceMs)
          await this.runProtectionSweep(openCount>0?'independent_1500ms':'verified_zero_exposure_5000ms');
        // Shadow research is single-flight and lower priority; never hold the
        // genuine open-position protection loop waiting for a shadow DB page.
        // PERF: do not restart an idle shadow/lightning sweep every 1.5s.
        // A sweep that examined nothing waits 5s before the next pass.
        const nowIdle=Date.now();
        if(!this.shadowSweepPromise && nowIdle-(this.lastShadowSweepAtMs||0)>=(this.shadowSweepIdle?30_000:0)){
          this.lastShadowSweepAtMs=nowIdle;
          void this.sweepShadowSaints().then(result=>{this.shadowSweepIdle=!(Number(result?.sweepOpenEntries)>0);}).catch(e=>this.recordError('shadow_worker_failure',e));
        }
        // R10: never await lower-priority DB/research work on this watchdog.
        // The maintenance task preserves its original sequence and single-flight.
        this.scheduleProtectionMaintenance(now);
      } catch {}
      await sleep((this.protectedTickers?.size||0)>0?PROTECTION_BACKUP_MS:5_000);
    }
  }

  queueReconcile() {
    if (!this.running || this.reconcileTimer || this.settings?.mode!=='LIVE' || !env.allowLiveTrading) return;
    this.reconcileTimer = setTimeout(() => {
      this.reconcileTimer = null;
      if(this.running&&this.settings?.mode==='LIVE')void this.reconcileBroker().catch(e=>this.recordError('private_reconciliation',e));
    }, 150);
    this.reconcileTimer.unref?.();
  }

  async testConnection({authenticate=this.settings?.mode==='LIVE'}={}) {
    // SIM path is intentionally unchanged and cannot read private accounts.
    if(!authenticate){
      const marketResponse=await this.kalshi.request('GET','/markets?status=open&limit=1',null,{authenticated:false,timeoutMs:2500,maxAttempts:1});
      this.health.restOk=marketResponse?.ok===true;
      if(this.health.restOk)this.health.lastRestOkMs=Date.now();
      this.recomputeHealth();
      if(!this.health.restOk)throw new Error('q17_public_market_unavailable');
      return {ok:true,marketDataOnly:true};
    }
    if(!env.allowLiveTrading)throw new Error('live_transport_disabled_by_deployment');
    if (!this.credentials) {
      this.health.restOk = false;
      this.recomputeHealth();
      throw new Error('Kalshi credentials are not configured');
    }
    try {
      this.kalshi.setCredentials(this.credentials);
      const r = await this.kalshi.testConnection();
      this.balance = r.balance;
      this.health.restOk = true;
      this.health.lastRestOkMs = Date.now();
      this.lastError = null;
      this.recomputeHealth();
      return r;
    } catch (e) {
      this.health.restOk = false;
      this.recomputeHealth();
      throw e;
    }
  }

  async saveCredentials(keyId, privateKeyPem) {
    const c = {
      keyId: String(keyId || '').trim(),
      privateKeyPem: String(privateKeyPem || '').replace(/\\n/g, '\n').trim(),
    };
    if (!c.keyId || !c.privateKeyPem) throw new Error('Both Kalshi API Key ID and private key PEM are required');
    const old = this.credentials;
    this.operational?.invalidateAccount('credentials_changed');
    this.credentialsRevision = Number(this.credentialsRevision || 0) + 1;
    this.credentials = c;
    this.kalshi.setCredentials(c);
    try {
      const test = await this.testConnection();
      await this.db.saveCredentials(c.keyId, c.privateKeyPem);
      this.market.reconnectToken += 1;
      this.market.ws?.close(1000, 'credentials updated');
      return test;
    } catch (e) {
      this.credentialsRevision = Number(this.credentialsRevision || 0) + 1;
      this.credentials = old;
      this.kalshi.setCredentials(old || {});
      throw e;
    }
  }

  shadowEntryGate() {
    const gate=this.referenceSignalGate();
    if(!gate.allowed)return gate;
    if(this.db?.shadowArchitectureRequired===true && (this.db.shadowSchemaReady!==true || this.shadowSaintStats?.degraded))
      return {...gate,allowed:false,reason:'shadow_architecture_not_ready'};
    return {...gate,allowed:true,reason:'shadow_only',brokerOrderAuthority:false};
  }

  entryExecutionGate() {
    if(this.shuttingDown)return {allowed:false,reason:'shutdown_in_progress',liveReady:false};
    const opsReasons=this.operational?.entryReasons(this.settings,this.operationalQueues())||[];
    if(opsReasons.length)return {version:'HC2',allowed:false,reason:opsReasons[0],reasons:opsReasons,liveReady:false};
    if(this.db?.shadowArchitectureRequired===true && (!sameShadowScope(this.settings,this.shadowSaintStats?.lastSuccessScope)
      || !(this.shadowSaintStats?.lastSuccessAtMs>0) || Date.now()-this.shadowSaintStats.lastSuccessAtMs>60000
      || Date.now()<this.shadowSaintStats.lastSuccessAtMs))
      return {version:'APS2',allowed:false,reason:'virtual_parent_worker_not_fresh',liveReady:false};
    if(this.db?.shadowArchitectureRequired===true && (this.db.shadowSchemaReady!==true || this.shadowSaintStats?.degraded))
      return {version:'EMI1',allowed:false,reason:'shadow_architecture_not_ready',liveReady:false};
    const engineActive = this.settings?.engineActive === true;
    const mode = String(this.settings?.mode || 'SIMULATION').toUpperCase();
    if (!engineActive) return { version:'EMI1', allowed:false, reason:'engine_disabled', engineActive, mode, liveReady:false };
    if (mode === 'SIMULATION' && (this.simulationMutationGate?.blocked||this.simulationResetPending||this.simulationResetPromise)) return { version:'EMI1', allowed:false, reason:'simulation_reset_in_progress', engineActive, mode, liveReady:false };
    if (mode === 'SIMULATION') return { version:'EMI1', allowed:true, reason:'simulation', engineActive, mode, liveReady:false };
    if (mode !== 'LIVE') return { version:'EMI1', allowed:false, reason:'invalid_mode', engineActive, mode, liveReady:false };
    if (!env.allowLiveTrading) return { version:'EMI1', allowed:false, reason:'live_trading_disabled', engineActive, mode, liveReady:false };
    if (this.settings.liveArmed !== true) return { version:'EMI1', allowed:false, reason:'live_disarmed', engineActive, mode, liveReady:false };
    this.recomputeHealth();
    if (this.health.degraded) return { version:'EMI1', allowed:false, reason:'health_degraded', engineActive, mode, liveReady:false };
    return { version:'EMI1', allowed:true, reason:'live_ready', engineActive, mode, liveReady:true };
  }

  referenceSignalGate() {
    const engineActive = this.settings?.engineActive === true;
    const resetBlocked=this.settings?.mode==='SIMULATION'&&Boolean(this.simulationMutationGate?.blocked||this.simulationResetPending||this.simulationResetPromise);
    const overloaded=this.operational?.entryReasons({...this.settings,mode:'SIMULATION'},this.operationalQueues()).length>0||this.shuttingDown===true;
    return { version:'EMI1', allowed:engineActive&&!resetBlocked&&!overloaded, reason:!engineActive?'engine_disabled':resetBlocked?'simulation_reset_in_progress':overloaded?'operational_backpressure':'engine_active' };
  }

  // A qualified R17 WATCH has already passed the COMPLETE owner doctrine.
  // The global display-health composite and unrelated research/scan queues
  // have no new-BUY veto authority. This boundary still demands current LIVE
  // owner authority, native durability, authenticated broker account proof,
  // and successful fresh funded-position protection.
  goldSaintLiveAdmission({settings=this.settings,prospectiveArm=false}={}) {
    let unsafe=true;
    try{unsafe=this.operational?.sentinel?.unsafe?.()===true;}catch{unsafe=true;}
    // Missing optional watchdog returns false; a real watchdog exception must
    // never be silently accepted.
    if(!this.operational?.sentinel)unsafe=false;
    return qualifiedGoldSaintLiveAdmission({
      settings,prospectiveArm,running:this.running===true,
      stopping:this.shuttingDown===true,deploymentAllowed:env.allowLiveTrading===true,
      cloneBound:this.cloneIdentity?.deploymentBound===true,
      credentialsAvailable:Boolean(this.credentials),
      databaseAvailable:Boolean(this.db&&this.db.dbInterrupted!==true),
      accountProof:this.operational?.accountStatus?.(settings)||null,
      protectionOk:this.profitGuard?.protectionOk===true,
      lastProtectionAtMs:Number(this.health?.lastProtectionMs||0),
      protectionFreshMs:PROTECTION_FRESH_MS,
      fatalReason:this.operational?.fatal||null,watchdogUnsafe:unsafe,
    });
  }

  isGoldSaintLiveReady(){return this.goldSaintLiveAdmission().ok===true;}

  // Arming only tests actual LIVE execution invariants. The immediately
  // preceding authenticated test, broker ownership reconciliation and full
  // protection sweep must already have succeeded. A research/scan worker
  // cannot deny authorization for an authoritative downstream WATCH.
  liveArmHealthDenials(settings=this.settings) {
    // In SIM, report eligibility for a prospective LIVE transition rather
    // than treating SIM itself as a failed LIVE admission condition.
    const result=this.goldSaintLiveAdmission({settings:{...settings,mode:'LIVE'},prospectiveArm:true});
    return result.ok?[]:[result.reason];
  }

  // A bounded, non-blocking account refresh closes the gap after an expired
  // account proof without discarding the qualified durable WATCH. This is
  // NEVER an automatic LIVE arm or broker order, and honors pacing cooldowns.
  requestGoldSaintAccountRefresh(){
    if(this.settings?.mode!=='LIVE'||this.settings?.liveArmed!==true
      ||this.settings?.engineActive!==true||!this.running||this.shuttingDown
      ||this.operational?.accountStatus?.(this.settings)?.ok===true
      ||this.goldSaintAccountRefreshPromise)return false;
    const now=Date.now();
    if(now-Number(this.lastGoldSaintAccountRefreshAtMs||0)<15_000)return false;
    const pacing=this.kalshi?.localBalancePacingSnapshot?.()||{};
    if(pacing.fleetSafeActive===true || now-Number(pacing.last429AtMs||0)<15_000)return false;
    this.lastGoldSaintAccountRefreshAtMs=now;
    const task=Promise.resolve().then(()=>this.reconcileBroker())
      .then(ok=>{if(ok===true)this.r17?.onLiveAdmissionRestored?.();return ok;})
      .catch(error=>{this.health.lastGoldSaintAccountRefreshError=String(error?.message||error).slice(0,120);return false;})
      .finally(()=>{if(this.goldSaintAccountRefreshPromise===task)this.goldSaintAccountRefreshPromise=null;});
    this.goldSaintAccountRefreshPromise=task;return true;
  }

  isLiveReady() {
    this.recomputeHealth();
    return this.settings.mode === 'LIVE'
      && this.settings.liveArmed === true
      // Mode/arm alone never permits capital dispatch after Stop Engine.
      && this.settings.engineActive === true
      && env.allowLiveTrading
      && !this.health.degraded
      && !this.shuttingDown
      && !(this.operational?.entryReasons(this.settings,this.operationalQueues()).length);
  }

  isLiveReadyForQ17Recovery() {
    if(this.isLiveReady())return true;
    const s=this.settings;
    if(s?.mode!=='LIVE'||s.liveArmed!==true||s.engineActive!==true
      ||!env.allowLiveTrading||this.shuttingDown===true
      ||this.db?.dbInterrupted===true
      ||!this.operational?.hasRecentQ17OwnedBuyProof?.(s))return false;
    this.recomputeHealth();
    const h=this.health||{};
    if([h.restOk,h.websocketFresh,h.protectionOk,h.protectionFresh,h.goldenEyeOk,
        h.scannerFresh,h.shadowSchemaReady,h.shadowWorkerFresh,h.shadowWorkerOk,h.dbOk]
      .some(v=>v!==true))return false;
    // All independent fatal/worker/queue reasons remain in force. Only the
    // last healthy broker proof invalidated by THIS clone's exactly owned BUY
    // can be bridged for its original 30-second account-evidence lifetime.
    const reasons=this.operational.entryReasons(s,this.operationalQueues());
    return reasons.every(r=>r==='q17_owned_buy_in_flight');
  }

  deploymentAllowsLiveTrading() {
    return env.allowLiveTrading === true;
  }

  cancelLiveAutoRearm({ clearRequest=true }={}) {
    if (this.liveAutoRearmTimer) clearTimeout(this.liveAutoRearmTimer);
    this.liveAutoRearmTimer = null;
    if (clearRequest) this.startupLiveResumeRequested = false;
  }

  scheduleLiveAutoRearm(delayMs = LIVE_RESTART_REARM_RETRY_MS) {
    if (!this.running || !this.startupLiveResumeRequested || this.liveAutoRearmTimer || this.liveAutoRearmPromise) return false;
    const delay = Math.max(0, Number(delayMs) || 0);
    this.liveAutoRearmTimer = setTimeout(() => {
      this.liveAutoRearmTimer = null;
      if (!this.running || !this.startupLiveResumeRequested) return;
      const run = this.attemptLiveAutoRearm();
      this.liveAutoRearmPromise = run;
      void run.finally(() => {
        if (this.liveAutoRearmPromise === run) this.liveAutoRearmPromise = null;
        if (this.running && this.startupLiveResumeRequested) this.scheduleLiveAutoRearm(this.liveAutoRearmRetryMs||LIVE_RESTART_REARM_RETRY_MS);
      });
    }, delay);
    this.liveAutoRearmTimer.unref?.();
    return true;
  }

  attemptLiveAutoRearm() {
    const safetyRevision=this.runtimeSettingsSafetyRevision||0;
    return this.queueRuntimeSettingsMutation(()=>this.applyLiveAutoRearm(safetyRevision));
  }

  async applyLiveAutoRearm(safetyRevision) {
    if(safetyRevision!==(this.runtimeSettingsSafetyRevision||0))return false;
    if (!this.running || !this.startupLiveResumeRequested) return false;
    if (this.settings.mode !== 'LIVE') { this.cancelLiveAutoRearm(); return false; }
    if (!this.deploymentAllowsLiveTrading()) {
      this.settings = { ...this.settings, liveArmed:false };
      this.cancelLiveAutoRearm();
      return false;
    }
    if (this.settings.liveArmed === true) { this.cancelLiveAutoRearm(); return true; }

    try {
      // Re-run the exact safety classes required by manual LIVE arming. No
      // broker mutation is possible while liveArmed remains false.
      // A 429 cooldown must not be answered with another balance read. Wait.
      const pacing=this.kalshi?.localBalancePacingSnapshot?.()||{};
      const lastFail=this.kalshi?.lastRequestFailure||null;
      const balance429AtMs=Number(pacing.last429AtMs||0);
      if(liveResumeShouldDeferBrokerRead({
        fleetSafeActive:pacing.fleetSafeActive===true,
        lastFailureStatus:balance429AtMs>0?429:lastFail?.status,
        lastFailureEndpoint:balance429AtMs>0?'balance':lastFail?.endpoint,
        lastFailureAtMs:balance429AtMs>0?balance429AtMs:lastFail?.atMs
      })){
        this.liveAutoRearmRetryMs=15000;
        return false;
      }
      this.liveAutoRearmRetryMs=LIVE_RESTART_REARM_RETRY_MS;
      const tested=await this.testConnection();
      const reconciled = await this.reconcileBroker({balanceProof:{value:tested.balance,
        atMs:tested.balanceObservedAtMs,generation:this.operational?.accountGeneration||0,
        brokerGeneration:tested.balanceGeneration}});
      if (reconciled !== true) throw new Error('broker_reconciliation_not_clean');
      await this.runProtectionSweep('live_restart_rearm_check');
      this.recomputeHealth();

      const admission=this.goldSaintLiveAdmission({settings:{...this.settings,mode:'LIVE'},prospectiveArm:true});
      if(!admission.ok){
        const reason=admission.reason;
        if(reason!==this.liveAutoRearmLastReason){
          this.liveAutoRearmLastReason=reason;
          await this.db.audit?.('warning','live_restart_rearm_waiting',{release:RELEASE,reason,mode:this.settings.mode,allowLiveTrading:true}).catch(()=>{});
        }
        return false;
      }

      // Final race check: a concurrent operator switch to SIMULATION must win.
      if (!this.running || !this.startupLiveResumeRequested || this.settings.mode !== 'LIVE' || !this.deploymentAllowsLiveTrading()
        || safetyRevision!==(this.runtimeSettingsSafetyRevision||0)) return false;
      // The SQL admission/pre-dispatch fence reads persisted liveArmed. Restoring
      // only the in-memory arm would look ready but block every new LIVE entry.
      const committed=await this.persistRuntimeSettings({...this.settings,liveArmed:true},{safetyRevision,changedKeys:['liveArmed']});
      if(committed.superseded || !this.running || !this.startupLiveResumeRequested || this.settings.mode!=='LIVE' || !this.settings.liveArmed)return false;
      this.liveAutoRearmLastReason = null;
      this.cancelLiveAutoRearm();
      this.r17?.onLiveAdmissionRestored?.();
      this.invalidateStateSnapshot();
      // Re-evaluate current market state immediately after the safe arm is
      // restored instead of waiting for the normal five-minute scan cadence.
      this.requestScan();
      await this.db.audit?.('info','live_restart_rearm_restored',{
        release:RELEASE,mode:'LIVE',liveArmed:true,allowLiveTrading:true,
        reconciliationOk:this.health.reconciliationOk===true,protectionOk:this.health.protectionOk===true,
        protectionFresh:this.health.protectionFresh===true,websocketFresh:this.health.websocketFresh===true,
        scannerFresh:this.health.scannerFresh===true,
      }).catch(()=>{});
      return true;
    } catch (error) {
      this.settings = { ...this.settings, liveArmed:false };
      const reason = String(error?.message || error || 'live_restart_rearm_failed');
      if (reason !== this.liveAutoRearmLastReason) {
        this.liveAutoRearmLastReason = reason;
        await this.db.audit?.('warning','live_restart_rearm_waiting',{release:RELEASE,reason,mode:this.settings.mode,allowLiveTrading:true}).catch(()=>{});
      }
      return false;
    }
  }

  // All full-runtime writes share one queue. A card save, mode switch, reset,
  // engine control and restart rearm must never race stale whole-object saves.
  queueRuntimeSettingsMutation(action) {
    const prior=this.settingsMutationTail||Promise.resolve();
    const run=prior.catch(()=>{}).then(async()=>{
      // No whole-settings write may restore an old epoch after a lost reset
      // COMMIT acknowledgement. The durable receipt resolves it first.
      if(this.simulationResetPending)await this.reconcilePendingSimulationReset();
      return action();
    });
    this.settingsMutationTail=run.catch(()=>{});
    return run;
  }

  recordLiveArmTransition(reason,prior={},next={}){
    const entry={atMs:Date.now(),reason:String(reason||'unclassified').slice(0,80),
      bootId:this.runtimeBootId,fromMode:prior?.mode??null,toMode:next?.mode??null,
      fromArmed:prior?.liveArmed===true,toArmed:next?.liveArmed===true,
      fromActive:prior?.engineActive===true,toActive:next?.engineActive===true};
    this.liveArmTransitions??=[];
    this.liveArmTransitions.push(entry);
    if(this.liveArmTransitions.length>12)this.liveArmTransitions.splice(0,this.liveArmTransitions.length-12);
    return entry;
  }

  raiseRuntimeSafetyFence(patch,reason) {
    this.runtimeSettingsSafetyRevision=(this.runtimeSettingsSafetyRevision||0)+1;
    const priorScope=this.settings;
    this.settings={...this.settings,...patch};
    if(!sameShadowScope(priorScope,this.settings)){
      this.starlightRecoveryScopeRevision=(this.starlightRecoveryScopeRevision||0)+1;
      this.starlightRecoveryBootPending=true;
    }
    if(this.settings.mode!=='LIVE')this.settings.liveArmed=false;
    if(priorScope?.liveArmed!==this.settings.liveArmed || priorScope?.engineActive!==this.settings.engineActive
      ||priorScope?.mode!==this.settings.mode)
      this.recordLiveArmTransition(reason,priorScope,this.settings);
    // Snapshot only execution controls; normal operator card edits are retained.
    this.runtimeSettingsSafetyState={mode:this.settings.mode,liveArmed:this.settings.liveArmed===true,
      engineActive:this.settings.engineActive===true,resetTimestampMs:this.settings.resetTimestampMs??null,
      liveDashboardStartMs:this.settings.liveDashboardStartMs??null,simulationDashboardStartMs:this.settings.simulationDashboardStartMs??null};
    this.cancelLiveAutoRearm();
    this.haltNewEntries(reason);
    this.invalidateStateSnapshot();
    return this.runtimeSettingsSafetyRevision;
  }

  async persistRuntimeSettings(candidate,{safetyRevision=this.runtimeSettingsSafetyRevision||0,changedKeys=Object.keys(candidate)}={}) {
    let next={...candidate,liveArmed:candidate.mode==='LIVE'&&candidate.liveArmed===true},observed=safetyRevision;
    const initial=safetyRevision;
    try {
      // Urgent Stop/SIM/reset takes effect in memory immediately, even while an
      // earlier save is stalled. Before acknowledging, replace any stale durable
      // controls too; never publish the earlier armed/active/reset state again.
      for(let attempt=0;attempt<8;attempt++){
        if(observed!==(this.runtimeSettingsSafetyRevision||0)){
          next={...next,...this.runtimeSettingsSafetyState};
          next.liveArmed=next.mode==='LIVE'&&next.liveArmed===true;
          observed=this.runtimeSettingsSafetyRevision||0;
        }
        const committed=await this.db.saveSettings(next);
        if(observed!==(this.runtimeSettingsSafetyRevision||0))continue;
        if(typeof this.db.loadSettings!=='function')throw new Error('settings_persistence_readback_unavailable');
        const persisted=await this.db.loadSettings(freshInstallSettings(),{preserveRuntimeArm:true});
        if(observed!==(this.runtimeSettingsSafetyRevision||0))continue;
        // A mode or engine-control commit must verify the execution controls
        // plus the specific submitted fields, not every legacy/migration card
        // key. Whole-card comparisons could reject a valid arm because of an
        // unrelated normalized field, then shut down the trading engine.
        const verificationKeys=new Set([...changedKeys,'mode','liveArmed','engineActive',
          'resetTimestampMs','liveDashboardStartMs','simulationDashboardStartMs','systemName','ownerId']);
        for(const k of verificationKeys){
          const expected=next[k],actual=persisted?.[k];
          const matches=expected==null?actual==null:typeof expected==='number'
            ?actual!=null&&Number(actual)===expected:typeof expected==='boolean'?actual===expected
            :typeof expected==='object'?JSON.stringify(actual)===JSON.stringify(expected):String(actual??'')===String(expected);
          if(!matches)throw new Error(`settings_persistence_verification_failed:${k}`);
        }
        if(!sameShadowScope(this.settings,next)){
          this.starlightRecoveryScopeRevision=(this.starlightRecoveryScopeRevision||0)+1;
          this.starlightRecoveryBootPending=true;
        }
        const prior=this.settings;
        this.settings=next;
        if(prior?.liveArmed!==next.liveArmed ||prior?.mode!==next.mode||prior?.engineActive!==next.engineActive)
          this.recordLiveArmTransition('verified_runtime_settings_commit',prior,next);
        // A16: a window or card change must reconsider waiting candidates now.
        if(prior?.maxGameMinutes!==next.maxGameMinutes||prior?.minGameMinutes!==next.minGameMinutes
          ||prior?.regularSaintMaxGameMinutes!==next.regularSaintMaxGameMinutes){
          this.r17?.clockRefreshMemo?.clear?.();
          this.r17?.clockWaits?.clear?.();
          this.r17?.requestTick?.();
        }
        this.settingsPersistence={version:'APS2-SERIALIZED-RUNTIME-CONTROLS',lastVerifiedAtMs:Date.now(),
          lastRevision:Number(committed?.revision||0),lastCommittedAtMs:Number(committed?.changedAtMs||0),
          lastKeys:[...changedKeys],lastValues:Object.fromEntries(changedKeys.map(k=>[k,next[k]])),lastError:null};
        this.invalidateStateSnapshot();
        return {settings:next,superseded:initial!==observed};
      }
      throw new Error('runtime_controls_changing_during_save');
    } catch(error) {
      // An unknown commit must never leave memory armed or admitting new trades.
      // Best-effort durable disarm does not turn the failed operation into success.
      // A failed arm must fail CLOSED, but it must not switch off the engine
      // and leave SIMULATION unable to trade. Existing protective exits keep
      // running; LIVE new BUYs require persisted liveArmed=true.
      const staleEpoch=error?.code==='RUNTIME_SETTINGS_STALE_RESET_EPOCH'
        ||error?.message==='runtime_settings_stale_reset_epoch';
      if(staleEpoch){
        // A second process may have committed a reset while this process held
        // an older settings snapshot. Reject this enable, refresh knowledge,
        // and require a new explicit Start using the durable execution epoch.
        // Never retry a stale whole-object save, including as a disarm attempt.
        this.raiseRuntimeSafetyFence({engineActive:false,liveArmed:false},'runtime_settings_epoch_stale');
        const identity={systemName:this.settings.systemName,ownerId:this.settings.ownerId};
        try{
          const durable=await this.db.loadSettings(freshInstallSettings(),{preserveRuntimeArm:true});
          const epoch=Number(durable?.resetTimestampMs||0),currentEpoch=Number(this.settings.resetTimestampMs||0);
          if(durable?.systemName!==identity.systemName||durable?.ownerId!==identity.ownerId
            ||this.settings.systemName!==identity.systemName||this.settings.ownerId!==identity.ownerId
            ||!Number.isSafeInteger(epoch)||epoch<currentEpoch)
            throw new Error('runtime_settings_epoch_readback_scope_invalid');
          const next={...durable,engineActive:false,liveArmed:false};
          for(const key of ['liveDashboardStartMs','simulationDashboardStartMs'])
            if(Number(this.settings[key]||0)>Number(next[key]||0))next[key]=this.settings[key];
          this.raiseRuntimeSafetyFence(next,'runtime_settings_epoch_reconciled');
          this.settings=next;
          this.eventClockRuntime?.useScope?.(next);
          this.invalidateOperatorTelemetry?.();
          error.scopeReconciled=true;
        }catch(readbackError){
          error.scopeReadbackError=String(readbackError?.message||readbackError);
        }
      }else{
        this.raiseRuntimeSafetyFence({liveArmed:false},'runtime_settings_commit_failed');
        try {await this.db.saveSettings({...this.settings});}catch(disarmError){error.disarmError=String(disarmError?.message||disarmError);}
      }
      this.settingsPersistence={...(this.settingsPersistence||{}),version:'APS2-SERIALIZED-RUNTIME-CONTROLS',lastError:String(error?.message||error)};
      await Promise.resolve(this.db.audit?.('error','settings_persistence_verification_failed',{
        release:RELEASE,changedKeys,message:String(error?.message||error),disarmError:error.disarmError||null,
        scopeReconciled:error.scopeReconciled===true,scopeReadbackError:error.scopeReadbackError||null})).catch(()=>{});
      throw error;
    }
  }

  async setMode(mode, confirmation = '') {
    const m = typeof mode === 'string' ? mode.trim().toUpperCase() : '';
    // Unknown or missing mode must not silently become SIMULATION. That used
    // to be an unrequested safety-state mutation disguised as a valid command.
    if (m !== 'LIVE' && m !== 'SIMULATION') {
      await Promise.resolve(this.db?.audit?.('warning','live_mode_change_denied',{
        requestedMode:'INVALID',mode:this.settings?.mode,liveArmed:this.settings?.liveArmed===true,
        reason:'invalid_mode_request'
      })).catch(()=>{});
      throw new Error('invalid_mode_request');
    }
    const safetyRevision=m==='SIMULATION'
      ?this.raiseRuntimeSafetyFence({mode:'SIMULATION',liveArmed:false},'operator_simulation_mode')
      :(this.runtimeSettingsSafetyRevision||0);
    return this.queueRuntimeSettingsMutation(async()=>{
      if(m==='LIVE'){
        // These denials are inside the serialized action so they are recorded
        // by the common durable mode-denial audit path below.
        if(this.settings.mode==='LIVE'&&this.settings.liveArmed===true)throw new Error('live_already_armed');
        if(!env.allowLiveTrading)throw new Error('ALLOW_LIVE_TRADING is false');
        if(!this.cloneIdentity?.deploymentBound)throw new Error('clone_deployment_binding_required');
        // Arm only on this clone's independent identity, authoritative
        // broker proof, and unchanged LIVE safety checks below.
        if(confirmation!=='ENABLE LIVE TRADING')throw new Error('Type ENABLE LIVE TRADING to arm real trading');
        if(safetyRevision!==(this.runtimeSettingsSafetyRevision||0))throw new Error('live_arm_superseded_by_safety_control');
        // A successful LIVE arm must never masquerade as a running trading engine.
        // The operator must separately start the engine; no implicit start here.
        if(this.settings.engineActive!==true)throw new Error('Engine is stopped: start the engine before arming LIVE');
        const tested=await this.testConnection({authenticate:true});
        const prospectiveLiveScope={...this.settings,mode:'LIVE',liveArmed:false};
        const reconciled=await this.reconcileBroker({authorityMode:'LIVE',balanceProof:{value:tested.balance,
          atMs:tested.balanceObservedAtMs,generation:this.operational?.accountGeneration||0,
        brokerGeneration:tested.balanceGeneration}});
        if(reconciled!==true){
          const detail=this.health?.lastReconciliationReason||this.liveFinancialOrphans?.status||'reconciliation_not_clean';
          const err=new Error('broker_reconciliation_not_clean:'+detail);
          err.code='broker_reconciliation_not_clean';
          err.reconciliationReason=String(detail).slice(0,100);
          throw err;
        }
        await this.runProtectionSweep('live_arm_check');
        this.recomputeHealth();
        // A mode-switch is not committed yet: evaluate readiness against its
        // prepared LIVE scope rather than the stale SIM account-scope key.
        const denials=this.liveArmHealthDenials(prospectiveLiveScope);
        if(denials.length)throw new Error('live_arm_actual_execution_safety_denied:'+denials.join(','));
        if(safetyRevision!==(this.runtimeSettingsSafetyRevision||0))throw new Error('live_arm_superseded_by_safety_control');
      }
      // Reauthorizing the SAME LIVE mode after a safe restart must not hide
      // already-open positions by opening an unintended financial session.
      // A genuine SIMULATION -> LIVE transition still starts a new session.
      const startNewLiveReportingSession=m==='LIVE'&&this.settings.mode!=='LIVE';
      const liveDashboardStartMs=startNewLiveReportingSession
        ?Math.max(Date.now(),Number(this.settings.liveDashboardStartMs||0)+1):this.settings.liveDashboardStartMs;
      const committed=await this.persistRuntimeSettings({...this.settings,mode:m,liveArmed:m==='LIVE',liveOwnerAuthorized:m==='LIVE',liveDashboardStartMs},
        {safetyRevision,changedKeys:startNewLiveReportingSession?['mode','liveArmed','liveOwnerAuthorized','liveDashboardStartMs']:['mode','liveArmed','liveOwnerAuthorized']});
      if(m==='LIVE'&&committed.superseded)throw new Error('live_arm_superseded_by_safety_control');
      this.cancelLiveAutoRearm();
      this.health.lastLiveModeAttempt={atMs:Date.now(),requestedMode:m,result:'committed',
        mode:this.settings.mode,liveArmed:this.settings.liveArmed===true};
      if(m==='LIVE'){
        this.r17?.onLiveAdmissionRestored?.();
        this.requestScan();
        await Promise.resolve(this.db.audit?.('info','live_arm_committed',{
          mode:'LIVE',liveArmed:true,engineActive:this.settings.engineActive===true,
          liveDashboardStartMs:this.settings.liveDashboardStartMs,resetTimestampMs:this.settings.resetTimestampMs??null,
          allowLiveTrading:env.allowLiveTrading,revision:this.settingsPersistence?.lastRevision||0
        })).catch(()=>{});
      }
      return committed.settings;
    }).catch(async error=>{
      // The financial-ledger ZIP may omit the general audit table. Retain the
      // latest actual refusal on its already-exported health surface as well.
      const denialCode=String(error?.code||error?.message||'mode_change_denied').slice(0,180);
      const reconciliationSubreason=error?.code==='broker_reconciliation_not_clean'
        ?String(error?.reconciliationReason||this.health.lastReconciliationReason||'reconciliation_not_clean').slice(0,100)
        :null;
      this.health.lastLiveModeAttempt={atMs:Date.now(),requestedMode:m,result:'denied',
        mode:this.settings.mode,liveArmed:this.settings.liveArmed===true,
        reason:denialCode,reconciliationSubreason,
        brokerRequestFailure:error?.brokerFailure||null};
      await Promise.resolve(this.db.audit?.('warning','live_mode_change_denied',{
        requestedMode:m,mode:this.settings?.mode,liveArmed:this.settings?.liveArmed===true,
        engineActive:this.settings?.engineActive===true,
        reason:denialCode,reconciliationSubreason,
        brokerRequestFailure:error?.brokerFailure||null
      })).catch(()=>{});
      throw error;
    });
  }

  patchSettings(patch) {
    return this.queueRuntimeSettingsMutation(()=>this.applySettingsPatch(patch));
  }

  resetOperatorSettingsToFactory() {
    // Apply the current factory card and seal the migration flags in one write.
    // Sealing after the write means the next boot preserves this card instead of
    // re-running the one-time migration blocks that previously skipped or overwrote it.
    const patch = factoryOperatorSettingsPatch();
    for (const flag of SETTINGS_MIGRATION_FLAGS) patch[flag] = true;
    return this.patchSettings(patch);
  }

  async applySettingsPatch(patch) {
    const safetyRevision=this.runtimeSettingsSafetyRevision||0;
    if(Object.hasOwn(patch||{},'athenaExclamationStarlightTriggerCents')){
      const value=patch.athenaExclamationStarlightTriggerCents;
      if(value==null||value===''||typeof value==='boolean'||!athenaStarlightTriggerConfig({athenaExclamationStarlightTriggerCents:value}).valid)
        throw new RangeError('athenaExclamationStarlightTriggerCents must be an integer from 0 to 99');
    }
    const numeric = new Set(EDITABLE_NUMERIC_SETTINGS);
    const booleans = new Set(EDITABLE_BOOLEAN_SETTINGS);
    const allowed = new Set([...numeric, ...booleans, 'systemName', 'andromedaThunderWaveLevel', 'goldenSaints', 'factoryTradingProfile20261005Applied', 'athenaArrowCloneApplied', 'winningCard20261005Applied', 'card20261006Applied', 'card20261006SessionApplied', 'card20261007LiveApplied', 'card20261008Applied']);
    const unknown = Object.keys(patch || {}).filter((k) => !allowed.has(k));
    if (unknown.length) throw new Error(`Unknown or retired setting: ${unknown.join(', ')}`);

    let next = { ...this.settings };
    if(Object.hasOwn(patch,'goldenSaints'))next.goldenSaints=applyGoldenSaintCardPatch(this.settings.goldenSaints,patch.goldenSaints);
    for (const k of numeric) {
      if (!Object.hasOwn(patch, k)) continue;
      const raw=patch[k];
      if(raw==null||typeof raw==='boolean'||typeof raw==='object'||(typeof raw==='string'&&!raw.trim()))
        throw new TypeError(`${k} must be an explicit numeric value`);
      const v = Number(raw);
      if (!Number.isFinite(v)) throw new Error(`${k} must be numeric`);
      next[k] = v;
    }
    for (const k of booleans) {
      if (!Object.hasOwn(patch, k)) continue;
      const v = patch[k];
      if(typeof v!=='boolean'&&!/^(1|0|true|false|yes|no|on|off)$/i.test(String(v)))
        throw new TypeError(`${k} must be a boolean value`);
      next[k] = typeof v === 'boolean' ? v : /^(1|true|yes|on)$/i.test(String(v));
    }
    if (Object.hasOwn(patch, 'systemName')) {
      const v = String(patch.systemName || '').trim();
      if (!v) throw new Error('systemName cannot be empty');
      next.systemName = v;
    }
    if (Object.hasOwn(patch, 'andromedaThunderWaveLevel')) {
      const raw = String(patch.andromedaThunderWaveLevel || '').trim().toUpperCase();
      next.andromedaThunderWaveLevel = raw==='MID'||raw==='MEDIUM'?'MID':raw==='LOW'?'LOW':(raw==='OPEN'||raw==='ALL'||raw==='NONE'||raw==='CLEAR')?'OPEN':'HIGH';
    }
    // Migration flags are boolean seals. A deliberate factory reset clears them
    // so the next boot does not skip the factory overwrite.
    for (const flag of ['factoryTradingProfile20261005Applied','athenaArrowCloneApplied',
      'winningCard20261005Applied','card20261006Applied','card20261006SessionApplied',
      'card20261007LiveApplied','card20261008Applied']) {
      if (Object.hasOwn(patch, flag)) next[flag] = patch[flag] === true;
    }

    const price=(k)=>{if(next[k]<1||next[k]>99)throw new Error(`${k} must be between 1 and 99 cents`);};
    for(const k of ['pegasusMinPriceCents','pegasusMaxPriceCents','dragonMinSignalPriceCents','dragonMaxSignalPriceCents','phoenixMinPriceCents','phoenixMaxPriceCents','geminiMinPriceCents','geminiMaxPriceCents','momentumMinEntryCents','momentumMaxEntryCents','waveMinEntryCents','waveMaxEntryCents','recoveryMinEntryCents','recoveryMaxEntryCents','crashRecoveryMinEntryCents','crashRecoveryMaxEntryCents','scarletNeedleMinEntryCents','scarletNeedleMaxEntryCents','justiceArrowMinEntryCents','justiceArrowMaxEntryCents','athenaExclamationMinEntryCents','athenaExclamationMaxEntryCents','lightningPlasmaMinEntryCents','lightningPlasmaMaxEntryCents'])price(k);
    for(const [lo,hi,label] of [
      ['pegasusMinPriceCents','pegasusMaxPriceCents','Pegasus'],['dragonMinSignalPriceCents','dragonMaxSignalPriceCents','Dragon'],['phoenixMinPriceCents','phoenixMaxPriceCents','Phoenix'],
      ['crystalWallRecoveryMinEntryCents','crystalWallRecoveryMaxEntryCents','Crystal Wall Recovery'],
      ['momentumMinEntryCents','momentumMaxEntryCents','Great Horn'],['waveMinEntryCents','waveMaxEntryCents','Pegasus Ryu Sei Ken'],
      ['recoveryMinEntryCents','recoveryMaxEntryCents','Crystal Wall'],['crashRecoveryMinEntryCents','crashRecoveryMaxEntryCents','Starlight Extinction'],
      ['geminiMinPriceCents','geminiMaxPriceCents','Gemini'],['scarletNeedleMinEntryCents','scarletNeedleMaxEntryCents','Scarlet Needle'],['justiceArrowMinEntryCents','justiceArrowMaxEntryCents','Sagittarius Justice Arrow'],['athenaExclamationMinEntryCents','athenaExclamationMaxEntryCents','Athena Exclamation'],['lightningPlasmaMinEntryCents','lightningPlasmaMaxEntryCents','Lightning Plasma'],
    ])if(next[lo]>next[hi])throw new Error(`${label} minimum price cannot exceed maximum price`);
    if(next.pegasusDropCents<1||next.pegasusDropCents>99)throw new Error('pegasusDropCents must be between 1 and 99 cents');
    for(const k of ['pegasusReferenceStakeCents','dragonReferenceStakeCents','phoenixReferenceStakeCents','geminiReferenceStakeCents','momentumStakeCents','waveStakeCents','recoveryStakeCents','crashRecoveryStakeCents','scarletNeedleStakeCents','justiceArrowStakeCents','athenaExclamationStakeCents','lightningPlasmaFieldStakeCents','startingCapitalCents'])if(next[k]<=0)throw new Error(`${k} must be greater than zero`);
    if(next.scarletNeedleInfinityNetPerOriginalContractCents<0.01||next.scarletNeedleInfinityNetPerOriginalContractCents>99)throw new Error('scarletNeedleInfinityNetPerOriginalContractCents must be between 0.01 and 99 cents');
    for(const key of ['scarletNeedleMaxRepeats','lightningPlasmaMaxRepeats'])
      if(!Number.isInteger(next[key])||next[key]<0||next[key]>1)throw new RangeError(`${key} must be 0 or 1`);
    next.scarletNeedleMaxRepeats=Math.max(0,Math.min(SCARLET_NEEDLE.maximumConfigurableRepeats,Math.floor(Number(next.scarletNeedleMaxRepeats??SCARLET_NEEDLE.defaultMaxRepeats))));
    if(next.maxPositions<1||!Number.isInteger(next.maxPositions))throw new Error('maxPositions must be a positive integer');
    if(next.maxEntriesPerTrade<1||!Number.isInteger(next.maxEntriesPerTrade))throw new Error('maxEntriesPerTrade must be a positive integer');
    if(next.hunterCooldownMinutes<0)throw new Error('hunterCooldownMinutes cannot be negative');
    if(next.minGameMinutes<0||!Number.isInteger(next.minGameMinutes))throw new Error('minGameMinutes must be a non-negative integer');
    if(next.maxGameMinutes<0||!Number.isInteger(next.maxGameMinutes))throw new Error('maxGameMinutes must be a non-negative integer');
    if(next.maxGameMinutes>0&&next.maxGameMinutes<next.minGameMinutes)throw new Error('maxGameMinutes must be zero (disabled) or greater than or equal to minGameMinutes');
    if(next.regularSaintMaxGameMinutes!=null&&(!Number.isInteger(Number(next.regularSaintMaxGameMinutes))||Number(next.regularSaintMaxGameMinutes)<0))throw new Error('regularSaintMaxGameMinutes must be a non-negative integer or zero');
    if(Number(next.regularSaintMaxGameMinutes)>0&&Number(next.regularSaintMaxGameMinutes)<Number(next.minGameMinutes))throw new Error('regularSaintMaxGameMinutes must be zero or greater than or equal to minGameMinutes');
    if(next.eventCooldownMinutes<0)throw new Error('eventCooldownMinutes cannot be negative');
    if(next.maxSpreadCents<0||next.maxSpreadCents>99)throw new Error('maxSpreadCents must be between 0 and 99');
    if(!Number.isInteger(next.sagittariusArrowMaxSpreadCents)||next.sagittariusArrowMaxSpreadCents<0||next.sagittariusArrowMaxSpreadCents>99)
      throw new Error('sagittariusArrowMaxSpreadCents must be an integer from 0 to 99');
    if(!(next.sagittariusArrowMinEntryCents>0&&next.sagittariusArrowMaxEntryCents<100&&next.sagittariusArrowMinEntryCents<=next.sagittariusArrowMaxEntryCents))
      throw new Error('sagittariusArrowEntryBandInvalid');
    if(!Number.isSafeInteger(next.sagittariusArrowMultiply)||next.sagittariusArrowMultiply<1||next.sagittariusArrowMultiply>20)
      throw new Error('sagittariusArrowMultiply invalid');
    if(!(Number(next.sagittariusArrowAuroraDamageControlPercent)>0&&Number(next.sagittariusArrowAuroraDamageControlPercent)<=95))
      throw new Error('sagittariusArrowAuroraDamageControlPercent invalid');
    if(!Number.isInteger(next.scarletNeedleCapitalMaxSpreadCents)||next.scarletNeedleCapitalMaxSpreadCents<0||next.scarletNeedleCapitalMaxSpreadCents>99)
      throw new Error('scarletNeedleCapitalMaxSpreadCents must be an integer from 0 to 99');
    if(!(next.scarletNeedleCapitalMinEntryCents>0&&next.scarletNeedleCapitalMaxEntryCents<100&&next.scarletNeedleCapitalMinEntryCents<=next.scarletNeedleCapitalMaxEntryCents))
      throw new Error('scarletNeedleCapitalEntryBandInvalid');
    if(!Number.isSafeInteger(next.scarletNeedleCapitalMultiply)||next.scarletNeedleCapitalMultiply<1||next.scarletNeedleCapitalMultiply>20)
      throw new Error('scarletNeedleCapitalMultiply invalid');
    if(!(Number(next.scarletNeedleCapitalAuroraDamageControlPercent)>0&&Number(next.scarletNeedleCapitalAuroraDamageControlPercent)<=95))
      throw new Error('scarletNeedleCapitalAuroraDamageControlPercent invalid');
    if(!Number.isInteger(next.pegasusRyuSeiKenCapitalMaxSpreadCents)||next.pegasusRyuSeiKenCapitalMaxSpreadCents<0||next.pegasusRyuSeiKenCapitalMaxSpreadCents>99)
      throw new Error('pegasusRyuSeiKenCapitalMaxSpreadCents must be an integer from 0 to 99');
    if(!(next.pegasusRyuSeiKenCapitalMinEntryCents>0&&next.pegasusRyuSeiKenCapitalMaxEntryCents<100&&next.pegasusRyuSeiKenCapitalMinEntryCents<=next.pegasusRyuSeiKenCapitalMaxEntryCents))
      throw new Error('pegasusRyuSeiKenCapitalEntryBandInvalid');
    if(!Number.isSafeInteger(next.pegasusRyuSeiKenCapitalMultiply)||next.pegasusRyuSeiKenCapitalMultiply<1||next.pegasusRyuSeiKenCapitalMultiply>20)
      throw new Error('pegasusRyuSeiKenCapitalMultiply invalid');
    if(!(Number(next.pegasusRyuSeiKenCapitalAuroraDamageControlPercent)>0&&Number(next.pegasusRyuSeiKenCapitalAuroraDamageControlPercent)<=95))
      throw new Error('pegasusRyuSeiKenCapitalAuroraDamageControlPercent invalid');
    if(!Number.isInteger(next.greatHornMaxSpreadCents)||next.greatHornMaxSpreadCents<0||next.greatHornMaxSpreadCents>99)
      throw new Error('greatHornMaxSpreadCents must be an integer from 0 to 99');
    if(!Number.isInteger(next.crystalWallRecoveryMaxSpreadCents)||next.crystalWallRecoveryMaxSpreadCents<0||next.crystalWallRecoveryMaxSpreadCents>99)
      throw new Error('crystalWallRecoveryMaxSpreadCents must be an integer from 0 to 99');
    if(next.simFeeCents<0)throw new Error('simFeeCents cannot be negative');
    if(next.recoveryTrackingHours<=0)throw new Error('recoveryTrackingHours must be greater than zero');
    const confirmInt=(k,max=99)=>{const v=next[k];if(!Number.isInteger(v)||v<0||v>max)throw new Error(`${k} must be an integer from 0 to ${max}`);};
    confirmInt('crystalWallMinCrashCents');confirmInt('crystalWallMinReboundCents');confirmInt('crystalWallMinUpwardTicks',20);
    confirmInt('justiceArrowMinCrashCents');confirmInt('justiceArrowMinReboundCents');confirmInt('justiceArrowMinUpwardTicks',20);
    confirmInt('momentumHunterMinCrashCents');confirmInt('momentumHunterMinReboundCents');confirmInt('momentumHunterMinUpwardTicks',20);
    confirmInt('waveSurferMinCrashCents');confirmInt('waveSurferMinReboundCents');confirmInt('waveSurferMinUpwardTicks',20);
    confirmInt('crashRecoveryHunterMinCrashCents');confirmInt('crashRecoveryHunterMinReboundCents');confirmInt('crashRecoveryHunterMinUpwardTicks',20);
    confirmInt('scarletNeedleMinCrashCents');confirmInt('scarletNeedleMinReboundCents');confirmInt('scarletNeedleMinUpwardTicks',20);
    confirmInt('lightningPlasmaMinCrashCents');confirmInt('lightningPlasmaMinReboundCents');confirmInt('lightningPlasmaMinUpwardTicks',20);
    if(!(next.justiceArrowMinProfitNetPerOriginalContractCents>0)||next.justiceArrowMinProfitNetPerOriginalContractCents>99)throw new Error('justiceArrowMinProfitNetPerOriginalContractCents must be greater than zero and at most 99');
    if(next.atomicThunderGreenTriggerCents<1||next.atomicThunderGreenTriggerCents>99||!Number.isInteger(next.atomicThunderGreenTriggerCents))throw new Error('atomicThunderGreenTriggerCents must be an integer from 1 to 99');
    if(next.dragonMaxEpisode<1||!Number.isInteger(next.dragonMaxEpisode))throw new Error('dragonMaxEpisode must be a positive integer');
    if(next.infinityBreakMinNetPerOriginalContractCents<=0)throw new Error('infinityBreakMinNetPerOriginalContractCents must be greater than zero');
    if(next.infinityBreakRequiredConfirmations<1||!Number.isInteger(next.infinityBreakRequiredConfirmations))throw new Error('infinityBreakRequiredConfirmations must be a positive integer');
    if(next.infinityBreakMaximumBookAgeMs<100)throw new Error('infinityBreakMaximumBookAgeMs must be at least 100ms');
    if(next.infinityBreakConfirmationWindowMs<250)throw new Error('infinityBreakConfirmationWindowMs must be at least 250ms');
    if(next.auroraDamageControlPercent<1||next.auroraDamageControlPercent>95)throw new Error('auroraDamageControlPercent must be between 1 and 95 percent');
    if(next.lightningPlasmaMaxStrikes<1||!Number.isInteger(next.lightningPlasmaMaxStrikes))throw new Error('lightningPlasmaMaxStrikes must be a positive integer');

    // Reject invalid card edits before persistence. Silent clamping would save a
    // different strategy from the one the operator submitted and display.
    for(const key of numeric){
      const value=next[key];
      if(/Multiply$/.test(key)&&(!Number.isInteger(value)||value<1||value>20))
        throw new RangeError(`${key} must be an integer from 1 to 20`);
      if(/[aA]uroraDamageControlPercent$/.test(key)&&(!(value>=1)||value>95))
        throw new RangeError(`${key} must be between 1 and 95 percent`);
      if(/ObservationMinutes$/.test(key)&&(!Number.isInteger(value)||value<0||value>1000))
        throw new RangeError(`${key} must be an integer from 0 to 1000`);
      if(/MinProfitNetPerOriginalContractCents$/.test(key)&&(!(value>=0.01)||value>99))
        throw new RangeError(`${key} must be between 0.01 and 99 cents`);
    }
    confirmInt('athenaExclamationMinCrashCents');
    confirmInt('athenaExclamationMinReboundCents');
    confirmInt('athenaExclamationMinUpwardTicks',20);
    confirmInt('lightningPlasmaStarlightScaleInCents',50);

    const topologyKeys=['pegasusEnabled','dragonEnabled','phoenixEnabled','momentumHunterEnabled','waveSurferEnabled','recoveryHunterEnabled','crashRecoveryHunterEnabled','scarletNeedleEnabled','geminiEnabled','justiceArrowEnabled','athenaExclamationEnabled','lightningPlasmaEnabled','galacticExplosionEnabled'];
    const executionArm={mode:this.settings?.mode,liveArmed:this.settings?.liveArmed===true,liveOwnerAuthorized:this.settings?.liveOwnerAuthorized===true};
    next=preserveExecutionArm(executionArm, sanitizeRuntimeSettings(next));
    const topologyChanged=topologyKeys.some((k)=>Object.hasOwn(patch||{},k)&&this.settings?.[k]!==next[k]);
    const changedKeys=Object.keys(patch||{});
    const committed=await this.persistRuntimeSettings(next,{safetyRevision,changedKeys});
    next=committed.settings;
    if(Object.hasOwn(patch||{},'phoenixEnabled')&&next.phoenixEnabled!==true)this.phoenixCosmo?.clear?.();
    this.invalidateStateSnapshot();
    if(topologyChanged){
      // HF3 activation coordination: settings writes remain fast and durable,
      // while the scanner/priority sets are synchronised out-of-band. Multiple
      // one-by-one toggle changes collapse into one requested scan rather than
      // launching an entry storm inside the HTTP PATCH request.
      this.requestScan();
      queueMicrotask(()=>{
        void Promise.allSettled([this.refreshFeederPriorityTickers(),this.refreshRecoveryPriorityTickers()]).catch(()=>{});
        this.refreshCrashPriorityTickers();
      });
      if(typeof this.db.audit==='function')await this.db.audit('info','entry_topology_settings_changed',{release:RELEASE,changed:topologyKeys.filter((k)=>Object.hasOwn(patch||{},k)),galacticExplosionEnabled:next.galacticExplosionEnabled===true,pegasusEnabled:next.pegasusEnabled===true,dragonEnabled:next.dragonEnabled===true,momentumHunterEnabled:next.momentumHunterEnabled===true,waveSurferEnabled:next.waveSurferEnabled===true,recoveryHunterEnabled:next.recoveryHunterEnabled===true,crashRecoveryHunterEnabled:next.crashRecoveryHunterEnabled===true,scarletNeedleEnabled:next.scarletNeedleEnabled===true,geminiEnabled:next.geminiEnabled===true,justiceArrowEnabled:next.justiceArrowEnabled===true,athenaExclamationEnabled:next.athenaExclamationEnabled===true}).catch(()=>{});
    }
    return next;
  }

  haltNewEntries(reason='engine_stopped') {
    // Entry quote timers are not inside BoundedCoalescingQueue; invalidate them
    // alongside queued evaluations. Do not cancel exit/protection timers.
    for(const timer of this.athenaOpportunityTimers?.values?.()||[])clearTimeout(timer);
    this.athenaOpportunityTimers?.clear?.();
    if(this.r50AthenaWakeTimer)clearTimeout(this.r50AthenaWakeTimer);
    this.r50AthenaWakeTimer=null;this.r50AthenaWaits?.clear?.();
    this.ci1CloneWatches?.clear?.();
    this.ci1CloneInFlight?.clear?.();
    this.justiceArrowWatches?.clear?.();
    this.crystalWallWatches?.clear?.();
    this.entryEvaluationQueue?.clear?.();
    this.phoenixSignalQueue?.clear?.();
    // Invalidate same-epoch work synchronously. Keep the runtime's separate
    // intent reconciliation timer alive while entry admission is stopped.
    this.r17?.resetScope?.(this.settings,{force:true});
    return reason;
  }

  // A11: progress proof is observational and scoped to the current operator
  // generation. A green admission gate is not proof of any evaluated market.
  noteSimulationProgress(stage,key=this.operatorStateViewKey(),detail={}) {
    if(this.settings?.mode!=='SIMULATION'||key!==this.operatorStateViewKey())return;
    if(this.simProgress?.key!==key)this.simProgress={key,stages:{}};
    this.simProgress.sequence=Number(this.simProgress.sequence||0)+1;
    this.simProgress.stages[stage]={atMs:Date.now(),sequence:this.simProgress.sequence,...detail};
  }
  simulationProgressView(gate=this.referenceSignalGate()) {
    const p=this.simProgress?.key===this.operatorStateViewKey()?this.simProgress.stages:{};
    const evaluated=p.reference_evaluated,started=p.scan_started,failed=[p.scan_failed,p.reference_failed].filter(Boolean).sort((a,b)=>b.sequence-a.sequence)[0];
    const fresh=evaluated&&Date.now()-evaluated.atMs<=480_000;
    const state=!this.settings?.engineActive?'STOPPED':!gate.allowed?'BLOCKED':
      failed&&failed.sequence>=Math.max(evaluated?.sequence||0,started?.sequence||0)?'SCAN_FAILED':
      this.scanUrgent===true?'SCAN_REQUESTED':started&&started.sequence>(evaluated?.sequence||0)?'SCANNING':
      fresh?'REFERENCE_EVALUATED':evaluated?'REFERENCE_STALE':'AWAITING_SCAN';
    return {state,stages:{...p},gateReason:gate.reason,scanRequested:this.scanRequested===true,
      snapshotInFlight:!!this.scanSnapshotPromise,snapshotLastError:this.scanSnapshotLastError||null,
      processLifetimeSupersededScanWork:Number(this.supersededScanWorkCount||0),processLifetimeEntryContextUnavailable:Number(this.entryContextUnavailableCount||0),
      processLifetimeRecoveryContextUnavailable:Number(this.recoveryContextUnavailableCount||0)};
  }
  // SIM previously never reached the LIVE reconciliation recovery probe.
  // Retry independently of engineActive, reports, resets and broker access.
  scheduleDatabaseAvailabilityRecovery() {
    if(!this.running||this.shuttingDown||this.settings?.mode!=='SIMULATION'||this.db?.dbInterrupted!==true||typeof this.db.verifyAvailability!=='function'||this.simDatabaseRecoveryPromise)return false;
    const now=Date.now();
    if(now-Number(this.simDatabaseRecoveryAttemptAtMs||0)<10_000)return false;
    this.simDatabaseRecoveryAttemptAtMs=now;
    const database=this.db;
    let task;
    task=Promise.resolve().then(()=>database.verifyAvailability()).then(ok=>{
      if(ok!==true||database.dbInterrupted||database!==this.db||this.shuttingDown)return;
      if(this.cosmoAggregateRead)this.cosmoAggregateRead.nextAt=0;
      if(this.settings?.mode==='SIMULATION'&&this.settings.engineActive===true&&!this.simulationResetPending&&!this.simulationResetPromise&&!this.simulationMutationGate?.blocked)this.requestScan({urgent:true});
    }).catch(()=>{/* Database retains interruption and probe failure evidence. */}).finally(()=>{if(this.simDatabaseRecoveryPromise===task)this.simDatabaseRecoveryPromise=null;});
    this.simDatabaseRecoveryPromise=task;
    return true;
  }
  pollCosmoAggregate(settings={...this.settings}) {
    const key=cosmoBookKey(settings);
    this.cosmoAggregateRead??=new CosmoAggregateRead();
    if(this.simulationResetPromise||this.simulationResetPending||this.simulationMutationGate?.blocked||key!==cosmoBookKey(this.settings))
      return {aggregate:null,complete:false,hasValue:false,status:'PENDING',reason:'RESET_OR_SCOPE_PENDING'};
    if(!settings.systemName||!settings.ownerId||!['SIMULATION','LIVE'].includes(settings.mode)||typeof this.db?.conceptStatsAggregate!=='function')
      return {aggregate:null,complete:false,hasValue:false,status:'RETRYING',reason:'REPORT_SOURCE_UNAVAILABLE'};
    if(this.db.dbInterrupted===true){
      this.scheduleDatabaseAvailabilityRecovery();
      this.cosmoAggregateRead.useScope(key);
      // Do not present an old successful aggregate as current during an interruption.
      this.cosmoAggregateRead.failure='DB_INTERRUPTED';
      return this.cosmoAggregateRead.view(key);
    }
    const interruptionRevision=Number(this.db.dbInterruptionRevision||0);
    return this.cosmoAggregateRead.poll({key,
      // A12: the bounded independent DB reader owns admission. Main-pool
      // headroom must not starve this observation-only lane.
      isCurrent:()=>cosmoBookKey(this.settings)===key&&!this.shuttingDown&&this.db.dbInterrupted!==true&&Number(this.db.dbInterruptionRevision||0)===interruptionRevision&&!this.simulationResetPending&&!this.simulationResetPromise&&!this.simulationMutationGate?.blocked,
      read:()=>this.db.conceptStatsAggregate(settings.systemName,{ownerId:settings.ownerId,resetTimestampMs:settings.resetTimestampMs,mode:settings.mode})});
  }
  // Dedicated small, read-only report. GET does not await the financial
  // projection, scanner, SSE, a broker call, or a settings mutation.
  cosmoStatusView() {
    const settings={...this.settings},control=this.simulationControlView();
    const report=this.pollCosmoAggregate(settings);
    return {version:'A11-COSMO-STATUS-V1',generatedAtMs:Date.now(),control,
      settings:{systemName:settings.systemName,ownerId:settings.ownerId,mode:settings.mode,resetTimestampMs:settings.resetTimestampMs,
        ...Object.fromEntries(Object.entries(settings).filter(([k])=>/^(pegasus|dragon|phoenix|gemini)(Enabled|ReferenceStakeCents|MinPriceCents|MaxPriceCents|DropCents|MinSignalPriceCents|MaxSignalPriceCents|MaxEpisode)$/.test(k)))},
      conceptStats:report.aggregate?this.buildConceptStatsFromAggregate(report.aggregate).filter(x=>ACTIVE_FEEDER_CONCEPTS.has(x.name)):[],
      conceptAggregateComplete:report.complete===true,conceptAggregateHasValue:report.hasValue===true,
      conceptAggregateReport:{...report,aggregate:undefined,database:this.db?.cosmoReportPoolStatus?.()||null},
      entryPathConfiguration:{referenceSignalEvaluationActive:control.referenceGate.allowed,referenceSignalGateReason:control.referenceGate.reason},
      riskControls:{simulationResetInProgress:control.pending}};
  }

  simulationControlView() {
    const s=this.settings||{};
    const pending=Boolean(this.simulationResetPromise||this.simulationResetPending||this.simulationMutationGate?.blocked);
    return {release:RELEASE,bootId:this.runtimeBootId,systemName:s.systemName,ownerId:s.ownerId,mode:s.mode,
      resetTimestampMs:Number(s.resetTimestampMs||0),safetyRevision:Number(this.runtimeSettingsSafetyRevision||0),
      engineActive:s.engineActive===true,liveArmed:s.liveArmed===true,pending,resetInFlight:Boolean(this.simulationResetPromise||this.simulationMutationGate?.blocked),
      ready:this.running===true&&this.shuttingDown!==true&&Boolean(this.runtimeBootId&&s.systemName&&s.ownerId),
      referenceGate:this.referenceSignalGate(),scanRequested:this.scanRequested===true,
      progress:this.simulationProgressView(),
      database:{interrupted:this.db?.dbInterrupted===true,probeInFlight:!!(this.simDatabaseRecoveryPromise||this.db?.dbAvailabilityProbePromise),probeAttemptAtMs:Number(this.db?.dbAvailabilityProbeAtMs||0),lastRecoveredAtMs:Number(this.db?.dbRecoveredAtMs||0),failures:Number(this.db?.dbAvailabilityProbeFailures||0)},
      settingsVerifiedAtMs:Number(this.settingsPersistence?.lastVerifiedAtMs||0)};
  }

  assertSimulationControl(expected,{allowPending=false}={}) {
    const current=this.simulationControlView();
    if(!current.ready||current.mode!=='SIMULATION'||current.liveArmed||(!allowPending&&current.pending))throw new Error('simulation_control_not_ready');
    if(!expected||['bootId','systemName','ownerId','mode','resetTimestampMs','safetyRevision'].some(k=>expected[k]!==current[k]))throw new Error('simulation_control_scope_changed');
    return current;
  }

  // Dedicated SIM start; no financial snapshot and no LIVE authority. A
  // queued control rechecks scope *after* pending-reset reconciliation.
  async reconcileSimulationControl(expected) {
    this.assertSimulationControl(expected,{allowPending:true});
    if(this.simulationResetPromise||this.simulationMutationGate?.blocked)throw new Error('simulation_reset_still_running');
    // The existing serialized mutation lane resolves the original durable
    // reset receipt, or refuses if PostgreSQL cannot prove its outcome.
    await this.queueRuntimeSettingsMutation(async()=>{});
    return this.simulationControlView();
  }

  async resumeSimulation(expected) {
    const current=this.assertSimulationControl(expected);
    // A repeated Verify/Start is not a second start or a dedup reset. It is
    // an explicit coalesced scanner wake, not proof of a trade.
    if(current.engineActive){this.requestScan({urgent:true});return this.simulationControlView();}
    await this.setEngine(true,{expectedSimulationControl:expected});
    return this.simulationControlView();
  }

  async stopSimulationControl(expected) {
    this.assertSimulationControl(expected,{allowPending:true});
    await this.setEngine(false);
    return this.simulationControlView();
  }

  async resetSimulationControl(expected) {
    this.assertSimulationControl(expected);
    const archived=await this.resetSimulation({expectedSimulationControl:expected});
    const receipt=this.simulationResetReceipt,control=this.simulationControlView();
    if(!receipt||receipt.mode!=='SIMULATION'||receipt.ownerId!==expected.ownerId||receipt.systemName!==expected.systemName
      ||Number(receipt.fromEpoch)!==expected.resetTimestampMs||Number(receipt.toEpoch)!==control.resetTimestampMs
      ||control.pending||control.mode!=='SIMULATION'||control.engineActive||control.liveArmed)throw new Error('simulation_reset_receipt_unverified');
    return {control,receipt,archived};
  }

  scanSimulationControl(expected) {
    this.assertSimulationControl(expected);
    this.requestScan({urgent:true});
    return this.simulationControlView();
  }

  async setEngine(active,{expectedSimulationControl=null}={}) {
    if(typeof active!=='boolean')throw new Error('invalid_engine_active_request');
    const on=active;
    const safetyRevision=on?(this.runtimeSettingsSafetyRevision||0)
      :this.raiseRuntimeSafetyFence({engineActive:false,liveArmed:false},'engine_stopped');
    return this.queueRuntimeSettingsMutation(async()=>{
      if(on&&safetyRevision!==(this.runtimeSettingsSafetyRevision||0))throw new Error('engine_start_superseded_by_safety_control');
      if(on&&expectedSimulationControl)this.assertSimulationControl(expectedSimulationControl);
      const committed=await this.persistRuntimeSettings({...this.settings,engineActive:on,liveArmed:on&&this.settings.liveArmed===true},
        {safetyRevision,changedKeys:['engineActive','liveArmed']});
      if(on&&committed.superseded)throw new Error('engine_start_superseded_by_safety_control');
      if(on){
        // Quotes can arrive while stopped. Resume with fresh reference work,
        // not an unchanged-price suppression stamp or stopped-phase ignition.
        this.quoteWorkStamp?.clear?.();this.phoenixQuoteStamp?.clear?.();this.phoenixCosmo?.clear?.();
        this.r17?.resetScope?.(this.settings);
        this.r17?.start?.();
        this.r17?.requestTick?.();
        this.requestScan({urgent:true});
        // A17: Start must request a current-scope shadow sweep.
        void this.sweepShadowSaints().catch(()=>{});
      }
      await Promise.resolve(this.db.audit?.('info',on?'engine_started':'engine_stopped',
        {release:RELEASE,engineActive:this.settings.engineActive===true})).catch(()=>{});
      return committed.settings;
    });
  }

  requestScan({urgent=false}={}) {
    this.scanRequested=true;
    // Only explicit control wakes interrupt the fast phases. Internal
    // queue-defer signals retain their original pacing; no second scanner.
    if(urgent){
      this.scanUrgent=true;
      this.noteSimulationProgress('scan_requested');
    }
  }

  async resetDashboard() {
    // A display reset must not advance the execution/shadow/recovery epoch.
    // Existing LIVE positions and recovery watches continue under their original
    // trading identity. The preexisting Stop Engine behavior is retained.
    const reportingKey=this.settings.mode==='LIVE'?'liveDashboardStartMs':'simulationDashboardStartMs';
    const dashboardStartMs=Math.max(Date.now(),Number(this.settings[reportingKey]||0)+1);
    const safetyRevision=this.raiseRuntimeSafetyFence({[reportingKey]:dashboardStartMs,engineActive:false,liveArmed:false},'dashboard_reset');
    this.invalidateOperatorTelemetry();
    return this.queueRuntimeSettingsMutation(async()=>{
      const committed=await this.persistRuntimeSettings({...this.settings,engineActive:false,liveArmed:false},
        {safetyRevision,changedKeys:[reportingKey,'engineActive','liveArmed']});
      this.invalidateOperatorTelemetry();
      await Promise.resolve(this.db.audit?.('info','dashboard_reset_completed',
        {release:RELEASE,resetTimestampMs:this.settings.resetTimestampMs,dashboardStartMs:this.settings[reportingKey],
         mode:this.settings.mode,engineActive:false,liveArmed:false,recordsPreserved:true})).catch(()=>{});
      return committed.settings;
    });
  }

  applyCommittedSimulationReset(result) {
    const receipt=result?.receipt,next=result?.settings;
    if(result?.outcome!=='COMMITTED'||!receipt||next?.mode!=='SIMULATION'
      ||next.systemName!==this.settings.systemName||next.ownerId!==this.settings.ownerId
      ||Number(next.resetTimestampMs)!==Number(receipt.toEpoch)
      ||Number(receipt.toEpoch)<=Number(receipt.fromEpoch))throw new Error('simulation_reset_commit_invalid');
    // Preserve a Stop or reporting reset that arrived while COMMIT was in
    // flight. Never copy the old execution epoch from its safety snapshot.
    const current=this.settings,settings={...next,engineActive:false,liveArmed:false};
    for(const key of ['liveDashboardStartMs','simulationDashboardStartMs']){
      if(Number(current[key]||0)>Number(settings[key]||0))settings[key]=current[key];
    }
    const scopeChanged=!sameShadowScope(current,settings);
    this.settings=settings;
    // A17: a new epoch must not inherit old worker health or an old wake.
    if(scopeChanged){
      this.shadowPendingWake=false;
      this.shadowPendingWakeScope=null;
      this.shadowPendingCursor=null;
      this.shadowPendingCursorScope=null;
      if(this.shadowSaintStats){
        this.shadowSaintStats.lastSuccessScope=null;
        this.shadowSaintStats.lastSuccessAtMs=0;
        this.shadowSaintStats.degraded=false;
        this.shadowSaintStats.lastError=null;
      }
    }
    this.runtimeSettingsSafetyState={...this.runtimeSettingsSafetyState,mode:settings.mode,
      engineActive:false,liveArmed:false,resetTimestampMs:settings.resetTimestampMs,
      liveDashboardStartMs:settings.liveDashboardStartMs??null,
      simulationDashboardStartMs:settings.simulationDashboardStartMs??null};
    if(scopeChanged)this.starlightRecoveryScopeRevision=(this.starlightRecoveryScopeRevision||0)+1;
    this.starlightRecoveryBootPending=true;
    // Invalidate execution state only after the archive/epoch commit is known.
    // Learning, trackers, Athena memory, clock truth and LIVE protection remain.
    this.anotherDimensionOpenByTicker?.clear?.();
    this.anotherDimensionRecent?.clear?.();
    this.anotherDimensionRuntime?.clear?.();
    this.anotherDimensionSourcePeaks?.clear?.();
    this.geminiOpenAttemptBookMs?.clear?.();
    this.activeCosmosByTicker?.clear?.();
    this.feederPriorityTickers?.clear?.();
    this.quoteWorkStamp?.clear?.();this.phoenixQuoteStamp?.clear?.();
    this.phoenixCosmo?.clear?.();
    this.atomicThunderBolt?.useExecutionScope?.(settings);
    this.cosmoAggregateRead?.useScope(cosmoBookKey(settings));
    this.athenaDecisionMemo?.clear?.();
    this.refreshCrashPriorityTickers();
    this.haltNewEntries('simulation_reset_committed');
    this.ci1ConsumedEpisodes?.clear?.();
    this.starlightRecoveryWatches?.clear?.();
    this.starlightRecoveryInFlight?.clear?.();
    this.eventClockRuntime?.useScope?.(settings);
    const oldQuotes=new Set([...(this.lastScanMarkets||[]),...(this.market?.quotes?.values?.()||[])]);
    for(const q of oldQuotes){if(!q)continue;const event=String(q.eventTicker||q.ticker||'');
      q.gameClockState=restoreGameClockState(q.gameClockState,event)||{};
      q.gameStartTimeMs=isConfirmedGameClockState(q.gameClockState,event)?Number(q.gameClockState.startTimeMs):null;
    }
    this.r17?.resetScope?.(settings);
    this.settingsPersistence={version:'R38-ATOMIC-SIM-RESET',lastVerifiedAtMs:Date.now(),
      lastRevision:receipt.revision,lastCommittedAtMs:receipt.changedAtMs,
      lastKeys:['resetTimestampMs','engineActive','liveArmed'],
      lastValues:{resetTimestampMs:settings.resetTimestampMs,engineActive:false,liveArmed:false},lastError:null};
    this.simulationResetReceipt=receipt;
    this.invalidateStateSnapshot();
    this.invalidateOperatorTelemetry();
    return result.archivedEntries;
  }

  async reconcilePendingSimulationReset() {
    const request=this.simulationResetPending;if(!request)return null;
    const result=await this.db.reconcileSimulationReset(request);
    if(result?.outcome==='COMMITTED')this.applyCommittedSimulationReset(result);
    else if(result?.outcome!=='ROLLED_BACK')throw new Error('simulation_reset_outcome_unresolved');
    this.simulationResetPending=null;
    return result;
  }

  async resetSimulation({expectedSimulationControl=null}={}) {
    if(expectedSimulationControl)this.assertSimulationControl(expectedSimulationControl);
    if (this.settings.mode !== 'SIMULATION') throw new Error('Simulation reset is only allowed in SIMULATION mode');
    if(this.simulationResetPromise)return this.simulationResetPromise;
    const requestedSystem=this.settings.systemName,requestedOwner=this.settings.ownerId;
    const safetyRevision=this.raiseRuntimeSafetyFence({engineActive:false,liveArmed:false},'simulation_reset');
    const run=this.queueRuntimeSettingsMutation(async()=>{
      if(this.settings.mode!=='SIMULATION'||this.settings.systemName!==requestedSystem||this.settings.ownerId!==requestedOwner
        ||(expectedSimulationControl&&Number(this.settings.resetTimestampMs||0)!==expectedSimulationControl.resetTimestampMs))
        throw new Error('simulation_reset_scope_changed');
      // Persist the operator's Stop before the mutation boundary. A failed
      // reset then stays stopped after restart, with its old ledger/epoch intact.
      await this.persistRuntimeSettings({...this.settings,engineActive:false,liveArmed:false},
        {safetyRevision,changedKeys:['engineActive','liveArmed']});
      const before=this.simulationMutationGate.snapshot();
      try{
        await this.simulationMutationGate.blockAndDrain();
        const expectedEpoch=Number(this.settings.resetTimestampMs||0);
        const request={requestId:randomUUID(),systemName:requestedSystem,ownerId:requestedOwner,
          expectedEpoch,resetEpoch:Math.max(Date.now(),expectedEpoch+1),
          safetyRevision:this.runtimeSettingsSafetyRevision||0,
          readSafetyState:()=>({revision:this.runtimeSettingsSafetyRevision||0,settings:this.settings})};
        this.simulationResetPending=request;
        const result=await this.db.commitSimulationReset(request);
        const n=this.applyCommittedSimulationReset(result);
        this.simulationResetPending=null;
        await Promise.resolve(this.db.audit?.('info','simulation_reset_completed',
          {release:RELEASE,archivedEntries:n,resetReceipt:result.receipt,intelligencePreserved:true,
           trackersCleared:false,marketHistoriesCleared:false,athenaMemoryPreserved:true,
           atomicThunderHistoryPreserved:true,mutationGateBefore:before,
           mutationGateAtArchive:this.simulationMutationGate.snapshot()})).catch(()=>{});
        return n;
      }catch(error){
        if(error.resetOutcome==='ROLLED_BACK')this.simulationResetPending=null;
        // An unresolved request remains behind queueRuntimeSettingsMutation's
        // readback fence. It cannot be retried with a stale settings epoch.
        this.invalidateStateSnapshot();throw error;
      }finally{this.simulationMutationGate.release();}
    });
    this.simulationResetPromise=run;
    try{return await run;}finally{if(this.simulationResetPromise===run)this.simulationResetPromise=null;}
  }

  // R16: economic-only history has no authority over LIVE order admission.
  // The R15 path synchronously did multiple full broker history scans INSIDE
  // account readiness. On three clones that creates avoidable pacing stalls.
  // Schedule one bounded low-priority probe after a fresh, healthy account
  // proof instead. It cannot send BUY/SELL, alter settings, or reopen seats.
  scheduleHistoricalBrokerFlatRecovery(economicClosures=[],recordProbe=()=>{},knownOwned=[]) {
    const s=this.settings;
    if(this.shuttingDown||s?.mode!=='LIVE'||this.health?.reconciliationOk!==true
      ||this.historicalEconomicTimer||this.historicalEconomicInFlight
      ||this.resourceResearchDeferred===true
      ||typeof this.profitGuard?.reconcileBrokerSettledPosition!=='function')return false;
    const read=this.kalshi?.resourceSnapshot?.()?.reads||{};
    if(Number(read.pending||0)>1||Number(read.active||0)>2)return false;
    this.liveSettlementProbeAtMs||=new Map();
    const now=Date.now(),scope=scopeKey(s),credentials=Number(this.credentialsRevision||0);
    // Never queue broker-history IO behind a currently funded LIVE seat. The
    // protective SELL owns the broker mutation lane; financial-only backlog
    // must yield on the same market when genuine LIVE capital is exposed.
    const fundedOnTicker=new Set((Array.isArray(knownOwned)?knownOwned:[])
      .filter(e=>e?.mode==='LIVE'&&e.ownerId===s.ownerId
        &&['open','exit_pending','pending_recovery'].includes(e.status)
        &&Number(e.remainingCount)>0).map(e=>e.ticker));
    const candidates=(Array.isArray(economicClosures)?economicClosures:[])
      .filter(e=>e?.mode==='LIVE'&&e.systemName===s.systemName
        &&e.ownerId===s.ownerId&&e.status==='closed'&&!e.archived
        &&e.closeReason==='broker_zero_inventory_closed'
        &&e.postExitState?.brokerZeroInventoryClose?.economicClosure===false
        &&Number(e.remainingCount)===0)
      .filter(e=>!fundedOnTicker.has(e.ticker)
        &&!this.profitGuard?.tickerExitLocks?.has?.(e.ticker)
        &&String(this.market?.getQuote?.(e.ticker)?.status||'').toLowerCase()!=='active')
      .filter(e=>now-Number(this.liveSettlementProbeAtMs.get(e.ticker)||0)>=300_000)
      .sort((a,b)=>Number(this.liveSettlementProbeAtMs.get(a.ticker)||0)
        -Number(this.liveSettlementProbeAtMs.get(b.ticker)||0));
    const candidate=candidates[0];
    if(!candidate)return false;
    const timer=setTimeout(()=>{
      if(this.historicalEconomicTimer===timer)this.historicalEconomicTimer=null;
      if(this.shuttingDown||scopeKey(this.settings)!==scope
        ||Number(this.credentialsRevision||0)!==credentials
        ||this.health?.reconciliationOk!==true||this.resourceResearchDeferred===true)return;
      const currentRead=this.kalshi?.resourceSnapshot?.()?.reads||{};
      if(Number(currentRead.pending||0)>1||Number(currentRead.active||0)>2)return;
      // A different legal attack can open on this ticker while the delayed
      // finance-only task is queued. Re-read the local durable ownership; if
      // genuine LIVE exposure or a protective mutation exists, defer instead
      // of waiting behind that order's broker lock.
      const task=Promise.resolve().then(async()=>{
        if(this.profitGuard?.tickerExitLocks?.has?.(candidate.ticker))
          return {closed:false,skipped:'priority_live_broker_mutation'};
        const owned=await this.db.liveOpenHunterEntries(this.settings.ownerId,this.settings.systemName);
        if(owned.some(e=>e.ticker===candidate.ticker
          &&['open','exit_pending','pending_recovery'].includes(e.status)
          &&Number(e.remainingCount)>0))
          return {closed:false,skipped:'priority_live_funded_exposure'};
        if(scopeKey(this.settings)!==scope||this.shuttingDown
          ||Number(this.credentialsRevision||0)!==credentials||this.health?.reconciliationOk!==true)
          return {closed:false,skipped:'economic_probe_scope_changed'};
        this.liveSettlementProbeAtMs.set(candidate.ticker,Date.now());
        return this.profitGuard.reconcileBrokerSettledPosition(candidate);
      });
      this.historicalEconomicInFlight=task;
      void task.then(result=>{
        recordProbe(candidate,result?.closed?'verified_close':result?.skipped||result?.reason||'not_verified',
          Boolean(result?.closed),result||{});
      }).catch(error=>{
        recordProbe(candidate,'historical_broker_proof_failed');
        void Promise.resolve(this.db?.audit?.('warning','historical_broker_flat_recovery_failed',
          {ticker:candidate.ticker,reason:String(error?.message||error).slice(0,120)})).catch(()=>{});
      }).finally(()=>{if(this.historicalEconomicInFlight===task)this.historicalEconomicInFlight=null;});
    },1500);
    timer.unref?.();this.historicalEconomicTimer=timer;
    return true;
  }

  // Financial-only BOR1 rows are already closed and have no inventory or
  // pending collateral authority. Discover them on the existing optional
  // historical lane, not inside the authenticated account proof. One owner
  // per clone; failures never synthesize a green account or drop a durable row.
  queueHistoricalEconomicDiscovery(recordProbe,knownOwned) {
    const s=this.settings;
    if(this.shuttingDown||s?.mode!=='LIVE'||this.health?.reconciliationOk!==true
      ||this.historicalEconomicDiscoveryInFlight||this.historicalEconomicTimer
      ||this.historicalEconomicInFlight||this.resourceResearchDeferred===true
      ||typeof this.profitGuard?.reconcileBrokerSettledPosition!=='function')return false;
    if(typeof this.db?.liveUnresolvedBrokerFlatEntries!=='function'){
      this.historicalEconomicDiscoveryFailure=reconciliationFailureEvidence(
        Error('historical_broker_flat_reader_unavailable'),'historical_economics_discovery');
      return false;
    }
    const scope=scopeKey(s),credentials=Number(this.credentialsRevision||0);
    const stillEligible=()=>!this.shuttingDown&&scopeKey(this.settings)===scope
      &&Number(this.credentialsRevision||0)===credentials
      &&this.health?.reconciliationOk===true&&this.resourceResearchDeferred!==true;
    const task=Promise.resolve().then(async()=>{
      if(!stillEligible())return false;
      const read=this.kalshi?.resourceSnapshot?.()?.reads||{};
      if(Number(read.pending||0)>1||Number(read.active||0)>2)return false;
      const rows=await this.db.liveUnresolvedBrokerFlatEntries(s.ownerId,s.systemName);
      if(!stillEligible())return false;
      if(!Array.isArray(rows))throw Error('historical_broker_flat_reader_invalid');
      this.historicalEconomicDiscoveryFailure=null;
      return this.scheduleHistoricalBrokerFlatRecovery(rows,recordProbe,knownOwned);
    });
    this.historicalEconomicDiscoveryInFlight=task;
    void task.catch(error=>{
      this.historicalEconomicDiscoveryFailure=reconciliationFailureEvidence(error,'historical_economics_discovery');
    }).finally(()=>{if(this.historicalEconomicDiscoveryInFlight===task)this.historicalEconomicDiscoveryInFlight=null;});
    return true;
  }

  // This other finance-only lane already ran detached from reconciliation.
  // Do not launch overlapping copies when a prior accounting read is slow.
  queueBrokerFlatAttribution(){
    if(this.shuttingDown||this.brokerFlatAttributionInFlight
      ||typeof this.profitGuard?.reconcileBrokerFlatSettlements!=='function')return false;
    const scope=scopeKey(this.settings),credentials=Number(this.credentialsRevision||0);
    const task=Promise.resolve().then(()=>{
      if(this.shuttingDown||scopeKey(this.settings)!==scope
        ||Number(this.credentialsRevision||0)!==credentials)return null;
      return this.profitGuard.reconcileBrokerFlatSettlements();
    });
    this.brokerFlatAttributionInFlight=task;
    void task.catch(error=>{
      this.brokerFlatAttributionFailure=reconciliationFailureEvidence(error,'historical_economics_attribution');
    }).finally(()=>{if(this.brokerFlatAttributionInFlight===task)this.brokerFlatAttributionInFlight=null;});
    return true;
  }

  async _reconcileBroker({balanceProof=null,authorityMode=null}={}) {
    const originalCredentialsRevision=Number(this.credentialsRevision||0);
    // Q17-R9: a successful account proof must come from the authenticated
    // broker and owned durable positions; never return synthetic SIM green.
    // SIM -> LIVE arming requires the forthcoming LIVE account scope while
    // mode remains SIM and no capital order can yet be dispatched.
    const originalScope=structuredClone(this.settings);
    const requestedMode=authorityMode==='LIVE'?'LIVE':originalScope.mode;
    if(requestedMode!=='LIVE' || !env.allowLiveTrading){
      this.health.reconciliationOk=requestedMode==='SIMULATION';
      this.recomputeHealth();
      return requestedMode==='SIMULATION';
    }
    // A healthy 30-second authenticated account proof stays valid while its
    // replacement is IN FLIGHT. The previous implementation withdrew LIVE
    // entry authority on every normal refresh, even if the proof was current,
    // causing 5-20 second gaps during the same broker/DB reads. All mutation,
    // scope-change, expiry and error invalidations still fail closed through
    // OperationalMonitor.accountStatus + final broker/ledger fences.
    const reconciliationSettings={...originalScope,mode:requestedMode};
    const previouslyVerified=this.operational?.accountStatus?.(reconciliationSettings)?.ok===true;
    if(!previouslyVerified)this.health.reconciliationOk=false;
    this.recomputeHealth();
    if (!this.credentials) {
      this.operational?.invalidateAccount('credentials_unavailable');
      this.health.reconciliationOk = false;
      this.recomputeHealth();
      return this.health.reconciliationOk;
    }
    let accountStartedAtMs=Date.now();
    let accountGeneration=this.operational?.accountGeneration||0;
    const reusedProof=balanceProof&&balanceProof.value&&balanceProof.generation===accountGeneration
      &&balanceProof.brokerGeneration===this.kalshi?.balanceAuthorityGeneration
      &&Number.isFinite(balanceProof.atMs) && Date.now()-balanceProof.atMs>=0
      &&Date.now()-balanceProof.atMs<=3000;
    if(reusedProof)accountStartedAtMs=balanceProof.atMs;
    let reconciliationStage='database_availability';
    try {
      // Idle PostgreSQL connections may fail across a network outage. The
      // DB is not healthy again until BOTH the ledger and advisory-lock pools
      // independently answer a fresh probe. Never clear the flag on time alone.
      if(this.db?.dbInterrupted===true){
        if(typeof this.db.verifyAvailability!=='function')throw new Error('postgres_recovery_probe_unavailable');
        await this.db.verifyAvailability();
      }
      reconciliationStage='broker_portfolio_snapshot';
      const [initialPositions,accountOrders,initialBalance]=await Promise.all([
        this.kalshi.getPositions(),this.kalshi.getOpenOrders(),
        reusedProof?Promise.resolve(validateBalance(balanceProof.value)):this.kalshi.getBalance()]);
      let accountBalance=initialBalance;
      validateBalance(accountBalance);validateRestingOrders(accountOrders);
      let positions=initialPositions;
      let orders=accountOrders;
      this.brokerPositions = positions;
      this.health.brokerPositionsAtMs = Date.now();
      reconciliationStage='owned_inventory_read';
      let owned = await this.db.liveOpenHunterEntries(this.settings.ownerId,this.settings.systemName);
      // These funded LIVE rows were quarantined by earlier releases without
      // financial closure. Do not count them as active exposure or let them
      // disappear from the account's proof obligations.
      reconciliationStage='funded_orphan_read';
      if(typeof this.db.liveFundedOrphanEntries!=='function')
        throw Error('legacy_funded_orphan_reader_unavailable');
      let financialOrphans=await this.db.liveFundedOrphanEntries(this.settings.ownerId,this.settings.systemName);
      // Closed, financial-only BOR1 rows are discovered only after account
      // readiness, by the detached historical lane below. Funded obligations
      // and the authoritative broker/owner comparisons remain synchronous.


      // A verified broker settlement must be imported BEFORE account ownership
      // is judged. Otherwise an old exit_pending row blocks new LIVE entries
      // indefinitely even after its broker position has settled. This hook
      // neither issues orders nor grants account authority from missing data.
      reconciliationStage='active_settlement_reconciliation';
      const tickersWithBrokerInventory=new Set((positions||[])
        .filter(p=>Math.abs(brokerPositionCount(p))>1e-9)
        .map(p=>String(p.ticker??p.market_ticker??'')));
      const tickersWithRestingOrders=new Set((orders||[])
        .map(o=>String(o.ticker??o.market_ticker??'')));
      const ownedByTicker=new Map();
      for(const e of owned||[]){
        const list=ownedByTicker.get(e.ticker)||[];list.push(e);ownedByTicker.set(e.ticker,list);
      }
      let settledAny=false;
      let settlementProbesThisCycle=0;
      this.liveSettlementProbeAtMs||=new Map();
      // Export only bounded, non-secret reconciliation decisions. The previous
      // diagnostic ZIP omitted the reason that a broker-flat LIVE row was
      // not financially closed; record it without weakening account gates.
      const recordSettlementProbe=(candidate,reason,closed=false,result={})=>{
        const history=Array.isArray(this.liveSettlementProbeHistory)?this.liveSettlementProbeHistory:[];
        this.liveSettlementProbeHistory=[...history.slice(-11),{
          atMs:Date.now(),positionId:String(candidate?.id||''),
          ticker:String(candidate?.ticker||''),status:String(candidate?.status||''),
          closed:Boolean(closed),reason:String(reason||'not_verified').slice(0,90),
          // Names of invalid receipt fields only; never leak private broker data.
          proofDetail:typeof result.proofDetail==='string'?result.proofDetail.slice(0,80):null,
          proofEvidence:result.proofEvidence&&typeof result.proofEvidence==='object'
            ?Object.fromEntries(['receiptYesCount','receiptNoCount','receiptYesBasisCents',
              'receiptNoBasisCents','receiptRevenueCents','receiptFeeCents','ownedFillFeeCents','ownedBuyCount','ownedSellCount',
              'ownedBuyBasisCents','ownedSellProceedsCents','remainingCount','expectedNetRevenueCents',
              'expectedGrossRevenueCents','pairedReleaseCents','allocatedRevenueCents',
              'previouslyAllocatedRevenueCents'].map(key=>
              [key,typeof result.proofEvidence[key]==='number'&&Number.isFinite(result.proofEvidence[key])
                ?result.proofEvidence[key]:null])):null,
          settlementNormalization:result.settlementNormalization?.version==='LIVE-SETTLEMENT-NORMALIZATION-V2'
            ?{version:'LIVE-SETTLEMENT-NORMALIZATION-V2',
              inventoryRepresentation:['netted','paired_gross'].includes(result.settlementNormalization.inventoryRepresentation)
                ?result.settlementNormalization.inventoryRepresentation:null,
              revenueRepresentation:['net_remaining','gross_legs'].includes(result.settlementNormalization.revenueRepresentation)
                ?result.settlementNormalization.revenueRepresentation:null}:null,
          closedPositionIds:(result.closedIds||[]).slice(0,100),
          seatResults:(result.seatResults||[]).slice(-25),conflicts:(result.conflicts||[]).slice(-25),
        }];
      };
      // Oldest-probed market first: two noisy tickers must not starve every
      // later Multiply group. Exact SELL receipts are per-seat, even while a
      // sibling still has broker inventory or an outstanding order.
      // Orphan-only markets also need a read-only recovery opportunity; no
      // active position or new BUY/SELL is created by these candidate rows.
      // Only ACTIVE account obligations belong in the synchronous LIVE
      // readiness path. Closed financial-only history is scheduled separately.
      for(const e of financialOrphans){
        const group=ownedByTicker.get(e.ticker)||[];
        group.push(e);ownedByTicker.set(e.ticker,group);
      }
      const probeGroups=[...ownedByTicker].sort((a,b)=>
        Number(this.liveSettlementProbeAtMs.get(a[0])||0)-Number(this.liveSettlementProbeAtMs.get(b[0])||0));
      for(const [ticker,rows] of probeGroups){
        const candidate=rows.find(e=>e.systemName===this.settings.systemName
          &&e.mode==='LIVE'&&['exit_pending','open'].includes(e.status))
          ||rows.find(e=>e.systemName===this.settings.systemName&&e.mode==='LIVE'
          &&e.status==='reconciliation_orphaned')
          ||rows.find(e=>e.systemName===this.settings.systemName&&e.mode==='LIVE'
            &&e.status==='closed'&&e.closeReason==='broker_zero_inventory_closed'
            &&e.postExitState?.brokerZeroInventoryClose?.economicClosure===false);
        if(!candidate)continue;
        const exactPending=rows.some(e=>e.exitClientOrderId&&['open','exit_pending'].includes(e.status));
        if(!exactPending&&(tickersWithBrokerInventory.has(ticker)||tickersWithRestingOrders.has(ticker)))continue;
        const historicalEconomicOnly=candidate.status==='closed'
          &&candidate.closeReason==='broker_zero_inventory_closed';
        const lastProbe=Number(this.liveSettlementProbeAtMs.get(ticker)||0);
        // Active readback is limited to two cohorts per account cycle. The
        // expensive finance-only backlog never holds account readiness open.
        if(Date.now()-lastProbe<15_000)continue;
        if(settlementProbesThisCycle>=2)break;
        if(typeof this.profitGuard?.reconcileBrokerSettledPosition!=='function')continue;
        settlementProbesThisCycle++;
        this.liveSettlementProbeAtMs.set(ticker,Date.now());
        try{
          const result=await this.profitGuard.reconcileBrokerSettledPosition(candidate);
          recordSettlementProbe(candidate,result?.closed?'verified_close':
            result?.skipped||result?.reason||'not_verified',Boolean(result?.closed),result||{});
          if(result?.closed||result?.updated||result?.closedIds?.length)settledAny=true;
        }catch(error){
          recordSettlementProbe(candidate,'broker_reconciliation_exception');
          await this.db.audit('warning','live_broker_settlement_probe_failed',{
            ticker,reason:String(error?.message||error).slice(0,160)}).catch(()=>{});
        }
      }
      if(settledAny){
        // No stale snapshot can change LIVE health from blocked to green.
        // Both broker inventory/orders and the durable capital ledger must
        // agree AGAIN after applying an authenticated settlement receipt.
        reconciliationStage='post_settlement_inventory_read';
        [positions,orders,owned,financialOrphans]=await Promise.all([
          this.kalshi.getPositions(),this.kalshi.getOpenOrders(),
          this.db.liveOpenHunterEntries(this.settings.ownerId,this.settings.systemName),
          this.db.liveFundedOrphanEntries(this.settings.ownerId,this.settings.systemName),
        ]);
        validateRestingOrders(orders);
        this.brokerPositions=positions;this.health.brokerPositionsAtMs=Date.now();
      }

      const summarize=(positionRows,ownedRows)=>{
        const byTicker=new Map();
        for(const p of positionRows||[]){
          const t=p.ticker||p.market_ticker;
          const qty=brokerPositionCount(p);
          if(t)byTicker.set(t,(byTicker.get(t)||0)+qty);
        }
        let ok=true;
        const invalidOwned=[];
        const requiredByTicker=new Map();
        const entriesByTicker=new Map();
        for(const e of ownedRows||[]){
          const disposition=q17LiveOwnedPositionDisposition(e);
          if(!disposition.ok){
            ok=false;
            invalidOwned.push({ticker:String(e.ticker||''),reason:String(disposition.reason||'owned_position_unverified')});
            continue;
          }
          // A durable pending BUY has no authoritative inventory yet. Its
          // collateral remains reserved by the entry-scoped admission fence;
          // do not interpret it as a missing funded contract on this ticker.
          if(!disposition.requiresInventory)continue;
          const required=Math.max(0,Number(disposition.inventoryCount??e.remainingCount??e.count??0));
          requiredByTicker.set(e.ticker,(requiredByTicker.get(e.ticker)||0)+required);
          if(!entriesByTicker.has(e.ticker))entriesByTicker.set(e.ticker,[]);
          entriesByTicker.get(e.ticker).push(e);
        }
        const shortages=[];
        for(const [ticker,required] of requiredByTicker){
          const broker=byTicker.get(ticker)||0;
          if(broker+1e-6<required){ok=false;shortages.push({ticker,required,broker,entries:entriesByTicker.get(ticker)||[]});}
        }
        return{ok,byTicker,requiredByTicker,shortages,invalidOwned};
      };

      reconciliationStage='owned_inventory_comparison';
      let summary=summarize(positions,owned);
      if(summary.shortages.length&&typeof this.profitGuard?.reconcileBrokerOwnershipShortfall==='function'){
        reconciliationStage='ownership_shortfall_recovery';
        if(typeof this.profitGuard.withTickerExitLockQueued!=='function'
          ||typeof this.kalshi?.getPositions!=='function'
          ||typeof this.db?.liveOpenHunterEntries!=='function')
          throw Error('broker_ownership_recovery_authority_unavailable');
        const recoveryScope=scopeKey(originalScope);
        const assertRecoveryScope=()=>{
          if(scopeKey(this.settings)!==recoveryScope)
            throw Error('broker_ownership_recovery_scope_changed');
          if(Number(this.credentialsRevision||0)!==originalCredentialsRevision)
            throw Error('broker_ownership_recovery_credentials_changed');
        };
        const readRecoveryAuthority=async()=>{
          assertRecoveryScope();
          const [currentPositions,currentOwned]=await Promise.all([
            this.kalshi.getPositions(),
            this.db.liveOpenHunterEntries(originalScope.ownerId,originalScope.systemName)]);
          assertRecoveryScope();
          if(!Array.isArray(currentPositions)||!Array.isArray(currentOwned)
            ||currentPositions.some(p=>{
              const ticker=p?.ticker??p?.market_ticker;
              const quantity=p?.position_fp??p?.position??p?.market_position;
              return typeof ticker!=='string'||!ticker.trim()||ticker!==ticker.trim()
                ||!['number','string'].includes(typeof quantity)||String(quantity).trim()===''
                ||!Number.isFinite(Number(quantity));
            })
            ||currentOwned.some(e=>!e||e.ownerId!==originalScope.ownerId
              ||e.systemName!==originalScope.systemName||e.mode!=='LIVE'
              ||typeof e.id!=='string'||!e.id||typeof e.ticker!=='string'
              ||!e.ticker.trim()||e.ticker!==e.ticker.trim()))
            throw Error('broker_ownership_recovery_authority_invalid');
          const currentSummary=summarize(currentPositions,currentOwned);
          if(currentSummary.invalidOwned.length)
            throw Error('broker_ownership_recovery_owned_invalid');
          return {positions:currentPositions,owned:currentOwned,summary:currentSummary};
        };
        for(const shortage of summary.shortages){
          assertRecoveryScope();
          let out;
          try{
            // Only this external account caller owns the lane here. Exit and
            // settlement callers already hold it and must not reacquire it.
            out=await this.profitGuard.withTickerExitLockQueued(shortage.ticker,async()=>{
              let current=await readRecoveryAuthority();
              const stillMissing=current.summary.shortages.find(x=>x.ticker===shortage.ticker);
              if(stillMissing){
                assertRecoveryScope();
                const repaired=await this.profitGuard.reconcileBrokerOwnershipShortfall({
                  ticker:stillMissing.ticker,brokerCount:stillMissing.broker,entries:stillMissing.entries,
                  assertAccountRecoveryAuthority:assertRecoveryScope});
                assertRecoveryScope();
                if(repaired?.recovered||repaired?.quarantined)current=await readRecoveryAuthority();
              }
              return {...current,authorityRefreshed:true};
            });
            assertRecoveryScope();
            // A refused lock never ran the callback and cannot authorize an
            // account result from the old broker-zero/owned snapshot.
            if(out?.authorityRefreshed!==true)
              throw Error('broker_ownership_recovery_lock_unavailable');
          }catch(error){
            await this.db.audit('error','live_broker_ownership_recovery_error',{ticker:shortage.ticker,message:String(error?.message||error),policyRevision:BROKER_OWNERSHIP_RECONCILIATION.policyRevision}).catch(()=>{});
            throw error;
          }
          // A vanished shortage is still new authority. Propagate it even
          // when no repair ran, so account health cannot reuse the old hole.
          positions=out.positions;owned=out.owned;summary=out.summary;
          this.brokerPositions=positions;this.health.brokerPositionsAtMs=Date.now();
        }
      }
      // Lane C. Historical settlement attribution. Never a trading gate and
      // never awaited on the LIVE authorization path. A slow backfill must
      // not delay arming, balance, or protective exits.
      this.queueBrokerFlatAttribution();

      // Settlement or an ownership repair changes both authorities. Refresh then.
      // Elapsed time alone must not trigger a second full account fetch: that
      // doubled the read and stretched reconciliation past 9 seconds.
      if(settledAny){
        reconciliationStage='post_settlement_account_read';
        accountStartedAtMs=Date.now();
        accountGeneration=this.operational?.accountGeneration||0;
        [positions,orders,accountBalance,owned,financialOrphans]=await Promise.all([
          this.kalshi.getPositions(),this.kalshi.getOpenOrders(),this.kalshi.getBalance(),
          this.db.liveOpenHunterEntries(this.settings.ownerId,this.settings.systemName),
          this.db.liveFundedOrphanEntries(this.settings.ownerId,this.settings.systemName)]);
        validateBalance(accountBalance);validateRestingOrders(orders);
        this.brokerPositions=positions;this.health.brokerPositionsAtMs=Date.now();summary=summarize(positions,owned);
      }

      reconciliationStage='final_ownership_and_account_proof';
      if(summary.shortages.length){
        await this.db.audit('error','live_broker_ownership_reconciliation_unresolved',{policyRevision:BROKER_OWNERSHIP_RECONCILIATION.policyRevision,shortages:summary.shortages.map((x)=>({ticker:x.ticker,brokerCount:x.broker,ownedRemaining:x.required,ownedRows:x.entries.length}))}).catch(()=>{});
      }
      const gaps=brokerLedgerGaps(positions,owned);
      const shared=sharedAccountBook({systemId:this.settings.ownerId||this.settings.systemName,positions,owned});
      this.brokerLedgerGaps={...gaps,untracked:shared.ignoredOtherSystem,ignoredOtherSystem:shared.ignoredOtherSystem,quarantineOwn:shared.quarantineOwn,ownTradable:shared.ownTradable,continueTrading:shared.continueTrading};
      const gapKey=JSON.stringify(shared.ignoredOtherSystem||[]);
      if(gapKey!==this.brokerLedgerGapKey){
        this.brokerLedgerGapKey=gapKey;
        if(shared.ignoredOtherSystem.length)await this.db.audit('info','shared_account_other_system_ignored',{policyRevision:BROKER_OWNERSHIP_RECONCILIATION.policyRevision,ignored:shared.ignoredOtherSystem}).catch(()=>{});
      }
      // Other-system contracts are visible and ignored. They do not fail this box.
      // An own-row hole is quarantined by the shortfall path; it does not claim the other box.
      // HC1: only a genuinely clean owner-wide broker/ledger comparison can
      // authorize new LIVE exposure. Other-system surplus was deliberately
      // excluded from summary.ok already; pending local orders and unresolved
      // own shortages must never turn GREEN just because quarantineOwn is [].
      // Until actual broker-backed financial closure, legacy funded
      // quarantines are an outstanding account discrepancy, not permission to
      // resume fresh capital entries.
      // Other clone broker orders are classified exclusively from authenticated
      // exact order identity and this installation's own durable ledger.
      const orderIssues=ownOrderIssues(orders,owned,{localTag:this.cloneIdentity?.tag});
      const ownClaimedTickers=[...new Set((owned||[])
        .filter(e=>q17LiveOwnedPositionDisposition(e)?.requiresInventory===true)
        .map(e=>String(e.ticker||'')).filter(Boolean))];
      const arming=liveArmingReconciliationDecision({
        baseReconciliationOk:summary.ok===true,
        invalidOwned:summary.invalidOwned||[],
        financialOrphans,positions,orders,
        shortages:summary.shortages||[],orderIssues,
        scopeChanged:scopeKey(this.settings)!==scopeKey(originalScope),
        generationChanged:(this.operational?.accountGeneration||0)!==accountGeneration
          ||Number(this.credentialsRevision||0)!==originalCredentialsRevision,
        ownClaimedTickers,
      });
      // The arming decision is the authority for new LIVE admission.
      // summary.ok may be false solely because of broker-flat historical
      // rows; those are non-blocking once the decision has classified them.
      // Genuine exposure, shortages, conflicts, and drift still return
      // arming.ok false and keep the account closed.
      summary.ok=arming.ok===true;
      summary.armingReason=arming.reason;
      // Preserve the exact owner-disposition sub-reasons without logging
      // broker payloads or raw ownership identifiers. The earlier release
      // dropped this forensic evidence behind one generic boolean.
      this.health.lastReconciliationDetails={
        version:'R17-R6-RECONCILIATION-DETAILS-1',
        invalidOwnedCount:Number(arming.invalidOwnedCount||0),
        invalidOwnedReasons:Array.isArray(arming.invalidOwnedReasons)
          ?arming.invalidOwnedReasons.slice(0,8):[],
        shortageCount:Number(arming.shortageCount||summary.shortages.length||0),
        unknownRestingOrders:Number(orderIssues.unknownOnOwned||0),
        ownershipConflicts:Number(orderIssues.ownershipConflicts||0),
        flatOrphanCount:Number(arming.flatOrphanCount||0),
        activeOrphanCount:Array.isArray(arming.activeOrphanTickers)
          ?arming.activeOrphanTickers.length:0,
        scopeChanged:scopeKey(this.settings)!==scopeKey(originalScope),
        generationChanged:(this.operational?.accountGeneration||0)!==accountGeneration
          ||Number(this.credentialsRevision||0)!==originalCredentialsRevision,
      };
      this.liveFinancialOrphans={count:financialOrphans.length,
        tickers:[...new Set(financialOrphans.map(e=>e.ticker))].slice(0,20),
        activeOrphanTickers:arming.activeOrphanTickers||[],
        flatOrphanCount:arming.flatOrphanCount||0,
        status:summary.ok?(financialOrphans.length?'unsettled_historical_broker_flat_obligations':'none'):'requires_verified_broker_closure'};
      // Resting own orders and unidentified orders on an owned ticker require
      // reconciliation, not additional entries. Known other-system inventory
      // keeps the original shared-account ownership semantics.
      // Exact known owned resting orders are still reserved in their ledger
      // rows. A known order does not contaminate unrelated market admission.
      // Unidentified/conflicting resting orders remain hard failures.
      // An in-flight exact broker mutation is not itself a failed account
      // reconciliation: its client ID and collateral remain durable. However,
      // any account-generation change *during* this snapshot still invalidates
      // the proof above, and final BUY admission rechecks the broker shard.
      // Credential replacement/rollback is an account identity change even
      // when the ledger is empty and the usual inventory-generation exception
      // applies. Never commit a proof assembled across that identity change.
      if(Number(this.credentialsRevision||0)!==originalCredentialsRevision)
        throw Error('broker_reconciliation_credentials_changed');
      this.balance=accountBalance;
      // A fully validated authenticated reconciliation also proves REST
      // transport readiness. No redundant extra balance GET is necessary.
      this.health.restOk=true;
      this.health.lastRestOkMs=Date.now();
      const accountFailReason=!summary.ok?(arming.reason||'reconciliation_not_clean'):null;
      this.operational?.setAccount({settings:reconciliationSettings,startedAtMs:accountStartedAtMs,
        ok:summary.ok,reason:accountFailReason,balance:accountBalance,orders,ownIssues:orderIssues});
      this.health.reconciliationOk=summary.ok === true;
      this.health.lastReconciliationReason=accountFailReason;
      this.recomputeHealth();
      // Financial recovery is intentionally NOT awaited. A slow or missing
      // archival endpoint cannot make an otherwise healthy LIVE clone choke.
      if(summary.ok===true){
        this.queueHistoricalEconomicDiscovery(recordSettlementProbe,owned);
        if(this.settings?.mode==='LIVE'&&this.settings?.liveArmed===true)this.r17?.onLiveAdmissionRestored?.();
      }
      return summary.ok;
    } catch (e) {
      // Preserve the exact failing stage independently of later market GETs.
      // Keep the original fail-closed account invalidation and thrown error.
      this.lastReconciliationException=reconciliationFailureEvidence(e,reconciliationStage);
      this.health.lastReconciliationReason='broker_reconciliation_failed';
      this.operational?.invalidateAccount('broker_reconciliation_failed');
      this.health.reconciliationOk = false;
      this.recomputeHealth();
      throw e;
    }
  }

  reconcileBroker(options={}) {
    const requestedMode=options?.authorityMode==='LIVE'?'LIVE':this.settings?.mode;
    if (this.reconcilePromise) {
      // A SIM-scope reconciliation must never satisfy a prospective LIVE
      // authorization. Wait once for its owner, then run the LIVE scope.
      if (this.reconcilePromiseScope===requestedMode)return this.reconcilePromise;
      return this.reconcilePromise.then(()=>this.reconcileBroker(options),()=>this.reconcileBroker(options));
    }
    this.reconcilePromiseScope=requestedMode;
    const p = this._reconcileBroker(options).finally(() => {
      if (this.reconcilePromise === p) {this.reconcilePromise = null;this.reconcilePromiseScope=null;}
    });
    this.reconcilePromise = p;
    return p;
  }

  // The operator epoch and safety revision are captured before I/O, not
  // re-derived at the next stage. A superseded scan may not lend old work to
  // a new trading epoch. Protection/reconciliation have independent workers.
  scanScopeCurrent(expected){
    if(expected===this.operatorStateViewKey())return true;
    this.supersededScanWorkCount=Number(this.supersededScanWorkCount||0)+1;
    if(this.settings?.engineActive===true&&!this.simulationResetPromise&&!this.simulationResetPending&&!this.simulationMutationGate?.blocked)
      this.requestScan({urgent:true});
    return false;
  }

  mergeTrackerClock(q,stored){
    const event=String(q?.eventTicker||q?.ticker||'');
    // Legacy persisted trackers may contain a raw entryAuthorized=true.
    // Only the current runtime and existing fresh quote are live evidence.
    const state=expireGameClockAuthorization(latestSameEventClockState(event,
      this.currentGameClockState(event),q?.gameClockState,restoreGameClockState(stored,event)),event,Date.now());
    q.gameClockState=state||{};
    q.gameStartTimeMs=isConfirmedGameClockState(state,event)?Number(state.startTimeMs):null;
    return state;
  }

  async persistTrackers(markets, additionalRequiredTickers = [], expectedScope=this.operatorStateViewKey()) {
    const current=()=>this.scanScopeCurrent(expectedScope),systemName=this.settings.systemName;
    if(!current())return new Map();
    // Production GCA2 persists event-clock truth in its dedicated table, so the
    // full tracker-history JSON is unnecessary here. Legacy test adapters that
    // lack gameClockStates keep the old fallback semantics on a bounded set.
    const oldRows = typeof this.db?.gameClockStates==='function'?[]:await this.db.trackers(this.settings.systemName,100);
    const entered = new Set(await this.openMemoryPriorityTickers());
    if(!current())return new Map();
    const recoveryRequired = new Set((additionalRequiredTickers || []).map(String).filter(Boolean));
    const requiredTickers = new Set([...entered, ...recoveryRequired]);
    const bands = [];
    if (this.settings.pegasusEnabled) bands.push([this.settings.pegasusMinPriceCents, this.settings.pegasusMaxPriceCents]);
    if (this.settings.dragonEnabled) bands.push([this.settings.dragonMinSignalPriceCents, this.settings.dragonMaxSignalPriceCents]);
    if (this.settings.waveSurferEnabled) bands.push([this.settings.waveMinEntryCents, this.settings.waveMaxEntryCents]);
    if (this.settings.momentumHunterEnabled) bands.push([this.settings.momentumMinEntryCents ?? MOMENTUM.minEntryCents, this.settings.momentumMaxEntryCents ?? MOMENTUM.maxEntryCents]);
    if (this.settings.geminiEnabled) bands.push([this.settings.geminiMinPriceCents ?? MOMENTUM.minEntryCents, this.settings.geminiMaxPriceCents ?? MOMENTUM.maxEntryCents]);
    if (this.settings.recoveryHunterEnabled) bands.push([this.settings.recoveryMinEntryCents ?? RECOVERY.minEntryCents, this.settings.recoveryMaxEntryCents ?? RECOVERY.maxEntryCents]);
    if (this.settings.crashRecoveryHunterEnabled) bands.push([this.settings.crashRecoveryMinEntryCents, this.settings.crashRecoveryMaxEntryCents]);
    // RC5.1-02: active Athena band is a ranking priority, not merely another
    // legacy band. Athena-band candidates outrank legacy-only midpoint
    // matches so the enabled capital card cannot be starved. Side-aware:
    // NO-side uses noAsk (or 100-yesBid), YES uses yesAsk.
    const aMin = Number(this.settings.athenaExclamationMinEntryCents);
    const aMax = Number(this.settings.athenaExclamationMaxEntryCents);
    const athenaOn = this.settings.athenaExclamationEnabled !== false
      && Number.isFinite(aMin) && Number.isFinite(aMax) && aMax >= aMin;
    const sideAsk = q => {
      if (String(q?.side || 'YES').toUpperCase() === 'NO')
        return Number(q?.noAsk ?? (100 - Number(q?.yesBid || 0)));
      return Number(q?.yesAsk);
    };
    const inAthena = q => athenaOn && Number.isFinite(sideAsk(q)) && sideAsk(q) >= aMin && sideAsk(q) <= aMax;
    const inBand = (ask) => bands.some(([min,max]) => Number.isFinite(Number(ask)) && ask >= min && ask <= max);
    const distance = (ask) => bands.length ? Math.min(...bands.map(([min,max]) => Math.abs(ask - ((min + max) / 2)))) : 0;
    const now = Date.now();
    // Open entries are safety-critical and must never fall out of the clock
    // authority set merely because the discovery list/top-50 tracker ranking
    // changed. Merge current cached quotes for every open ticker, then retain
    // all of those required rows plus the best non-entered observation rows.
    const candidatesByTicker = new Map((markets || []).map((q) => [q.ticker, q]));
    for(const q of markets||[])this.recordTradingFunnelStage({candidateId:`market:${q.ticker}`,ticker:q.ticker,eventTicker:q.eventTicker||q.ticker,stage:'market_discovered',status:'observed'});
    for (const ticker of requiredTickers) {
      if (candidatesByTicker.has(ticker)) continue;
      const cached = this.market?.getQuote?.(ticker);
      if (cached) candidatesByTicker.set(ticker, cached);
    }
    const ranked = [...candidatesByTicker.values()].sort((a, b) => {
      const ae = requiredTickers.has(a.ticker) ? 0 : 1;
      const be = requiredTickers.has(b.ticker) ? 0 : 1;
      if (ae !== be) return ae - be;
      const aAth = inAthena(a) ? 0 : 1;
      const bAth = inAthena(b) ? 0 : 1;
      if (aAth !== bAth) return aAth - bAth;
      const ab = inBand(sideAsk(a)) ? 0 : 1;
      const bb = inBand(sideAsk(b)) ? 0 : 1;
      if (ab !== bb) return ab - bb;
      return distance(sideAsk(a)) - distance(sideAsk(b));
    });
    const required = ranked.filter((q) => requiredTickers.has(q.ticker));
    // R29: reserve at most six existing tracker slots for near-scheduled
    // pregame scouts; otherwise the previous price/activity ranking would
    // discard them before GameClockAuthority could learn the negative status.
    // Funded/watch priority remains first. This is observation, not entry.
    const clockScouts=ranked.filter(q=>!requiredTickers.has(q.ticker)
      &&q.clockProbeOnly===true).slice(0,Math.min(6,Math.max(0,50-required.length)));
    // RC5.3: retain per-ticker observation debt across scanner cohorts. A
    // modulo cursor over each changing eighty-row cohort can alias the fifty
    // tracker slots (640 candidates previously left 240 permanently unseen).
    // Current Athena-side priority has a reserved observation share; all
    // remaining candidates still receive bounded fair service. No trading
    // eligibility, owner setting or required capital/recovery row is changed.
    const optionalPool = ranked.filter(q=>!requiredTickers.has(q.ticker) && q.clockProbeOnly!==true);
    const slots = Math.max(0, 50 - required.length - clockScouts.length);
    const debt=this.trackerObservationDebt||(this.trackerObservationDebt=new Map());
    let serial=Number(this.trackerObservationSerial||0);
    const observedTickers=new Set(optionalPool.map(q=>q.ticker));
    for(const q of optionalPool){
      if(!debt.has(q.ticker))debt.set(q.ticker,{turn:++serial,lastSeenAtMs:now,closeTimeMs:Number(q.closeTimeMs)||0});
      else {const d=debt.get(q.ticker);d.lastSeenAtMs=now;d.closeTimeMs=Number(q.closeTimeMs)||d.closeTimeMs;}
    }
    for(const [ticker,d] of debt)if(!observedTickers.has(ticker)
      &&(d.closeTimeMs>0&&d.closeTimeMs<=now||now-d.lastSeenAtMs>6*60*60_000))debt.delete(ticker);
    const ordered=optionalPool.slice().sort((a,b)=>debt.get(a.ticker).turn-debt.get(b.ticker).turn);
    const active=ordered.filter(inAthena),hasOther=active.length<ordered.length;
    const reserve=Math.min(16,slots,active.length,Math.max(0,slots-(hasOther?1:0)));
    const optional=active.slice(0,reserve),picked=new Set(optional.map(q=>q.ticker));
    for(const q of ordered){if(optional.length>=slots)break;if(!picked.has(q.ticker)){optional.push(q);picked.add(q.ticker);}}
    for(const q of optional)debt.get(q.ticker).turn=++serial;
    this.trackerObservationSerial=serial;
    this.trackerFairStats={version:'R50-TRACKER-FAIR-1',eligible:optionalPool.length,slots,
      selected:optional.length,required:required.length,clockScouts:clockScouts.length,
      reservedAthena:reserve,retainedCandidateDebt:debt.size,capacityBlocked:slots===0&&optionalPool.length>0,
      candidateVisitBound:slots?Math.ceil(optionalPool.length/Math.max(1,slots-reserve)):null};
    const selected = [...required, ...clockScouts, ...optional];
    const keep = new Set([...requiredTickers, ...selected.map((q) => q.ticker)]);

    // Discovery/live classification is deliberately broad and remains useful
    // for feeders. GCA1 is a separate authority plane for exposure-creating
    // Hunters, so compute broad status first and then resolve one shared,
    // persisted event clock for every sibling market in the selected set.
    for (const q of selected) {
      const status = computeLiveStatus({
        tradeCount: q.recentTrades, yesBid: q.yesBid, yesAsk: q.yesAsk,
        prevYesBid: q.prevYesBid || 0, prevYesAsk: q.prevYesAsk || 0,
        occurrenceTimeMs: q.occurrenceTimeMs, closeTimeMs: q.closeTimeMs,
        volume24h: q.volume24h, now,
      });
      q.liveStatus = status;
    }

    if (!this.gameClock) {
      this.gameClock = new GameClockAuthority({
        kalshi: this.kalshi || {},
        audit: (event, data) => this.db.audit?.('info', event, data) || Promise.resolve(),
      });
    }
    let eventTickers = [...new Set(selected.map((q) => q.eventTicker || q.ticker).filter(Boolean))];
    let priorClockStates = new Map();
    if (typeof this.db.gameClockStates === 'function') {
      priorClockStates = await this.db.gameClockStates(this.settings.systemName, eventTickers);
    } else {
      // Test/backward-compatible projection only. R17 production uses the
      // dedicated event authority table so tracker pruning cannot erase truth.
      for (const row of oldRows) {
        const event = row.event_ticker || row.ticker;
        if (!priorClockStates.has(event) && row.game_clock_state?.version === GAME_CLOCK_AUTHORITY.version) {
          priorClockStates.set(event, restoreGameClockState(row.game_clock_state,event));
        }
      }
    }
    if(!current())return new Map();
    const metadataIdentityKnowledge=await this.prepareMetadataIdentityKnowledge(selected,priorClockStates);
    if(!current())return new Map();
    const reboundEvents=[...new Set(selected.map(q=>q.eventTicker||q.ticker).filter(Boolean))];
    const newEvents=reboundEvents.filter(event=>!eventTickers.includes(event));
    if(newEvents.length&&typeof this.db.gameClockStates==='function'){
      for(const [event,state] of await this.db.gameClockStates(this.settings.systemName,newEvents))priorClockStates.set(event,state);
    }
    if(!current())return new Map();
    eventTickers=reboundEvents;
    // Resolve the authority plane for the full selected observation set so the
    // first official live observation is captured near real game start, not
    // only after a feeder later becomes attractive. Expensive PBP fallback is
    // reserved for already-open exposure-chain tickers; normal candidates use
    // the lighter milestone + live-data path. Endpoint calls are cached and
    // bounded in KalshiClient, so optional enrichment cannot dominate a scan.
    const clockRecoveryPhase=state=>['LIVE_START_UNKNOWN','CONFLICT'].includes(state?.phase);
    const gameStatsEventTickers = new Set(selected.filter(q=>{
      const event=q.eventTicker||q.ticker;
      const prior=latestSameEventClockState(event,this.currentGameClockState(event),priorClockStates.get(event),q.gameClockState);
      return entered.has(q.ticker)||clockRecoveryPhase(prior);
    }).map(q=>q.eventTicker||q.ticker));
    const clockRows=await mapLimit(eventTickers,GAME_CLOCK_AUTHORITY.maxConcurrency,async eventTicker=>{
      if(!current())return [eventTicker,null];
      const state=await this.resolveClockForEvent(eventTicker,selected.filter(q=>(q.eventTicker||q.ticker)===eventTicker),{
        priorState:priorClockStates.get(eventTicker),allowGameStats:gameStatsEventTickers.has(eventTicker),forceFresh:false,metadataIdentityKnowledge});
      return [eventTicker,state||priorClockStates.get(eventTicker)||null];
    });
    if(!current())return new Map();
    const clockStates=new Map(clockRows);
    // A corrected ticker may now belong to B while its old A event still has
    // the shared metadata denial. Retire only that cause using B's durable
    // binding receipt, then obtain A's own sporting proof in this same scan.
    metadataIdentityKnowledge.push(...clockStates.values());
    const bindingReceipts=metadataIdentityKnowledge.flatMap(metadataBindingReceipts);
    const retired=eventTickers.filter(event=>{
      const state=clockStates.get(event),next=applyMetadataBindingResolutions(state,event,bindingReceipts);
      return state?.clockConflict?.kinds?.includes('event_metadata_identity_conflict')
        &&!next?.clockConflict?.kinds?.includes('event_metadata_identity_conflict');
    });
    await mapLimit(retired,GAME_CLOCK_AUTHORITY.maxConcurrency,async event=>{
      if(!current())return;
      const state=await this.resolveClockForEvent(event,selected.filter(q=>(q.eventTicker||q.ticker)===event),{
        priorState:clockStates.get(event),allowGameStats:true,forceFresh:false,metadataIdentityKnowledge});
      if(state)clockStates.set(event,state);
    });
    if(!current())return new Map();
    this.market?.observeClockScoutSchedules?.(this.gameClock?.seriesMilestoneCache,Date.now());
    // Noncritical, strictly bounded (max two series per FIVE-MINUTE full
    // scan) public provider-milestone enrichment for quiet discovery candidates.
    // Never await it on an entry/exit/DB/broker safety critical path.
    this.scheduleClockScoutHintWarming?.();

    const trackerRows=[];
    for (const q of selected) {
      const event = q.eventTicker || q.ticker;
      const state=expireGameClockAuthorization(latestSameEventClockState(event,this.currentGameClockState(event),q.gameClockState,clockStates.get(event)),event,Date.now());
      q.gameClockState=state||{};
      q.gameStartTimeMs=isConfirmedGameClockState(state,event)?Number(state.startTimeMs):null;
      trackerRows.push({q,history:this.market.getHistory(q.ticker),conceptsFired:[],
        phase:entered.has(q.ticker)?'entered':recoveryRequired.has(q.ticker)?'recovery':'tracking'});
    }
    if(!current())return new Map();
    if(typeof this.db.upsertTrackers==='function')await this.db.upsertTrackers(systemName,trackerRows);
    else for(const row of trackerRows){if(!current())return new Map();await this.db.upsertTracker(systemName,row.q,row.history,row.conceptsFired,row.phase);}
    if(!current())return new Map();
    await this.db.deleteStaleTrackers(systemName, [...keep]);
    if (current()&&typeof this.db.pruneGameClockStates === 'function') {
      await this.db.pruneGameClockStates(systemName, now - 14 * 24 * 60 * 60 * 1000).catch(() => {});
    }
    if(!current())return new Map();
    const trackers=await this.db.trackers(systemName,2000);
    return current()?new Map(trackers.map(x=>[x.ticker,x])):new Map();
  }

  // R32: R31 cached schedule hints for only already-observed active
  // series. Production: SGT-2 had 140 hint entries but ZERO matched any quiet
  // pregame scout. Learn the quiet series via no more than TWO existing
  // public milestone series queries per FULL discovery scan, independent of
  // trading/balance/protection; never create an order or authorize kickoff.
  scheduleClockScoutHintWarming(){
    if(this.shuttingDown===true||this.clockScoutWarmPromise)return false;
    const cache=this.gameClock?.seriesMilestoneCache;
    const get=this.gameClock?.seriesMilestonesForSeries?.bind(this.gameClock);
    const sources=Array.isArray(this.market?.pregameScoutCandidateSeries)
      ?this.market.pregameScoutCandidateSeries.slice(0,80):[];
    if(!(cache instanceof Map)||!get||!sources.length)return false;
    const now=Date.now(),cursor=Number(this.clockScoutWarmCursor||0)%sources.length;
    const chosen=[];let visited=0;
    for(let i=0;i<sources.length&&chosen.length<2;i++){
      const series=String(sources[(cursor+i)%sources.length]||'');
      visited++;
      if(!series)continue;
      const age=now-Number(cache.get(series)?.observedAtMs||0);
      // An empty/error provider response is also evidence: never hammer
      // stale/failing series every scan. Fresh rows revalidate naturally
      // through the normal GameClock lookup if needed.
      if(cache.has(series)&&age>=-2000&&age<20*60_000)continue;
      chosen.push(series);
    }
    this.clockScoutWarmCursor=(cursor+visited)%sources.length;
    const metrics=this.market.pregameScoutScheduleWarmStats||
      (this.market.pregameScoutScheduleWarmStats={attempted:0,completed:0,errors:0,rows:0,lastCompletedAtMs:0});
    metrics.seriesCandidates=sources.length;
    if(!chosen.length)return false;
    metrics.attempted+=chosen.length;
    const task=Promise.allSettled(chosen.map(series=>get(series))).then(results=>{
      for(const item of results){
        if(item.status==='fulfilled'){
          metrics.completed++;
          if(item.value?.error)metrics.errors++;
          metrics.rows+=Array.isArray(item.value?.rows)?item.value.rows.length:0;
        }else metrics.errors++;
      }
      metrics.lastCompletedAtMs=Date.now();
      if(this.shuttingDown!==true)
        this.market?.observeClockScoutSchedules?.(cache,Date.now());
    }).catch(()=>{metrics.errors++;}).finally(()=>{
      if(this.clockScoutWarmPromise===task)this.clockScoutWarmPromise=null;
    });
    this.clockScoutWarmPromise=task;
    return true;
  }

  clockRuntime(){
    this.eventClockRuntime ||= new EventClockRuntime();
    this.eventClockRuntime.useScope(this.settings);
    return this.eventClockRuntime;
  }

  currentGameClockState(eventTicker){return this.clockRuntime().current(String(eventTicker));}

  publishGameClockState(eventTicker,state,quotes=[]){
    if(!state||String(state.eventTicker)!==String(eventTicker))return null;
    const related=[],seen=new Set(),add=q=>{
      if(!q||seen.has(q)||String(q.eventTicker||q.ticker)!==String(eventTicker))return;
      seen.add(q);related.push(q);
    };
    for(const q of quotes)add(q);
    for(const q of this.lastScanMarkets||[])add(q);
    for(const q of this.market?.quotes?.values?.()||[])add(q);
    for(const q of quotes)add(this.market?.getQuote?.(q.ticker));
    const runtime=this.clockRuntime();
    state=expireGameClockAuthorization(latestSameEventClockState(eventTicker,
      runtime.current(eventTicker),state,...related.map(q=>q.gameClockState)),eventTicker,Date.now());
    if(!state)return null;
    state=runtime.adopt(eventTicker,state);
    for(const q of related){
      q.gameClockState=state;
      q.gameStartTimeMs=isConfirmedGameClockState(state,eventTicker)?Number(state.actualStartMs):null;
    }
    // Wake only from the causally current event state; the reader coalesces
    // unchanged evidence. Quote references cannot regress a terminal/conflict.
    this.r17?.onGameClockEvidence?.(eventTicker,state);
    const now=Date.now(),hash=this.r50AthenaWaits?.size?this.r50ExecutionAuthority().hash:null;
    for(const [key,w] of this.r50AthenaWaits||[]){
      if(w.expiresAtMs<=now||w.authority.hash!==hash||!this.r50AthenaWakeOwner(w)){this.r50AthenaWaits.delete(key);continue;}
      if(w.eventTicker!==String(eventTicker)||w.disposition.trigger!=='sporting_authority')continue;
      const q=related.find(x=>String(x.ticker)===w.ticker)||this.market?.getQuote?.(w.ticker);
      if(!q||this.r17?.regularClockDecision?.(q,this.settings(),Date.now(),'ATHENA')?.action!=='ALLOW')continue;
      if(this.r50WakeAthena(w,now))this.r50AthenaWaits.delete(key);
    }
    if(this.r50AthenaWaits?.size)this.r50ScheduleAthenaWake();
    return state;
  }

  async prepareMetadataIdentityKnowledge(quotes,priorStates=new Map()){
    const expectedScope=this.operatorStateViewKey();
    const tickers=[...new Set([...(quotes||[]).map(q=>q?.ticker),
      ...[...priorStates.values()].flatMap(s=>s?.clockConflict?.metadataTickers||[])].filter(Boolean).map(String))];
    const knowledge=typeof this.db?.metadataIdentityKnowledge==='function'
      ?await this.db.metadataIdentityKnowledge(this.settings.systemName,tickers):[];
    if(!this.scanScopeCurrent(expectedScope))return [];
    const receipts=knowledge.flatMap(metadataBindingReceipts);
    const rebind=(target,receipt)=>{
      if(!target||String(target.ticker||'')!==receipt.ticker
        ||String(target.eventTicker||target.ticker)===receipt.eventTicker
        ||Number(target.discoveryOpenIdentity?.requestedAtMs||0)>Number(receipt.requestedAtMs))return;
      // This repairs only a stale local ticker binding. Historical sporting
      // proof from the former event cannot travel with the corrected quote.
      target.eventTicker=receipt.eventTicker;
      target.seriesTicker=researchSeriesForMarket({eventTicker:receipt.eventTicker});
      target.gameClockState=null;target.gameStartTimeMs=null;
      target.metadataIdentityPriorState=null;target.discoveryIdentityConflict=null;
      target.discoveryOpenIdentity=null;target.discoveryIdentityResolution=receipt;
    };
    for(const q of quotes||[]){
      let event=String(q.eventTicker||q.ticker);const ticker=String(q.ticker||'');
      q.metadataIdentityPriorState=null;
      const receipt=metadataBindingForTicker([...receipts,q.discoveryIdentityResolution].filter(Boolean),ticker,0);
      if(receipt&&receipt.eventTicker!==event
        &&Number(q.discoveryOpenIdentity?.requestedAtMs||0)<=Number(receipt.requestedAtMs)){
        rebind(q,receipt);rebind(this.market?.getQuote?.(ticker),receipt);
        for(const old of this.lastScanMarkets||[])if(old?.ticker===ticker)rebind(old,receipt);
        event=String(q.eventTicker||q.ticker);
      }
      if(receipt&&receipt.eventTicker===event&&q.discoveryIdentityConflict
        &&metadataBindingForTicker(receipts,ticker,Number(q.discoveryIdentityConflict.observedAtMs||0))){
        q.discoveryIdentityConflict=null;
      }
      for(const row of knowledge){
        const remaining=applyMetadataBindingResolutions(row,row.eventTicker,receipts);
        const denial=metadataClockConflictForEvent(event,remaining,ticker,Date.now());
        if(!denial)continue;
        q.metadataIdentityPriorState=latestSameEventClockState(event,q.metadataIdentityPriorState,denial);
        const conflict=denial.clockConflict;
        const freshBinding=metadataBindingForTicker([q.discoveryIdentityResolution],ticker,conflict.evidenceAtMs);
        if(freshBinding?.eventTicker===event&&Date.now()-freshBinding.observedAtMs>=0
          &&Date.now()-freshBinding.observedAtMs<=GAME_CLOCK_AUTHORITY.seriesMilestoneCacheMs){
          if(Number(q.discoveryIdentityConflict?.observedAtMs||0)<freshBinding.requestedAtMs)q.discoveryIdentityConflict=null;
        }else if(!q.discoveryIdentityConflict||Number(q.discoveryIdentityConflict.observedAtMs||0)<conflict.evidenceAtMs)
          q.discoveryIdentityConflict={kind:'event_metadata_identity_conflict',ticker,
            eventTickers:[...new Set([event,String(row.eventTicker||'')])],
            requestedAtMs:conflict.requestedAtMs||conflict.evidenceAtMs,observedAtMs:conflict.evidenceAtMs};
      }
      if(receipt&&receipt.eventTicker!==event&&q.discoveryOpenIdentity?.complete===true
        &&Number(q.discoveryOpenIdentity.requestedAtMs)>Number(receipt.requestedAtMs)){
        const open=q.discoveryOpenIdentity;
        q.discoveryIdentityConflict={kind:'event_metadata_identity_conflict',ticker,eventTickers:[receipt.eventTicker,event],
          requestedAtMs:open.requestedAtMs,observedAtMs:open.observedAtMs};
      }
    }
    await this.market?.refreshDiscoveryIdentityBindings?.(quotes||[]);
    return knowledge;
  }

  async resolveClockForEvent(eventTicker,quotes,{priorState=null,forceFresh=false,allowGameStats=true,metadataIdentityKnowledge=null}={}){
    const runtime=this.clockRuntime(),systemName=this.settings.systemName,generation=runtime.generation,expectedScope=this.operatorStateViewKey();
    const currentScope=()=>{runtime.useScope(this.settings);return generation===runtime.generation&&expectedScope===this.operatorStateViewKey();};
    if(metadataIdentityKnowledge==null){
      let known=latestSameEventClockState(eventTicker,priorState,runtime.current(eventTicker),...(quotes||[]).map(q=>q.gameClockState));
      if(!known&&typeof this.db?.gameClockStates==='function'){
        const rows=await this.db.gameClockStates(systemName,[eventTicker]);
        priorState=known=rows.get(eventTicker)||null;
      }
      if(!currentScope())return null;
      metadataIdentityKnowledge=await this.prepareMetadataIdentityKnowledge(quotes,new Map([[String(eventTicker),known]]));
    }
    const hadQuotes=Boolean(quotes?.length);
    quotes=(quotes||[]).filter(q=>String(q?.eventTicker||q?.ticker||'')===String(eventTicker));
    if(hadQuotes&&!quotes.length)return null;
    const bindingReceipts=metadataIdentityKnowledge.flatMap(metadataBindingReceipts);
    if(!currentScope())return null;
    const exact=raw=>{const state=normalizeGameClockState(raw,eventTicker);return state?.eventTicker===String(eventTicker)?state:null;};
    let state=await runtime.resolve(eventTicker,{forceFresh,allowGameStats},async (memory,clockPriority)=>{
      if(!currentScope())return null;
      let prior=latestSameEventClockState(eventTicker,memory,priorState,
        ...(quotes||[]).flatMap(q=>[q?.gameClockState,q?.metadataIdentityPriorState]));
      if(!prior&&typeof this.db?.gameClockStates==='function'){
        const rows=await this.db.gameClockStates(systemName,[eventTicker]);
        if(!currentScope())return null;
        prior=exact(rows.get(eventTicker));
      }
      prior=applyMetadataBindingResolutions(prior,eventTicker,bindingReceipts);
      const next=exact(await this.gameClock.resolveEvent({eventTicker,quotes,priorState:prior,
        now:Date.now(),allowGameStats:allowGameStats||prior?.phase==='CONFLICT',forceFresh,clockPriority,allowObservedActivityClock:false,
        minimumElapsedMs:Math.max(0,Number(this.settings.minGameMinutes||0))*60000}));
      if(!currentScope()||!next)return null;
      // A same-event FINAL is sticky; a late older result cannot be persisted
      // before the in-memory adoption check notices that it was superseded.
      let selected=latestSameEventClockState(eventTicker,runtime.current(eventTicker),prior,next);
      // An observed terminal/conflict/denial takes effect immediately even if
      // persistence is unavailable. A failed write cannot leave old LIVE
      // permission active while the original evidence TTL runs out.
      if(selected?.entryAuthorized!==true)
        selected=this.publishGameClockState(eventTicker,selected,quotes)||selected;
      if(typeof this.db?.upsertGameClockState==='function'){
        const persisted=await runtime.persist(eventTicker,selected,prior,value=>this.db.upsertGameClockState(systemName,eventTicker,value),Date.now(),generation);
        selected=exact(persisted?.state);
        if(!selected)return null;
      }
      if(!currentScope())return null;
      if(typeof this.gameClock.auditTransition==='function'){
        const report=()=>this.gameClock.auditTransition(eventTicker,prior,selected,quotes);
        if(typeof this.queueRuntimeDiagnostic==='function')this.queueRuntimeDiagnostic(report);
      }
      // Persistence and optional provider work can consume the remaining
      // freshness budget. Recheck at publication, without restamping proof.
      return expireGameClockAuthorization(selected,eventTicker,Date.now());
    });
    if(!currentScope())return null;
    if(state){
      state=this.publishGameClockState(eventTicker,state,quotes)||state;
      const evidence={candidateId:`clock:${eventTicker}`,eventTicker,
        stage:state.actualStartConfidence==='proven'?'actual_start_proven':
          state.phase==='BOUNDED'?'actual_start_bounded':
          state.phase==='SCHEDULE_LIVE'?'scheduled_reference_not_actual_start':'actual_start_unknown',
        status:'observed',reason:state.reason};
      this.recordTradingFunnelStage(evidence);
      if(state.milestoneId)this.recordTradingFunnelStage({...evidence,stage:'sporting_milestone_matched'});
      this.recordTradingFunnelStage({...evidence,stage:isEntryAuthorizedGameClockState(state,eventTicker,Date.now())?'fresh_live_evidence':'live_evidence_not_authorized'});
    }
    return state;
  }

  async refreshGameClockForQuote(candidate,{forceFresh=false}={}){
    const ticker=String(candidate?.ticker||''),eventTicker=String(candidate?.eventTicker||ticker);
    if(!ticker||!eventTicker||!this.gameClock)return null;
    const runtime=this.clockRuntime(),generation=runtime.generation;
    // Clock-only requests use official sporting data. Executable book/cash
    // validation remains in the order path; trades can never prove kickoff.
    const current=this.market?.getQuote?.(ticker)||candidate;
    if(String(current?.eventTicker||current?.ticker||'')!==eventTicker)return null;
    const siblings=[],seen=new Set();
    const add=q=>{if(q?.ticker&&!seen.has(q.ticker)&&String(q.eventTicker||q.ticker)===eventTicker){seen.add(q.ticker);siblings.push(q);}};
    add(current);for(const q of this.market?.quotes?.values?.()||[])add(q);
    for(const q of this.lastScanMarkets||[])add(q);
    const state=await this.resolveClockForEvent(eventTicker,siblings,{forceFresh,allowGameStats:true,
      priorState:candidate.gameClockState||null});
    runtime.useScope(this.settings);
    if(!state||generation!==runtime.generation
      ||String(candidate.eventTicker||candidate.ticker)!==eventTicker
      ||String(current.eventTicker||current.ticker)!==eventTicker)return null;
    const published=this.publishGameClockState(eventTicker,state,[candidate,current]);
    return {gameClockState:published,gameStartTimeMs:candidate.gameStartTimeMs,liveStatus:candidate.liveStatus,
      nextMilestoneDiscoveryAtMs:this.gameClock.nextMilestoneDiscoveryAtMs?.(eventTicker,{quotes:siblings,now:Date.now()})||0,
      // R41: the provider cache owns recovery pacing. Publish its absolute
      // deadline only for the exact milestone selected by current clock truth;
      // a caller cannot turn a cache read into a new sporting observation.
      nextLiveRecoveryAtMs:published?.milestoneId
        ?this.gameClock.nextLiveRecoveryAtMs?.(published.milestoneId)||0:0};
  }

  async evaluateEntryChain(markets, trackerMap, marketMap, progressKey=this.operatorStateViewKey()) {
    const created=[];if(!this.scanScopeCurrent(progressKey))return created;
    const gate=this.referenceSignalGate();
    if(!gate.allowed){this.noteSimulationProgress('reference_blocked',progressKey,{reason:gate.reason});return created;}
    this.noteSimulationProgress('reference_started',progressKey,{marketCount:markets?.length||0});
    const simulationToken=this.settings?.mode==='SIMULATION'?this.simulationMutationGate.capture():null;
    let releaseSimulationWork=null;
    if(this.settings?.mode==='SIMULATION'){
      releaseSimulationWork=this.simulationMutationGate.enter(simulationToken);
      if(!releaseSimulationWork)return created;
    }
    try{
      // Cosmo Universe remains observation/reference-only and is evaluated first
      // so Athena can consume the newest Pegasus/Dragon context in the same scan.
      // Phoenix is quote-event driven and therefore never adds a second scanner.
      created.push(...await this.strategy.evaluateDragon(marketMap));
      if(!this.scanScopeCurrent(progressKey)||!this.referenceSignalGate().allowed)return created;
      created.push(...await this.strategy.evaluateFeeders(markets,trackerMap));
      if(!this.scanScopeCurrent(progressKey))return created;
      this.noteSimulationProgress('reference_evaluated',progressKey,{marketCount:markets?.length||0,created:created.length});
      await this.refreshFeederPriorityTickers();
      if(!this.scanScopeCurrent(progressKey)||!this.referenceSignalGate().allowed)return created;
      const shadowGate=this.shadowEntryGate();
      if(shadowGate.allowed){
        const admitted=this.admittedInitialExposureMap(marketMap,{allowProbe:false});
        let contextFailure=null;
        const downstream=await this.evaluateNewGenerationOpportunities(admitted,{onContextUnavailable:reason=>{contextFailure=reason;}});created.push(...downstream);
        if(contextFailure)this.noteSimulationProgress('athena_blocked',progressKey,{reason:contextFailure});
        else this.noteSimulationProgress('athena_evaluated',progressKey,{marketCount:admitted.size,created:downstream.length});
      }else this.noteSimulationProgress('athena_blocked',progressKey,{reason:shadowGate.reason});
      return created;
    }catch(error){
      this.noteSimulationProgress('reference_failed',progressKey,{code:String(error?.code||error?.name||'error').slice(0,64)});throw error;
    }finally{try{releaseSimulationWork?.();}catch{}}
  }

  async openMemoryPriorityTickers(){
    if(typeof this.db.openEntryTickers==='function')return this.db.openEntryTickers(this.settings.systemName);
    return (await this.db.openEntries(this.settings.systemName)).map(x=>x.ticker);
  }
  async openMemoryHunterCount(){
    if(typeof this.db.openHunterCount==='function')return this.db.openHunterCount(this.settings.systemName);
    return (typeof this.db.openHunterEntries==='function'?await this.db.openHunterEntries(this.settings.systemName):await this.db.openEntries(this.settings.systemName)).filter(x=>PORTFOLIO_CONCEPTS.has(x.conceptName)).length;
  }

  // R13 research isolation. Historical P/L research has NO BUY/SELL authority.
  // It may not delay discovery, entry evaluation, protection or broker
  // reconciliation. One coalesced, bounded worker per clone; no timer storm.
  // Required crash/parent observations remain in the critical scan path.
  scheduleOptionalScanResearch(source='full_scan') {
    if(this.running!==true||this.shuttingDown===true||this.resourceResearchDeferred===true)return false;
    const stats=this.optionalResearchStats||(this.optionalResearchStats={scheduled:0,coalesced:0,completed:0,failed:0,lastError:null,lastCompletedAtMs:0});
    if(this.optionalResearchScheduled===true||this.optionalResearchRunning===true
      ||Date.now()-Number(this.optionalResearchLastScheduledAtMs||0)<15_000){stats.coalesced++;return false;}
    this.optionalResearchScheduled=true;
    this.optionalResearchLastScheduledAtMs=Date.now();stats.scheduled++;
    setImmediate(()=>{
      this.optionalResearchScheduled=false;
      if(this.running!==true||this.shuttingDown===true||this.resourceResearchDeferred===true)return;
      this.optionalResearchRunning=true;
      const task=Promise.resolve().then(()=>this.runOptionalResearchCycle(source))
        .catch(error=>{stats.failed++;stats.lastError=String(error?.message||error).slice(0,300);
          try{this.recordError?.('optional_scan_research',error);}catch{}})
        .finally(()=>{this.optionalResearchRunning=false;stats.completed++;stats.lastCompletedAtMs=Date.now();
          if(this.optionalResearchPromise===task)this.optionalResearchPromise=null;});
      this.optionalResearchPromise=task;
    });
    return true;
  }

  async runOptionalResearchCycle(source='full_scan') {
    // Use one immutable operator snapshot for a research pass. If mode/reset
    // scope changes, skip remaining work rather than crossing accounting runs.
    const settings={...this.settings},quotes=this.market?.quotes;
    const stillSameScope=()=>this.running===true&&this.shuttingDown!==true
      &&this.resourceResearchDeferred!==true
      &&String(this.settings?.systemName)===String(settings.systemName)
      &&String(this.settings?.ownerId)===String(settings.ownerId)
      &&String(this.settings?.mode)===String(settings.mode)
      &&Number(this.settings?.resetTimestampMs||0)===Number(settings.resetTimestampMs||0);
    const step=async(name,fn)=>{
      if(!stillSameScope())return;
      try{await fn();}catch(error){
        const stats=this.optionalResearchStats||(this.optionalResearchStats={failed:0});
        stats.failed=Number(stats.failed||0)+1;
        stats.lastError=`${name}:${String(error?.message||error)}`.slice(0,300);
        // Diagnostics are best effort. A failed audit write must never turn
        // into a failed trading scan or initiate an additional broker read.
        const auditWrite=this.db?.audit?.('warning','optional_scan_research_failed',{
          source,stage:name,message:String(error?.message||error),mode:settings.mode,
          resetTimestampMs:settings.resetTimestampMs});
        await auditWrite?.catch?.(()=>{});
      }
    };
    // Each pass is capped; the next cadence advances a round-robin cursor.
    await step('recovery_history',()=>this.learning.trackRecovery(quotes,settings,{maximum:32}));
    await step('stop_guard_history',()=>this.learning.trackStopGuardRecovery?.(quotes,settings,this.market,{maximum:24}));
    await step('post_exit_research',()=>this.runPostExitResearchIfDue(source));
    await step('market_drop_history',async()=>{
      const trackers=await this.db.trackers(settings.systemName,2000);
      if(stillSameScope())await this.learning.learnMarketDrops(trackers,quotes);
    });
    await step('recovery_profiles',()=>this.learning.aggregatePatterns());
    await step('stop_guard_profiles',()=>this.learning.aggregateStopGuardProfiles?.());
    await step('duration_learning',()=>this.learning.learnDurations(quotes));
  }

  r17WatchPriorityTickers(maximum=48) {
    // Only active, enabled, matching-fingerprint R17 WATCHING tickers appear
    // here. The MarketHub owns the stable 30-second subscription cohort.
    // This discovery subset cannot evict live positions or rotate the
    // websocket membership on every full/fast scan.
    const all=[...(this.r17?.activeTickers||[])].filter(Boolean);
    if(!all.length){this.r17WatchPriorityCursor=0;return [];}
    const count=Math.min(48,Math.max(1,Math.trunc(Number(maximum)||48)),all.length);
    const begin=Number(this.r17WatchPriorityCursor||0)%all.length;
    const chosen=[];
    for(let i=0;i<count;i++)chosen.push(all[(begin+i)%all.length]);
    this.r17WatchPriorityCursor=(begin+count)%all.length;
    return chosen;
  }

  scheduleScanSnapshot() {
    if(!this.running||this.shuttingDown||this.scanSnapshotPromise||this.simulationResetPromise||this.simulationResetPending||this.simulationMutationGate?.blocked||this.db?.financialSnapshotHeadroom?.()===false)return false;
    const key=this.operatorStateViewKey();let task;
    task=Promise.resolve().then(()=>this.snapshot({expectedViewKey:key})).then(()=>{this.scanSnapshotLastError=null;})
      .catch(error=>{this.scanSnapshotLastError=String(error?.code||error?.name||'snapshot_error').slice(0,64);})
      .finally(()=>{if(this.scanSnapshotPromise===task)this.scanSnapshotPromise=null;});
    this.scanSnapshotPromise=task;return true;
  }

  async fullScan() {
    const start = Date.now(),progressKey=this.operatorStateViewKey();
    const current=()=>this.scanScopeCurrent(progressKey),abandoned={markets:0,newEntries:0,superseded:true};
    this.noteSimulationProgress('scan_started',progressKey);
    this.speed = { ...this.speed, mode: 'fullScan', lastLoopMs: start, checksCompleted: 0, closedThisLoop: 0, fetchFailures: 0 };
    try {
      const openTickers = await this.openMemoryPriorityTickers();
      await this.refreshRecoveryPriorityTickers();
      if(!current())return abandoned;
      this.refreshCrashPriorityTickers();
      const r17WatchTickers=this.r17WatchPriorityTickers(48);
      const watchTickers=[...r17WatchTickers,...this.recoveryPriorityTickers,...this.sagittariusArrowPriorityTickers,
        ...this.scarletNeedleCapitalPriorityTickers,...this.pegasusRyuSeiKenCapitalPriorityTickers,
        ...this.greatHornPriorityTickers,...this.crystalWallRecoveryPriorityTickers,
        ...this.crashPriorityTickers,...(this.lightningPriorityTickers?.keys?.()||[])];
      // The DB's openEntryTickers includes SHADOW rows. Pin all of them for
      // continuity, but prioritize only ProfitGuard-verified capital exposure.
      this.market?.setProtectionPriority?.([...this.protectedTickers],[...openTickers,...watchTickers]);
      const priority = [...new Set([...openTickers,...r17WatchTickers, ...this.recoveryPriorityTickers, ...this.sagittariusArrowPriorityTickers, ...this.scarletNeedleCapitalPriorityTickers, ...this.pegasusRyuSeiKenCapitalPriorityTickers, ...this.greatHornPriorityTickers, ...this.crystalWallRecoveryPriorityTickers, ...this.crashPriorityTickers,...(this.lightningPriorityTickers?.keys?.()||[])])];
      // Pure observation retention bound derived from this clone's saved owner
      // window. Does not change entry admission, game age, or broker authority.
      this.market.clockScoutOwnerMaxGameMinutes=Number(this.settings?.maxGameMinutes||0);
      const markets = await this.market.discover(priority);
      if(!current())return abandoned;
      for (const q of markets) if (!q.quoteAtMs) q.quoteAtMs = Number(q.updatedAtMs || 0) || Date.now();
      this.lastScanMarkets = markets;
      this.lastDiscoveryMs = Date.now();
      this.health.lastDiscoveryMs = this.lastDiscoveryMs;
      this.noteSimulationProgress('markets_discovered',progressKey,{marketCount:markets.length});
      for (const q of markets) this.market.sample(q.ticker, Date.now());
      for (const t of priority) {
        if (markets.some((q) => q.ticker === t)) continue;
        const q = this.market.getQuote(t);
        if (q) this.market.sample(q.ticker, Date.now());
      }
      const trackerMap = await this.persistTrackers(markets, [...new Set([...r17WatchTickers,...this.recoveryPriorityTickers, ...this.sagittariusArrowPriorityTickers, ...this.scarletNeedleCapitalPriorityTickers, ...this.pegasusRyuSeiKenCapitalPriorityTickers, ...this.greatHornPriorityTickers, ...this.crystalWallRecoveryPriorityTickers, ...this.crashPriorityTickers])],progressKey);
      if(!current())return abandoned;
      const map = new Map(markets.map((x) => [x.ticker, x]));
      for (const t of priority) {
        if (!map.has(t)) {
          const q = this.market.getQuote(t);
          if (q) map.set(t, q);
        }
      }

      // Recovery is a rescue path, so it gets first claim on capacity/cash.
      // Protection runs before all new exposure; newly stopped sources are then
      // added to the recovery-priority set and evaluated before Momentum/Wave.
      const before = await this.openMemoryHunterCount();
      await this.runProtectionSweep('full_scan');
      const after = await this.openMemoryHunterCount();
      this.speed.closedThisLoop = Math.max(0, before - after);
      await this.refreshRecoveryPriorityTickers();
      if(!current())return abandoned;
      // R13: optional historical learning runs AFTER entry/reconciliation on a
      // bounded coalescing lane. It cannot abort or delay this entry scan.
      for (const q of map.values()) {
        if(!current())return abandoned;
        const seen=this.quoteWorkStamp?.get?.(q.ticker);
        if(seen && Date.now()-seen.atMs<60_000)continue;
        await this.learning.observeCrashQuote(q, this.settings, Number(q.quoteAtMs || q.updatedAtMs || q.observedAtMs || 0) || Date.now());
      }
      this.refreshCrashPriorityTickers();

      if(!current())return abandoned;
      const newEntries = await this.evaluateEntryChain(markets, trackerMap, map,progressKey);

      // Historical research is deliberately not on the broker/entry path.
      // Reconciliation already requests and verifies positions, orders and
      // balance. A failed reconciliation must not be followed by another
      // connection/balance read: that second request is redundant and can
      // turn one HTTP 429 into a retry storm. New entries stay blocked until
      // a later bounded reconciliation succeeds.
      await this.reconcileBroker().catch(()=>false);
      if(!current())return abandoned;
      // A report failure cannot prevent scanner completion or the next scan.
      this.lastFullScanMs = Date.now();
      this.noteSimulationProgress('scan_completed',progressKey,{marketCount:markets.length,newEntries:newEntries.length});
      this.scheduleScanSnapshot();
      this.scheduleOptionalScanResearch?.('full_scan');
      this.speed.lastLoopMs = this.lastFullScanMs;
      this.cycleFailureCount = 0;
      this.recomputeHealth();
      this.queueRuntimeDiagnostic(()=>this.db.audit('info', 'full_scan', { markets: markets.length, newEntries: newEntries.length, ms: Date.now() - start }));
      return { markets: markets.length, newEntries: newEntries.length };
    } catch (e) {
      this.speed.fetchFailures = Number(this.speed.fetchFailures || 0) + 1;
      this.noteSimulationProgress('scan_failed',progressKey,{code:String(e?.code||e?.name||'error').slice(0,64)});
      this.recordError('full_scan', e);
      throw e;
    }
  }

  async fastPhase(index) {
    const start = Date.now(),progressKey=this.operatorStateViewKey(),current=()=>this.scanScopeCurrent(progressKey);
    const timestamps = [];
    let first = true;
    let closed = 0;
    let fail = 0;
    this.speed.mode = 'entryOnly';
    while (Date.now() - start < 50_000 && this.running && this.scanUrgent!==true) {
      const t = Date.now();
      timestamps.push(t);
      // R7: the delay decision is outside the try/catch below. R6 scoped
      // openNow to the try block, causing ReferenceError on every fast tick.
      let openNow=0;
      try {
        if(!current())break;
        if (first) {
          const trackers = await this.db.trackers(this.settings.systemName, 500);
          const openTickers = await this.openMemoryPriorityTickers();
          await this.refreshRecoveryPriorityTickers();
          if(!current())break;
          this.refreshCrashPriorityTickers();
          const r17WatchTickers=this.r17WatchPriorityTickers(48);
          const watchTickers=[...r17WatchTickers,...this.recoveryPriorityTickers,...this.sagittariusArrowPriorityTickers,
            ...this.scarletNeedleCapitalPriorityTickers,...this.pegasusRyuSeiKenCapitalPriorityTickers,
            ...this.greatHornPriorityTickers,...this.crystalWallRecoveryPriorityTickers,...this.crashPriorityTickers];
          // The DB's openEntryTickers includes SHADOW rows. Pin all of them for
      // continuity, but prioritize only ProfitGuard-verified capital exposure.
      this.market?.setProtectionPriority?.([...this.protectedTickers],[...openTickers,...watchTickers]);
          const requiredTickers = new Set([...openTickers,...r17WatchTickers, ...this.recoveryPriorityTickers, ...this.sagittariusArrowPriorityTickers, ...this.scarletNeedleCapitalPriorityTickers, ...this.pegasusRyuSeiKenCapitalPriorityTickers, ...this.greatHornPriorityTickers, ...this.crystalWallRecoveryPriorityTickers, ...this.crashPriorityTickers]);
          const requiredTrackers = trackers.filter((tr) => requiredTickers.has(tr.ticker));
          const optionalTrackers = trackers.filter((tr) => !requiredTickers.has(tr.ticker)).slice(0, Math.max(0, 50 - requiredTrackers.length));
          const activeTrackers = [...requiredTrackers, ...optionalTrackers];
          const marketList = [];
          const trackerMap = new Map(trackers.map((x) => [x.ticker, x]));
          for (const tr of activeTrackers) {
            const q = this.market.getQuote(tr.ticker);
            if (q && !q.bookInvalid) {
              this.mergeTrackerClock(q,tr.game_clock_state);
              // Broad discovery status from a stale row cannot replace a newer quote.
              if(q.liveStatus==null)q.liveStatus=tr.live_status;
              this.market.sample(q.ticker, t);
              marketList.push(q);
            }
          }
          const map = new Map(marketList.map((x) => [x.ticker, x]));
          for (const q of marketList){if(!current())break;await this.learning.observeCrashQuote(q, this.settings, Number(q.quoteAtMs || q.updatedAtMs || q.observedAtMs || 0) || Date.now());}
          if(!current())break;
          this.refreshCrashPriorityTickers();
          await this.evaluateEntryChain(marketList, trackerMap, map,progressKey);
          first = false;
        }
        openNow=this.protectedTickers?.size||0;
        // R7: the before/after counts are REPORTING ONLY. R6 queried PG
        // twice on every 450ms fast-phase turn, even when no sweep ran.
        // The due predicate and protection sweep are unchanged: only skip
        // those redundant reporting reads when there is no sweep to count.
        if(openNow>0 && Date.now()-(this.health.lastProtectionMs||0)>=1_000){
          const before=await this.openMemoryHunterCount();
          await this.runProtectionSweep('fast_phase');
          const after=await this.openMemoryHunterCount();
          closed+=Math.max(0,before-after);
        }
        // A new stop-loss can arm mid-cycle. Recovery has a bounded independent
        // REST/READY wakeup, rather than waiting for another 5-minute discovery.
        // Starlight wake/poll/reconcile is independently scheduled. A slow
        // protection sweep must never be its only opportunity to execute.
      } catch (e) {
        fail += 1;
        await this.db.audit('error', 'fast_phase', { message: String(e?.message || e), loopIndex: index }).catch(() => {});
      }
      const spent = Date.now() - t;
      const gap=openNow>0?450:2_000;
      await waitUntil(Math.max(0, gap - spent));
    }
    const cycles = timestamps.slice(1).map((x, i) => x - timestamps[i]);
    this.speed = {
      lastLoopMs: Date.now(),
      avgCycleMs: cycles.length ? Math.round(cycles.reduce((a, b) => a + b, 0) / cycles.length) : 0,
      maxCycleMs: cycles.length ? Math.max(...cycles) : 0,
      checksCompleted: timestamps.length,
      fetchFailures: fail,
      closedThisLoop: closed,
      mode: 'entryOnly',
      loopIndex: index,
    };
    this.scheduleOptionalScanResearch?.('fast_phase');
  }

  async cycleLoop() {
    while (this.running) {
      const cycleStart = Date.now();
      // Consume requests at the BEGINNING of the one scanner cycle. A wake
      // arriving during discovery or fast phase remains queued for next scan.
      this.scanRequested=false;this.scanUrgent=false;
      let complete = false;
      try {
        await this.fullScan();
        for (let i = 0; i < 3 && this.running && this.scanUrgent!==true; i += 1) await this.fastPhase(i);
        complete = true;
      } catch {
        this.cycleFailureCount += 1;
      }
      if (!this.running) break;
      if (!complete) {
        // A failed full scan retries quickly with bounded backoff instead of
        // sleeping out the entire 5-minute cadence. This is process recovery,
        // not a second concurrent scanner.
        const retryMs = Math.min(10_000 * Math.max(1, this.cycleFailureCount), 60_000);
        const until = Date.now() + retryMs;
        while (this.running && !this.scanRequested && Date.now() < until) await sleep(500);
      } else {
        while (this.running && !this.scanRequested && Date.now() - cycleStart < 300_000) await sleep(500);
      }
    }
  }

  quoteView(entry) {
    const q = this.market?.getQuote(entry.ticker);
    const age = q ? this.market.quoteAgeMs(entry.ticker) : Infinity;
    const status = String(q?.status || '').toLowerCase();
    const final = FINAL_STATUSES.has(status) && Boolean(q?.result);
    if (final) {
      return {
        q,
        priceCents: String(q.result).toLowerCase() === 'yes' ? 100 : 0,
        quoteAgeMs: age,
        dataState: 'FINALIZED',
      };
    }
    if (q && age <= DISPLAY_QUOTE_FRESH_MS && Number(q.yesBid) > 0 && !q.bookInvalid) {
      return { q, priceCents: Number(q.yesBid), quoteAgeMs: age, dataState: 'LIVE' };
    }
    const fallback = Number(entry.currentPriceCents) > 0 ? Number(entry.currentPriceCents) : Number(entry.entryPriceCents);
    const dataState = q?.result ? 'SETTLEMENT_PENDING' : q && Number(q.yesBid) <= 0 ? 'NO_BID' : 'STALE';
    return { q, priceCents: fallback, quoteAgeMs: age, dataState };
  }

  entryFeeRemaining(entry) {
    const original = Math.max(0, Number(entry.count || 0));
    const remaining = Math.max(0, Number(entry.remainingCount ?? original));
    const commonFee=r42AthenaVirtualFeePerContract(entry);
    const total = capitalStoredEntryFee(entry)??(commonFee!==null ? commonFee*original : Number(entry.entryFeeCents || 0) > 0 || hasKnownZeroLiveEntryFee(entry)
      ? Number(entry.entryFeeCents)
      : Number(this.settings.simFeeCents || 0) * original);
    return original > 0 ? total * (remaining / original) : 0;
  }

  openUnrealized(entry, priceCents) {
    const remaining = Math.max(0, Number(entry.remainingCount ?? entry.count ?? 0));
    const exitFee = capitalExitFee(entry,remaining,Number(priceCents))??(r42AthenaVirtualFeePerContract(entry)??Number(this.settings.simFeeCents || 0)) * remaining;
    return (Number(priceCents) - Number(entry.entryPriceCents)) * remaining - this.entryFeeRemaining(entry) - exitFee;
  }

  async snapshot({expectedViewKey=null}={}) {
    if(expectedViewKey!==null&&expectedViewKey!==this.operatorStateViewKey())return false;
    const state = await this.performance();
    if(expectedViewKey!==null&&expectedViewKey!==this.operatorStateViewKey())return false;
    await this.db.insertSnapshot({
      systemName: state.reportingScope.systemName,
      createdAtMs: Date.now(),
      portfolioValueCents: state.portfolioValueCents,
      realizedPnlCents: state.hunterRealizedCents,
      unrealizedPnlCents: state.hunterUnrealizedCents,
      hunterRealizedPnlCents: state.hunterRealizedCents,
      hunterUnrealizedPnlCents: state.hunterUnrealizedCents,
      feederRealizedPnlCents: state.feederRealizedCents,
      feederUnrealizedPnlCents: state.feederUnrealizedCents,
      winRate: state.winRate,
      openCount: state.openHunters,
      closedCount: state.closedHunters,
      reportingVersion:state.reportingVersion,reportingScope:state.reportingScope,
      reportingDetail:{byAttack:state.byAttack,financialComplete:state.financialComplete,unreconciled:state.unreconciled,knownRealizedCents:state.knownRealizedCents,valuationComplete:state.valuationComplete,missingValuations:state.missingValuations,periodsComplete:state.periodsComplete},
    });
    this.lastSnapshotMs = Date.now();
  }

  async performance({ fullHistory=false, dashboard=false }={}) {
    const settings={...this.settings};const reportingStartMs=dashboardReportingStartMs(settings);let now=Date.now();
    let rows,openRows,closedRows,report,account,legacyClosedRows=[],greatHornClosedRows=[],crystalWallClosedRows=[],megawaveClosedRows=[],conceptAggregate=null,conceptAggregateReport=null,snapshot=null;
    const marks=new Map();
    const getQuote=(ticker)=>{
      if(!marks.has(ticker)){const q=this.market?.getQuote?.(ticker)||this.market?.quotes?.get?.(ticker)||null;marks.set(ticker,q?{...q}:null);}
      return marks.get(ticker);
    };
    // A10: this bounded display read is independent of historical research
    // shedding. One actual query, no extra pool, no waiting for Cosmos in
    // the financial state response. Failures expose pending/stale evidence.
    if(typeof this.db?.executionPerformanceSnapshot==='function'&&dashboard){
      conceptAggregateReport=this.pollCosmoAggregate(settings);
      conceptAggregate=conceptAggregateReport.aggregate;
    }
    if(typeof this.db?.executionPerformanceSnapshot==='function'){
      snapshot=await this.db.executionPerformanceSnapshot(settings.systemName,{
        ownerId:settings.ownerId,mode:settings.mode,resetTimestampMs:settings.resetTimestampMs,reportingStartMs,
        limit:dashboard?OPERATOR_PLANE_ISOLATION.maximumClosedRows:150,simFeeCents:settings.simFeeCents});
      openRows=snapshot.openRows;closedRows=snapshot.closedRows;greatHornClosedRows=snapshot.greatHornClosedRows||[];crystalWallClosedRows=snapshot.crystalWallClosedRows||[];megawaveClosedRows=snapshot.megawaveClosedRows||[];legacyClosedRows=snapshot.legacyClosedRows||[];now=Date.now();
      report=statisticsFromSnapshot(snapshot,settings,{getQuote,now});
      account=snapshot.account;
      rows=fullHistory?(typeof this.db.tradingLogRows==='function'
        ?await this.db.tradingLogRows(settings.systemName,{limit:5000})
        :await this.db.entries(settings.systemName,{limit:5000})):[...openRows,...closedRows,...greatHornClosedRows,...crystalWallClosedRows,...megawaveClosedRows,...legacyClosedRows];
    }else{
      // Explicit in-memory/offline path only. A production snapshot failure
      // throws above; it is not turned into successful zero financial totals.
      rows=fullHistory&&typeof this.db.tradingLogRows==='function'
        ?await this.db.tradingLogRows(settings.systemName,{limit:5000})
        :await this.db.entries(settings.systemName,{limit:5000});
      openRows=rows.filter(e=>openLike(e.status)&&executionScopeMatches(e,settings,{ignoreReset:true}));
      closedRows=rows.filter(e=>(lightningCapital(e)||isAthenaCapitalEntry(e))&&executionScopeMatches(e,settings)&&e.status==='closed'&&Number(e.count)>0);
      greatHornClosedRows=rows.filter(e=>greatHornCapital(e)&&executionScopeMatches(e,settings)&&e.status==='closed'&&Number(e.count)>0);
      crystalWallClosedRows=rows.filter(e=>crystalWallRecoveryCapital(e)&&executionScopeMatches(e,settings)&&e.status==='closed'&&Number(e.count)>0);
      megawaveClosedRows=rows.filter(e=>['Sagittarius Arrow Recovery','Scarlet Needle Recovery','Pegasus Ryu Sei Ken Recovery'].includes(e.conceptName)&&executionCapital(e)&&executionScopeMatches(e,settings)&&e.status==='closed'&&Number(e.count)>0);
      legacyClosedRows=rows.filter(e=>e.conceptName==='Crash Recovery Hunter'&&executionCapital(e)&&executionScopeMatches(e,settings)&&e.status==='closed'&&Number(e.count)>0);
      report=statisticsFromRows(rows,settings,{getQuote,now});
      const accountRows=rows.filter(e=>PORTFOLIO_CONCEPTS.has(e.conceptName)&&!isShadowSaintEntry(e)&&executionScopeMatches(e,settings,{ignoreReset:true}));
      account={realized_cents:accountRows.reduce((a,e)=>a+Number(e.pnlCents||0),0),reserved_cents:accountRows.filter(e=>openLike(e.status)).reduce((a,e)=>a+Number(e.entryPriceCents||0)*Number(e.remainingCount||0)+(Number(e.count)>0?Number(e.entryFeeCents??Number(settings.simFeeCents||0)*Number(e.count))*Number(e.remainingCount||0)/Number(e.count):0),0)};
    }
    for(const e of openRows)e.reportValuation=executionValuation(e,getQuote(e.ticker),settings,now);
    // The same valuation snapshot is used by headline, cards and table rows.
    const marked=new Map(openRows.map(e=>[e.id,e]));
    rows=rows.map(e=>marked.get(e.id)||e);
    const open=openRows.filter(e=>lightningCapital(e)&&executionScopeMatches(e,settings)&&actualOpenExposure(e));
    const closed=closedRows.filter(e=>lightningCapital(e)&&executionScopeMatches(e,settings)&&e.status==='closed'&&Number(e.count)>0);
    const greatHornOpen=openRows.filter(e=>greatHornCapital(e)&&executionScopeMatches(e,settings)&&actualOpenExposure(e));
    const greatHornClosed=greatHornClosedRows.filter(e=>greatHornCapital(e)&&executionScopeMatches(e,settings)&&e.status==='closed'&&Number(e.count)>0);
    const crystalWallOpen=openRows.filter(e=>crystalWallRecoveryCapital(e)&&executionScopeMatches(e,settings)&&actualOpenExposure(e));
    const crystalWallClosed=crystalWallClosedRows.filter(e=>crystalWallRecoveryCapital(e)&&executionScopeMatches(e,settings)&&e.status==='closed'&&Number(e.count)>0);
    const megawaveOpen=openRows.filter(e=>['Sagittarius Arrow Recovery','Scarlet Needle Recovery','Pegasus Ryu Sei Ken Recovery'].includes(e.conceptName)&&executionScopeMatches(e,settings)&&actualOpenExposure(e));
    const megawaveClosed=megawaveClosedRows.filter(e=>['Sagittarius Arrow Recovery','Scarlet Needle Recovery','Pegasus Ryu Sei Ken Recovery'].includes(e.conceptName)&&executionScopeMatches(e,settings)&&e.status==='closed'&&Number(e.count)>0);
    const active=rows.filter(e=>!e.archived),c=report.byAttack['Lightning Plasma'];
    // Legacy losses remain real in account cash/reservations, never in Lightning performance.
    const legacyCapitalPerformance=report.byAttack['Crash Recovery Hunter'];
    const legacyClosed=legacyClosedRows.filter(e=>e.conceptName==='Crash Recovery Hunter'&&executionCapital(e)&&executionScopeMatches(e,settings)&&e.status==='closed'&&Number(e.count)>0);
    const simulationCashCents=settings.mode==='SIMULATION'
      ?Number(settings.startingCapitalCents||0)+Number(account?.realized_cents||0)-Number(account?.reserved_cents||0):null;
    const ghosts=openRows.filter(e=>FEEDER_CONCEPTS.has(e.conceptName));
    const feederUnrealized=ghosts.reduce((sum,e)=>{const v=this.quoteView(e),count=Number(e.count||0);return sum+(v.priceCents-e.entryPriceCents)*count-2*Number(settings.simFeeCents||2)*count;},0);
    const portfolioValueCents=settings.mode==='LIVE'?kalshiAccountSnapshot(this.balance)?.portfolioCents??null
      :simulationAccountValue(openRows,simulationCashCents,settings,{getQuote,now});
    return {entries:rows,active,hunters:[...open,...closed],closed,open,greatHornOpen,greatHornClosed,crystalWallOpen,crystalWallClosed,megawaveOpen,megawaveClosed,
      wins:c.wins,losses:c.losses,scratches:c.scratches,winRate:c.winRate,openHunters:c.open,closedHunters:c.closed,pendingHunters:c.pending,unverifiedBuyIntents:report.combined.unverifiedBuyIntents,
      hunterRealizedCents:c.realizedCents,knownRealizedCents:c.knownRealizedCents,financialComplete:c.financialComplete,unreconciled:c.unreconciled,closedRealizedCents:c.closedRealizedCents,partialRealizedCents:c.partialRealizedCents,
      dayRealizedCents:c.dayRealizedCents,weekRealizedCents:c.weekRealizedCents,monthRealizedCents:c.monthRealizedCents,yearRealizedCents:c.yearRealizedCents,
      hunterUnrealizedCents:c.unrealizedCents,knownUnrealizedCents:c.knownUnrealizedCents,valuationComplete:c.valuationComplete,missingValuations:c.missingValuations,
      periodsComplete:c.periodsComplete,byAttack:report.byAttack,legacyCapitalPerformance,accountExecutionSummary:report.combined,reportingVersion:LIGHTNING_REPORT_VERSION,asOfMs:now,
      reportingScope:{systemName:settings.systemName,ownerId:settings.ownerId,mode:settings.mode,resetTimestampMs:Number(settings.resetTimestampMs||0),dashboardStartMs:Number((settings.mode==='LIVE'?settings.liveDashboardStartMs:settings.simulationDashboardStartMs)||0),conceptName:'Lightning Plasma',executionClass:'CAPITAL'},
      feederRealizedCents:0,feederUnrealizedCents:feederUnrealized,portfolioValueCents,simulationCashCents,conceptAggregate,conceptAggregateReport,operationalHistory:!!snapshot,
      shadowSaints:rows.filter(isShadowSaintEntry),crystalWallOpenDashboardRows:crystalWallOpen.slice(0,OPERATOR_PLANE_ISOLATION.maximumClosedRows),crystalWallClosedDashboardRows:crystalWallClosed.sort((a,b)=>Number(b.closedAtMs||0)-Number(a.closedAtMs||0)).slice(0,OPERATOR_PLANE_ISOLATION.maximumClosedRows),greatHornOpenDashboardRows:greatHornOpen.slice(0,OPERATOR_PLANE_ISOLATION.maximumClosedRows),greatHornClosedDashboardRows:greatHornClosed.sort((a,b)=>Number(b.closedAtMs||0)-Number(a.closedAtMs||0)).slice(0,OPERATOR_PLANE_ISOLATION.maximumClosedRows),legacyClosedDashboardRows:legacyClosed.sort((a,b)=>Number(b.closedAtMs||0)-Number(a.closedAtMs||0)).slice(0,OPERATOR_PLANE_ISOLATION.maximumClosedRows),closedDashboardRows:closedRows.filter(e=>(R17_GOLDEN_CAPITAL_CONCEPTS.includes(e.conceptName)||isAthenaCapitalEntry(e))&&executionScopeMatches(e,settings)&&e.status==='closed').concat(closed).sort((a,b)=>Number(b.closedAtMs||0)-Number(a.closedAtMs||0)).slice(0,OPERATOR_PLANE_ISOLATION.maximumClosedRows)};
  }

  buildAuroraSummary(entries = []) {
    const protectedRows=(entries||[]).filter((e)=>PORTFOLIO_CONCEPTS.has(e.conceptName)&&e?.entryConfig?.aurora?.version===AURORA_EXECUTION.version&&e.entryConfig.aurora.frozen===true);
    const exits=protectedRows.filter((e)=>e.status==='closed'&&['hard_stop_loss','aurora_covenant_fault'].includes(String(e.closeReason||'')));
    const active=protectedRows.filter((e)=>openLike(e.status));
    const avg=(rows,fn)=>rows.length?rows.reduce((sum,e)=>sum+Number(fn(e)||0),0)/rows.length:0;
    let avoided=0,forgone=0,observable=0,finalized=0,finalCapitalPreserved=0;
    for(const e of exits){
      const v=this.quoteView(e);
      if(!['LIVE','FINALIZED'].includes(v.dataState)||e.exitPriceCents==null)continue;
      const qty=Math.max(0,Number(e.count||0));
      const delta=(Number(e.exitPriceCents)-Number(v.priceCents))*qty;
      if(delta>0)avoided+=delta;else if(delta<0)forgone+=-delta;
      observable+=1;
      if(v.dataState==='FINALIZED'){finalized+=1;if(delta>0)finalCapitalPreserved+=delta;}
    }
    const recovered=exits.filter((e)=>Number(e.recoveryToGreenAtMs||0)>0).length;
    const recoveryObserved=exits.filter((e)=>e.researchTrackingComplete===true||Number(e.recoveryToGreenAtMs||0)>0).length;
    const bands={};
    for(const e of protectedRows){
      const band=String(e.entryConfig?.aurora?.entryBand||'unknown');
      const b=bands[band]||(bands[band]={protected:0,active:0,exits:0,realizedPnlCents:0,averageStopDistanceCents:0,_stopTotal:0});
      b.protected+=1;b._stopTotal+=Number(e.entryConfig.aurora.stopDistanceCents||0);
      if(openLike(e.status))b.active+=1;
      if(e.status==='closed'&&['hard_stop_loss','aurora_covenant_fault'].includes(String(e.closeReason||''))){b.exits+=1;b.realizedPnlCents+=Number(e.pnlCents||0);}
    }
    for(const b of Object.values(bands)){b.averageStopDistanceCents=b.protected?b._stopTotal/b.protected:0;delete b._stopTotal;}
    return {
      version:AURORA_EXECUTION.version,policyRevision:AURORA_EXECUTION.policyRevision,damageControlPercent:Number(this.settings.auroraDamageControlPercent??AURORA_EXECUTION.defaultDamageControlPercent),maximumEconomicLossRatio:Number(this.settings.auroraDamageControlPercent??AURORA_EXECUTION.defaultDamageControlPercent)/100,
      protectedHunters:protectedRows.length,activeAuroraPositions:active.length,auroraExits:exits.length,
      averageAuroraStopCents:avg(protectedRows,e=>e.entryConfig.aurora.stopDistanceCents),
      averageEconomicLossRatio:avg(protectedRows,e=>e.entryConfig.aurora.economicLossRatioAtDanger),
      realizedAuroraPnlCents:exits.reduce((sum,e)=>sum+Number(e.pnlCents||0),0),
      averageAuroraLossCents:exits.length?exits.reduce((sum,e)=>sum+Math.min(0,Number(e.pnlCents||0)),0)/exits.length:0,
      recoveredAfterAuroraExit:recovered,recoveryObserved,recoveryRate:recoveryObserved?recovered/recoveryObserved:null,
      falseStopEvidence:recovered,
      counterfactual:{label:'COUNTERFACTUAL',observableExits:observable,finalizedExits:finalized,capitalPreservedCents:finalCapitalPreserved,lossAvoidedCents:avoided,forgoneUpsideCents:forgone,netProtectionValueCents:avoided-forgone,basis:'post_exit_current_or_final_mark_vs_actual_exit_gross_contract_delta'},
      averageTimeToAuroraMs:avg(exits,e=>Math.max(0,Number(e.closedAtMs||0)-Number(e.openedAtMs||0))),entryBands:bands,
    };
  }

  buildInfinityBreakSummary(entries=[]){
    const rows=(entries||[]).filter(e=>PORTFOLIO_CONCEPTS.has(e.conceptName)&&String(e?.entryConfig?.infinityBreak?.version||'')===INFINITY_BREAK.version);
    const closed=rows.filter(e=>e.status==='closed'&&e.closeReason==='infinity_break');
    const active=rows.filter(e=>openLike(e.status));
    const pnl=closed.reduce((sum,e)=>sum+Number(e.pnlCents||0),0);
    return{version:INFINITY_BREAK.version,policyRevision:INFINITY_BREAK.policyRevision,role:INFINITY_BREAK.role,authority:INFINITY_BREAK.authority,positionsObserved:rows.length,activePositions:active.length,breaksExecuted:closed.length,realizedPnlCents:pnl,averageProfitCents:closed.length?pnl/closed.length:0,averageTimeToBreakMs:closed.length?closed.reduce((sum,e)=>sum+Math.max(0,Number(e.closedAtMs||0)-Number(e.openedAtMs||0)),0)/closed.length:0,minimumNetPerOriginalContractCents:Number(this.settings.infinityBreakMinNetPerOriginalContractCents??INFINITY_BREAK.defaultMinimumNetPerOriginalContractCents),requiredFreshConfirmations:Number(this.settings.infinityBreakRequiredConfirmations??INFINITY_BREAK.defaultRequiredFreshConfirmations),maximumBookAgeMs:Number(this.settings.infinityBreakMaximumBookAgeMs??INFINITY_BREAK.defaultMaximumBookAgeMs),confirmationWindowMs:Number(this.settings.infinityBreakConfirmationWindowMs??INFINITY_BREAK.defaultConfirmationWindowMs),fullPositionOnly:true,lossAuthority:INFINITY_BREAK.lossAuthority};
  }

  resourcePressureForRss(rssBytes=0){
    const mib=Math.max(0,Number(rssBytes||0))/(1024*1024);
    if(mib>=RUNTIME_RESOURCE_GOVERNOR.hardResearchShedAtMiB)return 'HARD_RESEARCH_SHED';
    if(mib>=RUNTIME_RESOURCE_GOVERNOR.tradePriorityAtMiB)return 'TRADE_PRIORITY';
    if(mib>=RUNTIME_RESOURCE_GOVERNOR.pressureAtMiB)return 'PRESSURE';
    if(mib>=RUNTIME_RESOURCE_GOVERNOR.compactAtMiB)return 'COMPACT';
    return 'GREEN';
  }

  resourceProtectedCrashTickers(){
    return new Set([
      ...(this.market?.wanted||[]),...(this.protectedTickers||[]),...(this.recoveryPriorityTickers||[]),...(this.greatHornPriorityTickers||[]),
      ...(this.crashPriorityTickers||[]),...(this.feederPriorityTickers||[]),
    ].filter(Boolean).map(String));
  }

  applyResourceGovernance({memory=null,force=false}={}){
    const mem=memory&&typeof memory==='object'?memory:process.memoryUsage();
    const rssBytes=Math.max(0,Number(mem.rss||0));
    const next=this.resourcePressureForRss(rssBytes);
    const prior=this.resourcePressureState||'GREEN';
    const at=Date.now(),transitioned=next!==prior;
    if(transitioned)this.resourceGovernorTransitions+=1;
    this.resourcePressureState=next;
    this.resourceResearchDeferred=['PRESSURE','TRADE_PRIORITY','HARD_RESEARCH_SHED'].includes(next);
    // RGM5 single-flight cadence: collectState() may sample resources between
    // the 5-second governor timer ticks. Sampling must not repeat the expensive
    // compaction/maintenance action inside the same cadence window.
    if(!force&&!transitioned&&Number(this.resourceGovernorLastActionAtMs||0)>0&&at-Number(this.resourceGovernorLastActionAtMs)<RUNTIME_RESOURCE_GOVERNOR.sampleIntervalMs){
      this.resourceGovernorLastResult={...(this.resourceGovernorLastResult||{}),pressureState:next,priorPressureState:prior,rssBytes,researchDeferred:this.resourceResearchDeferred,suppressedDuplicateAction:true,sampledAtMs:at};
      return this.resourceGovernorLastResult;
    }
    const crashLimit=RUNTIME_RESOURCE_GOVERNOR.crashStateLimits[next]||RUNTIME_RESOURCE_GOVERNOR.crashStateLimits.GREEN;
    const fsiLimit=RUNTIME_RESOURCE_GOVERNOR.fsiObservationLimits[next]||RUNTIME_RESOURCE_GOVERNOR.fsiObservationLimits.GREEN;
    const protectedTickers=this.resourceProtectedCrashTickers();
    const crash=this.learning?.compactForMemoryPressure?.({limit:crashLimit,protectedTickers})||null;
    let phoenix=null;
    if(this.phoenixCosmo){const limits={GREEN:1024,COMPACT:768,PRESSURE:512,TRADE_PRIORITY:256,HARD_RESEARCH_SHED:128};phoenix=this.phoenixCosmo.compact?.({maximumStates:limits[next]||512})||null;}
    let fsi=null;
    if(this.feederSignalIntel){
      if(next==='GREEN')this.feederSignalIntel.restoreNormalObservationLimit?.();
      fsi=this.feederSignalIntel.compactForMemoryPressure?.(fsiLimit)||null;
    }
    // MRM1 is non-authority housekeeping only: prune caches outside the current
    // wanted/protected universe, release orphaned recovery buffers, and perform
    // bounded invalid-book repair. It never discards wanted trading truth.
    let marketMaintenance=null;
    try{marketMaintenance=this.market?.maintenance?.({now:at,pressureState:next})||null;}catch(error){marketMaintenance={error:String(error?.message||error)};}
    if(this.resourceResearchDeferred){this.stateSnapshotCache=null;this.stateSnapshotAtMs=0;}
    this.learning?.retryProfitObservations?.();
    this.memoryTelemetry ||= new MemoryTelemetry();
    const sample=this.memoryTelemetry.sample({
      governorTransitions:this.resourceGovernorTransitions,governorActions:this.resourceGovernorActions,
      entryQueue:this.entryEvaluationQueue?.snapshot?.(),protectionQueue:this.quoteProtectionQueue?.snapshot?.(),
      starlight:{watches:this.starlightRecoveryWatches?.size||0,activeQuoteWorkers:this.starlightRecoveryQuoteJobs?.size||0,
        pendingQuoteWatches:this.starlightRecoveryPendingQuotes?.size||0,quoteOverflows:this.starlightRecoveryStats?.pendingQuoteOverflows||0},
      learning:this.learning?.resourceSnapshot?.(),database:this.db?.resourceSnapshot?.(),
      export:this.ledgerExportMemory||null,
      market:{quotes:this.market?.quotes?.size||0,books:this.market?.books?.size||0,histories:this.market?.histories?.size||0,wanted:this.market?.wanted?.size||0},
      protection:this.profitGuard?.resourceSnapshot?.(),
    });
    const namedQueues=Object.entries(this).filter(([,q])=>q instanceof BoundedCoalescingQueue)
      .map(([name,q])=>({name,...q.snapshot()}));
    const cpu=process.cpuUsage(),elapsed=this.livenessCpuAtNs?Number(process.hrtime.bigint()-this.livenessCpuAtNs)/1000:0;
    const cpuPercent=elapsed>0?100*((cpu.user-(this.livenessCpuUsage?.user||0))+(cpu.system-(this.livenessCpuUsage?.system||0)))/elapsed:0;
    this.livenessCpuAtNs=process.hrtime.bigint();this.livenessCpuUsage=cpu;
    try{this.tradingLivenessRecorder().sample({settings:this.settings,memory:sample,pressure:next,
      workers:this.operational?.workerSnapshot?.()||[],queues:namedQueues,health:this.health||{},
      broker:this.kalshi?.resourceSnapshot?.()||{},market:sample.counters?.market||{},
      learning:sample.counters?.learning||{},database:sample.counters?.database||{},cpuPercent});}catch{}
    if(!this.memoryLastLogAtMs||at-this.memoryLastLogAtMs>=30000){
      this.memoryLastLogAtMs=at;console.log(JSON.stringify({event:'sag_memory_sample',...sample}));
    }
    this.resourceGovernorActions+=1;
    this.resourceGovernorLastActionAtMs=at;
    this.resourceGovernorLastResult={pressureState:next,priorPressureState:prior,rssBytes,crash,phoenix,fsi,marketMaintenance,researchDeferred:this.resourceResearchDeferred,protectedCrashTickers:protectedTickers.size,suppressedDuplicateAction:false,sampledAtMs:at};
    return this.resourceGovernorLastResult;
  }

  resourceUsageSnapshot() {
    const sampledAtNs=process.hrtime.bigint();
    const cpu=process.cpuUsage();
    const priorAtNs=typeof this.resourceSampleAtNs==='bigint'?this.resourceSampleAtNs:sampledAtNs;
    const priorCpu=this.resourceCpuUsage&&Number.isFinite(Number(this.resourceCpuUsage.user))&&Number.isFinite(Number(this.resourceCpuUsage.system))?this.resourceCpuUsage:cpu;
    const elapsedMicros=Math.max(0,Number(sampledAtNs-priorAtNs)/1000);
    const cpuMicros=Math.max(0,Number(cpu.user)-Number(priorCpu.user)+Number(cpu.system)-Number(priorCpu.system));
    const cpuPercent=elapsedMicros>0?Math.max(0,100*cpuMicros/elapsedMicros):0;
    this.resourceSampleAtNs=sampledAtNs;
    this.resourceCpuUsage=cpu;
    const memory=process.memoryUsage();
    const rssBytes=Math.max(0,Number(memory.rss||0));
    const MiB=1024*1024;
    const status=rssBytes>=RUNTIME_RESOURCE_GOVERNOR.criticalRssMiB*MiB?'HIGH':rssBytes>=RUNTIME_RESOURCE_GOVERNOR.warningRssMiB*MiB?'WATCH':'NORMAL';
    const pressureState=this.resourcePressureForRss(rssBytes);
    return {
      version:RUNTIME_RESOURCE_GOVERNOR.version,memoryRepairVersion:MEMORY_REPAIR_VERSION,memoryTelemetry:this.memoryTelemetry?.last||null,status,sampledAtMs:Date.now(),
      preferredRssCeilingMiB:RUNTIME_RESOURCE_GOVERNOR.preferredRssCeilingMiB,
      warningRssMiB:RUNTIME_RESOURCE_GOVERNOR.warningRssMiB,
      criticalRssMiB:RUNTIME_RESOURCE_GOVERNOR.criticalRssMiB,hardCeilingMiB:RUNTIME_RESOURCE_GOVERNOR.hardCeilingMiB,
      pressureState,resourceGovernorTransitions:Number(this.resourceGovernorTransitions||0),resourceGovernorActions:Number(this.resourceGovernorActions||0),resourceGovernorLastActionAtMs:Number(this.resourceGovernorLastActionAtMs||0),resourceGovernorLastResult:this.resourceGovernorLastResult,
      researchDeferred:this.resourceResearchDeferred===true,tradingAuthority:RUNTIME_RESOURCE_GOVERNOR.tradingAuthority,
      authority:'TELEMETRY_AND_NON_AUTHORITY_CACHE_GOVERNANCE',
      tradingLiveness:this.tradingLiveness?.snapshot?.()||null,
      linkedTradingFunnel:this.tradingFunnelSnapshot(),
      diagnosticWriter:this.runtimeDiagnosticReporter?.snapshot?.()||null,
      quoteProtectionResearch:this.quoteProtectionResearchReporter?.snapshot?.()||null,
      cpuPercent,uptimeSeconds:process.uptime(),pid:process.pid,
      memory:{rssBytes,heapUsedBytes:Number(memory.heapUsed||0),heapTotalBytes:Number(memory.heapTotal||0),externalBytes:Number(memory.external||0),arrayBuffersBytes:Number(memory.arrayBuffers||0)},
      operatorPlane:{...(this.operatorPlaneStats||{}),slowTelemetryTtlMs:OPERATOR_PLANE_ISOLATION.slowTelemetryTtlMs,targetStateBytes:OPERATOR_PLANE_ISOLATION.targetStateBytes,slowTelemetryAgeMs:this.operatorTelemetryAtMs?Math.max(0,Date.now()-this.operatorTelemetryAtMs):null,
        optionalReadLane:{inflight:this.operatorOptionalLane?.inflight?.size||0,limit:STATE_DB_FANOUT_MAX,started:this.operatorOptionalLane?.started||0,completed:this.operatorOptionalLane?.completed||0,failed:this.operatorOptionalLane?.failed||0,refused:this.operatorOptionalLane?.refused||0,highWatermark:this.operatorOptionalLane?.highWatermark||0}},
      queues:{
        entry:this.entryEvaluationQueue?.snapshot?.()||{},
        protection:this.quoteProtectionQueue?.snapshot?.()||{},
        anotherDimension:this.anotherDimensionQueue?.snapshot?.()||{},
        justiceArrow:this.justiceArrowQueue?.snapshot?.()||{},
      },
      entryAdmission:this.entryAdmissionSnapshot?.()||{},
      workload:{version:DATABASE_PRESSURE_ISOLATION.version,entryAdmissionControl:ENTRY_ADMISSION_CONTROL.version,quoteProtectionScope:DATABASE_PRESSURE_ISOLATION.quoteProtectionScope,entryWorkers:ENTRY_EVALUATION_CONCURRENCY,protectionWorkers:QUOTE_PROTECTION_CONCURRENCY,ordinaryPoolReservedHeadroom:DATABASE_PRESSURE_ISOLATION.ordinaryPoolReservedHeadroom,lowPriorityPersistenceConcurrency:DATABASE_PRESSURE_ISOLATION.lowPriorityPersistenceConcurrency,lowPriorityPersistenceMaximumPending:DATABASE_PRESSURE_ISOLATION.lowPriorityPersistenceMaximumPending,lowPriorityPersistenceScope:DATABASE_PRESSURE_ISOLATION.lowPriorityPersistenceScope,lowPriorityPersistenceMaximumBatchBytes:DATABASE_PRESSURE_ISOLATION.lowPriorityPersistenceMaximumBatchBytes,fsiPersistenceRevision:DATABASE_PRESSURE_ISOLATION.fsiPersistenceRevision,fsiPersistenceBatchSize:DATABASE_PRESSURE_ISOLATION.fsiPersistenceBatchSize,referenceSignalSweepIntervalMs:REFERENCE_SIGNAL_SWEEP_MS,lastReferenceSweepMs:this.lastReferenceSweepMs||0,postExitResearchSweepIntervalMs:POST_EXIT_RESEARCH.sweepIntervalMs,postExitResearchMaximumRowsPerSweep:POST_EXIT_RESEARCH.maximumRowsPerSweep,lastPostExitResearchMs:this.lastPostExitResearchMs||0,stateCollectionSingleFlight:true,stateSnapshotTtlMs:STATE_SNAPSHOT_TTL_MS,stateDbFanoutMaximum:STATE_DB_FANOUT_MAX,stateCollectionCount:Number(this.stateCollectionCount||0),stateSnapshotAgeMs:this.stateSnapshotAtMs?Math.max(0,Date.now()-this.stateSnapshotAtMs):null},
      database:this.db?.resourceSnapshot?.()||{},
      market:this.market?.resourceSnapshot?.()||{},
      gameClock:this.gameClock?.resourceSnapshot?.()||{},
      cardFingerprintCache:r17CardFingerprintCacheSnapshot(),
      feederSignalIntel:this.feederSignalIntel?.resourceSnapshot?.()||{},
      learning:this.learning?.resourceSnapshot?.()||{},
      strategy:this.strategy?.resourceSnapshot?.()||{},
      shadowAttack:{universe:'Gemini',activeCosmosTickers:Number(this.activeCosmosByTicker?.size||0),sourcePeaks:Number(this.anotherDimensionSourcePeaks?.size||0),anotherDimensionOpen:Number(this.anotherDimensionOpenByTicker?.size||0),anotherDimensionRecent:Number(this.anotherDimensionRecent?.size||0),anotherDimensionRuntime:Number(this.anotherDimensionRuntime?.size||0),openAttemptBookDedup:Number(this.geminiOpenAttemptBookMs?.size||0),maximumRecent:ANOTHER_DIMENSION.maximumRecentResults},
      profitGuard:this.profitGuard?.resourceSnapshot?.()||{},
    };
  }

  invalidateOperatorTelemetry() { this.operatorTelemetryAtMs=0; }

  // Industrial operator/database isolation: a UI deadline does not cancel a
  // node-postgres query. Never start fresh optional reads over the unfinished
  // ones. Exactly two REAL underlying operations may exist across telemetry
  // and optional aggregate reads, including after their HTTP wait times out.
  // This cannot create orders, change money or alter any trading admission.
  async operatorOptionalRead(key,read,{deadlineMs=2300}={}){
    const lane=this.operatorOptionalLane||(this.operatorOptionalLane={inflight:new Map(),started:0,completed:0,failed:0,refused:0,highWatermark:0});
    let pending=lane.inflight.get(key);
    if(!pending){
      if(lane.inflight.size>=STATE_DB_FANOUT_MAX){
        lane.refused+=1;
        const error=new Error('optional_operator_read_capacity');error.code='OPTIONAL_READ_CAPACITY';throw error;
      }
      lane.started+=1;
      const job=Promise.resolve().then(read);
      pending=job.then(value=>{lane.completed+=1;return value;},error=>{lane.failed+=1;throw error;})
        .finally(()=>{if(lane.inflight.get(key)===pending)lane.inflight.delete(key);});
      lane.inflight.set(key,pending);
      lane.highWatermark=Math.max(lane.highWatermark,lane.inflight.size);
    }
    let timer;
    try{
      return await Promise.race([pending,new Promise((_,reject)=>{
        timer=setTimeout(()=>{const error=new Error('optional_operator_read_deadline');error.code='OPTIONAL_READ_DEADLINE';reject(error);},deadlineMs);
        timer.unref?.();
      })]);
    }finally{if(timer!==undefined)clearTimeout(timer);}
  }

  async operatorTelemetrySnapshot({force=false}={}) {
    const now=Date.now();
    const settings={...this.settings};
    const scopeKey=JSON.stringify([settings.systemName,settings.ownerId,settings.mode,Number(settings.resetTimestampMs||0)]);
    // R6: optional operator reads must yield to trade, protection, and financial
    // database work during resource pressure. They must neither queue new SQL
    // nor report stale cached telemetry as current/complete.
    if(this.resourceResearchDeferred===true){
      const prior=this.operatorTelemetryCacheScopeKey===scopeKey?this.operatorTelemetryCache||{}:{};
      return {trackers:prior.trackers||[],trackerAggregate:prior.trackerAggregate||null,
        audit:prior.audit||[],recoveryTracking:Number(prior.recoveryTracking||0),
        atomicThunder:prior.atomicThunder||{},opportunitySummary:prior.opportunitySummary||{},
        diagnosticTelemetryComplete:false,
        diagnosticTelemetryFailedFields:['trackers','trackerAggregate','audit','recoveryTracking','atomicThunder','opportunitySummary'],
        diagnosticTelemetryStatus:'RESOURCE_SHED'};
    }
    if(!force&&this.operatorTelemetryCacheScopeKey===scopeKey&&this.operatorTelemetryCache
      &&now-this.operatorTelemetryAtMs<=OPERATOR_PLANE_ISOLATION.slowTelemetryTtlMs)return this.operatorTelemetryCache;
    if(this.operatorTelemetryPromise&&this.operatorTelemetryPromiseScopeKey===scopeKey)return this.operatorTelemetryPromise;
    const run=(async()=>{
      const jobs=[
        ()=>typeof this.db.trackerDashboardRows==='function'?this.db.trackerDashboardRows(settings.systemName,100):this.db.trackers(settings.systemName,100),
        ()=>typeof this.db.trackerSummary==='function'?this.db.trackerSummary(settings.systemName):null,
        ()=>this.db.recentAudit(OPERATOR_PLANE_ISOLATION.maximumAuditRows),
        ()=>this.db.recoveryTrackingCount(settings.systemName),
        ()=>typeof this.db.atomicThunderStats==='function'?this.db.atomicThunderStats(settings.systemName):{observedHunters:0,opportunitiesDetected:0,harvestsExecuted:0,invalidOpportunitiesBlocked:0,confirmationResets:0,realizedPnlCents:0,averageProfitCents:0,averageTimeToHarvestMs:0,lossesAvoided:0,avoidedLossCents:0,forgoneUpsideCents:0,researchComplete:0,recent:[]},
        ()=>typeof this.db.opportunitySummary==='function'?this.db.opportunitySummary(settings.systemName):{total:0,fire:0,watch:0,reject:0,expired:0,clean:0,toxicLate:0,falseBolt:0,expiredNoImpulse:0,complete:0},
      ];
      const failed=[];
      const queryResults=await mapLimit(jobs,STATE_DB_FANOUT_MAX,async(job,index)=>{
        try{
          return await this.operatorOptionalRead(`telemetry:${scopeKey}:${index}`,job);
        }catch(error){
          failed.push(index);
          // Classification only; no SQL, broker payload or private records.
          console.error('sag_operator_optional_telemetry_failed',index,String(error?.code||'optional_read_failed'));
          return undefined;
        }
      });
      // A settings/mode/clone change may never reuse old telemetry as current.
      const prior=this.operatorTelemetryCacheScopeKey===scopeKey?this.operatorTelemetryCache||{}:{};
      const fields=['trackers','trackerAggregate','audit','recoveryTracking','atomicThunder','opportunitySummary'];
      const [trackers,trackerAggregate,audit,recoveryTracking,atomicThunder,opportunitySummary]=queryResults.map((v,i)=>v===undefined?prior[fields[i]]:v);
      const value={trackers:trackers||[],trackerAggregate:trackerAggregate||null,audit:audit||[],recoveryTracking:Number(recoveryTracking||0),atomicThunder:atomicThunder||{},opportunitySummary:opportunitySummary||{},
        diagnosticTelemetryComplete:failed.length===0,diagnosticTelemetryFailedFields:failed.map(i=>fields[i])};
      if(cosmoBookKey(this.settings)===scopeKey){this.operatorTelemetryCache=value;this.operatorTelemetryAtMs=Date.now();this.operatorTelemetryCacheScopeKey=scopeKey;}return value;
    })();
    this.operatorTelemetryPromise=run;this.operatorTelemetryPromiseScopeKey=scopeKey;
    try{return await run;}finally{if(this.operatorTelemetryPromise===run){this.operatorTelemetryPromise=null;this.operatorTelemetryPromiseScopeKey=null;}}
  }

  recordOperatorPayload({bytes=0,serializeMs=0,sse=false}={}){
    const st=this.operatorPlaneStats||(this.operatorPlaneStats={version:OPERATOR_PLANE_ISOLATION.version,collections:0,lastCollectionMs:0,maxCollectionMs:0,averageCollectionMs:0,lastPayloadBytes:0,maxPayloadBytes:0,ssePushes:0,lastSsePushAtMs:0,lastSerializeMs:0,maxSerializeMs:0});
    st.lastPayloadBytes=Math.max(0,Number(bytes)||0);st.maxPayloadBytes=Math.max(Number(st.maxPayloadBytes||0),st.lastPayloadBytes);
    st.lastSerializeMs=Math.max(0,Number(serializeMs)||0);st.maxSerializeMs=Math.max(Number(st.maxSerializeMs||0),st.lastSerializeMs);
    if(sse){st.ssePushes=Number(st.ssePushes||0)+1;st.lastSsePushAtMs=Date.now();}
  }

  compactAthenaForDashboard(a={}){
    const d=a?.lastDecision&&typeof a.lastDecision==='object'?a.lastDecision:null;
    const top=d?.ranking?.[0]||null;
    const green=d?.fireCommand?.decisionEvidence?.greenTrigger||null;
    return {
      version:a.version||ATHENA_COMMANDER.version,policyRevision:a.policyRevision||null,loadedAtMs:Number(a.loadedAtMs||0)||null,
      memory:a.memory?{version:a.memory.version||null,memoryHash:a.memory.memoryHash||null,entryRows:Number(a.memory.entryRows||0),opportunityRows:Number(a.memory.opportunityRows||0),profitEpisodeRows:Number(a.memory.profitEpisodeRows||0),profileCount:Number(a.memory.profileCount||0),load:a.memory.load?{state:a.memory.load.state||null,lastError:a.memory.load.lastError||null}:null}:null,
      decisions:Number(a.decisions||0),fire:Number(a.fire||0),watch:Number(a.watch||0),reject:Number(a.reject||0),expired:Number(a.expired||0),survivalCertified:Number(a.survivalCertified||0),survivalRejected:Number(a.survivalRejected||0),
      lastDecision:d?{decision:d.decision||null,selectedAttack:d.selectedAttack||null,selectedAttackDisplay:d.selectedAttackDisplay||null,reason:d.reason||null,configuredTargetNetPerOriginalContractCents:d.configuredTargetNetPerOriginalContractCents??null,boltId:d.boltId||null,ranking:top?[{expectedNetPerOriginalContractCents:top.expectedNetPerOriginalContractCents??null,targetHitProbability:top.targetHitProbability??null}]:[],fireCommand:green?{decisionEvidence:{greenTrigger:{cosmo:green.cosmo||null,moveCents:green.moveCents??null}}}:null}:null,
      scarletNeedle:a.scarletNeedle?{version:a.scarletNeedle.version||null,armed:Number(a.scarletNeedle.armed||0),strategicAuthority:a.scarletNeedle.strategicAuthority===true}:null,
      arayashiki:a.arayashiki?{version:a.arayashiki.version||null,policyRevision:a.arayashiki.policyRevision||null,role:a.arayashiki.role||null}:null,
      soul:a.soul?{version:a.soul.version||null,policyRevision:a.soul.policyRevision||null,color:a.soul.color||null,openStories:Number(a.soul.openStories||0),ledger:a.soul.ledger||null}:null,
    };
  }

  compactDashboardEntry(e={}){
    const x=this.decorateEntry(e);const a=x.aurora||null;const v=x.virtualExecution||null;
    const profitAuthority=x.entryConfig?.profitAuthority||x.entryConfig?.infinityBreak?.version||null;
    return {
      ...financialHistoryState(x),
      executionClass:isShadowSaintEntry(x)?'SHADOW_SAINT':(x.executionClass||'LEGACY_UNCLASSIFIED'),
      id:x.id||null,systemName:x.systemName||null,ownerId:x.ownerId||null,archived:x.archived===true,ticker:x.ticker||null,eventTicker:x.eventTicker||null,marketTitle:x.marketTitle||'',conceptName:x.conceptName||'',executionAttackName:x.executionAttackName||x.conceptName||'',sourceFeeder:x.sourceFeeder||null,sourceTradeId:x.sourceTradeId||null,mode:x.mode||null,status:x.status||null,
      entryPriceCents:x.entryPriceCents??null,exitPriceCents:x.exitPriceCents??null,currentPriceCents:x.currentPriceCents??null,currentBidCents:x.currentBidCents??null,currentAskCents:x.currentAskCents??null,peakPriceCents:x.peakPriceCents??null,stopPriceCents:x.stopPriceCents??null,count:x.count??0,remainingCount:x.remainingCount??0,pnlCents:x.pnlCents??0,positionPnlCents:x.positionPnlCents??null,unrealizedCents:x.unrealizedCents??null,valuationComplete:x.valuationComplete!==false,valuationReason:x.valuationReason||null,positionExposureConfirmed:x.positionExposureConfirmed===true,
      lowestPriceAfterEntryCents:x.lowestPriceAfterEntryCents??null,maeCents:x.maeCents??null,maeAfterEntryMs:x.maeAfterEntryMs??null,recoveryToEntryMs:x.recoveryToEntryMs??null,recoveryToGreenMs:x.recoveryToGreenMs??null,closeReason:x.closeReason||null,openedAtMs:x.openedAtMs??null,closedAtMs:x.closedAtMs??null,updatedAtMs:x.updatedAtMs??null,dataState:x.dataState||null,quoteAgeMs:x.quoteAgeMs??null,gameMinutes:x.gameMinutes??null,liveStatus:x.liveStatus||null,
      aurora:a?{version:a.version||null,frozen:a.frozen===true,damageControlPercent:a.damageControlPercent??null,maximumEconomicLossRatio:a.maximumEconomicLossRatio??null,dangerPriceCents:a.dangerPriceCents??a.dangerLineCents??null,dangerLineCents:a.dangerLineCents??a.dangerPriceCents??null}:null,
      auroraStopWindow:auroraStopWindowView(x),
      entryConfig:{executionClass:isShadowSaintEntry(x)?'SHADOW_SAINT':(x.executionClass||'LEGACY_UNCLASSIFIED'),profitAuthority,
        greatHornRecovery:x.conceptName==='Great Horn Recovery'?{watchId:x.entryConfig?.greatHornRecovery?.watchId||null,groupId:x.entryConfig?.greatHornRecovery?.groupId||null,seat:x.entryConfig?.greatHornRecovery?.seat??null,parentEntryId:x.entryConfig?.greatHornRecovery?.parentEntryId||null}:null,infinityBreak:x.entryConfig?.infinityBreak?{version:x.entryConfig.infinityBreak.version||null,minimumNetPerOriginalContractCents:x.entryConfig.infinityBreak.minimumNetPerOriginalContractCents??null}:null,virtualInfinity:x.entryConfig?.virtualInfinity?{requiredFreshConfirmations:x.entryConfig.virtualInfinity.requiredFreshConfirmations??null}:null},
      postExitCurrentPriceCents:x.postExitCurrentPriceCents??null,postExitDeltaFromExitCents:x.postExitDeltaFromExitCents??null,postExitBestPriceCents:x.postExitBestPriceCents??null,postExitBestDeltaCents:x.postExitBestDeltaCents??null,postExitMissedUpsideCents:x.postExitMissedUpsideCents??null,postExitWorstPriceCents:x.postExitWorstPriceCents??null,postExitWorstDeltaCents:x.postExitWorstDeltaCents??null,postExitLossAvoidedCents:x.postExitLossAvoidedCents??null,postExitResearchComplete:x.postExitResearchComplete===true,
      shadowPnlCents:x.shadowPnlCents??null,shadowMoveCents:x.shadowMoveCents??null,shadowState:x.shadowState||null,greenTriggerCents:x.greenTriggerCents??null,atomicThunderBoltId:x.atomicThunderBoltId||null,athenaSelectedAttack:x.athenaSelectedAttack||null,realEntryId:x.realEntryId||null,referencePnlCents:x.referencePnlCents??null,signalPriceCents:x.signalPriceCents??null,referenceOriginCents:x.referenceOriginCents??null,
      virtualExecution:v?{fullPositionExecutable:v.fullPositionExecutable===true,executableAverageBidCents:v.executableAverageBidCents??null,executableCount:v.executableCount??null,requiredCount:v.requiredCount??null,confirmations:v.confirmations??null,requiredConfirmations:v.requiredConfirmations??null,targetNetPerOriginalContractCents:v.targetNetPerOriginalContractCents??null,holdReason:v.holdReason||null,action:v.action||null}:null,
    };
  }

  invalidateStateSnapshot() { this.stateSnapshotAtMs=0; this.stateSnapshotCache=null; }

  operatorStateViewKey(){
    return operatorViewKey(this.settings,this.runtimeSettingsSafetyRevision,Boolean(this.simulationResetPromise||this.simulationResetPending||this.simulationMutationGate?.blocked));
  }

  async state({force=false}={}){
    // Reset/mode/Stop may complete while an older read is in flight. Drain
    // that single flight, discard its projection, and retry the new scope.
    for(let attempt=0;attempt<3;attempt++){
      const key=this.operatorStateViewKey();
      const now=Date.now(),pressure=String(this.resourcePressureState||'GREEN');
      const ttl=['PRESSURE','TRADE_PRIORITY','HARD_RESEARCH_SHED'].includes(pressure)?8_000:STATE_SNAPSHOT_TTL_MS;
      if(!force&&this.stateSnapshotCache&&this.stateSnapshotScopeKey===key&&now-this.stateSnapshotAtMs<=ttl)return this.stateSnapshotCache;
      if(!this.stateCollectionPromise){
        let run;
        run=Promise.resolve().then(()=>this.collectState()).then(snapshot=>{
          if(this.operatorStateViewKey()!==key){const e=new Error('operator_state_scope_superseded');e.code='STATE_SCOPE_SUPERSEDED';throw e;}
          this.stateSnapshotCache=snapshot;this.stateSnapshotScopeKey=key;this.stateSnapshotAtMs=Date.now();this.stateCollectionCount+=1;
          this.operatorStateLastCompletedAtMs=this.stateSnapshotAtMs;
          this.operatorStateLastDurationMs=Math.max(0,this.stateSnapshotAtMs-Number(this.operatorStateCollectionStartedAtMs||this.stateSnapshotAtMs));
          this.operatorStateLastFailureStage=null;this.operatorStateLastFailureCode=null;return snapshot;
        }).catch(error=>{
          if(error?.code==='STATE_SCOPE_SUPERSEDED')throw error;
          if(this.operatorStateViewKey()!==key||error?.message==='dashboard_scope_changed_during_collection'){const e=new Error('operator_state_scope_superseded');e.code='STATE_SCOPE_SUPERSEDED';throw e;}
          this.operatorStateLastFailedAtMs=Date.now();this.operatorStateFailures=Number(this.operatorStateFailures||0)+1;
          this.operatorStateLastDurationMs=Math.max(0,this.operatorStateLastFailedAtMs-Number(this.operatorStateCollectionStartedAtMs||this.operatorStateLastFailedAtMs));
          this.operatorStateLastFailureStage=String(this.operatorStateCollectionStage||'unknown').slice(0,40);
          const code=String(error?.code||error?.name||'unknown');
          this.operatorStateLastFailureCode=/^[a-zA-Z0-9_-]{1,64}$/.test(code)?code:'unknown';
          this.operatorStateCollectionStage='idle';throw error;
        }).finally(()=>{if(this.stateCollectionPromise===run)this.stateCollectionPromise=null;});
        this.stateCollectionPromise=run;this.stateCollectionScopeKey=key;
      }
      const flightKey=this.stateCollectionScopeKey;
      try{
        const snapshot=await this.stateCollectionPromise;
        if(flightKey===key&&this.operatorStateViewKey()===key)return snapshot;
      }catch(error){if(error?.code!=='STATE_SCOPE_SUPERSEDED')throw error;}
      force=false;
    }
    const e=new Error('operator_state_scope_unstable');e.code='STATE_SCOPE_SUPERSEDED';throw e;
  }

  async collectState() {
    const collectionStartedAt=Date.now();
    this.operatorStateCollectionStartedAtMs=collectionStartedAt;
    this.operatorStateCollectionStage='financial_performance';
    this.recomputeHealth();
    // R68 operator state is a compact display projection. Trading authority and
    // diagnostic fidelity stay on their own paths; dashboard polling may not
    // hydrate full JSON graphs from sag_entries.
    this.applyResourceGovernance();
    const p = await this.performance({dashboard:true});
    const activeCapitalByAttack=Object.fromEntries(['Athena Exclamation',...R17_GOLDEN_CAPITAL_CONCEPTS].map(name=>[name,p.byAttack[name]]));
    const activeCapital=combineExecutionStats(activeCapitalByAttack);
    this.operatorStateCollectionStage='shadow_projection';
    const shadowView=typeof this.db?.shadowDiagnostics==='function'
      ? await this.shadowDiagnostics({limit:60}).catch(error=>({rows:[],summary:null,error:String(error?.message||error),worker:this.shadowSaintStats||null}))
      : {rows:p.shadowSaints||[],summary:null,worker:this.shadowSaintStats||null};
    this.operatorStateCollectionStage='legacy_exposure';
    const legacyRealExposure=typeof this.db?.legacyRealOpenEntries==='function'
      ? await this.db.legacyRealOpenEntries(this.settings.systemName,{ownerId:this.settings.ownerId,mode:this.settings.mode,resetTimestampMs:this.settings.resetTimestampMs,reportingStartMs:dashboardReportingStartMs(this.settings)})
      : (p.entries||[]).filter(e=>PORTFOLIO_CONCEPTS.has(e.conceptName)
        &&(!['Lightning Plasma','Great Horn Recovery','Crystal Wall Recovery','Sagittarius Arrow Recovery','Scarlet Needle Recovery','Pegasus Ryu Sei Ken Recovery'].includes(e.conceptName)
          ||e.mode!==this.settings.mode||Number(e.openedAtMs)<dashboardReportingStartMs(this.settings))
        &&String(e.systemName)===String(this.settings.systemName)&&String(e.ownerId)===String(this.settings.ownerId)
        &&!e.archived&&!isShadowSaintEntry(e)&&openLike(e.status));
    const entries = p.active;
    // HF5: state is observability, never trading authority. Collect its DB
    // sections with a small fan-out instead of consuming all eight ordinary
    // PostgreSQL clients at once every SSE tick.
    // R54 operational state is intentionally small. Historical/research tables
    // are loaded only by an explicit diagnostics request, never every SSE tick.
    this.operatorStateCollectionStage='optional_telemetry';
    const operatorTelemetry=await this.operatorTelemetrySnapshot();
    this.operatorStateCollectionStage='final_projection';
    const {trackers,trackerAggregate,audit,recoveryTracking,atomicThunder,opportunitySummary}=operatorTelemetry;
    const patterns=[],sports=[],snapshots=[],crashEpisodes=[];
    const crashLearningFull = this.learning?.crashLearningSummary?.() || { version:'CI1', states:[], totalEpisodes:0, multipleCrashMarkets:0 };
    const {states:_operatorCrashStates,...crashLearning}=crashLearningFull;
    const profitLearning = this.learning?.profitLearningSummary?.() || { version:PROFIT_LEARNING_INTELLIGENCE.version, tracked:0, complete:0, postExitTracking:0, active:0 };
    const stopGuardRecoveryLearning = await this.learning?.stopGuardRecoverySummary?.().catch(()=>null) || { version:STOP_GUARD_RECOVERY_LEARNING.version, tracked:0, complete:0, recovered:0, decisionEvidenceMode:STOP_GUARD_RECOVERY_LEARNING.decisionEvidenceMode };
    const athenaFull = this.athena?.summary?.() || { version:ATHENA_BRAIN.version, ready:false, adaptiveMode:ATHENA_BRAIN.adaptiveMode, adaptiveDecisionWeight:0 };
    const athena = this.compactAthenaForDashboard(athenaFull);
    const entryPipelineFull = this.strategy?.entryPipelineSummary?.() || { version:'EPT1', attempts:0, opened:0, blocked:0, byStage:{}, byReason:{}, recent:[] };
    const entryPipeline={...entryPipelineFull,recent:Array.isArray(entryPipelineFull.recent)?entryPipelineFull.recent.slice(0,10):[]};
    const entryCandidateFunnelFull=this.entryCandidateFunnelSummary();
    const entryCandidateFunnel={...entryCandidateFunnelFull,recent:Array.isArray(entryCandidateFunnelFull.recent)?entryCandidateFunnelFull.recent.slice(0,10):[]};
    // R51: Cosmos strengthens Athena intelligence but is never a prerequisite
    // for a Bolt or for an Athena-authorized initial Attack.
    const initialExposureEnabled = [
      this.settings.momentumHunterEnabled === true ? 'Momentum Hunter' : null,
      this.settings.waveSurferEnabled === true ? 'Wave Surfer' : null,
      this.settings.crashRecoveryHunterEnabled === true ? 'Crash Recovery Hunter' : null,
      this.settings.recoveryHunterEnabled === true ? 'Recovery Hunter' : null,
      this.settings.justiceArrowEnabled === true ? 'Sagittarius Justice Arrow' : null,
      this.settings.athenaExclamationEnabled === true ? 'Athena Exclamation' : null,
      this.settings.scarletNeedleEnabled === true ? 'Scarlet Needle' : null,
      this.settings.lightningPlasmaEnabled === true ? 'Lightning Plasma' : null,
    ].filter(Boolean);
    const executionGate = this.entryExecutionGate();
    const referenceGate = this.referenceSignalGate();
    const entryPathWarnings = [];
    const enabledGoldSaints=[
      this.settings.waveSurferEnabled===true?'Wave Surfer':null,
      this.settings.crashRecoveryHunterEnabled===true?'Crash Recovery Hunter':null,
      this.settings.recoveryHunterEnabled===true?'Recovery Hunter':null,
      this.settings.momentumHunterEnabled===true?'Momentum Hunter':null,
      this.settings.lightningPlasmaEnabled===true?'Lightning Plasma':null,
      this.settings.scarletNeedleEnabled===true?'Scarlet Needle':null,
    ].filter(Boolean);
    if (this.settings.galacticExplosionEnabled===true) entryPathWarnings.push('Galactic Explosion ON: first valid door opens the ticker, then every enabled Attack whose own band and confirmation card pass may join that exact ticker');
    if (!initialExposureEnabled.length) entryPathWarnings.push('No currently enabled configuration can create an initial real Hunter exposure');
    if (referenceGate.allowed && !executionGate.allowed) entryPathWarnings.push(`Real Hunter execution blocked by ${executionGate.reason}; reference feeders remain active`);
    const entryPathConfiguration = {
      version:'APS2-ENTRY-PATH',capitalAttack:'Starlight Extinction (when enabled) + independent Lightning Plasma + independent Sagittarius Arrow',virtualRecoveryAttack:'Starlight Extinction (capital OFF)', authorityChain:'ATHENA_EXCLAMATION_VERIFIED_SHADOW_LOSS->(STARLIGHT_EXTINCTION_INDEPENDENT + LIGHTNING_PLASMA_CAPITAL_INDEPENDENT + SAGITTARIUS_ARROW_CAPITAL_INDEPENDENT); LIGHTNING_PLASMA_VERIFIED_CAPITAL_LOSS->GREAT_HORN->CRYSTAL_WALL; SAGITTARIUS_ARROW_VERIFIED_CAPITAL_LOSS->SCARLET_NEEDLE->PEGASUS_RYU_SEI_KEN', noBoltNoAttack:true, noBoltNoAttackExceptions:['SAGITTARIUS_JUSTICE_ARROW_V2_CRASH_RECOVERY_AUTHORITY','CRYSTAL_WALL_V3_CRASH_RECOVERY_AUTHORITY','CI1_WALL_CLONE_CRASH_RECOVERY_AUTHORITY'], cosmoGreenRequired:true, initialExposureEnabled, scarletNeedleContinuationEnabled:false, geminiEnabled:this.settings.geminiEnabled===true, anotherDimensionAttackEnabled:this.settings.geminiEnabled===true, justiceArrowIndependentEnabled:this.settings.justiceArrowEnabled===true, justiceArrowContinuationEnabled:false, crystalWallIndependentEnabled:this.settings.recoveryHunterEnabled===true, crystalWallContinuationEnabled:false, lightningPlasmaContinuationEnabled:false, lightningPlasmaLegacyFollowOnEnabled:false, lightningPlasmaProfitContinuation:{version:'Q17-R4-RETIRED',authority:'INDEPENDENT_VERIFIED_ATHENA_SHADOW_LOSS_ONLY',reference:'DURABLE_ATHENA_SHADOW_STOP',lossPolicy:'PLASMA_CAPITAL_LOSS_TO_GREAT_HORN_ONLY'}, recoveryFollowOnEnabled:false, warnings:entryPathWarnings,
      entryModeIsolation:'EMI1', referenceSignalEvaluationActive:referenceGate.allowed, referenceSignalGateReason:referenceGate.reason,
      realHunterExecutionAuthorized:executionGate.allowed, executionGateReason:executionGate.reason,
    };
    const conceptStats = p.conceptAggregate ? this.buildConceptStatsFromAggregate(p.conceptAggregate) : this.buildConceptStats(entries);
    // Reporting projection: only audited CAPITAL reports populate the Starlight
    // and Plasma attack-card metrics. Shadow diagnostics retain their own book.
    for(const name of ['Lightning Plasma','Crash Recovery Hunter']){
      const a=p.byAttack?.[name];if(!a)continue;
      const target=Array.isArray(conceptStats)?conceptStats.find(x=>x.concept===name||x.conceptName===name||x.name===name):conceptStats[name];
      if(target)Object.assign(target,{total:a.total,open:a.open,closed:a.closed,wins:a.wins,losses:a.losses,winRate:a.winRate,pnlCents:a.realizedCents,
        realizedCents:a.realizedCents,unrealizedCents:a.unrealizedCents,avgEntryCents:a.avgEntryCents,periodsComplete:a.periodsComplete,
        dayRealizedCents:a.dayRealizedCents,weekRealizedCents:a.weekRealizedCents,monthRealizedCents:a.monthRealizedCents,yearRealizedCents:a.yearRealizedCents});
    }
    for(const [name,a] of Object.entries(shadowView.summary?.byConcept||{})){
      // Lightning's card is financial; its ordinary shadow candidates remain
      // in virtual history. Every other Saint card is explicitly virtual.
      if(name==='Lightning Plasma'||name==='Crash Recovery Hunter')continue;
      const target=Array.isArray(conceptStats)?conceptStats.find(x=>x.name===name||x.conceptName===name):conceptStats[name];
      if(target)Object.assign(target,a);
    }
    const financialRows=entries.filter(e=>(R17_GOLDEN_CAPITAL_CONCEPTS.includes(e.conceptName)||isAthenaCapitalEntry(e))&&executionScopeMatches(e,p.reportingScope));
    const auroraExecution = {...this.buildAuroraSummary(financialRows),reportingScope:p.reportingScope,coverage:'retained_lightning_rows_not_full_history'};
    const infinityBreak = {...this.buildInfinityBreakSummary(financialRows),reportingScope:p.reportingScope,coverage:'retained_lightning_rows_not_full_history'};
    const atomicThunderBolt={...this.atomicThunderBolt?.summary?.(),episodes:opportunitySummary};
    // Main open-capital risk is current/before-reset funded exposure across all
    // seven attacks; SHADOW Starlight is never treated as real inventory.
    // Historical open genuine positions remain visible for protection.
    const openHunters=entries.filter(x=>executionCapital(x)&&actualOpenExposure(x)
      &&executionScopeMatches(x,p.reportingScope,{ignoreReset:true}))
      .map(x=>this.compactDashboardEntry(x));
    // R60: the real Attack is the durable forward authority for Cosmos -> Bolt -> FIRE
    // lineage. Reconstruct the reverse dashboard link from sourceTradeId so an
    // interrupted best-effort shadow-row back-link can never hide causality after
    // restart. The newest linked Attack wins when historical rows share a source.
    const realEntryByShadowId = new Map();
    for (const hunter of [...(p.hunters || [])].sort((a,b)=>Number(a.openedAtMs||0)-Number(b.openedAtMs||0))) {
      const sourceId=String(hunter?.sourceTradeId||'');
      if (!sourceId || !PORTFOLIO_CONCEPTS.has(hunter?.conceptName)) continue;
      realEntryByShadowId.set(sourceId,hunter);
    }
    const openFeeders = entries.filter((e) => ACTIVE_FEEDER_CONCEPTS.has(e.conceptName) && openLike(e.status)&&inCosmoBook(e,this.settings)).map((e) => {
      const decorated=this.compactDashboardEntry(e);
      const linked=realEntryByShadowId.get(String(e.id));
      if (!linked) return decorated;
      return {
        ...decorated,
        athenaSelectedAttack:decorated.athenaSelectedAttack||linked.conceptName||null,
        realEntryId:decorated.realEntryId||linked.id||null,
      };
    });
    const anotherDimensionRows=[...this.anotherDimensionRecent.values()]
      .filter((e)=>!e.archived)
      .sort((a,b)=>Number(b.openedAtMs||0)-Number(a.openedAtMs||0))
      .slice(0,ANOTHER_DIMENSION.maximumRecentResults)
      .map((e)=>{
        const decorated=this.compactDashboardEntry(e);
        const linked=realEntryByShadowId.get(String(e.id));
        return linked?{...decorated,athenaSelectedAttack:'Sagittarius Justice Arrow',realEntryId:linked.id||null}:decorated;
      });
    const cosmoShadowTrades=[...openFeeders]
      .sort((a,b)=>Number(b.openedAtMs||0)-Number(a.openedAtMs||0));
    const geminiTrades=[...anotherDimensionRows];
    // Gemini board statistics are reconstructed from the durable virtual-trade
    // rows rather than process-local counters. A Railway restart therefore
    // cannot make the Gemini table show trades while its W/L/P&L header resets
    // to zero. The table is intentionally capped to the same bounded recent
    // cohort as the rows rendered below.
    const geminiClosed=geminiTrades.filter((e)=>e.status==='closed');
    const geminiSummary={
      version:GEMINI_UNIVERSE.version,policyRevision:GEMINI_UNIVERSE.policyRevision,name:'Gemini',enabled:this.settings.geminiEnabled===true,
      referenceStakeCents:Number(this.settings.geminiReferenceStakeCents||0),minPriceCents:Number(this.settings.geminiMinPriceCents||0),maxPriceCents:Number(this.settings.geminiMaxPriceCents||0),
      brokerOrderAuthority:false,portfolioCapitalAuthority:false,simulationPortfolioCapitalAuthority:false,attack:'Another Dimension',
      total:geminiTrades.length,open:geminiTrades.filter((e)=>openLike(e.status)).length,closed:geminiClosed.length,
      wins:geminiClosed.filter((e)=>Number(e.pnlCents||0)>0).length,losses:geminiClosed.filter((e)=>Number(e.pnlCents||0)<0).length,pnlCents:geminiClosed.reduce((sum,e)=>sum+Number(e.pnlCents||0),0),
      avgEntryCents:geminiTrades.length?geminiTrades.reduce((sum,e)=>sum+Number(e.entryPriceCents||0),0)/geminiTrades.length:0,
      avgCurrentCents:geminiTrades.length?geminiTrades.reduce((sum,e)=>sum+Number(e.currentPriceCents||e.exitPriceCents||e.entryPriceCents||0),0)/geminiTrades.length:0,
    };
    const closedHunters = [...(p.closedDashboardRows||p.closed), ...(p.legacyClosedDashboardRows||[]).filter(e=>e.status==='closed'&&e.conceptName==='Crash Recovery Hunter'&&executionCapital(e))].map((e) => this.compactDashboardEntry(e));
    const legacyClosedHunters=(p.legacyClosedDashboardRows||[]).map(e=>this.compactDashboardEntry(e));
    const greatHornOpenPositions=(p.greatHornOpenDashboardRows||[]).map(e=>this.compactDashboardEntry(e));
    const greatHornClosedPositions=(p.greatHornClosedDashboardRows||[]).map(e=>this.compactDashboardEntry(e));
    const crystalWallOpenPositions=(p.crystalWallOpenDashboardRows||[]).map(e=>this.compactDashboardEntry(e));
    const crystalWallClosedPositions=(p.crystalWallClosedDashboardRows||[]).map(e=>this.compactDashboardEntry(e));
    const scanned = this.lastScanMarkets.slice(0, 100);
    const trackerSummary = trackerAggregate || {
      tracked: trackers.length,
      hot: trackers.filter((t) => t.phase === 'hot').length,
      aboutToEnter: trackers.filter((t) => t.phase === 'about_to_enter').length,
      entered: trackers.filter((t) => t.phase === 'entered').length,
      recovery: trackers.filter((t) => t.phase === 'recovery').length,
    };
    const feederSummary = p.conceptAggregate ? this.buildFeederSummaryFromAggregate(p.conceptAggregate) : (()=>{
      const fedHunters=p.hunters.filter((e)=>e.sourceFeeder&&ACTIVE_FEEDER_CONCEPTS.has(e.sourceFeeder));
      const fedClosed=fedHunters.filter((e)=>e.status==='closed'),fedWins=fedClosed.filter((e)=>e.pnlCents>0).length,fedLosses=fedClosed.filter((e)=>e.pnlCents<0).length;
      return{hunters:fedHunters.length,wins:fedWins,losses:fedLosses,scratches:fedClosed.filter((e)=>e.pnlCents===0).length,pnlCents:fedClosed.reduce((sum,e)=>sum+e.pnlCents,0),winRate:fedClosed.length?fedWins/fedClosed.length:0};
    })();
    const resourceUsage=this.resourceUsageSnapshot();
    // An asynchronous read may overlap a mode/reset/owner change. Do not label
    // an old cohort's money with the new settings; the next poll retries.
    if(['systemName','ownerId','mode'].some(k=>String(p.reportingScope[k])!==String(this.settings[k]))
      ||Number(p.reportingScope.resetTimestampMs)!==Number(this.settings.resetTimestampMs||0)
      ||Number(p.reportingScope.dashboardStartMs||0)!==Number((this.settings.mode==='LIVE'?this.settings.liveDashboardStartMs:this.settings.simulationDashboardStartMs)||0))
      throw new Error('dashboard_scope_changed_during_collection');
    const state={
      release:RELEASE,build:BUILD_INFO,
      settings: { ...this.settings, allowLiveTrading: env.allowLiveTrading, liveReady: this.isLiveReady() },
      athenaExclamation:this.strategy?.athenaExclamation?.summary?.()||null,
      riskControls: {
        resetSafetyVersion:'R38-ATOMIC-SIMULATION-RESET',
        simulationResetInProgress:Boolean(this.simulationResetPromise||this.simulationResetPending||this.simulationMutationGate?.blocked),
        simulationProgress:this.simulationProgressView(),
        simulationResetOutcome:this.simulationResetPending?'reconciliation_pending':this.simulationResetReceipt?'committed':null,
        simulationResetReceipt:this.simulationResetReceipt||null,
        simulationMutationGate:this.simulationMutationGate?.snapshot?.()||null,
        intelligenceHydration:{...(this.intelligenceHydration||{}),tradingBlocked:false},
        athenaHistoricalMemoryLoad:{...(this.athenaCommander?.memoryLoad||{}),entryAuthorityBlockedUntilLoaded:false},
        historicalIntelligenceBlocksTrading:false,
        settingsUpgradeEvidence:this.settingsUpgradeEvidence||null,
        settingsPersistence:{...(this.settingsPersistence||{version:'SETTINGS-PERSISTENCE-R1',lastVerifiedAtMs:0,lastKeys:[],lastValues:{},lastError:null})},
        brokerOwnershipReconciliation:BROKER_OWNERSHIP_RECONCILIATION.version,
        brokerOwnershipReconciliationPolicyRevision:BROKER_OWNERSHIP_RECONCILIATION.policyRevision,
        brokerOwnershipReconciliationRole:BROKER_OWNERSHIP_RECONCILIATION.role,
        singleRealHunterPerExactTicker: this.settings.galacticExplosionEnabled !== true,
        exactTickerLockScope: this.settings.galacticExplosionEnabled === true ? GALACTIC_EXPLOSION.enabledLockScope : GALACTIC_EXPLOSION.disabledLockScope,
        galacticExplosion: GALACTIC_EXPLOSION.version,
        galacticExplosionEnabled: this.settings.galacticExplosionEnabled === true,
        galacticExplosionSameAttackDuplicatesAllowed: GALACTIC_EXPLOSION.sameAttackDuplicatesAllowed,
        feederSignalsExempt: true,
        entryModeIsolation: 'EMI1',
        entryCandidateFunnelTelemetry:ENTRY_CANDIDATE_FUNNEL.version,
        entryDecisionDeduplication:'BOLT_STATE_FINGERPRINT_V1',
        referenceFeederEvaluationRequiresLiveReady: false,
        realHunterExecutionRequiresLiveReadyInLiveMode: true,
        freshInstallMode: 'SIMULATION',
        gameClockAuthority: GAME_CLOCK_AUTHORITY.version,
        gameClockPolicyRevision: GAME_CLOCK_AUTHORITY.policyRevision,
        gameClockActivityOnlyAuthorization: false,
        gameClockStrongSources: ['kalshi_live_data', 'kalshi_game_stats'],
        gameClockMilestoneDiscovery: ['related_event_ticker', 'events_with_milestones_exact_primary_or_related'],
        gameClockUnknownCandidateForceFreshBeforeClockGate: true,
        gameClockFallback: 'none_for_capital_entry_actual_start_required',
        gameClockPersistenceScope: 'event_ticker',
        gameClockFreshEntryAuthorizationRequired: true,
        gameClockEntryAuthorizationMaxAgeMs: GAME_CLOCK_AUTHORITY.entryAuthorizationMaxAgeMs,
        gameClockObservedActivityFallback: 'observation_only',
        gameClockObservedActivityLiveAuthority: false,
        gameClockObservedActivityMaximumGapMs: GAME_CLOCK_AUTHORITY.observedActivityMaxGapMs,
        gameClockMilestoneSeriesBulkCacheMs: GAME_CLOCK_AUTHORITY.seriesMilestoneCacheMs,
        gameClockMilestoneForceRefreshMinIntervalMs: GAME_CLOCK_AUTHORITY.milestoneForceRefreshMinIntervalMs,
        gameClockExactActiveMarketRevalidation: true,
        gameClockFallbackFreshTradeEvidenceRequired: false,
        gameClockPbpEntryAuthorization: 'explicit_opening_start_plus_fresh_official_live_status',
        entryAdmissionControl: ENTRY_ADMISSION_CONTROL.version,
        entryAdmissionRole: ENTRY_ADMISSION_CONTROL.role,
        entryAdmissionUnknownProbeIntervalMs: 0,
        entryAdmissionPrequeueMinimumGameTimeGate: false,
        entryAdmissionPrequeueMaximumGameTimeGate: false,
        entryAdmissionImmediateGreenFeasibilityGate: false,
        entryAdmissionPreBoltExecutionMarginMs: 0,
        entryAdmissionPostBoltFreshClockGate: false,
        postFireStrategicCooldownVeto: false,
        entryTimeWindow:'ETW1',
        minimumGameMinutes:Number(this.settings.minGameMinutes||0),
        maximumGameMinutes:Number(this.settings.maxGameMinutes||0),
        ultimateStopGuard: ULTIMATE_STOP_GUARD.version,
        stopLossWatchdog: STOP_LOSS_WATCHDOG.version,
        stopLossWatchdogRole: 'observation_classifier_above_aurora_then_usg1_advisor_after_verified_touch',
        stopLossWatchdogPolicyRevision: STOP_LOSS_WATCHDOG.policyRevision,
        stopLossWatchdogStakeNormalized: STOP_LOSS_WATCHDOG.stakeNormalized,
        stopLossWatchdogStakeBasis: STOP_LOSS_WATCHDOG.stakeBasis,
        stopLossWatchdogReferenceStakeCents: STOP_LOSS_WATCHDOG.referenceStakeCents,
        stopLossWatchdogWakeLossRatio: STOP_LOSS_WATCHDOG.wakeLossRatio,
        stopLossWatchdogResetLossRatio: STOP_LOSS_WATCHDOG.resetLossRatio,
        stopLossWatchdogSevereLossRatio: STOP_LOSS_WATCHDOG.severeLossRatio,
        stopLossWatchdogCatastrophicLossRatio: STOP_LOSS_WATCHDOG.catastrophicLossRatio,
        stopLossWatchdogReferenceWakeLossCents: STOP_LOSS_WATCHDOG.wakeLossCents,
        stopLossWatchdogReferenceResetLossCents: STOP_LOSS_WATCHDOG.resetLossCents,
        stopLossWatchdogReferenceSevereLossCents: STOP_LOSS_WATCHDOG.severeLossCents,
        stopLossWatchdogMaximumBookAgeMs: STOP_LOSS_WATCHDOG.maximumBookAgeMs,
        stopLossWatchdogMaximumFutureBookSkewMs: STOP_LOSS_WATCHDOG.maximumFutureBookSkewMs,
        stopLossWatchdogMinimumLearningObservations: STOP_LOSS_WATCHDOG.minimumLearningObservations,
        stopLossWatchdogLossAuthority: ULTIMATE_STOP_GUARD.version,
        stopLossWatchdogWeakHistoryGraceMs: STOP_LOSS_WATCHDOG.weakHistoryGraceMs,
        stopLossWatchdogMinimumLiveOverrideAgeMs: STOP_LOSS_WATCHDOG.minimumLiveOverrideAgeMs,
        stopLossWatchdogStrongHistorySevereGraceMs: STOP_LOSS_WATCHDOG.strongHistorySevereGraceMs,
        stopLossWatchdogSevereStallMs: STOP_LOSS_WATCHDOG.severeStallMs,
        stopLossWatchdogReferenceCatastrophicLossCents: STOP_LOSS_WATCHDOG.catastrophicLossCents,
        stopLossWatchdogCatastrophicStallMs: STOP_LOSS_WATCHDOG.catastrophicStallMs,
        authorityChain:'GAME_CLOCK->COSMO_SHADOW->COSMO_GREEN->ATOMIC_THUNDER_BOLT->ATHENA->EXECUTION_ATTACK->INFINITY_BREAK/AURORA',
        noBoltNoAttack:true,
        atomicThunderBolt:ATOMIC_THUNDER_BOLT.version,
        atomicThunderBoltAuthority:ATOMIC_THUNDER_BOLT.authority,
        atomicThunderPatternGuardian:ATOMIC_THUNDER_PATTERN_GUARDIAN.version,
        atomicThunderPatternGuardianPolicyRevision:ATOMIC_THUNDER_PATTERN_GUARDIAN.policyRevision,
        atomicThunderPatternGuardianAuthority:'RESEARCH_ONLY',
        atomicThunderGreenTriggerCents:Number(this.settings.atomicThunderGreenTriggerCents??COSMO_SHADOW_TRADING.defaultGreenTriggerCents),
        cosmoShadowTrading:COSMO_SHADOW_TRADING.version,
        cosmoGreenPriceBasis:COSMO_SHADOW_TRADING.greenPriceBasis,
        athenaCommander:ATHENA_COMMANDER.version,
        athenaCommanderAuthority:ATHENA_COMMANDER.authority,
        athenaCommanderRole:ATHENA_COMMANDER.role,
        athenaEconomicObjective:ATHENA_COMMANDER.economicObjective,
        athenaTargetAwareAttackSelection:ATHENA_COMMANDER.targetAwareAttackSelection,
        athenaForcedAttackDiversification:ATHENA_COMMANDER.forcedAttackDiversification,
        athenaMatureNegativeExpectedValueMayFire:ATHENA_COMMANDER.matureNegativeExpectedValueMayFire,
        arayashiki:ARAYASHIKI.version,
        arayashikiPolicyRevision:ARAYASHIKI.policyRevision,
        arayashikiRole:ARAYASHIKI.role,
        arayashikiStrategicAuthority:false,
        arayashikiNoEvidencePolicy:ARAYASHIKI.noEvidencePolicy,
        arayashikiCertificateTtlMs:ARAYASHIKI.certificateTtlMs,
        arayashikiRegimeContinuityRequired:ARAYASHIKI.regimeContinuityRequired,
        arayashikiPostFirePredictiveVeto:ARAYASHIKI.postFirePredictiveVeto,
        attackDoctrineRevalidationRequired:false,
        normalAttackExecutionOnlyAfterAthenaFire:true,
        scarletNeedleStrategicAuthorityException:true,
        gemini:GEMINI_UNIVERSE.version,
        geminiPolicyRevision:GEMINI_UNIVERSE.policyRevision,
        geminiEnabled:this.settings.geminiEnabled===true,
        geminiEntryBand:[Number(this.settings.geminiMinPriceCents),Number(this.settings.geminiMaxPriceCents)],
        geminiReferenceStakeCents:Number(this.settings.geminiReferenceStakeCents),
        geminiBrokerOrderAuthority:false,
        geminiPortfolioCapitalAuthority:false,
        geminiSimulationPortfolioCapitalAuthority:false,
        anotherDimension:ANOTHER_DIMENSION.version,
        anotherDimensionPolicyRevision:ANOTHER_DIMENSION.policyRevision,
        anotherDimensionShadowOnly:true,
        anotherDimensionBrokerOrderAuthority:false,
        anotherDimensionPortfolioCapitalAuthority:false,
        anotherDimensionSimulationPortfolioCapitalAuthority:false,
        anotherDimensionMinimumNetPerOriginalContractCents:Number(ANOTHER_DIMENSION.minimumNetPerOriginalContractCents),
        anotherDimensionRuntime:{...(this.anotherDimensionStats||{}),active:Number(this.anotherDimensionOpenByTicker?.size||0),recent:Number(this.anotherDimensionRecent?.size||0),queue:this.anotherDimensionQueue?.snapshot?.()||{}},
        justiceArrow:SAGITTARIUS_JUSTICE_ARROW.version,
        justiceArrowPolicyRevision:SAGITTARIUS_JUSTICE_ARROW.policyRevision,
        justiceArrowTrigger:SAGITTARIUS_JUSTICE_ARROW.trigger,
        justiceArrowTriggerSources:[...SAGITTARIUS_JUSTICE_ARROW.triggerSources],
        justiceArrowIndependentAuthority:true,
        justiceArrowAthenaEntryAuthority:false,
        justiceArrowMinimumCrashCents:Number(this.settings.justiceArrowMinCrashCents),
        justiceArrowMinimumReboundCents:Number(this.settings.justiceArrowMinReboundCents),
        justiceArrowMinimumUpwardTicks:Number(this.settings.justiceArrowMinUpwardTicks),
        justiceArrowFixedStakeCents:Number(this.settings.justiceArrowStakeCents),
        justiceArrowStakeMultiplierAllowed:false,
        justiceArrowGameClockExempt:true,
        justiceArrowEventCapOverlayExempt:true,
        justiceArrowFullConfiguredSizeRequired:true,
        justiceArrowOneEntryPerCrashEpisode:true,
        justiceArrowProfitAuthority:ATHENA_EXIT_INTELLIGENCE.version,
        justiceArrowLossAuthority:AURORA_EXECUTION.version,
        justiceArrowRuntime:{...(this.justiceArrowStats||{}),activeWatches:this.justiceArrowWatches?.size||0,queue:this.justiceArrowQueue?.snapshot?.()||null},
        infinityBreak:INFINITY_BREAK.version,
        infinityBreakAuthority:INFINITY_BREAK.authority,
        infinityBreakMinimumNetPerOriginalContractCents:Number(this.settings.infinityBreakMinNetPerOriginalContractCents ?? INFINITY_BREAK.minimumNetPerOriginalContractCents),
        infinityBreakRequiredFreshConfirmations:Number(this.settings.infinityBreakRequiredConfirmations ?? INFINITY_BREAK.requiredFreshConfirmations),
        infinityBreakMaximumBookAgeMs:Number(this.settings.infinityBreakMaximumBookAgeMs ?? INFINITY_BREAK.maximumBookAgeMs),
        infinityBreakConfirmationWindowMs:Number(this.settings.infinityBreakConfirmationWindowMs ?? INFINITY_BREAK.confirmationWindowMs),
        noPostEntryTimeBasedForcedExit:true,
        legacyAtomicThunderCompatibilityOnly:true,
        stopDoctrine: 'AURORA_VERIFIED_FROZEN_DANGER_GATE_PLUS_USG1_SLW1_OBSERVER',
        auroraExecution: AURORA_EXECUTION.version,
        auroraPolicyRevision: AURORA_EXECUTION.policyRevision,
        auroraDamageControlPercent: Number(this.settings.auroraDamageControlPercent ?? AURORA_EXECUTION.defaultDamageControlPercent),
        auroraMaximumEconomicLossRatio: Number(this.settings.auroraDamageControlPercent ?? AURORA_EXECUTION.defaultDamageControlPercent)/100,
        auroraFrozenAtEntry: AURORA_EXECUTION.frozenAtEntry,
        auroraTrails: AURORA_EXECUTION.trails,
        auroraNormalAutomatedLossExitGate:AURORA_EXECUTION.normalAutomatedLossExitGate,
        auroraWatchdogAboveDangerLine:AURORA_EXECUTION.watchdogAboveDangerLine,
        stopGuardRecoveryLearning: STOP_GUARD_RECOVERY_LEARNING.version,
        stopGuardRecoveryLearningRole: STOP_GUARD_RECOVERY_LEARNING.role,
        stopGuardRecoveryLearningDecisionEvidenceMode: STOP_GUARD_RECOVERY_LEARNING.decisionEvidenceMode,
        stopGuardRecoveryLearningHunterOnly: true,
        stopGuardRecoveryLearningMarketObserverDecisionAuthority: STOP_GUARD_RECOVERY_LEARNING.marketObserverDecisionAuthority,
        stopGuardLegacyRecoveryPatternDecisionAuthority: STOP_GUARD_RECOVERY_LEARNING.legacyRecoveryPatternDecisionAuthority,
        stopGuardRecoveryDefinition: 'full_position_executable_fee_adjusted_positive_net',
        stopGuardRecoveryMinimumNetPerOriginalContractCents: STOP_GUARD_RECOVERY_LEARNING.minimumNetPerOriginalContractCents,
        stopGuardRecoveryMinimumConfirmations: STOP_GUARD_RECOVERY_LEARNING.minimumPositiveConfirmations,
        stopGuardRecoveryMinimumDurationMs: STOP_GUARD_RECOVERY_LEARNING.minimumPositiveDurationMs,
        stopGuardRecoveryProfileDimensions: ['concept','source_feeder','sport','entry_band','drop_bucket','game_bucket','crash_bucket'],
        stopGuardHistoricalStrongUnlimitedVeto: false,
        feederSignalIntelligence: FEEDER_SIGNAL_INTELLIGENCE.version,
        feederSignalIntelligenceRole: FEEDER_SIGNAL_INTELLIGENCE.role,
        feederSignalIntelligenceDiagnosticsOnly: true,
        feederSignalIntelligenceRuntime: 'DISABLED_R60_SHADOW_TABLE_REPLACES_QUOTE_RATE_FSI',
        feederSignalIntelligenceEntryAuthority: false,
        feederSignalIntelligenceExecutionAuthority: false,
        feederSignalIntelligenceAthenaDecisionAuthority: false,
        feederSignalIntelligenceAnalysisStakeCents: FEEDER_SIGNAL_INTELLIGENCE.analysisStakeCents,
        feederSignalIntelligenceReferenceProfitThresholdsCents: [...FEEDER_SIGNAL_INTELLIGENCE.referenceProfitThresholdsCents],
        stopGuardDangerLine: 'frozen_aurora_or_creation_era_legacy_stop',
        stopGuardEmergencyExtensionCents: ULTIMATE_STOP_GUARD.emergencyExtensionCents,
        stopGuardCriticalMinimumRecoveryRate: ULTIMATE_STOP_GUARD.minimumCriticalRecoveryRate,
        stopGuardCriticalMinimumObservations: ULTIMATE_STOP_GUARD.minimumLearningObservations,
        recoveryHunterContinuity: 'RH1',
        recoveryTickerPriority: true,
        recoveryEventDrivenQuoteEvaluation: true,
        feederHunterEventDrivenQuoteEvaluation: false,
        centralizedAthenaOpportunityEvaluation: true,
        feederHunterPriorityTickerCount: this.feederPriorityTickers.size,
        entryEvaluationBackpressure: this.entryEvaluationQueue?.snapshot?.() || {maxConcurrency:ENTRY_EVALUATION_CONCURRENCY,active:0,pending:0,rerun:0,totalStarted:0,totalCoalesced:0,maxObservedActive:0},
        phoenixSignalBackpressure:this.phoenixSignalQueue?.snapshot?.()||{maxConcurrency:1,active:0,pending:0,rerun:0,totalStarted:0,totalCoalesced:0,maxObservedActive:0},
        quoteProtectionBackpressure: this.quoteProtectionQueue?.snapshot?.() || {maxConcurrency:QUOTE_PROTECTION_CONCURRENCY,active:0,pending:0,rerun:0,totalStarted:0,totalCoalesced:0,maxObservedActive:0},
        fastProtectionWake:this.protectionWakeMetrics?{
          version:this.protectionWakeMetrics.version,
          confirmedFillWakes:this.protectionWakeMetrics.confirmedFillWakes,
          cachedBookFastWakes:this.protectionWakeMetrics.cachedBookFastWakes,
          awaitingFreshBook:this.protectionWakeMetrics.awaitingFreshBook,
          lastConfirmedFillAtMs:this.protectionWakeMetrics.lastConfirmedFillAtMs,
          evaluations:this.protectionWakeMetrics.evaluations,
          lastQuoteToEvaluationMs:this.protectionWakeMetrics.lastQuoteToEvaluationMs,
          maxQuoteToEvaluationMs:this.protectionWakeMetrics.maxQuoteToEvaluationMs,
          p95QuoteToEvaluationMs:(this.protectionWakeMetrics.recentQuoteToEvaluationMs.length>0
            ?[...this.protectionWakeMetrics.recentQuoteToEvaluationMs].sort((a,b)=>a-b)[Math.ceil(this.protectionWakeMetrics.recentQuoteToEvaluationMs.length*.95)-1]
            :null),
          recentFillPins:this.recentFundedProtectionPins?.size||0,
        }:null,
        databasePressureIsolation:DATABASE_PRESSURE_ISOLATION.version,
        quoteProtectionScope:DATABASE_PRESSURE_ISOLATION.quoteProtectionScope,
        referenceSignalSweepIntervalMs:REFERENCE_SIGNAL_SWEEP_MS,
        stateCollectionSingleFlight:true,
        stateSnapshotTtlMs:STATE_SNAPSHOT_TTL_MS,
        stateDbFanoutMaximum:STATE_DB_FANOUT_MAX,
        ordinaryPoolReservedHeadroom:DATABASE_PRESSURE_ISOLATION.ordinaryPoolReservedHeadroom,
        lowPriorityPersistenceConcurrency:DATABASE_PRESSURE_ISOLATION.lowPriorityPersistenceConcurrency,
        lowPriorityPersistenceMaximumPending:DATABASE_PRESSURE_ISOLATION.lowPriorityPersistenceMaximumPending,
        lowPriorityPersistenceScope:DATABASE_PRESSURE_ISOLATION.lowPriorityPersistenceScope,
        lowPriorityPersistenceMaximumBatchBytes:DATABASE_PRESSURE_ISOLATION.lowPriorityPersistenceMaximumBatchBytes,
        fsiPersistenceRevision:DATABASE_PRESSURE_ISOLATION.fsiPersistenceRevision,
        fsiPersistenceBatchSize:DATABASE_PRESSURE_ISOLATION.fsiPersistenceBatchSize,
        advisoryLockIsolation: 'DEDICATED_LOCK_POOL',
        advisoryLockPoolMaximumConnections: 2,
        resourceGovernor: RUNTIME_RESOURCE_GOVERNOR.version,
        resourceGovernorTradingAuthority: RUNTIME_RESOURCE_GOVERNOR.tradingAuthority,
        resourceGovernorRole:'TRADE_PRIORITY_NON_AUTHORITY_MEMORY_GOVERNANCE',
        resourcePreferredRssCeilingMiB: RUNTIME_RESOURCE_GOVERNOR.preferredRssCeilingMiB,
        resourceWarningRssMiB: RUNTIME_RESOURCE_GOVERNOR.warningRssMiB,
        resourceHardCeilingMiB:RUNTIME_RESOURCE_GOVERNOR.hardCeilingMiB,
        resourcePressureState:this.resourcePressureState,
        resourceResearchDeferred:this.resourceResearchDeferred===true,
        resourceRuntimeCachePolicy: 'active_current_and_safety_priority_only',
        recoveryWatchExecutionGovernor:RECOVERY_WATCH_EXECUTION_GOVERNOR.version,
        recoveryWatchMinimumPriceChangeRetryMs:RECOVERY_WATCH_EXECUTION_GOVERNOR.minimumPriceChangeRetryMs,
        recoveryWatchUnchangedReadyRetryMs:RECOVERY_WATCH_EXECUTION_GOVERNOR.unchangedReadyRetryMs,
        recoveryWatchExposureBlockedRetryMs:RECOVERY_WATCH_EXECUTION_GOVERNOR.exposureBlockedRetryMs,
        entryPipelineTelemetry: 'EPT1',
        recoveryReboundOrigin: 'crash_episode_trough',
        recoveryReboundPrice: 'best_bid',
        recoveryTargetStakeMultiplier: 1,
        recoveryExactConfiguredSizing: true,
        recoveryPriorityTickerCount: this.recoveryPriorityTickers.size,
        crashIntelligence: 'CI1',
        crashRecoveryHunter:'STARLIGHT-EXECUTION-R51',
        crashLearningAlwaysOn:true,
        crashRecoveryModelEnabled:this.settings.crashRecoveryHunterEnabled === true,
        crashFeaturesStrategicAuthority:'ATHENA_ONLY',
        crashRecoveryIndependentQualificationVeto:false,
        crashRecoveryPriorityTickerCount:this.crashPriorityTickers.size,
        crashRecoveryRequiresActiveCosmo:false,
        crashRecoverySourceFeeders:[...COSMO_ROUTING.activeCosmos],
        scarletNeedle:SCARLET_NEEDLE.version,
        scarletNeedleContinuationAuthority:false,
        scarletNeedleTrigger:SCARLET_NEEDLE.trigger,
        scarletNeedleMaxRepeats:Number(this.settings.scarletNeedleMaxRepeats??SCARLET_NEEDLE.defaultMaxRepeats),
        scarletNeedleRetracementTriggerEnabled:false,
        scarletNeedleContinuation:{...(this.scarletContinuationStats||{})},
        noBoltNoAttackExceptions:['SAGITTARIUS_JUSTICE_ARROW_V2_CRASH_RECOVERY_AUTHORITY','CRYSTAL_WALL_V3_CRASH_RECOVERY_AUTHORITY'],
        crystalWall:CRYSTAL_WALL.version,
        crystalWallPolicyRevision:CRYSTAL_WALL.policyRevision,
        crystalWallIndependentAuthority:true,
        crystalWallAthenaAuthority:false,
        crystalWallTrigger:CRYSTAL_WALL.trigger,
        crystalWallTriggerSources:[...CRYSTAL_WALL.triggerSources],
        crystalWallMinimumCrashCents:Number(this.settings.crystalWallMinCrashCents),
        crystalWallMinimumReboundCents:Number(this.settings.crystalWallMinReboundCents),
        crystalWallMinimumUpwardTicks:Number(this.settings.crystalWallMinUpwardTicks),
        crystalWallFixedStakeCents:Number(this.settings.recoveryStakeCents),
        crystalWallStakeMultiplierAllowed:false,
        crystalWallGameClockExempt:true,
        crystalWallEventCapOverlayExempt:true,
        crystalWallFullConfiguredSizeRequired:true,
        crystalWallOneEntryPerCrashEpisode:true,
        crystalWallRuntime:{...(this.crystalWallContinuationStats||{}),activeWatches:this.crystalWallWatches?.size||0,queue:this.crystalWallContinuationQueue?.snapshot?.()||null},
        lightningPlasmaContinuationAuthority:true,
        lightningPlasmaTrigger:LIGHTNING_PLASMA.trigger,
        lightningPlasmaContinuation:{...(this.lightningPlasmaContinuationStats||{})},
        cosmoRouting: COSMO_ROUTING.version,
        cosmoRoutingRole: COSMO_ROUTING.role,
        cosmoRoutingInitialEntryConsumers: [...COSMO_ROUTING.currentInitialEntryConsumers],
        cosmoRoutingFollowOnOnlyExceptions: [...COSMO_ROUTING.followOnOnlyExceptions],
        cosmoRoutingIndependentAuthorityExceptions: [...(COSMO_ROUTING.independentAuthorityExceptions||[])],
        cosmoRoutingFutureInitialEntryDefault: COSMO_ROUTING.defaultFutureInitialEntryConsumer,
        cosmoSourceDoesNotAuthorizeEntry: COSMO_ROUTING.sourceDoesNotAuthorizeEntry,
        athenaExclamation:ATHENA_EXCLAMATION.version,
        athenaExclamationEnabled:this.settings.athenaExclamationEnabled===true,
        athenaExclamationRole:'ATHENA_SUBORDINATE_META_EXECUTION_PATTERN',
        athenaExclamationStrategicAuthority:ATHENA_COMMANDER.version,
        athenaExclamationIndependentPrimeVeto:false,
        athenaExclamationStakeCents:Number(this.settings.athenaExclamationStakeCents),
        athenaExclamationEntryBand:[Number(this.settings.athenaExclamationMinEntryCents),Number(this.settings.athenaExclamationMaxEntryCents)],
        lightningPlasma:LIGHTNING_PLASMA.version,
        lightningPlasmaPolicyRevision:LIGHTNING_PLASMA.policyRevision,
        lightningPlasmaRole:LIGHTNING_PLASMA.role,
        lightningPlasmaSourceCosmos:[...LIGHTNING_PLASMA.sourceCosmos],
        lightningPlasmaFieldBudgetSharedAcrossStrikes:true,
        lightningPlasmaOneStrikePerEvent:true,
        dragonFeeder: 'DRAGON-V1',
        dragonReferenceOnly: true,
        dragonEnabled: this.settings.dragonEnabled === true,
        dragonMinSignalPriceCents: Number(this.settings.dragonMinSignalPriceCents),
        dragonMaxSignalPriceCents: Number(this.settings.dragonMaxSignalPriceCents),
        dragonMaxEpisode: Number(this.settings.dragonMaxEpisode),
        dragonCrashIntelligenceSource: 'CI1',
        phoenixCosmo:PHOENIX_COSMO.version,
        phoenixPolicyRevision:PHOENIX_COSMO.policyRevision,
        phoenixReferenceOnly:true,
        phoenixEnabled:this.settings.phoenixEnabled===true,
        phoenixEntryBand:[Number(this.settings.phoenixMinPriceCents),Number(this.settings.phoenixMaxPriceCents)],
        phoenixMinimumRiseCents:PHOENIX_COSMO.minimumRiseCents,
        phoenixMinimumUpTicks:PHOENIX_COSMO.minimumUpTicks,
        phoenixRequiredFreshConfirmations:PHOENIX_COSMO.requiredFreshConfirmations,
        phoenixSignalTtlMs:PHOENIX_COSMO.signalTtlMs,
        phoenixRuntime:this.phoenixCosmo?.summary?.()||null,
        athenaBrain: ATHENA_BRAIN.version,
        athenaRole: ATHENA_BRAIN.role,
        athenaPlacement: ATHENA_BRAIN.placement,
        athenaB2:ATHENA_B2.version,
        athenaB2PolicyRevision:ATHENA_B2.policyRevision,
        athenaB2Role:ATHENA_B2.role,
        athenaB2Placement:ATHENA_B2.placement,
        athenaB2DecisionAuthority:ATHENA_B2.decisionAuthority,
        athenaB2NewGenerationDecisionAuthority:false,
        athenaB2HistoricalCompatibilityOnly:true,
        athenaB2Mode:ATHENA_B2.mode,
        athenaB2HistoricalLabeledHunters:ATHENA_B2.historicalCorpus.labeledHunters,
        athenaB2HistoricalBadTrades:ATHENA_B2.historicalCorpus.badTrades,
        athenaB2FullCorpusBadBlocked:ATHENA_B2.historicalCorpus.fullCorpusReplayBadBlocked,
        athenaB2FullCorpusBadTotal:ATHENA_B2.historicalCorpus.fullCorpusReplayBadTotal,
        athenaB2FullCorpusGoodAllowed:ATHENA_B2.historicalCorpus.fullCorpusReplayGoodAllowed,
        athenaB2FullCorpusAllowedPnlDollars:ATHENA_B2.historicalCorpus.fullCorpusReplayAllowedPnlDollars,
        athenaB2GroupedTickerHoldoutBadBlocked:ATHENA_B2.historicalCorpus.groupedTickerHoldoutBadBlocked,
        athenaB2GroupedTickerHoldoutBadTotal:ATHENA_B2.historicalCorpus.groupedTickerHoldoutBadTotal,
        athenaB2GroupedTickerHoldoutGoodAllowed:ATHENA_B2.historicalCorpus.groupedTickerHoldoutGoodAllowed,
        athenaB2GroupedTickerHoldoutAllowedPnlDollars:ATHENA_B2.historicalCorpus.groupedTickerHoldoutAllowedPnlDollars,
        athenaB2GuardianThreshold:ATHENA_B2.guardianThreshold,
        athenaB2GuardianModelHash:ATHENA_B2.guardianModelHash,
        athenaB2GuardianModelValid:ATHENA_B2.guardianModelValidation?.ok===true,
        athenaConsumers: ['Athena Exclamation','Momentum Hunter','Wave Surfer','Recovery Hunter','Crash Recovery Hunter','Lightning Plasma'],
        athenaFeedersExcluded: true,
        athenaExitAuthority: false,
        athenaB1ExitAuthority: false,
        athenaExitIntelligence: ATHENA_EXIT_INTELLIGENCE.version,
        athenaExitPolicyRevision: ATHENA_EXIT_INTELLIGENCE.policyRevision,
        athenaExitRole: ATHENA_EXIT_INTELLIGENCE.role,
        athenaExitAppliesTo: 'R36_plus_Hunter_entries_with_ATHENA_X1_snapshot',
        athenaExitFullPositionOnly: ATHENA_EXIT_INTELLIGENCE.fullPositionOnly,
        athenaExitPositionSplitting: ATHENA_EXIT_INTELLIGENCE.positionSplitting,
        athenaExitNoLookahead: ATHENA_EXIT_INTELLIGENCE.noLookahead,
        athenaExitFullExecutableDepthRequired: ATHENA_EXIT_INTELLIGENCE.fullExecutableDepthRequired,
        athenaExitMaximumExecutableBookAgeMs: ATHENA_EXIT_INTELLIGENCE.maximumExecutableBookAgeMs,
        athenaExitMaximumFutureBookSkewMs: ATHENA_EXIT_INTELLIGENCE.maximumFutureBookSkewMs,
        athenaExitHistoricalDrawdownSupportWilsonLow: ATHENA_EXIT_INTELLIGENCE.historicalDrawdownSupportWilsonLow,
        athenaExitPolicyRevisionFailClosed: true,
        athenaExitIntentionalPartialSubmission: false,
        athenaExitLossDomainAuthority: ULTIMATE_STOP_GUARD.version,
        athenaExitLegacyPri1Compatibility: 'creation_time_PRI1_preserved',
        athenaInsufficientEvidencePolicy: ATHENA_BRAIN.insufficientEvidencePolicy,
        athenaBlockPolicy: ATHENA_BRAIN.blockPolicy,
        athenaAdaptiveMode: ATHENA_BRAIN.adaptiveMode,
        athenaAdaptiveDecisionWeight: ATHENA_BRAIN.adaptiveDecisionWeight,
        goldenEye: GOLDEN_EYE.version,
        goldenEyePolicyRevision: GOLDEN_EYE.policyRevision,
        goldenEyeRole: GOLDEN_EYE.role,
        goldenEyeLearningAlwaysOn: GOLDEN_EYE.learningAlwaysOn,
        goldenEyeEnabled: this.settings.goldenEyeEnabled === true,
        goldenEyeLiveEnabled: this.settings.goldenEyeLiveEnabled === true,
        goldenEyeAppliesTo: 'R37_plus_Hunter_entries_with_GOLDEN_EYE_snapshot',
        goldenEyeAllProfitableCashout: GOLDEN_EYE.allProfitableCashout,
        goldenEyePerTradeSelection: GOLDEN_EYE.perTradeSelection,
        goldenEyeMaximumSignalQuoteAgeMs: GOLDEN_EYE.maximumSignalQuoteAgeMs,
        goldenEyeMaximumSignalBookAgeMs: GOLDEN_EYE.maximumSignalBookAgeMs,
        goldenEyeMaximumExecutionBookAgeMs: GOLDEN_EYE.maximumExecutionBookAgeMs,
        goldenEyeMinimumNaturalEpisodes: GOLDEN_EYE.minimumNaturalEpisodes,
        goldenEyeMinimumCollectiveEpisodes: GOLDEN_EYE.minimumCollectiveEpisodes,
        goldenEyeManualTrainingEnabled: true,
        goldenEyeManualBackfillEnabled: true,
        goldenEyeManualBackfillGroupingMs: GOLDEN_EYE.manualBackfillGroupingMs,
        goldenEyeMinimumComparableEpisodes: GOLDEN_EYE.minimumComparableEpisodes,
        goldenEyeMaximumExtensionProbability: GOLDEN_EYE.maximumExtensionProbability,
        goldenEyeUsesManualCashoutExecutionPath: true,
        goldenEyeLossDomainAuthority: ULTIMATE_STOP_GUARD.version,
        goldenEyeLegacyAthenaX1Compatibility: 'creation_time_ATHENA_X1_preserved',
        protectedRunnerIntelligence: PROTECTED_RUNNER_INTELLIGENCE.version,
        protectedRunnerPolicyRevision: PROTECTED_RUNNER_INTELLIGENCE.policyRevision,
        protectedRunnerAppliesTo: 'R33_plus_Hunter_entries_with_PRI1_R2_snapshot',
        protectedRunnerR32Compatibility: 'creation_time_PRI1_R1_preserved',
        protectedRunnerLegacyProfitAuthority: `${APEX_PROFIT_GUARD.version}+${ULTIMATE_PROFIT_GUARD.version}`,
        protectedRunnerCapitalSafeNetPerOriginalContractCents: PROTECTED_RUNNER_INTELLIGENCE.capitalLatchNetPerOriginalContractCents,
        protectedRunnerProfitFloorArmNetPerOriginalContractCents: PROTECTED_RUNNER_INTELLIGENCE.profitFloorArmNetPerOriginalContractCents,
        protectedRunnerColdStartGivebackNetPerContractCents: PROTECTED_RUNNER_INTELLIGENCE.coldStartRunnerGivebackNetPerContractCents,
        protectedRunnerMinimumGivebackNetPerContractCents: PROTECTED_RUNNER_INTELLIGENCE.minimumRunnerGivebackNetPerContractCents,
        protectedRunnerMaximumGivebackNetPerContractCents: PROTECTED_RUNNER_INTELLIGENCE.maximumRunnerGivebackNetPerContractCents,
        protectedRunnerLateProfitTightenAtNetPerOriginalContractCents: PROTECTED_RUNNER_INTELLIGENCE.lateProfitTightenAtNetPerOriginalContractCents,
        protectedRunnerLateProfitGivebackNetPerContractCents: PROTECTED_RUNNER_INTELLIGENCE.lateProfitGivebackNetPerContractCents,
        protectedRunnerLegacyR32ColdStartRetentionRatio: PROTECTED_RUNNER_INTELLIGENCE.legacyColdStartRetentionRatio,
        protectedRunnerFullExecutableDepthRequired: PROTECTED_RUNNER_INTELLIGENCE.fullExecutableDepthRequired,
        protectedRunnerImmediateProtectedFloorExit: PROTECTED_RUNNER_INTELLIGENCE.immediateProtectedFloorExit,
        protectedRunnerLossDomainDelegatedToStopGuard: PROTECTED_RUNNER_INTELLIGENCE.lossDomainDelegatedToStopGuard,
        profitLearningIntelligence: PROFIT_LEARNING_INTELLIGENCE.version,
        profitLearningMinimumProfileObservations: PROFIT_LEARNING_INTELLIGENCE.minimumProfileObservations,
        profitLearningMinimumPullbackObservations: PROFIT_LEARNING_INTELLIGENCE.minimumPullbackObservations,
        profitLearningRunnerGivebackPromotionEnabled: PROFIT_LEARNING_INTELLIGENCE.runnerGivebackPromotionEnabled,
        profitLearningPostExitCounterfactualTracking: true,
        profitLearningShadowPolicies: Object.keys(PROFIT_LEARNING_INTELLIGENCE.shadowPolicies),
        profitLearningShadowPoliciesHaveExecutionAuthority: false,
        apexProfitGuard: APEX_PROFIT_GUARD.version,
        apexProfitGuardActivationMoveCents: APEX_PROFIT_GUARD.activationMoveCents,
        apexProfitGuardPeakGivebackCents: APEX_PROFIT_GUARD.peakGivebackCents,
        apexProfitGuardFailureConfirmations: APEX_PROFIT_GUARD.failureConfirmations,
        apexProfitGuardImmediateGapThroughCents: APEX_PROFIT_GUARD.immediateGapThroughCents,
        apexProfitGuardMinimumNetPerContractCents: APEX_PROFIT_GUARD.minimumNetProfitPerContractCents,
        apexProfitGuardFullExecutableDepthRequired: APEX_PROFIT_GUARD.fullExecutableDepthRequired,
        apexProfitGuardPositiveNetExecutionOnly: APEX_PROFIT_GUARD.positiveNetExecutionOnly,
        apexProfitGuardLossDomainDelegatedToStopGuard: APEX_PROFIT_GUARD.lossDomainDelegatedToStopGuard,
        manualCashoutIsProfitGuardSignal: false,
        ultimateProfitGuard: ULTIMATE_PROFIT_GUARD.version,
        profitGuardActivationMoveCents: ULTIMATE_PROFIT_GUARD.activationMoveCents,
        profitGuardPeakGivebackCents: ULTIMATE_PROFIT_GUARD.peakGivebackCents,
        profitGuardRecoveryBufferCents: ULTIMATE_PROFIT_GUARD.recoveryBufferCents,
        profitGuardMinimumNetPerContractCents: ULTIMATE_PROFIT_GUARD.minimumNetProfitPerContractCents,
        profitGuardHeadroomQualifiedArming: ULTIMATE_PROFIT_GUARD.headroomQualifiedArming,
        profitGuardHeadroomRequiredCents: ULTIMATE_PROFIT_GUARD.peakGivebackCents + ULTIMATE_PROFIT_GUARD.recoveryBufferCents,
        profitGuardEconomicBreakEvenTelemetryOnly: !ULTIMATE_PROFIT_GUARD.economicBreakEvenImmediateExit,
        profitGuardLossDomainDelegatedToStopGuard: ULTIMATE_PROFIT_GUARD.lossDomainDelegatedToStopGuard,
        profitGuardFullExecutableDepthRequired: true,
        activeStatuses: ['open', 'entry_pending', 'exit_pending', 'pending_recovery'],
      },
      health: {
        ...this.health,
        protectionOk: this.profitGuard.protectionOk,
        lastProtectionError: this.profitGuard.lastError,
        startedAtMs: this.startedAtMs,
        lastFullScanMs: this.lastFullScanMs,
        protectionAgeMs: this.health.lastProtectionMs ? Date.now() - this.health.lastProtectionMs : null,
        websocketAgeMs: this.health.lastWsMessageMs ? Date.now() - this.health.lastWsMessageMs : null,
        scannerAgeMs: this.lastFullScanMs ? Date.now() - this.lastFullScanMs : null,
      },
      balance: this.balance,
      brokerContext: this.brokerPositions,
      brokerLedgerGaps: this.brokerLedgerGaps || brokerLedgerGaps(this.brokerPositions, []),
      goldenSaintRuntime:this.r17?.snapshot?.()||{version:'R17',available:false},
      performance: {
        reportingVersion:'R45-ATHENA-R17-CAPITAL-REPORT-V1',asOfMs:p.asOfMs,scope:{...p.reportingScope,conceptName:'ATHENA_AND_R17_CAPITAL'},
        goldenSaintArchitecture:'R17-TWELVE-SAINTS',
        byAttack:activeCapitalByAttack,
        valuationComplete:activeCapital.valuationComplete,missingValuations:activeCapital.missingValuations,knownUnrealizedCents:activeCapital.knownUnrealizedCents,periodsComplete:activeCapital.periodsComplete,pending:activeCapital.pending,unverifiedBuyIntents:activeCapital.unverifiedBuyIntents,
        portfolioValueCents: this.settings.mode==='LIVE' && kalshiAccountSnapshot(this.balance) ? kalshiAccountSnapshot(this.balance).portfolioCents : p.portfolioValueCents,
        kalshiPortfolioCents: this.settings.mode==='LIVE' ? kalshiAccountSnapshot(this.balance)?.portfolioCents ?? null : null,
        kalshiCashCents: this.settings.mode==='LIVE' ? kalshiAccountSnapshot(this.balance)?.cashCents ?? null : null,
        kalshiPositionCents: this.settings.mode==='LIVE' ? kalshiAccountSnapshot(this.balance)?.positionCents ?? null : null,
        realizedCents: activeCapital.realizedCents,
        knownRealizedCents:activeCapital.knownRealizedCents,financialComplete:activeCapital.financialComplete,unreconciled:activeCapital.unreconciled,
        closedRealizedCents:activeCapital.closedRealizedCents,partialRealizedCents:activeCapital.partialRealizedCents,knownFeesCents:activeCapital.knownFeesCents,feesComplete:activeCapital.feesComplete,
        dayRealizedCents:activeCapital.dayRealizedCents,weekRealizedCents:activeCapital.weekRealizedCents,monthRealizedCents:activeCapital.monthRealizedCents,yearRealizedCents:activeCapital.yearRealizedCents,
        knownDayRealizedCents:activeCapital.knownDayRealizedCents,knownWeekRealizedCents:activeCapital.knownWeekRealizedCents,knownMonthRealizedCents:activeCapital.knownMonthRealizedCents,knownYearRealizedCents:activeCapital.knownYearRealizedCents,
        unrealizedCents:activeCapital.unrealizedCents,
        wins:activeCapital.wins,losses:activeCapital.losses,scratches:activeCapital.scratches,
        winRate:activeCapital.winRate,open:activeCapital.open,closed:activeCapital.closed,
        feederUnrealizedCents: p.feederUnrealizedCents,
        simulationCashCents: p.simulationCashCents,
      },
      accountBalances:{scope:'ACTUAL_ACCOUNT_INCLUDING_LEGACY',systemName:p.reportingScope.systemName,ownerId:p.reportingScope.ownerId,mode:p.reportingScope.mode,resetTimestampMs:p.reportingScope.resetTimestampMs,dashboardStartMs:p.reportingScope.dashboardStartMs,asOfMs:p.asOfMs,
        portfolioValueCents:p.portfolioValueCents,simulationCashCents:p.simulationCashCents,
        kalshiPortfolioCents:this.settings.mode==='LIVE'?kalshiAccountSnapshot(this.balance)?.portfolioCents??null:null,
        kalshiCashCents:this.settings.mode==='LIVE'?kalshiAccountSnapshot(this.balance)?.cashCents??null:null},
      accountExecutionSummary:{...p.accountExecutionSummary,reportingVersion:p.reportingVersion,
        scope:{...p.reportingScope,conceptName:'ALL_CAPITAL_ATTACKS'},asOfMs:p.asOfMs},
      greatHornPerformance:{...p.byAttack['Great Horn Recovery'],scope:{...p.reportingScope,conceptName:'Great Horn Recovery'},reportingVersion:'GH1-CAPITAL-REPORT-V1',asOfMs:p.asOfMs},
      crystalWallRecoveryPerformance:{...p.byAttack['Crystal Wall Recovery'],scope:{...p.reportingScope,conceptName:'Crystal Wall Recovery'},reportingVersion:'CW1-CAPITAL-REPORT-V1',asOfMs:p.asOfMs},
      sagittariusArrowPerformance:{...p.byAttack['Sagittarius Arrow Recovery'],scope:{...p.reportingScope,conceptName:'Sagittarius Arrow Recovery'},reportingVersion:'SA1-CAPITAL-REPORT-V1',asOfMs:p.asOfMs},
      sagittariusArrowOpenPositions:p.megawaveOpen.filter(x=>x.conceptName==='Sagittarius Arrow Recovery').map(x=>this.compactDashboardEntry(x)),
      sagittariusArrowClosedPositions:p.megawaveClosed.filter(x=>x.conceptName==='Sagittarius Arrow Recovery').map(x=>this.compactDashboardEntry(x)),
      sagittariusArrowObserverStatus:this.sagittariusArrowObserverStatus||null,
      scarletNeedleCapitalPerformance:{...p.byAttack['Scarlet Needle Recovery'],scope:{...p.reportingScope,conceptName:'Scarlet Needle Recovery'},reportingVersion:'SN2-CAPITAL-REPORT-V1',asOfMs:p.asOfMs},
      scarletNeedleCapitalOpenPositions:p.megawaveOpen.filter(x=>x.conceptName==='Scarlet Needle Recovery').map(x=>this.compactDashboardEntry(x)),
      scarletNeedleCapitalClosedPositions:p.megawaveClosed.filter(x=>x.conceptName==='Scarlet Needle Recovery').map(x=>this.compactDashboardEntry(x)),
      scarletNeedleCapitalObserverStatus:this.scarletNeedleCapitalObserverStatus||null,
      pegasusRyuSeiKenCapitalPerformance:{...p.byAttack['Pegasus Ryu Sei Ken Recovery'],scope:{...p.reportingScope,conceptName:'Pegasus Ryu Sei Ken Recovery'},reportingVersion:'PR3-CAPITAL-REPORT-V1',asOfMs:p.asOfMs},
      pegasusRyuSeiKenCapitalOpenPositions:p.megawaveOpen.filter(x=>x.conceptName==='Pegasus Ryu Sei Ken Recovery').map(x=>this.compactDashboardEntry(x)),
      pegasusRyuSeiKenCapitalClosedPositions:p.megawaveClosed.filter(x=>x.conceptName==='Pegasus Ryu Sei Ken Recovery').map(x=>this.compactDashboardEntry(x)),
      pegasusRyuSeiKenCapitalObserverStatus:this.pegasusRyuSeiKenCapitalObserverStatus||null,
      crystalWallOpenPositions,crystalWallClosedPositions,crystalWallObserverStatus:this.crystalWallRecoveryObserverStatus||null,crystalWallReplayStatus:this.crystalWallRecoveryReplayStatus||null,
      greatHornOpenPositions,greatHornClosedPositions,greatHornObserverStatus:this.greatHornObserverStatus||null,greatHornReplayStatus:this.greatHornReplayStatus||null,
      starlightCapitalPerformance:{...p.byAttack['Crash Recovery Hunter'],scope:{...p.reportingScope,conceptName:'Crash Recovery Hunter',executionClass:'CAPITAL'},reportingVersion:'SC1-CAPITAL-REPORT-V1',asOfMs:p.asOfMs},
      legacyCapitalPerformance:{...p.legacyCapitalPerformance,scope:{...p.reportingScope,conceptName:'Crash Recovery Hunter'},asOfMs:p.asOfMs},
      starlightDashboard:{...(shadowView.summary?.byConcept?.['Crash Recovery Hunter']||{}),conceptName:'Crash Recovery Hunter',asOfMs:p.asOfMs,executionClass:'SHADOW_SAINT',includedInCombined:false},legacyClosedHunters,
      conceptStats, conceptAggregateComplete:p.conceptAggregateReport?.complete??p.conceptAggregate!==null, conceptAggregateHasValue:p.conceptAggregateReport?.hasValue??p.conceptAggregate!==null, conceptAggregateReport:p.conceptAggregateReport?{...p.conceptAggregateReport,aggregate:undefined}:null, feederSummary, entryPipeline, entryCandidateFunnel, entryPathConfiguration, auroraExecution, resourceUsage, openHunters, openFeeders, cosmoShadowTrades, shadowSaints:shadowView.rows.map(e=>this.compactShadowDiagnostic(e)),shadowDiagnostics:{...shadowView,rows:undefined},legacyRealExposure:legacyRealExposure.map(e=>this.compactDashboardEntry(e)), gemini:geminiSummary, geminiTrades, anotherDimension:{...(this.anotherDimensionStats||{}),active:Number(this.anotherDimensionOpenByTicker?.size||0),recent:Number(this.anotherDimensionRecent?.size||0)}, justiceArrow:{...(this.justiceArrowStats||{})}, closedHunters,
      trackedMarkets: trackers, trackerSummary, patterns, recoveryTracking, sports,
      crashLearning, crashEpisodes, profitLearning, stopGuardRecoveryLearning, athena, atomicThunderBolt, infinityBreak, legacyAtomicThunder:{ version:ATOMIC_THUNDER.version, policyRevision:ATOMIC_THUNDER.policyRevision, legacyCompatibilityOnly:true, ...atomicThunder }, goldenEye:this.goldenEye?.summary?.() || {version:GOLDEN_EYE.version,ready:false,enabled:false},
      liveMarkets: scanned,
      scanner: { tracked: trackerSummary.tracked, activeMarkets: scanned.length, lastScanMs: this.lastFullScanMs, ...this.speed,
        optionalResearch:{version:'R13-RESEARCH-ISOLATED',running:this.optionalResearchRunning===true,
          queued:this.optionalResearchScheduled===true,pressureDeferred:this.resourceResearchDeferred===true,
          ...(this.optionalResearchStats||{})}},
      snapshots, audit,
    };
    const elapsed=Math.max(0,Date.now()-collectionStartedAt);const st=this.operatorPlaneStats;
    st.collections=Number(st.collections||0)+1;st.lastCollectionMs=elapsed;st.maxCollectionMs=Math.max(Number(st.maxCollectionMs||0),elapsed);st.averageCollectionMs=st.collections===1?elapsed:((Number(st.averageCollectionMs||0)*(st.collections-1))+elapsed)/st.collections;
    this.operatorStateCollectionStage='idle';
    return state;
  }

  decorateEntry(e) {
    const view = this.quoteView(e);
    const guard = this.profitGuard?.getState(e.id);
    const reportValuation=executionCapital(e)?(e.reportValuation||executionValuation(e,this.market?.getQuote?.(e.ticker)||this.market?.quotes?.get?.(e.ticker),this.settings,Date.now())):null;
    const unrealized = reportValuation?reportValuation.unrealizedCents:(openLike(e.status) && PORTFOLIO_CONCEPTS.has(e.conceptName)
      ? this.openUnrealized(e, view.priceCents) : 0);
    const isFeeder = FEEDER_CONCEPTS.has(e.conceptName);
    const isShadowAttack = SHADOW_ATTACK_CONCEPTS.has(e.conceptName)&&(e.conceptName!=='Athena Exclamation'||isShadowSaintEntry(e));
    const isShadow = isFeeder || isShadowAttack;
    const referenceCount = isShadow ? Number(e.count || 0) : 0;
    const shadowPrice=e.status==='closed'&&Number.isFinite(Number(e.exitPriceCents))?Number(e.exitPriceCents):Number(view.priceCents);
    const shadowMoveCents = isShadow ? shadowPrice - Number(e.entryPriceCents) : null;
    let referencePnlCents=null,shadowPnlCents=null;
    if(isFeeder){
      referencePnlCents=(Number(view.priceCents)-Number(e.entryPriceCents))*referenceCount-2*Number(this.settings.simFeeCents||2)*referenceCount;
      shadowPnlCents=shadowMoveCents*referenceCount;
    }else if(isShadowAttack){
      if(e.status==='closed')referencePnlCents=shadowPnlCents=Number(e.pnlCents||0);
      else{
        const exitFee=String(e.mode||this.settings.mode||'SIMULATION').toUpperCase()==='LIVE'
          ? kalshiGeneralTakerFeeEstimateCents({count:referenceCount,priceCents:Math.max(0,Math.min(100,Number(view.priceCents||0)))})
          : Math.max(0,Number(e.entryConfig?.simFeeCents??this.settings.simFeeCents??0))*referenceCount;
        referencePnlCents=shadowPnlCents=shadowMoveCents*referenceCount-Number(e.entryFeeCents||0)-exitFee;
      }
    }
    const favorableMoveCents = isShadow ? Math.max(0, shadowMoveCents) : null;
    const adverseMoveCents = isShadow ? Math.max(0, -shadowMoveCents) : null;
    const greenTriggerCents = isFeeder ? Number(this.settings.atomicThunderGreenTriggerCents||COSMO_SHADOW_TRADING.defaultGreenTriggerCents) : null;
    const atomicThunderBoltId = isFeeder ? (e.feederState?.atomicThunderBoltId||null) : null;
    const shadowState = isFeeder ? (atomicThunderBoltId?'BOLT_SENT':shadowMoveCents>=greenTriggerCents?'GREEN':'TRACKING') : isShadowAttack ? (openLike(e.status)?'ANOTHER_DIMENSION':Number(e.pnlCents||0)>0?'WIN':Number(e.pnlCents||0)<0?'LOSS':'SCRATCH') : null;
    const sourceSignalPrice = e.conceptName === 'Dragon' ? e.entryConfig?.dragonSource?.signalPriceCents : (e.conceptName === 'Phoenix' ? e.entryConfig?.phoenixSource?.signalAskCents : (e.conceptName === 'Golden Dragon' ? e.entryConfig?.goldenDragonSource?.signalPriceCents : null));
    const signalPriceCents = Number.isFinite(Number(sourceSignalPrice)) ? Number(sourceSignalPrice) : null;
    const referenceOriginCents = isShadow ? Number(e.entryPriceCents) : null;
    const referenceOrigin = e.conceptName==='Dragon'?'dragon_signal':(e.conceptName==='Phoenix'?'phoenix_signal':(isShadowAttack?'another_dimension':(isFeeder?'feeder_entry':null)));
    const identity=EXECUTION_ATTACK_DISPLAY[e.conceptName]||null;
    const aurora=e?.entryConfig?.aurora?.version===AURORA_EXECUTION.version&&e.entryConfig.aurora.frozen===true?e.entryConfig.aurora:null;
    const postExit=e?.postExitState&&typeof e.postExitState==='object'?e.postExitState:{};
    const closedPostPrice=e?.status==='closed'&&Number.isFinite(Number(postExit.latestMarketPriceCents))?Number(postExit.latestMarketPriceCents):null;
    const shadowRuntime=isShadowAttack?this.anotherDimensionRuntime?.get?.(String(e.id||'')):null;
    const shadowEvaluation=shadowRuntime?.lastEvaluation||null;
    const shadowPeak=isShadowAttack&&openLike(e.status)?Math.max(Number(e.peakPriceCents||e.entryPriceCents||0),Number(shadowRuntime?.peakPriceCents||0)):Number(e.peakPriceCents||0);
    const shadowLow=isShadowAttack&&openLike(e.status)&&Number(shadowRuntime?.lowestPriceAfterEntryCents)>0?Number(shadowRuntime.lowestPriceAfterEntryCents):e.lowestPriceAfterEntryCents;
    const shadowMae=isShadowAttack&&openLike(e.status)?Number(shadowRuntime?.maeCents??e.maeCents??0):Number(e.maeCents||0);
    const shadowMaeAt=isShadowAttack&&openLike(e.status)?(shadowRuntime?.maeAtMs??e.maeAtMs):e.maeAtMs;
    return {
      ...e,
      ...financialHistoryState(e),
      ...(isShadowAttack?{peakPriceCents:shadowPeak,lowestPriceAfterEntryCents:shadowLow,maeCents:shadowMae,maeAtMs:shadowMaeAt}:{}),
      currentPriceCents: e?.status==='closed'&&closedPostPrice!=null?closedPostPrice:reportValuation&&!reportValuation.complete?null:view.priceCents,
      currentBidCents:Number(view.q?.yesBid||view.priceCents||0)||null,
      currentAskCents:Number(view.q?.yesAsk||0)||null,
      postExitCurrentPriceCents:closedPostPrice,
      postExitDeltaFromExitCents:Number.isFinite(Number(postExit.deltaFromExitCents))?Number(postExit.deltaFromExitCents):null,
      postExitBestPriceCents:Number.isFinite(Number(postExit.bestExecutableBidCents))?Number(postExit.bestExecutableBidCents):null,
      postExitBestDeltaCents:Number.isFinite(Number(postExit.bestDeltaFromExitCents))?Number(postExit.bestDeltaFromExitCents):null,
      postExitMissedUpsideCents:Number.isFinite(Number(postExit.missedUpsideNetCents))?Number(postExit.missedUpsideNetCents):null,
      postExitWorstPriceCents:Number.isFinite(Number(postExit.worstExecutableBidCents))?Number(postExit.worstExecutableBidCents):null,
      postExitWorstDeltaCents:Number.isFinite(Number(postExit.worstDeltaFromExitCents))?Number(postExit.worstDeltaFromExitCents):null,
      postExitLossAvoidedCents:Number.isFinite(Number(postExit.lossAvoidedNetCents))?Number(postExit.lossAvoidedNetCents):null,
      postExitResearchComplete:postExit.researchComplete===true,
      volume24h: view.q?.volume24h ?? e.volume24h,
      unrealizedCents: unrealized,
      positionPnlCents:unresolvedFundedCapital(e)||unrealized==null?null:Number(e.pnlCents || 0) + unrealized,
      valuationComplete:reportValuation?.complete??true,valuationReason:reportValuation?.reason||null,positionExposureConfirmed:actualOpenExposure(e),
      referencePnlCents, shadowPnlCents, shadowMoveCents, shadowState, greenTriggerCents, atomicThunderBoltId, athenaSelectedAttack:e.feederState?.athenaSelectedAttack||null, realEntryId:e.feederState?.realEntryId||null, favorableMoveCents, adverseMoveCents, signalPriceCents, referenceOriginCents, referenceOrigin,
      universe:isShadowAttack?'Gemini':null,virtualExecution:isShadowAttack?shadowEvaluation:null,justiceArrowEntryId:isShadowAttack?(e.feederState?.justiceArrowEntryId||null):null,
      executionAttackName:identity?.name||e.conceptName,legacyConceptName:identity?.legacy||e.conceptName,retiredRuntimeConcept:RETIRED_PORTFOLIO_CONCEPTS.has(e.conceptName)||RETIRED_FEEDER_CONCEPTS.has(e.conceptName),aurora,
      quoteAgeMs: Number.isFinite(view.quoteAgeMs) ? view.quoteAgeMs : null,
      dataState: view.dataState,
      gameMinutes: e.gameStartTimeMs ? Math.max(0, Math.round((Date.now() - e.gameStartTimeMs) / 60000)) : null,
      liveStatus: view.q?.liveStatus || view.q?.status || '',
      maeAfterEntryMs: (isShadowAttack?shadowMaeAt:e.maeAtMs) == null ? null : Math.max(0, Number(isShadowAttack?shadowMaeAt:e.maeAtMs) - Number(e.openedAtMs || 0)),
      recoveryToEntryMs: e.recoveryToEntryAtMs == null || e.closedAtMs == null ? null : Math.max(0, Number(e.recoveryToEntryAtMs) - Number(e.closedAtMs)),
      recoveryToGreenMs: e.recoveryToGreenAtMs == null || e.closedAtMs == null ? null : Math.max(0, Number(e.recoveryToGreenAtMs) - Number(e.closedAtMs)),
      profitGuard: guard,
    };
  }

  buildConceptStatsFromAggregate(aggregate={}) {
    const names=['Athena Exclamation','Scarlet Needle','Sagittarius Justice Arrow','Wave Surfer','Crash Recovery Hunter','Recovery Hunter','Momentum Hunter','Lightning Plasma','Pegasus','Dragon','Phoenix'];
    const portfolio=new Map((aggregate.portfolio||[]).map((r)=>[String(r.concept_name||''),r]));
    const signals=new Map((aggregate.signals||[]).map((r)=>[String(r.concept_name||''),r]));
    const linked=new Map((aggregate.linked||[]).map((r)=>[String(r.source_feeder||''),r]));
    const out=[];
    for(const name of names){
      if(ACTIVE_FEEDER_CONCEPTS.has(name)){
        const sig=signals.get(name)||{},link=linked.get(name)||{},closed=Number(link.closed||0),wins=Number(link.wins||0),losses=Number(link.losses||0);
        out.push({name,displayName:name,legacyName:null,total:Number(link.total||0),open:Number(link.open||0),closed,wins,losses,winRate:closed?wins/closed:0,pnlCents:Number(link.pnl_cents||0),avgEntryCents:Math.round(Number(sig.avg_entry_cents||0)),avgCurrentCents:Math.round(Number(sig.avg_current_cents||0)),avgLiquidity:Number(sig.avg_liquidity||0),fedHunters:Number(link.total||0),feederSignals:Number(sig.feeder_signals||0),shadowOpen:Number(sig.signal_open||0),statsBasis:'fed_hunters'});
      }else{
        const r=portfolio.get(name)||{},closed=Number(r.closed||0),wins=Number(r.wins||0),losses=Number(r.losses||0);
        out.push({name,displayName:EXECUTION_ATTACK_DISPLAY[name]?.name||name,legacyName:EXECUTION_ATTACK_DISPLAY[name]?.legacy||name,total:Number(r.total||0),open:Number(r.open||0),closed,wins,losses,winRate:closed?wins/closed:0,pnlCents:Number(r.pnl_cents||0),avgEntryCents:Math.round(Number(r.avg_entry_cents||0)),avgCurrentCents:Math.round(Number(r.avg_current_cents||0)),avgLiquidity:Number(r.avg_liquidity||0),fedHunters:null});
      }
    }
    return out.sort((a,b)=>b.pnlCents-a.pnlCents);
  }

  buildFeederSummaryFromAggregate(aggregate={}) {
    const rows=(aggregate.linked||[]).filter((r)=>ACTIVE_FEEDER_CONCEPTS.has(String(r.source_feeder||'')));
    const total=rows.reduce((sum,r)=>sum+Number(r.total||0),0),wins=rows.reduce((sum,r)=>sum+Number(r.wins||0),0),losses=rows.reduce((sum,r)=>sum+Number(r.losses||0),0),scratches=rows.reduce((sum,r)=>sum+Number(r.scratches||0),0),pnlCents=rows.reduce((sum,r)=>sum+Number(r.pnl_cents||0),0),closed=wins+losses+scratches;
    return{hunters:total,wins,losses,scratches,pnlCents,winRate:closed?wins/closed:0};
  }

  buildConceptStats(entries) {
    const reset=Number(this.settings?.resetTimestampMs||0), mode=this.settings?.mode||null;
    entries=(entries||[]).filter((e)=>(!mode||e.mode===mode)&&(!reset||(e.status==='closed'?Number(e.closedAtMs||0)>=reset:Number(e.openedAtMs||0)>=reset)));
    const names = ['Athena Exclamation','Scarlet Needle','Sagittarius Justice Arrow','Wave Surfer','Crash Recovery Hunter','Recovery Hunter','Momentum Hunter','Lightning Plasma','Pegasus','Dragon','Phoenix'];
    const out = [];
    for (const name of names) {
      if (ACTIVE_FEEDER_CONCEPTS.has(name)) {
        const signals = entries.filter((e) => e.conceptName === name);
        const linked = entries.filter((e) => PORTFOLIO_CONCEPTS.has(e.conceptName) && e.sourceFeeder === name);
        const closed = linked.filter((e) => e.status === 'closed');
        const wins = closed.filter((e) => e.pnlCents > 0).length;
        const losses = closed.filter((e) => e.pnlCents < 0).length;
        out.push({
          name, displayName:name, legacyName:null,
          total: linked.length,
          open: linked.filter((e) => openLike(e.status)).length,
          closed: closed.length,
          wins, losses,
          winRate: closed.length ? wins / closed.length : 0,
          pnlCents: closed.reduce((sum, e) => sum + e.pnlCents, 0),
          avgEntryCents: signals.length ? Math.round(signals.reduce((sum, e) => {
            const signal = e.conceptName === 'Dragon' ? e.entryConfig?.dragonSource?.signalPriceCents : (e.conceptName==='Phoenix'?e.entryConfig?.phoenixSource?.signalAskCents:null);
            return sum + (Number.isFinite(Number(signal)) ? Number(signal) : Number(e.entryPriceCents || 0));
          }, 0) / signals.length) : 0,
          avgCurrentCents: signals.length ? Math.round(signals.reduce((sum, e) => sum + this.quoteView(e).priceCents, 0) / signals.length) : 0,
          avgLiquidity: signals.length ? signals.reduce((sum, e) => sum + e.volume24h, 0) / signals.length : 0,
          fedHunters: linked.length,
          feederSignals: signals.length,
          shadowOpen:signals.filter(e=>openLike(e.status)).length,
          statsBasis: 'fed_hunters',
        });
        continue;
      }
      const rows = entries.filter((e) => e.conceptName === name);
      const closed = rows.filter((e) => e.status === 'closed');
      const wins = closed.filter((e) => e.pnlCents > 0).length;
      const losses = closed.filter((e) => e.pnlCents < 0).length;
      out.push({
        name, displayName:EXECUTION_ATTACK_DISPLAY[name]?.name||name, legacyName:EXECUTION_ATTACK_DISPLAY[name]?.legacy||name,
        total: rows.length,
        open: rows.filter((e) => openLike(e.status)).length,
        closed: closed.length,
        wins, losses,
        winRate: closed.length ? wins / closed.length : 0,
        pnlCents: closed.reduce((sum, e) => sum + e.pnlCents, 0),
        avgEntryCents: rows.length ? Math.round(rows.reduce((sum, e) => sum + e.entryPriceCents, 0) / rows.length) : 0,
        avgCurrentCents: rows.length ? Math.round(rows.reduce((sum, e) => sum + this.quoteView(e).priceCents, 0) / rows.length) : 0,
        avgLiquidity: rows.length ? rows.reduce((sum, e) => sum + e.volume24h, 0) / rows.length : 0,
        fedHunters: null,
      });
    }
    return out.sort((a, b) => b.pnlCents - a.pnlCents);
  }

  async emergencyExit({ entryId } = {}) {
    const row=await this.db?.entryById?.(entryId).catch(()=>null);
    if(isShadowSaintEntry(row)){await this.audit("shadow_saint_broker_wall",{id:entryId,path:"emergencyExit"});return {ok:false,reason:"shadow_saint_no_broker"};}
    const id=String(entryId||'').trim();
    if(!id)throw new Error('entryId is required');
    const entry=await this.db.entryById(id);
    if(!entry)throw new Error('Entry not found');
    if(String(entry.systemName||'')!==String(this.settings.systemName||'')||String(entry.ownerId||'')!==String(this.settings.ownerId||'')){
      await this.db.audit('error','emergency_exit_owner_mismatch',{id,ticker:entry.ticker,entrySystemName:entry.systemName,entryOwnerId:entry.ownerId,runtimeSystemName:this.settings.systemName,runtimeOwnerId:this.settings.ownerId}).catch(()=>{});
      throw new Error('Entry is not owned by this SAGITTARIUS runtime');
    }
    if(!PORTFOLIO_CONCEPTS.has(entry.conceptName))throw new Error('Emergency Exit applies only to real Hunter positions');
    if(!openLike(entry.status))return{ok:false,closed:entry.status==='closed',skipped:'position_not_open',status:entry.status};
    // HC2: an operator-authorized exit is not a new-entry admission. The
    // original guard still proves broker ownership and reconciles prior intents.
    if(entry.mode==='LIVE'&&(!env.allowLiveTrading||this.settings.mode!=='LIVE'||!this.credentials?.keyId||!this.credentials?.privateKeyPem||this.db.dbInterrupted===true)){
      await this.db.audit('warning','emergency_exit_live_authorization_blocked',{id,ticker:entry.ticker,mode:this.settings.mode,liveArmed:this.settings.liveArmed===true,allowLiveTrading:env.allowLiveTrading,healthDegraded:this.health.degraded});
      return{ok:false,closed:false,skipped:'live_not_authorized'};
    }
    const out=await this.profitGuard.emergencyExit(entry);
    this.invalidateStateSnapshot();
    return{ok:Boolean(out.closed||out.pending),entryId:id,ticker:entry.ticker,conceptName:entry.conceptName,...out};
  }

  async manualCashout({ entryIds = null, allProfitable = false } = {}, reason = 'manual_cashout') {
    if(Array.isArray(entryIds)){const rows=await Promise.all(entryIds.map((id)=>this.db?.entryById?.(id).catch(()=>null)));if(rows.some(isShadowSaintEntry)){await this.audit("shadow_saint_broker_wall",{path:"manualCashout"});return {ok:false,reason:"shadow_saint_no_broker"};}}
    const open = (typeof this.db.openHunterEntries==='function'
      ? await this.db.openHunterEntries(this.settings.systemName)
      : (await this.db.openEntries(this.settings.systemName)).filter((e)=>PORTFOLIO_CONCEPTS.has(e.conceptName)))
      .filter((e) => e.status === 'open' && (!entryIds || entryIds.includes(e.id)));
    if (!allProfitable && !Array.isArray(entryIds)) throw new Error('Provide entryIds or allProfitable');
    let manualTrainingContext=null;
    if (reason === 'manual_cashout') {
      manualTrainingContext=await this.goldenEye?.beginManualTraining?.(open,Date.now(),{allProfitable}).catch(async(error)=>{
        await this.db.audit('warning','golden_eye_manual_training_begin_error',{message:String(error?.message||error)}).catch(()=>{});
        return null;
      });
    }
    const rows = await mapLimit(open, reason === 'golden_eye_cashout' ? GOLDEN_EYE.maximumParallelCashouts : Math.min(4, GOLDEN_EYE.maximumParallelCashouts), async (e) => {
      try {
        let q = this.market.getQuote(e.ticker);
        if (!q || this.market.quoteAgeMs(e.ticker) > DISPLAY_QUOTE_FRESH_MS) q = await this.market.refreshTicker(e.ticker).catch(() => null);
        if (!q) return { kind:'skipped', value:{ id:e.id,ticker:e.ticker,reason:'market_data_unavailable' } };
        const out = await this.profitGuard.manualCashout(e, q, { reason });
        if (out.closed) {
          const fresh = await this.db.entryById(e.id);
          const pnlCents = fresh?.pnlCents ?? out.pnlCents ?? 0;
          return { kind:'closed', value:{ id:e.id,ticker:e.ticker,exitPriceCents:fresh?.exitPriceCents ?? q.yesBid,pnlCents,realizedThisActionCents:Number(pnlCents)-Number(e.pnlCents||0) } };
        }
        if (out.reopened && Number(out.filled || 0) > 0) {
          return { kind:'partial', value:{ id:e.id,ticker:e.ticker,filled:Number(out.filled||0),remaining:Number(out.remaining||0),fillPriceCents:Number(out.fillPriceCents||0),realizedThisActionCents:Number(out.pnlCents||0)-Number(e.pnlCents||0) } };
        }
        if (out.pending) return { kind:'pending', value:{ id:e.id,ticker:e.ticker,reason:out.skipped || 'exit_pending' } };
        return { kind:'skipped', value:{ id:e.id,ticker:e.ticker,reason:out.skipped || 'not_closed',netPnlCents:out.netPnlCents } };
      } catch (error) {
        const message=String(error?.message||error||'cashout_error');
        await this.db.audit('error', reason === 'golden_eye_cashout' ? 'golden_eye_cashout_entry_error' : 'manual_cashout_entry_error', {id:e.id,ticker:e.ticker,message}).catch(()=>{});
        return { kind:'error', value:{ id:e.id,ticker:e.ticker,reason:'cashout_error',message } };
      }
    });
    const closed=rows.filter((x)=>x?.kind==='closed').map((x)=>x.value);
    const partial=rows.filter((x)=>x?.kind==='partial').map((x)=>x.value);
    const pending=rows.filter((x)=>x?.kind==='pending').map((x)=>x.value);
    const skipped=rows.filter((x)=>x?.kind==='skipped').map((x)=>x.value);
    const errors=rows.filter((x)=>x?.kind==='error').map((x)=>x.value);
    const totalProfitCents=[...closed,...partial].reduce((sum,x)=>sum+Number(x.realizedThisActionCents||0),0);
    const result={
      closed,partial,pending,skipped,errors,
      closedCount:closed.length,partialCount:partial.length,pendingCount:pending.length,skippedCount:skipped.length,errorCount:errors.length,
      totalProfitCents,reason,
    };
    if (reason === 'manual_cashout' && manualTrainingContext) {
      await this.goldenEye?.completeManualTraining?.(manualTrainingContext,result,Date.now()).catch(async(error)=>{
        await this.db.audit('warning','golden_eye_manual_training_complete_error',{message:String(error?.message||error)}).catch(()=>{});
      });
    }
    this.invalidateStateSnapshot();
    return result;
  }

  athenaBrainDocument() {
    const memory=this.athenaCommander?.memory||null;if(!memory)throw new Error('Athena A3 is not ready');
    return{format:'SAGITTARIUS-ATHENA-A3-ECONOMIC-SURVIVAL-MEMORY',formatVersion:3,exportedAt:new Date().toISOString(),brain:{version:ATHENA_COMMANDER.version,policyRevision:ATHENA_COMMANDER.policyRevision,memory,summary:this.athenaCommander.summary()}};
  }

  async assertAthenaMutationSafe(action='change'){
    if(this.settings.mode!=='SIMULATION'||this.settings.liveArmed===true)throw new Error(`Athena ${action} is allowed only in SIMULATION with LIVE disarmed`);
    if(this.settings.engineActive!==false)throw new Error(`Stop the engine before Athena ${action}`);
    const active=(typeof this.db.openHunterEntries==='function'?await this.db.openHunterEntries(this.settings.systemName):(await this.db.openEntries(this.settings.systemName)).filter(e=>PORTFOLIO_CONCEPTS.has(e.conceptName))).filter(e=>openLike(e.status));
    if(active.length)throw new Error(`Close all active real Hunters before Athena ${action}`);
  }

  async installAthenaBrain(){throw new Error('Athena A3 is database-derived and continuously learned; direct brain import is disabled');}

  async rebuildAthenaBrain(){await this.assertAthenaMutationSafe('rebuild');const memory=await this.athenaCommander.refreshLearning();return{ok:true,athena:this.athenaCommander.summary(),memory};}

  starlightRecoveryDiagnostics(limit=32){
    const scope=[...(this.starlightRecoveryWatches?.values?.()||[])].filter(w=>this.starlightScopeMatches(w));
    const byStatus={};
    for(const w of scope){const k=String(w.status||'UNKNOWN');byStatus[k]=(byStatus[k]||0)+1;}
    return {version:'SE2-R9-RECOVERY-DIAGNOSTICS',activation:'durable_aurora_hard_stop_only',
      athenaStarlightTrigger:{version:ATHENA_STARLIGHT_TRIGGER_VERSION,reference:'ORIGINAL_ATHENA_ENTRY',...athenaStarlightTriggerConfig(this.settings)},
      strategicClockGate:false,ordinaryCooldownGate:false,ordinaryEventCapGate:false,
      ordinaryTickerCrossAttackGate:false,marketFinalityRequired:true,
      watchExpiry:'only_when_market_finalized_or_operator_reset',
      executionSafety:'live_arming_book_spread_liquidity_capital_capacity_aurora_parent_CAS_broker_receipts',
      stats:{...(this.starlightRecoveryStats||{})},activeWatchCount:scope.length,byStatus,
      recoveryRestPollLastAtMs:Number(this.starlightRecoveryLastPollMs||0),
      recoveryReadyWakeLastAtMs:Number(this.starlightRecoveryLastWakeMs||0),
      independentMaintenance:this.starlightRecoveryMaintenanceState||{},
      recoveryWakeRotationCursor:Number(this.starlightRecoveryWakeCursor||0),
      recoveryOrphanLastCheckAtMs:Number(this.starlightRecoveryLastOrphanCheckMs||0),
      recoveryBootPending:Boolean(this.starlightRecoveryBootPending),
      recoveryPendingQuoteCount:[...(this.starlightRecoveryPendingQuotes?.values?.()||[])]
        .reduce((n,v)=>n+(Array.isArray(v)?v.length:0),0),
      recordsIncluded:Math.min(Math.max(0,Math.floor(Number(limit)||0)),scope.length),
      recordsAvailable:scope.length,
      watches:scope.slice(0,Math.max(0,Math.min(64,Math.floor(Number(limit)||0)))).map(w=>({
        authorizationId:w.authorizationId,parentEntryId:w.parentEntryId,ticker:w.ticker,
        status:w.status,revision:w.revision,armedAtMs:w.armedAtMs,releaseAtMs:w.releaseAtMs,
        expiresAtMs:w.expiresAtMs,stopPriceCents:w.stopPriceCents,
        virtualGroupVersion:w.virtualGroupVersion||null,mode:w.mode||null,
        maximumSeats:w.maximumSeats||null,claimAtMs:w.claimAtMs||null,
        consumePending:w.consumePending===true,groupSettingsHash:w.groupSettingsHash||null,
        parentConcept:w.parentConcept,athenaTrigger:w.athenaTrigger||null,athenaTriggerObservation:w.athenaTriggerObservation||null,
        peakSinceArmCents:w.peakSinceArmCents,troughSinceArmCents:w.troughSinceArmCents,
        crashConfirmedAtMs:w.crashConfirmedAtMs,upwardTicks:w.upwardTicks,
        lastBidCents:w.lastBidCents,lastAskCents:w.lastAskCents??null,
        lastSpreadCents:Number.isFinite(Number(w.lastAskCents))&&Number.isFinite(Number(w.lastBidCents))
          ?Number(w.lastAskCents)-Number(w.lastBidCents):null,
        operatorMinEntryCents:Number(this.settings.crashRecoveryMinEntryCents),
        operatorMaxEntryCents:Number(this.settings.crashRecoveryMaxEntryCents),
        lastQuoteAtMs:w.lastQuoteAtMs,lastQuoteEpoch:w.lastQuoteEpoch||null,
        lastQuoteRevision:Number(w.lastQuoteRevision||0),
        lastSignalReason:w.lastSignalReason,lastAttemptReason:w.lastAttemptReason||null,
        lastAttemptMessage:w.lastAttemptMessage||null,priceBandDecision:w.priceBandDecision||null,
        retryNotBeforeMs:w.retryNotBeforeMs||0,
      }))};
  }

  async diagnostics() {
    const base=await this.state();
    // R54: historical observability is explicit/on-demand. The 2-second SSE
    // state never pays these allocations, but a diagnostics download still
    // receives bounded research context for auditability.
    const detailJobs=[
      ()=>typeof this.db.trackerDashboardRows==='function'?this.db.trackerDashboardRows(this.settings.systemName,250):this.db.trackers(this.settings.systemName,250),
      ()=>this.db.patterns(this.settings.systemName),
      ()=>this.db.sportProfiles(),
      ()=>this.db.snapshots(this.settings.systemName,150),
      ()=>this.db.recentAudit(50),
      ()=>typeof this.db.crashEpisodes==='function'?this.db.crashEpisodes(this.settings.systemName,{limit:250}):[],
      ()=>typeof this.db.openEntries==='function'?this.db.openEntries(this.settings.systemName):[],
      ()=>typeof this.db.greatHornDiagnosticSnapshot==='function'
        ?this.db.greatHornDiagnosticSnapshot(this.settings,{limit:32})
        :{available:false,reason:'gh1_diagnostics_unsupported'},
      ()=>typeof this.db.crystalWallRecoveryDiagnosticSnapshot==='function'
        ?this.db.crystalWallRecoveryDiagnosticSnapshot(this.settings,{limit:32})
        :{available:false,reason:'cw1_diagnostics_unsupported'},
    ];
    const [trackedMarkets,patterns,sports,snapshots,audit,crashEpisodes,fullOpenEntries,greatHornDiagnostics,crystalWallRecoveryDiagnostics]=await mapLimit(detailJobs,STATE_DB_FANOUT_MAX,(job)=>job()).catch(()=>[base.trackedMarkets||[],[],[],[],base.audit||[],[],[],{available:false,reason:'gh1_diagnostic_query_failed'},{available:false,reason:'cw1_diagnostic_query_failed'}]);
    const feederSignalIntelligence={version:FEEDER_SIGNAL_INTELLIGENCE.version,role:FEEDER_SIGNAL_INTELLIGENCE.role,runtime:'DISABLED_R60_SHADOW_TABLE_REPLACES_QUOTE_RATE_FSI',healthy:true,records:[],recordsIncluded:0,recordsAvailable:0,summary:{signals:0,tracking:0,complete:0}};
    const diagnosticOpenHunters=(fullOpenEntries||[]).filter((e)=>PORTFOLIO_CONCEPTS.has(e.conceptName)&&!isShadowSaintEntry(e)).map((e)=>this.decorateEntry(e));
    const boundedBase={...base,trackedMarkets,patterns,sports,snapshots,audit,crashEpisodes,athena:this.athena?.summary?.()||base.athena,crashLearning:this.learning?.crashLearningSummary?.()||base.crashLearning,entryPipeline:this.strategy?.entryPipelineSummary?.()||base.entryPipeline,entryCandidateFunnel:this.entryCandidateFunnelSummary(),linkedTradingFunnel:this.tradingFunnelSnapshot(),starlightRecovery:this.starlightRecoveryDiagnostics(),openHunters:diagnosticOpenHunters,closedHunters:Array.isArray(base.closedHunters)?base.closedHunters.slice(0,150):[]};
    return {...boundedBase,feederSignalIntelligence,greatHornDiagnostics:greatHornDiagnostics||{available:false,reason:'not_collected'},crystalWallRecoveryDiagnostics:crystalWallRecoveryDiagnostics||{available:false,reason:'not_collected'},diagnosticExport:{version:'DX2',hardMaximumBytes:2_000_000,targetMaximumBytes:1_850_000,serialization:'compact_json',priority:'safety_runtime_performance_open_positions_stop_guard_then_recent_research',operationalStateHistoricalRows:false,onDemandResearch:true,closedHuntersIncluded:boundedBase.closedHunters?.length||0,closedHuntersAvailable:base.closedHunters?.length||0,fsiRecordsIncluded:feederSignalIntelligence?.recordsIncluded||0,fsiRecordsAvailable:feederSignalIntelligence?.recordsAvailable||0}};
  }

  async tradingLogText() {
    const p = await this.performance({fullHistory:true});
    const clean=(value,max=120)=>String(value??'').replace(/[\r\n\t]+/g,' ').replace(/\s+/g,' ').trim().slice(0,max);
    const money=(v)=>`$${(Number(v||0)/100).toFixed(2)}`;
    const c=(v)=>v==null?'-':`${Number(v).toFixed(Number.isInteger(Number(v))?0:2)}c`;
    const ms=(v)=>v==null?'-':`${Math.round(Number(v)/1000)}s`;
    const active=[...p.active].sort((a,b)=>{
      const ao=openLike(a.status)?1:0,bo=openLike(b.status)?1:0;
      if(ao!==bo)return bo-ao;
      return Number(b.updatedAtMs||b.closedAtMs||b.openedAtMs||0)-Number(a.updatedAtMs||a.closedAtMs||a.openedAtMs||0);
    });
    const lines = [
      '=== SAGITTARIUS TRADING LOGS ===',
      `Generated: ${new Date().toISOString()}`,
      `Release: ${RELEASE}`,
      'Format: TLX1 compact analysis log | Server hard cap: 2000000 UTF-8 bytes',
      `Loaded records (all classes): ${active.length} | LIGHTNING ONLY trades: ${p.hunters.length} | Open Lightning: ${p.open.length} | Closed Lightning: ${p.closed.length}`,
      `Wins: ${p.wins} | Losses: ${p.losses} | Scratches: ${p.scratches} | Realized P&L: ${money(p.hunterRealizedCents)} | Unrealized P&L: ${money(p.hunterUnrealizedCents)}`,
      'Fields: ticker | concept<-source | mode/status/data | entry/ref/signal/current/peak/stop | count/remain | pnl | MAE/low/MAEtime/recoveryEntry/recoveryGreen | postPrice/delta/bestExec/missed/worstExec/saved | reason | opened/closed',
      '',
    ];
    for (const raw of active) {
      const e = this.decorateEntry(raw);
      const hunter=PORTFOLIO_CONCEPTS.has(e.conceptName);
      const shownPnl = hunter && openLike(e.status) ? e.positionPnlCents : e.pnlCents;
      const source=e.sourceFeeder?`<-${clean(e.sourceFeeder,40)}`:'';
      const data=e.quoteAgeMs==null?clean(e.dataState,20):`${clean(e.dataState,20)}:${Math.round(Number(e.quoteAgeMs)/1000)}s`;
      const economics=FEEDER_CONCEPTS.has(e.conceptName) && e.signalPriceCents != null
        ? `sig=${c(e.signalPriceCents)},ref=${c(e.referenceOriginCents)},cur=${c(e.currentPriceCents)},peak=${c(e.peakPriceCents)}`
        : `entry=${c(e.entryPriceCents)},cur=${c(e.currentPriceCents)},peak=${c(e.peakPriceCents)},stop=${c(e.stopPriceCents)}`;
      const research=`mae=${c(e.maeCents)},low=${c(e.lowestPriceAfterEntryCents)},maet=${ms(e.maeAfterEntryMs)},rEntry=${ms(e.recoveryToEntryMs)},rGreen=${ms(e.recoveryToGreenMs)}`;
      const post=e.status==='closed'
        ? `post=${c(e.postExitCurrentPriceCents)},dExit=${c(e.postExitDeltaFromExitCents)},best=${c(e.postExitBestPriceCents)},missed=${e.postExitMissedUpsideCents==null?'-':money(e.postExitMissedUpsideCents)},worst=${c(e.postExitWorstPriceCents)},saved=${e.postExitLossAvoidedCents==null?'-':money(e.postExitLossAvoidedCents)},postDone=${e.postExitResearchComplete?'Y':'N'}`
        : 'post=-';
      lines.push([
        clean(e.ticker,120),
        `${clean(e.conceptName,50)}${source}`,
        `${clean(e.mode,12)}/${clean(e.status,24)}/${data}`,
        economics,
        `qty=${Number(e.count||0)},rem=${Number(e.remainingCount||0)}`,
        `pnl=${money(shownPnl)}`,
        research,
        post,
        `reason=${clean(e.closeReason,80)||'-'}`,
        `open=${Number(e.openedAtMs||0)},close=${Number(e.closedAtMs||0)||'-'}`,
      ].join(' | '));
    }
    return lines.join('\n');
  }

  shutdown(){
    if(this.shutdownPromise)return this.shutdownPromise;
    this.shuttingDown=true;
    this.shutdownPromise=this._shutdown();return this.shutdownPromise;
  }
  async _shutdown() {
    this.running = false;
    this.lightningScaleInWakePending=false;
    if(this.lightningScaleInWakeTimer)clearTimeout(this.lightningScaleInWakeTimer);
    this.lightningScaleInWakeTimer=null;
    if(this.operationalTimer)clearInterval(this.operationalTimer);
    this.operationalTimer=null;
    this.market?.stop?.();
    for(const queue of this.operationalQueues())queue.closeAdmission();
    this.stopStarlightRecoveryMaintenance();
    this.r17?.stop();
    if(this.resourceGovernorTimer)clearInterval(this.resourceGovernorTimer);
    this.resourceGovernorTimer=null;
    this.memoryTelemetry?.close?.();
    for (const timer of this.quoteProtectionTimers.values()) clearTimeout(timer);
    this.quoteProtectionTimers.clear();
    if (this.goldenEyeTimer) clearTimeout(this.goldenEyeTimer);
    this.goldenEyeTimer = null;
    this.goldenEyeRerunRequested = false;
    for (const timer of this.recoveryEvaluationTimers.values()) clearTimeout(timer);
    this.recoveryEvaluationTimers.clear();
    for (const timer of this.feederHunterEvaluationTimers.values()) clearTimeout(timer);
    this.feederHunterEvaluationTimers.clear();
    for(const timer of this.athenaOpportunityTimers.values())clearTimeout(timer);
    this.athenaOpportunityTimers.clear();
    if(this.lightningPlasmaTimer)clearTimeout(this.lightningPlasmaTimer);
    this.lightningPlasmaTimer=null;
    this.lightningPlasmaRerunRequested=false;
    for (const timer of this.crashRecoveryEvaluationTimers.values()) clearTimeout(timer);
    this.crashRecoveryEvaluationTimers.clear();
    this.eventClockRuntime?.useScope?.(this.settings);
    if (this.reconcileTimer) clearTimeout(this.reconcileTimer);
    // Optional finance probe is not part of order protection and cannot be
    // started after shutdown begins. Never cancel broker mutations here.
    if(this.historicalEconomicTimer)clearTimeout(this.historicalEconomicTimer);
    this.historicalEconomicTimer=null;
    this.cancelLiveAutoRearm();
    this.shadowStopping=true;
    if(this.shadowSweepPromise)await Promise.race([this.shadowSweepPromise.catch(()=>{}),sleep(2000)]);
    this.market?.stop();
    const goldenEyePending=[this.goldenEyeEvaluationPromise,this.goldenEyeExecutionPromise].filter(Boolean);
    if(goldenEyePending.length)await Promise.race([Promise.allSettled(goldenEyePending),sleep(2000)]).catch(()=>{});
    await this.goldenEye?.persist?.(true).catch(()=>{});
    // PLI1 is deliberately off the protection critical path. On orderly
    // shutdown, give already-queued observations a bounded chance to persist
    // before closing PostgreSQL; shutdown can never wait indefinitely on
    // learning I/O.
    await this.profitGuard?.flushProfitLearningQueues?.(2000).catch(()=>false);
    await this.learning?.flushProfitProfileRebuild?.(2000).catch(()=>false);
    await this.profitGuard?.flushPostExitPersistence?.(2000).catch(()=>false);
    await this.feederSignalIntel?.flush?.(2000).catch(()=>false);
    await this.learning?.flushCrashPersistence?.(2000).catch(()=>false);
    await this.atomicThunderBolt?.flushCounterfactualCompletions?.(2000).catch(()=>false);
    // R13: any in-progress OPTIONAL research may finish for a short bounded
    // interval. This never delays shutdown indefinitely or clears BUY intents.
    if(this.optionalResearchPromise)
      await Promise.race([this.optionalResearchPromise.catch(()=>{}),sleep(1200)]).catch(()=>{});
    const deadline=Date.now()+5000;
    while(this.operationalQueues().some(q=>!q.isIdle())&&Date.now()<deadline)await sleep(25);
    // An unresolved transaction is not declared canceled. Its durable order
    // intent/seat remains authoritative for restart reconciliation.
    if(this.operationalQueues().some(q=>!q.isIdle()))console.error(JSON.stringify({event:'shutdown_pending_work',action:'reconcile_durable_intents_on_restart'}));
    // Active protection/research producers may publish one last observation
    // while the operational queues drain. Fence the deadline scheduler only
    // here, then force a final bounded drain before PostgreSQL closes.
    this.learning?.closeProfitObservationScheduling?.();
    await this.profitGuard?.flushProfitLearningQueues?.(2000).catch(()=>false);
    await this.learning?.flushProfitProfileRebuild?.(2000).catch(()=>false);
    await this.profitGuard?.flushPostExitPersistence?.(2000).catch(()=>false);
    await Promise.race([this.db.close(),sleep(3000)]);
  }
}
