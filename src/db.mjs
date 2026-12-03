import {athenaX1MeetsAggregateNet} from './athenaExit.mjs';
import {modeledExitProofRequired,recordModeledExitProof} from './r50ModeledExitProof.mjs';
import {verifySettlementOwnerMembership} from './settlementOwnership.mjs';
import {ci1EpochSql,scopedCi1EntryConsumes} from './r50ExecutionContract.mjs';
import {isRecoveryEvidenceCapitalEntry,verifyLiveRecoveryParentExit} from './liveParentEntryProof.mjs';
import {reserveAthenaCapitalGroup,athenaCapitalIdentity,athenaCapitalSelected,verifyAthenaCapitalAdmission} from './athenaCapital.mjs';
import {isAthenaCapitalEntry,ATHENA_CAPITAL_VERSION,STOP_GUARD_RECOVERY_LEARNING} from './doctrine.mjs';
import {r44PositiveNoSend,r44LocalNoSendReceipt} from './r44CapitalContinuity.mjs';
import {capitalPolicyForEntry,capitalExitFee,CAPITAL_ECONOMIC_VERSION} from './capitalEconomicContinuity.mjs';
import {consumeSimDepth,simLiquidityScope} from './simulatedLiquidity.mjs';
import {isLegacyFundedQuarantine} from './liveSettlementReconciliation.mjs';
import {GoldenSaintRepository,GOLDEN_SAINT_SCHEMA_SQL} from './goldenSaintPersistence.mjs';
import {r44ExitIdentityOwnership,r44StoredExitIdentityOwnership} from './r44NativeSchema.mjs';
import {R17_RETIRED_NEW_CAPITAL_CONCEPTS,R17_GOLDEN_CAPITAL_CONCEPTS} from './doctrine.mjs';
import {q17LivePendingReserveDecision} from './q17LiveCapitalAdmissibility.mjs';
import {createLiveFundingStore,LIVE_FUNDING_JOURNAL_SQL} from './liveFundingJournal.mjs';
import {maximumSettlementNetAdmission,frozenRecoveryEconomicTargetMatches} from './executionEconomics.mjs';
import {OPS_SCHEMA_SQL} from './operationalSafety.mjs';
import {authorityHash,canonicalJson} from './authority.mjs';
import {commitSimulationReset,reconcileSimulationReset} from './simulationResetPersistence.mjs';
import {durableGameClockState,restoreGameClockState,latestSameEventClockState} from './gameClockRuntime.mjs';
import {INDEPENDENT_LIFECYCLE_VERSION,INDEPENDENT_LIFECYCLE_SQL,INDEPENDENT_MAX_RETRY_GENERATION,independentCapitalId,independentSeatState} from './independentRecoveryLifecycle.mjs';
import {loadOrCreateCloneIdentity} from './cloneIdentity.mjs';
import {athenaStarlightTriggerConfig,athenaStarlightTriggerDecision,ATHENA_STARLIGHT_TRIGGER_SQL} from './athenaStarlightTrigger.mjs';
import {LP_CONTINUATION_MIGRATION_SQL} from './lightningContinuation.mjs';
import {LP_CONTINUATION_VERSION,LP_SHADOW_CONTINUATION_SQL,LP_V5_SQL,mapLightningAuthority,lightningParentEligibility,lightningEntryAuroraProof,lightningObservationTiming,lightningObservationStartMs} from './lightningShadowContinuation.mjs';
import {LP_NO_SEND_SQL,LP_SEAT_LIFECYCLE_VERSION,LP_MAX_RETRY_GENERATION,LP_CERTIFIED_NO_SEND_SQL,lightningCapitalId,lightningCapitalSeatPlan,lightningCertifiedLocalNoSend} from './lightningCapitalLifecycle.mjs';
import {STARLIGHT_SHADOW_SQL,APS2_VERSION} from './shadowStarlight.mjs';
import {STARLIGHT_CAPITAL_VERSION,STARLIGHT_CAPITAL_SQL,starlightCapitalAdmission,starlightNoSendRetryGeneration,starlightLocalNoSendProof,starlightPreDispatchNoSendReason,starlightNoSendChildrenForRearm} from './starlightCapital.mjs';
import {SC1_NO_SEND_HISTORY_SQL,prepareSC1NoSendHistory,readSC1UncertifiedChildren,archiveSC1NoSendProof,commitSC1NoSendGeneration} from './starlightNoSendHistory.mjs';
import {MODEL_CLONE_CAPITAL_VERSION,MODEL_CLONE_CAPITAL_SQL,modelCloneAdmission,modelCloneCertifiedLocalNoSend,modelCloneCapitalId,MODEL_CLONE_MAX_RETRY_GENERATION} from './modelCloneCapital.mjs';
import {GREAT_HORN_SQL,verifiedLightningLoss,greatHornWatchFromLoss,greatHornObservationStep,greatHornAdmissionDecision,greatHornOperatorBandAllowed,greatHornSpreadAllowed,GH_CONCEPT} from './greatHornRecovery.mjs';
import {GH_SIM_VERSION,GH_LIVE_VERSION,greatHornSettingsFingerprint} from './greatHornSimCapital.mjs';
import {SAGITTARIUS_ARROW_SQL,verifiedStarlightShadowLoss,verifiedStarlightOpen,sagittariusArrowWatchFromLoss,sagittariusArrowWatchFromOpen,sagittariusArrowObservationStep,sagittariusArrowAdmissionDecision,sagittariusArrowOperatorBandAllowed,sagittariusArrowSpreadAllowed,sagittariusArrowOpeningSettings,verifiedSagittariusArrowOpenEvent,SA_CONCEPT} from './sagittariusArrowRecovery.mjs';
import {SA_SIM_VERSION,SA_LIVE_VERSION,sagittariusArrowSettingsFingerprint} from './sagittariusArrowSimCapital.mjs';
import {SCARLET_NEEDLE_RECOVERY_SQL,verifiedSagittariusArrowLoss,scarletNeedleCapitalWatchFromLoss,scarletNeedleCapitalObservationStep,scarletNeedleCapitalAdmissionDecision,scarletNeedleCapitalOperatorBandAllowed,scarletNeedleCapitalSpreadAllowed,SN_CONCEPT} from './scarletNeedleCapitalRecovery.mjs';
import {SN_SIM_VERSION,SN_LIVE_VERSION,scarletNeedleCapitalSettingsFingerprint} from './scarletNeedleCapitalSimCapital.mjs';
import {PEGASUS_RYU_SEI_KEN_RECOVERY_SQL,verifiedScarletNeedleRecoveryLoss,pegasusRyuSeiKenCapitalWatchFromLoss,pegasusRyuSeiKenCapitalObservationStep,pegasusRyuSeiKenCapitalAdmissionDecision,pegasusRyuSeiKenCapitalOperatorBandAllowed,pegasusRyuSeiKenCapitalSpreadAllowed,PR_CONCEPT} from './pegasusRyuSeiKenCapitalRecovery.mjs';
import {PR_SIM_VERSION,PR_LIVE_VERSION,pegasusRyuSeiKenCapitalSettingsFingerprint} from './pegasusRyuSeiKenCapitalSimCapital.mjs';
import {CRYSTAL_WALL_RECOVERY_SQL,verifiedGreatHornLoss,crystalWallRecoveryWatchFromLoss,crystalWallRecoveryObservationStep,crystalWallRecoveryAdmissionDecision,crystalWallRecoveryOperatorBandAllowed,crystalWallRecoverySpreadAllowed,CW_CONCEPT} from './crystalWallRecovery.mjs';
import {CW_SIM_VERSION,CW_LIVE_VERSION,crystalWallRecoverySettingsFingerprint} from './crystalWallSimCapital.mjs';
import {ACTUAL_OPEN_SQL,UNVALUED_LIVE_PENDING_SQL,UNRESOLVED_FUNDED_SQL,unresolvedFundedSql,financialHistoryState,EXECUTION_REPORT_MIGRATION_SQL,EXECUTION_ATTACKS,EXECUTION_REPORT_VERSION} from './executionReporting.mjs';
import {RESEARCH_GENERATION_SCHEMA_SQL,RESEARCH_INPUT_FAMILIES,PROFIT_EPISODE_COMPACT_PROJECTION,postExitResearchPatch,POST_EXIT_RESEARCH_UPDATE_SQL} from './researchPersistence.mjs';
import pg from 'pg';
import {goldenEyeConfigFromNativeJson,projectGoldenEyeConfig} from './goldenEyeObservationJson.mjs';
import { ShadowStore, SHADOW_SCHEMA_SQL } from './shadowStore.mjs';
import { SHADOW_PROTOCOL, SHADOW_RUNTIME_LOCK, executionSettingsHashMatches, validateShadowEntryWitness, CAPITAL_SQL, SHADOW_SQL, STARLIGHT_SQL } from './shadowProtocol.mjs';
import { isShadowSaintEntry, isShadowSaintConcept, starlightParentLossMayArmRecovery , kalshiGeneralTakerFeeEstimateCents } from './doctrine.mjs';
import { decryptSecret, encryptSecret, sanitizeRuntimeSettings } from './config.mjs';
import { PORTFOLIO_CONCEPTS, FEEDER_CONCEPTS } from './doctrine.mjs';
const { Pool } = pg;
// This override is private to the Golden Eye observation query. Scalar parsers
// stay native; discarded JSON columns never become allocated object graphs.
const goldenEyeRawJsonText=value=>value;
const GOLDEN_EYE_OBSERVATION_TYPES=Object.freeze({getTypeParser(oid,format){
  return format==='text'&&(oid===114||oid===3802)?goldenEyeRawJsonText:pg.types.getTypeParser(oid,format);
}});

const n = (v, d=0) => Number.isFinite(Number(v)) ? Number(v) : d;
const PORTFOLIO_CONCEPT_NAMES = Object.freeze([...PORTFOLIO_CONCEPTS]);
const FEEDER_CONCEPT_NAMES = Object.freeze([...FEEDER_CONCEPTS]);

// R28: crash research observes the same fractional-cent quotes as trackers.
// Preserve their JS decimal representation in unconstrained PostgreSQL NUMERIC;
// invalid nonfinite input is a record error, never a reason to round a signal.
function crashEpisodePrice(record,field){
  const value=Number(record?.[field]??0);
  if(!Number.isFinite(value)){
    const error=new TypeError(`crash_episode_invalid_price:${field}`);
    error.code='CRASH_EPISODE_INVALID_PRICE';error.field=field;
    throw error;
  }
  return value;
}

// A refreshed executable book is newer than the watch signal that admitted
// the seat. Preserve both timestamps: dispatch must retain that admitted
// signal, while its separate execution-book guard proves current liquidity.
// For an older pending intent, the exact admitted watch revision (or its sole
// final-seat consumption revision) proves the original signal without inventing
// a timestamp. Once that revision changes, retain the old stricter boundary.
function recoveryLiveSignalRetained(row, intent, prefix) {
  const watch=row?.recovery_watch;
  const hasCaptured=Object.hasOwn(intent||{},'signalQuoteAtMs');
  const executionAt=Number(intent?.quoteAtMs);
  const currentSignalAt=Number(watch?.lastQuoteAtMs);
  const capturedRevision=Number(intent?.watchRevision),currentRevision=Number(row?.watch_revision);
  const originalRevision=Number.isSafeInteger(capturedRevision)&&capturedRevision>=0
    &&Number.isSafeInteger(currentRevision)
    &&((row?.watch_status==='WATCHING'&&currentRevision===capturedRevision)
      ||(row?.watch_status==='CONSUMED'&&currentRevision===capturedRevision+1
        &&watch?.lastSignalReason===`${prefix}_sim_all_seats_consumed`));
  const signalAt=hasCaptured?Number(intent.signalQuoteAtMs)
    :originalRevision?currentSignalAt:executionAt;
  return Number.isFinite(signalAt)&&signalAt>0
    &&Number.isFinite(executionAt)&&executionAt>=signalAt
    &&Number.isFinite(currentSignalAt)&&currentSignalAt>=signalAt;
}

// HF6/DBPI2: high-cardinality diagnostic/learning persistence must never
// consume the ordinary PostgreSQL pool without a hard concurrency budget.
// This gate is deliberately independent from execution/ledger/protection
// work: only low-priority telemetry writers use it.
export const LOW_PRIORITY_DB_PERSISTENCE = Object.freeze({
  version:'DBPI2-LP2',
  maximumConcurrency:1,
  maximumPending:256,
  maximumBatchBytes:1_500_000,
  scope:'FSI_CI1_COUNTERFACTUAL_AND_POST_EXIT_RESEARCH_PERSISTENCE_ONLY',
});

export class BoundedDbWorkGate {
  constructor(maxConcurrency=LOW_PRIORITY_DB_PERSISTENCE.maximumConcurrency,maxPending=LOW_PRIORITY_DB_PERSISTENCE.maximumPending){
    this.maxConcurrency=Math.max(1,Math.floor(Number(maxConcurrency)||1));
    this.maxPending=Math.max(1,Math.floor(Number(maxPending)||1));
    this.active=0;this.queue=[];this.totalStarted=0;this.totalCompleted=0;this.totalFailed=0;this.totalRejected=0;this.maxObservedActive=0;this.maxObservedPending=0;
  }
  run(task){
    if(typeof task!=='function')return Promise.reject(new TypeError('low-priority database task must be a function'));
    if(this.queue.length>=this.maxPending){
      this.totalRejected++;
      const error=new Error('low_priority_persistence_backpressure');
      error.code='LOW_PRIORITY_PERSISTENCE_BACKPRESSURE';
      return Promise.reject(error);
    }
    return new Promise((resolve,reject)=>{
      this.queue.push({task,resolve,reject});
      this.maxObservedPending=Math.max(this.maxObservedPending,this.queue.length);
      this.pump();
    });
  }
  pump(){
    while(this.active<this.maxConcurrency&&this.queue.length){
      const job=this.queue.shift();this.active++;this.totalStarted++;this.maxObservedActive=Math.max(this.maxObservedActive,this.active);
      Promise.resolve().then(job.task).then((value)=>{this.totalCompleted++;job.resolve(value);},(error)=>{this.totalFailed++;job.reject(error);}).finally(()=>{this.active--;this.pump();});
    }
  }
  snapshot(){return{version:LOW_PRIORITY_DB_PERSISTENCE.version,maxConcurrency:this.maxConcurrency,maxPending:this.maxPending,active:this.active,pending:this.queue.length,totalStarted:this.totalStarted,totalCompleted:this.totalCompleted,totalFailed:this.totalFailed,totalRejected:this.totalRejected,maxObservedActive:this.maxObservedActive,maxObservedPending:this.maxObservedPending};}
}

// Price-grid telemetry remains integer cents. Execution entry/exit VWAPs are
// financial cost basis and must retain broker precision, like notional and P/L.
// The idempotent schema migration below widens only those two ledger columns.
const ENTRY_INTEGER_CENT_FIELDS = new Set([
  'currentPriceCents','peakPriceCents',
  'stopPriceCents','stopLossCents','spreadAtEntryCents',
  'lowestPriceAfterEntryCents','maeCents','recoveryGreenPriceCents',
]);
function entryStorageValue(key, value) {
  if(value==null)return value;
  if(key==='entryPriceCents'||key==='exitPriceCents'){
    const price=Number(value);
    if(!Number.isFinite(price)||price<0||price>100)throw new Error(`${key} must be a finite execution price`);
    return price;
  }
  if (!ENTRY_INTEGER_CENT_FIELDS.has(key)) return value;
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) throw new Error(`${key} must be finite before sag_entries persistence`);
  return Math.round(numeric);
}
const rowEntry = (r) => ({
  id:r.id, systemName:r.system_name, ownerId:r.owner_id, conceptName:r.concept_name,
  executionClass:r.execution_class ?? r.entry_config?.executionClass ?? null,
  lpContinuation:mapLightningAuthority(r.lp_continuation),
  lpObservation:r.lp_observation&&typeof r.lp_observation==='object'?{peakBid:Number(r.lp_observation.peak_bid),troughBid:Number(r.lp_observation.trough_bid),crashDepth:Number(r.lp_observation.crash_depth),reboundCents:Number(r.lp_observation.rebound_cents),upwardTicks:Number(r.lp_observation.upward_ticks),lastBid:Number(r.lp_observation.last_bid),lastQuoteAtMs:Number(r.lp_observation.quote_at_ms),observations:Number(r.lp_observation.observations)}:null,
  shadowEpoch:r.shadow_epoch==null?null:n(r.shadow_epoch),shadowRevision:n(r.shadow_revision),
  shadowEntryHash:r.shadow_entry_hash||null,shadowState:r.shadow_state||{},
  shadowLastEvaluatedAtMs:n(r.shadow_last_evaluated_at_ms),
  sourceFeeder:r.source_feeder, sourceTradeId:r.source_trade_id, ticker:r.ticker,
  eventTicker:r.event_ticker, marketTitle:r.market_title, watchdogModel:r.watchdog_model,
  mode:r.mode, status:r.status, entryPriceCents:n(r.entry_price_cents), exitPriceCents:r.exit_price_cents==null?null:n(r.exit_price_cents),
  currentPriceCents:n(r.current_price_cents), peakPriceCents:n(r.peak_price_cents), stopPriceCents:n(r.stop_price_cents),
  stopLossCents:n(r.stop_loss_cents), count:n(r.count), remainingCount:n(r.remaining_count), volume24h:n(r.volume_24h),
  spreadAtEntryCents:n(r.spread_at_entry_cents), pnlCents:n(r.pnl_cents), entryFeeCents:n(r.entry_fee_cents),
  profitHarvestPeakPnlCents:n(r.profit_harvest_peak_pnl_cents),
  apexProfitGuardState:r.apex_profit_guard_state && typeof r.apex_profit_guard_state==='object' ? r.apex_profit_guard_state : {},
  exitFeeCents:n(r.exit_fee_cents), exitFilledCount:n(r.exit_filled_count), exitNotionalCents:n(r.exit_notional_cents), exitAttemptBookMs:n(r.exit_attempt_book_ms), entryOrderId:r.entry_order_id,
  entryClientOrderId:r.entry_client_order_id, exitOrderId:r.exit_order_id, exitClientOrderId:r.exit_client_order_id,
  closeReason:r.close_reason, gameStartTimeMs:r.game_start_time_ms==null?null:n(r.game_start_time_ms), openedAtMs:n(r.opened_at_ms),
  updatedAtMs:n(r.updated_at_ms), closedAtMs:r.closed_at_ms==null?null:n(r.closed_at_ms), archived:Boolean(r.archived),
  lowestPriceAfterEntryCents:r.lowest_price_after_entry_cents==null?null:n(r.lowest_price_after_entry_cents),
  maeCents:n(r.mae_cents), maeAtMs:r.mae_at_ms==null?null:n(r.mae_at_ms),
  recoveryToEntryAtMs:r.recovery_to_entry_at_ms==null?null:n(r.recovery_to_entry_at_ms),
  recoveryToGreenAtMs:r.recovery_to_green_at_ms==null?null:n(r.recovery_to_green_at_ms),
  recoveryGreenPriceCents:r.recovery_green_price_cents==null?null:n(r.recovery_green_price_cents),
  researchTrackingComplete:Boolean(r.research_tracking_complete),
  entryConfig:r.entry_config && typeof r.entry_config==='object' ? r.entry_config : {},
  cloneNoSendCertified:r.clone_no_send_certified===true,
  lpNoSendCertified:r.lp_no_send_certified===true,
  feederState:r.feeder_state && typeof r.feeder_state==='object' ? r.feeder_state : {},
  stopGuardState:r.stop_guard_state && typeof r.stop_guard_state==='object' ? r.stop_guard_state : {},
  profitGuardState:r.profit_guard_state && typeof r.profit_guard_state==='object' ? r.profit_guard_state : {},
  postExitState:r.post_exit_state && typeof r.post_exit_state==='object' ? r.post_exit_state : {},
  exitExecutionState:r.exit_execution_state && typeof r.exit_execution_state==='object' ? r.exit_execution_state : {},
});

const AUTHORIZED_STARLIGHT_INSERTS = new WeakSet();
const AUTHORIZED_GOLDEN_SAINT_INSERTS = new WeakSet();
const AUTHORIZED_ATHENA_CAPITAL_INSERTS = new WeakSet();
// Independent Athena-loss capital requires a separate transaction-scoped capability.
const AUTHORIZED_INDEPENDENT_RECOVERY_INSERTS = new WeakSet();
const AUTHORIZED_GH_SIM_INSERTS = new WeakSet();
const AUTHORIZED_GH_LIVE_INSERTS = new WeakSet();
const AUTHORIZED_SA_SIM_INSERTS = new WeakSet();
const AUTHORIZED_SA_LIVE_INSERTS = new WeakSet();
const AUTHORIZED_SN_SIM_INSERTS = new WeakSet();
const AUTHORIZED_SN_LIVE_INSERTS = new WeakSet();
const AUTHORIZED_PR_SIM_INSERTS = new WeakSet();
const AUTHORIZED_PR_LIVE_INSERTS = new WeakSet();
const AUTHORIZED_CW_SIM_INSERTS = new WeakSet();
const AUTHORIZED_CW_LIVE_INSERTS = new WeakSet();


// R9: CLOSED capital recovery pages use the actual SQL closed_at_ms key.
// A malformed cursor or row must fail closed, never silently replay page one.
function closedCapitalReplayCursor(scope,beforeClosedMs,beforeId){
  if(!scope||!String(scope.systemName||'').trim()||!String(scope.ownerId||'').trim()
    ||!['SIMULATION','LIVE'].includes(String(scope.mode))
    ||!Number.isSafeInteger(Number(scope.resetTimestampMs))||Number(scope.resetTimestampMs)<0)
    throw new Error('closed_capital_replay_scope_invalid');
  const at=Number(beforeClosedMs);
  if(!Number.isSafeInteger(at)||at<=0||at>Number.MAX_SAFE_INTEGER
    ||typeof beforeId!=='string'||!beforeId)
    throw new Error('closed_capital_replay_cursor_invalid');
  return [at,beforeId];
}
function closedCapitalReplayRows(rows){
  if(!Array.isArray(rows))throw new Error('closed_capital_replay_rows_invalid');
  return rows.map(x=>{
    const closedAtMs=Number(x?.closed_at_ms),id=x?.id,ticker=x?.ticker;
    if(!Number.isSafeInteger(closedAtMs)||closedAtMs<=0
      ||typeof id!=='string'||!id||typeof ticker!=='string'||!ticker)
      throw new Error('closed_capital_replay_row_invalid');
    return {id,closedAtMs,ticker};
  });
}

export class Database {
  constructor(url) {
    if (!url) throw new Error('DATABASE_URL is required');
    this.shadowArchitectureRequired=true;
    const timeout=Math.max(1000,Math.min(120000,Number(process.env.SAGITTARIUS_DB_STATEMENT_TIMEOUT_MS)||30000));
    const base = { connectionString:url, ssl:url.includes('localhost') ? false : { rejectUnauthorized:false },
      // Server-side cancellation: do not abandon a client promise while the
      // database can still commit behind it. Existing intent replay handles
      // uncertain transport outcomes independently.
      statement_timeout:timeout,lock_timeout:5000,idle_in_transaction_session_timeout:15000 };
    // HF3: session advisory locks must never consume the same pool that serves
    // ordinary ledger/diagnostic/protection queries. Holding pg_advisory_lock
    // on the query pool can self-deadlock under concurrent entries: every
    // worker can hold one pool client and then wait forever for another client
    // to run its next policy/capital query. The lock pool is deliberately
    // small and bounded; contention becomes backpressure instead of query-pool
    // starvation, while all ordinary database work keeps its own capacity.
    // Keep the execution PostgreSQL connection footprint at the historical
    // node-postgres default of ten: eight clients are reserved for ordinary
    // ledger/protection/diagnostic work and two are isolated for short-lived
    // session advisory locks. This fixes lock/query self-starvation without
    // silently increasing Railway/PostgreSQL connection demand.
    this.pool = new Pool({ ...base, max:8, connectionTimeoutMillis:5000, idleTimeoutMillis:10000 });
    this.lockPool = new Pool({ ...base, max:2, connectionTimeoutMillis:2000, idleTimeoutMillis:10000 });
    // A12: one bounded observation-only connection. Do not borrow execution
    // or advisory-lock slots, and do not admit heavyweight financial reads
    // through this pool. Total configured footprint: 8 + 2 + 1 = 11.
    this.cosmoReportPool = new Pool({ ...base, max:1, connectionTimeoutMillis:1500,
      idleTimeoutMillis:30000, statement_timeout:1800, lock_timeout:250,
      idle_in_transaction_session_timeout:5000, application_name:'sagittarius_cosmo_report' });
    this.cosmoReportInFlight=false;this.cosmoReportLastError=null;
    this.cosmoReportLastSuccessMs=0;this.cosmoReportAttempts=0;this.cosmoReportFailures=0;
    this.dbInterrupted=false;this.dbInterruptionRevision=0;this.dbAvailabilityProbePromise=null;this.lastDbError=null;this.dbRecoveredAtMs=0;
    this.dbAvailabilityProbeAtMs=0;this.dbAvailabilityProbeFailures=0;
    const onPoolError=(poolName)=>(err)=>{
      this.dbInterrupted=true;this.dbInterruptionRevision+=1;
      this.lastDbError={pool:poolName,code:String(err?.code||'unknown'),severity:String(err?.severity||'error'),atMs:Date.now(),message:String(err?.message||'').slice(0,180)};
      console.error(JSON.stringify({event:'postgres_pool_error',pool:poolName,code:this.lastDbError.code,severity:this.lastDbError.severity,message:this.lastDbError.message}));
    };
    this.pool.on('error', onPoolError('main'));
    this.lockPool.on('error', onPoolError('lock'));
    // A reporting-only idle socket error must not disarm the execution pools.
    // Main/lock errors still own the existing interruption/recovery fence.
    this.cosmoReportPool.on('error', err=>this.recordCosmoReportError(err,'idle_connection'));
    this.markDbRecovered=()=>{if(this.dbInterrupted){this.dbInterrupted=false;this.dbRecoveredAtMs=Date.now();}};
    this.lowPriorityPersistenceGate = new BoundedDbWorkGate(LOW_PRIORITY_DB_PERSISTENCE.maximumConcurrency);
    // SE2-R5: watch truth has a dedicated two-wide lane; preserve six main
    // pool slots for ledger, protection and broker reconciliation.
    this.starlightPersistenceGate=new BoundedDbWorkGate(2,256);
  }
  // A11: both modes share one read-only probe; a newer interruption cannot
  // be cleared by a stale successful probe. Never overlap unsettled probes.
  verifyAvailability(){
    if(this.dbAvailabilityProbePromise)return this.dbAvailabilityProbePromise;
    this.dbAvailabilityProbeAtMs=Date.now();
    const revision=Number(this.dbInterruptionRevision||0);
    let task;
    task=Promise.resolve().then(async()=>{
      const results=await Promise.allSettled([this.pool,this.lockPool].map(pool=>Promise.resolve().then(()=>pool.query({text:'select 1 as ok',query_timeout:5000}))));
      const failure=results.find(x=>x.status==='rejected');
      if(failure)throw failure.reason;
      if(results.some(x=>Number(x.value?.rows?.[0]?.ok)!==1))throw new Error('database_probe_invalid_response');
      if(Number(this.dbInterruptionRevision||0)!==revision)throw new Error('database_probe_superseded');
      this.markDbRecovered();
      return true;
    }).catch(error=>{
      this.dbAvailabilityProbeFailures=Number(this.dbAvailabilityProbeFailures||0)+1;
      this.dbInterrupted=true;this.dbInterruptionRevision=Number(this.dbInterruptionRevision||0)+1;
      this.lastDbError={pool:'availability_probe',code:String(error?.code||'unknown'),atMs:Date.now(),message:String(error?.message||error).slice(0,180)};
      throw error;
    }).finally(()=>{if(this.dbAvailabilityProbePromise===task)this.dbAvailabilityProbePromise=null;});
    this.dbAvailabilityProbePromise=task;
    return task;
  }
  recordCosmoReportError(error,phase){
    this.cosmoReportFailures=Number(this.cosmoReportFailures||0)+1;
    const code=String(error?.code||'REPORT_READ_FAILED');
    this.cosmoReportLastError={code:/^[a-zA-Z0-9_-]{1,64}$/.test(code)?code:'REPORT_READ_FAILED',phase,atMs:Date.now()};
  }
  cosmoReportPoolStatus(){
    const pool=this.cosmoReportPool,main=this.pool;
    const counters=p=>({total:Number(p?.totalCount||0),idle:Number(p?.idleCount||0),waiting:Number(p?.waitingCount||0)});
    return {version:'A12-ISOLATED-COSMO-READ-V1',configured:!!pool,max:1,
      ...counters(pool),inFlight:this.cosmoReportInFlight===true,
      attempts:Number(this.cosmoReportAttempts||0),failures:Number(this.cosmoReportFailures||0),
      lastSuccessMs:Number(this.cosmoReportLastSuccessMs||0),lastError:this.cosmoReportLastError||null,
      mainPool:{max:Number(main?.options?.max||8),...counters(main)},
      mainFinancialHeadroom:this.financialSnapshotHeadroom(),databaseInterrupted:this.dbInterrupted===true};
  }
  resourceSnapshot(){
    const snap=(pool,max)=>({max,total:Number(pool?.totalCount||0),idle:Number(pool?.idleCount||0),waiting:Number(pool?.waitingCount||0)});
    return {bounded:true,dbInterrupted:this.dbInterrupted===true,dbRecoveredAtMs:this.dbRecoveredAtMs,
      dbAvailabilityProbeAtMs:this.dbAvailabilityProbeAtMs,dbAvailabilityProbeFailures:this.dbAvailabilityProbeFailures,
      memoryReads:{...(this.memoryReadStats||{})},mainPool:snap(this.pool,8),lockPool:snap(this.lockPool,2),cosmoReportPool:this.cosmoReportPoolStatus(),maximumConnections:11,lowPriorityPersistence:this.lowPriorityPersistenceGate?.snapshot?.()||null,starlightWatchPersistence:this.starlightPersistenceGate?.snapshot?.()||null};
  }
  runLowPriorityPersistence(task){
    if(!this.lowPriorityPersistenceGate)return Promise.resolve().then(task);
    return this.lowPriorityPersistenceGate.run(task);
  }
  liveFundingStore(ownerId){
    return createLiveFundingStore(this.pool,ownerId);
  }
  async acquireHunterTickerLock(systemName, ticker) {
    const client = await this.lockPool.connect();
    const key = `${systemName}|hunter-entry|${ticker}`;
    try {
      const r = await client.query('select pg_try_advisory_lock(hashtextextended($1,0)) as locked', [key]);
      if (!r.rows?.[0]?.locked) {
        client.release();
        return null;
      }
      let released = false;
      return async () => {
        if (released) return;
        released = true;
        try {
          await client.query('select pg_advisory_unlock(hashtextextended($1,0)) as unlocked', [key]);
          client.release();
        } catch (e) {
          client.release(e);
          throw e;
        }
      };
    } catch (e) {
      client.release(e);
      throw e;
    }
  }

  async acquireCosmoSignalLock(systemName, conceptName, ticker) {
    const client = await this.lockPool.connect();
    const key = `${systemName}|cosmo-signal|${conceptName}|${ticker}`;
    try {
      const r = await client.query('select pg_try_advisory_lock(hashtextextended($1,0)) as locked', [key]);
      if (!r.rows?.[0]?.locked) { client.release(); return null; }
      let released = false;
      return async () => {
        if (released) return;
        released = true;
        try {
          await client.query('select pg_advisory_unlock(hashtextextended($1,0)) as unlocked', [key]);
          client.release();
        } catch (e) { client.release(e); throw e; }
      };
    } catch (e) { client.release(e); throw e; }
  }

  async tableColumns(tableName) {
    const r = await this.pool.query(
      "select column_name from information_schema.columns where table_schema=current_schema() and table_name=$1",
      [tableName],
    );
    return new Set(r.rows.map((x) => x.column_name));
  }

  async migrateLearningData() {
    // R1 used sag_recovery_observations with trade_id/complete. R2/R3 use
    // id/tracking_complete. Keep legacy tables untouched and copy whatever is
    // compatible into the versioned v2 tables. The inserts are idempotent.
    const obs = await this.tableColumns('sag_recovery_observations');
    if (obs.has('trade_id') && obs.has('complete')) {
      await this.pool.query(`
        insert into sag_recovery_observations_v2(
          id,system_name,original_entry_id,ticker,concept_name,sport,entry_price_cents,exit_price_cents,drop_cents,
          game_minutes_at_entry,exit_at_ms,prices,trough_cents,rebound_cents,recovered,recovery_at_ms,time_to_recover_ms,
          tracking_complete,settled,final_result,updated_at_ms
        )
        select
          trade_id,system_name,trade_id,ticker,
          case when trade_id like 'MKT:%' then 'MarketObserver' else 'Legacy Hunter' end,
          sport,entry_price_cents,exit_price_cents,drop_cents,coalesce(game_minutes,0),
          coalesce(created_at_ms,updated_at_ms,0),'[]'::jsonb,trough_cents,
          case when recovered then greatest(0,entry_price_cents-trough_cents) else 0 end,
          recovered,null,0,complete,false,null,updated_at_ms
        from sag_recovery_observations
        on conflict(id) do nothing
      `);
    } else if (obs.has('id') && obs.has('tracking_complete')) {
      await this.pool.query(`
        insert into sag_recovery_observations_v2(
          id,system_name,original_entry_id,ticker,concept_name,sport,entry_price_cents,exit_price_cents,drop_cents,
          game_minutes_at_entry,exit_at_ms,prices,trough_cents,rebound_cents,recovered,recovery_at_ms,time_to_recover_ms,
          tracking_complete,settled,final_result,updated_at_ms
        )
        select id,system_name,original_entry_id,ticker,concept_name,sport,entry_price_cents,exit_price_cents,drop_cents,
          game_minutes_at_entry,exit_at_ms,prices,trough_cents,rebound_cents,recovered,recovery_at_ms,time_to_recover_ms,
          tracking_complete,settled,final_result,updated_at_ms
        from sag_recovery_observations
        on conflict(id) do nothing
      `);
    }

    const sports = await this.tableColumns('sag_sport_profiles');
    if (sports.has('prefix') && sports.has('sport')) {
      await this.pool.query(`
        insert into sag_sport_profiles_v2(
          ticker_prefix,detected_sport_name,typical_duration_ms,min_game_minutes_for_hunter,observation_count,
          confidence_level,source,observed_durations,updated_at_ms
        )
        select prefix,sport,median_duration_ms,
          greatest(10,round((median_duration_ms::numeric)/240000)::int),
          observations,case when observations>=15 then 'high' when observations>=5 then 'medium' else 'low' end,
          'legacy-learning',durations,updated_at_ms
        from sag_sport_profiles
        where observations>0 and median_duration_ms is not null and median_duration_ms>0
        on conflict(ticker_prefix) do nothing
      `);
    } else if (sports.has('ticker_prefix') && sports.has('detected_sport_name')) {
      await this.pool.query(`
        insert into sag_sport_profiles_v2(
          ticker_prefix,detected_sport_name,typical_duration_ms,min_game_minutes_for_hunter,observation_count,
          confidence_level,source,observed_durations,updated_at_ms
        )
        select ticker_prefix,detected_sport_name,typical_duration_ms,min_game_minutes_for_hunter,observation_count,
          confidence_level,source,observed_durations,updated_at_ms
        from sag_sport_profiles
        on conflict(ticker_prefix) do nothing
      `);
    }
  }

  async init() {
    this.startupStage='base_schema';
    try{
    await this.pool.query(`
      create table if not exists sag_settings(key text primary key,value jsonb not null,updated_at timestamptz not null default now());
      -- SE2-R5: immutable parent+epoch identity and durable, versioned recovery geometry.
      -- A terminal row is retained to prevent restart re-arming the same parent.
      create table if not exists sag_starlight_recovery_v1(
        system_name text not null,owner_id text not null,mode text not null,reset_epoch bigint not null,
        authorization_id text not null,parent_entry_id text not null,
        status text not null,revision bigint not null default 1,
        watch jsonb not null,updated_at_ms bigint not null,
        primary key(system_name,owner_id,mode,reset_epoch,authorization_id),
        unique(system_name,owner_id,mode,reset_epoch,parent_entry_id)
      );
      create index if not exists sag_starlight_recovery_active_v1
        on sag_starlight_recovery_v1(system_name,owner_id,mode,reset_epoch,status);

      create table if not exists sag_independent_recovery_v1(
        system_name text not null,owner_id text not null,mode text not null,reset_epoch bigint not null,
        authorization_id text not null,parent_entry_id text not null,concept text not null,
        status text not null,revision bigint not null default 1,
        watch jsonb not null,updated_at_ms bigint not null,
        primary key(system_name,owner_id,mode,reset_epoch,authorization_id),
        unique(system_name,owner_id,mode,reset_epoch,parent_entry_id,concept)
      );
      create index if not exists sag_independent_recovery_active_v1
        on sag_independent_recovery_v1(system_name,owner_id,mode,reset_epoch,status);

      create table if not exists sag_athena_exclamation_votes_v1(
        system_name text not null,ticker text not null,event_ticker text not null,concept_name text not null,
        first_qualified_at_ms bigint not null,last_qualified_at_ms bigint not null,refresh_count int not null default 0,
        price_cents int not null default 0,bid_cents int not null default 0,source_feeder text,source_trade_id text,
        game_minutes double precision,snapshot jsonb not null default '{}'::jsonb,
        primary key(system_name,ticker,concept_name)
      );
      create index if not exists sag_athena_exclamation_votes_v1_recent on sag_athena_exclamation_votes_v1(system_name,last_qualified_at_ms desc);
      create table if not exists sag_athena_exclamation_events_v1(
        id text primary key,system_name text not null,ticker text not null,event_ticker text not null,status text not null,
        created_at_ms bigint not null,first_vote_at_ms bigint not null,third_vote_at_ms bigint not null,expires_at_ms bigint not null,
        convergence_span_ms bigint not null,saint_count int not null,saints jsonb not null default '[]'::jsonb,
        combination jsonb not null default '[]'::jsonb,review jsonb,entry_id text,decided_at_ms bigint
      );
      create index if not exists sag_athena_exclamation_events_v1_recent on sag_athena_exclamation_events_v1(system_name,created_at_ms desc);
      create table if not exists sag_secrets(key text primary key,value text not null,updated_at timestamptz not null default now());
      create table if not exists sag_entries(
        id text primary key,system_name text not null,owner_id text not null,concept_name text not null,source_feeder text,source_trade_id text,
        ticker text not null,event_ticker text not null,market_title text not null,watchdog_model text not null default 'hold-to-settlement',
        mode text not null,status text not null,entry_price_cents double precision not null,exit_price_cents double precision,current_price_cents int not null,
        peak_price_cents int not null,stop_price_cents int not null default 0,stop_loss_cents int not null default 0,count double precision not null,
        remaining_count double precision not null default 0,volume_24h double precision not null default 0,spread_at_entry_cents int not null default 0,
        pnl_cents double precision not null default 0,entry_fee_cents double precision not null default 0,profit_harvest_peak_pnl_cents double precision not null default 0,exit_fee_cents double precision not null default 0,
        exit_filled_count double precision not null default 0,exit_notional_cents double precision not null default 0,exit_attempt_book_ms bigint not null default 0,
        entry_order_id text,entry_client_order_id text,exit_order_id text,exit_client_order_id text,close_reason text,game_start_time_ms bigint,
        opened_at_ms bigint not null,updated_at_ms bigint not null,closed_at_ms bigint,archived boolean not null default false,
        lowest_price_after_entry_cents int,mae_cents int not null default 0,mae_at_ms bigint,recovery_to_entry_at_ms bigint,
        recovery_to_green_at_ms bigint,recovery_green_price_cents int,research_tracking_complete boolean not null default false,
        entry_config jsonb not null default '{}'::jsonb,feeder_state jsonb not null default '{}'::jsonb,stop_guard_state jsonb not null default '{}'::jsonb,profit_guard_state jsonb not null default '{}'::jsonb,apex_profit_guard_state jsonb not null default '{}'::jsonb,post_exit_state jsonb not null default '{}'::jsonb,exit_execution_state jsonb not null default '{}'::jsonb
      );
      alter table sag_entries add column if not exists exit_price_cents double precision;
      -- Execution-price widening runs in initAPS2's locked transaction, after
      -- dependent trigger definitions have been preserved (see method below).
      alter table sag_entries add column if not exists entry_fee_cents double precision not null default 0;
      alter table sag_entries add column if not exists profit_harvest_peak_pnl_cents double precision not null default 0;
      alter table sag_entries add column if not exists exit_fee_cents double precision not null default 0;
      alter table sag_entries add column if not exists exit_filled_count double precision not null default 0;
      alter table sag_entries add column if not exists exit_notional_cents double precision not null default 0;
      alter table sag_entries add column if not exists exit_attempt_book_ms bigint not null default 0;
      alter table sag_entries add column if not exists lowest_price_after_entry_cents int;
      alter table sag_entries add column if not exists mae_cents int not null default 0;
      alter table sag_entries add column if not exists mae_at_ms bigint;
      alter table sag_entries add column if not exists recovery_to_entry_at_ms bigint;
      alter table sag_entries add column if not exists recovery_to_green_at_ms bigint;
      alter table sag_entries add column if not exists recovery_green_price_cents int;
      alter table sag_entries add column if not exists research_tracking_complete boolean not null default false;
      alter table sag_entries add column if not exists entry_config jsonb not null default '{}'::jsonb;
      alter table sag_entries add column if not exists feeder_state jsonb not null default '{}'::jsonb;
      alter table sag_entries add column if not exists stop_guard_state jsonb not null default '{}'::jsonb;
      alter table sag_entries add column if not exists profit_guard_state jsonb not null default '{}'::jsonb;
      alter table sag_entries add column if not exists apex_profit_guard_state jsonb not null default '{}'::jsonb;
      alter table sag_entries add column if not exists post_exit_state jsonb not null default '{}'::jsonb;
      alter table sag_entries add column if not exists exit_execution_state jsonb not null default '{}'::jsonb;
      create index if not exists sag_entries_owner_status on sag_entries(owner_id,status);
      create index if not exists sag_entries_system_concept on sag_entries(system_name,concept_name);
      create index if not exists sag_entries_system_concept_source on sag_entries(system_name,concept_name,source_trade_id);
      -- MW-R25 parent-scoped child idempotency at the FINAL database boundary.
      -- A retry, another callback or a second process cannot insert a second
      -- Starlight child for the same parent, even after a process crash.
      drop index if exists sag_entries_mw25_starlight_parent_unique;
      create index if not exists sag_entries_starlight_parent_lookup
        on sag_entries(system_name,owner_id,mode,source_trade_id)
        where concept_name='Crash Recovery Hunter' and source_trade_id is not null;
      -- R12 all-child proof queries intentionally inspect every scope,
      -- including wrong-clone evidence. The prior prefix-by-system index
      -- cannot serve a source_trade_id-only lookup in the hot entry path.
      create index if not exists sag_entries_starlight_parent_all_scopes
        on sag_entries(source_trade_id)
        where concept_name='Crash Recovery Hunter' and source_trade_id is not null;
      create index if not exists sag_entries_ticker on sag_entries(ticker);
      create index if not exists sag_entries_system_closed_at on sag_entries(system_name,status,closed_at_ms desc);
      create index if not exists sag_entries_system_sim_active on sag_entries(system_name,mode) where archived=false;
      -- MW-R25: event lifetime admission checks include CLOSED records, so the
      -- existing active-only index cannot support the new durable authority.
      -- Restrict this index to executable regular concepts, not high-volume
      -- Cosmos shadow records and not Starlight's parent-scoped children.
      create index if not exists sag_entries_mw25_regular_event
        on sag_entries(system_name,owner_id,mode,
          (coalesce(nullif(event_ticker,''),ticker)),concept_name,opened_at_ms)
        where concept_name in ('Athena Exclamation','Scarlet Needle','Sagittarius Justice Arrow',
          'Momentum Hunter','Recovery Hunter','Wave Surfer','Lightning Plasma',
          'Dragon Recovery Hunter','Golden Dragon Hunter') and status <> 'rejected';
      create table if not exists sag_trackers(
        system_name text not null,ticker text not null,market_title text not null,event_ticker text,series_ticker text,
        price_history jsonb not null default '[]'::jsonb,concepts_fired jsonb not null default '[]'::jsonb,first_seen_ms bigint not null,last_scan_ms bigint not null,
        scan_count int not null default 0,trade_count int not null default 0,yes_bid_cents numeric not null default 0,yes_ask_cents numeric not null default 0,
        volume_24h double precision not null default 0,game_start_time_ms bigint,game_clock_state jsonb not null default '{}'::jsonb,
        close_time_ms bigint,live_status text,phase text not null default 'tracking',primary key(system_name,ticker)
      );
      alter table sag_trackers add column if not exists phase text not null default 'tracking';
      alter table sag_trackers add column if not exists game_clock_state jsonb not null default '{}'::jsonb;
      create table if not exists sag_game_clock_authority(
        system_name text not null,event_ticker text not null,state jsonb not null default '{}'::jsonb,last_updated_ms bigint not null,
        primary key(system_name,event_ticker)
      );
      create index if not exists sag_game_clock_authority_updated on sag_game_clock_authority(system_name,last_updated_ms desc);
      create table if not exists sag_recovery_observations_v2(
        id text primary key,system_name text not null,original_entry_id text not null,ticker text not null,concept_name text not null,sport text not null,
        entry_price_cents int not null,exit_price_cents int not null,drop_cents int not null,game_minutes_at_entry int not null default 0,exit_at_ms bigint not null,
        prices jsonb not null default '[]'::jsonb,trough_cents int not null,rebound_cents int not null default 0,recovered boolean not null default false,
        recovery_at_ms bigint,time_to_recover_ms bigint not null default 0,tracking_complete boolean not null default false,settled boolean not null default false,
        final_result text,updated_at_ms bigint not null
      );
      create index if not exists sag_recovery_obs_v2_system on sag_recovery_observations_v2(system_name,tracking_complete);
      create index if not exists sag_recovery_obs_v2_original on sag_recovery_observations_v2(system_name,original_entry_id);
      create table if not exists sag_crash_market_state_v1(
        system_name text not null,ticker text not null,event_ticker text,market_title text,sport text not null default 'Unknown',
        episode_count int not null default 0,state jsonb not null default '{}'::jsonb,updated_at_ms bigint not null,
        primary key(system_name,ticker)
      );
      create index if not exists sag_crash_market_state_v1_updated on sag_crash_market_state_v1(system_name,updated_at_ms desc);
      create table if not exists sag_crash_episodes_v1(
        id text primary key,system_name text not null,ticker text not null,event_ticker text,episode_index int not null,sport text not null default 'Unknown',
        market_title text not null default '',state text not null,pre_crash_peak_cents numeric not null,trough_cents numeric not null,crash_depth_cents numeric not null,
        crash_started_at_ms bigint not null,trough_at_ms bigint not null,rebound_confirmed_at_ms bigint,reset_at_ms bigint,stable_observations int not null default 0,
        upward_ticks int not null default 0,rebound_cents numeric not null default 0,reclaim_rate double precision not null default 0,final_result text,
        dragon_signal jsonb not null default '{}'::jsonb,updated_at_ms bigint not null
      );
      alter table sag_crash_episodes_v1 add column if not exists dragon_signal jsonb not null default '{}'::jsonb;
      create index if not exists sag_crash_episodes_v1_system_ticker on sag_crash_episodes_v1(system_name,ticker,episode_index desc);
      create index if not exists sag_crash_episodes_v1_updated on sag_crash_episodes_v1(system_name,updated_at_ms desc);
      create table if not exists sag_recovery_patterns(
        system_name text not null,pattern_key text not null,sport text not null,entry_price_band text not null,drop_bucket text not null,
        game_minutes_bucket text not null,trough_bucket text not null,total_observations int not null,recovered_count int not null,recovery_rate double precision not null,
        avg_trough_cents int not null,avg_rebound_cents int not null,avg_time_to_recover_ms bigint not null,confidence_level text not null,
        enabled boolean not null default true,updated_at_ms bigint not null,primary key(system_name,pattern_key)
      );
      create table if not exists sag_stop_guard_recovery_v1(
        id text primary key,system_name text not null,original_entry_id text not null,trigger_stage text not null,ticker text not null,mode text not null,
        concept_name text not null,source_feeder text,sport text not null,entry_price_cents int not null,trigger_price_cents int not null,
        trigger_drop_cents int not null,trigger_loss_cents double precision not null default 0,danger_line_cents int not null default 0,
        game_minutes_at_entry int not null default 0,crash_bucket text not null default 'UNKNOWN',original_count double precision not null,tracked_count double precision not null,
        entry_fee_cents double precision not null default 0,base_realized_pnl_cents double precision not null default 0,trigger_at_ms bigint not null,tracking_complete boolean not null default false,
        recovered boolean not null default false,recovery_at_ms bigint,coverage_kind text not null default 'causal_from_trigger',state jsonb not null default '{}'::jsonb,updated_at_ms bigint not null,
        unique(system_name,original_entry_id,trigger_stage)
      );
      alter table sag_stop_guard_recovery_v1 add column if not exists tracked_count double precision not null default 0;
      alter table sag_stop_guard_recovery_v1 add column if not exists base_realized_pnl_cents double precision not null default 0;
      alter table sag_stop_guard_recovery_v1 add column if not exists coverage_kind text not null default 'causal_from_trigger';
      create index if not exists sag_stop_guard_recovery_v1_tracking on sag_stop_guard_recovery_v1(system_name,tracking_complete,updated_at_ms desc);
      create index if not exists sag_stop_guard_recovery_v1_ticker_tracking on sag_stop_guard_recovery_v1(system_name,ticker,tracking_complete,updated_at_ms desc);
      create index if not exists sag_stop_guard_recovery_v1_cohort on sag_stop_guard_recovery_v1(system_name,trigger_stage,mode,concept_name,source_feeder,sport,entry_price_cents,trigger_drop_cents,game_minutes_at_entry,crash_bucket);
      create table if not exists sag_stop_guard_profiles_v1(
        system_name text not null,trigger_stage text not null,mode text not null,profile_key text not null,specificity text not null,
        concept_name text,source_feeder text,sport text,entry_band text,drop_bucket text,game_bucket text,crash_bucket text,
        total_observations int not null,recovered_count int not null,avg_time_to_recover_ms bigint not null default 0,
        confidence_level text not null,updated_at_ms bigint not null,primary key(system_name,trigger_stage,mode,profile_key)
      );
      create index if not exists sag_stop_guard_profiles_v1_system on sag_stop_guard_profiles_v1(system_name,trigger_stage,mode,total_observations desc,updated_at_ms desc);
      create table if not exists sag_profit_episodes_v1(
        id text primary key,system_name text not null,ticker text not null,event_ticker text,concept_name text not null,source_feeder text,
        sport text not null default 'Unknown',entry_price_cents int not null,original_count double precision not null,opened_at_ms bigint not null,
        closed_at_ms bigint,tracking_complete boolean not null default false,state jsonb not null default '{}'::jsonb,updated_at_ms bigint not null
      );
      create index if not exists sag_profit_episodes_v1_system_tracking on sag_profit_episodes_v1(system_name,tracking_complete,updated_at_ms desc);
      create index if not exists sag_profit_episodes_v1_cohort on sag_profit_episodes_v1(system_name,concept_name,source_feeder,sport,entry_price_cents);
      create table if not exists sag_profit_profiles_v1(
        system_name text not null,profile_key text not null,specificity text not null,concept_name text,source_feeder text,sport text,entry_band text,
        total_observations int not null,one_tick_pullbacks int not null,one_tick_recoveries int not null,collapse_count int not null,
        avg_peak_capture_rate double precision not null,avg_post_exit_regret_rate double precision not null,recommended_retention_ratio double precision not null,
        confidence_level text not null,state jsonb not null default '{}'::jsonb,updated_at_ms bigint not null,primary key(system_name,profile_key)
      );
      create index if not exists sag_profit_profiles_v1_system on sag_profit_profiles_v1(system_name,total_observations desc,updated_at_ms desc);
      create table if not exists sag_athena_brains_v1(
        system_name text not null,brain_version text not null,brain_hash text not null,source_release text not null,training_cutoff_ms bigint not null default 0,
        brain jsonb not null,stats jsonb not null default '{}'::jsonb,active boolean not null default true,created_at_ms bigint not null,updated_at_ms bigint not null,
        primary key(system_name,brain_version)
      );
      create index if not exists sag_athena_brains_v1_active on sag_athena_brains_v1(system_name,active,updated_at_ms desc);
      create table if not exists sag_sport_profiles_v2(
        ticker_prefix text primary key,detected_sport_name text not null,typical_duration_ms bigint not null,min_game_minutes_for_hunter int not null,
        observation_count int not null default 0,confidence_level text not null,source text not null,observed_durations jsonb not null default '[]'::jsonb,updated_at_ms bigint not null
      );
      create table if not exists sag_sport_duration_events_v1(
        system_name text not null,ticker text not null,ticker_prefix text not null,duration_ms bigint not null,recorded_at_ms bigint not null,
        primary key(system_name,ticker)
      );
      create index if not exists sag_sport_duration_events_v1_time on sag_sport_duration_events_v1(system_name,recorded_at_ms desc);
      create table if not exists sag_snapshots(
        id bigserial primary key,system_name text not null,created_at_ms bigint not null,portfolio_value_cents double precision not null,
        realized_pnl_cents double precision not null,unrealized_pnl_cents double precision not null,hunter_realized_pnl_cents double precision not null,
        hunter_unrealized_pnl_cents double precision not null,feeder_realized_pnl_cents double precision not null,feeder_unrealized_pnl_cents double precision not null,
        win_rate double precision not null,open_count int not null,closed_count int not null
      );
      create index if not exists sag_snapshots_system_time on sag_snapshots(system_name,created_at_ms desc);
      create table if not exists sag_golden_eye_state_v1(
        system_name text primary key,state jsonb not null default '{}'::jsonb,updated_at_ms bigint not null
      );
      create table if not exists sag_feeder_signal_intel_v1(
        feeder_id text primary key,system_name text not null,concept_name text not null,ticker text not null,event_ticker text,source_episode_id text,
        signal_at_ms bigint not null,coverage_started_at_ms bigint not null,state jsonb not null default '{}'::jsonb,updated_at_ms bigint not null
      );
      create index if not exists sag_feeder_signal_intel_v1_system_time on sag_feeder_signal_intel_v1(system_name,signal_at_ms desc);
      create index if not exists sag_feeder_signal_intel_v1_ticker on sag_feeder_signal_intel_v1(system_name,ticker,signal_at_ms desc);
      create table if not exists sag_audit(id bigserial primary key,ts timestamptz not null default now(),level text not null,event text not null,data jsonb not null default '{}'::jsonb);
      create table if not exists sag_atomic_thunder_events_v1(
        id bigserial primary key,event_key text not null unique,system_name text not null,hunter_id text not null,ticker text not null,
        event_type text not null,at_ms bigint not null,data jsonb not null default '{}'::jsonb
      );
      create index if not exists sag_atomic_thunder_system_event on sag_atomic_thunder_events_v1(system_name,event_type,at_ms desc);
      create table if not exists sag_opportunity_episodes_v1(
        id text primary key,system_name text not null,source_release text not null,cohort_id text not null default '',
        ticker text not null,event_ticker text,side text not null default 'YES',sport text not null default 'Unknown',
        bolt_at_ms bigint not null,bolt_snapshot jsonb not null default '{}'::jsonb,
        athena_decision jsonb not null default '{}'::jsonb,fire_command jsonb not null default '{}'::jsonb,
        attack_selected text,entry_id text,entry_at_ms bigint,outcome jsonb not null default '{}'::jsonb,
        outcome_label text,tracking_complete boolean not null default false,updated_at_ms bigint not null
      );
      create index if not exists sag_opportunity_episodes_v1_system_time on sag_opportunity_episodes_v1(system_name,bolt_at_ms desc);
      create index if not exists sag_opportunity_episodes_v1_training on sag_opportunity_episodes_v1(system_name,tracking_complete,outcome_label,updated_at_ms desc);
      create index if not exists sag_opportunity_episodes_v1_entry on sag_opportunity_episodes_v1(system_name,entry_id);
      create table if not exists sag_lightning_plasma_reservations_v1(
        system_name text not null,field_id text not null,event_ticker text not null,bolt_id text not null,stake_cents double precision not null,
        reserved_at_ms bigint not null,expires_at_ms bigint not null,entry_id text,
        primary key(system_name,field_id,bolt_id),unique(system_name,field_id,event_ticker)
      );
      create index if not exists sag_lightning_plasma_reservations_v1_expiry on sag_lightning_plasma_reservations_v1(system_name,expires_at_ms);
    `);
    await this.initResearchInputGenerations();
    // R6: preserve fractional-cent tracker telemetry without altering any
    // LIVE execution, price-qualification or financial-valuation column.
    await this.migrateTrackerQuotePrecision();
    await this.migrateCrashEpisodePrecision();
    this.startupStage='clone_identity';
    this.cloneIdentity=await loadOrCreateCloneIdentity(this.pool);
    this.startupStage='live_funding_schema';
    await this.pool.query(LIVE_FUNDING_JOURNAL_SQL);
    this.startupStage='legacy_learning';
    await this.migrateLearningData();
    await this.initAPS2();
    this.shadowSchemaReady=true;
    this.startupStage='ready';
    }catch(error){this.shadowSchemaReady=false;error.startupStage=error.startupStage||this.startupStage;throw error;}
  }

  async initResearchInputGenerations(){
    this.startupStage='research_input_generations_r40';
    const client=await this.pool.connect();
    try{
      await client.query('BEGIN');
      await client.query("select pg_advisory_xact_lock(hashtextextended(current_schema()||':SAG-RESEARCH-INPUT-GENERATIONS-R40',0))");
      await client.query(RESEARCH_GENERATION_SCHEMA_SQL);
      await client.query('COMMIT');
    }catch(error){await client.query('ROLLBACK').catch(()=>{});throw error;}
    finally{client.release();}
  }

  async researchInputGeneration(systemName,family,queryClient=this.pool){
    if(!RESEARCH_INPUT_FAMILIES.includes(family))throw new TypeError('research_input_family_invalid');
    const r=await queryClient.query(`select e.policy_version,e.generation::text as epoch,
      coalesce(g.generation,0)::text as generation
      from sag_research_input_epochs_v1 e left join sag_research_input_generations_v1 g
        on g.family=e.family and g.system_name=$1 where e.family=$2`,[String(systemName),family]);
    const row=r.rows[0];
    if(!row)throw new Error('research_input_generation_unavailable');
    // Keep bigint counters as strings. Number conversion eventually aliases
    // different generations and would incorrectly suppress a required rebuild.
    return `${row.policy_version}:${row.epoch}:${row.generation}`;
  }

  async migrateTrackerQuotePrecision(){
    // R6 scanner-availability repair. `sag_trackers` is an observational
    // dashboard/game-clock cache, NOT the capital-order or broker ledger.
    // Legacy int quotes reject valid fractional-cent market prices (22P02),
    // stopping the SIM scanner. Widen only the two tracker quote columns to
    // unconstrained NUMERIC: no truncation, rounding, or change to the price
    // used by signals, fills, guards, or financial accounting.
    this.startupStage='tracker_quote_precision';
    const client=await this.pool.connect();
    let begun=false;
    try{
      await client.query('BEGIN');begun=true;
      await client.query("set local lock_timeout='5000ms'");
      await client.query("set local statement_timeout='15000ms'");
      await client.query("select pg_advisory_xact_lock(hashtextextended(current_schema()||':SAG-TRACKER-QUOTE-PRECISION-R6',0))");
      const names=['yes_bid_cents','yes_ask_cents'];
      const inspect=()=>client.query(`select column_name,data_type
        from information_schema.columns
        where table_schema=current_schema() and table_name='sag_trackers'
          and column_name=any($1::text[])`,[names]);
      const before=(await inspect()).rows;
      if(before.length!==2||!names.every(n=>before.some(r=>r.column_name===n)))
        throw new Error('tracker_quote_precision_columns_missing');
      if(before.some(r=>!['integer','numeric'].includes(r.data_type)))
        throw new Error('tracker_quote_precision_unexpected_column_type');
      const changed=before.filter(r=>r.data_type==='integer').map(r=>r.column_name);
      if(changed.length){
        // An ALTER failure aborts the transaction, retaining every previous
        // tracker row and preventing an unsafe partial schema rollout.
        await client.query(`alter table sag_trackers `+changed.map(n=>
          `alter column ${n} type numeric using ${n}::numeric`).join(', '));
      }
      const after=(await inspect()).rows;
      if(after.length!==2||!names.every(n=>after.some(r=>r.column_name===n&&r.data_type==='numeric')))
        throw new Error('tracker_quote_precision_readback_failed');
      await client.query('COMMIT');begun=false;
      return {changed:changed.length>0,columns:changed};
    }catch(error){
      if(begun){try{await client.query('ROLLBACK');}catch(rollbackError){error.rollbackError=String(rollbackError?.code||rollbackError);}}
      throw error;
    }finally{client.release();}
  }

  async migrateCrashEpisodePrecision(){
    // This table holds research observations, not cash, orders or positions.
    // Widen all four related price fields together, preserving every stored
    // integer and permitting fractional cents without a scale/rounding rule.
    this.startupStage='crash_episode_precision';
    const client=await this.pool.connect();
    let begun=false;
    try{
      await client.query('BEGIN');begun=true;
      await client.query("set local lock_timeout='5000ms'");
      await client.query("set local statement_timeout='15000ms'");
      await client.query("select pg_advisory_xact_lock(hashtextextended(current_schema()||':SAG-CRASH-EPISODE-PRECISION-R28',0))");
      const names=['pre_crash_peak_cents','trough_cents','crash_depth_cents','rebound_cents'];
      const inspect=()=>client.query(`select column_name,data_type,numeric_precision,numeric_scale
        from information_schema.columns
        where table_schema=current_schema() and table_name='sag_crash_episodes_v1'
          and column_name=any($1::text[])`,[names]);
      const before=(await inspect()).rows;
      if(before.length!==names.length||!names.every(name=>before.some(row=>row.column_name===name)))
        throw new Error('crash_episode_precision_columns_missing');
      if(before.some(row=>!['integer','numeric'].includes(row.data_type)))
        throw new Error('crash_episode_precision_unexpected_column_type');
      const changed=before.filter(row=>row.data_type!=='numeric'||row.numeric_precision!=null||row.numeric_scale!=null).map(row=>row.column_name);
      if(changed.length){
        // Static column allowlist above; PostgreSQL rolls the complete change
        // back on lock/statement timeout or a dependent-schema failure.
        await client.query(`alter table sag_crash_episodes_v1 `+changed.map(name=>
          `alter column ${name} type numeric using ${name}::numeric`).join(', '));
      }
      const after=(await inspect()).rows;
      if(after.length!==names.length||!names.every(name=>after.some(row=>row.column_name===name
        &&row.data_type==='numeric'&&row.numeric_precision==null&&row.numeric_scale==null)))
        throw new Error('crash_episode_precision_readback_failed');
      await client.query('COMMIT');begun=false;
      return {changed:changed.length>0,columns:changed};
    }catch(error){
      if(begun){try{await client.query('ROLLBACK');}catch(rollbackError){error.rollbackError=String(rollbackError?.code||rollbackError);}}
      throw error;
    }finally{client.release();}
  }

  async migrateExecutionPricePrecision(client){
    // Caller owns the APS2 transaction and migration locks. Do not move this
    // into the uncoordinated base-schema batch: UPDATE OF / WHEN dependencies
    // can reject ALTER TYPE with SQLSTATE 0A000 on an upgraded database.
    const inspect=()=>client.query(`select c.oid::text as table_oid,n.nspname as schema_name,
      c.relname as table_name,a.attname,a.attnum,a.atttypid::regtype::text as type_name,
      (a.atttypid='float8'::regtype) as already_precise
      from pg_class c join pg_namespace n on n.oid=c.relnamespace
      join pg_attribute a on a.attrelid=c.oid
      where c.oid='sag_entries'::regclass and not a.attisdropped
        and a.attname in ('entry_price_cents','exit_price_cents') order by a.attname`);
    let columns=(await inspect()).rows;
    const names=['entry_price_cents','exit_price_cents'];
    const validate=()=>{
      if(columns.length!==2||!names.every(name=>columns.some(c=>c.attname===name)))
        throw new Error('execution_price_migration_columns_missing');
      if(columns.some(c=>!['smallint','integer','bigint','real','double precision','numeric'].includes(c.type_name)))
        throw new Error('execution_price_migration_unexpected_column_type');
    };
    validate();
    if(columns.every(c=>c.already_precise===true))return {changed:false,triggersRestored:0};
    // Block all access while dependent triggers are absent. PostgreSQL DDL is
    // transactional: neither other workers nor a failed startup can observe a
    // committed interval without the original protection triggers.
    await client.query('lock table sag_entries in access exclusive mode');
    columns=(await inspect()).rows;validate();
    const changed=columns.filter(c=>c.already_precise!==true);
    if(!changed.length)return {changed:false,triggersRestored:0};
    const ident=value=>'"'+String(value).replaceAll('"','""')+'"';
    const table=ident(columns[0].schema_name)+'.'+ident(columns[0].table_name);
    const dependent=await client.query(`select t.oid::text as trigger_oid,t.tgname,
      t.tgenabled,t.tgisinternal,t.tgconstraint::text as constraint_oid,
      pg_get_triggerdef(t.oid,false) as definition,
      case when obj_description(t.oid,'pg_trigger') is not null then
        format('comment on trigger %I on %I.%I is %L',t.tgname,n.nspname,c.relname,
          obj_description(t.oid,'pg_trigger')) else null end as comment_statement
      from pg_trigger t join pg_class c on c.oid=t.tgrelid
      join pg_namespace n on n.oid=c.relnamespace
      where t.tgrelid=$1::oid and (
        t.tgattr::smallint[] && $2::smallint[] or exists(
          select 1 from pg_depend d where d.classid='pg_trigger'::regclass
            and d.objid=t.oid and d.refclassid='pg_class'::regclass
            and d.refobjid=t.tgrelid and d.refobjsubid=any($2::smallint[])))
      order by t.tgname`,[columns[0].table_oid,changed.map(c=>Number(c.attnum))]);
    const triggers=dependent.rows;
    // Never CASCADE, silently discard a constraint, or reconstruct a definition
    // from assumptions. Unknown dependencies make the whole transaction fail.
    for(const t of triggers){
      if(t.tgisinternal||String(t.constraint_oid)!=='0'||!['O','D','R','A'].includes(t.tgenabled)
        ||!/^CREATE (?:CONSTRAINT )?TRIGGER /i.test(String(t.definition||'')))
        throw new Error('execution_price_migration_unsupported_trigger_dependency');
    }
    for(const t of triggers)await client.query(`drop trigger ${ident(t.tgname)} on ${table}`);
    await client.query(`alter table ${table} `+changed.map(c=>
      `alter column ${ident(c.attname)} type double precision using ${ident(c.attname)}::double precision`).join(', '));
    for(const t of triggers){
      await client.query(t.definition);
      const action={O:'enable',D:'disable',R:'enable replica',A:'enable always'}[t.tgenabled];
      await client.query(`alter table ${table} ${action} trigger ${ident(t.tgname)}`);
      if(t.comment_statement)await client.query(t.comment_statement);
    }
    const restored=await client.query(`select tgname,tgenabled from pg_trigger
      where tgrelid=$1::oid and tgname=any($2::text[])`,[columns[0].table_oid,triggers.map(t=>t.tgname)]);
    if(restored.rows.length!==triggers.length||triggers.some(t=>
      !restored.rows.some(r=>r.tgname===t.tgname&&r.tgenabled===t.tgenabled)))
      throw new Error('execution_price_migration_trigger_restore_unverified');
    columns=(await inspect()).rows;validate();
    if(!columns.every(c=>c.already_precise===true))throw new Error('execution_price_migration_readback_failed');
    return {changed:true,triggersRestored:triggers.length};
  }

  async initAPS2(){
    // All authority upgrades commit together. Startup is fail-closed until this
    // transaction succeeds. V3 is historical infrastructure, not a buy route.
    this.startupStage='authority_transaction';
    const client=await this.pool.connect();
    try{
      await client.query('BEGIN');
      await client.query("set local lock_timeout='5000ms'");
      await client.query("set local statement_timeout='60000ms'");
      await client.query('select pg_advisory_xact_lock(hashtextextended($1,0))',[SHADOW_RUNTIME_LOCK]);
      await client.query("select pg_advisory_xact_lock(hashtextextended(current_schema()||':SAG-APS2-MIGRATION',0))");
      const runtimeRow=await client.query("select value from sag_settings where key='runtime' for update");
      const activationTable=await client.query("select to_regclass('sag_aps2_activation') as relation");
      const activation=activationTable.rows[0]?.relation
        ?await client.query('select version from sag_aps2_activation where singleton=true'):null;
      const alreadyActive=activation?.rows?.[0]?.version===APS2_VERSION;
      const runtime=runtimeRow.rows[0]?.value||{};
      // A database migration cannot cancel an HTTP BUY already authorized by
      // an older process. First LIVE cutover therefore requires a quiesced,
      // disarmed deployment; never pretend SQL alone makes rolling BUY safe.
      if(!alreadyActive && runtime.mode==='LIVE' && (runtime.engineActive===true||runtime.liveArmed===true))
        throw new Error('aps2_first_live_cutover_requires_stopped_disarmed_workers');
      if(activation?.rows?.[0]?.version && !alreadyActive)
        throw new Error('aps2_activation_version_mismatch');
      await client.query('lock table sag_entries in share row exclusive mode');
      this.startupStage='execution_price_precision';
      await this.migrateExecutionPricePrecision(client);
      this.startupStage='shadow_schema';
      await client.query(SHADOW_SCHEMA_SQL);
      const legacy=await client.query("select to_regclass('sag_lp_continuation_v3') as relation");
      if(!legacy.rows[0]?.relation){this.startupStage='legacy_lightning_schema';await client.query(LP_CONTINUATION_MIGRATION_SQL);}
      // Do NOT re-run V3's pending-order migration over V4 orders on restart.
      this.startupStage='starlight_schema';
      await client.query(STARLIGHT_SHADOW_SQL);
      this.startupStage='great_horn_schema';
      await client.query(GREAT_HORN_SQL);
      this.startupStage='crystal_wall_recovery_schema';
      await client.query(CRYSTAL_WALL_RECOVERY_SQL);
      this.startupStage='sa1_recovery_schema';
      await client.query(SAGITTARIUS_ARROW_SQL);
      await client.query(`insert into sag_settings(key,value) values('sa1_fence',$1)
        on conflict(key) do update set value=excluded.value`,
        [JSON.stringify({version:'SA1-OPEN-PARENT-V2',appliedAtMs:Date.now(),quoteWindowMs:30000})]);
      this.startupStage='sn2_recovery_schema';
      await client.query(SCARLET_NEEDLE_RECOVERY_SQL);
      this.startupStage='pr3_recovery_schema';
      await client.query(PEGASUS_RYU_SEI_KEN_RECOVERY_SQL);
      this.startupStage='lightning_schema';
      await client.query(LP_SHADOW_CONTINUATION_SQL);
      this.startupStage='athena_starlight_schema';
      await client.query(ATHENA_STARLIGHT_TRIGGER_SQL);
      this.startupStage='starlight_capital_schema';
      await client.query(SC1_NO_SEND_HISTORY_SQL);
      await client.query(STARLIGHT_CAPITAL_SQL);
      this.startupStage='r17_golden_saint_schema';
      await client.query(GOLDEN_SAINT_SCHEMA_SQL);
      this.startupStage='lightning_capital_v5_schema';
      await client.query(LP_NO_SEND_SQL);
      await client.query(LP_V5_SQL);
      this.startupStage='starlight_model_clone_schema';
      await client.query(MODEL_CLONE_CAPITAL_SQL);
      this.startupStage='independent_recovery_lifecycle';
      await client.query(INDEPENDENT_LIFECYCLE_SQL);
      this.startupStage='execution_reporting_schema';
      await client.query(EXECUTION_REPORT_MIGRATION_SQL);
      this.startupStage='authority_commit';
      await client.query('COMMIT');
      this.aps2SchemaVersion=APS2_VERSION;
    }catch(error){try{await client.query('ROLLBACK');}catch{}this.shadowSchemaReady=false;error.startupStage=error.startupStage||this.startupStage;throw error;}
    finally{client.release();}
  }

  async armGreatHornWatchFromClosedLightning(parentId){
    // A verified loss creates observation only. Seat/BUY authority is separate.
    // Re-read the database under a row lock: callback objects are never authoritative.
    const client=await this.pool.connect();
    try{
      await client.query('BEGIN');
      const runtime=await client.query("select value from sag_settings where key='runtime' for share");
      const settings=sanitizeRuntimeSettings(runtime.rows[0]?.value||{});
      if(settings.greatHornEnabled!==true||settings.engineActive!==true){await client.query('ROLLBACK');return {ok:false,reason:'gh1_disabled'};}
      const rows=await client.query('select * from sag_entries where id=$1 for share',[String(parentId||'')]);
      const parent=rows.rows[0]?rowEntry(rows.rows[0]):null;
      const loss=verifiedLightningLoss(parent,settings);
      if(!loss.ok){await client.query('ROLLBACK');return loss;}
      const built=greatHornWatchFromLoss(loss,settings);
      if(!built.ok){await client.query('ROLLBACK');return built;}
      const w=built.watch;
      const result=await client.query(`insert into sag_great_horn_watches_v1
         (id,version,system_name,owner_id,mode,reset_epoch,parent_entry_id,ticker,event_ticker,status,revision,watch,updated_at_ms)
         values($1,$2,$3,$4,$5,$6,$7,$8,$9,'WATCHING',1,$10,$11)
         on conflict(system_name,owner_id,mode,reset_epoch,parent_entry_id) do nothing returning id`,
        [w.id,w.version,w.systemName,w.ownerId,w.mode,w.resetEpoch,w.parentEntryId,w.ticker,w.eventTicker,w,Date.now()]);
      await client.query('COMMIT');
      return {ok:true,status:result.rowCount?'WATCHING_CREATED':'WATCH_ALREADY_PRESENT',watchId:w.id};
    }catch(error){try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }
  /** Replay missed close-notification callbacks after restart, by keyset.
   * A page only identifies possible parents. armGreatHornWatchFromClosedLightning
   * rechecks all evidence and scope under locks; its unique parent key ensures
   * callback+replay and concurrent workers cannot create duplicate watches.
   */
  async greatHornMissingParentPage(scope,{limit=8,beforeClosedMs=Number.MAX_SAFE_INTEGER,beforeId='\uffff'}={}){
    const lim=Math.max(1,Math.min(32,Math.floor(Number(limit)||8)));
    const [cursorClosedMs,cursorId]=closedCapitalReplayCursor(scope,beforeClosedMs,beforeId);
      const r=await this.pool.query(`select e.id,e.closed_at_ms,e.ticker from sag_entries e
      where e.system_name=$1 and e.owner_id=$2 and e.mode=$3
        and e.opened_at_ms >= $4 and e.archived=false
        and e.execution_class='CAPITAL' and e.concept_name='Lightning Plasma'
        and e.status='closed' and e.pnl_cents<0 and e.remaining_count=0
        and e.closed_at_ms is not null and e.closed_at_ms <= $5
        and (e.closed_at_ms < $6 or (e.closed_at_ms=$6 and e.id < $7))
        and not exists(select 1 from sag_great_horn_watches_v1 w
          where w.system_name=$1 and w.owner_id=$2 and w.mode=$3 and w.reset_epoch=$4
            and w.parent_entry_id=e.id)
      order by e.closed_at_ms desc,e.id desc limit $8`,
      [scope.systemName,scope.ownerId,scope.mode,Number(scope.resetTimestampMs||0),Date.now(),
       cursorClosedMs,cursorId,lim]);
    return closedCapitalReplayRows(r.rows);
  }
  /** Claim a bounded and fair observation page, not an execution authority.
   * FOR UPDATE SKIP LOCKED plus scan cursor prevents stalled parents monopolizing
   * the queue while protecting against concurrent scheduler processes.
   */
  /** Durable subscriptions for unresolved recovery watches, including after a
   * process restart or after the final Lightning position was removed. Scope
   * and bounded limit prevent leaking other operator/reset watch identities. */
  async greatHornActiveTickers(scope,{limit=256}={}){
    const lim=Math.max(1,Math.min(256,Math.floor(Number(limit)||256)));
    const r=await this.pool.query(`select ticker from sag_great_horn_watches_v1
      where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
        and status='WATCHING' order by last_scan_ms desc,updated_at_ms desc,id desc
      limit $5`,[scope.systemName,scope.ownerId,scope.mode,Number(scope.resetTimestampMs||0),lim]);
    return [...new Set(r.rows.map(row=>String(row.ticker||'')).filter(Boolean))];
  }
  async greatHornObservationPage(scope,{limit=24,priorityWatchIds=[],priorityTickers=[]}={}){
    const lim=Math.max(1,Math.min(64,Math.floor(Number(limit)||24)));
    const ids=[...new Set((Array.isArray(priorityWatchIds)?priorityWatchIds:[]).map(String).filter(Boolean))].slice(0,32);
    const tickers=[...new Set((Array.isArray(priorityTickers)?priorityTickers:[]).map(String).filter(Boolean))].slice(0,16);
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      await client.query("set local statement_timeout='4000ms'");
      const r=await client.query(`with due as (
        select id from sag_great_horn_watches_v1
        where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
        and status='WATCHING'
        order by case when id=any($7::text[]) then 0
                      when ticker=any($8::text[]) then 1 else 2 end,
                 last_scan_ms asc,updated_at_ms asc,id asc
        limit $5 for update skip locked
      ) update sag_great_horn_watches_v1 w set last_scan_ms=$6
        from due where w.id=due.id returning w.id,w.revision,w.watch`,
        [scope.systemName,scope.ownerId,scope.mode,Number(scope.resetTimestampMs||0),lim,Date.now(),ids,tickers]);
      await client.query('COMMIT');started=false;
      return r.rows.map(row=>({...row.watch,revision:Number(row.revision),id:row.id}));
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }
  /** CAS persistence of one immutable, ordered observation. No row created
   * here can enter a position, reserve cash, or submit a broker request.
   */
  async greatHornObserve(watchId,quote){
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      await client.query("set local lock_timeout='1000ms'");
      await client.query("set local statement_timeout='4000ms'");
      const runtime=await client.query("select value from sag_settings where key='runtime' for share");
      const settings=sanitizeRuntimeSettings(runtime.rows[0]?.value||{});
      if(settings.engineActive!==true||settings.greatHornEnabled!==true){await client.query('ROLLBACK');started=false;return {ok:false,reason:'gh1_observation_paused'};}
      const r=await client.query('select * from sag_great_horn_watches_v1 where id=$1 for update',[String(watchId||'')]);
      const row=r.rows[0];
      if(!row||row.status!=='WATCHING'||String(row.system_name)!==String(settings.systemName)
        ||String(row.owner_id)!==String(settings.ownerId)||String(row.mode)!==String(settings.mode)
        ||Number(row.reset_epoch)!==Number(settings.resetTimestampMs||0)){
        await client.query('ROLLBACK');started=false;return {ok:false,reason:'gh1_watch_scope_or_status_changed'};
      }
      const parent=await client.query('select * from sag_entries where id=$1 for share',[row.parent_entry_id]);
      const proof=verifiedLightningLoss(parent.rows[0]?rowEntry(parent.rows[0]):null,settings);
      if(!proof.ok){await client.query('ROLLBACK');started=false;return {ok:false,reason:`gh1_parent_drift:${proof.reason}`};}
      const current={...row.watch,revision:Number(row.revision)};
      if(current.id!==row.id||current.version!==row.version||String(current.parentEntryId)!==String(row.parent_entry_id))
        throw new Error('gh1_corrupted_watch_identity');
      const transition=greatHornObservationStep(current,quote,settings);
      if(!transition.ok||!transition.changed){await client.query('COMMIT');started=false;return {...transition,watchId:row.id};}
      const next=transition.watch;
      const revision=Number(row.revision)+1;
      const updated=await client.query(`update sag_great_horn_watches_v1
        set status=$2,revision=$3,watch=$4,updated_at_ms=$5
        where id=$1 and revision=$6 returning revision`,
        [row.id,next.status,revision,{...next,revision},Date.now(),Number(row.revision)]);
      if(updated.rowCount!==1)throw new Error('gh1_observation_revision_conflict');
      await client.query('COMMIT');started=false;
      return {ok:true,changed:true,reason:transition.reason,watchId:row.id,
        status:next.status,signalQualified:next.qualified===true,revision,watch:{...next,revision}};
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }
  async greatHornWatchSummary(scope){
    const r=await this.pool.query(`select status,count(*)::int as n from sag_great_horn_watches_v1
      where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4 group by status`,
      [scope.systemName,scope.ownerId,scope.mode,Number(scope.resetTimestampMs||0)]);
    return {version:'GH1-WATCH-AND-CAPITAL',capitalAdmission:scope.mode==='SIMULATION'?'SIM_CAPITAL_NATIVE_VERIFICATION_PENDING':'LIVE_BROKER_NATIVE_VERIFICATION_PENDING',byStatus:Object.fromEntries(r.rows.map(x=>[x.status,Number(x.n)]))};
  }
  /** GH1-P0 bounded, scope-isolated read model. Called only by explicit
   * diagnostic/ledger export; never on the trading hot path or every SSE tick.
   * Do not export secrets, raw broker payloads or unbounded watch JSON. */
  async greatHornDiagnosticSnapshot(scope,{limit=48,fromMs=0,toMs=0}={}){
    const lim=Math.min(64,Math.max(1,Math.floor(Number(limit)||48)));
    const args=[String(scope.systemName),String(scope.ownerId),String(scope.mode),
      Number(scope.resetEpoch??scope.resetTimestampMs??0),lim];
    const fence=await this.pool.query("select value from sag_settings where key='sa1_fence'");
    const w=await this.pool.query(`select id,parent_entry_id,ticker,event_ticker,status,revision,
      watch->>'link' as link,watch->>'qualified' as qualified,
      watch->>'lastSignalReason' as reason,watch->>'lastAskCents' as last_ask,
      watch->>'lastBidCents' as last_bid,watch->>'lastQuoteAtMs' as last_quote_ms,
      watch->>'armedAtMs' as armed_ms,watch->>'maximumSeats' as maximum_seats,
      watch->>'verifiedLosingExitPriceCents' as parent_exit_cents,
      watch->>'originalParentEntryPriceCents' as original_entry_cents,
      updated_at_ms,last_scan_ms from sag_great_horn_watches_v1
      where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
      order by updated_at_ms desc,id desc limit $5`,args);
    const seats=await this.pool.query(`select x.watch_id,x.seat,x.position_id,x.status,
      e.entry_client_order_id is not null as has_broker_client_order,
      e.entry_order_id is not null as has_broker_receipt,
      e.status as position_status,e.opened_at_ms,e.closed_at_ms
      from sag_great_horn_seats_v1 x join sag_great_horn_watches_v1 w on w.id=x.watch_id
      left join sag_entries e on e.id=x.position_id
      where w.system_name=$1 and w.owner_id=$2 and w.mode=$3 and w.reset_epoch=$4
      order by w.updated_at_ms desc,x.seat asc limit $5`,[...args.slice(0,4),Math.min(160,lim*3)]);
    // New GH events always carry ownerId and mode. Missing legacy owner data
    // is not exported because it cannot be proven scoped to this operator.
    // GH1-ROOT1: the previous audit query referenced $2,$3,$5,$6,$7
    // without using $1 and $4. PostgreSQL cannot infer those unused input
    // types, so EVERY export of Great Horn's watch/denial evidence failed.
    // All seven parameters are typed and referenced. Reset epoch is a
    // financial authority boundary, not merely a display label: old events
    // must never appear as current-reset denials. Legacy scope-less events
    // remain excluded rather than guessed into an operator's ledger.
    const eventArgs=[args[0],args[1],args[2],args[3],Math.max(0,Number(fromMs)||0),
      Math.max(0,Number(toMs)||0),lim];
    const events=await this.pool.query(`select id,ts,level,event,
      data->>'parentId' as parent_id,data->>'watchId' as watch_id,
      data->>'ticker' as ticker,data->>'reason' as reason,
      data->>'depthReason' as depth_reason,
      data->>'availableAtLimitCount' as available_at_limit_count,
      data->>'plannedAvailableAtLimitCount' as planned_available_at_limit_count,
      data->>'previouslyConsumedCount' as previously_consumed_count,
      data->>'requestedCount' as requested_count,
      data->>'seat' as seat,data->>'seatsOpened' as seats_opened
      from sag_audit where event like 'gh1_%'
      and data->>'systemName'=$1::text and data->>'ownerId'=$2::text
      and data->>'mode'=$3::text
      and data->>'resetEpoch'=($4::bigint)::text
      and ($5::bigint=0 or ts>=to_timestamp($5::double precision/1000.0))
      and ($6::bigint=0 or ts<=to_timestamp($6::double precision/1000.0))
      order by id desc limit $7::int`,eventArgs);
    return {version:'GH1-P0-DURABLE-DECISIONS',available:true,scope:{systemName:args[0],ownerId:args[1],mode:args[2],resetEpoch:args[3]},
      truncated:{watches:w.rowCount===lim,seats:seats.rowCount===Math.min(160,lim*3),events:events.rowCount===lim},
      watches:w.rows.map(r=>({id:r.id,parentId:r.parent_entry_id,ticker:r.ticker,eventTicker:r.event_ticker,
        status:r.status,revision:Number(r.revision),link:r.link==='true',qualified:r.qualified==='true',
        reason:r.reason,lastAskCents:r.last_ask==null?null:Number(r.last_ask),
        lastBidCents:r.last_bid==null?null:Number(r.last_bid),lastQuoteAtMs:Number(r.last_quote_ms||0),
        armedAtMs:Number(r.armed_ms||0),maximumSeats:Number(r.maximum_seats||0),
        parentExitCents:Number(r.parent_exit_cents||0),originalEntryCents:Number(r.original_entry_cents||0),
        lastScanMs:Number(r.last_scan_ms||0),updatedAtMs:Number(r.updated_at_ms||0)})),
      seats:seats.rows.map(r=>({watchId:r.watch_id,seat:Number(r.seat),positionId:r.position_id,
        status:r.status,positionStatus:r.position_status,hasBrokerClientOrder:r.has_broker_client_order,
        hasBrokerReceipt:r.has_broker_receipt,openedAtMs:Number(r.opened_at_ms||0),closedAtMs:Number(r.closed_at_ms||0)})),
      events:events.rows.map(r=>({id:Number(r.id),at:r.ts,event:r.event,level:r.level,
        parentId:r.parent_id,watchId:r.watch_id,ticker:r.ticker,reason:r.reason,
        depthReason:r.depth_reason||null,
        availableAtLimitCount:r.available_at_limit_count==null?null:Number(r.available_at_limit_count),
        plannedAvailableAtLimitCount:r.planned_available_at_limit_count==null?null:Number(r.planned_available_at_limit_count),
        previouslyConsumedCount:r.previously_consumed_count==null?null:Number(r.previously_consumed_count),
        requestedCount:r.requested_count==null?null:Number(r.requested_count),
        seat:r.seat==null?null:Number(r.seat),seatsOpened:r.seats_opened==null?null:Number(r.seats_opened)}))};
  }


  // MEGAWAVE SA1: cloned GH durable watch and verified-parent replay path.

  async armSagittariusArrowWatchFromOpenStarlight(parentId){
    const client=await this.pool.connect();
    try{
      await client.query('BEGIN');
      const runtime=await client.query("select value from sag_settings where key='runtime' for share");
      const settings=sanitizeRuntimeSettings(runtime.rows[0]?.value||{});
      if(settings.sagittariusArrowEnabled!==true||settings.engineActive!==true){await client.query('ROLLBACK');return {ok:false,reason:'sa1_disabled'};}
      const rows=await client.query('select * from sag_entries where id=$1 for share',[String(parentId||'')]);
      const parent=rows.rows[0]?rowEntry(rows.rows[0]):null;
      // This proof was atomically recorded on the real Starlight OPEN/fill
      // transaction. A subsequently closed parent may be replayed, but a
      // pre-upgrade closed trade, disabled origin, or changed settings cannot
      // acquire retroactive Arrow permission.
      const eventRead=await client.query('select * from sag_sa1_open_events_v1 where parent_entry_id=$1 for share',[String(parentId||'')]);
      const event=eventRead.rows?.[0]||null;
      const original=verifiedSagittariusArrowOpenEvent(event,parent,settings,Date.now());
      if(!original.ok){await client.query('ROLLBACK');return original;}
      const open=verifiedStarlightOpen(parent,settings,Date.now());
      if(!open.ok){await client.query('ROLLBACK');return open;}
      const built=sagittariusArrowWatchFromOpen({...open,confirmedOpenAtMs:Number(event.confirmed_open_at_ms)},settings);
      if(!built.ok){await client.query('ROLLBACK');return built;}
      const w=built.watch;
      const result=await client.query(`insert into sag_sagittarius_arrow_watches_v1
         (id,version,system_name,owner_id,mode,reset_epoch,parent_entry_id,ticker,event_ticker,status,revision,watch,updated_at_ms)
         values($1,$2,$3,$4,$5,$6,$7,$8,$9,'WATCHING',1,$10,$11)
         on conflict(system_name,owner_id,mode,reset_epoch,parent_entry_id) do nothing returning id`,
        [w.id,w.version,w.systemName,w.ownerId,w.mode,w.resetEpoch,w.parentEntryId,w.ticker,w.eventTicker,w,Date.now()]);
      await client.query('COMMIT');
      return {ok:true,status:result.rowCount?'WATCHING_CREATED':'WATCH_ALREADY_PRESENT',watchId:w.id,ticker:w.ticker};
    }catch(error){try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }
  async armSagittariusArrowWatchFromClosedStarlight(){
    // SC1/SA1 doctrine: a closed SHADOW Starlight is not Arrow authority.
    // Arrow is exclusively the clone of a confirmed OPEN CAPITAL Starlight.
    return {ok:false,reason:'sa1_shadow_or_closed_starlight_cannot_arm_arrow'};
  }
  /** Replay missed close-notification callbacks after restart, by keyset.
   * A page only identifies possible parents. armSagittariusArrowWatchFromClosedStarlight
   * rechecks all evidence and scope under locks; its unique parent key ensures
   * callback+replay and concurrent workers cannot create duplicate watches.
   */
  async sagittariusArrowMissingParentPage(scope,{limit=8,beforeClosedMs=Number.MAX_SAFE_INTEGER,beforeId='\uffff'}={}){
    const lim=Math.max(1,Math.min(32,Math.floor(Number(limit)||8)));
      const r=await this.pool.query(`select a.parent_entry_id as id,a.confirmed_open_at_ms,a.ticker
        from sag_sa1_open_events_v1 a join sag_entries e on e.id=a.parent_entry_id
        where a.system_name=$1 and a.owner_id=$2 and a.mode=$3 and a.reset_epoch=$4
          and a.enabled_at_open=true and a.parent_opened_at_ms >= $4
          and a.confirmed_open_at_ms <= $5 and e.archived=false
          and e.concept_name='Crash Recovery Hunter' and e.execution_class='CAPITAL'
          and e.status in ('open','exit_pending','closed')
          and (a.confirmed_open_at_ms < $6 or (a.confirmed_open_at_ms=$6 and a.parent_entry_id < $7))
          and not exists(select 1 from sag_sagittarius_arrow_watches_v1 w
            where w.system_name=$1 and w.owner_id=$2 and w.mode=$3 and w.reset_epoch=$4
              and w.parent_entry_id=a.parent_entry_id)
        order by a.confirmed_open_at_ms desc,a.parent_entry_id desc limit $8`,
      [scope.systemName,scope.ownerId,scope.mode,Number(scope.resetTimestampMs||0),Date.now(),
       Math.min(Number.MAX_SAFE_INTEGER,Number(beforeClosedMs)||Number.MAX_SAFE_INTEGER),String(beforeId),lim]);
    return r.rows.map(x=>({id:String(x.id),closedAtMs:Number(x.confirmed_open_at_ms),ticker:String(x.ticker)}));
  }
  /** Claim a bounded and fair observation page, not an execution authority.
   * FOR UPDATE SKIP LOCKED plus scan cursor prevents stalled parents monopolizing
   * the queue while protecting against concurrent scheduler processes.
   */
  /** Durable subscriptions for unresolved recovery watches, including after a
   * process restart or after the final Lightning position was removed. Scope
   * and bounded limit prevent leaking other operator/reset watch identities. */
  async sagittariusArrowActiveTickers(scope,{limit=256}={}){
    const lim=Math.max(1,Math.min(256,Math.floor(Number(limit)||256)));
    const r=await this.pool.query(`select ticker from sag_sagittarius_arrow_watches_v1
      where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
        and status='WATCHING' and ticker<>''
      group by ticker order by min(last_scan_ms) asc,ticker asc
      limit $5`,[scope.systemName,scope.ownerId,scope.mode,Number(scope.resetTimestampMs||0),lim]);
    return [...new Set(r.rows.map(row=>String(row.ticker||'')).filter(Boolean))];
  }
  async sagittariusArrowObservationPage(scope,{limit=24,priorityWatchIds=[],priorityTickers=[]}={}){
    const lim=Math.max(1,Math.min(64,Math.floor(Number(limit)||24)));
    const ids=[...new Set((Array.isArray(priorityWatchIds)?priorityWatchIds:[]).map(String).filter(Boolean))].slice(0,32);
    const tickers=[...new Set((Array.isArray(priorityTickers)?priorityTickers:[]).map(String).filter(Boolean))].slice(0,16);
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      await client.query("set local statement_timeout='4000ms'");
      const r=await client.query(`with due as (
        select id from sag_sagittarius_arrow_watches_v1
        where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
        and status='WATCHING'
        order by case when id=any($7::text[]) then 0
                      when ticker=any($8::text[]) then 1 else 2 end,
                 last_scan_ms asc,updated_at_ms asc,id asc
        limit $5 for update skip locked
      ) update sag_sagittarius_arrow_watches_v1 w set last_scan_ms=$6
        from due where w.id=due.id returning w.id,w.revision,w.watch`,
        [scope.systemName,scope.ownerId,scope.mode,Number(scope.resetTimestampMs||0),lim,Date.now(),ids,tickers]);
      await client.query('COMMIT');started=false;
      return r.rows.map(row=>({...row.watch,revision:Number(row.revision),id:row.id}));
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }
  /** CAS persistence of one immutable, ordered observation. No row created
   * here can enter a position, reserve cash, or submit a broker request.
   */
  async sagittariusArrowObserve(watchId,quote){
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      await client.query("set local lock_timeout='1000ms'");
      await client.query("set local statement_timeout='4000ms'");
      const runtime=await client.query("select value from sag_settings where key='runtime' for share");
      const settings=sanitizeRuntimeSettings(runtime.rows[0]?.value||{});
      if(settings.engineActive!==true||settings.sagittariusArrowEnabled!==true){await client.query('ROLLBACK');started=false;return {ok:false,reason:'sa1_observation_paused'};}
      const r=await client.query('select * from sag_sagittarius_arrow_watches_v1 where id=$1 for update',[String(watchId||'')]);
      const row=r.rows[0];
      if(!row||row.status!=='WATCHING'||String(row.system_name)!==String(settings.systemName)
        ||String(row.owner_id)!==String(settings.ownerId)||String(row.mode)!==String(settings.mode)
        ||Number(row.reset_epoch)!==Number(settings.resetTimestampMs||0)){
        await client.query('ROLLBACK');started=false;return {ok:false,reason:'sa1_watch_scope_or_status_changed'};
      }
      const parent=await client.query('select * from sag_entries where id=$1 for share',[row.parent_entry_id]);
      const proof=verifiedStarlightOpen(parent.rows[0]?rowEntry(parent.rows[0]):null,settings);
      if(!proof.ok){await client.query('ROLLBACK');started=false;return {ok:false,reason:`sa1_parent_drift:${proof.reason}`};}
      const current={...row.watch,revision:Number(row.revision)};
      if(current.id!==row.id||current.version!==row.version||String(current.parentEntryId)!==String(row.parent_entry_id))
        throw new Error('sa1_corrupted_watch_identity');
      const transition=sagittariusArrowObservationStep(current,quote,settings);
      if(!transition.ok||!transition.changed){await client.query('COMMIT');started=false;return {...transition,watchId:row.id};}
      const next=transition.watch;
      const revision=Number(row.revision)+1;
      const updated=await client.query(`update sag_sagittarius_arrow_watches_v1
        set status=$2,revision=$3,watch=$4,updated_at_ms=$5
        where id=$1 and revision=$6 returning revision`,
        [row.id,next.status,revision,{...next,revision},Date.now(),Number(row.revision)]);
      if(updated.rowCount!==1)throw new Error('sa1_observation_revision_conflict');
      await client.query('COMMIT');started=false;
      return {ok:true,changed:true,reason:transition.reason,watchId:row.id,
        status:next.status,signalQualified:next.qualified===true,revision,watch:{...next,revision}};
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }
  async sagittariusArrowWatchSummary(scope){
    const r=await this.pool.query(`select status,count(*)::int as n from sag_sagittarius_arrow_watches_v1
      where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4 group by status`,
      [scope.systemName,scope.ownerId,scope.mode,Number(scope.resetTimestampMs||0)]);
    return {version:'SA1-WATCH-AND-CAPITAL',capitalAdmission:scope.mode==='SIMULATION'?'SIM_CAPITAL_NATIVE_VERIFICATION_PENDING':'LIVE_BROKER_NATIVE_VERIFICATION_PENDING',byStatus:Object.fromEntries(r.rows.map(x=>[x.status,Number(x.n)]))};
  }
  /** SA1-P0 bounded, scope-isolated read model. Called only by explicit
   * diagnostic/ledger export; never on the trading hot path or every SSE tick.
   * Do not export secrets, raw broker payloads or unbounded watch JSON. */
  async sagittariusArrowDiagnosticSnapshot(scope,{limit=48,fromMs=0,toMs=0}={}){
    const lim=Math.min(64,Math.max(1,Math.floor(Number(limit)||48)));
    const args=[String(scope.systemName),String(scope.ownerId),String(scope.mode),
      Number(scope.resetEpoch??scope.resetTimestampMs??0),lim];
    const fence=await this.pool.query("select value from sag_settings where key='sa1_fence'");
    const w=await this.pool.query(`select id,parent_entry_id,ticker,event_ticker,status,revision,
      watch->>'link' as link,watch->>'qualified' as qualified,
      watch->>'lastSignalReason' as reason,watch->>'lastAskCents' as last_ask,
      watch->>'lastBidCents' as last_bid,watch->>'lastQuoteAtMs' as last_quote_ms,
      watch->>'armedAtMs' as armed_ms,watch->>'maximumSeats' as maximum_seats,
      watch->>'verifiedLosingExitPriceCents' as parent_exit_cents,
      watch->>'originalParentEntryPriceCents' as original_entry_cents,
      updated_at_ms,last_scan_ms from sag_sagittarius_arrow_watches_v1
      where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
      order by updated_at_ms desc,id desc limit $5`,args);
    const seats=await this.pool.query(`select x.watch_id,x.seat,x.position_id,x.status,
      e.entry_client_order_id is not null as has_broker_client_order,
      e.entry_order_id is not null as has_broker_receipt,
      e.status as position_status,e.opened_at_ms,e.closed_at_ms
      from sag_sagittarius_arrow_seats_v1 x join sag_sagittarius_arrow_watches_v1 w on w.id=x.watch_id
      left join sag_entries e on e.id=x.position_id
      where w.system_name=$1 and w.owner_id=$2 and w.mode=$3 and w.reset_epoch=$4
      order by w.updated_at_ms desc,x.seat asc limit $5`,[...args.slice(0,4),Math.min(160,lim*3)]);
    // New GH events always carry ownerId and mode. Missing legacy owner data
    // is not exported because it cannot be proven scoped to this operator.
    // SA1-ROOT1: the previous audit query referenced $2,$3,$5,$6,$7
    // without using $1 and $4. PostgreSQL cannot infer those unused input
    // types, so EVERY export of Sagittarius Arrow's watch/denial evidence failed.
    // All seven parameters are typed and referenced. Reset epoch is a
    // financial authority boundary, not merely a display label: old events
    // must never appear as current-reset denials. Legacy scope-less events
    // remain excluded rather than guessed into an operator's ledger.
    const eventArgs=[args[0],args[1],args[2],args[3],Math.max(0,Number(fromMs)||0),
      Math.max(0,Number(toMs)||0),lim];
    const events=await this.pool.query(`select id,ts,level,event,
      data->>'parentId' as parent_id,data->>'watchId' as watch_id,
      data->>'ticker' as ticker,data->>'reason' as reason,
      data->>'depthReason' as depth_reason,
      data->>'availableAtLimitCount' as available_at_limit_count,
      data->>'plannedAvailableAtLimitCount' as planned_available_at_limit_count,
      data->>'previouslyConsumedCount' as previously_consumed_count,
      data->>'requestedCount' as requested_count,
      data->>'seat' as seat,data->>'seatsOpened' as seats_opened
      from sag_audit where event like 'sa1_%'
      and data->>'systemName'=$1::text and data->>'ownerId'=$2::text
      and data->>'mode'=$3::text
      and data->>'resetEpoch'=($4::bigint)::text
      and ($5::bigint=0 or ts>=to_timestamp($5::double precision/1000.0))
      and ($6::bigint=0 or ts<=to_timestamp($6::double precision/1000.0))
      order by id desc limit $7::int`,eventArgs);
    return {version:'SA1-P0-DURABLE-DECISIONS',available:true,fence:fence.rows[0]?.value||null,scope:{systemName:args[0],ownerId:args[1],mode:args[2],resetEpoch:args[3]},
      truncated:{watches:w.rowCount===lim,seats:seats.rowCount===Math.min(160,lim*3),events:events.rowCount===lim},
      watches:w.rows.map(r=>({id:r.id,parentId:r.parent_entry_id,ticker:r.ticker,eventTicker:r.event_ticker,
        status:r.status,revision:Number(r.revision),link:r.link==='true',qualified:r.qualified==='true',
        reason:r.reason,lastAskCents:r.last_ask==null?null:Number(r.last_ask),
        lastBidCents:r.last_bid==null?null:Number(r.last_bid),lastQuoteAtMs:Number(r.last_quote_ms||0),
        armedAtMs:Number(r.armed_ms||0),maximumSeats:Number(r.maximum_seats||0),
        parentExitCents:Number(r.parent_exit_cents||0),originalEntryCents:Number(r.original_entry_cents||0),
        lastScanMs:Number(r.last_scan_ms||0),updatedAtMs:Number(r.updated_at_ms||0)})),
      seats:seats.rows.map(r=>({watchId:r.watch_id,seat:Number(r.seat),positionId:r.position_id,
        status:r.status,positionStatus:r.position_status,hasBrokerClientOrder:r.has_broker_client_order,
        hasBrokerReceipt:r.has_broker_receipt,openedAtMs:Number(r.opened_at_ms||0),closedAtMs:Number(r.closed_at_ms||0)})),
      events:events.rows.map(r=>({id:Number(r.id),at:r.ts,event:r.event,level:r.level,
        parentId:r.parent_id,watchId:r.watch_id,ticker:r.ticker,reason:r.reason,
        depthReason:r.depth_reason||null,
        availableAtLimitCount:r.available_at_limit_count==null?null:Number(r.available_at_limit_count),
        plannedAvailableAtLimitCount:r.planned_available_at_limit_count==null?null:Number(r.planned_available_at_limit_count),
        previouslyConsumedCount:r.previously_consumed_count==null?null:Number(r.previously_consumed_count),
        requestedCount:r.requested_count==null?null:Number(r.requested_count),
        seat:r.seat==null?null:Number(r.seat),seatsOpened:r.seats_opened==null?null:Number(r.seats_opened)}))};
  }


  // MEGAWAVE SN2: cloned GH durable watch and verified-parent replay path.
  async verifyIndependentArrowRecoveryOrigin(parent,settings,client=this.pool){
    if(parent?.entryConfig?.independentRecovery==null)return {ok:true};
    // Financial loss/lineage is checked by the caller. Re-read the original
    // durable Athena proof under the same transaction before any new watch or
    // seat. A version flag or historical net loss is never enough.
    const result=await client.query('select sag_r15_independent_arrow_origin(e,$2::bigint) as ok from sag_entries e where e.id=$1',
      [parent.id,Number(settings.resetTimestampMs||0)]);
    return result.rows[0]?.ok===true?{ok:true}:{ok:false,reason:'sn2_independent_origin_not_durable'};
  }
  async armScarletNeedleCapitalWatchFromClosedSagittariusArrow(parentId){
    // A verified loss creates observation only. Seat/BUY authority is separate.
    // Re-read the database under a row lock: callback objects are never authoritative.
    const client=await this.pool.connect();
    try{
      await client.query('BEGIN');
      const runtime=await client.query("select value from sag_settings where key='runtime' for share");
      const settings=sanitizeRuntimeSettings(runtime.rows[0]?.value||{});
      if(settings.scarletNeedleCapitalEnabled!==true||settings.engineActive!==true){await client.query('ROLLBACK');return {ok:false,reason:'sn2_disabled'};}
      const rows=await client.query('select * from sag_entries where id=$1 for share',[String(parentId||'')]);
      const parent=rows.rows[0]?rowEntry(rows.rows[0]):null;
      const loss=verifiedSagittariusArrowLoss(parent,settings);
      if(!loss.ok){await client.query('ROLLBACK');return loss;}
      const origin=await this.verifyIndependentArrowRecoveryOrigin(parent,settings,client);
      if(!origin.ok){await client.query('ROLLBACK');return origin;}
      const built=scarletNeedleCapitalWatchFromLoss(loss,settings);
      if(!built.ok){await client.query('ROLLBACK');return built;}
      const w=built.watch;
      const result=await client.query(`insert into sag_scarlet_needle_recovery_watches_v1
         (id,version,system_name,owner_id,mode,reset_epoch,parent_entry_id,ticker,event_ticker,status,revision,watch,updated_at_ms)
         values($1,$2,$3,$4,$5,$6,$7,$8,$9,'WATCHING',1,$10,$11)
         on conflict(system_name,owner_id,mode,reset_epoch,parent_entry_id) do nothing returning id`,
        [w.id,w.version,w.systemName,w.ownerId,w.mode,w.resetEpoch,w.parentEntryId,w.ticker,w.eventTicker,w,Date.now()]);
      await client.query('COMMIT');
      return {ok:true,status:result.rowCount?'WATCHING_CREATED':'WATCH_ALREADY_PRESENT',watchId:w.id};
    }catch(error){try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }
  /** Replay missed close-notification callbacks after restart, by keyset.
   * A page only identifies possible parents. armScarletNeedleCapitalWatchFromClosedSagittariusArrow
   * rechecks all evidence and scope under locks; its unique parent key ensures
   * callback+replay and concurrent workers cannot create duplicate watches.
   */
  async scarletNeedleCapitalMissingParentPage(scope,{limit=8,beforeClosedMs=Number.MAX_SAFE_INTEGER,beforeId='\uffff'}={}){
    const lim=Math.max(1,Math.min(32,Math.floor(Number(limit)||8)));
    const [cursorClosedMs,cursorId]=closedCapitalReplayCursor(scope,beforeClosedMs,beforeId);
      const r=await this.pool.query(`select e.id,e.closed_at_ms,e.ticker from sag_entries e
      where e.system_name=$1 and e.owner_id=$2 and e.mode=$3
        and e.opened_at_ms >= $4 and e.archived=false
        and e.execution_class='CAPITAL' and e.concept_name='Sagittarius Arrow Recovery'
        and (e.entry_config#>>'{sagittariusArrowRecovery,version}' in ('SA1-SIM-CAPITAL-V2','SA1-LIVE-CAPITAL-V1')
          or e.entry_config#>>'{independentRecovery,version}'='INDEPENDENT-ATHENA-LOSS-V2'
          or e.entry_config->>'starlightModelClone'='true')
        and e.status='closed' and e.pnl_cents<0 and e.remaining_count=0
        and e.closed_at_ms is not null and e.closed_at_ms <= $5
        and (e.closed_at_ms < $6 or (e.closed_at_ms=$6 and e.id < $7))
        and not exists(select 1 from sag_scarlet_needle_recovery_watches_v1 w
          where w.system_name=$1 and w.owner_id=$2 and w.mode=$3 and w.reset_epoch=$4
            and w.parent_entry_id=e.id)
      order by e.closed_at_ms desc,e.id desc limit $8`,
      [scope.systemName,scope.ownerId,scope.mode,Number(scope.resetTimestampMs||0),Date.now(),
       cursorClosedMs,cursorId,lim]);
    return closedCapitalReplayRows(r.rows);
  }
  /** Claim a bounded and fair observation page, not an execution authority.
   * FOR UPDATE SKIP LOCKED plus scan cursor prevents stalled parents monopolizing
   * the queue while protecting against concurrent scheduler processes.
   */
  /** Durable subscriptions for unresolved recovery watches, including after a
   * process restart or after the final Lightning position was removed. Scope
   * and bounded limit prevent leaking other operator/reset watch identities. */
  async scarletNeedleCapitalActiveTickers(scope,{limit=256}={}){
    const lim=Math.max(1,Math.min(256,Math.floor(Number(limit)||256)));
    const r=await this.pool.query(`select ticker from sag_scarlet_needle_recovery_watches_v1
      where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
        and status='WATCHING' and ticker<>''
      group by ticker order by min(last_scan_ms) asc,ticker asc
      limit $5`,[scope.systemName,scope.ownerId,scope.mode,Number(scope.resetTimestampMs||0),lim]);
    return [...new Set(r.rows.map(row=>String(row.ticker||'')).filter(Boolean))];
  }
  async scarletNeedleCapitalObservationPage(scope,{limit=24,priorityWatchIds=[],priorityTickers=[]}={}){
    const lim=Math.max(1,Math.min(64,Math.floor(Number(limit)||24)));
    const ids=[...new Set((Array.isArray(priorityWatchIds)?priorityWatchIds:[]).map(String).filter(Boolean))].slice(0,32);
    const tickers=[...new Set((Array.isArray(priorityTickers)?priorityTickers:[]).map(String).filter(Boolean))].slice(0,16);
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      await client.query("set local statement_timeout='4000ms'");
      const r=await client.query(`with due as (
        select id from sag_scarlet_needle_recovery_watches_v1
        where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
        and status='WATCHING'
        order by case when id=any($7::text[]) then 0
                      when ticker=any($8::text[]) then 1 else 2 end,
                 last_scan_ms asc,updated_at_ms asc,id asc
        limit $5 for update skip locked
      ) update sag_scarlet_needle_recovery_watches_v1 w set last_scan_ms=$6
        from due where w.id=due.id returning w.id,w.revision,w.watch`,
        [scope.systemName,scope.ownerId,scope.mode,Number(scope.resetTimestampMs||0),lim,Date.now(),ids,tickers]);
      await client.query('COMMIT');started=false;
      return r.rows.map(row=>({...row.watch,revision:Number(row.revision),id:row.id}));
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }
  /** CAS persistence of one immutable, ordered observation. No row created
   * here can enter a position, reserve cash, or submit a broker request.
   */
  async scarletNeedleCapitalObserve(watchId,quote){
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      await client.query("set local lock_timeout='1000ms'");
      await client.query("set local statement_timeout='4000ms'");
      const runtime=await client.query("select value from sag_settings where key='runtime' for share");
      const settings=sanitizeRuntimeSettings(runtime.rows[0]?.value||{});
      if(settings.engineActive!==true||settings.scarletNeedleCapitalEnabled!==true){await client.query('ROLLBACK');started=false;return {ok:false,reason:'sn2_observation_paused'};}
      const r=await client.query('select * from sag_scarlet_needle_recovery_watches_v1 where id=$1 for update',[String(watchId||'')]);
      const row=r.rows[0];
      if(!row||row.status!=='WATCHING'||String(row.system_name)!==String(settings.systemName)
        ||String(row.owner_id)!==String(settings.ownerId)||String(row.mode)!==String(settings.mode)
        ||Number(row.reset_epoch)!==Number(settings.resetTimestampMs||0)){
        await client.query('ROLLBACK');started=false;return {ok:false,reason:'sn2_watch_scope_or_status_changed'};
      }
      const parent=await client.query('select * from sag_entries where id=$1 for share',[row.parent_entry_id]);
      const proof=verifiedSagittariusArrowLoss(parent.rows[0]?rowEntry(parent.rows[0]):null,settings);
      if(!proof.ok){await client.query('ROLLBACK');started=false;return {ok:false,reason:`sn2_parent_drift:${proof.reason}`};}
      const origin=await this.verifyIndependentArrowRecoveryOrigin(parent.rows[0]?rowEntry(parent.rows[0]):null,settings,client);
      if(!origin.ok){await client.query('ROLLBACK');started=false;return origin;}
      const current={...row.watch,revision:Number(row.revision)};
      if(current.id!==row.id||current.version!==row.version||String(current.parentEntryId)!==String(row.parent_entry_id))
        throw new Error('sn2_corrupted_watch_identity');
      const transition=scarletNeedleCapitalObservationStep(current,quote,settings);
      if(!transition.ok||!transition.changed){await client.query('COMMIT');started=false;return {...transition,watchId:row.id};}
      const next=transition.watch;
      const revision=Number(row.revision)+1;
      const updated=await client.query(`update sag_scarlet_needle_recovery_watches_v1
        set status=$2,revision=$3,watch=$4,updated_at_ms=$5
        where id=$1 and revision=$6 returning revision`,
        [row.id,next.status,revision,{...next,revision},Date.now(),Number(row.revision)]);
      if(updated.rowCount!==1)throw new Error('sn2_observation_revision_conflict');
      await client.query('COMMIT');started=false;
      return {ok:true,changed:true,reason:transition.reason,watchId:row.id,
        status:next.status,signalQualified:next.qualified===true,revision,watch:{...next,revision}};
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }
  async scarletNeedleCapitalWatchSummary(scope){
    const r=await this.pool.query(`select status,count(*)::int as n from sag_scarlet_needle_recovery_watches_v1
      where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4 group by status`,
      [scope.systemName,scope.ownerId,scope.mode,Number(scope.resetTimestampMs||0)]);
    return {version:'SN2-WATCH-AND-CAPITAL',capitalAdmission:scope.mode==='SIMULATION'?'SIM_CAPITAL_NATIVE_VERIFICATION_PENDING':'LIVE_BROKER_NATIVE_VERIFICATION_PENDING',byStatus:Object.fromEntries(r.rows.map(x=>[x.status,Number(x.n)]))};
  }
  /** SN2-P0 bounded, scope-isolated read model. Called only by explicit
   * diagnostic/ledger export; never on the trading hot path or every SSE tick.
   * Do not export secrets, raw broker payloads or unbounded watch JSON. */
  async scarletNeedleCapitalDiagnosticSnapshot(scope,{limit=48,fromMs=0,toMs=0}={}){
    const lim=Math.min(64,Math.max(1,Math.floor(Number(limit)||48)));
    const args=[String(scope.systemName),String(scope.ownerId),String(scope.mode),
      Number(scope.resetEpoch??scope.resetTimestampMs??0),lim];
    const fence=await this.pool.query("select value from sag_settings where key='sa1_fence'");
    const w=await this.pool.query(`select id,parent_entry_id,ticker,event_ticker,status,revision,
      watch->>'link' as link,watch->>'qualified' as qualified,
      watch->>'lastSignalReason' as reason,watch->>'lastAskCents' as last_ask,
      watch->>'lastBidCents' as last_bid,watch->>'lastQuoteAtMs' as last_quote_ms,
      watch->>'armedAtMs' as armed_ms,watch->>'maximumSeats' as maximum_seats,
      watch->>'verifiedLosingExitPriceCents' as parent_exit_cents,
      watch->>'originalParentEntryPriceCents' as original_entry_cents,
      updated_at_ms,last_scan_ms from sag_scarlet_needle_recovery_watches_v1
      where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
      order by updated_at_ms desc,id desc limit $5`,args);
    const seats=await this.pool.query(`select x.watch_id,x.seat,x.position_id,x.status,
      e.entry_client_order_id is not null as has_broker_client_order,
      e.entry_order_id is not null as has_broker_receipt,
      e.status as position_status,e.opened_at_ms,e.closed_at_ms
      from sag_scarlet_needle_recovery_seats_v1 x join sag_scarlet_needle_recovery_watches_v1 w on w.id=x.watch_id
      left join sag_entries e on e.id=x.position_id
      where w.system_name=$1 and w.owner_id=$2 and w.mode=$3 and w.reset_epoch=$4
      order by w.updated_at_ms desc,x.seat asc limit $5`,[...args.slice(0,4),Math.min(160,lim*3)]);
    // New GH events always carry ownerId and mode. Missing legacy owner data
    // is not exported because it cannot be proven scoped to this operator.
    // SN2-ROOT1: the previous audit query referenced $2,$3,$5,$6,$7
    // without using $1 and $4. PostgreSQL cannot infer those unused input
    // types, so EVERY export of Scarlet Needle's watch/denial evidence failed.
    // All seven parameters are typed and referenced. Reset epoch is a
    // financial authority boundary, not merely a display label: old events
    // must never appear as current-reset denials. Legacy scope-less events
    // remain excluded rather than guessed into an operator's ledger.
    const eventArgs=[args[0],args[1],args[2],args[3],Math.max(0,Number(fromMs)||0),
      Math.max(0,Number(toMs)||0),lim];
    const events=await this.pool.query(`select id,ts,level,event,
      data->>'parentId' as parent_id,data->>'watchId' as watch_id,
      data->>'ticker' as ticker,data->>'reason' as reason,
      data->>'depthReason' as depth_reason,
      data->>'availableAtLimitCount' as available_at_limit_count,
      data->>'plannedAvailableAtLimitCount' as planned_available_at_limit_count,
      data->>'previouslyConsumedCount' as previously_consumed_count,
      data->>'requestedCount' as requested_count,
      data->>'seat' as seat,data->>'seatsOpened' as seats_opened
      from sag_audit where event like 'sn2_%'
      and data->>'systemName'=$1::text and data->>'ownerId'=$2::text
      and data->>'mode'=$3::text
      and data->>'resetEpoch'=($4::bigint)::text
      and ($5::bigint=0 or ts>=to_timestamp($5::double precision/1000.0))
      and ($6::bigint=0 or ts<=to_timestamp($6::double precision/1000.0))
      order by id desc limit $7::int`,eventArgs);
    return {version:'SN2-P0-DURABLE-DECISIONS',available:true,scope:{systemName:args[0],ownerId:args[1],mode:args[2],resetEpoch:args[3]},
      truncated:{watches:w.rowCount===lim,seats:seats.rowCount===Math.min(160,lim*3),events:events.rowCount===lim},
      watches:w.rows.map(r=>({id:r.id,parentId:r.parent_entry_id,ticker:r.ticker,eventTicker:r.event_ticker,
        status:r.status,revision:Number(r.revision),link:r.link==='true',qualified:r.qualified==='true',
        reason:r.reason,lastAskCents:r.last_ask==null?null:Number(r.last_ask),
        lastBidCents:r.last_bid==null?null:Number(r.last_bid),lastQuoteAtMs:Number(r.last_quote_ms||0),
        armedAtMs:Number(r.armed_ms||0),maximumSeats:Number(r.maximum_seats||0),
        parentExitCents:Number(r.parent_exit_cents||0),originalEntryCents:Number(r.original_entry_cents||0),
        lastScanMs:Number(r.last_scan_ms||0),updatedAtMs:Number(r.updated_at_ms||0)})),
      seats:seats.rows.map(r=>({watchId:r.watch_id,seat:Number(r.seat),positionId:r.position_id,
        status:r.status,positionStatus:r.position_status,hasBrokerClientOrder:r.has_broker_client_order,
        hasBrokerReceipt:r.has_broker_receipt,openedAtMs:Number(r.opened_at_ms||0),closedAtMs:Number(r.closed_at_ms||0)})),
      events:events.rows.map(r=>({id:Number(r.id),at:r.ts,event:r.event,level:r.level,
        parentId:r.parent_id,watchId:r.watch_id,ticker:r.ticker,reason:r.reason,
        depthReason:r.depth_reason||null,
        availableAtLimitCount:r.available_at_limit_count==null?null:Number(r.available_at_limit_count),
        plannedAvailableAtLimitCount:r.planned_available_at_limit_count==null?null:Number(r.planned_available_at_limit_count),
        previouslyConsumedCount:r.previously_consumed_count==null?null:Number(r.previously_consumed_count),
        requestedCount:r.requested_count==null?null:Number(r.requested_count),
        seat:r.seat==null?null:Number(r.seat),seatsOpened:r.seats_opened==null?null:Number(r.seats_opened)}))};
  }


  // MEGAWAVE PR3: cloned GH durable watch and verified-parent replay path.
  async armPegasusRyuSeiKenCapitalWatchFromClosedSagittariusArrow(){
    return {ok:false,reason:'pr3_direct_arrow_parent_forbidden'};
  }
  async armPegasusRyuSeiKenCapitalWatchFromClosedScarletNeedleRecovery(parentId){
    // A verified loss creates observation only. Seat/BUY authority is separate.
    // Re-read the database under a row lock: callback objects are never authoritative.
    const client=await this.pool.connect();
    try{
      await client.query('BEGIN');
      const runtime=await client.query("select value from sag_settings where key='runtime' for share");
      const settings=sanitizeRuntimeSettings(runtime.rows[0]?.value||{});
      if(settings.pegasusRyuSeiKenCapitalEnabled!==true||settings.engineActive!==true){await client.query('ROLLBACK');return {ok:false,reason:'pr3_disabled'};}
      const rows=await client.query('select * from sag_entries where id=$1 for share',[String(parentId||'')]);
      const parent=rows.rows[0]?rowEntry(rows.rows[0]):null;
      const loss=verifiedScarletNeedleRecoveryLoss(parent,settings);
      if(!loss.ok){await client.query('ROLLBACK');return loss;}
      const built=pegasusRyuSeiKenCapitalWatchFromLoss(loss,settings);
      if(!built.ok){await client.query('ROLLBACK');return built;}
      const w=built.watch;
      const result=await client.query(`insert into sag_pegasus_ryu_sei_ken_recovery_watches_v1
         (id,version,system_name,owner_id,mode,reset_epoch,parent_entry_id,ticker,event_ticker,status,revision,watch,updated_at_ms)
         values($1,$2,$3,$4,$5,$6,$7,$8,$9,'WATCHING',1,$10,$11)
         on conflict(system_name,owner_id,mode,reset_epoch,parent_entry_id) do nothing returning id`,
        [w.id,w.version,w.systemName,w.ownerId,w.mode,w.resetEpoch,w.parentEntryId,w.ticker,w.eventTicker,w,Date.now()]);
      await client.query('COMMIT');
      return {ok:true,status:result.rowCount?'WATCHING_CREATED':'WATCH_ALREADY_PRESENT',watchId:w.id};
    }catch(error){try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }
  /** Replay missed close-notification callbacks after restart, by keyset.
   * A page only identifies possible parents. armPegasusRyuSeiKenCapitalWatchFromClosedScarletNeedleRecovery
   * rechecks all evidence and scope under locks; its unique parent key ensures
   * callback+replay and concurrent workers cannot create duplicate watches.
   */
  async pegasusRyuSeiKenCapitalMissingParentPage(scope,{limit=8,beforeClosedMs=Number.MAX_SAFE_INTEGER,beforeId='\uffff'}={}){
    const lim=Math.max(1,Math.min(32,Math.floor(Number(limit)||8)));
    const [cursorClosedMs,cursorId]=closedCapitalReplayCursor(scope,beforeClosedMs,beforeId);
      const r=await this.pool.query(`select e.id,e.closed_at_ms,e.ticker from sag_entries e
      where e.system_name=$1 and e.owner_id=$2 and e.mode=$3
        and e.opened_at_ms >= $4 and e.archived=false
        and e.execution_class='CAPITAL' and e.concept_name='Scarlet Needle Recovery'
        and e.entry_config#>>'{scarletNeedleCapitalRecovery,version}' in ('SN2-SIM-CAPITAL-V2','SN2-LIVE-CAPITAL-V1')
        and e.status='closed' and e.pnl_cents<0 and e.remaining_count=0
        and e.closed_at_ms is not null and e.closed_at_ms <= $5
        and (e.closed_at_ms < $6 or (e.closed_at_ms=$6 and e.id < $7))
        and not exists(select 1 from sag_pegasus_ryu_sei_ken_recovery_watches_v1 w
          where w.system_name=$1 and w.owner_id=$2 and w.mode=$3 and w.reset_epoch=$4
            and w.parent_entry_id=e.id)
      order by e.closed_at_ms desc,e.id desc limit $8`,
      [scope.systemName,scope.ownerId,scope.mode,Number(scope.resetTimestampMs||0),Date.now(),
       cursorClosedMs,cursorId,lim]);
    return closedCapitalReplayRows(r.rows);
  }
  /** Claim a bounded and fair observation page, not an execution authority.
   * FOR UPDATE SKIP LOCKED plus scan cursor prevents stalled parents monopolizing
   * the queue while protecting against concurrent scheduler processes.
   */
  /** Durable subscriptions for unresolved recovery watches, including after a
   * process restart or after the final Lightning position was removed. Scope
   * and bounded limit prevent leaking other operator/reset watch identities. */
  async pegasusRyuSeiKenCapitalActiveTickers(scope,{limit=256}={}){
    const lim=Math.max(1,Math.min(256,Math.floor(Number(limit)||256)));
    const r=await this.pool.query(`select ticker from sag_pegasus_ryu_sei_ken_recovery_watches_v1
      where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
        and status='WATCHING' and ticker<>''
      group by ticker order by min(last_scan_ms) asc,ticker asc
      limit $5`,[scope.systemName,scope.ownerId,scope.mode,Number(scope.resetTimestampMs||0),lim]);
    return [...new Set(r.rows.map(row=>String(row.ticker||'')).filter(Boolean))];
  }
  async pegasusRyuSeiKenCapitalObservationPage(scope,{limit=24,priorityWatchIds=[],priorityTickers=[]}={}){
    const lim=Math.max(1,Math.min(64,Math.floor(Number(limit)||24)));
    const ids=[...new Set((Array.isArray(priorityWatchIds)?priorityWatchIds:[]).map(String).filter(Boolean))].slice(0,32);
    const tickers=[...new Set((Array.isArray(priorityTickers)?priorityTickers:[]).map(String).filter(Boolean))].slice(0,16);
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      await client.query("set local statement_timeout='4000ms'");
      const r=await client.query(`with due as (
        select id from sag_pegasus_ryu_sei_ken_recovery_watches_v1
        where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
        and status='WATCHING'
        order by case when id=any($7::text[]) then 0
                      when ticker=any($8::text[]) then 1 else 2 end,
                 last_scan_ms asc,updated_at_ms asc,id asc
        limit $5 for update skip locked
      ) update sag_pegasus_ryu_sei_ken_recovery_watches_v1 w set last_scan_ms=$6
        from due where w.id=due.id returning w.id,w.revision,w.watch`,
        [scope.systemName,scope.ownerId,scope.mode,Number(scope.resetTimestampMs||0),lim,Date.now(),ids,tickers]);
      await client.query('COMMIT');started=false;
      return r.rows.map(row=>({...row.watch,revision:Number(row.revision),id:row.id}));
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }
  /** CAS persistence of one immutable, ordered observation. No row created
   * here can enter a position, reserve cash, or submit a broker request.
   */
  async pegasusRyuSeiKenCapitalObserve(watchId,quote){
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      await client.query("set local lock_timeout='1000ms'");
      await client.query("set local statement_timeout='4000ms'");
      const runtime=await client.query("select value from sag_settings where key='runtime' for share");
      const settings=sanitizeRuntimeSettings(runtime.rows[0]?.value||{});
      if(settings.engineActive!==true||settings.pegasusRyuSeiKenCapitalEnabled!==true){await client.query('ROLLBACK');started=false;return {ok:false,reason:'pr3_observation_paused'};}
      const r=await client.query('select * from sag_pegasus_ryu_sei_ken_recovery_watches_v1 where id=$1 for update',[String(watchId||'')]);
      const row=r.rows[0];
      if(!row||row.status!=='WATCHING'||String(row.system_name)!==String(settings.systemName)
        ||String(row.owner_id)!==String(settings.ownerId)||String(row.mode)!==String(settings.mode)
        ||Number(row.reset_epoch)!==Number(settings.resetTimestampMs||0)){
        await client.query('ROLLBACK');started=false;return {ok:false,reason:'pr3_watch_scope_or_status_changed'};
      }
      const parent=await client.query('select * from sag_entries where id=$1 for share',[row.parent_entry_id]);
      const proof=verifiedScarletNeedleRecoveryLoss(parent.rows[0]?rowEntry(parent.rows[0]):null,settings);
      if(!proof.ok){await client.query('ROLLBACK');started=false;return {ok:false,reason:`pr3_parent_drift:${proof.reason}`};}
      const current={...row.watch,revision:Number(row.revision)};
      if(current.id!==row.id||current.version!==row.version||String(current.parentEntryId)!==String(row.parent_entry_id))
        throw new Error('pr3_corrupted_watch_identity');
      const transition=pegasusRyuSeiKenCapitalObservationStep(current,quote,settings);
      if(!transition.ok||!transition.changed){await client.query('COMMIT');started=false;return {...transition,watchId:row.id};}
      const next=transition.watch;
      const revision=Number(row.revision)+1;
      const updated=await client.query(`update sag_pegasus_ryu_sei_ken_recovery_watches_v1
        set status=$2,revision=$3,watch=$4,updated_at_ms=$5
        where id=$1 and revision=$6 returning revision`,
        [row.id,next.status,revision,{...next,revision},Date.now(),Number(row.revision)]);
      if(updated.rowCount!==1)throw new Error('pr3_observation_revision_conflict');
      await client.query('COMMIT');started=false;
      return {ok:true,changed:true,reason:transition.reason,watchId:row.id,
        status:next.status,signalQualified:next.qualified===true,revision,watch:{...next,revision}};
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }
  async pegasusRyuSeiKenCapitalWatchSummary(scope){
    const r=await this.pool.query(`select status,count(*)::int as n from sag_pegasus_ryu_sei_ken_recovery_watches_v1
      where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4 group by status`,
      [scope.systemName,scope.ownerId,scope.mode,Number(scope.resetTimestampMs||0)]);
    return {version:'PR3-WATCH-AND-CAPITAL',capitalAdmission:scope.mode==='SIMULATION'?'SIM_CAPITAL_NATIVE_VERIFICATION_PENDING':'LIVE_BROKER_NATIVE_VERIFICATION_PENDING',byStatus:Object.fromEntries(r.rows.map(x=>[x.status,Number(x.n)]))};
  }
  /** PR3-P0 bounded, scope-isolated read model. Called only by explicit
   * diagnostic/ledger export; never on the trading hot path or every SSE tick.
   * Do not export secrets, raw broker payloads or unbounded watch JSON. */
  async pegasusRyuSeiKenCapitalDiagnosticSnapshot(scope,{limit=48,fromMs=0,toMs=0}={}){
    const lim=Math.min(64,Math.max(1,Math.floor(Number(limit)||48)));
    const args=[String(scope.systemName),String(scope.ownerId),String(scope.mode),
      Number(scope.resetEpoch??scope.resetTimestampMs??0),lim];
    const fence=await this.pool.query("select value from sag_settings where key='sa1_fence'");
    const w=await this.pool.query(`select id,parent_entry_id,ticker,event_ticker,status,revision,
      watch->>'link' as link,watch->>'qualified' as qualified,
      watch->>'lastSignalReason' as reason,watch->>'lastAskCents' as last_ask,
      watch->>'lastBidCents' as last_bid,watch->>'lastQuoteAtMs' as last_quote_ms,
      watch->>'armedAtMs' as armed_ms,watch->>'maximumSeats' as maximum_seats,
      watch->>'verifiedLosingExitPriceCents' as parent_exit_cents,
      watch->>'originalParentEntryPriceCents' as original_entry_cents,
      updated_at_ms,last_scan_ms from sag_pegasus_ryu_sei_ken_recovery_watches_v1
      where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
      order by updated_at_ms desc,id desc limit $5`,args);
    const seats=await this.pool.query(`select x.watch_id,x.seat,x.position_id,x.status,
      e.entry_client_order_id is not null as has_broker_client_order,
      e.entry_order_id is not null as has_broker_receipt,
      e.status as position_status,e.opened_at_ms,e.closed_at_ms
      from sag_pegasus_ryu_sei_ken_recovery_seats_v1 x join sag_pegasus_ryu_sei_ken_recovery_watches_v1 w on w.id=x.watch_id
      left join sag_entries e on e.id=x.position_id
      where w.system_name=$1 and w.owner_id=$2 and w.mode=$3 and w.reset_epoch=$4
      order by w.updated_at_ms desc,x.seat asc limit $5`,[...args.slice(0,4),Math.min(160,lim*3)]);
    // New GH events always carry ownerId and mode. Missing legacy owner data
    // is not exported because it cannot be proven scoped to this operator.
    // PR3-ROOT1: the previous audit query referenced $2,$3,$5,$6,$7
    // without using $1 and $4. PostgreSQL cannot infer those unused input
    // types, so EVERY export of Pegasus Ryu Sei Ken's watch/denial evidence failed.
    // All seven parameters are typed and referenced. Reset epoch is a
    // financial authority boundary, not merely a display label: old events
    // must never appear as current-reset denials. Legacy scope-less events
    // remain excluded rather than guessed into an operator's ledger.
    const eventArgs=[args[0],args[1],args[2],args[3],Math.max(0,Number(fromMs)||0),
      Math.max(0,Number(toMs)||0),lim];
    const events=await this.pool.query(`select id,ts,level,event,
      data->>'parentId' as parent_id,data->>'watchId' as watch_id,
      data->>'ticker' as ticker,data->>'reason' as reason,
      data->>'depthReason' as depth_reason,
      data->>'availableAtLimitCount' as available_at_limit_count,
      data->>'plannedAvailableAtLimitCount' as planned_available_at_limit_count,
      data->>'previouslyConsumedCount' as previously_consumed_count,
      data->>'requestedCount' as requested_count,
      data->>'seat' as seat,data->>'seatsOpened' as seats_opened
      from sag_audit where event like 'pr3_%'
      and data->>'systemName'=$1::text and data->>'ownerId'=$2::text
      and data->>'mode'=$3::text
      and data->>'resetEpoch'=($4::bigint)::text
      and ($5::bigint=0 or ts>=to_timestamp($5::double precision/1000.0))
      and ($6::bigint=0 or ts<=to_timestamp($6::double precision/1000.0))
      order by id desc limit $7::int`,eventArgs);
    return {version:'PR3-P0-DURABLE-DECISIONS',available:true,scope:{systemName:args[0],ownerId:args[1],mode:args[2],resetEpoch:args[3]},
      truncated:{watches:w.rowCount===lim,seats:seats.rowCount===Math.min(160,lim*3),events:events.rowCount===lim},
      watches:w.rows.map(r=>({id:r.id,parentId:r.parent_entry_id,ticker:r.ticker,eventTicker:r.event_ticker,
        status:r.status,revision:Number(r.revision),link:r.link==='true',qualified:r.qualified==='true',
        reason:r.reason,lastAskCents:r.last_ask==null?null:Number(r.last_ask),
        lastBidCents:r.last_bid==null?null:Number(r.last_bid),lastQuoteAtMs:Number(r.last_quote_ms||0),
        armedAtMs:Number(r.armed_ms||0),maximumSeats:Number(r.maximum_seats||0),
        parentExitCents:Number(r.parent_exit_cents||0),originalEntryCents:Number(r.original_entry_cents||0),
        lastScanMs:Number(r.last_scan_ms||0),updatedAtMs:Number(r.updated_at_ms||0)})),
      seats:seats.rows.map(r=>({watchId:r.watch_id,seat:Number(r.seat),positionId:r.position_id,
        status:r.status,positionStatus:r.position_status,hasBrokerClientOrder:r.has_broker_client_order,
        hasBrokerReceipt:r.has_broker_receipt,openedAtMs:Number(r.opened_at_ms||0),closedAtMs:Number(r.closed_at_ms||0)})),
      events:events.rows.map(r=>({id:Number(r.id),at:r.ts,event:r.event,level:r.level,
        parentId:r.parent_id,watchId:r.watch_id,ticker:r.ticker,reason:r.reason,
        depthReason:r.depth_reason||null,
        availableAtLimitCount:r.available_at_limit_count==null?null:Number(r.available_at_limit_count),
        plannedAvailableAtLimitCount:r.planned_available_at_limit_count==null?null:Number(r.planned_available_at_limit_count),
        previouslyConsumedCount:r.previously_consumed_count==null?null:Number(r.previously_consumed_count),
        requestedCount:r.requested_count==null?null:Number(r.requested_count),
        seat:r.seat==null?null:Number(r.seat),seatsOpened:r.seats_opened==null?null:Number(r.seats_opened)}))};
  }


  async starlightShadowSeats(scope,parentId){
    const r=await this.pool.query(`select * from sag_entries where system_name=$1 and owner_id=$2
      and mode=$3 and shadow_epoch=$4 and concept_name='Crash Recovery Hunter'
      and source_trade_id=$5 and execution_class='SHADOW_SAINT'
      and entry_config#>>'{starlightShadow,version}'='APS2-VIRTUAL-STARLIGHT-V1'
      order by (entry_config#>>'{starlightShadow,seat}')::int,id`,
      [scope.systemName,scope.ownerId,scope.mode,Number(scope.resetEpoch??scope.resetTimestampMs??0),String(parentId)]);
    return r.rows.map(rowEntry);
  }

  async lightningParentById(id){
    const r=await this.pool.query(`select e.*,to_jsonb(a) as lp_continuation,to_jsonb(o) as lp_observation
      from sag_entries e left join sag_lp_continuation_v5 a on a.parent_entry_id=e.id
      left join sag_lp_v5_observations o on o.parent_entry_id=e.id where e.id=$1`,[String(id)]);
    return r.rows[0]?rowEntry(r.rows[0]):null;
  }
  async lightningMonitorParents(settings,{limit=64}={}){
    const lim=Math.max(1,Math.min(128,Math.floor(Number(limit)||64)));
    const r=await this.pool.query(`select p.*,to_jsonb(a) as lp_continuation,to_jsonb(o) as lp_observation
      from sag_lp_continuation_v5 a join sag_entries p on p.id=a.parent_entry_id
      left join sag_lp_v5_observations o on o.parent_entry_id=p.id
      where a.system_name=$1 and a.owner_id=$2 and a.mode=$3 and a.reset_epoch=$4
      and a.state in ('OPEN','AWAITING_EXIT','CLOSED_PROFIT')
      and (p.status in ('open','exit_pending','entry_pending','pending_recovery') or a.state='CLOSED_PROFIT')
      order by a.last_polled_at_ms,a.parent_entry_id limit $5`,
      [settings.systemName,settings.ownerId,settings.mode,Number(settings.resetTimestampMs||0),lim]);
    return r.rows.map(rowEntry);
  }
  async touchLightningMonitorParents(settings,ids){
    if(!ids.length)return;
    await this.pool.query(`update sag_lp_continuation_v5 set last_polled_at_ms=$6
      where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4 and parent_entry_id=any($5::text[])`,
      [settings.systemName,settings.ownerId,settings.mode,Number(settings.resetTimestampMs||0),ids.map(String),Date.now()]);
  }
  async terminateLightningMonitor(parent,reason){
    const a=parent?.lpContinuation;if(!a)return false;
    const r=await this.pool.query(`update sag_lp_continuation_v5 set state='MARKET_TERMINAL',terminal_reason=$7,
      revision=revision+1,updated_at_ms=$8 where parent_entry_id=$1 and system_name=$2 and owner_id=$3
      and mode=$4 and reset_epoch=$5 and revision=$6 and state not in ('REVOKED','MARKET_TERMINAL')`,
      [parent.id,a.systemName,a.ownerId,a.mode,a.resetTimestampMs,a.revision,String(reason),Date.now()]);
    return r.rowCount===1;
  }
  async lightningContinuationDiagnostic(settings,{limit=64}={}){
    const scope=[settings.systemName,settings.ownerId,settings.mode,Number(settings.resetTimestampMs||0)];
    const summary=await this.pool.query(`select state,count(*)::int as count from sag_lp_continuation_v5
      where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4 group by state`,scope);
    const rows=await this.pool.query(`select * from sag_lp_continuation_v5 where system_name=$1 and owner_id=$2
      and mode=$3 and reset_epoch=$4 order by updated_at_ms desc,parent_entry_id limit $5`,[...scope,Math.max(1,Math.min(128,limit))]);
    return {version:LP_CONTINUATION_VERSION,summary:summary.rows,rows:rows.rows.map(mapLightningAuthority),limit};
  }

  // Financial-only coherent reader. No order, position or settings writes.
  async executionPerformanceSnapshot(systemName,{ownerId=null,mode=null,resetTimestampMs=0,reportingStartMs=0,limit=150,simFeeCents=0}={}){
    const client=await this.pool.connect();
    const args=[String(systemName),ownerId==null?null:String(ownerId),mode==null?null:String(mode),Math.max(0,Number(resetTimestampMs)||0,Number(reportingStartMs)||0),EXECUTION_ATTACKS];
    const scope=`system_name=$1 and ($2::text is null or owner_id=$2) and ($3::text is null or mode=$3) and not archived and ${CAPITAL_SQL}`;
    const closedFinancial=`status='closed' and count>0 and not (${UNRESOLVED_FUNDED_SQL})`;
    try{
      await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
      await client.query("set local statement_timeout='5000ms'");
      const groups=await client.query(`select concept_name,
        count(*) filter(where ${ACTUAL_OPEN_SQL})::int as open,
        count(*) filter(where status='entry_pending' and not (${ACTUAL_OPEN_SQL}))::int as pending,
        count(*) filter(where status='entry_pending' and mode='LIVE' and not (${ACTUAL_OPEN_SQL})
          and coalesce(entry_order_id,'')=''
          and coalesce(entry_config#>>'{entryFillProof,authoritative}','false')<>'true')::int as unverified_buy_intents,
        count(*) filter(where ${UNVALUED_LIVE_PENDING_SQL})::int as unvalued_live_pending,
        count(*) filter(where ${closedFinancial})::int as closed,
        count(*) filter(where status='closed' and (${UNRESOLVED_FUNDED_SQL}))::int as unresolved_closed,
        count(*) filter(where ${closedFinancial} and pnl_cents>0)::int as wins,
        count(*) filter(where ${closedFinancial} and pnl_cents<0)::int as losses,
        count(*) filter(where ${closedFinancial} and pnl_cents=0)::int as scratches,
        count(*) filter(where (${closedFinancial}) or (${ACTUAL_OPEN_SQL}))::int as total,
        coalesce(avg(entry_price_cents) filter(where (${closedFinancial}) or (${ACTUAL_OPEN_SQL})),0) as avg_entry_cents,
        coalesce(sum(pnl_cents) filter(where ${closedFinancial}),0) as closed_realized_cents,
        coalesce(sum(pnl_cents) filter(where ${ACTUAL_OPEN_SQL}),0) as partial_realized_cents,
        coalesce(sum(coalesce(entry_fee_cents,0)+coalesce(exit_fee_cents,0)) filter(where (${closedFinancial}) or (${ACTUAL_OPEN_SQL})),0) as known_fees_cents
        from sag_entries where ${scope} and (opened_at_ms >= $4 or (${ACTUAL_OPEN_SQL}) or (${UNVALUED_LIVE_PENDING_SQL}))
          and concept_name=any($5::text[]) group by concept_name`,args);
      const bounds=`with bounds as (select ${['day','week','month','year'].map(k=>`(extract(epoch from (date_trunc('${k}',now() at time zone 'Europe/Madrid') at time zone 'Europe/Madrid'))*1000)::bigint as ${k}_ms`).join(',')})`;
      const periodScope=`e.system_name=$1 and ($2::text is null or e.owner_id=$2) and ($3::text is null or e.mode=$3) and not e.archived
        and e.opened_at_ms>=$4 and e.concept_name=any($5::text[]) and coalesce(e.execution_class,'CAPITAL')<>'SHADOW_SAINT'
        and coalesce(e.entry_config->>'executionClass','CAPITAL')<>'SHADOW_SAINT'`;
      const periods=await client.query(`${bounds} select e.concept_name,
        ${['day','week','month','year'].map(k=>`coalesce(sum(j.amount_cents) filter(where j.earliest_ms>=greatest($4,b.${k}_ms)),0) as ${k}_realized_cents,
        count(*) filter(where j.amount_cents<>0 and j.earliest_ms<greatest($4,b.${k}_ms) and j.latest_ms>=greatest($4,b.${k}_ms))::int as ${k}_unknown`).join(',')}
        from sag_entries e join sag_execution_realizations_v3 j on j.entry_id=e.id cross join bounds b
        where ${periodScope} and not (${unresolvedFundedSql('e')}) group by e.concept_name`,args);
      const integrity=await client.query(`select e.id from sag_entries e left join sag_execution_realizations_v3 j on j.entry_id=e.id
        where ${periodScope} group by e.id,e.pnl_cents having abs(coalesce(sum(j.amount_cents),0)-e.pnl_cents)>0.000001 limit 1`,args);
      if(integrity.rows.length)throw new Error('execution_realization_journal_does_not_reconcile');
      const opens=await client.query(`select ${this.dashboardEntryProjectionSql()} from sag_entries
        where ${scope} and status in ('open','exit_pending','entry_pending','pending_recovery') order by opened_at_ms,id`,args.slice(0,3));
      // At most seven summary rows, regardless of unresolved historical volume.
      // Preserve known fees/partial economics separately from an unknown final result.
      // Keep historical unresolved economic closures outside the active
      // dashboard session, but never certify a complete current valuation
      // while an older authenticated broker-orphan exposure remains active.
      // Same bounded query, snapshot transaction, owner and execution scope;
      // no backfilled P/L or guessed settlement timestamps.
      const unresolved=await client.query(`${bounds} select concept_name,
        count(*) filter(where opened_at_ms >= $4)::int as unreconciled,
        count(*) filter(where status='reconciliation_orphaned' and remaining_count>0)::int as unvalued_reconciliation_orphans,
        coalesce(sum(pnl_cents) filter(where opened_at_ms >= $4),0) as known_realized_cents,
        coalesce(sum(coalesce(entry_fee_cents,0)+coalesce(exit_fee_cents,0)) filter(where opened_at_ms >= $4),0) as known_fees_cents,
        ${['day','week','month','year'].map(k=>`count(*) filter(where opened_at_ms >= $4 and coalesce(closed_at_ms,(extract(epoch from now())*1000)::bigint)>=b.${k}_ms)::int as ${k}_unknown`).join(',')}
        from sag_entries cross join bounds b where ${scope} and concept_name=any($5::text[])
          and (opened_at_ms >= $4 or (status='reconciliation_orphaned' and remaining_count>0))
          and (${UNRESOLVED_FUNDED_SQL}) group by concept_name`,args);
      const closed=await client.query(`select ${this.dashboardEntryProjectionSql()} from sag_entries
        where ${scope} and opened_at_ms>=$4 and concept_name=any($5::text[]) and status='closed' and count>0
        order by closed_at_ms desc nulls last,id limit $6`,[...args.slice(0,4),['Lightning Plasma','Athena Exclamation',...R17_GOLDEN_CAPITAL_CONCEPTS],Math.max(1,Math.min(5000,Number(limit)||150))]);
      const greatHornClosed=await client.query(`select ${this.dashboardEntryProjectionSql()} from sag_entries
        where ${scope} and opened_at_ms>=$4 and concept_name='Great Horn Recovery' and status='closed' and count>0
        order by closed_at_ms desc nulls last,id limit $5`,[...args.slice(0,4),Math.max(1,Math.min(5000,Number(limit)||150))]);
      const crystalWallClosed=await client.query(`select ${this.dashboardEntryProjectionSql()} from sag_entries
        where ${scope} and opened_at_ms>=$4 and concept_name='Crystal Wall Recovery' and status='closed' and count>0
        order by closed_at_ms desc nulls last,id limit $5`,[...args.slice(0,4),Math.max(1,Math.min(5000,Number(limit)||150))]);
      const megawaveClosed=await client.query(`select ${this.dashboardEntryProjectionSql()} from sag_entries
        where ${scope} and opened_at_ms>=$4 and concept_name=any($5::text[]) and status='closed' and count>0
        order by closed_at_ms desc nulls last,id limit $6`,[...args.slice(0,4),
        ['Sagittarius Arrow Recovery','Scarlet Needle Recovery','Pegasus Ryu Sei Ken Recovery'],
        Math.max(1,Math.min(5000,Number(limit)||150))]);
      const legacyClosed=await client.query(`select ${this.dashboardEntryProjectionSql()} from sag_entries
        where ${scope} and opened_at_ms>=$4 and concept_name=any($5::text[]) and status='closed' and count>0
        order by closed_at_ms desc nulls last,id limit $6`,[...args.slice(0,4),['Crash Recovery Hunter'],Math.max(1,Math.min(5000,Number(limit)||150))]);
      const account=await client.query(`select case when count(*) filter(where ${UNRESOLVED_FUNDED_SQL})=0
          then coalesce(sum(pnl_cents),0) else null end as realized_cents,
        coalesce(sum(pnl_cents),0) as known_realized_cents,
        count(*) filter(where ${UNRESOLVED_FUNDED_SQL})::int as unreconciled,
        coalesce(sum(entry_price_cents*greatest(0,remaining_count)+case when count>0
          then (coalesce(entry_fee_cents,$5::double precision*count))*greatest(0,remaining_count)/count else 0 end)
          filter(where status in ('open','entry_pending','exit_pending','pending_recovery')),0) as reserved_cents
        from sag_entries where ${scope} and concept_name=any($4::text[])`,[...args.slice(0,3),PORTFOLIO_CONCEPT_NAMES,Math.max(0,Number(simFeeCents)||0)]);
      await client.query('COMMIT');
      return {reportingVersion:EXECUTION_REPORT_VERSION,aggregates:groups.rows,periods:periods.rows,openRows:opens.rows.map(rowEntry),unresolvedAggregates:unresolved.rows,
        closedRows:closed.rows.map(rowEntry),greatHornClosedRows:greatHornClosed.rows.map(rowEntry),crystalWallClosedRows:crystalWallClosed.rows.map(rowEntry),legacyClosedRows:legacyClosed.rows.map(rowEntry),megawaveClosedRows:megawaveClosed.rows.map(rowEntry),account:account.rows[0]||{},asOfMs:Date.now()};
    }catch(error){try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }

  async upsertOpportunityEpisode(e={}){
    const now=Number(e.updatedAtMs||Date.now());
    const id=String(e.id||'').trim();
    if(!id)throw new Error('opportunity episode id required');
    await this.pool.query(`insert into sag_opportunity_episodes_v1(
      id,system_name,source_release,cohort_id,ticker,event_ticker,side,sport,bolt_at_ms,bolt_snapshot,athena_decision,fire_command,attack_selected,entry_id,entry_at_ms,outcome,outcome_label,tracking_complete,updated_at_ms
    ) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
    on conflict(id) do update set
      athena_decision=excluded.athena_decision,fire_command=excluded.fire_command,attack_selected=excluded.attack_selected,entry_id=excluded.entry_id,entry_at_ms=excluded.entry_at_ms,
      outcome=excluded.outcome,outcome_label=excluded.outcome_label,tracking_complete=excluded.tracking_complete,updated_at_ms=excluded.updated_at_ms`,[
      id,String(e.systemName||'SAGITTARIUS'),String(e.sourceRelease||''),String(e.cohortId||''),String(e.ticker||''),e.eventTicker?String(e.eventTicker):null,
      String(e.side||'YES'),String(e.sport||'Unknown'),Number(e.boltAtMs||Date.now()),e.boltSnapshot||{},e.athenaDecision||{},e.fireCommand||{},e.attackSelected||null,e.entryId||null,e.entryAtMs==null?null:Number(e.entryAtMs),e.outcome||{},e.outcomeLabel||null,e.trackingComplete===true,now
    ]);
    return id;
  }
  async opportunityEpisode(id){
    const r=await this.pool.query('select * from sag_opportunity_episodes_v1 where id=$1',[String(id)]);
    return r.rows[0]?this.mapOpportunityEpisode(r.rows[0]):null;
  }
  mapOpportunityEpisode(r){
    return {id:r.id,systemName:r.system_name,sourceRelease:r.source_release,cohortId:r.cohort_id||'',ticker:r.ticker,eventTicker:r.event_ticker,side:r.side,sport:r.sport,boltAtMs:n(r.bolt_at_ms),boltSnapshot:r.bolt_snapshot||{},athenaDecision:r.athena_decision||{},fireCommand:r.fire_command||{},attackSelected:r.attack_selected,entryId:r.entry_id,entryAtMs:r.entry_at_ms==null?null:n(r.entry_at_ms),outcome:r.outcome||{},outcomeLabel:r.outcome_label,trackingComplete:Boolean(r.tracking_complete),updatedAtMs:n(r.updated_at_ms)};
  }
  async opportunityEpisodes(systemName,{limit=5000,trackingComplete=null,sinceMs=null}={}){
    const params=[String(systemName)];let where='where system_name=$1';
    if(trackingComplete!=null){params.push(Boolean(trackingComplete));where+=` and tracking_complete=$${params.length}`;}
    if(sinceMs!=null){params.push(Number(sinceMs)||0);where+=` and bolt_at_ms >= $${params.length}`;}
    params.push(Math.max(1,Math.min(20_000,Math.floor(Number(limit)||5000))));
    const r=await this.pool.query(`select * from sag_opportunity_episodes_v1 ${where} order by bolt_at_ms desc limit $${params.length}`,params);
    return r.rows.map(x=>this.mapOpportunityEpisode(x));
  }
  // R54/RGM3: Athena C2 training readers project only the fields that feed the
  // economic profile compiler. Large entry_config / Bolt / outcome JSON blobs
  // remain durable in PostgreSQL and are never hydrated into the trading
  // process merely to rebuild compact historical evidence.
  async athenaEconomicOpportunityEpisodes(systemName,{limit=20000}={}){
    const lim=Math.max(1,Math.min(20_000,Math.floor(Number(limit)||20_000)));
    const r=await this.pool.query(`select
      id,source_release,cohort_id,sport,tracking_complete,attack_selected,entry_id,
      fire_command->>'selectedAttack' as fire_selected_attack,
      fire_command->>'entryPriceCents' as fire_entry_price_cents,
      fire_command->>'stakeCents' as fire_stake_cents,
      fire_command#>>'{economicTarget,netPerOriginalContractCents}' as fire_target_net_per_contract_cents,
      fire_command#>>'{survivalCertificate,status}' as arayashiki_status,
      fire_command#>>'{survivalCertificate,version}' as arayashiki_version,
      fire_command#>>'{survivalCertificate,policyRevision}' as arayashiki_policy_revision,
      outcome->>'realizedPnlCents' as outcome_realized_pnl_cents,
      outcome->>'maeCents' as outcome_mae_cents,
      outcome->>'closeReason' as outcome_close_reason,
      outcome_label,
      bolt_snapshot#>>'{features,sport}' as bolt_sport,
      bolt_snapshot#>>'{features,cosmoSources,0}' as bolt_source_feeder,
      bolt_snapshot#>>'{features,gameMinutes}' as bolt_game_minutes,
      bolt_snapshot#>>'{features,askCents}' as bolt_ask_cents
      from sag_opportunity_episodes_v1
      where system_name=$1 and tracking_complete=true
      order by bolt_at_ms desc limit $2`,[String(systemName),lim]);
    return r.rows.map((x)=>({
      id:x.id,sourceRelease:x.source_release||'',cohortId:x.cohort_id||'',sport:x.sport||'Unknown',trackingComplete:Boolean(x.tracking_complete),
      attackSelected:x.attack_selected,entryId:x.entry_id,outcomeLabel:x.outcome_label,
      fireCommand:{selectedAttack:x.fire_selected_attack||null,entryPriceCents:x.fire_entry_price_cents,stakeCents:x.fire_stake_cents,economicTarget:{netPerOriginalContractCents:x.fire_target_net_per_contract_cents},survivalCertificate:x.arayashiki_status?{status:x.arayashiki_status,version:x.arayashiki_version||null,policyRevision:x.arayashiki_policy_revision||null}:null},
      outcome:{realizedPnlCents:x.outcome_realized_pnl_cents,maeCents:x.outcome_mae_cents,closeReason:x.outcome_close_reason||null},
      boltSnapshot:{features:{sport:x.bolt_sport||null,cosmoSources:x.bolt_source_feeder?[x.bolt_source_feeder]:[],gameMinutes:x.bolt_game_minutes,askCents:x.bolt_ask_cents}},
    }));
  }
  async opportunitySummary(systemName){
    const r=await this.pool.query(`select
      count(*)::int as total,
      count(*) filter(where coalesce((athena_decision->>'decision'),'')='FIRE')::int as fire,
      count(*) filter(where coalesce((athena_decision->>'decision'),'')='WATCH')::int as watch,
      count(*) filter(where coalesce((athena_decision->>'decision'),'')='REJECT')::int as reject,
      count(*) filter(where coalesce((athena_decision->>'decision'),'')='EXPIRED')::int as expired,
      count(*) filter(where outcome_label='CLEAN_BOLT')::int as clean,
      count(*) filter(where outcome_label='TOXIC_LATE_BOLT')::int as toxic_late,
      count(*) filter(where outcome_label='FALSE_BOLT')::int as false_bolt,
      count(*) filter(where outcome_label='EXPIRED_NO_IMPULSE')::int as expired_no_impulse,
      count(*) filter(where tracking_complete=true)::int as complete,
      count(*) filter(where tracking_complete=false)::int as incomplete
      from sag_opportunity_episodes_v1 where system_name=$1`,[String(systemName)]);
    const x=r.rows[0]||{};return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,Number(v)||0]));
  }

  async reserveLightningPlasmaRay({systemName,fieldId,eventTicker,boltId,stakeCents,fieldBudgetCents,maxRays,expiresAtMs}){
    const client=await this.pool.connect();const now=Date.now();
    try{
      await client.query('begin');
      await client.query('select pg_advisory_xact_lock(hashtextextended($1,0))',[`${systemName}|athena-plasma-field|${fieldId}`]);
      await client.query('delete from sag_lightning_plasma_reservations_v1 where system_name=$1 and expires_at_ms < $2',[String(systemName),now]);
      const r=await client.query('select count(*)::int as rays,coalesce(sum(stake_cents),0)::double precision as stake from sag_lightning_plasma_reservations_v1 where system_name=$1 and field_id=$2',[String(systemName),String(fieldId)]);
      const rays=Number(r.rows?.[0]?.rays||0),stake=Number(r.rows?.[0]?.stake||0),ray=Math.max(0,Number(stakeCents)||0),budget=Math.max(0,Number(fieldBudgetCents)||0),limit=Math.max(1,Math.floor(Number(maxRays)||1));
      if(rays>=limit||stake+ray>budget+1e-9){await client.query('rollback');return{ok:false,reason:rays>=limit?'max_rays':'field_budget',rays,stakeCents:stake};}
      try{
        await client.query('insert into sag_lightning_plasma_reservations_v1(system_name,field_id,event_ticker,bolt_id,stake_cents,reserved_at_ms,expires_at_ms) values($1,$2,$3,$4,$5,$6,$7)',[String(systemName),String(fieldId),String(eventTicker),String(boltId),ray,now,Number(expiresAtMs||now+5000)]);
      }catch(e){
        if(String(e?.code||'')==='23505'){await client.query('rollback');return{ok:false,reason:'duplicate_event_or_bolt',rays,stakeCents:stake};}
        throw e;
      }
      await client.query('commit');return{ok:true,rayIndex:rays+1,reservedStakeCents:stake+ray};
    }catch(e){try{await client.query('rollback');}catch{}throw e;}finally{client.release();}
  }
  async linkLightningPlasmaReservation({systemName,fieldId,boltId,entryId}){
    await this.pool.query('update sag_lightning_plasma_reservations_v1 set entry_id=$4 where system_name=$1 and field_id=$2 and bolt_id=$3',[String(systemName),String(fieldId),String(boltId),entryId?String(entryId):null]);
  }

  get shadowStore(){return this._shadowStore||(this._shadowStore=new ShadowStore(this,rowEntry));}
  get goldenSaintStore(){return this._goldenSaintStore||(this._goldenSaintStore=new GoldenSaintRepository({pool:this.pool,shadowStore:this.shadowStore,entryMapper:rowEntry,entryWriter:async(e,c)=>{AUTHORIZED_GOLDEN_SAINT_INSERTS.add(c);try{return await this.insertEntry(e,c);}finally{AUTHORIZED_GOLDEN_SAINT_INSERTS.delete(c);}},simCashCalculator:(...args)=>this.simulationCashAggregate(...args)}));}
  captureShadowScope(s){return this.shadowStore.captureScope(s);}
  insertShadowEntry(e,scope,options){return this.shadowStore.insert(e,scope,options);}
  insertAthenaShadowBatch(entries,scope,options){return this.shadowStore.insertAthenaBatch(entries,scope,options);}
  openShadowEntriesPage(scope,options){return this.shadowStore.openPage(scope,options);}
  commitShadowEvaluation(e,observation,evaluation,scope,options){return this.shadowStore.commit(e,observation,evaluation,scope,options);}
  recordShadowWait(e,scope,reason,options){return this.shadowStore.wait(e,scope,reason,options);}
  verifiedShadowStop(parentId,scope){return this.shadowStore.authorization(parentId,scope);}
  pendingShadowStops(scope,options){return this.shadowStore.pending(scope,options);}
  markShadowStopDelivered(id,hash,scope){return this.shadowStore.delivered(id,hash,scope);}
  shadowDiagnostics(scope,options){return this.shadowStore.diagnosticRows(scope,options);}
  shadowSummary(scope){return this.shadowStore.summary(scope);}
  shadowProofDiagnostic(parentId,scope){return this.shadowStore.proofDiagnostic(parentId,scope);}
  async shadowTickerEntries(scope,ticker){
    const r=await this.pool.query(`select * from sag_entries where system_name=$1 and owner_id=$2 and mode=$3
      and shadow_epoch=$4 and (execution_class='SHADOW_SAINT' or (execution_class='CAPITAL' and concept_name='Athena Exclamation' and entry_config#>>'{athenaCapital,version}'='R45-ATHENA-CAPITAL-V1')) and ticker=$5 and archived=false
      and status in ('open','entry_pending','exit_pending','pending_recovery')`,
      [scope.systemName,scope.ownerId,scope.mode,scope.resetEpoch,ticker]);return r.rows.map(rowEntry);
  }
  async shadowEventPolicySnapshot(scope,eventTicker){
    const r=await this.pool.query(`select concept_name,count(*) filter(where status in ('open','entry_pending','exit_pending','pending_recovery'))::int as active,
      max(opened_at_ms) filter(where status<>'rejected') as latest from sag_entries
      where system_name=$1 and owner_id=$2 and mode=$3 and shadow_epoch=$4 and (execution_class='SHADOW_SAINT' or (execution_class='CAPITAL' and concept_name='Athena Exclamation' and entry_config#>>'{athenaCapital,version}'='R45-ATHENA-CAPITAL-V1'))
      and coalesce(nullif(event_ticker,''),ticker)=$5 and archived=false group by concept_name`,
      [scope.systemName,scope.ownerId,scope.mode,scope.resetEpoch,eventTicker]);
    return {activeEntries:r.rows.reduce((a,x)=>a+Number(x.active||0),0),
      latestHunterEntryMs:r.rows.reduce((a,x)=>Math.max(a,Number(x.latest||0)),0),
      latestByConcept:Object.fromEntries(r.rows.map(x=>[x.concept_name,Number(x.latest||0)]))};
  }

  async close(){ await Promise.allSettled([this.pool.end(),this.lockPool.end(),this.cosmoReportPool.end()]); }
  async loadSettings(defaults,{preserveRuntimeArm=false}={}){
    const r=await this.pool.query("select value from sag_settings where key='runtime'");
    const raw=r.rows[0]?.value||{},clean=sanitizeRuntimeSettings(raw,defaults);
    // Startup callers remain disarmed by default. Only readback of an already
    // authorized runtime commit may retain its persisted LIVE admission flag.
    if(!preserveRuntimeArm)clean.liveArmed=false;
    clean.liveOwnerAuthorized=raw.liveOwnerAuthorized===true;
    return clean;
  }
  // MW-R25: a single PostgreSQL transaction serializes the committed card and
  // its band-change audit. The monotonic revision is stored independently of
  // the sanitized operator configuration; a UI draft is not a saved setting.
  async loadSettingsRevision(){
    const r=await this.pool.query("select value from sag_settings where key='runtime_commit_revision'");
    return Number(r.rows?.[0]?.value?.revision||0);
  }
  async saveSettings(settings){
    const clean=sanitizeRuntimeSettings(settings);
    // sanitizeRuntimeSettings intentionally disarms on LOAD. Applying that boot
    // policy to a verified runtime SAVE made LIVE admission permanently false
    // in PostgreSQL, even after successful operator/health authorization.
    // The settings PATCH route cannot write mode/liveArmed; only the serialized
    // internal mode/rearm controls supply this flag after their safety checks.
    clean.liveArmed=clean.mode==='LIVE'&&settings.liveArmed===true;
    clean.liveOwnerAuthorized=settings.liveOwnerAuthorized===true;
    const client=await this.pool.connect();let inTx=false;
    try{
      await client.query('BEGIN');inTx=true;
      // Also serializes the first-ever save, where SELECT FOR UPDATE of the
      // missing runtime row would otherwise protect nothing.
      await client.query('select pg_advisory_xact_lock(hashtextextended($1,0))',['MW-R25-SAVED-RUNTIME-CARD']);
      const previous=await client.query("select value from sag_settings where key='runtime' for update");
      const prior=previous.rows?.[0]?.value||{};
      // A stale process/control writer must never restore an older execution
      // epoch after an atomic reset. Validate under the same admission lock.
      if(prior.systemName===clean.systemName&&prior.ownerId===clean.ownerId
        &&Number(clean.resetTimestampMs||0)<Number(prior.resetTimestampMs||0)){
        const error=new Error('runtime_settings_stale_reset_epoch');
        error.code='RUNTIME_SETTINGS_STALE_RESET_EPOCH';throw error;
      }
      const revisionQuery=await client.query("select value from sag_settings where key='runtime_commit_revision' for update");
      const revision=Math.max(0,Math.trunc(Number(revisionQuery.rows?.[0]?.value?.revision||0)))+1;
      if(!Number.isSafeInteger(revision))throw new Error('runtime_settings_revision_overflow');
      const changedAtMs=Date.now();
      await client.query("insert into sag_settings(key,value) values('runtime',$1) on conflict(key) do update set value=excluded.value,updated_at=now()",[clean]);
      await client.query("insert into sag_settings(key,value) values('runtime_commit_revision',$1) on conflict(key) do update set value=excluded.value,updated_at=now()",[{revision,changedAtMs}]);
      const fields=['crashRecoveryMinEntryCents','crashRecoveryMaxEntryCents'];
      if(fields.some(k=>Number(prior[k])!==Number(clean[k]))){
        await client.query(`insert into sag_audit(level,event,data) values('info','starlight_price_band_settings_committed',$1::jsonb)`,[
          JSON.stringify({version:'MW-R25-ATOMIC-SETTINGS-HISTORY',atMs:changedAtMs,revision,
            systemName:String(clean.systemName||''),ownerId:String(clean.ownerId||''),mode:String(clean.mode||''),resetEpoch:Number(clean.resetTimestampMs||0),
            previous:{minEntryCents:prior.crashRecoveryMinEntryCents??null,maxEntryCents:prior.crashRecoveryMaxEntryCents??null},
            effective:{minEntryCents:clean.crashRecoveryMinEntryCents,maxEntryCents:clean.crashRecoveryMaxEntryCents},
            note:'exact database-settings transition, not an uncommitted browser edit'})
        ]);
      }
      await client.query('COMMIT');inTx=false;
      return {revision,changedAtMs};
    }catch(error){if(inTx)try{await client.query('ROLLBACK');}catch(rollbackError){error.rollbackError=String(rollbackError?.message||rollbackError);}throw error;
    }finally{client.release();}
  }
  async loadSoulLedger(){const r=await this.pool.query("select value from sag_settings where key='athena_soul'");return r.rows[0]?.value||null;}
  async saveSoulLedger(value){await this.pool.query("insert into sag_settings(key,value) values('athena_soul',$1) on conflict(key) do update set value=excluded.value,updated_at=now()",[value||{}]);}
  async saveDeploymentConfig(value){await this.pool.query("insert into sag_settings(key,value) values('deployment',$1) on conflict(key) do update set value=excluded.value,updated_at=now()",[value]);}

  async upsertAthenaExclamationVote(v){
    await this.pool.query(`
      insert into sag_athena_exclamation_votes_v1(system_name,ticker,event_ticker,concept_name,first_qualified_at_ms,last_qualified_at_ms,refresh_count,price_cents,bid_cents,source_feeder,source_trade_id,game_minutes,snapshot)
      values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
      on conflict(system_name,ticker,concept_name) do update set
        event_ticker=case when excluded.last_qualified_at_ms >= sag_athena_exclamation_votes_v1.last_qualified_at_ms then excluded.event_ticker else sag_athena_exclamation_votes_v1.event_ticker end,
        first_qualified_at_ms=least(sag_athena_exclamation_votes_v1.first_qualified_at_ms,excluded.first_qualified_at_ms),
        last_qualified_at_ms=greatest(sag_athena_exclamation_votes_v1.last_qualified_at_ms,excluded.last_qualified_at_ms),
        refresh_count=sag_athena_exclamation_votes_v1.refresh_count+1,
        price_cents=case when excluded.last_qualified_at_ms >= sag_athena_exclamation_votes_v1.last_qualified_at_ms then excluded.price_cents else sag_athena_exclamation_votes_v1.price_cents end,
        bid_cents=case when excluded.last_qualified_at_ms >= sag_athena_exclamation_votes_v1.last_qualified_at_ms then excluded.bid_cents else sag_athena_exclamation_votes_v1.bid_cents end,
        source_feeder=case when excluded.last_qualified_at_ms >= sag_athena_exclamation_votes_v1.last_qualified_at_ms then excluded.source_feeder else sag_athena_exclamation_votes_v1.source_feeder end,
        source_trade_id=case when excluded.last_qualified_at_ms >= sag_athena_exclamation_votes_v1.last_qualified_at_ms then excluded.source_trade_id else sag_athena_exclamation_votes_v1.source_trade_id end,
        game_minutes=case when excluded.last_qualified_at_ms >= sag_athena_exclamation_votes_v1.last_qualified_at_ms then excluded.game_minutes else sag_athena_exclamation_votes_v1.game_minutes end,
        snapshot=case when excluded.last_qualified_at_ms >= sag_athena_exclamation_votes_v1.last_qualified_at_ms then excluded.snapshot else sag_athena_exclamation_votes_v1.snapshot end`,[
      v.systemName,v.ticker,v.eventTicker,v.conceptName,v.firstQualifiedAtMs,v.lastQualifiedAtMs,v.refreshCount||0,
      Math.round(Number(v.priceCents||0)),Math.round(Number(v.bidCents||0)),v.sourceFeeder||null,v.sourceTradeId||null,
      v.gameMinutes==null?null:Number(v.gameMinutes),v.snapshot||{}
    ]);
  }
  async recentAthenaExclamationVotes(systemName,sinceMs=0){
    const r=await this.pool.query(`select * from sag_athena_exclamation_votes_v1 where system_name=$1 and last_qualified_at_ms >= $2 order by last_qualified_at_ms asc`,[systemName,sinceMs]);
    return r.rows.map(x=>({systemName:x.system_name,ticker:x.ticker,eventTicker:x.event_ticker,conceptName:x.concept_name,firstQualifiedAtMs:n(x.first_qualified_at_ms),lastQualifiedAtMs:n(x.last_qualified_at_ms),refreshCount:n(x.refresh_count),priceCents:n(x.price_cents),bidCents:n(x.bid_cents),sourceFeeder:x.source_feeder,sourceTradeId:x.source_trade_id,gameMinutes:x.game_minutes==null?null:n(x.game_minutes),snapshot:x.snapshot||{}}));
  }
  async athenaExclamationVotesByTicker(systemName,ticker,sinceMs=0){
    const r=await this.pool.query(`select * from sag_athena_exclamation_votes_v1 where system_name=$1 and ticker=$2 and last_qualified_at_ms >= $3 order by last_qualified_at_ms asc`,[systemName,ticker,sinceMs]);
    return r.rows.map(x=>({systemName:x.system_name,ticker:x.ticker,eventTicker:x.event_ticker,conceptName:x.concept_name,firstQualifiedAtMs:n(x.first_qualified_at_ms),lastQualifiedAtMs:n(x.last_qualified_at_ms),refreshCount:n(x.refresh_count),priceCents:n(x.price_cents),bidCents:n(x.bid_cents),sourceFeeder:x.source_feeder,sourceTradeId:x.source_trade_id,gameMinutes:x.game_minutes==null?null:n(x.game_minutes),snapshot:x.snapshot||{}}));
  }
  async insertAthenaExclamationEvent(e){
    const r=await this.pool.query(`insert into sag_athena_exclamation_events_v1(id,system_name,ticker,event_ticker,status,created_at_ms,first_vote_at_ms,third_vote_at_ms,expires_at_ms,convergence_span_ms,saint_count,saints,combination,review,entry_id,decided_at_ms)
      values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) on conflict(id) do nothing`,[
      e.id,e.systemName,e.ticker,e.eventTicker,e.status,e.createdAtMs,e.firstVoteAtMs,e.thirdVoteAtMs,e.expiresAtMs,e.convergenceSpanMs,e.saintCount,e.saints||[],e.combination||[],e.review||null,e.entryId||null,e.decidedAtMs||null
    ]);
    return (r.rowCount||0)>0;
  }
  async updateAthenaExclamationEvent(id,e){
    await this.pool.query(`update sag_athena_exclamation_events_v1 set status=$2,review=$3,entry_id=$4,decided_at_ms=$5,saint_count=$6,saints=$7,combination=$8 where id=$1`,[id,e.status,e.review||null,e.entryId||null,e.decidedAtMs||null,e.saintCount||0,e.saints||[],e.combination||[]]);
  }
  async recentAthenaExclamationEvents(systemName,sinceMs=0){
    const r=await this.pool.query(`select * from sag_athena_exclamation_events_v1 where system_name=$1 and created_at_ms >= $2 order by created_at_ms asc`,[systemName,sinceMs]);
    return r.rows.map(x=>({id:x.id,systemName:x.system_name,ticker:x.ticker,eventTicker:x.event_ticker,status:x.status,createdAtMs:n(x.created_at_ms),firstVoteAtMs:n(x.first_vote_at_ms),thirdVoteAtMs:n(x.third_vote_at_ms),expiresAtMs:n(x.expires_at_ms),convergenceSpanMs:n(x.convergence_span_ms),saintCount:n(x.saint_count),saints:x.saints||[],combination:x.combination||[],review:x.review||null,entryId:x.entry_id,decidedAtMs:x.decided_at_ms==null?null:n(x.decided_at_ms)}));
  }
  async activeAthenaExclamationEvent(systemName,ticker,nowMs=Date.now()){
    const r=await this.pool.query(`select * from sag_athena_exclamation_events_v1 where system_name=$1 and ticker=$2 and expires_at_ms>$3 order by created_at_ms desc limit 1`,[systemName,ticker,nowMs]);
    const x=r.rows[0];
    return x?{id:x.id,systemName:x.system_name,ticker:x.ticker,eventTicker:x.event_ticker,status:x.status,createdAtMs:n(x.created_at_ms),firstVoteAtMs:n(x.first_vote_at_ms),thirdVoteAtMs:n(x.third_vote_at_ms),expiresAtMs:n(x.expires_at_ms),convergenceSpanMs:n(x.convergence_span_ms),saintCount:n(x.saint_count),saints:x.saints||[],combination:x.combination||[],review:x.review||null,entryId:x.entry_id,decidedAtMs:x.decided_at_ms==null?null:n(x.decided_at_ms)}:null;
  }
  async goldenEyeState(systemName){const r=await this.pool.query('select system_name,state,updated_at_ms from sag_golden_eye_state_v1 where system_name=$1',[systemName]);return r.rows[0]||null;}
  async saveGoldenEyeState(systemName,state){const now=Date.now();await this.pool.query(`insert into sag_golden_eye_state_v1(system_name,state,updated_at_ms) values($1,$2,$3) on conflict(system_name) do update set state=excluded.state,updated_at_ms=excluded.updated_at_ms where excluded.updated_at_ms>=sag_golden_eye_state_v1.updated_at_ms`,[systemName,state||{},now]);}
  async manualCashoutTrainingRows(systemName,{afterMs=0,limit=5000}={}){const r=await this.pool.query("select * from sag_entries where system_name=$1 and status='closed' and close_reason='manual_cashout' and closed_at_ms>$2 order by closed_at_ms asc,id asc limit $3",[systemName,Math.max(0,n(afterMs)),Math.max(1,Math.min(20000,Math.floor(n(limit,5000))))]);return r.rows.map(rowEntry);}
  async saveCredentials(keyId,privateKeyPem){for(const [key,value] of [['kalshi_api_key_id',encryptSecret(keyId)],['kalshi_private_key_pem',encryptSecret(privateKeyPem)]])await this.pool.query('insert into sag_secrets(key,value) values($1,$2) on conflict(key) do update set value=excluded.value,updated_at=now()',[key,value]);}
  async loadCredentials(){try{const r=await this.pool.query("select key,value from sag_secrets where key in ('kalshi_api_key_id','kalshi_private_key_pem')");const m=new Map(r.rows.map(x=>[x.key,x.value]));if(!m.get('kalshi_api_key_id')||!m.get('kalshi_private_key_pem'))return null;return{keyId:decryptSecret(m.get('kalshi_api_key_id')),privateKeyPem:decryptSecret(m.get('kalshi_private_key_pem'))};}catch{return null;}}

  // MW-R25: A durable one-entry-per-event claim. This is the final, atomic
  // admission guard for REGULAR execution attacks, including CI1 and Galactic.
  // A stopped/closed position remains consumed within the current reset epoch.
  // No new reservation state exists: the committed sag_entries row IS the claim.
  // An unfilled, conclusively rejected intent is released by status='rejected';
  // any unresolved LIVE entry_pending/partial fill remains consumed until broker
  // reconciliation can prove there was no fill. Starlight children use their
  // own parent-scoped authority and do not call this method.
  async insertRegularEntryWithEventCap(e, { resetTimestampMs, maxEntriesPerTrade, galacticExplosionEnabled, multiply } = {}) {
    const event=String(e?.eventTicker||e?.ticker||'').trim();
    const concept=String(e?.conceptName||'').trim();
    const owner=String(e?.ownerId||'').trim(),sys=String(e?.systemName||'').trim();
    const mode=String(e?.mode||'');
    const reset=Number(resetTimestampMs);
    const maximum=Math.max(1,Math.floor(Number(maxEntriesPerTrade)||1),Math.floor(Number(multiply)||1));
    if(!event||!concept||!owner||!sys||!['SIMULATION','LIVE'].includes(mode)
      ||!Number.isSafeInteger(reset)||reset<0||!Number.isSafeInteger(maximum))
      throw new Error('mw25_invalid_durable_entry_scope');
    if(!Number.isSafeInteger(Number(e.openedAtMs))||Number(e.openedAtMs)<reset)
      return {ok:false,reason:'stale_reset_epoch_entry_intent',eventTicker:event,resetEpoch:reset};
    const scoped=galacticExplosionEnabled===true?concept:null;
    const lockKey=JSON.stringify(['MW-R25-EVENT',sys,owner,mode,reset,event,scoped||'*']);
    const client=await this.pool.connect();let inTx=false;
    try{
      await client.query('BEGIN');inTx=true;
      const lock=await client.query('select pg_try_advisory_xact_lock(hashtextextended($1,0)) as acquired',[lockKey]);
      if(lock.rows?.[0]?.acquired!==true){await client.query('ROLLBACK');inTx=false;return {ok:false,reason:'durable_event_claim_busy'};}
      // Include all regular executable positions, including CLOSED and pending
      // intents, across both sides/tickers belonging to the same event.
      // Reject-only rows may be retried, but broker-ambiguous rows MAY NOT.
      const counted=await client.query(`select count(*)::int as used from sag_entries
        where system_name=$1 and owner_id=$2 and mode=$3
          and coalesce(nullif(event_ticker,''),ticker)=$5
          and concept_name = any($6::text[]) and ($7::text is null or concept_name=$7)
          and status <> 'rejected'
          and (
            case
              when entry_config#>>'{durableEventAdmission,resetEpoch}' is not null
                then (entry_config#>>'{durableEventAdmission,resetEpoch}')::bigint = $4
              when entry_config->>'resetTimestampMs' is not null
                then (entry_config->>'resetTimestampMs')::bigint = $4
              else opened_at_ms >= $4
            end
            or (archived=false and status in ('open','entry_pending','exit_pending','pending_recovery'))
          )`,[
        sys,owner,mode,reset,event,PORTFOLIO_CONCEPT_NAMES.filter(name=>name!=='Crash Recovery Hunter'),scoped,
      ]);
      const used=Number(counted.rows?.[0]?.used||0);
      if(used>=maximum){await client.query('ROLLBACK');inTx=false;return {ok:false,reason:'durable_event_lifetime_cap',used,maximum,eventTicker:event,scope:scoped||'all_regular_attacks'};}
      const policy={version:'MW-R25-DURABLE-EVENT-CAP',scope:scoped||'all_regular_attacks',eventTicker:event,
        resetEpoch:reset,mode,maxEntries:maximum,consumedBefore:used,claimedAtMs:Date.now(),
        ordinaryCi1CooldownUnchanged:true,starlightParentChildExempt:true};
      e.entryConfig={...(e.entryConfig||{}),durableEventAdmission:policy};
      const cloneInsert=e.entryConfig?.starlightModelClone===true;
      if(cloneInsert)AUTHORIZED_STARLIGHT_INSERTS.add(client);
      try{await this.insertEntry(e,client);}finally{if(cloneInsert)AUTHORIZED_STARLIGHT_INSERTS.delete(client);}
      await client.query('COMMIT');inTx=false;
      return {ok:true,reason:'durable_event_admission_committed',used,maximum,eventTicker:event,scope:policy.scope};
    }catch(error){
      if(inTx)try{await client.query('ROLLBACK');}catch(rollbackError){error.rollbackError=String(rollbackError?.message||rollbackError);}
      throw error;
    }finally{client.release();}
  }

  /** GH1 SIM/LIVE transactional capital admission; LIVE creates only a durable
   * pending intent, never a broker fill or direct permission to POST.
   * Runtime/parent/watch/seat lock order is global and deterministic. No BUY or
   * portfolio row exists unless all constraints commit atomically. Each child
   * remains in the ordinary protective ProfitGuard ledger after GH is disabled.
   */
  async insertGreatHornCapitalEntry(entry,{quote,isCurrent=()=>true}={}){
    const live=entry?.mode==='LIVE';
    if(entry?.conceptName!==GH_CONCEPT||!['SIMULATION','LIVE'].includes(entry?.mode)
       ||entry.entryConfig?.greatHornRecovery?.version!==(live?GH_LIVE_VERSION:GH_SIM_VERSION)
       ||(live&&(entry.status!=='entry_pending'||!entry.entryClientOrderId))
       ||(!live&&entry.status!=='open')
       ||!quote||typeof isCurrent!=='function')throw new Error('gh_sim_atomic_entry_contract_required');
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      await client.query("set local lock_timeout='1500ms'");
      await client.query("set local statement_timeout='5000ms'");
      const runtime=await client.query("select value from sag_settings where key='runtime' for update");
      const persistedRuntime=runtime.rows?.[0]?.value||{};
      const settings=sanitizeRuntimeSettings(persistedRuntime);
      // The sanitizer intentionally disarms startup configuration; here the
      // PostgreSQL runtime row is the durable operator truth under FOR UPDATE.
      settings.liveArmed=persistedRuntime.liveArmed===true;
      const stamp=entry.entryConfig.greatHornRecovery;
      if(!isCurrent()||entry.entryConfig?.greatHornSettingsFingerprint!==greatHornSettingsFingerprint(settings)
         ||settings.engineActive!==true||settings.greatHornEnabled!==true
         ||settings.mode!==entry.mode||(live&&settings.liveArmed!==true)||settings.systemName!==entry.systemName
         ||settings.ownerId!==entry.ownerId
         ||Number(settings.resetTimestampMs||0)!==Number(entry.entryConfig.resetTimestampMs||0))
        throw new Error('gh_sim_current_operator_scope_required');
      const found=await client.query('select * from sag_great_horn_watches_v1 where id=$1 for update',[stamp.watchId]);
      const wRow=found.rows[0];
      if(!wRow||wRow.status!=='WATCHING'||wRow.system_name!==entry.systemName
         ||wRow.owner_id!==entry.ownerId||wRow.mode!==entry.mode
         ||Number(wRow.reset_epoch)!==Number(settings.resetTimestampMs||0))
        throw new Error('gh_sim_watch_not_current');
      const parentResult=await client.query('select * from sag_entries where id=$1 for share',[wRow.parent_entry_id]);
      const parent=parentResult.rows[0]?rowEntry(parentResult.rows[0]):null;
      const watch={...wRow.watch,id:wRow.id,revision:Number(wRow.revision),status:wRow.status};
      const check=greatHornAdmissionDecision({watch,seat:Number(stamp.seat),settings,quote,parent});
      if(!check.ok||check.positionId!==entry.id||watch.parentEntryId!==entry.sourceTradeId
         ||Number(stamp.watchRevision)!==Number(wRow.revision)
         ||!watch.qualified||!Number.isFinite(Number(watch.lastQuoteAtMs))||Number(watch.lastQuoteAtMs)<=0
         ||Number(watch.lastQuoteAtMs)>Number(quote.quoteAtMs)
         ||(Object.hasOwn(stamp,'signalQuoteAtMs')&&Number(stamp.signalQuoteAtMs)!==Number(watch.lastQuoteAtMs)))
        throw new Error(`gh_sim_parent_or_signal_changed:${check.reason||'watch_drift'}`);
      
      if(!Number.isSafeInteger(entry.count)||entry.count<1
         ||!(entry.entryPriceCents>=Number(quote.yesAsk))
         ||!greatHornOperatorBandAllowed(watch,entry.entryPriceCents,settings)
         ||!greatHornSpreadAllowed(quote,settings)
         ||entry.count*entry.entryPriceCents>Number(settings.greatHornStakeCents)
         ||(live?entry.entryFeeCents!==0:entry.entryFeeCents!==Number(settings.simFeeCents||0)*entry.count)
         ||entry.entryConfig?.aurora?.frozen!==true
         ||Number(entry.entryConfig.aurora.damageControlPercent)!==Number(settings.greatHornAuroraDamageControlPercent)
         ||!(Number(entry.entryConfig.finalEntryConfirmation?.bookProof?.verifiedAtMs)>Date.now()-5000)
         ||Number(entry.entryConfig.aurora.originalContractCount)!==entry.count
         ||Number(entry.entryConfig.aurora.entryPriceCents)!==entry.entryPriceCents
         ||entry.entryConfig.aurora.dangerPriceCents!==entry.stopPriceCents)
        throw new Error('gh_sim_immutable_financial_parameters_invalid');
      // Settlement payout is capped at 100c. This economic check is independent
      // of Link/band and is re-evaluated under the durable runtime row lock.
      // Verify the previously frozen exit target before funding a new seat.
      if(!frozenRecoveryEconomicTargetMatches({entryConfig:entry.entryConfig,
        recovery:entry.entryConfig?.greatHornRecovery,configuredTarget:settings.greatHornMinProfitNetPerOriginalContractCents}))
        throw new Error('gh_capital_frozen_economic_target_mismatch_at_commit');
      const economic=maximumSettlementNetAdmission({entryPriceCents:entry.entryPriceCents,
        count:entry.count,entryFeeCents:live
          ?kalshiGeneralTakerFeeEstimateCents({count:entry.count,priceCents:entry.entryPriceCents})
          :entry.entryFeeCents,
        minimumNetPerOriginalContractCents:settings.greatHornMinProfitNetPerOriginalContractCents});
      if(!economic.ok)throw new Error('gh_capital_economic_target_unreachable_at_commit');
      // The DB transaction serializes this group's seats. Validate the
      // previously committed contract footprint against the caller's frozen
      // REST depth witness; never grant an unlimited second SIM fill at a
      // price level that could only support the first seat.
      const priorQuantity=await client.query(`select coalesce(sum(e.count),0)::double precision as contracts
        from sag_great_horn_seats_v1 x join sag_entries e on e.id=x.position_id
        where x.watch_id=$1 and x.status in ('FILLED','CLOSED','SUBMITTED','RECONCILE')`,[watch.id]);
      const priorCount=Number(priorQuantity.rows?.[0]?.contracts||0);
      const bookProof=entry.entryConfig?.finalEntryConfirmation?.bookProof;
      if(!Number.isFinite(priorCount)||priorCount<0||(!live&&!Number.isSafeInteger(priorCount))
         ||!Number.isSafeInteger(Number(bookProof?.availableAtLimitCount))
         ||Number(bookProof?.existingGroupQuantity)!==priorCount
         ||Number(bookProof?.availableAtLimitCount)<(live?0:priorCount)+entry.count)
        throw new Error('gh_sim_cumulative_rest_depth_or_group_changed');
      const duplicates=await client.query('select id,status from sag_entries where id=$1',[entry.id]);
      if(duplicates.rowCount)throw new Error('gh_sim_seat_already_consumed');
      const capacity=await client.query(`select count(*)::int as active from sag_entries
        where system_name=$1 and owner_id=$3 and mode=$4 and archived=false
          and ${CAPITAL_SQL} and concept_name=any($2::text[])
          and status in ('open','entry_pending','exit_pending','pending_recovery')`,
        [entry.systemName,PORTFOLIO_CONCEPT_NAMES,entry.ownerId,entry.mode]);
      if(Number(capacity.rows[0]?.active||0)>=Math.max(1,Number(settings.maxPositions)||1))
        throw new Error('gh_sim_global_capacity_exceeded');
      // Keep the existing Galactic Explosion cross-attack exact-ticker policy.
      // The configured GH Multiply seats for ONE verified Lightning parent are
      // a single bounded recovery group, not a cross-concept ticker bypass.
      if(settings.galacticExplosionEnabled!==true){
        const overlaps=await client.query(`select id,concept_name,source_trade_id from sag_entries
          where system_name=$1 and ticker=$2 and owner_id=$6 and mode=$7
          and archived=false and ${CAPITAL_SQL}
          and concept_name=any($3::text[])
          and status in ('open','entry_pending','exit_pending','pending_recovery')
          and not (concept_name=$4 and source_trade_id=$5)
          limit 1`,[entry.systemName,entry.ticker,PORTFOLIO_CONCEPT_NAMES,GH_CONCEPT,parent.id,entry.ownerId,entry.mode]);
        if(overlaps.rowCount)throw new Error('gh_sim_cross_attack_exact_ticker_conflict');
      }
      // LIVE pending cash is reserved per exchange shard, not by an
      // account-wide one-pending-order veto. The row-level transaction and
      // original parent/seat/capacity/ticker checks remain authoritative.
      if(live)await this.verifyQ17LivePendingCashAtCommit(entry,client);
      // A different owner's completed SIM profits must not finance this
      // owner's GH purchases. Legacy/open exposure in this owner's system
      // remains reserved even when its entry predates the current reset.
      if(!live){
        const cash=await this.simulationCashAggregate(entry.systemName,
          {simFeeCents:settings.simFeeCents,ownerId:entry.ownerId,
           realizedSinceMs:Number(settings.resetTimestampMs||0)},client);
        if(Number(settings.startingCapitalCents||0)+cash.realizedCents-cash.reservedCents
           <entry.count*entry.entryPriceCents+entry.entryFeeCents)
          throw new Error('gh_sim_insufficient_available_cash');
      }
      const seat=Number(stamp.seat);
      const seats=await client.query(`insert into sag_great_horn_seats_v1(watch_id,seat,position_id,status)
        values($1,$2,$3,'RESERVED') on conflict do nothing returning seat`,[watch.id,seat,entry.id]);
      if(seats.rowCount!==1)throw new Error('gh_sim_seat_already_reserved');
      // The SQL fence has an independent scope/lineage/seat check. The capability
      // is transaction-local, never granted to caller-owned pooled queries.
      await client.query(live?"select set_config('sagittarius.gh1_live_entry','admitted',true)":"select set_config('sagittarius.gh1_sim_entry','admitted',true)");
      if(!isCurrent())throw new Error('gh_sim_authority_changed_at_insert');
      const allowed=live?AUTHORIZED_GH_LIVE_INSERTS:AUTHORIZED_GH_SIM_INSERTS;
      allowed.add(client);
      try{await this.insertEntry(entry,client);}finally{allowed.delete(client);}
      const seatUpdate=await client.query(`update sag_great_horn_seats_v1 set status='${live?'RECONCILE':'FILLED'}'
        where watch_id=$1 and seat=$2 and position_id=$3 and status='RESERVED'`,[watch.id,seat,entry.id]);
      if(seatUpdate.rowCount!==1)throw new Error('gh_sim_seat_commit_missing');
      const remaining=await client.query('select count(*)::int as occupied from sag_great_horn_seats_v1 where watch_id=$1',[watch.id]);
      if(Number(remaining.rows?.[0]?.occupied)===Number(watch.maximumSeats)){
        const consumed=await client.query(`update sag_great_horn_watches_v1
          set status='CONSUMED',watch=watch||jsonb_build_object('status','CONSUMED',
            'qualified',false,'lastSignalReason','gh_sim_all_seats_consumed'),
            revision=revision+1,updated_at_ms=$2 where id=$1 and revision=$3`,
          [watch.id,Date.now(),Number(wRow.revision)]);
        if(consumed.rowCount!==1)throw new Error('gh_sim_group_consumed_revision_conflict');
      }
      if(!isCurrent())throw new Error('gh_sim_authority_changed_before_commit');
      await client.query('COMMIT');started=false;
      return {ok:true,entry,watchId:watch.id,seat};
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }

  /** Q17 research LIVE adapter: claim once BEFORE any network send.
   * The existing chain-specific verify*LiveIntent must succeed separately.
   * A claimed intent is never automatically retried after ambiguous transport.
   * Atomic PostgreSQL compare-and-set covers both racing workers and restarts.
   */
  async claimQ17RecoveryLiveDispatch(entry,{adapterVersion,safetyRevision}={}){
    if(entry?.mode!=='LIVE'||entry?.status!=='entry_pending'||entry?.entryOrderId
      ||entry?.executionClass!=='CAPITAL'||!entry?.id||!entry?.entryClientOrderId
      ||!entry?.ticker||!entry?.ownerId||!entry?.systemName
      ||typeof adapterVersion!=='string'||adapterVersion!=='Q17-LIVE-RECOVERY-RESEARCH-V1'
      ||!Number.isSafeInteger(safetyRevision)||safetyRevision<0
      ||entry.entryConfig?.q17LiveDispatch)
      return {ok:false,reason:'q17_live_dispatch_claim_identity_invalid'};
    const atMs=Date.now();
    const proof={version:adapterVersion,state:'TRANSMISSION_MAY_HAVE_STARTED',
      clientOrderId:entry.entryClientOrderId,atMs,safetyRevision};
    const r=await this.pool.query(`update sag_entries
      set entry_config=jsonb_set(entry_config,'{q17LiveDispatch}',$2::jsonb,true),updated_at_ms=$3
      where id=$1 and archived=false and mode='LIVE' and status='entry_pending'
        and execution_class='CAPITAL' and entry_order_id is null
        and entry_client_order_id=$4 and ticker=$5 and owner_id=$6 and system_name=$7
        and entry_config=$8::jsonb and not (entry_config ? 'q17LiveDispatch')
      returning id`,[entry.id,proof,atMs,entry.entryClientOrderId,entry.ticker,
      entry.ownerId,entry.systemName,entry.entryConfig]);
    if(r.rowCount!==1)return {ok:false,reason:'q17_live_dispatch_already_claimed_or_changed'};
    return {ok:true,entry:{...entry,updatedAtMs:atMs,
      entryConfig:{...entry.entryConfig,q17LiveDispatch:proof}}};
  }

  async insertGreatHornSimulationEntry(entry,options={}){
    if(entry?.mode!=='SIMULATION')throw new Error('gh_sim_only');
    return this.insertGreatHornCapitalEntry(entry,options);
  }

  async insertGreatHornLiveEntry(entry,options={}){
    if(entry?.mode!=='LIVE')throw new Error('gh_live_only');
    return this.insertGreatHornCapitalEntry(entry,options);
  }

  /** Read-only durable proof used before AND during the broker queue. Never
   * grants capital permission on a reconstructed caller-side parent snapshot. */
  async verifyGreatHornLiveIntent(entry){
    const stamp=entry?.entryConfig?.greatHornRecovery;
    if(entry?.conceptName!==GH_CONCEPT||entry?.mode!=='LIVE'||!entry?.entryClientOrderId
       ||stamp?.version!==GH_LIVE_VERSION)return {ok:false,reason:'gh_live_intent_missing'};
    const r=await this.pool.query(`select e.*, s.value as runtime, w.watch as recovery_watch,
      w.status as watch_status,w.revision as watch_revision,w.system_name as watch_system,
      w.owner_id as watch_owner,w.mode as watch_mode,w.reset_epoch as watch_epoch,
      w.parent_entry_id as watch_parent, x.status as seat_status,x.position_id as seat_position,
      p.id as parent_id, to_jsonb(p) as parent_record
      from sag_entries e join sag_settings s on s.key='runtime'
      left join sag_great_horn_watches_v1 w on w.id=e.entry_config#>>'{greatHornRecovery,watchId}'
      left join sag_great_horn_seats_v1 x on x.watch_id=w.id
       and x.seat=(e.entry_config#>>'{greatHornRecovery,seat}')::int
      left join sag_entries p on p.id=e.source_trade_id where e.id=$1`,[entry.id]);
    const raw=r.rows?.[0];if(!raw)return {ok:false,reason:'gh_live_intent_not_persisted'};
    const settings=sanitizeRuntimeSettings(raw.runtime||{}), cfg=raw.entry_config||{},saved=cfg.greatHornRecovery||{};
    settings.liveArmed=raw.runtime?.liveArmed===true;
    if(entry.entryOrderId||raw.entry_order_id||entry.status!=='entry_pending'||raw.status!=='entry_pending'
      ||Number(entry.remainingCount)!==Number(entry.count)||Number(raw.remaining_count)!==Number(raw.count)
      ||Number(entry.entryFeeCents||0)!==0||Number(raw.entry_fee_cents||0)!==0
      ||Number(entry.exitFilledCount||0)!==0||Number(raw.exit_filled_count||0)!==0
      ||Number(entry.exitNotionalCents||0)!==0||Number(raw.exit_notional_cents||0)!==0)
      return {ok:false,reconcileOnly:true,reason:'gh_live_intent_already_receipted_or_reconciled'};
    if(authorityHash(cfg)!==authorityHash(entry.entryConfig))
      return {ok:false,reconcileOnly:true,reason:'gh_live_intent_configuration_changed'};
    if(raw.concept_name!==GH_CONCEPT||raw.execution_class!=='CAPITAL'||raw.mode!=='LIVE'
       ||raw.status!=='entry_pending'||raw.entry_client_order_id!==entry.entryClientOrderId
       ||raw.entry_order_id||raw.id!==stamp.positionId||String(raw.source_trade_id)!==String(stamp.parentEntryId)
       ||raw.count!==entry.count||Number(raw.entry_price_cents)!==Number(entry.entryPriceCents)
       ||raw.system_name!==entry.systemName||raw.owner_id!==entry.ownerId
       ||raw.ticker!==entry.ticker||raw.event_ticker!==entry.eventTicker
       ||saved.version!==GH_LIVE_VERSION||saved.watchId!==stamp.watchId
       ||saved.positionId!==stamp.positionId||Number(saved.seat)!==Number(stamp.seat)
       ||saved.watchRevision!==stamp.watchRevision
       ||raw.seat_position!==entry.id||raw.seat_status!=='RECONCILE'
       ||!['WATCHING','CONSUMED'].includes(raw.watch_status)
       ||raw.watch_system!==entry.systemName||raw.watch_owner!==entry.ownerId
       ||raw.watch_mode!=='LIVE'||Number(raw.watch_epoch)!==Number(settings.resetTimestampMs||0)
       ||raw.watch_parent!==entry.sourceTradeId
       ||raw.recovery_watch?.link!==saved.capturedSettings?.link
       ||raw.recovery_watch?.link!==settings.greatHornLinkEnabled
       ||settings.engineActive!==true||settings.greatHornEnabled!==true
       ||settings.liveArmed!==true||settings.mode!=='LIVE'||settings.systemName!==entry.systemName
       ||settings.ownerId!==entry.ownerId||Number(settings.resetTimestampMs||0)!==Number(cfg.resetTimestampMs||0)
       ||Number(saved.watchRevision)>Number(raw.watch_revision)
       ||cfg.greatHornSettingsFingerprint!==greatHornSettingsFingerprint(settings)
       ||cfg.aurora?.frozen!==true||cfg.auroraPending?.exactFillRequired!==true
       ||Number(cfg.auroraDamageControlPercent)!==Number(settings.greatHornAuroraDamageControlPercent))
      return {ok:false,reason:'gh_live_intent_operator_or_seat_changed'};
    const parent=raw.parent_record?rowEntry(raw.parent_record):null;
    const loss=verifiedLightningLoss(parent,settings);
    if(!loss.ok)return {ok:false,reason:'gh_live_parent_drift:'+loss.reason};
    // Consuming the final seat deliberately makes its watch terminal and
    // clears qualified. That must NOT revoke the SAME already-committed BUY
    // intent; any nonterminal watch retraction must still deny dispatch.
    if((raw.watch_status!=='CONSUMED' && raw.recovery_watch?.qualified!==true)
       ||!recoveryLiveSignalRetained(raw,saved,'gh'))
      return {ok:false,reason:'gh_live_signal_proof_missing'};
    return {ok:true,reason:'gh_live_persisted_intent_current'};
  }

  /** A locally refused BUY or explicit broker hard reject can relinquish its
   * unresolved intent only if no authoritative order ID was attached.
   * Seats stay terminal and are not reused by a delayed callback/restart. */
  async rejectGreatHornUnsubmittedIntent(entry,{reason='dispatch_rejected',brokerRejected=false}={}){
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      const row=await client.query('select * from sag_entries where id=$1 for update',[entry.id]);
      const e=row.rows?.[0];
      if(!e||e.status!=='entry_pending'||e.entry_order_id||e.entry_client_order_id!==entry.entryClientOrderId
        ||entry.status!=='entry_pending'||entry.entryOrderId||entry.mode!=='LIVE'
        ||e.mode!=='LIVE'||e.concept_name!==GH_CONCEPT||e.execution_class!=='CAPITAL'||e.archived===true
        ||e.system_name!==entry.systemName||e.owner_id!==entry.ownerId||e.ticker!==entry.ticker
        ||e.event_ticker!==entry.eventTicker||e.source_trade_id!==entry.sourceTradeId
        ||Number(e.count)!==Number(entry.count)||Number(e.entry_price_cents)!==Number(entry.entryPriceCents)
        ||Number(e.remaining_count)!==Number(e.count)||Number(entry.remainingCount)!==Number(entry.count)
        ||Number(e.entry_fee_cents||0)!==0||Number(entry.entryFeeCents||0)!==0
        ||Number(e.exit_filled_count||0)!==0||Number(entry.exitFilledCount||0)!==0
        ||Number(e.exit_notional_cents||0)!==0||Number(entry.exitNotionalCents||0)!==0
        ||authorityHash(e.entry_config)!==authorityHash(entry.entryConfig))
        throw new Error('gh_live_intent_no_longer_safe_to_reject');
      if(e.entry_config?.greatHornRecovery?.version!==GH_LIVE_VERSION)
        throw new Error('gh_live_rejection_lineage_invalid');
      await client.query(`update sag_entries set status='rejected',remaining_count=0,
        close_reason=$2,updated_at_ms=$3 where id=$1 and status='entry_pending'`,
        [entry.id,brokerRejected?'gh_broker_definite_reject':'gh_never_transmitted:'+String(reason).slice(0,90),Date.now()]);
      await client.query(`update sag_great_horn_seats_v1 set status='REJECTED'
        where position_id=$1 and status='RECONCILE'`,[entry.id]);
      await client.query('COMMIT');started=false;
      return {ok:true};
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }


  // MEGAWAVE SA1: independently protected GH-equivalent transactional seats.
  /** SA1 SIM/LIVE transactional capital admission; LIVE creates only a durable
   * pending intent, never a broker fill or direct permission to POST.
   * Runtime/parent/watch/seat lock order is global and deterministic. No BUY or
   * portfolio row exists unless all constraints commit atomically. Each child
   * remains in the ordinary protective ProfitGuard ledger after GH is disabled.
   */
  async insertSagittariusArrowCapitalEntry(entry,{quote,isCurrent=()=>true}={}){
    const live=entry?.mode==='LIVE';
    if(entry?.conceptName!==SA_CONCEPT||!['SIMULATION','LIVE'].includes(entry?.mode)
       ||entry.entryConfig?.sagittariusArrowRecovery?.version!==(live?SA_LIVE_VERSION:SA_SIM_VERSION)
       ||(live&&(entry.status!=='entry_pending'||!entry.entryClientOrderId))
       ||(!live&&entry.status!=='open')
       ||!quote||typeof isCurrent!=='function')throw new Error('sa_sim_atomic_entry_contract_required');
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      await client.query("set local lock_timeout='1500ms'");
      await client.query("set local statement_timeout='5000ms'");
      const runtime=await client.query("select value from sag_settings where key='runtime' for update");
      const persistedRuntime=runtime.rows?.[0]?.value||{};
      const settings=sanitizeRuntimeSettings(persistedRuntime);
      // The sanitizer intentionally disarms startup configuration; here the
      // PostgreSQL runtime row is the durable operator truth under FOR UPDATE.
      settings.liveArmed=persistedRuntime.liveArmed===true;
      const stamp=entry.entryConfig.sagittariusArrowRecovery;
      if(!isCurrent()||entry.entryConfig?.sagittariusArrowSettingsFingerprint!==sagittariusArrowSettingsFingerprint(settings)
         ||settings.engineActive!==true||settings.sagittariusArrowEnabled!==true
         ||settings.mode!==entry.mode||(live&&settings.liveArmed!==true)||settings.systemName!==entry.systemName
         ||settings.ownerId!==entry.ownerId
         ||Number(settings.resetTimestampMs||0)!==Number(entry.entryConfig.resetTimestampMs||0))
        throw new Error('sa_sim_current_operator_scope_required');
      const found=await client.query('select * from sag_sagittarius_arrow_watches_v1 where id=$1 for update',[stamp.watchId]);
      const wRow=found.rows[0];
      if(!wRow||wRow.status!=='WATCHING'||wRow.system_name!==entry.systemName
         ||wRow.owner_id!==entry.ownerId||wRow.mode!==entry.mode
         ||Number(wRow.reset_epoch)!==Number(settings.resetTimestampMs||0))
        throw new Error('sa_sim_watch_not_current');
      const parentResult=await client.query('select * from sag_entries where id=$1 for share',[wRow.parent_entry_id]);
      const parent=parentResult.rows[0]?rowEntry(parentResult.rows[0]):null;
      const watch={...wRow.watch,id:wRow.id,revision:Number(wRow.revision),status:wRow.status};
      const check=sagittariusArrowAdmissionDecision({watch,seat:Number(stamp.seat),settings,quote,parent});
      if(!check.ok||check.positionId!==entry.id||watch.parentEntryId!==entry.sourceTradeId
         ||Number(stamp.watchRevision)!==Number(wRow.revision)
         ||!watch.qualified||!Number.isFinite(Number(watch.lastQuoteAtMs))||Number(watch.lastQuoteAtMs)<=0
         ||Number(watch.lastQuoteAtMs)>Number(quote.quoteAtMs)
         ||(Object.hasOwn(stamp,'signalQuoteAtMs')&&Number(stamp.signalQuoteAtMs)!==Number(watch.lastQuoteAtMs)))
        throw new Error(`sa_sim_parent_or_signal_changed:${check.reason||'watch_drift'}`);
      
      if(!Number.isSafeInteger(entry.count)||entry.count<1
         ||!(entry.entryPriceCents>=Number(quote.yesAsk))
         ||!sagittariusArrowOperatorBandAllowed(watch,entry.entryPriceCents,settings)
         ||!sagittariusArrowSpreadAllowed(quote,settings)
         ||entry.count*entry.entryPriceCents>Number(settings.sagittariusArrowStakeCents)
         ||(live?entry.entryFeeCents!==0:entry.entryFeeCents!==Number(settings.simFeeCents||0)*entry.count)
         ||entry.entryConfig?.aurora?.frozen!==true
         ||Number(entry.entryConfig.aurora.damageControlPercent)!==Number(settings.sagittariusArrowAuroraDamageControlPercent)
         ||!(Number(entry.entryConfig.finalEntryConfirmation?.bookProof?.verifiedAtMs)>Date.now()-5000)
         ||Number(entry.entryConfig.aurora.originalContractCount)!==entry.count
         ||Number(entry.entryConfig.aurora.entryPriceCents)!==entry.entryPriceCents
         ||entry.entryConfig.aurora.dangerPriceCents!==entry.stopPriceCents)
        throw new Error('sa_sim_immutable_financial_parameters_invalid');
      // Settlement payout is capped at 100c. This economic check is independent
      // of Link/band and is re-evaluated under the durable runtime row lock.
      // Verify the previously frozen exit target before funding a new seat.
      if(!frozenRecoveryEconomicTargetMatches({entryConfig:entry.entryConfig,
        recovery:entry.entryConfig?.sagittariusArrowRecovery,configuredTarget:settings.sagittariusArrowMinProfitNetPerOriginalContractCents}))
        throw new Error('sa_capital_frozen_economic_target_mismatch_at_commit');
      const economic=maximumSettlementNetAdmission({entryPriceCents:entry.entryPriceCents,
        count:entry.count,entryFeeCents:live
          ?kalshiGeneralTakerFeeEstimateCents({count:entry.count,priceCents:entry.entryPriceCents})
          :entry.entryFeeCents,
        minimumNetPerOriginalContractCents:settings.sagittariusArrowMinProfitNetPerOriginalContractCents});
      if(!economic.ok)throw new Error('sa_capital_economic_target_unreachable_at_commit');
      // The DB transaction serializes this group's seats. Validate the
      // previously committed contract footprint against the caller's frozen
      // REST depth witness; never grant an unlimited second SIM fill at a
      // price level that could only support the first seat.
      const priorQuantity=await client.query(`select coalesce(sum(e.count),0)::double precision as contracts
        from sag_sagittarius_arrow_seats_v1 x join sag_entries e on e.id=x.position_id
        where x.watch_id=$1 and x.status in ('FILLED','CLOSED','SUBMITTED','RECONCILE')`,[watch.id]);
      const priorCount=Number(priorQuantity.rows?.[0]?.contracts||0);
      const bookProof=entry.entryConfig?.finalEntryConfirmation?.bookProof;
      if(!Number.isFinite(priorCount)||priorCount<0||(!live&&!Number.isSafeInteger(priorCount))
         ||!Number.isSafeInteger(Number(bookProof?.availableAtLimitCount))
         ||Number(bookProof?.existingGroupQuantity)!==priorCount
         ||Number(bookProof?.availableAtLimitCount)<(live?0:priorCount)+entry.count)
        throw new Error('sa_sim_cumulative_rest_depth_or_group_changed');
      const duplicates=await client.query('select id,status from sag_entries where id=$1',[entry.id]);
      if(duplicates.rowCount)throw new Error('sa_sim_seat_already_consumed');
      const capacity=await client.query(`select count(*)::int as active from sag_entries
        where system_name=$1 and owner_id=$3 and mode=$4 and archived=false
          and ${CAPITAL_SQL} and concept_name=any($2::text[])
          and status in ('open','entry_pending','exit_pending','pending_recovery')`,
        [entry.systemName,PORTFOLIO_CONCEPT_NAMES,entry.ownerId,entry.mode]);
      if(Number(capacity.rows[0]?.active||0)>=Math.max(1,Number(settings.maxPositions)||1))
        throw new Error('sa_sim_global_capacity_exceeded');
      // Keep the existing Galactic Explosion cross-attack exact-ticker policy.
      // The configured GH Multiply seats for ONE verified Lightning parent are
      // a single bounded recovery group, not a cross-concept ticker bypass.
      if(settings.galacticExplosionEnabled!==true){
        const overlaps=await client.query(`select id,concept_name,source_trade_id from sag_entries
          where system_name=$1 and ticker=$2 and owner_id=$6 and mode=$7
          and archived=false and ${CAPITAL_SQL}
          and concept_name=any($3::text[])
          and status in ('open','entry_pending','exit_pending','pending_recovery')
          and not (concept_name=$4 and source_trade_id=$5)
          limit 1`,[entry.systemName,entry.ticker,PORTFOLIO_CONCEPT_NAMES,SA_CONCEPT,parent.id,entry.ownerId,entry.mode]);
        if(overlaps.rowCount)throw new Error('sa_sim_cross_attack_exact_ticker_conflict');
      }
      // LIVE pending cash is reserved per exchange shard, not by an
      // account-wide one-pending-order veto. The row-level transaction and
      // original parent/seat/capacity/ticker checks remain authoritative.
      if(live)await this.verifyQ17LivePendingCashAtCommit(entry,client);
      // A different owner's completed SIM profits must not finance this
      // owner's GH purchases. Legacy/open exposure in this owner's system
      // remains reserved even when its entry predates the current reset.
      if(!live){
        const cash=await this.simulationCashAggregate(entry.systemName,
          {simFeeCents:settings.simFeeCents,ownerId:entry.ownerId,
           realizedSinceMs:Number(settings.resetTimestampMs||0)},client);
        if(Number(settings.startingCapitalCents||0)+cash.realizedCents-cash.reservedCents
           <entry.count*entry.entryPriceCents+entry.entryFeeCents)
          throw new Error('sa_sim_insufficient_available_cash');
      }
      const seat=Number(stamp.seat);
      const seats=await client.query(`insert into sag_sagittarius_arrow_seats_v1(watch_id,seat,position_id,status)
        values($1,$2,$3,'RESERVED') on conflict do nothing returning seat`,[watch.id,seat,entry.id]);
      if(seats.rowCount!==1)throw new Error('sa_sim_seat_already_reserved');
      // The SQL fence has an independent scope/lineage/seat check. The capability
      // is transaction-local, never granted to caller-owned pooled queries.
      await client.query(live?"select set_config('sagittarius.sa1_live_entry','admitted',true)":"select set_config('sagittarius.sa1_sim_entry','admitted',true)");
      if(!isCurrent())throw new Error('sa_sim_authority_changed_at_insert');
      const allowed=live?AUTHORIZED_SA_LIVE_INSERTS:AUTHORIZED_SA_SIM_INSERTS;
      allowed.add(client);
      try{await this.insertEntry(entry,client);}finally{allowed.delete(client);}
      const seatUpdate=await client.query(`update sag_sagittarius_arrow_seats_v1 set status='${live?'RECONCILE':'FILLED'}'
        where watch_id=$1 and seat=$2 and position_id=$3 and status='RESERVED'`,[watch.id,seat,entry.id]);
      if(seatUpdate.rowCount!==1)throw new Error('sa_sim_seat_commit_missing');
      const remaining=await client.query('select count(*)::int as occupied from sag_sagittarius_arrow_seats_v1 where watch_id=$1',[watch.id]);
      if(Number(remaining.rows?.[0]?.occupied)===Number(watch.maximumSeats)){
        const consumed=await client.query(`update sag_sagittarius_arrow_watches_v1
          set status='CONSUMED',watch=watch||jsonb_build_object('status','CONSUMED',
            'qualified',false,'lastSignalReason','sa_sim_all_seats_consumed'),
            revision=revision+1,updated_at_ms=$2 where id=$1 and revision=$3`,
          [watch.id,Date.now(),Number(wRow.revision)]);
        if(consumed.rowCount!==1)throw new Error('sa_sim_group_consumed_revision_conflict');
      }
      if(!isCurrent())throw new Error('sa_sim_authority_changed_before_commit');
      await client.query('COMMIT');started=false;
      return {ok:true,entry,watchId:watch.id,seat};
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }

  async insertSagittariusArrowSimulationEntry(entry,options={}){
    if(entry?.mode!=='SIMULATION')throw new Error('sa_sim_only');
    return this.insertSagittariusArrowCapitalEntry(entry,options);
  }

  async insertSagittariusArrowLiveEntry(entry,options={}){
    if(entry?.mode!=='LIVE')throw new Error('sa_live_only');
    return this.insertSagittariusArrowCapitalEntry(entry,options);
  }

  /** Read-only durable proof used before AND during the broker queue. Never
   * grants capital permission on a reconstructed caller-side parent snapshot. */
  async verifySagittariusArrowLiveIntent(entry){
    const stamp=entry?.entryConfig?.sagittariusArrowRecovery;
    if(entry?.conceptName!==SA_CONCEPT||entry?.mode!=='LIVE'||!entry?.entryClientOrderId
       ||stamp?.version!==SA_LIVE_VERSION)return {ok:false,reason:'sa_live_intent_missing'};
    const r=await this.pool.query(`select e.*, s.value as runtime, w.watch as recovery_watch,
      w.status as watch_status,w.revision as watch_revision,w.system_name as watch_system,
      w.owner_id as watch_owner,w.mode as watch_mode,w.reset_epoch as watch_epoch,
      w.parent_entry_id as watch_parent, x.status as seat_status,x.position_id as seat_position,
      p.id as parent_id, to_jsonb(p) as parent_record,
      a.confirmed_open_at_ms as parent_confirmed_open_at_ms
      from sag_entries e join sag_settings s on s.key='runtime'
      left join sag_sagittarius_arrow_watches_v1 w on w.id=e.entry_config#>>'{sagittariusArrowRecovery,watchId}'
      left join sag_sagittarius_arrow_seats_v1 x on x.watch_id=w.id
       and x.seat=(e.entry_config#>>'{sagittariusArrowRecovery,seat}')::int
      left join sag_entries p on p.id=e.source_trade_id
      left join sag_sa1_open_events_v1 a on a.parent_entry_id=p.id
       and a.system_name=e.system_name and a.owner_id=e.owner_id and a.mode=e.mode
       and a.reset_epoch=(e.entry_config->>'resetTimestampMs')::bigint
      where e.id=$1`,[entry.id]);
    const raw=r.rows?.[0];if(!raw)return {ok:false,reason:'sa_live_intent_not_persisted'};
    const settings=sanitizeRuntimeSettings(raw.runtime||{}), cfg=raw.entry_config||{},saved=cfg.sagittariusArrowRecovery||{};
    settings.liveArmed=raw.runtime?.liveArmed===true;
    if(entry.entryOrderId||raw.entry_order_id||entry.status!=='entry_pending'||raw.status!=='entry_pending'
      ||Number(entry.remainingCount)!==Number(entry.count)||Number(raw.remaining_count)!==Number(raw.count)
      ||Number(entry.entryFeeCents||0)!==0||Number(raw.entry_fee_cents||0)!==0
      ||Number(entry.exitFilledCount||0)!==0||Number(raw.exit_filled_count||0)!==0
      ||Number(entry.exitNotionalCents||0)!==0||Number(raw.exit_notional_cents||0)!==0)
      return {ok:false,reconcileOnly:true,reason:'sa_live_intent_already_receipted_or_reconciled'};
    if(authorityHash(cfg)!==authorityHash(entry.entryConfig))
      return {ok:false,reconcileOnly:true,reason:'sa_live_intent_configuration_changed'};
    if(raw.concept_name!==SA_CONCEPT||raw.execution_class!=='CAPITAL'||raw.mode!=='LIVE'
       ||raw.status!=='entry_pending'||raw.entry_client_order_id!==entry.entryClientOrderId
       ||raw.entry_order_id||raw.id!==stamp.positionId||String(raw.source_trade_id)!==String(stamp.parentEntryId)
       ||raw.count!==entry.count||Number(raw.entry_price_cents)!==Number(entry.entryPriceCents)
       ||raw.system_name!==entry.systemName||raw.owner_id!==entry.ownerId
       ||raw.ticker!==entry.ticker||raw.event_ticker!==entry.eventTicker
       ||saved.version!==SA_LIVE_VERSION||saved.watchId!==stamp.watchId
       ||saved.positionId!==stamp.positionId||Number(saved.seat)!==Number(stamp.seat)
       ||saved.watchRevision!==stamp.watchRevision
       ||Number(saved.retryAttempt??0)!==Number(raw.recovery_watch?.retryAttempt??0)
       ||raw.seat_position!==entry.id||raw.seat_status!=='RECONCILE'
       ||!['WATCHING','CONSUMED'].includes(raw.watch_status)
       ||raw.watch_system!==entry.systemName||raw.watch_owner!==entry.ownerId
       ||raw.watch_mode!=='LIVE'||Number(raw.watch_epoch)!==Number(settings.resetTimestampMs||0)
       ||raw.watch_parent!==entry.sourceTradeId
       ||raw.recovery_watch?.link!==saved.capturedSettings?.link
       ||raw.recovery_watch?.link!==settings.sagittariusArrowLinkEnabled
       ||settings.engineActive!==true||settings.sagittariusArrowEnabled!==true
       ||settings.liveArmed!==true||settings.mode!=='LIVE'||settings.systemName!==entry.systemName
       ||settings.ownerId!==entry.ownerId||Number(settings.resetTimestampMs||0)!==Number(cfg.resetTimestampMs||0)
       ||Number(saved.watchRevision)>Number(raw.watch_revision)
       ||cfg.sagittariusArrowSettingsFingerprint!==sagittariusArrowSettingsFingerprint(settings)
       ||cfg.aurora?.frozen!==true||cfg.auroraPending?.exactFillRequired!==true
       ||Number(cfg.auroraDamageControlPercent)!==Number(settings.sagittariusArrowAuroraDamageControlPercent))
      return {ok:false,reason:'sa_live_intent_operator_or_seat_changed'};
    const parent=raw.parent_record?rowEntry(raw.parent_record):null;
    // The original OPEN proof is the committed Arrow watch; subsequent
    // Starlight closure must not retroactively cancel a durable LIVE intent.
    // VerifiedStarlightOpen validates the LIVE parent fill even after close.
    const loss=verifiedStarlightOpen(parent,settings,Date.now());
    if(!loss.ok)return {ok:false,reason:'sa_live_parent_drift:'+loss.reason};
    const fillConfirmedAt=Number(parent?.entryConfig?.entryFillProof?.observedAtMs);
    const quoteAt=Number(saved.quoteAtMs);
    const eventConfirmedAt=raw.parent_confirmed_open_at_ms==null
      ?Number(parent?.openedAtMs):Number(raw.parent_confirmed_open_at_ms);
    if(!Number.isSafeInteger(fillConfirmedAt)||fillConfirmedAt<Number(parent?.openedAtMs)
      ||fillConfirmedAt>Date.now()||!Number.isSafeInteger(quoteAt)
      ||quoteAt<fillConfirmedAt||quoteAt<eventConfirmedAt)
      return {ok:false,reason:'sa_live_quote_predates_parent_confirmed_fill'};
    if(raw.recovery_watch?.armedFrom!=='starlight_open'
      ||!Number.isSafeInteger(eventConfirmedAt)
      ||Number(raw.recovery_watch?.armedAtMs)!==eventConfirmedAt)
      return {ok:false,reason:'sa_live_armed_open_event_proof_missing'};
    // Consuming the final seat deliberately makes its watch terminal and
    // clears qualified. That must NOT revoke the SAME already-committed BUY
    // intent; any nonterminal watch retraction must still deny dispatch.
    if((raw.watch_status!=='CONSUMED' && raw.recovery_watch?.qualified!==true)
       ||!recoveryLiveSignalRetained(raw,saved,'sa'))
      return {ok:false,reason:'sa_live_signal_proof_missing'};
    return {ok:true,reason:'sa_live_persisted_intent_current'};
  }

  /** Release a locally proven NEVER-TRANSMITTED LIVE Arrow intent.
   * An ambiguous transport, broker-confirmed rejection or any broker order ID
   * keeps its logical seat terminal and is never automatically rearmed. A
   * certified local no-send is durably rejected, with the historical entry
   * preserved, before its ONLY claimed seat is released. Watch revision and
   * retry generation are advanced atomically in the same transaction.
   */
  async rejectSagittariusArrowUnsubmittedIntent(entry,{reason='dispatch_rejected',brokerRejected=false}={}){
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      const stamp=entry?.entryConfig?.sagittariusArrowRecovery;
      if(!stamp?.watchId||stamp?.positionId!==entry.id||stamp.seat<1||!Number.isSafeInteger(Number(stamp.retryAttempt??0)))
        throw new Error('sa_live_rejection_identity_invalid');
      let watchRow=null;
      // Match the admission transaction's runtime -> watch -> entry lock order.
      // This also serializes opposite-process admission and rejection without
      // holding the broker network lane inside a database transaction.
      if(!brokerRejected){
        const runtime=await client.query("select value from sag_settings where key='runtime' for update");
        const v=runtime.rows?.[0]?.value||{};
        if(String(v.systemName)!==String(entry.systemName)||String(v.ownerId)!==String(entry.ownerId)
          ||v.mode!=='LIVE'||Number(v.resetTimestampMs||0)!==Number(entry.entryConfig.resetTimestampMs||0))
          throw new Error('sa_live_no_send_retry_runtime_scope_changed');
        const watches=await client.query('select * from sag_sagittarius_arrow_watches_v1 where id=$1 for update',[stamp.watchId]);
        watchRow=watches.rows?.[0];
        if(!watchRow||!['CONSUMED','WATCHING'].includes(watchRow.status)
          ||watchRow.system_name!==entry.systemName||watchRow.owner_id!==entry.ownerId
          ||watchRow.mode!=='LIVE'||watchRow.parent_entry_id!==entry.sourceTradeId
          ||Number(watchRow.reset_epoch)!==Number(v.resetTimestampMs||0)
          ||Number(watchRow.revision)<Number(stamp.watchRevision)
          ||Number(watchRow.watch?.retryAttempt??0)!==Number(stamp.retryAttempt??0))
          throw new Error('sa_live_no_send_retry_watch_scope_changed');
      }
      const row=await client.query('select * from sag_entries where id=$1 for update',[entry.id]);
      const e=row.rows?.[0];
      if(!e||e.status!=='entry_pending'||e.entry_order_id||e.entry_client_order_id!==entry.entryClientOrderId
        ||entry.status!=='entry_pending'||entry.entryOrderId||entry.mode!=='LIVE'
        ||e.mode!=='LIVE'||e.concept_name!==SA_CONCEPT||e.execution_class!=='CAPITAL'||e.archived===true
        ||e.system_name!==entry.systemName||e.owner_id!==entry.ownerId||e.ticker!==entry.ticker
        ||e.event_ticker!==entry.eventTicker||e.source_trade_id!==entry.sourceTradeId
        ||Number(e.count)!==Number(entry.count)||Number(e.entry_price_cents)!==Number(entry.entryPriceCents)
        ||Number(e.remaining_count)!==Number(e.count)||Number(entry.remainingCount)!==Number(entry.count)
        ||Number(e.entry_fee_cents||0)!==0||Number(entry.entryFeeCents||0)!==0
        ||Number(e.exit_filled_count||0)!==0||Number(entry.exitFilledCount||0)!==0
        ||Number(e.exit_notional_cents||0)!==0||Number(entry.exitNotionalCents||0)!==0
        ||authorityHash(e.entry_config)!==authorityHash(entry.entryConfig))
        throw new Error('sa_live_intent_no_longer_safe_to_reject');
      if(e.entry_config?.sagittariusArrowRecovery?.version!==SA_LIVE_VERSION)
        throw new Error('sa_live_rejection_lineage_invalid');
      const rejected=await client.query(`update sag_entries set status='rejected',remaining_count=0,
        close_reason=$2,updated_at_ms=$3 where id=$1 and status='entry_pending'`,
        [entry.id,brokerRejected?'sa_broker_definite_reject':'sa_never_transmitted:'+String(reason).slice(0,90),Date.now()]);
      if(rejected.rowCount!==1)throw new Error('sa_live_rejection_cas_changed');
      // The financial entry-update trigger may already have marked REJECTED.
      await client.query(`update sag_sagittarius_arrow_seats_v1 set status='REJECTED'
        where position_id=$1 and status='RECONCILE'`,[entry.id]);
      if(!brokerRejected){
        // An unrelated unresolved seat in this Multiply group must never lose
        // its immutable signal proof because another seat was locally refused.
        const unresolved=await client.query(`select 1 from sag_sagittarius_arrow_seats_v1
          where watch_id=$1 and position_id<>$2 and status in ('RESERVED','SUBMITTED','RECONCILE') limit 1`,
          [stamp.watchId,entry.id]);
        if(unresolved.rowCount)throw new Error('sa_live_no_send_retry_other_seat_unreconciled');
        const deleted=await client.query(`delete from sag_sagittarius_arrow_seats_v1
          where watch_id=$1 and seat=$2 and position_id=$3 and status='REJECTED'
          returning seat`,[stamp.watchId,Number(stamp.seat),entry.id]);
        if(deleted.rowCount!==1)throw new Error('sa_live_no_send_retry_seat_not_exclusively_owned');
        const oldAttempt=Number(watchRow.watch.retryAttempt??0);
        if(!Number.isSafeInteger(oldAttempt)||oldAttempt<0||oldAttempt>=1000000)
          throw new Error('sa_live_no_send_retry_generation_exhausted');
        const replacement={...watchRow.watch,retryAttempt:oldAttempt+1,status:'WATCHING',qualified:false,
          lastSignalReason:'sa_live_never_transmitted_retry_awaiting_new_quote',updatedAtMs:Date.now()};
        const reopened=await client.query(`update sag_sagittarius_arrow_watches_v1
          set status='WATCHING',watch=$2,revision=revision+1,updated_at_ms=$3
          where id=$1 and revision=$4 and status in ('CONSUMED','WATCHING')`,
          [stamp.watchId,replacement,Date.now(),Number(watchRow.revision)]);
        if(reopened.rowCount!==1)throw new Error('sa_live_no_send_retry_watch_revision_conflict');
      }
      await client.query('COMMIT');started=false;
      return {ok:true,retryable:brokerRejected!==true};
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }


  // MEGAWAVE SN2: independently protected GH-equivalent transactional seats.
  /** SN2 SIM/LIVE transactional capital admission; LIVE creates only a durable
   * pending intent, never a broker fill or direct permission to POST.
   * Runtime/parent/watch/seat lock order is global and deterministic. No BUY or
   * portfolio row exists unless all constraints commit atomically. Each child
   * remains in the ordinary protective ProfitGuard ledger after GH is disabled.
   */
  async insertScarletNeedleCapitalCapitalEntry(entry,{quote,isCurrent=()=>true}={}){
    const live=entry?.mode==='LIVE';
    if(entry?.conceptName!==SN_CONCEPT||!['SIMULATION','LIVE'].includes(entry?.mode)
       ||entry.entryConfig?.scarletNeedleCapitalRecovery?.version!==(live?SN_LIVE_VERSION:SN_SIM_VERSION)
       ||(live&&(entry.status!=='entry_pending'||!entry.entryClientOrderId))
       ||(!live&&entry.status!=='open')
       ||!quote||typeof isCurrent!=='function')throw new Error('sn_sim_atomic_entry_contract_required');
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      await client.query("set local lock_timeout='1500ms'");
      await client.query("set local statement_timeout='5000ms'");
      const runtime=await client.query("select value from sag_settings where key='runtime' for update");
      const persistedRuntime=runtime.rows?.[0]?.value||{};
      const settings=sanitizeRuntimeSettings(persistedRuntime);
      // The sanitizer intentionally disarms startup configuration; here the
      // PostgreSQL runtime row is the durable operator truth under FOR UPDATE.
      settings.liveArmed=persistedRuntime.liveArmed===true;
      const stamp=entry.entryConfig.scarletNeedleCapitalRecovery;
      if(!isCurrent()||entry.entryConfig?.scarletNeedleCapitalSettingsFingerprint!==scarletNeedleCapitalSettingsFingerprint(settings)
         ||settings.engineActive!==true||settings.scarletNeedleCapitalEnabled!==true
         ||settings.mode!==entry.mode||(live&&settings.liveArmed!==true)||settings.systemName!==entry.systemName
         ||settings.ownerId!==entry.ownerId
         ||Number(settings.resetTimestampMs||0)!==Number(entry.entryConfig.resetTimestampMs||0))
        throw new Error('sn_sim_current_operator_scope_required');
      const found=await client.query('select * from sag_scarlet_needle_recovery_watches_v1 where id=$1 for update',[stamp.watchId]);
      const wRow=found.rows[0];
      if(!wRow||wRow.status!=='WATCHING'||wRow.system_name!==entry.systemName
         ||wRow.owner_id!==entry.ownerId||wRow.mode!==entry.mode
         ||Number(wRow.reset_epoch)!==Number(settings.resetTimestampMs||0))
        throw new Error('sn_sim_watch_not_current');
      const parentResult=await client.query('select * from sag_entries where id=$1 for share',[wRow.parent_entry_id]);
      const parent=parentResult.rows[0]?rowEntry(parentResult.rows[0]):null;
      const watch={...wRow.watch,id:wRow.id,revision:Number(wRow.revision),status:wRow.status};
      const check=scarletNeedleCapitalAdmissionDecision({watch,seat:Number(stamp.seat),settings,quote,parent});
      const origin=await this.verifyIndependentArrowRecoveryOrigin(parent,settings,client);
      if(!origin.ok)throw new Error(origin.reason);
      if(!check.ok||check.positionId!==entry.id||watch.parentEntryId!==entry.sourceTradeId
         ||Number(stamp.watchRevision)!==Number(wRow.revision)
         ||!watch.qualified||!Number.isFinite(Number(watch.lastQuoteAtMs))||Number(watch.lastQuoteAtMs)<=0
         ||Number(watch.lastQuoteAtMs)>Number(quote.quoteAtMs)
         ||(Object.hasOwn(stamp,'signalQuoteAtMs')&&Number(stamp.signalQuoteAtMs)!==Number(watch.lastQuoteAtMs)))
        throw new Error(`sn_sim_parent_or_signal_changed:${check.reason||'watch_drift'}`);
      
      if(!Number.isSafeInteger(entry.count)||entry.count<1
         ||!(entry.entryPriceCents>=Number(quote.yesAsk))
         ||!scarletNeedleCapitalOperatorBandAllowed(watch,entry.entryPriceCents,settings)
         ||!scarletNeedleCapitalSpreadAllowed(quote,settings)
         ||entry.count*entry.entryPriceCents>Number(settings.scarletNeedleCapitalStakeCents)
         ||(live?entry.entryFeeCents!==0:entry.entryFeeCents!==Number(settings.simFeeCents||0)*entry.count)
         ||entry.entryConfig?.aurora?.frozen!==true
         ||Number(entry.entryConfig.aurora.damageControlPercent)!==Number(settings.scarletNeedleCapitalAuroraDamageControlPercent)
         ||!(Number(entry.entryConfig.finalEntryConfirmation?.bookProof?.verifiedAtMs)>Date.now()-5000)
         ||Number(entry.entryConfig.aurora.originalContractCount)!==entry.count
         ||Number(entry.entryConfig.aurora.entryPriceCents)!==entry.entryPriceCents
         ||entry.entryConfig.aurora.dangerPriceCents!==entry.stopPriceCents)
        throw new Error('sn_sim_immutable_financial_parameters_invalid');
      // Settlement payout is capped at 100c. This economic check is independent
      // of Link/band and is re-evaluated under the durable runtime row lock.
      // Verify the previously frozen exit target before funding a new seat.
      if(!frozenRecoveryEconomicTargetMatches({entryConfig:entry.entryConfig,
        recovery:entry.entryConfig?.scarletNeedleCapitalRecovery,configuredTarget:settings.scarletNeedleCapitalMinProfitNetPerOriginalContractCents}))
        throw new Error('sn_capital_frozen_economic_target_mismatch_at_commit');
      const economic=maximumSettlementNetAdmission({entryPriceCents:entry.entryPriceCents,
        count:entry.count,entryFeeCents:live
          ?kalshiGeneralTakerFeeEstimateCents({count:entry.count,priceCents:entry.entryPriceCents})
          :entry.entryFeeCents,
        minimumNetPerOriginalContractCents:settings.scarletNeedleCapitalMinProfitNetPerOriginalContractCents});
      if(!economic.ok)throw new Error('sn_capital_economic_target_unreachable_at_commit');
      // The DB transaction serializes this group's seats. Validate the
      // previously committed contract footprint against the caller's frozen
      // REST depth witness; never grant an unlimited second SIM fill at a
      // price level that could only support the first seat.
      const priorQuantity=await client.query(`select coalesce(sum(e.count),0)::double precision as contracts
        from sag_scarlet_needle_recovery_seats_v1 x join sag_entries e on e.id=x.position_id
        where x.watch_id=$1 and x.status in ('FILLED','CLOSED','SUBMITTED','RECONCILE')`,[watch.id]);
      const priorCount=Number(priorQuantity.rows?.[0]?.contracts||0);
      const bookProof=entry.entryConfig?.finalEntryConfirmation?.bookProof;
      if(!Number.isFinite(priorCount)||priorCount<0||(!live&&!Number.isSafeInteger(priorCount))
         ||!Number.isSafeInteger(Number(bookProof?.availableAtLimitCount))
         ||Number(bookProof?.existingGroupQuantity)!==priorCount
         ||Number(bookProof?.availableAtLimitCount)<(live?0:priorCount)+entry.count)
        throw new Error('sn_sim_cumulative_rest_depth_or_group_changed');
      const duplicates=await client.query('select id,status from sag_entries where id=$1',[entry.id]);
      if(duplicates.rowCount)throw new Error('sn_sim_seat_already_consumed');
      const capacity=await client.query(`select count(*)::int as active from sag_entries
        where system_name=$1 and owner_id=$3 and mode=$4 and archived=false
          and ${CAPITAL_SQL} and concept_name=any($2::text[])
          and status in ('open','entry_pending','exit_pending','pending_recovery')`,
        [entry.systemName,PORTFOLIO_CONCEPT_NAMES,entry.ownerId,entry.mode]);
      if(Number(capacity.rows[0]?.active||0)>=Math.max(1,Number(settings.maxPositions)||1))
        throw new Error('sn_sim_global_capacity_exceeded');
      // Keep the existing Galactic Explosion cross-attack exact-ticker policy.
      // The configured GH Multiply seats for ONE verified Lightning parent are
      // a single bounded recovery group, not a cross-concept ticker bypass.
      if(settings.galacticExplosionEnabled!==true){
        const overlaps=await client.query(`select id,concept_name,source_trade_id from sag_entries
          where system_name=$1 and ticker=$2 and owner_id=$6 and mode=$7
          and archived=false and ${CAPITAL_SQL}
          and concept_name=any($3::text[])
          and status in ('open','entry_pending','exit_pending','pending_recovery')
          and not (concept_name=$4 and source_trade_id=$5)
          limit 1`,[entry.systemName,entry.ticker,PORTFOLIO_CONCEPT_NAMES,SN_CONCEPT,parent.id,entry.ownerId,entry.mode]);
        if(overlaps.rowCount)throw new Error('sn_sim_cross_attack_exact_ticker_conflict');
      }
      // LIVE pending cash is reserved per exchange shard, not by an
      // account-wide one-pending-order veto. The row-level transaction and
      // original parent/seat/capacity/ticker checks remain authoritative.
      if(live)await this.verifyQ17LivePendingCashAtCommit(entry,client);
      // A different owner's completed SIM profits must not finance this
      // owner's GH purchases. Legacy/open exposure in this owner's system
      // remains reserved even when its entry predates the current reset.
      if(!live){
        const cash=await this.simulationCashAggregate(entry.systemName,
          {simFeeCents:settings.simFeeCents,ownerId:entry.ownerId,
           realizedSinceMs:Number(settings.resetTimestampMs||0)},client);
        if(Number(settings.startingCapitalCents||0)+cash.realizedCents-cash.reservedCents
           <entry.count*entry.entryPriceCents+entry.entryFeeCents)
          throw new Error('sn_sim_insufficient_available_cash');
      }
      const seat=Number(stamp.seat);
      const seats=await client.query(`insert into sag_scarlet_needle_recovery_seats_v1(watch_id,seat,position_id,status)
        values($1,$2,$3,'RESERVED') on conflict do nothing returning seat`,[watch.id,seat,entry.id]);
      if(seats.rowCount!==1)throw new Error('sn_sim_seat_already_reserved');
      // The SQL fence has an independent scope/lineage/seat check. The capability
      // is transaction-local, never granted to caller-owned pooled queries.
      await client.query(live?"select set_config('sagittarius.sn2_live_entry','admitted',true)":"select set_config('sagittarius.sn2_sim_entry','admitted',true)");
      if(!isCurrent())throw new Error('sn_sim_authority_changed_at_insert');
      const allowed=live?AUTHORIZED_SN_LIVE_INSERTS:AUTHORIZED_SN_SIM_INSERTS;
      allowed.add(client);
      try{await this.insertEntry(entry,client);}finally{allowed.delete(client);}
      const seatUpdate=await client.query(`update sag_scarlet_needle_recovery_seats_v1 set status='${live?'RECONCILE':'FILLED'}'
        where watch_id=$1 and seat=$2 and position_id=$3 and status='RESERVED'`,[watch.id,seat,entry.id]);
      if(seatUpdate.rowCount!==1)throw new Error('sn_sim_seat_commit_missing');
      const remaining=await client.query('select count(*)::int as occupied from sag_scarlet_needle_recovery_seats_v1 where watch_id=$1',[watch.id]);
      if(Number(remaining.rows?.[0]?.occupied)===Number(watch.maximumSeats)){
        const consumed=await client.query(`update sag_scarlet_needle_recovery_watches_v1
          set status='CONSUMED',watch=watch||jsonb_build_object('status','CONSUMED',
            'qualified',false,'lastSignalReason','sn_sim_all_seats_consumed'),
            revision=revision+1,updated_at_ms=$2 where id=$1 and revision=$3`,
          [watch.id,Date.now(),Number(wRow.revision)]);
        if(consumed.rowCount!==1)throw new Error('sn_sim_group_consumed_revision_conflict');
      }
      if(!isCurrent())throw new Error('sn_sim_authority_changed_before_commit');
      await client.query('COMMIT');started=false;
      return {ok:true,entry,watchId:watch.id,seat};
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }

  async insertScarletNeedleCapitalSimulationEntry(entry,options={}){
    if(entry?.mode!=='SIMULATION')throw new Error('sn_sim_only');
    return this.insertScarletNeedleCapitalCapitalEntry(entry,options);
  }

  async insertScarletNeedleCapitalLiveEntry(entry,options={}){
    if(entry?.mode!=='LIVE')throw new Error('sn_live_only');
    return this.insertScarletNeedleCapitalCapitalEntry(entry,options);
  }

  /** Read-only durable proof used before AND during the broker queue. Never
   * grants capital permission on a reconstructed caller-side parent snapshot. */
  async verifyScarletNeedleCapitalLiveIntent(entry){
    const stamp=entry?.entryConfig?.scarletNeedleCapitalRecovery;
    if(entry?.conceptName!==SN_CONCEPT||entry?.mode!=='LIVE'||!entry?.entryClientOrderId
       ||stamp?.version!==SN_LIVE_VERSION)return {ok:false,reason:'sn_live_intent_missing'};
    const r=await this.pool.query(`select e.*, s.value as runtime, w.watch as recovery_watch,
      w.status as watch_status,w.revision as watch_revision,w.system_name as watch_system,
      w.owner_id as watch_owner,w.mode as watch_mode,w.reset_epoch as watch_epoch,
      w.parent_entry_id as watch_parent, x.status as seat_status,x.position_id as seat_position,
      p.id as parent_id, to_jsonb(p) as parent_record
      from sag_entries e join sag_settings s on s.key='runtime'
      left join sag_scarlet_needle_recovery_watches_v1 w on w.id=e.entry_config#>>'{scarletNeedleCapitalRecovery,watchId}'
      left join sag_scarlet_needle_recovery_seats_v1 x on x.watch_id=w.id
       and x.seat=(e.entry_config#>>'{scarletNeedleCapitalRecovery,seat}')::int
      left join sag_entries p on p.id=e.source_trade_id where e.id=$1`,[entry.id]);
    const raw=r.rows?.[0];if(!raw)return {ok:false,reason:'sn_live_intent_not_persisted'};
    const settings=sanitizeRuntimeSettings(raw.runtime||{}), cfg=raw.entry_config||{},saved=cfg.scarletNeedleCapitalRecovery||{};
    settings.liveArmed=raw.runtime?.liveArmed===true;
    if(entry.entryOrderId||raw.entry_order_id||entry.status!=='entry_pending'||raw.status!=='entry_pending'
      ||Number(entry.remainingCount)!==Number(entry.count)||Number(raw.remaining_count)!==Number(raw.count)
      ||Number(entry.entryFeeCents||0)!==0||Number(raw.entry_fee_cents||0)!==0
      ||Number(entry.exitFilledCount||0)!==0||Number(raw.exit_filled_count||0)!==0
      ||Number(entry.exitNotionalCents||0)!==0||Number(raw.exit_notional_cents||0)!==0)
      return {ok:false,reconcileOnly:true,reason:'sn_live_intent_already_receipted_or_reconciled'};
    if(authorityHash(cfg)!==authorityHash(entry.entryConfig))
      return {ok:false,reconcileOnly:true,reason:'sn_live_intent_configuration_changed'};
    if(raw.concept_name!==SN_CONCEPT||raw.execution_class!=='CAPITAL'||raw.mode!=='LIVE'
       ||raw.status!=='entry_pending'||raw.entry_client_order_id!==entry.entryClientOrderId
       ||raw.entry_order_id||raw.id!==stamp.positionId||String(raw.source_trade_id)!==String(stamp.parentEntryId)
       ||raw.count!==entry.count||Number(raw.entry_price_cents)!==Number(entry.entryPriceCents)
       ||raw.system_name!==entry.systemName||raw.owner_id!==entry.ownerId
       ||raw.ticker!==entry.ticker||raw.event_ticker!==entry.eventTicker
       ||saved.version!==SN_LIVE_VERSION||saved.watchId!==stamp.watchId
       ||saved.positionId!==stamp.positionId||Number(saved.seat)!==Number(stamp.seat)
       ||saved.watchRevision!==stamp.watchRevision
       ||raw.seat_position!==entry.id||raw.seat_status!=='RECONCILE'
       ||!['WATCHING','CONSUMED'].includes(raw.watch_status)
       ||raw.watch_system!==entry.systemName||raw.watch_owner!==entry.ownerId
       ||raw.watch_mode!=='LIVE'||Number(raw.watch_epoch)!==Number(settings.resetTimestampMs||0)
       ||raw.watch_parent!==entry.sourceTradeId
       ||raw.recovery_watch?.link!==saved.capturedSettings?.link
       ||raw.recovery_watch?.link!==settings.scarletNeedleCapitalLinkEnabled
       ||settings.engineActive!==true||settings.scarletNeedleCapitalEnabled!==true
       ||settings.liveArmed!==true||settings.mode!=='LIVE'||settings.systemName!==entry.systemName
       ||settings.ownerId!==entry.ownerId||Number(settings.resetTimestampMs||0)!==Number(cfg.resetTimestampMs||0)
       ||Number(saved.watchRevision)>Number(raw.watch_revision)
       ||cfg.scarletNeedleCapitalSettingsFingerprint!==scarletNeedleCapitalSettingsFingerprint(settings)
       ||cfg.aurora?.frozen!==true||cfg.auroraPending?.exactFillRequired!==true
       ||Number(cfg.auroraDamageControlPercent)!==Number(settings.scarletNeedleCapitalAuroraDamageControlPercent))
      return {ok:false,reason:'sn_live_intent_operator_or_seat_changed'};
    const parent=raw.parent_record?rowEntry(raw.parent_record):null;
    const loss=verifiedSagittariusArrowLoss(parent,settings);
    if(!loss.ok)return {ok:false,reason:'sn_live_parent_drift:'+loss.reason};
    const origin=await this.verifyIndependentArrowRecoveryOrigin(parent,settings);
    if(!origin.ok)return origin;
    // Consuming the final seat deliberately makes its watch terminal and
    // clears qualified. That must NOT revoke the SAME already-committed BUY
    // intent; any nonterminal watch retraction must still deny dispatch.
    if((raw.watch_status!=='CONSUMED' && raw.recovery_watch?.qualified!==true)
       ||!recoveryLiveSignalRetained(raw,saved,'sn'))
      return {ok:false,reason:'sn_live_signal_proof_missing'};
    return {ok:true,reason:'sn_live_persisted_intent_current'};
  }

  /** A locally refused BUY or explicit broker hard reject can relinquish its
   * unresolved intent only if no authoritative order ID was attached.
   * Seats stay terminal and are not reused by a delayed callback/restart. */
  async rejectScarletNeedleCapitalUnsubmittedIntent(entry,{reason='dispatch_rejected',brokerRejected=false}={}){
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      const row=await client.query('select * from sag_entries where id=$1 for update',[entry.id]);
      const e=row.rows?.[0];
      if(!e||e.status!=='entry_pending'||e.entry_order_id||e.entry_client_order_id!==entry.entryClientOrderId
        ||entry.status!=='entry_pending'||entry.entryOrderId||entry.mode!=='LIVE'
        ||e.mode!=='LIVE'||e.concept_name!==SN_CONCEPT||e.execution_class!=='CAPITAL'||e.archived===true
        ||e.system_name!==entry.systemName||e.owner_id!==entry.ownerId||e.ticker!==entry.ticker
        ||e.event_ticker!==entry.eventTicker||e.source_trade_id!==entry.sourceTradeId
        ||Number(e.count)!==Number(entry.count)||Number(e.entry_price_cents)!==Number(entry.entryPriceCents)
        ||Number(e.remaining_count)!==Number(e.count)||Number(entry.remainingCount)!==Number(entry.count)
        ||Number(e.entry_fee_cents||0)!==0||Number(entry.entryFeeCents||0)!==0
        ||Number(e.exit_filled_count||0)!==0||Number(entry.exitFilledCount||0)!==0
        ||Number(e.exit_notional_cents||0)!==0||Number(entry.exitNotionalCents||0)!==0
        ||authorityHash(e.entry_config)!==authorityHash(entry.entryConfig))
        throw new Error('sn_live_intent_no_longer_safe_to_reject');
      if(e.entry_config?.scarletNeedleCapitalRecovery?.version!==SN_LIVE_VERSION)
        throw new Error('sn_live_rejection_lineage_invalid');
      await client.query(`update sag_entries set status='rejected',remaining_count=0,
        close_reason=$2,updated_at_ms=$3 where id=$1 and status='entry_pending'`,
        [entry.id,brokerRejected?'sn_broker_definite_reject':'sn_never_transmitted:'+String(reason).slice(0,90),Date.now()]);
      await client.query(`update sag_scarlet_needle_recovery_seats_v1 set status='REJECTED'
        where position_id=$1 and status='RECONCILE'`,[entry.id]);
      await client.query('COMMIT');started=false;
      return {ok:true};
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }


  // MEGAWAVE PR3: independently protected GH-equivalent transactional seats.
  /** PR3 SIM/LIVE transactional capital admission; LIVE creates only a durable
   * pending intent, never a broker fill or direct permission to POST.
   * Runtime/parent/watch/seat lock order is global and deterministic. No BUY or
   * portfolio row exists unless all constraints commit atomically. Each child
   * remains in the ordinary protective ProfitGuard ledger after GH is disabled.
   */
  async insertPegasusRyuSeiKenCapitalCapitalEntry(entry,{quote,isCurrent=()=>true}={}){
    const live=entry?.mode==='LIVE';
    if(entry?.conceptName!==PR_CONCEPT||!['SIMULATION','LIVE'].includes(entry?.mode)
       ||entry.entryConfig?.pegasusRyuSeiKenCapitalRecovery?.version!==(live?PR_LIVE_VERSION:PR_SIM_VERSION)
       ||(live&&(entry.status!=='entry_pending'||!entry.entryClientOrderId))
       ||(!live&&entry.status!=='open')
       ||!quote||typeof isCurrent!=='function')throw new Error('pr_sim_atomic_entry_contract_required');
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      await client.query("set local lock_timeout='1500ms'");
      await client.query("set local statement_timeout='5000ms'");
      const runtime=await client.query("select value from sag_settings where key='runtime' for update");
      const persistedRuntime=runtime.rows?.[0]?.value||{};
      const settings=sanitizeRuntimeSettings(persistedRuntime);
      // The sanitizer intentionally disarms startup configuration; here the
      // PostgreSQL runtime row is the durable operator truth under FOR UPDATE.
      settings.liveArmed=persistedRuntime.liveArmed===true;
      const stamp=entry.entryConfig.pegasusRyuSeiKenCapitalRecovery;
      if(!isCurrent()||entry.entryConfig?.pegasusRyuSeiKenCapitalSettingsFingerprint!==pegasusRyuSeiKenCapitalSettingsFingerprint(settings)
         ||settings.engineActive!==true||settings.pegasusRyuSeiKenCapitalEnabled!==true
         ||settings.mode!==entry.mode||(live&&settings.liveArmed!==true)||settings.systemName!==entry.systemName
         ||settings.ownerId!==entry.ownerId
         ||Number(settings.resetTimestampMs||0)!==Number(entry.entryConfig.resetTimestampMs||0))
        throw new Error('pr_sim_current_operator_scope_required');
      const found=await client.query('select * from sag_pegasus_ryu_sei_ken_recovery_watches_v1 where id=$1 for update',[stamp.watchId]);
      const wRow=found.rows[0];
      if(!wRow||wRow.status!=='WATCHING'||wRow.system_name!==entry.systemName
         ||wRow.owner_id!==entry.ownerId||wRow.mode!==entry.mode
         ||Number(wRow.reset_epoch)!==Number(settings.resetTimestampMs||0))
        throw new Error('pr_sim_watch_not_current');
      const parentResult=await client.query('select * from sag_entries where id=$1 for share',[wRow.parent_entry_id]);
      const parent=parentResult.rows[0]?rowEntry(parentResult.rows[0]):null;
      const watch={...wRow.watch,id:wRow.id,revision:Number(wRow.revision),status:wRow.status};
      const check=pegasusRyuSeiKenCapitalAdmissionDecision({watch,seat:Number(stamp.seat),settings,quote,parent});
      if(!check.ok||check.positionId!==entry.id||watch.parentEntryId!==entry.sourceTradeId
         ||Number(stamp.watchRevision)!==Number(wRow.revision)
         ||!watch.qualified||!Number.isFinite(Number(watch.lastQuoteAtMs))||Number(watch.lastQuoteAtMs)<=0
         ||Number(watch.lastQuoteAtMs)>Number(quote.quoteAtMs)
         ||(Object.hasOwn(stamp,'signalQuoteAtMs')&&Number(stamp.signalQuoteAtMs)!==Number(watch.lastQuoteAtMs)))
        throw new Error(`pr_sim_parent_or_signal_changed:${check.reason||'watch_drift'}`);
      
      if(!Number.isSafeInteger(entry.count)||entry.count<1
         ||!(entry.entryPriceCents>=Number(quote.yesAsk))
         ||!pegasusRyuSeiKenCapitalOperatorBandAllowed(watch,entry.entryPriceCents,settings)
         ||!pegasusRyuSeiKenCapitalSpreadAllowed(quote,settings)
         ||entry.count*entry.entryPriceCents>Number(settings.pegasusRyuSeiKenCapitalStakeCents)
         ||(live?entry.entryFeeCents!==0:entry.entryFeeCents!==Number(settings.simFeeCents||0)*entry.count)
         ||entry.entryConfig?.aurora?.frozen!==true
         ||Number(entry.entryConfig.aurora.damageControlPercent)!==Number(settings.pegasusRyuSeiKenCapitalAuroraDamageControlPercent)
         ||!(Number(entry.entryConfig.finalEntryConfirmation?.bookProof?.verifiedAtMs)>Date.now()-5000)
         ||Number(entry.entryConfig.aurora.originalContractCount)!==entry.count
         ||Number(entry.entryConfig.aurora.entryPriceCents)!==entry.entryPriceCents
         ||entry.entryConfig.aurora.dangerPriceCents!==entry.stopPriceCents)
        throw new Error('pr_sim_immutable_financial_parameters_invalid');
      // Settlement payout is capped at 100c. This economic check is independent
      // of Link/band and is re-evaluated under the durable runtime row lock.
      // Verify the previously frozen exit target before funding a new seat.
      if(!frozenRecoveryEconomicTargetMatches({entryConfig:entry.entryConfig,
        recovery:entry.entryConfig?.pegasusRyuSeiKenCapitalRecovery,configuredTarget:settings.pegasusRyuSeiKenCapitalMinProfitNetPerOriginalContractCents}))
        throw new Error('pr_capital_frozen_economic_target_mismatch_at_commit');
      const economic=maximumSettlementNetAdmission({entryPriceCents:entry.entryPriceCents,
        count:entry.count,entryFeeCents:live
          ?kalshiGeneralTakerFeeEstimateCents({count:entry.count,priceCents:entry.entryPriceCents})
          :entry.entryFeeCents,
        minimumNetPerOriginalContractCents:settings.pegasusRyuSeiKenCapitalMinProfitNetPerOriginalContractCents});
      if(!economic.ok)throw new Error('pr_capital_economic_target_unreachable_at_commit');
      // The DB transaction serializes this group's seats. Validate the
      // previously committed contract footprint against the caller's frozen
      // REST depth witness; never grant an unlimited second SIM fill at a
      // price level that could only support the first seat.
      const priorQuantity=await client.query(`select coalesce(sum(e.count),0)::double precision as contracts
        from sag_pegasus_ryu_sei_ken_recovery_seats_v1 x join sag_entries e on e.id=x.position_id
        where x.watch_id=$1 and x.status in ('FILLED','CLOSED','SUBMITTED','RECONCILE')`,[watch.id]);
      const priorCount=Number(priorQuantity.rows?.[0]?.contracts||0);
      const bookProof=entry.entryConfig?.finalEntryConfirmation?.bookProof;
      if(!Number.isFinite(priorCount)||priorCount<0||(!live&&!Number.isSafeInteger(priorCount))
         ||!Number.isSafeInteger(Number(bookProof?.availableAtLimitCount))
         ||Number(bookProof?.existingGroupQuantity)!==priorCount
         ||Number(bookProof?.availableAtLimitCount)<(live?0:priorCount)+entry.count)
        throw new Error('pr_sim_cumulative_rest_depth_or_group_changed');
      const duplicates=await client.query('select id,status from sag_entries where id=$1',[entry.id]);
      if(duplicates.rowCount)throw new Error('pr_sim_seat_already_consumed');
      const capacity=await client.query(`select count(*)::int as active from sag_entries
        where system_name=$1 and owner_id=$3 and mode=$4 and archived=false
          and ${CAPITAL_SQL} and concept_name=any($2::text[])
          and status in ('open','entry_pending','exit_pending','pending_recovery')`,
        [entry.systemName,PORTFOLIO_CONCEPT_NAMES,entry.ownerId,entry.mode]);
      if(Number(capacity.rows[0]?.active||0)>=Math.max(1,Number(settings.maxPositions)||1))
        throw new Error('pr_sim_global_capacity_exceeded');
      // Keep the existing Galactic Explosion cross-attack exact-ticker policy.
      // The configured GH Multiply seats for ONE verified Lightning parent are
      // a single bounded recovery group, not a cross-concept ticker bypass.
      if(settings.galacticExplosionEnabled!==true){
        const overlaps=await client.query(`select id,concept_name,source_trade_id from sag_entries
          where system_name=$1 and ticker=$2 and owner_id=$6 and mode=$7
          and archived=false and ${CAPITAL_SQL}
          and concept_name=any($3::text[])
          and status in ('open','entry_pending','exit_pending','pending_recovery')
          and not (concept_name=$4 and source_trade_id=$5)
          limit 1`,[entry.systemName,entry.ticker,PORTFOLIO_CONCEPT_NAMES,PR_CONCEPT,parent.id,entry.ownerId,entry.mode]);
        if(overlaps.rowCount)throw new Error('pr_sim_cross_attack_exact_ticker_conflict');
      }
      // LIVE pending cash is reserved per exchange shard, not by an
      // account-wide one-pending-order veto. The row-level transaction and
      // original parent/seat/capacity/ticker checks remain authoritative.
      if(live)await this.verifyQ17LivePendingCashAtCommit(entry,client);
      // A different owner's completed SIM profits must not finance this
      // owner's GH purchases. Legacy/open exposure in this owner's system
      // remains reserved even when its entry predates the current reset.
      if(!live){
        const cash=await this.simulationCashAggregate(entry.systemName,
          {simFeeCents:settings.simFeeCents,ownerId:entry.ownerId,
           realizedSinceMs:Number(settings.resetTimestampMs||0)},client);
        if(Number(settings.startingCapitalCents||0)+cash.realizedCents-cash.reservedCents
           <entry.count*entry.entryPriceCents+entry.entryFeeCents)
          throw new Error('pr_sim_insufficient_available_cash');
      }
      const seat=Number(stamp.seat);
      const seats=await client.query(`insert into sag_pegasus_ryu_sei_ken_recovery_seats_v1(watch_id,seat,position_id,status)
        values($1,$2,$3,'RESERVED') on conflict do nothing returning seat`,[watch.id,seat,entry.id]);
      if(seats.rowCount!==1)throw new Error('pr_sim_seat_already_reserved');
      // The SQL fence has an independent scope/lineage/seat check. The capability
      // is transaction-local, never granted to caller-owned pooled queries.
      await client.query(live?"select set_config('sagittarius.pr3_live_entry','admitted',true)":"select set_config('sagittarius.pr3_sim_entry','admitted',true)");
      if(!isCurrent())throw new Error('pr_sim_authority_changed_at_insert');
      const allowed=live?AUTHORIZED_PR_LIVE_INSERTS:AUTHORIZED_PR_SIM_INSERTS;
      allowed.add(client);
      try{await this.insertEntry(entry,client);}finally{allowed.delete(client);}
      const seatUpdate=await client.query(`update sag_pegasus_ryu_sei_ken_recovery_seats_v1 set status='${live?'RECONCILE':'FILLED'}'
        where watch_id=$1 and seat=$2 and position_id=$3 and status='RESERVED'`,[watch.id,seat,entry.id]);
      if(seatUpdate.rowCount!==1)throw new Error('pr_sim_seat_commit_missing');
      const remaining=await client.query('select count(*)::int as occupied from sag_pegasus_ryu_sei_ken_recovery_seats_v1 where watch_id=$1',[watch.id]);
      if(Number(remaining.rows?.[0]?.occupied)===Number(watch.maximumSeats)){
        const consumed=await client.query(`update sag_pegasus_ryu_sei_ken_recovery_watches_v1
          set status='CONSUMED',watch=watch||jsonb_build_object('status','CONSUMED',
            'qualified',false,'lastSignalReason','pr_sim_all_seats_consumed'),
            revision=revision+1,updated_at_ms=$2 where id=$1 and revision=$3`,
          [watch.id,Date.now(),Number(wRow.revision)]);
        if(consumed.rowCount!==1)throw new Error('pr_sim_group_consumed_revision_conflict');
      }
      if(!isCurrent())throw new Error('pr_sim_authority_changed_before_commit');
      await client.query('COMMIT');started=false;
      return {ok:true,entry,watchId:watch.id,seat};
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }

  async insertPegasusRyuSeiKenCapitalSimulationEntry(entry,options={}){
    if(entry?.mode!=='SIMULATION')throw new Error('pr_sim_only');
    return this.insertPegasusRyuSeiKenCapitalCapitalEntry(entry,options);
  }

  async insertPegasusRyuSeiKenCapitalLiveEntry(entry,options={}){
    if(entry?.mode!=='LIVE')throw new Error('pr_live_only');
    return this.insertPegasusRyuSeiKenCapitalCapitalEntry(entry,options);
  }

  /** Read-only durable proof used before AND during the broker queue. Never
   * grants capital permission on a reconstructed caller-side parent snapshot. */
  async verifyPegasusRyuSeiKenCapitalLiveIntent(entry){
    const stamp=entry?.entryConfig?.pegasusRyuSeiKenCapitalRecovery;
    if(entry?.conceptName!==PR_CONCEPT||entry?.mode!=='LIVE'||!entry?.entryClientOrderId
       ||stamp?.version!==PR_LIVE_VERSION)return {ok:false,reason:'pr_live_intent_missing'};
    const r=await this.pool.query(`select e.*, s.value as runtime, w.watch as recovery_watch,
      w.status as watch_status,w.revision as watch_revision,w.system_name as watch_system,
      w.owner_id as watch_owner,w.mode as watch_mode,w.reset_epoch as watch_epoch,
      w.parent_entry_id as watch_parent, x.status as seat_status,x.position_id as seat_position,
      p.id as parent_id, to_jsonb(p) as parent_record
      from sag_entries e join sag_settings s on s.key='runtime'
      left join sag_pegasus_ryu_sei_ken_recovery_watches_v1 w on w.id=e.entry_config#>>'{pegasusRyuSeiKenCapitalRecovery,watchId}'
      left join sag_pegasus_ryu_sei_ken_recovery_seats_v1 x on x.watch_id=w.id
       and x.seat=(e.entry_config#>>'{pegasusRyuSeiKenCapitalRecovery,seat}')::int
      left join sag_entries p on p.id=e.source_trade_id where e.id=$1`,[entry.id]);
    const raw=r.rows?.[0];if(!raw)return {ok:false,reason:'pr_live_intent_not_persisted'};
    const settings=sanitizeRuntimeSettings(raw.runtime||{}), cfg=raw.entry_config||{},saved=cfg.pegasusRyuSeiKenCapitalRecovery||{};
    settings.liveArmed=raw.runtime?.liveArmed===true;
    if(entry.entryOrderId||raw.entry_order_id||entry.status!=='entry_pending'||raw.status!=='entry_pending'
      ||Number(entry.remainingCount)!==Number(entry.count)||Number(raw.remaining_count)!==Number(raw.count)
      ||Number(entry.entryFeeCents||0)!==0||Number(raw.entry_fee_cents||0)!==0
      ||Number(entry.exitFilledCount||0)!==0||Number(raw.exit_filled_count||0)!==0
      ||Number(entry.exitNotionalCents||0)!==0||Number(raw.exit_notional_cents||0)!==0)
      return {ok:false,reconcileOnly:true,reason:'pr_live_intent_already_receipted_or_reconciled'};
    if(authorityHash(cfg)!==authorityHash(entry.entryConfig))
      return {ok:false,reconcileOnly:true,reason:'pr_live_intent_configuration_changed'};
    if(raw.concept_name!==PR_CONCEPT||raw.execution_class!=='CAPITAL'||raw.mode!=='LIVE'
       ||raw.status!=='entry_pending'||raw.entry_client_order_id!==entry.entryClientOrderId
       ||raw.entry_order_id||raw.id!==stamp.positionId||String(raw.source_trade_id)!==String(stamp.parentEntryId)
       ||raw.count!==entry.count||Number(raw.entry_price_cents)!==Number(entry.entryPriceCents)
       ||raw.system_name!==entry.systemName||raw.owner_id!==entry.ownerId
       ||raw.ticker!==entry.ticker||raw.event_ticker!==entry.eventTicker
       ||saved.version!==PR_LIVE_VERSION||saved.watchId!==stamp.watchId
       ||saved.positionId!==stamp.positionId||Number(saved.seat)!==Number(stamp.seat)
       ||saved.watchRevision!==stamp.watchRevision
       ||raw.seat_position!==entry.id||raw.seat_status!=='RECONCILE'
       ||!['WATCHING','CONSUMED'].includes(raw.watch_status)
       ||raw.watch_system!==entry.systemName||raw.watch_owner!==entry.ownerId
       ||raw.watch_mode!=='LIVE'||Number(raw.watch_epoch)!==Number(settings.resetTimestampMs||0)
       ||raw.watch_parent!==entry.sourceTradeId
       ||raw.recovery_watch?.link!==saved.capturedSettings?.link
       ||raw.recovery_watch?.link!==settings.pegasusRyuSeiKenCapitalLinkEnabled
       ||settings.engineActive!==true||settings.pegasusRyuSeiKenCapitalEnabled!==true
       ||settings.liveArmed!==true||settings.mode!=='LIVE'||settings.systemName!==entry.systemName
       ||settings.ownerId!==entry.ownerId||Number(settings.resetTimestampMs||0)!==Number(cfg.resetTimestampMs||0)
       ||Number(saved.watchRevision)>Number(raw.watch_revision)
       ||cfg.pegasusRyuSeiKenCapitalSettingsFingerprint!==pegasusRyuSeiKenCapitalSettingsFingerprint(settings)
       ||cfg.aurora?.frozen!==true||cfg.auroraPending?.exactFillRequired!==true
       ||Number(cfg.auroraDamageControlPercent)!==Number(settings.pegasusRyuSeiKenCapitalAuroraDamageControlPercent))
      return {ok:false,reason:'pr_live_intent_operator_or_seat_changed'};
    const parent=raw.parent_record?rowEntry(raw.parent_record):null;
    const loss=verifiedScarletNeedleRecoveryLoss(parent,settings);
    if(!loss.ok)return {ok:false,reason:'pr_live_parent_drift:'+loss.reason};
    // Consuming the final seat deliberately makes its watch terminal and
    // clears qualified. That must NOT revoke the SAME already-committed BUY
    // intent; any nonterminal watch retraction must still deny dispatch.
    if((raw.watch_status!=='CONSUMED' && raw.recovery_watch?.qualified!==true)
       ||!recoveryLiveSignalRetained(raw,saved,'pr'))
      return {ok:false,reason:'pr_live_signal_proof_missing'};
    return {ok:true,reason:'pr_live_persisted_intent_current'};
  }

  /** A locally refused BUY or explicit broker hard reject can relinquish its
   * unresolved intent only if no authoritative order ID was attached.
   * Seats stay terminal and are not reused by a delayed callback/restart. */
  async rejectPegasusRyuSeiKenCapitalUnsubmittedIntent(entry,{reason='dispatch_rejected',brokerRejected=false}={}){
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      const row=await client.query('select * from sag_entries where id=$1 for update',[entry.id]);
      const e=row.rows?.[0];
      if(!e||e.status!=='entry_pending'||e.entry_order_id||e.entry_client_order_id!==entry.entryClientOrderId
        ||entry.status!=='entry_pending'||entry.entryOrderId||entry.mode!=='LIVE'
        ||e.mode!=='LIVE'||e.concept_name!==PR_CONCEPT||e.execution_class!=='CAPITAL'||e.archived===true
        ||e.system_name!==entry.systemName||e.owner_id!==entry.ownerId||e.ticker!==entry.ticker
        ||e.event_ticker!==entry.eventTicker||e.source_trade_id!==entry.sourceTradeId
        ||Number(e.count)!==Number(entry.count)||Number(e.entry_price_cents)!==Number(entry.entryPriceCents)
        ||Number(e.remaining_count)!==Number(e.count)||Number(entry.remainingCount)!==Number(entry.count)
        ||Number(e.entry_fee_cents||0)!==0||Number(entry.entryFeeCents||0)!==0
        ||Number(e.exit_filled_count||0)!==0||Number(entry.exitFilledCount||0)!==0
        ||Number(e.exit_notional_cents||0)!==0||Number(entry.exitNotionalCents||0)!==0
        ||authorityHash(e.entry_config)!==authorityHash(entry.entryConfig))
        throw new Error('pr_live_intent_no_longer_safe_to_reject');
      if(e.entry_config?.pegasusRyuSeiKenCapitalRecovery?.version!==PR_LIVE_VERSION)
        throw new Error('pr_live_rejection_lineage_invalid');
      await client.query(`update sag_entries set status='rejected',remaining_count=0,
        close_reason=$2,updated_at_ms=$3 where id=$1 and status='entry_pending'`,
        [entry.id,brokerRejected?'pr_broker_definite_reject':'pr_never_transmitted:'+String(reason).slice(0,90),Date.now()]);
      await client.query(`update sag_pegasus_ryu_sei_ken_recovery_seats_v1 set status='REJECTED'
        where position_id=$1 and status='RECONCILE'`,[entry.id]);
      await client.query('COMMIT');started=false;
      return {ok:true};
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }


  // CW1 isolated Great Horn-loss second-recovery authority. The original GH functions above are untouched.
  async armCrystalWallWatchFromClosedGreatHorn(parentId){
    // A verified loss creates observation only. Seat/BUY authority is separate.
    // Re-read the database under a row lock: callback objects are never authoritative.
    const client=await this.pool.connect();
    try{
      await client.query('BEGIN');
      const runtime=await client.query("select value from sag_settings where key='runtime' for share");
      const settings=sanitizeRuntimeSettings(runtime.rows[0]?.value||{});
      if(settings.crystalWallRecoveryEnabled!==true||settings.engineActive!==true){await client.query('ROLLBACK');return {ok:false,reason:'cw1_disabled'};}
      const rows=await client.query('select * from sag_entries where id=$1 for share',[String(parentId||'')]);
      const parent=rows.rows[0]?rowEntry(rows.rows[0]):null;
      const loss=verifiedGreatHornLoss(parent,settings);
      if(!loss.ok){await client.query('ROLLBACK');return loss;}
      const built=crystalWallRecoveryWatchFromLoss(loss,settings);
      if(!built.ok){await client.query('ROLLBACK');return built;}
      const w=built.watch;
      const result=await client.query(`insert into sag_crystal_wall_recovery_watches_v1
         (id,version,system_name,owner_id,mode,reset_epoch,parent_entry_id,ticker,event_ticker,status,revision,watch,updated_at_ms)
         values($1,$2,$3,$4,$5,$6,$7,$8,$9,'WATCHING',1,$10,$11)
         on conflict(system_name,owner_id,mode,reset_epoch,parent_entry_id) do nothing returning id`,
        [w.id,w.version,w.systemName,w.ownerId,w.mode,w.resetEpoch,w.parentEntryId,w.ticker,w.eventTicker,w,Date.now()]);
      await client.query('COMMIT');
      return {ok:true,status:result.rowCount?'WATCHING_CREATED':'WATCH_ALREADY_PRESENT',watchId:w.id};
    }catch(error){try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }
  /** Replay missed close-notification callbacks after restart, by keyset.
   * A page only identifies possible parents. armCrystalWallWatchFromClosedGreatHorn
   * rechecks all evidence and scope under locks; its unique parent key ensures
   * callback+replay and concurrent workers cannot create duplicate watches.
   */
  async crystalWallRecoveryMissingParentPage(scope,{limit=8,beforeClosedMs=Number.MAX_SAFE_INTEGER,beforeId='\uffff'}={}){
    const lim=Math.max(1,Math.min(32,Math.floor(Number(limit)||8)));
    const [cursorClosedMs,cursorId]=closedCapitalReplayCursor(scope,beforeClosedMs,beforeId);
      const r=await this.pool.query(`select e.id,e.closed_at_ms,e.ticker from sag_entries e
      where e.system_name=$1 and e.owner_id=$2 and e.mode=$3
        and e.opened_at_ms >= $4 and e.archived=false
        and e.execution_class='CAPITAL' and e.concept_name='Great Horn Recovery'
        and e.status='closed' and e.pnl_cents<0 and e.remaining_count=0
        and e.closed_at_ms is not null and e.closed_at_ms <= $5
        and (e.closed_at_ms < $6 or (e.closed_at_ms=$6 and e.id < $7))
        and not exists(select 1 from sag_crystal_wall_recovery_watches_v1 w
          where w.system_name=$1 and w.owner_id=$2 and w.mode=$3 and w.reset_epoch=$4
            and w.parent_entry_id=e.id)
      order by e.closed_at_ms desc,e.id desc limit $8`,
      [scope.systemName,scope.ownerId,scope.mode,Number(scope.resetTimestampMs||0),Date.now(),
       cursorClosedMs,cursorId,lim]);
    return closedCapitalReplayRows(r.rows);
  }
  /** Claim a bounded and fair observation page, not an execution authority.
   * FOR UPDATE SKIP LOCKED plus scan cursor prevents stalled parents monopolizing
   * the queue while protecting against concurrent scheduler processes.
   */
  /** Durable subscriptions for unresolved recovery watches, including after a
   * process restart or after the final GreatHorn position was removed. Scope
   * and bounded limit prevent leaking other operator/reset watch identities. */
  async crystalWallRecoveryActiveTickers(scope,{limit=256}={}){
    const lim=Math.max(1,Math.min(256,Math.floor(Number(limit)||256)));
    // One Great Horn market can generate hundreds of separate losing seats.
    // Limit distinct ACTIVE markets, never raw watch rows: otherwise a single
    // crowded ticker could evict every other unresolved recovery subscription
    // following restart. Oldest scanned markets take priority for fairness.
    const r=await this.pool.query(`select ticker from sag_crystal_wall_recovery_watches_v1
      where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
        and status='WATCHING' and ticker<>''
      group by ticker order by min(last_scan_ms) asc,ticker asc
      limit $5`,[scope.systemName,scope.ownerId,scope.mode,Number(scope.resetTimestampMs||0),lim]);
    return [...new Set(r.rows.map(row=>String(row.ticker||'')).filter(Boolean))];
  }
  async crystalWallRecoveryObservationPage(scope,{limit=24,priorityWatchIds=[],priorityTickers=[]}={}){
    const lim=Math.max(1,Math.min(64,Math.floor(Number(limit)||24)));
    const ids=[...new Set((Array.isArray(priorityWatchIds)?priorityWatchIds:[]).map(String).filter(Boolean))].slice(0,32);
    const tickers=[...new Set((Array.isArray(priorityTickers)?priorityTickers:[]).map(String).filter(Boolean))].slice(0,16);
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      await client.query("set local statement_timeout='4000ms'");
      const r=await client.query(`with due as (
        select id from sag_crystal_wall_recovery_watches_v1
        where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
        and status='WATCHING'
        order by case when id=any($7::text[]) then 0
                      when ticker=any($8::text[]) then 1 else 2 end,
                 last_scan_ms asc,updated_at_ms asc,id asc
        limit $5 for update skip locked
      ) update sag_crystal_wall_recovery_watches_v1 w set last_scan_ms=$6
        from due where w.id=due.id returning w.id,w.revision,w.watch`,
        [scope.systemName,scope.ownerId,scope.mode,Number(scope.resetTimestampMs||0),lim,Date.now(),ids,tickers]);
      await client.query('COMMIT');started=false;
      return r.rows.map(row=>({...row.watch,revision:Number(row.revision),id:row.id}));
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }
  /** CAS persistence of one immutable, ordered observation. No row created
   * here can enter a position, reserve cash, or submit a broker request.
   */
  async crystalWallRecoveryObserve(watchId,quote){
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      await client.query("set local lock_timeout='1000ms'");
      await client.query("set local statement_timeout='4000ms'");
      const runtime=await client.query("select value from sag_settings where key='runtime' for share");
      const settings=sanitizeRuntimeSettings(runtime.rows[0]?.value||{});
      if(settings.engineActive!==true||settings.crystalWallRecoveryEnabled!==true){await client.query('ROLLBACK');started=false;return {ok:false,reason:'cw1_observation_paused'};}
      const r=await client.query('select * from sag_crystal_wall_recovery_watches_v1 where id=$1 for update',[String(watchId||'')]);
      const row=r.rows[0];
      if(!row||row.status!=='WATCHING'||String(row.system_name)!==String(settings.systemName)
        ||String(row.owner_id)!==String(settings.ownerId)||String(row.mode)!==String(settings.mode)
        ||Number(row.reset_epoch)!==Number(settings.resetTimestampMs||0)){
        await client.query('ROLLBACK');started=false;return {ok:false,reason:'cw1_watch_scope_or_status_changed'};
      }
      const parent=await client.query('select * from sag_entries where id=$1 for share',[row.parent_entry_id]);
      const proof=verifiedGreatHornLoss(parent.rows[0]?rowEntry(parent.rows[0]):null,settings);
      if(!proof.ok){await client.query('ROLLBACK');started=false;return {ok:false,reason:`cw1_parent_drift:${proof.reason}`};}
      const current={...row.watch,revision:Number(row.revision)};
      if(current.id!==row.id||current.version!==row.version||String(current.parentEntryId)!==String(row.parent_entry_id))
        throw new Error('cw1_corrupted_watch_identity');
      const transition=crystalWallRecoveryObservationStep(current,quote,settings);
      if(!transition.ok||!transition.changed){await client.query('COMMIT');started=false;return {...transition,watchId:row.id};}
      const next=transition.watch;
      const revision=Number(row.revision)+1;
      const updated=await client.query(`update sag_crystal_wall_recovery_watches_v1
        set status=$2,revision=$3,watch=$4,updated_at_ms=$5
        where id=$1 and revision=$6 returning revision`,
        [row.id,next.status,revision,{...next,revision},Date.now(),Number(row.revision)]);
      if(updated.rowCount!==1)throw new Error('cw1_observation_revision_conflict');
      await client.query('COMMIT');started=false;
      return {ok:true,changed:true,reason:transition.reason,watchId:row.id,
        status:next.status,signalQualified:next.qualified===true,revision,watch:{...next,revision}};
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }
  async crystalWallRecoveryWatchSummary(scope){
    const r=await this.pool.query(`select status,count(*)::int as n from sag_crystal_wall_recovery_watches_v1
      where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4 group by status`,
      [scope.systemName,scope.ownerId,scope.mode,Number(scope.resetTimestampMs||0)]);
    return {version:'CW1-WATCH-AND-CAPITAL',capitalAdmission:scope.mode==='SIMULATION'?'SIM_CAPITAL_NATIVE_VERIFICATION_PENDING':'LIVE_BROKER_NATIVE_VERIFICATION_PENDING',byStatus:Object.fromEntries(r.rows.map(x=>[x.status,Number(x.n)]))};
  }
  /** CW1-P0 bounded, scope-isolated read model. Called only by explicit
   * diagnostic/ledger export; never on the trading hot path or every SSE tick.
   * Do not export secrets, raw broker payloads or unbounded watch JSON. */
  async crystalWallRecoveryDiagnosticSnapshot(scope,{limit=48,fromMs=0,toMs=0}={}){
    const lim=Math.min(64,Math.max(1,Math.floor(Number(limit)||48)));
    const args=[String(scope.systemName),String(scope.ownerId),String(scope.mode),
      Number(scope.resetEpoch??scope.resetTimestampMs??0),lim];
    const fence=await this.pool.query("select value from sag_settings where key='sa1_fence'");
    const w=await this.pool.query(`select id,parent_entry_id,ticker,event_ticker,status,revision,
      watch->>'link' as link,watch->>'qualified' as qualified,
      watch->>'lastSignalReason' as reason,watch->>'lastAskCents' as last_ask,
      watch->>'lastBidCents' as last_bid,watch->>'lastQuoteAtMs' as last_quote_ms,
      watch->>'armedAtMs' as armed_ms,watch->>'maximumSeats' as maximum_seats,
      watch->>'verifiedLosingExitPriceCents' as parent_exit_cents,
      watch->>'originalParentEntryPriceCents' as original_entry_cents,
      updated_at_ms,last_scan_ms from sag_crystal_wall_recovery_watches_v1
      where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
      order by updated_at_ms desc,id desc limit $5`,args);
    const seats=await this.pool.query(`select x.watch_id,x.seat,x.position_id,x.status,
      e.entry_client_order_id is not null as has_broker_client_order,
      e.entry_order_id is not null as has_broker_receipt,
      e.status as position_status,e.opened_at_ms,e.closed_at_ms
      from sag_crystal_wall_recovery_seats_v1 x join sag_crystal_wall_recovery_watches_v1 w on w.id=x.watch_id
      left join sag_entries e on e.id=x.position_id
      where w.system_name=$1 and w.owner_id=$2 and w.mode=$3 and w.reset_epoch=$4
      order by w.updated_at_ms desc,x.seat asc limit $5`,[...args.slice(0,4),Math.min(160,lim*3)]);
    // New GH events always carry ownerId and mode. Missing legacy owner data
    // is not exported because it cannot be proven scoped to this operator.
    // CW1-ROOT1: the previous audit query referenced $2,$3,$5,$6,$7
    // without using $1 and $4. PostgreSQL cannot infer those unused input
    // types, so EVERY export of Great Horn's watch/denial evidence failed.
    // All seven parameters are typed and referenced. Reset epoch is a
    // financial authority boundary, not merely a display label: old events
    // must never appear as current-reset denials. Legacy scope-less events
    // remain excluded rather than guessed into an operator's ledger.
    const eventArgs=[args[0],args[1],args[2],args[3],Math.max(0,Number(fromMs)||0),
      Math.max(0,Number(toMs)||0),lim];
    const events=await this.pool.query(`select id,ts,level,event,
      data->>'parentId' as parent_id,data->>'watchId' as watch_id,
      data->>'ticker' as ticker,data->>'reason' as reason,
      data->>'depthReason' as depth_reason,
      data->>'availableAtLimitCount' as available_at_limit_count,
      data->>'plannedAvailableAtLimitCount' as planned_available_at_limit_count,
      data->>'previouslyConsumedCount' as previously_consumed_count,
      data->>'requestedCount' as requested_count,
      data->>'seat' as seat,data->>'seatsOpened' as seats_opened
      from sag_audit where event like 'cw1_%'
      and data->>'systemName'=$1::text and data->>'ownerId'=$2::text
      and data->>'mode'=$3::text
      and data->>'resetEpoch'=($4::bigint)::text
      and ($5::bigint=0 or ts>=to_timestamp($5::double precision/1000.0))
      and ($6::bigint=0 or ts<=to_timestamp($6::double precision/1000.0))
      order by id desc limit $7::int`,eventArgs);
    return {version:'CW1-P0-DURABLE-DECISIONS',available:true,scope:{systemName:args[0],ownerId:args[1],mode:args[2],resetEpoch:args[3]},
      truncated:{watches:w.rowCount===lim,seats:seats.rowCount===Math.min(160,lim*3),events:events.rowCount===lim},
      watches:w.rows.map(r=>({id:r.id,parentId:r.parent_entry_id,ticker:r.ticker,eventTicker:r.event_ticker,
        status:r.status,revision:Number(r.revision),link:r.link==='true',qualified:r.qualified==='true',
        reason:r.reason,lastAskCents:r.last_ask==null?null:Number(r.last_ask),
        lastBidCents:r.last_bid==null?null:Number(r.last_bid),lastQuoteAtMs:Number(r.last_quote_ms||0),
        armedAtMs:Number(r.armed_ms||0),maximumSeats:Number(r.maximum_seats||0),
        parentExitCents:Number(r.parent_exit_cents||0),originalEntryCents:Number(r.original_entry_cents||0),
        lastScanMs:Number(r.last_scan_ms||0),updatedAtMs:Number(r.updated_at_ms||0)})),
      seats:seats.rows.map(r=>({watchId:r.watch_id,seat:Number(r.seat),positionId:r.position_id,
        status:r.status,positionStatus:r.position_status,hasBrokerClientOrder:r.has_broker_client_order,
        hasBrokerReceipt:r.has_broker_receipt,openedAtMs:Number(r.opened_at_ms||0),closedAtMs:Number(r.closed_at_ms||0)})),
      events:events.rows.map(r=>({id:Number(r.id),at:r.ts,event:r.event,level:r.level,
        parentId:r.parent_id,watchId:r.watch_id,ticker:r.ticker,reason:r.reason,
        depthReason:r.depth_reason||null,
        availableAtLimitCount:r.available_at_limit_count==null?null:Number(r.available_at_limit_count),
        plannedAvailableAtLimitCount:r.planned_available_at_limit_count==null?null:Number(r.planned_available_at_limit_count),
        previouslyConsumedCount:r.previously_consumed_count==null?null:Number(r.previously_consumed_count),
        requestedCount:r.requested_count==null?null:Number(r.requested_count),
        seat:r.seat==null?null:Number(r.seat),seatsOpened:r.seats_opened==null?null:Number(r.seats_opened)}))};
  }

  async starlightShadowSeats(scope,parentId){
    const r=await this.pool.query(`select * from sag_entries where system_name=$1 and owner_id=$2
      and mode=$3 and shadow_epoch=$4 and concept_name='Crash Recovery Hunter'
      and source_trade_id=$5 and execution_class='SHADOW_SAINT'
      and entry_config#>>'{starlightShadow,version}'='APS2-VIRTUAL-STARLIGHT-V1'
      order by (entry_config#>>'{starlightShadow,seat}')::int,id`,
      [scope.systemName,scope.ownerId,scope.mode,Number(scope.resetEpoch??scope.resetTimestampMs??0),String(parentId)]);
    return r.rows.map(rowEntry);
  }

  async starlightCapitalSeats(scope,parentId){
    const r=await this.pool.query(`select * from sag_entries where system_name=$1 and owner_id=$2
      and mode=$3 and concept_name='Crash Recovery Hunter' and source_trade_id=$5
      and execution_class='CAPITAL'
      and (entry_config#>>'{starlightCapital,resetTimestampMs}')::bigint=$4
      and entry_config#>>'{starlightCapital,version}'='${STARLIGHT_CAPITAL_VERSION}'
      and not(status='rejected' and remaining_count=0)
      order by (entry_config#>>'{starlightCapital,seat}')::int,id`,
      [scope.systemName,scope.ownerId,scope.mode,Number(scope.resetEpoch??scope.resetTimestampMs??0),String(parentId)]);
    return r.rows.map(rowEntry);
  }

  async lightningParentById(id){
    const r=await this.pool.query(`select e.*,to_jsonb(a) as lp_continuation,to_jsonb(o) as lp_observation
      from sag_entries e left join sag_lp_continuation_v5 a on a.parent_entry_id=e.id
      left join sag_lp_v5_observations o on o.parent_entry_id=e.id where e.id=$1`,[String(id)]);
    return r.rows[0]?rowEntry(r.rows[0]):null;
  }
  async lightningMonitorParents(settings,{limit=64}={}){
    const lim=Math.max(1,Math.min(128,Math.floor(Number(limit)||64)));
    const r=await this.pool.query(`select p.*,to_jsonb(a) as lp_continuation,to_jsonb(o) as lp_observation
      from sag_lp_continuation_v5 a join sag_entries p on p.id=a.parent_entry_id
      left join sag_lp_v5_observations o on o.parent_entry_id=p.id
      where a.system_name=$1 and a.owner_id=$2 and a.mode=$3 and a.reset_epoch=$4
      and a.state in ('OPEN','AWAITING_EXIT','CLOSED_PROFIT')
      and (p.status in ('open','exit_pending','entry_pending','pending_recovery') or a.state='CLOSED_PROFIT')
      order by a.last_polled_at_ms,a.parent_entry_id limit $5`,
      [settings.systemName,settings.ownerId,settings.mode,Number(settings.resetTimestampMs||0),lim]);
    return r.rows.map(rowEntry);
  }
  async touchGreatHornMonitorParents(settings,ids){
    if(!ids.length)return;
    await this.pool.query(`update sag_lp_continuation_v5 set last_polled_at_ms=$6
      where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4 and parent_entry_id=any($5::text[])`,
      [settings.systemName,settings.ownerId,settings.mode,Number(settings.resetTimestampMs||0),ids.map(String),Date.now()]);
  }
  async terminateGreatHornMonitor(parent,reason){
    const a=parent?.lpContinuation;if(!a)return false;
    const r=await this.pool.query(`update sag_lp_continuation_v5 set state='MARKET_TERMINAL',terminal_reason=$7,
      revision=revision+1,updated_at_ms=$8 where parent_entry_id=$1 and system_name=$2 and owner_id=$3
      and mode=$4 and reset_epoch=$5 and revision=$6 and state not in ('REVOKED','MARKET_TERMINAL')`,
      [parent.id,a.systemName,a.ownerId,a.mode,a.resetTimestampMs,a.revision,String(reason),Date.now()]);
    return r.rowCount===1;
  }
  async upsertOpportunityEpisode(e={}){
    const now=Number(e.updatedAtMs||Date.now());
    const id=String(e.id||'').trim();
    if(!id)throw new Error('opportunity episode id required');
    await this.pool.query(`insert into sag_opportunity_episodes_v1(
      id,system_name,source_release,cohort_id,ticker,event_ticker,side,sport,bolt_at_ms,bolt_snapshot,athena_decision,fire_command,attack_selected,entry_id,entry_at_ms,outcome,outcome_label,tracking_complete,updated_at_ms
    ) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
    on conflict(id) do update set
      athena_decision=excluded.athena_decision,fire_command=excluded.fire_command,attack_selected=excluded.attack_selected,entry_id=excluded.entry_id,entry_at_ms=excluded.entry_at_ms,
      outcome=excluded.outcome,outcome_label=excluded.outcome_label,tracking_complete=excluded.tracking_complete,updated_at_ms=excluded.updated_at_ms`,[
      id,String(e.systemName||'SAGITTARIUS'),String(e.sourceRelease||''),String(e.cohortId||''),String(e.ticker||''),e.eventTicker?String(e.eventTicker):null,
      String(e.side||'YES'),String(e.sport||'Unknown'),Number(e.boltAtMs||Date.now()),e.boltSnapshot||{},e.athenaDecision||{},e.fireCommand||{},e.attackSelected||null,e.entryId||null,e.entryAtMs==null?null:Number(e.entryAtMs),e.outcome||{},e.outcomeLabel||null,e.trackingComplete===true,now
    ]);
    return id;
  }
  async opportunityEpisode(id){
    const r=await this.pool.query('select * from sag_opportunity_episodes_v1 where id=$1',[String(id)]);
    return r.rows[0]?this.mapOpportunityEpisode(r.rows[0]):null;
  }
  mapOpportunityEpisode(r){
    return {id:r.id,systemName:r.system_name,sourceRelease:r.source_release,cohortId:r.cohort_id||'',ticker:r.ticker,eventTicker:r.event_ticker,side:r.side,sport:r.sport,boltAtMs:n(r.bolt_at_ms),boltSnapshot:r.bolt_snapshot||{},athenaDecision:r.athena_decision||{},fireCommand:r.fire_command||{},attackSelected:r.attack_selected,entryId:r.entry_id,entryAtMs:r.entry_at_ms==null?null:n(r.entry_at_ms),outcome:r.outcome||{},outcomeLabel:r.outcome_label,trackingComplete:Boolean(r.tracking_complete),updatedAtMs:n(r.updated_at_ms)};
  }
  async opportunityEpisodes(systemName,{limit=5000,trackingComplete=null,sinceMs=null}={}){
    const params=[String(systemName)];let where='where system_name=$1';
    if(trackingComplete!=null){params.push(Boolean(trackingComplete));where+=` and tracking_complete=$${params.length}`;}
    if(sinceMs!=null){params.push(Number(sinceMs)||0);where+=` and bolt_at_ms >= $${params.length}`;}
    params.push(Math.max(1,Math.min(20_000,Math.floor(Number(limit)||5000))));
    const r=await this.pool.query(`select * from sag_opportunity_episodes_v1 ${where} order by bolt_at_ms desc limit $${params.length}`,params);
    return r.rows.map(x=>this.mapOpportunityEpisode(x));
  }
  // R54/RGM3: Athena C2 training readers project only the fields that feed the
  // economic profile compiler. Large entry_config / Bolt / outcome JSON blobs
  // remain durable in PostgreSQL and are never hydrated into the trading
  // process merely to rebuild compact historical evidence.
  async athenaEconomicOpportunityEpisodes(systemName,{limit=20000}={}){
    const lim=Math.max(1,Math.min(20_000,Math.floor(Number(limit)||20_000)));
    const r=await this.pool.query(`select
      id,source_release,cohort_id,sport,tracking_complete,attack_selected,entry_id,
      fire_command->>'selectedAttack' as fire_selected_attack,
      fire_command->>'entryPriceCents' as fire_entry_price_cents,
      fire_command->>'stakeCents' as fire_stake_cents,
      fire_command#>>'{economicTarget,netPerOriginalContractCents}' as fire_target_net_per_contract_cents,
      fire_command#>>'{survivalCertificate,status}' as arayashiki_status,
      fire_command#>>'{survivalCertificate,version}' as arayashiki_version,
      fire_command#>>'{survivalCertificate,policyRevision}' as arayashiki_policy_revision,
      outcome->>'realizedPnlCents' as outcome_realized_pnl_cents,
      outcome->>'maeCents' as outcome_mae_cents,
      outcome->>'closeReason' as outcome_close_reason,
      outcome_label,
      bolt_snapshot#>>'{features,sport}' as bolt_sport,
      bolt_snapshot#>>'{features,cosmoSources,0}' as bolt_source_feeder,
      bolt_snapshot#>>'{features,gameMinutes}' as bolt_game_minutes,
      bolt_snapshot#>>'{features,askCents}' as bolt_ask_cents
      from sag_opportunity_episodes_v1
      where system_name=$1 and tracking_complete=true
      order by bolt_at_ms desc limit $2`,[String(systemName),lim]);
    return r.rows.map((x)=>({
      id:x.id,sourceRelease:x.source_release||'',cohortId:x.cohort_id||'',sport:x.sport||'Unknown',trackingComplete:Boolean(x.tracking_complete),
      attackSelected:x.attack_selected,entryId:x.entry_id,outcomeLabel:x.outcome_label,
      fireCommand:{selectedAttack:x.fire_selected_attack||null,entryPriceCents:x.fire_entry_price_cents,stakeCents:x.fire_stake_cents,economicTarget:{netPerOriginalContractCents:x.fire_target_net_per_contract_cents},survivalCertificate:x.arayashiki_status?{status:x.arayashiki_status,version:x.arayashiki_version||null,policyRevision:x.arayashiki_policy_revision||null}:null},
      outcome:{realizedPnlCents:x.outcome_realized_pnl_cents,maeCents:x.outcome_mae_cents,closeReason:x.outcome_close_reason||null},
      boltSnapshot:{features:{sport:x.bolt_sport||null,cosmoSources:x.bolt_source_feeder?[x.bolt_source_feeder]:[],gameMinutes:x.bolt_game_minutes,askCents:x.bolt_ask_cents}},
    }));
  }
  async opportunitySummary(systemName){
    const r=await this.pool.query(`select
      count(*)::int as total,
      count(*) filter(where coalesce((athena_decision->>'decision'),'')='FIRE')::int as fire,
      count(*) filter(where coalesce((athena_decision->>'decision'),'')='WATCH')::int as watch,
      count(*) filter(where coalesce((athena_decision->>'decision'),'')='REJECT')::int as reject,
      count(*) filter(where coalesce((athena_decision->>'decision'),'')='EXPIRED')::int as expired,
      count(*) filter(where outcome_label='CLEAN_BOLT')::int as clean,
      count(*) filter(where outcome_label='TOXIC_LATE_BOLT')::int as toxic_late,
      count(*) filter(where outcome_label='FALSE_BOLT')::int as false_bolt,
      count(*) filter(where outcome_label='EXPIRED_NO_IMPULSE')::int as expired_no_impulse,
      count(*) filter(where tracking_complete=true)::int as complete,
      count(*) filter(where tracking_complete=false)::int as incomplete
      from sag_opportunity_episodes_v1 where system_name=$1`,[String(systemName)]);
    const x=r.rows[0]||{};return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,Number(v)||0]));
  }

  async reserveGreatHornPlasmaRay({systemName,fieldId,eventTicker,boltId,stakeCents,fieldBudgetCents,maxRays,expiresAtMs}){
    const client=await this.pool.connect();const now=Date.now();
    try{
      await client.query('begin');
      await client.query('select pg_advisory_xact_lock(hashtextextended($1,0))',[`${systemName}|athena-plasma-field|${fieldId}`]);
      await client.query('delete from sag_lightning_plasma_reservations_v1 where system_name=$1 and expires_at_ms < $2',[String(systemName),now]);
      const r=await client.query('select count(*)::int as rays,coalesce(sum(stake_cents),0)::double precision as stake from sag_lightning_plasma_reservations_v1 where system_name=$1 and field_id=$2',[String(systemName),String(fieldId)]);
      const rays=Number(r.rows?.[0]?.rays||0),stake=Number(r.rows?.[0]?.stake||0),ray=Math.max(0,Number(stakeCents)||0),budget=Math.max(0,Number(fieldBudgetCents)||0),limit=Math.max(1,Math.floor(Number(maxRays)||1));
      if(rays>=limit||stake+ray>budget+1e-9){await client.query('rollback');return{ok:false,reason:rays>=limit?'max_rays':'field_budget',rays,stakeCents:stake};}
      try{
        await client.query('insert into sag_lightning_plasma_reservations_v1(system_name,field_id,event_ticker,bolt_id,stake_cents,reserved_at_ms,expires_at_ms) values($1,$2,$3,$4,$5,$6,$7)',[String(systemName),String(fieldId),String(eventTicker),String(boltId),ray,now,Number(expiresAtMs||now+5000)]);
      }catch(e){
        if(String(e?.code||'')==='23505'){await client.query('rollback');return{ok:false,reason:'duplicate_event_or_bolt',rays,stakeCents:stake};}
        throw e;
      }
      await client.query('commit');return{ok:true,rayIndex:rays+1,reservedStakeCents:stake+ray};
    }catch(e){try{await client.query('rollback');}catch{}throw e;}finally{client.release();}
  }
  async linkGreatHornPlasmaReservation({systemName,fieldId,boltId,entryId}){
    await this.pool.query('update sag_lightning_plasma_reservations_v1 set entry_id=$4 where system_name=$1 and field_id=$2 and bolt_id=$3',[String(systemName),String(fieldId),String(boltId),entryId?String(entryId):null]);
  }

  get shadowStore(){return this._shadowStore||(this._shadowStore=new ShadowStore(this,rowEntry));}
  captureShadowScope(s){return this.shadowStore.captureScope(s);}
  insertShadowEntry(e,scope,options){return this.shadowStore.insert(e,scope,options);}
  insertAthenaShadowBatch(entries,scope,options){return this.shadowStore.insertAthenaBatch(entries,scope,options);}
  openShadowEntriesPage(scope,options){return this.shadowStore.openPage(scope,options);}
  commitShadowEvaluation(e,observation,evaluation,scope,options){return this.shadowStore.commit(e,observation,evaluation,scope,options);}
  recordShadowWait(e,scope,reason,options){return this.shadowStore.wait(e,scope,reason,options);}
  verifiedShadowStop(parentId,scope){return this.shadowStore.authorization(parentId,scope);}
  pendingShadowStops(scope,options){return this.shadowStore.pending(scope,options);}
  markShadowStopDelivered(id,hash,scope){return this.shadowStore.delivered(id,hash,scope);}
  shadowDiagnostics(scope,options){return this.shadowStore.diagnosticRows(scope,options);}
  shadowSummary(scope){return this.shadowStore.summary(scope);}
  shadowProofDiagnostic(parentId,scope){return this.shadowStore.proofDiagnostic(parentId,scope);}
  async shadowTickerEntries(scope,ticker){
    const r=await this.pool.query(`select * from sag_entries where system_name=$1 and owner_id=$2 and mode=$3
      and shadow_epoch=$4 and (execution_class='SHADOW_SAINT' or (execution_class='CAPITAL' and concept_name='Athena Exclamation' and entry_config#>>'{athenaCapital,version}'='R45-ATHENA-CAPITAL-V1')) and ticker=$5 and archived=false
      and status in ('open','entry_pending','exit_pending','pending_recovery')`,
      [scope.systemName,scope.ownerId,scope.mode,scope.resetEpoch,ticker]);return r.rows.map(rowEntry);
  }
  async shadowEventPolicySnapshot(scope,eventTicker){
    const r=await this.pool.query(`select concept_name,count(*) filter(where status in ('open','entry_pending','exit_pending','pending_recovery'))::int as active,
      max(opened_at_ms) filter(where status<>'rejected') as latest from sag_entries
      where system_name=$1 and owner_id=$2 and mode=$3 and shadow_epoch=$4 and (execution_class='SHADOW_SAINT' or (execution_class='CAPITAL' and concept_name='Athena Exclamation' and entry_config#>>'{athenaCapital,version}'='R45-ATHENA-CAPITAL-V1'))
      and coalesce(nullif(event_ticker,''),ticker)=$5 and archived=false group by concept_name`,
      [scope.systemName,scope.ownerId,scope.mode,scope.resetEpoch,eventTicker]);
    return {activeEntries:r.rows.reduce((a,x)=>a+Number(x.active||0),0),
      latestHunterEntryMs:r.rows.reduce((a,x)=>Math.max(a,Number(x.latest||0)),0),
      latestByConcept:Object.fromEntries(r.rows.map(x=>[x.concept_name,Number(x.latest||0)]))};
  }

  async close(){ await Promise.allSettled([this.pool.end(),this.lockPool.end(),this.cosmoReportPool.end()]); }
  async loadSettings(defaults,{preserveRuntimeArm=false}={}){
    const r=await this.pool.query("select value from sag_settings where key='runtime'");
    const raw=r.rows[0]?.value||{},clean=sanitizeRuntimeSettings(raw,defaults);
    // Startup callers remain disarmed by default. Only readback of an already
    // authorized runtime commit may retain its persisted LIVE admission flag.
    if(!preserveRuntimeArm)clean.liveArmed=false;
    clean.liveOwnerAuthorized=raw.liveOwnerAuthorized===true;
    return clean;
  }
  // MW-R25: a single PostgreSQL transaction serializes the committed card and
  // its band-change audit. The monotonic revision is stored independently of
  // the sanitized operator configuration; a UI draft is not a saved setting.
  async loadSettingsRevision(){
    const r=await this.pool.query("select value from sag_settings where key='runtime_commit_revision'");
    return Number(r.rows?.[0]?.value?.revision||0);
  }
  async saveSettings(settings){
    const clean=sanitizeRuntimeSettings(settings);
    // sanitizeRuntimeSettings intentionally disarms on LOAD. Applying that boot
    // policy to a verified runtime SAVE made LIVE admission permanently false
    // in PostgreSQL, even after successful operator/health authorization.
    // The settings PATCH route cannot write mode/liveArmed; only the serialized
    // internal mode/rearm controls supply this flag after their safety checks.
    clean.liveArmed=clean.mode==='LIVE'&&settings.liveArmed===true;
    clean.liveOwnerAuthorized=settings.liveOwnerAuthorized===true;
    const client=await this.pool.connect();let inTx=false;
    try{
      await client.query('BEGIN');inTx=true;
      // Also serializes the first-ever save, where SELECT FOR UPDATE of the
      // missing runtime row would otherwise protect nothing.
      await client.query('select pg_advisory_xact_lock(hashtextextended($1,0))',['MW-R25-SAVED-RUNTIME-CARD']);
      const previous=await client.query("select value from sag_settings where key='runtime' for update");
      const prior=previous.rows?.[0]?.value||{};
      // A stale process/control writer must never restore an older execution
      // epoch after an atomic reset. Validate under the same admission lock.
      if(prior.systemName===clean.systemName&&prior.ownerId===clean.ownerId
        &&Number(clean.resetTimestampMs||0)<Number(prior.resetTimestampMs||0)){
        const error=new Error('runtime_settings_stale_reset_epoch');
        error.code='RUNTIME_SETTINGS_STALE_RESET_EPOCH';throw error;
      }
      const revisionQuery=await client.query("select value from sag_settings where key='runtime_commit_revision' for update");
      const revision=Math.max(0,Math.trunc(Number(revisionQuery.rows?.[0]?.value?.revision||0)))+1;
      if(!Number.isSafeInteger(revision))throw new Error('runtime_settings_revision_overflow');
      const changedAtMs=Date.now();
      await client.query("insert into sag_settings(key,value) values('runtime',$1) on conflict(key) do update set value=excluded.value,updated_at=now()",[clean]);
      await client.query("insert into sag_settings(key,value) values('runtime_commit_revision',$1) on conflict(key) do update set value=excluded.value,updated_at=now()",[{revision,changedAtMs}]);
      const fields=['crashRecoveryMinEntryCents','crashRecoveryMaxEntryCents'];
      if(fields.some(k=>Number(prior[k])!==Number(clean[k]))){
        await client.query(`insert into sag_audit(level,event,data) values('info','starlight_price_band_settings_committed',$1::jsonb)`,[
          JSON.stringify({version:'MW-R25-ATOMIC-SETTINGS-HISTORY',atMs:changedAtMs,revision,
            systemName:String(clean.systemName||''),ownerId:String(clean.ownerId||''),mode:String(clean.mode||''),resetEpoch:Number(clean.resetTimestampMs||0),
            previous:{minEntryCents:prior.crashRecoveryMinEntryCents??null,maxEntryCents:prior.crashRecoveryMaxEntryCents??null},
            effective:{minEntryCents:clean.crashRecoveryMinEntryCents,maxEntryCents:clean.crashRecoveryMaxEntryCents},
            note:'exact database-settings transition, not an uncommitted browser edit'})
        ]);
      }
      await client.query('COMMIT');inTx=false;
      return {revision,changedAtMs};
    }catch(error){if(inTx)try{await client.query('ROLLBACK');}catch(rollbackError){error.rollbackError=String(rollbackError?.message||rollbackError);}throw error;
    }finally{client.release();}
  }
  async loadSoulLedger(){const r=await this.pool.query("select value from sag_settings where key='athena_soul'");return r.rows[0]?.value||null;}
  async saveSoulLedger(value){await this.pool.query("insert into sag_settings(key,value) values('athena_soul',$1) on conflict(key) do update set value=excluded.value,updated_at=now()",[value||{}]);}
  async saveDeploymentConfig(value){await this.pool.query("insert into sag_settings(key,value) values('deployment',$1) on conflict(key) do update set value=excluded.value,updated_at=now()",[value]);}

  async upsertAthenaExclamationVote(v){
    await this.pool.query(`
      insert into sag_athena_exclamation_votes_v1(system_name,ticker,event_ticker,concept_name,first_qualified_at_ms,last_qualified_at_ms,refresh_count,price_cents,bid_cents,source_feeder,source_trade_id,game_minutes,snapshot)
      values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
      on conflict(system_name,ticker,concept_name) do update set
        event_ticker=case when excluded.last_qualified_at_ms >= sag_athena_exclamation_votes_v1.last_qualified_at_ms then excluded.event_ticker else sag_athena_exclamation_votes_v1.event_ticker end,
        first_qualified_at_ms=least(sag_athena_exclamation_votes_v1.first_qualified_at_ms,excluded.first_qualified_at_ms),
        last_qualified_at_ms=greatest(sag_athena_exclamation_votes_v1.last_qualified_at_ms,excluded.last_qualified_at_ms),
        refresh_count=sag_athena_exclamation_votes_v1.refresh_count+1,
        price_cents=case when excluded.last_qualified_at_ms >= sag_athena_exclamation_votes_v1.last_qualified_at_ms then excluded.price_cents else sag_athena_exclamation_votes_v1.price_cents end,
        bid_cents=case when excluded.last_qualified_at_ms >= sag_athena_exclamation_votes_v1.last_qualified_at_ms then excluded.bid_cents else sag_athena_exclamation_votes_v1.bid_cents end,
        source_feeder=case when excluded.last_qualified_at_ms >= sag_athena_exclamation_votes_v1.last_qualified_at_ms then excluded.source_feeder else sag_athena_exclamation_votes_v1.source_feeder end,
        source_trade_id=case when excluded.last_qualified_at_ms >= sag_athena_exclamation_votes_v1.last_qualified_at_ms then excluded.source_trade_id else sag_athena_exclamation_votes_v1.source_trade_id end,
        game_minutes=case when excluded.last_qualified_at_ms >= sag_athena_exclamation_votes_v1.last_qualified_at_ms then excluded.game_minutes else sag_athena_exclamation_votes_v1.game_minutes end,
        snapshot=case when excluded.last_qualified_at_ms >= sag_athena_exclamation_votes_v1.last_qualified_at_ms then excluded.snapshot else sag_athena_exclamation_votes_v1.snapshot end`,[
      v.systemName,v.ticker,v.eventTicker,v.conceptName,v.firstQualifiedAtMs,v.lastQualifiedAtMs,v.refreshCount||0,
      Math.round(Number(v.priceCents||0)),Math.round(Number(v.bidCents||0)),v.sourceFeeder||null,v.sourceTradeId||null,
      v.gameMinutes==null?null:Number(v.gameMinutes),v.snapshot||{}
    ]);
  }
  async recentAthenaExclamationVotes(systemName,sinceMs=0){
    const r=await this.pool.query(`select * from sag_athena_exclamation_votes_v1 where system_name=$1 and last_qualified_at_ms >= $2 order by last_qualified_at_ms asc`,[systemName,sinceMs]);
    return r.rows.map(x=>({systemName:x.system_name,ticker:x.ticker,eventTicker:x.event_ticker,conceptName:x.concept_name,firstQualifiedAtMs:n(x.first_qualified_at_ms),lastQualifiedAtMs:n(x.last_qualified_at_ms),refreshCount:n(x.refresh_count),priceCents:n(x.price_cents),bidCents:n(x.bid_cents),sourceFeeder:x.source_feeder,sourceTradeId:x.source_trade_id,gameMinutes:x.game_minutes==null?null:n(x.game_minutes),snapshot:x.snapshot||{}}));
  }
  async athenaExclamationVotesByTicker(systemName,ticker,sinceMs=0){
    const r=await this.pool.query(`select * from sag_athena_exclamation_votes_v1 where system_name=$1 and ticker=$2 and last_qualified_at_ms >= $3 order by last_qualified_at_ms asc`,[systemName,ticker,sinceMs]);
    return r.rows.map(x=>({systemName:x.system_name,ticker:x.ticker,eventTicker:x.event_ticker,conceptName:x.concept_name,firstQualifiedAtMs:n(x.first_qualified_at_ms),lastQualifiedAtMs:n(x.last_qualified_at_ms),refreshCount:n(x.refresh_count),priceCents:n(x.price_cents),bidCents:n(x.bid_cents),sourceFeeder:x.source_feeder,sourceTradeId:x.source_trade_id,gameMinutes:x.game_minutes==null?null:n(x.game_minutes),snapshot:x.snapshot||{}}));
  }
  async insertAthenaExclamationEvent(e){
    const r=await this.pool.query(`insert into sag_athena_exclamation_events_v1(id,system_name,ticker,event_ticker,status,created_at_ms,first_vote_at_ms,third_vote_at_ms,expires_at_ms,convergence_span_ms,saint_count,saints,combination,review,entry_id,decided_at_ms)
      values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) on conflict(id) do nothing`,[
      e.id,e.systemName,e.ticker,e.eventTicker,e.status,e.createdAtMs,e.firstVoteAtMs,e.thirdVoteAtMs,e.expiresAtMs,e.convergenceSpanMs,e.saintCount,e.saints||[],e.combination||[],e.review||null,e.entryId||null,e.decidedAtMs||null
    ]);
    return (r.rowCount||0)>0;
  }
  async updateAthenaExclamationEvent(id,e){
    await this.pool.query(`update sag_athena_exclamation_events_v1 set status=$2,review=$3,entry_id=$4,decided_at_ms=$5,saint_count=$6,saints=$7,combination=$8 where id=$1`,[id,e.status,e.review||null,e.entryId||null,e.decidedAtMs||null,e.saintCount||0,e.saints||[],e.combination||[]]);
  }
  async recentAthenaExclamationEvents(systemName,sinceMs=0){
    const r=await this.pool.query(`select * from sag_athena_exclamation_events_v1 where system_name=$1 and created_at_ms >= $2 order by created_at_ms asc`,[systemName,sinceMs]);
    return r.rows.map(x=>({id:x.id,systemName:x.system_name,ticker:x.ticker,eventTicker:x.event_ticker,status:x.status,createdAtMs:n(x.created_at_ms),firstVoteAtMs:n(x.first_vote_at_ms),thirdVoteAtMs:n(x.third_vote_at_ms),expiresAtMs:n(x.expires_at_ms),convergenceSpanMs:n(x.convergence_span_ms),saintCount:n(x.saint_count),saints:x.saints||[],combination:x.combination||[],review:x.review||null,entryId:x.entry_id,decidedAtMs:x.decided_at_ms==null?null:n(x.decided_at_ms)}));
  }
  async activeAthenaExclamationEvent(systemName,ticker,nowMs=Date.now()){
    const r=await this.pool.query(`select * from sag_athena_exclamation_events_v1 where system_name=$1 and ticker=$2 and expires_at_ms>$3 order by created_at_ms desc limit 1`,[systemName,ticker,nowMs]);
    const x=r.rows[0];
    return x?{id:x.id,systemName:x.system_name,ticker:x.ticker,eventTicker:x.event_ticker,status:x.status,createdAtMs:n(x.created_at_ms),firstVoteAtMs:n(x.first_vote_at_ms),thirdVoteAtMs:n(x.third_vote_at_ms),expiresAtMs:n(x.expires_at_ms),convergenceSpanMs:n(x.convergence_span_ms),saintCount:n(x.saint_count),saints:x.saints||[],combination:x.combination||[],review:x.review||null,entryId:x.entry_id,decidedAtMs:x.decided_at_ms==null?null:n(x.decided_at_ms)}:null;
  }
  async goldenEyeState(systemName){const r=await this.pool.query('select system_name,state,updated_at_ms from sag_golden_eye_state_v1 where system_name=$1',[systemName]);return r.rows[0]||null;}
  async saveGoldenEyeState(systemName,state){const now=Date.now();await this.pool.query(`insert into sag_golden_eye_state_v1(system_name,state,updated_at_ms) values($1,$2,$3) on conflict(system_name) do update set state=excluded.state,updated_at_ms=excluded.updated_at_ms where excluded.updated_at_ms>=sag_golden_eye_state_v1.updated_at_ms`,[systemName,state||{},now]);}
  async manualCashoutTrainingRows(systemName,{afterMs=0,limit=5000}={}){const r=await this.pool.query("select * from sag_entries where system_name=$1 and status='closed' and close_reason='manual_cashout' and closed_at_ms>$2 order by closed_at_ms asc,id asc limit $3",[systemName,Math.max(0,n(afterMs)),Math.max(1,Math.min(20000,Math.floor(n(limit,5000))))]);return r.rows.map(rowEntry);}
  async saveCredentials(keyId,privateKeyPem){for(const [key,value] of [['kalshi_api_key_id',encryptSecret(keyId)],['kalshi_private_key_pem',encryptSecret(privateKeyPem)]])await this.pool.query('insert into sag_secrets(key,value) values($1,$2) on conflict(key) do update set value=excluded.value,updated_at=now()',[key,value]);}
  async loadCredentials(){try{const r=await this.pool.query("select key,value from sag_secrets where key in ('kalshi_api_key_id','kalshi_private_key_pem')");const m=new Map(r.rows.map(x=>[x.key,x.value]));if(!m.get('kalshi_api_key_id')||!m.get('kalshi_private_key_pem'))return null;return{keyId:decryptSecret(m.get('kalshi_api_key_id')),privateKeyPem:decryptSecret(m.get('kalshi_private_key_pem'))};}catch{return null;}}

  // MW-R25: A durable one-entry-per-event claim. This is the final, atomic
  // admission guard for REGULAR execution attacks, including CI1 and Galactic.
  // A stopped/closed position remains consumed within the current reset epoch.
  // No new reservation state exists: the committed sag_entries row IS the claim.
  // An unfilled, conclusively rejected intent is released by status='rejected';
  // any unresolved LIVE entry_pending/partial fill remains consumed until broker
  // reconciliation can prove there was no fill. Starlight children use their
  // own parent-scoped authority and do not call this method.
  async insertRegularEntryWithEventCap(e, { resetTimestampMs, maxEntriesPerTrade, galacticExplosionEnabled, multiply } = {}) {
    const event=String(e?.eventTicker||e?.ticker||'').trim();
    const concept=String(e?.conceptName||'').trim();
    const owner=String(e?.ownerId||'').trim(),sys=String(e?.systemName||'').trim();
    const mode=String(e?.mode||'');
    const reset=Number(resetTimestampMs);
    const maximum=Math.max(1,Math.floor(Number(maxEntriesPerTrade)||1),Math.floor(Number(multiply)||1));
    if(!event||!concept||!owner||!sys||!['SIMULATION','LIVE'].includes(mode)
      ||!Number.isSafeInteger(reset)||reset<0||!Number.isSafeInteger(maximum))
      throw new Error('mw25_invalid_durable_entry_scope');
    if(!Number.isSafeInteger(Number(e.openedAtMs))||Number(e.openedAtMs)<reset)
      return {ok:false,reason:'stale_reset_epoch_entry_intent',eventTicker:event,resetEpoch:reset};
    const scoped=galacticExplosionEnabled===true?concept:null;
    const lockKey=JSON.stringify(['MW-R25-EVENT',sys,owner,mode,reset,event,scoped||'*']);
    const client=await this.pool.connect();let inTx=false;
    try{
      await client.query('BEGIN');inTx=true;
      const lock=await client.query('select pg_try_advisory_xact_lock(hashtextextended($1,0)) as acquired',[lockKey]);
      if(lock.rows?.[0]?.acquired!==true){await client.query('ROLLBACK');inTx=false;return {ok:false,reason:'durable_event_claim_busy'};}
      // Include all regular executable positions, including CLOSED and pending
      // intents, across both sides/tickers belonging to the same event.
      // Reject-only rows may be retried, but broker-ambiguous rows MAY NOT.
      const counted=await client.query(`select count(*)::int as used from sag_entries
        where system_name=$1 and owner_id=$2 and mode=$3
          and coalesce(nullif(event_ticker,''),ticker)=$5
          and concept_name = any($6::text[]) and ($7::text is null or concept_name=$7)
          and status <> 'rejected'
          and (
            case
              when entry_config#>>'{durableEventAdmission,resetEpoch}' is not null
                then (entry_config#>>'{durableEventAdmission,resetEpoch}')::bigint = $4
              when entry_config->>'resetTimestampMs' is not null
                then (entry_config->>'resetTimestampMs')::bigint = $4
              else opened_at_ms >= $4
            end
            or (archived=false and status in ('open','entry_pending','exit_pending','pending_recovery'))
          )`,[
        sys,owner,mode,reset,event,PORTFOLIO_CONCEPT_NAMES.filter(name=>name!=='Crash Recovery Hunter'),scoped,
      ]);
      const used=Number(counted.rows?.[0]?.used||0);
      if(used>=maximum){await client.query('ROLLBACK');inTx=false;return {ok:false,reason:'durable_event_lifetime_cap',used,maximum,eventTicker:event,scope:scoped||'all_regular_attacks'};}
      const policy={version:'MW-R25-DURABLE-EVENT-CAP',scope:scoped||'all_regular_attacks',eventTicker:event,
        resetEpoch:reset,mode,maxEntries:maximum,consumedBefore:used,claimedAtMs:Date.now(),
        ordinaryCi1CooldownUnchanged:true,starlightParentChildExempt:true};
      e.entryConfig={...(e.entryConfig||{}),durableEventAdmission:policy};
      const cloneInsert=e.entryConfig?.starlightModelClone===true;
      if(cloneInsert)AUTHORIZED_STARLIGHT_INSERTS.add(client);
      try{await this.insertEntry(e,client);}finally{if(cloneInsert)AUTHORIZED_STARLIGHT_INSERTS.delete(client);}
      await client.query('COMMIT');inTx=false;
      return {ok:true,reason:'durable_event_admission_committed',used,maximum,eventTicker:event,scope:policy.scope};
    }catch(error){
      if(inTx)try{await client.query('ROLLBACK');}catch(rollbackError){error.rollbackError=String(rollbackError?.message||rollbackError);}
      throw error;
    }finally{client.release();}
  }

  /** CW1 SIM/LIVE transactional capital admission; LIVE creates only a durable
   * pending intent, never a broker fill or direct permission to POST.
   * Runtime/parent/watch/seat lock order is global and deterministic. No BUY or
   * portfolio row exists unless all constraints commit atomically. Each child
   * remains in the ordinary protective ProfitGuard ledger after GH is disabled.
   */
  async insertCrystalWallCapitalEntry(entry,{quote,isCurrent=()=>true}={}){
    const live=entry?.mode==='LIVE';
    if(entry?.conceptName!==CW_CONCEPT||!['SIMULATION','LIVE'].includes(entry?.mode)
       ||entry.entryConfig?.crystalWallRecovery?.version!==(live?CW_LIVE_VERSION:CW_SIM_VERSION)
       ||(live&&(entry.status!=='entry_pending'||!entry.entryClientOrderId))
       ||(!live&&entry.status!=='open')
       ||!quote||typeof isCurrent!=='function')throw new Error('cw_sim_atomic_entry_contract_required');
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      await client.query("set local lock_timeout='1500ms'");
      await client.query("set local statement_timeout='5000ms'");
      const runtime=await client.query("select value from sag_settings where key='runtime' for update");
      const persistedRuntime=runtime.rows?.[0]?.value||{};
      const settings=sanitizeRuntimeSettings(persistedRuntime);
      // The sanitizer intentionally disarms startup configuration; here the
      // PostgreSQL runtime row is the durable operator truth under FOR UPDATE.
      settings.liveArmed=persistedRuntime.liveArmed===true;
      const stamp=entry.entryConfig.crystalWallRecovery;
      if(!isCurrent()||entry.entryConfig?.crystalWallRecoverySettingsFingerprint!==crystalWallRecoverySettingsFingerprint(settings)
         ||settings.engineActive!==true||settings.crystalWallRecoveryEnabled!==true
         ||settings.mode!==entry.mode||(live&&settings.liveArmed!==true)||settings.systemName!==entry.systemName
         ||settings.ownerId!==entry.ownerId
         ||Number(settings.resetTimestampMs||0)!==Number(entry.entryConfig.resetTimestampMs||0))
        throw new Error('cw_sim_current_operator_scope_required');
      const found=await client.query('select * from sag_crystal_wall_recovery_watches_v1 where id=$1 for update',[stamp.watchId]);
      const wRow=found.rows[0];
      if(!wRow||wRow.status!=='WATCHING'||wRow.system_name!==entry.systemName
         ||wRow.owner_id!==entry.ownerId||wRow.mode!==entry.mode
         ||Number(wRow.reset_epoch)!==Number(settings.resetTimestampMs||0))
        throw new Error('cw_sim_watch_not_current');
      const parentResult=await client.query('select * from sag_entries where id=$1 for share',[wRow.parent_entry_id]);
      const parent=parentResult.rows[0]?rowEntry(parentResult.rows[0]):null;
      const watch={...wRow.watch,id:wRow.id,revision:Number(wRow.revision),status:wRow.status};
      const check=crystalWallRecoveryAdmissionDecision({watch,seat:Number(stamp.seat),settings,quote,parent});
      if(!check.ok||check.positionId!==entry.id||watch.parentEntryId!==entry.sourceTradeId
         ||Number(stamp.watchRevision)!==Number(wRow.revision)
         ||!watch.qualified||!Number.isFinite(Number(watch.lastQuoteAtMs))||Number(watch.lastQuoteAtMs)<=0
         ||Number(watch.lastQuoteAtMs)>Number(quote.quoteAtMs)
         ||(Object.hasOwn(stamp,'signalQuoteAtMs')&&Number(stamp.signalQuoteAtMs)!==Number(watch.lastQuoteAtMs)))
        throw new Error(`cw_sim_parent_or_signal_changed:${check.reason||'watch_drift'}`);
      
      if(!Number.isSafeInteger(entry.count)||entry.count<1
         ||!(entry.entryPriceCents>=Number(quote.yesAsk))
         ||!crystalWallRecoveryOperatorBandAllowed(watch,entry.entryPriceCents,settings)
         ||!crystalWallRecoverySpreadAllowed(quote,settings)
         ||entry.count*entry.entryPriceCents>Number(settings.crystalWallRecoveryStakeCents)
         ||(live?entry.entryFeeCents!==0:entry.entryFeeCents!==Number(settings.simFeeCents||0)*entry.count)
         ||entry.entryConfig?.aurora?.frozen!==true
         ||Number(entry.entryConfig.aurora.damageControlPercent)!==Number(settings.crystalWallRecoveryAuroraDamageControlPercent)
         ||!(Number(entry.entryConfig.finalEntryConfirmation?.bookProof?.verifiedAtMs)>Date.now()-5000)
         ||Number(entry.entryConfig.aurora.originalContractCount)!==entry.count
         ||Number(entry.entryConfig.aurora.entryPriceCents)!==entry.entryPriceCents
         ||entry.entryConfig.aurora.dangerPriceCents!==entry.stopPriceCents)
        throw new Error('cw_sim_immutable_financial_parameters_invalid');
      // Settlement payout is capped at 100c. This economic check is independent
      // of Link/band and is re-evaluated under the durable runtime row lock.
      // Verify the previously frozen exit target before funding a new seat.
      if(!frozenRecoveryEconomicTargetMatches({entryConfig:entry.entryConfig,
        recovery:entry.entryConfig?.crystalWallRecovery,configuredTarget:settings.crystalWallRecoveryMinProfitNetPerOriginalContractCents}))
        throw new Error('cw_capital_frozen_economic_target_mismatch_at_commit');
      const economic=maximumSettlementNetAdmission({entryPriceCents:entry.entryPriceCents,
        count:entry.count,entryFeeCents:live
          ?kalshiGeneralTakerFeeEstimateCents({count:entry.count,priceCents:entry.entryPriceCents})
          :entry.entryFeeCents,
        minimumNetPerOriginalContractCents:settings.crystalWallRecoveryMinProfitNetPerOriginalContractCents});
      if(!economic.ok)throw new Error('cw_capital_economic_target_unreachable_at_commit');
      // The DB transaction serializes this group's seats. Validate the
      // previously committed contract footprint against the caller's frozen
      // REST depth witness; never grant an unlimited second SIM fill at a
      // price level that could only support the first seat.
      const priorQuantity=await client.query(`select coalesce(sum(e.count),0)::double precision as contracts
        from sag_crystal_wall_recovery_seats_v1 x join sag_entries e on e.id=x.position_id
        where x.watch_id=$1 and x.status in ('FILLED','CLOSED','SUBMITTED','RECONCILE')`,[watch.id]);
      const priorCount=Number(priorQuantity.rows?.[0]?.contracts||0);
      const bookProof=entry.entryConfig?.finalEntryConfirmation?.bookProof;
      if(!Number.isFinite(priorCount)||priorCount<0||(!live&&!Number.isSafeInteger(priorCount))
         ||!Number.isSafeInteger(Number(bookProof?.availableAtLimitCount))
         ||Number(bookProof?.existingGroupQuantity)!==priorCount
         ||Number(bookProof?.availableAtLimitCount)<(live?0:priorCount)+entry.count)
        throw new Error('cw_sim_cumulative_rest_depth_or_group_changed');
      const duplicates=await client.query('select id,status from sag_entries where id=$1',[entry.id]);
      if(duplicates.rowCount)throw new Error('cw_sim_seat_already_consumed');
      const capacity=await client.query(`select count(*)::int as active from sag_entries
        where system_name=$1 and owner_id=$3 and mode=$4 and archived=false
          and ${CAPITAL_SQL} and concept_name=any($2::text[])
          and status in ('open','entry_pending','exit_pending','pending_recovery')`,
        [entry.systemName,PORTFOLIO_CONCEPT_NAMES,entry.ownerId,entry.mode]);
      if(Number(capacity.rows[0]?.active||0)>=Math.max(1,Number(settings.maxPositions)||1))
        throw new Error('cw_sim_global_capacity_exceeded');
      // Keep the existing Galactic Explosion cross-attack exact-ticker policy.
      // The configured GH Multiply seats for ONE verified GreatHorn parent are
      // a single bounded recovery group, not a cross-concept ticker bypass.
      if(settings.galacticExplosionEnabled!==true){
        const overlaps=await client.query(`select id,concept_name,source_trade_id from sag_entries
          where system_name=$1 and ticker=$2 and owner_id=$6 and mode=$7
          and archived=false and ${CAPITAL_SQL}
          and concept_name=any($3::text[])
          and status in ('open','entry_pending','exit_pending','pending_recovery')
          and not (concept_name=$4 and source_trade_id=$5)
          limit 1`,[entry.systemName,entry.ticker,PORTFOLIO_CONCEPT_NAMES,CW_CONCEPT,parent.id,entry.ownerId,entry.mode]);
        if(overlaps.rowCount)throw new Error('cw_sim_cross_attack_exact_ticker_conflict');
      }
      // LIVE pending cash is reserved per exchange shard, not by an
      // account-wide one-pending-order veto. The row-level transaction and
      // original parent/seat/capacity/ticker checks remain authoritative.
      if(live)await this.verifyQ17LivePendingCashAtCommit(entry,client);
      // A different owner's completed SIM profits must not finance this
      // owner's GH purchases. Legacy/open exposure in this owner's system
      // remains reserved even when its entry predates the current reset.
      if(!live){
        const cash=await this.simulationCashAggregate(entry.systemName,
          {simFeeCents:settings.simFeeCents,ownerId:entry.ownerId,
           realizedSinceMs:Number(settings.resetTimestampMs||0)},client);
        if(Number(settings.startingCapitalCents||0)+cash.realizedCents-cash.reservedCents
           <entry.count*entry.entryPriceCents+entry.entryFeeCents)
          throw new Error('cw_sim_insufficient_available_cash');
      }
      const seat=Number(stamp.seat);
      const seats=await client.query(`insert into sag_crystal_wall_recovery_seats_v1(watch_id,seat,position_id,status)
        values($1,$2,$3,'RESERVED') on conflict do nothing returning seat`,[watch.id,seat,entry.id]);
      if(seats.rowCount!==1)throw new Error('cw_sim_seat_already_reserved');
      // The SQL fence has an independent scope/lineage/seat check. The capability
      // is transaction-local, never granted to caller-owned pooled queries.
      await client.query(live?"select set_config('sagittarius.cw1_live_entry','admitted',true)":"select set_config('sagittarius.cw1_sim_entry','admitted',true)");
      if(!isCurrent())throw new Error('cw_sim_authority_changed_at_insert');
      const allowed=live?AUTHORIZED_CW_LIVE_INSERTS:AUTHORIZED_CW_SIM_INSERTS;
      allowed.add(client);
      try{await this.insertEntry(entry,client);}finally{allowed.delete(client);}
      const seatUpdate=await client.query(`update sag_crystal_wall_recovery_seats_v1 set status='${live?'RECONCILE':'FILLED'}'
        where watch_id=$1 and seat=$2 and position_id=$3 and status='RESERVED'`,[watch.id,seat,entry.id]);
      if(seatUpdate.rowCount!==1)throw new Error('cw_sim_seat_commit_missing');
      const remaining=await client.query('select count(*)::int as occupied from sag_crystal_wall_recovery_seats_v1 where watch_id=$1',[watch.id]);
      if(Number(remaining.rows?.[0]?.occupied)===Number(watch.maximumSeats)){
        const consumed=await client.query(`update sag_crystal_wall_recovery_watches_v1
          set status='CONSUMED',watch=watch||jsonb_build_object('status','CONSUMED',
            'qualified',false,'lastSignalReason','cw_sim_all_seats_consumed'),
            revision=revision+1,updated_at_ms=$2 where id=$1 and revision=$3`,
          [watch.id,Date.now(),Number(wRow.revision)]);
        if(consumed.rowCount!==1)throw new Error('cw_sim_group_consumed_revision_conflict');
      }
      if(!isCurrent())throw new Error('cw_sim_authority_changed_before_commit');
      await client.query('COMMIT');started=false;
      return {ok:true,entry,watchId:watch.id,seat};
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }

  async insertCrystalWallSimulationEntry(entry,options={}){
    if(entry?.mode!=='SIMULATION')throw new Error('cw_sim_only');
    return this.insertCrystalWallCapitalEntry(entry,options);
  }

  async insertCrystalWallLiveEntry(entry,options={}){
    if(entry?.mode!=='LIVE')throw new Error('cw_live_only');
    return this.insertCrystalWallCapitalEntry(entry,options);
  }

  /** Read-only durable proof used before AND during the broker queue. Never
   * grants capital permission on a reconstructed caller-side parent snapshot. */
  async verifyCrystalWallLiveIntent(entry){
    const stamp=entry?.entryConfig?.crystalWallRecovery;
    if(entry?.conceptName!==CW_CONCEPT||entry?.mode!=='LIVE'||!entry?.entryClientOrderId
       ||stamp?.version!==CW_LIVE_VERSION)return {ok:false,reason:'cw_live_intent_missing'};
    const r=await this.pool.query(`select e.*, s.value as runtime, w.watch as recovery_watch,
      w.status as watch_status,w.revision as watch_revision,w.system_name as watch_system,
      w.owner_id as watch_owner,w.mode as watch_mode,w.reset_epoch as watch_epoch,
      w.parent_entry_id as watch_parent, x.status as seat_status,x.position_id as seat_position,
      p.id as parent_id, to_jsonb(p) as parent_record
      from sag_entries e join sag_settings s on s.key='runtime'
      left join sag_crystal_wall_recovery_watches_v1 w on w.id=e.entry_config#>>'{crystalWallRecovery,watchId}'
      left join sag_crystal_wall_recovery_seats_v1 x on x.watch_id=w.id
       and x.seat=(e.entry_config#>>'{crystalWallRecovery,seat}')::int
      left join sag_entries p on p.id=e.source_trade_id where e.id=$1`,[entry.id]);
    const raw=r.rows?.[0];if(!raw)return {ok:false,reason:'cw_live_intent_not_persisted'};
    const settings=sanitizeRuntimeSettings(raw.runtime||{}), cfg=raw.entry_config||{},saved=cfg.crystalWallRecovery||{};
    settings.liveArmed=raw.runtime?.liveArmed===true;
    if(entry.entryOrderId||raw.entry_order_id||entry.status!=='entry_pending'||raw.status!=='entry_pending'
      ||Number(entry.remainingCount)!==Number(entry.count)||Number(raw.remaining_count)!==Number(raw.count)
      ||Number(entry.entryFeeCents||0)!==0||Number(raw.entry_fee_cents||0)!==0
      ||Number(entry.exitFilledCount||0)!==0||Number(raw.exit_filled_count||0)!==0
      ||Number(entry.exitNotionalCents||0)!==0||Number(raw.exit_notional_cents||0)!==0)
      return {ok:false,reconcileOnly:true,reason:'cw_live_intent_already_receipted_or_reconciled'};
    if(authorityHash(cfg)!==authorityHash(entry.entryConfig))
      return {ok:false,reconcileOnly:true,reason:'cw_live_intent_configuration_changed'};
    if(raw.concept_name!==CW_CONCEPT||raw.execution_class!=='CAPITAL'||raw.mode!=='LIVE'
       ||raw.status!=='entry_pending'||raw.entry_client_order_id!==entry.entryClientOrderId
       ||raw.entry_order_id||raw.id!==stamp.positionId||String(raw.source_trade_id)!==String(stamp.parentEntryId)
       ||raw.count!==entry.count||Number(raw.entry_price_cents)!==Number(entry.entryPriceCents)
       ||raw.system_name!==entry.systemName||raw.owner_id!==entry.ownerId
       ||raw.ticker!==entry.ticker||raw.event_ticker!==entry.eventTicker
       ||saved.version!==CW_LIVE_VERSION||saved.watchId!==stamp.watchId
       ||saved.positionId!==stamp.positionId||Number(saved.seat)!==Number(stamp.seat)
       ||saved.watchRevision!==stamp.watchRevision
       ||raw.seat_position!==entry.id||raw.seat_status!=='RECONCILE'
       ||!['WATCHING','CONSUMED'].includes(raw.watch_status)
       ||raw.watch_system!==entry.systemName||raw.watch_owner!==entry.ownerId
       ||raw.watch_mode!=='LIVE'||Number(raw.watch_epoch)!==Number(settings.resetTimestampMs||0)
       ||raw.watch_parent!==entry.sourceTradeId
       ||raw.recovery_watch?.link!==saved.capturedSettings?.link
       ||raw.recovery_watch?.link!==settings.crystalWallRecoveryLinkEnabled
       ||settings.engineActive!==true||settings.crystalWallRecoveryEnabled!==true
       ||settings.liveArmed!==true||settings.mode!=='LIVE'||settings.systemName!==entry.systemName
       ||settings.ownerId!==entry.ownerId||Number(settings.resetTimestampMs||0)!==Number(cfg.resetTimestampMs||0)
       ||Number(saved.watchRevision)>Number(raw.watch_revision)
       ||cfg.crystalWallRecoverySettingsFingerprint!==crystalWallRecoverySettingsFingerprint(settings)
       ||cfg.aurora?.frozen!==true||cfg.auroraPending?.exactFillRequired!==true
       ||Number(cfg.auroraDamageControlPercent)!==Number(settings.crystalWallRecoveryAuroraDamageControlPercent))
      return {ok:false,reason:'cw_live_intent_operator_or_seat_changed'};
    const parent=raw.parent_record?rowEntry(raw.parent_record):null;
    const loss=verifiedGreatHornLoss(parent,settings);
    if(!loss.ok)return {ok:false,reason:'cw_live_parent_drift:'+loss.reason};
    // Consuming the final seat deliberately makes its watch terminal and
    // clears qualified. That must NOT revoke the SAME already-committed BUY
    // intent; any nonterminal watch retraction must still deny dispatch.
    if((raw.watch_status!=='CONSUMED' && raw.recovery_watch?.qualified!==true)
       ||!recoveryLiveSignalRetained(raw,saved,'cw'))
      return {ok:false,reason:'cw_live_signal_proof_missing'};
    return {ok:true,reason:'cw_live_persisted_intent_current'};
  }

  /** A locally refused BUY or explicit broker hard reject can relinquish its
   * unresolved intent only if no authoritative order ID was attached.
   * Seats stay terminal and are not reused by a delayed callback/restart. */
  async rejectCrystalWallUnsubmittedIntent(entry,{reason='dispatch_rejected',brokerRejected=false}={}){
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      const row=await client.query('select * from sag_entries where id=$1 for update',[entry.id]);
      const e=row.rows?.[0];
      if(!e||e.status!=='entry_pending'||e.entry_order_id||e.entry_client_order_id!==entry.entryClientOrderId
        ||entry.status!=='entry_pending'||entry.entryOrderId||entry.mode!=='LIVE'
        ||e.mode!=='LIVE'||e.concept_name!==CW_CONCEPT||e.execution_class!=='CAPITAL'||e.archived===true
        ||e.system_name!==entry.systemName||e.owner_id!==entry.ownerId||e.ticker!==entry.ticker
        ||e.event_ticker!==entry.eventTicker||e.source_trade_id!==entry.sourceTradeId
        ||Number(e.count)!==Number(entry.count)||Number(e.entry_price_cents)!==Number(entry.entryPriceCents)
        ||Number(e.remaining_count)!==Number(e.count)||Number(entry.remainingCount)!==Number(entry.count)
        ||Number(e.entry_fee_cents||0)!==0||Number(entry.entryFeeCents||0)!==0
        ||Number(e.exit_filled_count||0)!==0||Number(entry.exitFilledCount||0)!==0
        ||Number(e.exit_notional_cents||0)!==0||Number(entry.exitNotionalCents||0)!==0
        ||authorityHash(e.entry_config)!==authorityHash(entry.entryConfig))
        throw new Error('cw_live_intent_no_longer_safe_to_reject');
      if(e.entry_config?.crystalWallRecovery?.version!==CW_LIVE_VERSION)
        throw new Error('cw_live_rejection_lineage_invalid');
      await client.query(`update sag_entries set status='rejected',remaining_count=0,
        close_reason=$2,updated_at_ms=$3 where id=$1 and status='entry_pending'`,
        [entry.id,brokerRejected?'cw_broker_definite_reject':'cw_never_transmitted:'+String(reason).slice(0,90),Date.now()]);
      await client.query(`update sag_crystal_wall_recovery_seats_v1 set status='REJECTED'
        where position_id=$1 and status='RECONCILE'`,[entry.id]);
      await client.query('COMMIT');started=false;
      return {ok:true};
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }

  async insertStarlightCapitalEntry(entry,{isCurrent=()=>true}={}){
    // No direct INSERT route. Every new capital Starlight seat is committed
    // under a settings lock, a verified Athena stop and its durable watch.
    if(entry?.conceptName!=='Crash Recovery Hunter'||isShadowSaintEntry(entry)
      ||entry?.entryConfig?.starlightCapital?.version!==STARLIGHT_CAPITAL_VERSION
      ||String(entry.sourceTradeId||'')!==String(entry.entryConfig?.starlightRecovery?.parentEntryId||''))
      throw new Error('sc1_capital_parent_proof_required');
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      await client.query("set local lock_timeout='1500ms'");
      await client.query("set local statement_timeout='5000ms'");
      const settingsRow=await client.query("select value from sag_settings where key='runtime' for update");
      const settings=settingsRow.rows?.[0]?.value||{};
      if(!isCurrent())throw new Error('sc1_signal_changed_before_insert');
      const rec=entry.entryConfig.starlightRecovery;
      const watchRow=await client.query(`select watch,revision,status from sag_starlight_recovery_v1
        where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
          and parent_entry_id=$5 and authorization_id=$6 for update`,
        [entry.systemName,entry.ownerId,entry.mode,Number(settings.resetTimestampMs||0),
          entry.sourceTradeId,String(rec.authorizationId||'')]);
      const w=watchRow.rows?.[0];
      const watch=w?{...w.watch,status:w.status,revision:Number(w.revision)}:null;
      const scope={systemName:entry.systemName,ownerId:entry.ownerId,mode:entry.mode,
        resetEpoch:Number(settings.resetTimestampMs||0)};
      const authority=await this.shadowStore.authorization(entry.sourceTradeId,scope,client);
      const admission=starlightCapitalAdmission({entry,settings,authority,watch});
      if(!admission.ok)throw new Error(admission.reason);
      const occupied=await client.query(`select id from sag_entries where system_name=$1 and owner_id=$2
        and mode=$3 and source_trade_id=$4 and concept_name='Crash Recovery Hunter'
        and execution_class='CAPITAL' and not(status='rejected' and remaining_count=0) for update`,
        [entry.systemName,entry.ownerId,entry.mode,entry.sourceTradeId]);
      const count=occupied.rows?.length||0;
      if(count>=Number(watch.maximumSeats))throw new Error('sc1_multiply_full');
      const capacity=await client.query(`select count(*)::int as active from sag_entries
        where system_name=$1 and owner_id=$2 and mode=$3 and archived=false and ${CAPITAL_SQL}
        and concept_name=any($4::text[])
        and status in ('open','entry_pending','exit_pending','pending_recovery')`,
        [entry.systemName,entry.ownerId,entry.mode,PORTFOLIO_CONCEPT_NAMES]);
      if(Number(capacity.rows[0]?.active||0)>=Math.max(1,Number(settings.maxPositions)||1))
        throw new Error('sc1_capital_capacity_at_commit');
      if(entry.mode==='SIMULATION'){
        const cash=await this.simulationCashAggregate(entry.systemName,
          {simFeeCents:Number(settings.simFeeCents||0),ownerId:entry.ownerId,
           realizedSinceMs:Number(settings.resetTimestampMs||0)},client);
        const available=Number(settings.startingCapitalCents||0)+Number(cash.realizedCents||0)-Number(cash.reservedCents||0);
        if(available+1e-9<Number(entry.count)*Number(entry.entryPriceCents)+Number(entry.entryFeeCents||0))
          throw new Error('sc1_simulation_cash_insufficient');
      }
      if(!isCurrent())throw new Error('sc1_signal_changed_before_commit');
      AUTHORIZED_STARLIGHT_INSERTS.add(client);
      let written;
      try{written=await this.insertEntry(entry,client);}finally{AUTHORIZED_STARLIGHT_INSERTS.delete(client);}
      if(!isCurrent())throw new Error('sc1_signal_changed_after_insert');
      await client.query('COMMIT');started=false;
      return written;
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }

  // Quote geometry is sampled from the subscribed market stream, then
  // committed under the exact OPEN parent. Only increasing quote timestamps
  // advance the durable observation. No order authority is conferred here.
  async persistLightningPlasmaObservation(parent,geometry,settings){
    const v=geometry||{},quoteAt=Number(v.lastQuoteAtMs||0);
    if(!parent?.id||lightningObservationStartMs(parent)===null||!(quoteAt>=lightningObservationStartMs(parent))
      ||!(Number(v.lastBid)>0)||Number(v.crashDepth)<0
      ||Number(v.reboundCents)<0||Number(v.upwardTicks)<0)return null;
    const params=[parent.id,settings.systemName,settings.ownerId,settings.mode,
      Number(settings.resetTimestampMs||0),quoteAt,
      Number(v.peakBid),Number(v.troughBid),Number(v.crashDepth),Number(v.reboundCents),
      Math.floor(Number(v.upwardTicks)),Number(v.lastBid),Number(v.observations||1),Date.now()];
    const result=await this.pool.query(`insert into sag_lp_v5_observations
      (parent_entry_id,quote_at_ms,peak_bid,trough_bid,crash_depth,rebound_cents,
        upward_ticks,last_bid,observations,updated_at_ms)
      select a.parent_entry_id,$6,$7,$8,$9,$10,$11,$12,$13,$14
      from sag_lp_continuation_v5 a join sag_entries p on p.id=a.parent_entry_id
      where a.parent_entry_id=$1 and a.system_name=$2 and a.owner_id=$3
        and a.mode=$4 and a.reset_epoch=$5 and a.state='OPEN' and p.status='open'
        and p.remaining_count>0 and p.archived=false
        and $6>=greatest(p.opened_at_ms,a.enrolled_at_ms,
          case when p.mode='LIVE' then coalesce((p.entry_config#>>'{entryFillProof,observedAtMs}')::bigint,9223372036854775807) else p.opened_at_ms end)
      on conflict(parent_entry_id) do update set quote_at_ms=excluded.quote_at_ms,
        peak_bid=excluded.peak_bid,trough_bid=excluded.trough_bid,
        crash_depth=excluded.crash_depth,rebound_cents=excluded.rebound_cents,
        upward_ticks=excluded.upward_ticks,last_bid=excluded.last_bid,
        observations=excluded.observations,updated_at_ms=excluded.updated_at_ms
      where sag_lp_v5_observations.quote_at_ms<excluded.quote_at_ms
      returning *`,params);
    return result.rows?.[0]||null;
  }
  async lightningPlasmaObservationByParent(parentId){
    const r=await this.pool.query('select * from sag_lp_v5_observations where parent_entry_id=$1',[String(parentId)]);
    const o=r.rows?.[0];return o?{peakBid:Number(o.peak_bid),troughBid:Number(o.trough_bid),
      crashDepth:Number(o.crash_depth),reboundCents:Number(o.rebound_cents),
      upwardTicks:Number(o.upward_ticks),lastBid:Number(o.last_bid),
      lastQuoteAtMs:Number(o.quote_at_ms),observations:Number(o.observations)}:null;
  }

  async lightningPlasmaSeatRows(parentId,settings,client=this.pool,{lock=false}={}){
    // The caller's runtime/parent row locks serialize seat admission. Read
    // at most one latest row per seat; aggregate history stays in PostgreSQL
    // instead of growing a JS array or imposing a lifetime retry budget.
    const r=await client.query(`with classified as (
      select e.id,coalesce(${LP_CERTIFIED_NO_SEND_SQL},false) as lp_no_send_certified,
       (e.entry_config#>>'{lightningPlasmaScaleIn,seat}')::int as lp_seat,
       (e.entry_config#>>'{lightningPlasmaScaleIn,attemptGeneration}')::bigint as lp_generation,
       coalesce(e.entry_config#>>'{lightningPlasmaScaleIn,lifecycleVersion}'='${LP_SEAT_LIFECYCLE_VERSION}'
        and (e.entry_config#>>'{lightningPlasmaScaleIn,resetTimestampMs}')::bigint=$5
        and e.entry_config->>'executionClass'='CAPITAL'
        and (e.entry_config#>>'{lightningPlasmaScaleIn,attemptGeneration}')::bigint between 0 and ${LP_MAX_RETRY_GENERATION}
        and (e.entry_config#>>'{lightningPlasmaScaleIn,seat}')::int between 1 and 20,false) as identity_consistent
      from sag_entries e left join sag_lp_v5_no_send_v1 c on c.entry_id=e.id
      where e.system_name=$1 and e.owner_id=$2 and e.mode=$3 and e.source_trade_id=$4
        and e.concept_name='Lightning Plasma' and e.execution_class='CAPITAL'
    ), summary as (
      select lp_seat,count(*) as attempt_count,min(lp_generation) as minimum_generation,
       max(lp_generation) as maximum_generation,count(distinct lp_generation) as distinct_generations,
       count(*) filter(where lp_no_send_certified) as certified_count,bool_and(identity_consistent) as identity_consistent
      from classified group by lp_seat
    ), latest as (
      select distinct on(lp_seat) * from classified order by lp_seat,lp_generation desc,id desc
    ) select e.*,latest.lp_no_send_certified,jsonb_build_object('count',summary.attempt_count,
      'minimumGeneration',summary.minimum_generation,'maximumGeneration',summary.maximum_generation,
      'distinctGenerations',summary.distinct_generations,
      'certifiedCount',summary.certified_count,'identityConsistent',summary.identity_consistent) as lp_seat_history
     from latest join summary on latest.lp_seat is not distinct from summary.lp_seat
      join sag_entries e on e.id=latest.id
     order by latest.lp_seat limit 21 ${lock?'for update of e':''}`,
      [settings.systemName,settings.ownerId,settings.mode,String(parentId),Number(settings.resetTimestampMs||0)]);
    if(r.rows.length>20)throw new Error('lp_v5_seat_identity_overflow');
    return r.rows.map(r=>({...rowEntry(r),lpSeatHistory:r.lp_seat_history}));
  }

  async insertLightningPlasmaScaleInEntry(entry,{isCurrent=()=>true}={}){
    const stamp=entry?.entryConfig?.lightningPlasmaScaleIn;
    if(!stamp || stamp.lifecycleVersion!==LP_SEAT_LIFECYCLE_VERSION
      ||String(entry.sourceTradeId||'')!==String(stamp.parentStarlightId||'') || entry.conceptName!=='Lightning Plasma' || isShadowSaintEntry(entry)
      ||entry.id!==lightningCapitalId({systemName:entry.systemName,ownerId:entry.ownerId,mode:entry.mode,
        resetEpoch:stamp.resetTimestampMs,parentEntryId:entry.sourceTradeId,seat:stamp.seat,attemptGeneration:stamp.attemptGeneration}))
      throw new Error('lp_scalein_capital_required');
    // A genuine capital transaction. Runtime row lock serializes global cash
    // and capacity admission; the parent row serializes its durable seats.
    const client=await this.pool.connect();
    let open=false;
    try{
      await client.query('BEGIN');open=true;
      await client.query("set local lock_timeout='1500ms'");
      await client.query("set local statement_timeout='5000ms'");
      const settingsRow=await client.query("select value from sag_settings where key='runtime' for update");
      const settings=settingsRow.rows?.[0]?.value||{};
      if(!isCurrent())throw new Error('lp_scalein_authority_changed_at_commit');
      if(settings.engineActive!==true)throw new Error('lp_scalein_engine_stopped');
      if(settings.lightningPlasmaEnabled!==true)throw new Error('lp_scalein_disabled_at_commit');
      if(String(settings.mode||'')!==String(entry.mode||'') || String(settings.systemName||'')!==String(entry.systemName||'') || String(settings.ownerId||'')!==String(entry.ownerId||''))
        throw new Error('lp_scalein_scope_changed');
      if(entry.mode==='LIVE' && (settings.liveArmed!==true||settings.liveOwnerAuthorized!==true))throw new Error('lp_scalein_live_not_armed');
      const parentResult=await client.query('select * from sag_entries where id=$1 for update',[entry.sourceTradeId]);
      const parent=parentResult.rows[0]?rowEntry(parentResult.rows[0]):null;
      const authorityResult=await client.query('select * from sag_lp_continuation_v5 where parent_entry_id=$1 for update',[entry.sourceTradeId]);
      if(parent)parent.lpContinuation=mapLightningAuthority(authorityResult.rows[0]);
      const eligibility=lightningParentEligibility(parent,settings,{ticker:entry.ticker});
      if(!eligibility.ok)throw new Error(`lp_scalein_parent_ineligible:${eligibility.reason}`);
      const timing=lightningObservationTiming(parent,settings,{quoteAtMs:entry.entryConfig?.finalEntryConfirmation?.quoteAtMs});
      if(!timing.ok)throw new Error(timing.reason);
      if(stamp.version!==LP_CONTINUATION_VERSION || Number(stamp.parentAuthorityRevision)!==eligibility.revision
        || Number(stamp.parentEntryPriceCents)!==Number(parent.entryPriceCents))
        throw new Error('lp_scalein_parent_revision_changed');
      if(Number(settings.resetTimestampMs||0)!==Number(stamp.resetTimestampMs||0)
        || Number(parent.openedAtMs||0)<Number(stamp.resetTimestampMs||0)
        || !executionSettingsHashMatches(entry.entryConfig?.executionSettingsHash,settings,entry.conceptName))
        throw new Error('lp_scalein_settings_or_reset_changed');
      const thr=Number(settings.lightningPlasmaStarlightScaleInCents);
      if(Number(stamp.thresholdCents)!==thr)throw new Error('lp_scalein_trigger_revision_changed');
      if(!(thr>0))throw new Error('lp_scalein_threshold_off');
      const fieldStake=Number(settings.lightningPlasmaFieldStakeCents),quantity=Number(entry.count),price=Number(entry.entryPriceCents);
      if(!Number.isSafeInteger(quantity)||quantity<1||!Number.isFinite(fieldStake)||fieldStake<=0
        ||!Number.isFinite(price)||price<=0||price>=100||quantity*price>fieldStake+1e-9)
        throw new Error('lp_v5_own_field_stake_or_quantity_invalid');
      const seatRows=await this.lightningPlasmaSeatRows(entry.sourceTradeId,settings,client,{lock:true});
      const seatPlan=lightningCapitalSeatPlan(seatRows,settings,entry.sourceTradeId);
      if(!seatPlan.ok||!seatPlan.seats.some(x=>x.seat===Number(stamp.seat)&&x.attemptGeneration===Number(stamp.attemptGeneration)))
        throw new Error(seatPlan.reason||'lp_scalein_multiply_or_generation_occupied');
      if(!lightningEntryAuroraProof(entry,settings))throw new Error('lp_scalein_own_aurora_required');
      // Independently reject impossible net targets even if a capital entry
      // bypasses the ordinary strategy-level feasibility command.
      const lpTarget=Math.max(Number(entry.entryConfig?.economicTarget?.netPerOriginalContractCents),
        Number(entry.entryConfig?.athenaExit?.minimumProfitNetPerOriginalContractCents||0),
        Number(entry.entryConfig?.infinityBreak?.minimumNetPerOriginalContractCents||0));
      const lpFeeEvidence=settings?.simFeeCents;
      if(lpFeeEvidence==null||typeof lpFeeEvidence==='boolean'
        ||(typeof lpFeeEvidence==='string' && lpFeeEvidence.trim()==='')
        ||!Number.isFinite(Number(lpFeeEvidence))||Number(lpFeeEvidence)<0)
        throw new Error('lp_scalein_fee_evidence_missing_or_invalid_at_commit');
      const lpEconomic=maximumSettlementNetAdmission({entryPriceCents:entry.entryPriceCents,count:entry.count,
        entryFeeCents:entry.mode==='LIVE'
          ?kalshiGeneralTakerFeeEstimateCents({count:entry.count,priceCents:entry.entryPriceCents})
          :entry.entryFeeCents,minimumNetPerOriginalContractCents:lpTarget});
      if(!lpEconomic.ok)throw new Error('lp_scalein_economic_target_unreachable_at_commit');
      const capacity=await client.query(`select count(*)::int as active from sag_entries
        where system_name=$1 and owner_id=$3 and mode=$4 and archived=false
        and ${CAPITAL_SQL} and concept_name=any($2::text[])
        and status in ('open','entry_pending','exit_pending','pending_recovery')`,
        [entry.systemName,PORTFOLIO_CONCEPT_NAMES,entry.ownerId,entry.mode]);
      if(Number(capacity.rows[0]?.active||0)>=Math.max(1,Number(settings.maxPositions)||1))
        throw new Error('lp_scalein_capital_capacity_at_commit');
      if(entry.mode==='SIMULATION'){
        const cash=await this.simulationCashAggregate(entry.systemName,
          {simFeeCents:settings.simFeeCents,ownerId:entry.ownerId,
           realizedSinceMs:Number(settings.resetTimestampMs||0)},client);
        if(Number(settings.startingCapitalCents||0)+cash.realizedCents-cash.reservedCents
          <entry.count*entry.entryPriceCents+entry.entryFeeCents)throw new Error('lp_scalein_sim_cash_at_commit');
      }else await this.verifyQ17LivePendingCashAtCommit(entry,client);
      if(!isCurrent())throw new Error('lp_scalein_authority_changed_before_insert');
      await client.query("select set_config('sagittarius.lp_v5_entry','admitted',true)");
      AUTHORIZED_STARLIGHT_INSERTS.add(client);
      let written;
      try{written=await this.insertEntry(entry,client);}finally{AUTHORIZED_STARLIGHT_INSERTS.delete(client);}
      if(!isCurrent())throw new Error('lp_scalein_authority_changed_before_commit');
      await client.query('COMMIT');open=false;
      return written;
    }catch(error){
      if(open){try{await client.query('ROLLBACK');}catch{}}
      throw error;
    }finally{client.release();}
  }

  async starlightModelCloneSeatRows(watch){
    if(!watch?.systemName||!watch?.ownerId||!watch?.parentEntryId
      ||!['LIVE','SIMULATION'].includes(String(watch.mode))
      ||!['Lightning Plasma','Sagittarius Arrow Recovery'].includes(String(watch.concept)))
      throw new Error('sc_clone_seat_scope_required');
    const r=await this.pool.query(`select e.*,(cert.entry_id is not null
        and cert.client_order_id=e.entry_client_order_id
        and cert.system_name=e.system_name and cert.owner_id=e.owner_id
        and cert.mode=e.mode and cert.parent_entry_id=e.source_trade_id
        and cert.concept_name=e.concept_name
        and cert.reset_epoch=coalesce((e.entry_config#>>'{modelCloneCapital,resetEpoch}')::bigint,-1)
        and cert.seat=(e.entry_config#>>'{modelCloneCapital,seat}')::int
        and cert.attempt_generation=coalesce((e.entry_config#>>'{modelCloneCapital,attemptGeneration}')::int,0)
        ) as clone_no_send_certified
      from sag_entries e left join sag_sc_model_clone_no_send_v1 cert on cert.entry_id=e.id
      where e.system_name=$1 and e.owner_id=$2 and e.mode=$3 and e.source_trade_id=$4
       and e.concept_name=$5 and e.entry_config->>'starlightModelClone'='true'
      order by e.opened_at_ms asc,e.id asc limit 2048`,
      [watch.systemName,watch.ownerId,watch.mode,watch.parentEntryId,watch.concept]);
    if(r.rows.length>=2048)throw new Error('sc_clone_seat_page_limit_unproven');
    return r.rows.map(rowEntry);
  }

  async insertStarlightModelCloneCapitalEntry(entry,{isCurrent=()=>true}={}){
    if(!entry||entry.entryConfig?.starlightModelClone!==true
      ||entry.entryConfig?.modelCloneCapital?.version!==MODEL_CLONE_CAPITAL_VERSION
      ||!['Lightning Plasma','Sagittarius Arrow Recovery'].includes(entry.conceptName))
      throw new Error('sc_clone_capital_transaction_required');
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      await client.query("set local lock_timeout='1500ms'");
      await client.query("set local statement_timeout='5000ms'");
      const r=await client.query("select value from sag_settings where key='runtime' for update");
      const settings=r.rows?.[0]?.value||{};
      if(!isCurrent())throw new Error('sc_clone_signal_changed_before_transaction');
      const stamp=entry.entryConfig.modelCloneCapital;
      const w=await client.query(`select watch,revision,status from sag_starlight_recovery_v1
        where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
          and parent_entry_id=$5 and authorization_id=$6 for update`,
        [entry.systemName,entry.ownerId,entry.mode,Number(settings.resetTimestampMs||0),
          entry.sourceTradeId,String(stamp.watchId||'')]);
      const watch=w.rows?.[0]?{...w.rows[0].watch,revision:Number(w.rows[0].revision),status:w.rows[0].status}:null;
      const scope={systemName:entry.systemName,ownerId:entry.ownerId,mode:entry.mode,
        resetEpoch:Number(settings.resetTimestampMs||0)};
      const authority=await this.shadowStore.authorization(entry.sourceTradeId,scope,client);
      const admission=modelCloneAdmission({entry,settings,authority,watch,
        quote:entry.entryConfig?.entryExecutionWitness?.quote});
      if(!admission.ok)throw new Error(admission.reason);
      const occupied=await client.query(`select e.*,(cert.entry_id is not null
        and cert.client_order_id=e.entry_client_order_id
        and cert.system_name=e.system_name and cert.owner_id=e.owner_id
        and cert.mode=e.mode and cert.parent_entry_id=e.source_trade_id
        and cert.concept_name=e.concept_name
        and cert.reset_epoch=coalesce((e.entry_config#>>'{modelCloneCapital,resetEpoch}')::bigint,-1)
        and cert.seat=(e.entry_config#>>'{modelCloneCapital,seat}')::int
        and cert.attempt_generation=coalesce((e.entry_config#>>'{modelCloneCapital,attemptGeneration}')::int,0)
        ) as clone_no_send_certified
        from sag_entries e left join sag_sc_model_clone_no_send_v1 cert on cert.entry_id=e.id
        where e.system_name=$1 and e.owner_id=$2 and e.mode=$3
          and e.source_trade_id=$4 and e.concept_name=$5
          and e.entry_config->>'starlightModelClone'='true' for update of e`,
        [entry.systemName,entry.ownerId,entry.mode,entry.sourceTradeId,entry.conceptName]);
      const seat=Number(stamp.seat),generation=Number(stamp.attemptGeneration??0);
      const attempts=[];
      const fundedSeats=new Set();
      for(const raw of occupied.rows){
        const row=rowEntry(raw),prior=row.entryConfig?.modelCloneCapital;
        const priorSeat=Number(prior?.seat),priorGeneration=Number(prior?.attemptGeneration??0);
        if(prior?.version!==MODEL_CLONE_CAPITAL_VERSION
          ||prior?.positionId!==row.id||prior?.parentEntryId!==row.sourceTradeId
          ||prior?.concept!==row.conceptName
          ||row.id!==modelCloneCapitalId({systemName:row.systemName,ownerId:row.ownerId,
            mode:row.mode,resetEpoch:Number(settings.resetTimestampMs||0),
            parentEntryId:row.sourceTradeId,concept:row.conceptName,
            seat:priorSeat,attemptGeneration:priorGeneration})
          ||!Number.isSafeInteger(priorSeat)||priorSeat<1||priorSeat>20
          ||!Number.isSafeInteger(priorGeneration)||priorGeneration<0
          ||priorGeneration>MODEL_CLONE_MAX_RETRY_GENERATION
          ||Number(prior.resetEpoch)!==Number(settings.resetTimestampMs||0))
          throw new Error('sc_clone_legacy_intent_requires_broker_reconciliation');
        if(row.status!=='rejected')fundedSeats.add(priorSeat);
        if(priorSeat===seat)attempts.push({row,generation:priorGeneration});
      }
      attempts.sort((a,b)=>a.generation-b.generation);
      if(generation!==attempts.length || attempts.some((x,i)=>x.generation!==i
          ||!modelCloneCertifiedLocalNoSend(x.row)))
        throw new Error('sc_clone_multiply_or_seat_occupied');
      if(generation>MODEL_CLONE_MAX_RETRY_GENERATION||fundedSeats.size>=admission.maximum)
        throw new Error('sc_clone_multiply_or_seat_occupied');
      const capacity=await client.query(`select count(*)::int as active from sag_entries
        where system_name=$1 and owner_id=$2 and mode=$3 and archived=false and ${CAPITAL_SQL}
         and concept_name=any($4::text[])
         and status in ('open','entry_pending','exit_pending','pending_recovery')`,
        [entry.systemName,entry.ownerId,entry.mode,PORTFOLIO_CONCEPT_NAMES]);
      if(Number(capacity.rows?.[0]?.active||0)>=Math.max(1,Number(settings.maxPositions)||1))
        throw new Error('sc_clone_capital_capacity_at_commit');
      if(entry.mode==='SIMULATION'){
        const cash=await this.simulationCashAggregate(entry.systemName,
          {simFeeCents:Number(settings.simFeeCents||0),ownerId:entry.ownerId,
            realizedSinceMs:Number(settings.resetTimestampMs||0)},client);
        if(Number(settings.startingCapitalCents||0)+Number(cash.realizedCents||0)-Number(cash.reservedCents||0)
          <Number(entry.count)*Number(entry.entryPriceCents)+Number(entry.entryFeeCents||0))
          throw new Error('sc_clone_simulation_cash_insufficient');
      }
      if(!isCurrent())throw new Error('sc_clone_signal_changed_before_insert');
      await client.query("select set_config('sagittarius.model_clone_entry','admitted',true)");
      AUTHORIZED_STARLIGHT_INSERTS.add(client);
      let written;
      try{written=await this.insertEntry(entry,client);}finally{AUTHORIZED_STARLIGHT_INSERTS.delete(client);}
      if(!isCurrent())throw new Error('sc_clone_signal_changed_before_commit');
      await client.query('COMMIT');started=false;
      return written;
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }

  async verifyStarlightModelCloneIntent(entry){
    if(!entry?.id||entry.entryConfig?.starlightModelClone!==true
      ||entry.entryConfig?.modelCloneCapital?.version!==MODEL_CLONE_CAPITAL_VERSION
      ||!['Lightning Plasma','Sagittarius Arrow Recovery'].includes(entry.conceptName))
      return {ok:false,reason:'sc_clone_broker_contract_missing'};
    if(entry.status!=='entry_pending'||!entry.entryClientOrderId||entry.entryOrderId)
      return {ok:false,reason:'sc_clone_broker_intent_not_pending'};
    const r=await this.pool.query(`select e.*,s.value as runtime from sag_entries e
      join sag_settings s on s.key='runtime' where e.id=$1`,[entry.id]);
    const raw=r.rows?.[0],settings=raw?.runtime;
    if(!raw||raw.status!=='entry_pending'||raw.entry_client_order_id!==entry.entryClientOrderId
      ||raw.entry_order_id||raw.entry_config?.starlightModelClone!==true
      ||raw.system_name!==entry.systemName||raw.owner_id!==entry.ownerId||raw.mode!==entry.mode
      ||raw.concept_name!==entry.conceptName||raw.ticker!==entry.ticker
      ||raw.source_trade_id!==entry.sourceTradeId
      ||authorityHash(raw.entry_config)!==authorityHash(entry.entryConfig))
      return {ok:false,reason:'sc_clone_broker_durable_intent_mismatch'};
    if(!settings||settings.mode!=='LIVE'||settings.liveArmed!==true||settings.engineActive!==true)
      return {ok:false,reason:'sc_clone_broker_runtime_disarmed'};
    const scope={systemName:entry.systemName,ownerId:entry.ownerId,mode:entry.mode,
      resetEpoch:Number(settings.resetTimestampMs||0)};
    const authority=await this.shadowStore.authorization(entry.sourceTradeId,scope);
    // The parent-stop, original quote and booked executable depth were
    // attested at the PostgreSQL INSERT boundary. Their immutable timestamps
    // are historical evidence: rechecking that SAME original quote against
    // wall-clock time after an asynchronous broker-lane wait creates a
    // permanent >5s choke. Current price/time authority is instead checked
    // independently by StrategyEngine.finalConfirmation immediately before
    // every broker dispatch. This verifier never authorizes a stale dispatch.
    const frozenQuote=entry.entryConfig?.entryExecutionWitness?.quote;
    const bookAt=Number(raw.entry_config?.finalEntryConfirmation?.bookProof?.verifiedAtMs);
    const quoteAt=Number(frozenQuote?.quoteAtMs),openedAt=Number(raw.opened_at_ms);
    // The verified pre-INSERT confirmation is immutable in the durable intent.
    // It is the exact historical timestamp used for the source admission,
    // rather than a fictitious current age of the old quote.
    const historicalAt=Number(raw.entry_config?.finalEntryConfirmation?.atMs);
    const at=Date.now();
    if(![bookAt,quoteAt,openedAt,historicalAt].every(Number.isSafeInteger)
      ||bookAt<=0||quoteAt<=0||openedAt<=0||historicalAt<=0
      ||bookAt>historicalAt||quoteAt>historicalAt||historicalAt>at||openedAt>at)
      return {ok:false,reason:'sc_clone_broker_historical_witness_invalid'};
    const admission=modelCloneAdmission({entry,settings,authority,
      quote:frozenQuote,now:historicalAt});
    return admission.ok?{ok:true,reason:'sc_clone_verified_durable_broker_intent'}:admission;
  }

  async verifyLightningPlasmaScaleInIntent(entry){
    if(!entry || entry.conceptName!=='Lightning Plasma' || isShadowSaintEntry(entry) || !entry.entryConfig?.lightningPlasmaScaleIn || entry.mode!=='LIVE')
      return {ok:false,reason:'lp_scalein_intent_required'};
    const r=await this.pool.query(`select e.*,r.value as runtime,
      p.id as parent_id,p.status as parent_status,p.remaining_count as parent_remaining_count,
      p.archived as parent_archived,p.concept_name as parent_concept_name,
      p.system_name as parent_system_name,p.owner_id as parent_owner_id,p.mode as parent_mode,
      p.ticker as parent_ticker,p.opened_at_ms as parent_opened_at_ms,
      p.execution_class as parent_execution_class,to_jsonb(p) as parent_record,to_jsonb(a) as parent_authority
      from sag_entries e cross join sag_settings r
      left join sag_entries p on p.id=e.source_trade_id
      left join sag_lp_continuation_v5 a on a.parent_entry_id=p.id
      where e.id=$1 and r.key='runtime'`,[entry.id]);
    const raw=r.rows[0],settings=raw?.runtime,stamp=entry.entryConfig.lightningPlasmaScaleIn;
    const persistedConfig=raw?.entry_config||{},persistedStamp=persistedConfig.lightningPlasmaScaleIn||{};
    // A receipt or reconciled quantity belongs to the original broker intent.
    // Neither a delayed dispatch callback nor a restarted worker may BUY again.
    if(entry.entryOrderId||raw?.entry_order_id
      ||entry.status!=='entry_pending'||(raw&&raw.status!=='entry_pending')
      ||Number(entry.remainingCount)!==Number(entry.count)
      ||(raw&&Number(raw.remaining_count)!==Number(raw.count))
      ||Number(entry.exitFilledCount||0)!==0||Number(raw?.exit_filled_count||0)!==0
      ||Number(entry.exitNotionalCents||0)!==0||Number(raw?.exit_notional_cents||0)!==0
      ||Number(entry.entryFeeCents||0)!==0||Number(raw?.entry_fee_cents||0)!==0)
      return {ok:false,reconcileOnly:true,reason:'lp_scalein_intent_already_receipted_or_reconciled'};
    if(!raw || raw.status!=='entry_pending' || raw.entry_client_order_id!==entry.entryClientOrderId
      ||stamp.lifecycleVersion!==LP_SEAT_LIFECYCLE_VERSION
      ||authorityHash(raw.entry_config)!==authorityHash(entry.entryConfig)
      || Number(raw.count)!==Number(entry.count)||Number(raw.entry_price_cents)!==Number(entry.entryPriceCents)
      || persistedConfig.aps2LegacyIntent?.reconcileOnly===true
      || raw.concept_name!=='Lightning Plasma' || raw.ticker!==entry.ticker
      || raw.execution_class==='SHADOW_SAINT' || persistedConfig.executionClass==='SHADOW_SAINT'
      || persistedConfig.executionSettingsHash!==entry.entryConfig.executionSettingsHash
      || String(persistedStamp.parentStarlightId||'')!==String(stamp.parentStarlightId||'')
      || Number(persistedStamp.thresholdCents)!==Number(stamp.thresholdCents)
      || Number(persistedStamp.resetTimestampMs)!==Number(stamp.resetTimestampMs)
      || raw.owner_id!==entry.ownerId || raw.mode!=='LIVE' || raw.system_name!==entry.systemName
      || settings?.engineActive!==true || settings?.liveArmed!==true || settings?.liveOwnerAuthorized!==true || settings?.mode!=='LIVE'
      || settings?.ownerId!==entry.ownerId || settings?.systemName!==entry.systemName
      || settings?.lightningPlasmaEnabled!==true
      || Number(settings?.resetTimestampMs||0)!==Number(stamp.resetTimestampMs||0)
      || Number(settings?.lightningPlasmaStarlightScaleInCents)!==Number(stamp.thresholdCents)
      || !executionSettingsHashMatches(entry.entryConfig?.executionSettingsHash,settings,entry.conceptName)
      || String(raw.source_trade_id||'')!==String(stamp.parentStarlightId||''))
      return {ok:false,reason:'lp_scalein_intent_or_operator_changed'};
    if(!lightningEntryAuroraProof(entry,settings)||!lightningEntryAuroraProof(rowEntry(raw),settings))return {ok:false,reason:'lp_scalein_own_aurora_changed_before_broker_buy'};
    const parent=raw.parent_record?rowEntry({...raw.parent_record,lp_continuation:raw.parent_authority}):null;
    const eligibility=lightningParentEligibility(parent,settings,{ticker:entry.ticker});
    if(!eligibility.ok)return {ok:false,reason:`lp_scalein_parent_ineligible_before_broker_buy:${eligibility.reason}`};
    if(stamp.version!==LP_CONTINUATION_VERSION || persistedStamp.version!==LP_CONTINUATION_VERSION
      || Number(stamp.parentAuthorityRevision)!==eligibility.revision
      || Number(persistedStamp.parentAuthorityRevision)!==eligibility.revision
      || Number(stamp.parentEntryPriceCents)!==Number(parent.entryPriceCents)
      || Number(persistedStamp.parentEntryPriceCents)!==Number(parent.entryPriceCents))
      return {ok:false,reason:'lp_scalein_parent_revision_changed_before_broker_buy'};
    return {ok:true,parentKind:eligibility.kind,parentRevision:eligibility.revision};
  }

  async rejectUndispatchedLightningIntent(entry,reason,entryConfig=entry?.entryConfig){
    const stamp=entryConfig?.lightningPlasmaScaleIn,p=entryConfig?.dispatchProof;
    if(!entry?.id||entry.mode!=='LIVE'||entry.conceptName!=='Lightning Plasma'
      ||!entry.entryClientOrderId||entry.entryOrderId||entry.status!=='entry_pending'
      ||stamp?.lifecycleVersion!==LP_SEAT_LIFECYCLE_VERSION
      ||authorityHash(stamp)!==authorityHash(entry.entryConfig?.lightningPlasmaScaleIn)
      ||entry.id!==lightningCapitalId({systemName:entry.systemName,ownerId:entry.ownerId,mode:entry.mode,
        resetEpoch:stamp.resetTimestampMs,parentEntryId:entry.sourceTradeId,seat:stamp.seat,attemptGeneration:stamp.attemptGeneration})
      ||p?.version!=='HC2-R1-DISPATCH'||p.submitted!==false
      ||!Number.isSafeInteger(Number(p.atMs))||Number(p.atMs)<Number(entry.openedAtMs)||Number(p.atMs)>Date.now()+1000
      ||typeof p.reason!=='string'||!p.reason.length||p.reason.length>180)
      return {rejected:false,entry:null};
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      await client.query("set local lock_timeout='1500ms'");
      await client.query("set local statement_timeout='5000ms'");
      const r=await client.query(`update sag_entries set status='rejected',remaining_count=0,
        close_reason=$8,entry_config=$9::jsonb,updated_at_ms=$10
        where id=$1 and system_name=$2 and owner_id=$3 and mode='LIVE'
         and ticker=$4 and entry_client_order_id=$5 and count=$6 and entry_price_cents=$7
         and concept_name='Lightning Plasma' and status='entry_pending' and archived=false
         and execution_class='CAPITAL' and entry_config->>'executionClass'='CAPITAL'
         and coalesce(entry_order_id,'')='' and remaining_count=count
         and coalesce(exit_filled_count,0)=0 and coalesce(exit_notional_cents,0)=0
         and coalesce(entry_fee_cents,0)=0 and entry_config=$11::jsonb
        returning *`,[entry.id,entry.systemName,entry.ownerId,entry.ticker,entry.entryClientOrderId,
          Number(entry.count),Number(entry.entryPriceCents),String(reason).slice(0,240),
          JSON.stringify(entryConfig),Date.now(),JSON.stringify(entry.entryConfig||{})]);
      if(!r.rows?.length){await client.query('ROLLBACK');started=false;
        return {rejected:false,entry:await this.entryById(entry.id)};}
      const row={...rowEntry(r.rows[0]),lpNoSendCertified:true};
      if(!lightningCertifiedLocalNoSend(row))throw new Error('lp_v5_no_send_post_cas_invalid');
      await client.query(`insert into sag_lp_v5_no_send_v1
        (entry_id,system_name,owner_id,mode,reset_epoch,parent_entry_id,seat,
         attempt_generation,client_order_id,reason,proven_at_ms)
        values($1,$2,$3,'LIVE',$4,$5,$6,$7,$8,$9,$10)`,
        [row.id,row.systemName,row.ownerId,Number(stamp.resetTimestampMs),row.sourceTradeId,
          Number(stamp.seat),Number(stamp.attemptGeneration),row.entryClientOrderId,String(p.reason),Date.now()]);
      await client.query('COMMIT');started=false;return {rejected:true,entry:row};
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }

  async rejectUndispatchedModelCloneIntent(entry,reason,entryConfig=entry?.entryConfig){
    // PROOF OR NOTHING: a locally certified no-send is committed atomically
    // with the rejected entry. PostgreSQL is the authority for seat reuse.
    if(entry?.mode!=='LIVE'||entry.entryConfig?.starlightModelClone!==true
      ||entry.entryConfig?.modelCloneCapital?.version!==MODEL_CLONE_CAPITAL_VERSION
      ||!['Lightning Plasma','Sagittarius Arrow Recovery'].includes(entry.conceptName)
      ||!entry.id||!entry.entryClientOrderId||entry.entryOrderId||entry.status!=='entry_pending')
      return {rejected:false,entry:null};
    const p=entryConfig?.dispatchProof,stamp=entryConfig?.modelCloneCapital;
    if(p?.version!=='HC2-R1-DISPATCH'||p.submitted!==false
      ||typeof p.reason!=='string'||!p.reason.length||p.reason.length>180
      ||stamp?.positionId!==entry.id||!Number.isSafeInteger(Number(stamp.seat))
      ||!Number.isSafeInteger(Number(stamp.attemptGeneration??0)))
      return {rejected:false,entry:null};
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      await client.query("set local lock_timeout='1500ms'");
      const r=await client.query(`update sag_entries set status='rejected',remaining_count=0,
        close_reason=$8,entry_config=$9::jsonb,updated_at_ms=$10
        where id=$1 and system_name=$2 and owner_id=$3 and mode='LIVE'
         and ticker=$4 and entry_client_order_id=$5 and count=$6 and entry_price_cents=$7
         and concept_name=$12 and status='entry_pending' and archived=false
         and execution_class='CAPITAL' and entry_config->>'executionClass'='CAPITAL'
         and entry_config->>'starlightModelClone'='true'
         and coalesce(entry_order_id,'')='' and remaining_count=count
         and coalesce(exit_filled_count,0)=0 and coalesce(exit_notional_cents,0)=0
         and coalesce(entry_fee_cents,0)=0 and entry_config=$11::jsonb
        returning *`,[entry.id,entry.systemName,entry.ownerId,entry.ticker,entry.entryClientOrderId,
          Number(entry.count),Number(entry.entryPriceCents),String(reason).slice(0,240),
          JSON.stringify(entryConfig||{}),Date.now(),JSON.stringify(entry.entryConfig||{}),entry.conceptName]);
      if(r.rows?.length!==1){await client.query('ROLLBACK');started=false;
        return {rejected:false,entry:await this.entryById(entry.id)};}
      const row=rowEntry(r.rows[0]);
      if(!modelCloneCertifiedLocalNoSend({...row,cloneNoSendCertified:true}))
        throw new Error('sc_clone_reject_post_cas_proof_invalid');
      const cert=await client.query(`insert into sag_sc_model_clone_no_send_v1
        (entry_id,system_name,owner_id,mode,reset_epoch,parent_entry_id,
         concept_name,seat,attempt_generation,client_order_id,reason,proven_at_ms)
        values($1,$2,$3,'LIVE',$4,$5,$6,$7,$8,$9,$10,$11)
        returning entry_id`,
        [row.id,row.systemName,row.ownerId,Number(stamp.resetEpoch),row.sourceTradeId,
          row.conceptName,Number(stamp.seat),Number(stamp.attemptGeneration??0),
          row.entryClientOrderId,String(p.reason),Number(p.atMs)||Date.now()]);
      if(cert.rows?.length!==1)throw new Error('sc_clone_no_send_certificate_uncommitted');
      await client.query('COMMIT');started=false;
      return {rejected:true,entry:{...row,cloneNoSendCertified:true}};
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }

  /** Sole new independent Arrow admission after a committed Athena SHADOW
   * hard-stop. Historical independent LP receipts stay reconciliation-owned.
   * The settings lock serializes account-wide SIM capital. The durable watch
   * lock, certified per-seat generation check, event cap, and scoped INSERT
   * capability are held together until COMMIT. No direct broker authority. */
  async insertIndependentRecoveryCapitalEntry(entry,{isCurrent=()=>true}={}){
    const stamp=entry?.entryConfig?.independentRecovery;
    const frozen=entry?.entryConfig?.independentAuthority;
    const c=String(entry?.conceptName||'');
    if(c!=='Sagittarius Arrow Recovery'
      ||!['SIMULATION','LIVE'].includes(String(entry?.mode))
      ||stamp?.version!=='INDEPENDENT-ATHENA-LOSS-V2'
      ||frozen?.version!==stamp.version
      ||frozen?.authorityMode!=='INDEPENDENT_ATHENA_SHADOW_STOP'
      ||frozen.verifiedStop!==true
      ||stamp.concept!==c||frozen.concept!==c
      ||stamp.parentEntryId!==entry.sourceTradeId||frozen.parentEntryId!==entry.sourceTradeId
      ||stamp.authorizationId!==frozen.authorizationId
      ||stamp.parentProofHash!==frozen.parentProofHash
      ||stamp.watchAuthorizationId!==frozen.watchAuthorizationId
      ||Number(stamp.watchRevision)!==Number(frozen.watchRevision)
      ||Number(stamp.signalQuoteAtMs)!==Number(frozen.signalQuoteAtMs)
      ||stamp.signalQuoteEpoch!==frozen.signalQuoteEpoch
      ||Number(stamp.signalQuoteRevision)!==Number(frozen.signalQuoteRevision)
      ||stamp.lifecycleVersion!==INDEPENDENT_LIFECYCLE_VERSION
      ||frozen.lifecycleVersion!==INDEPENDENT_LIFECYCLE_VERSION
      ||Number(stamp.seat)!==Number(frozen.seat)||Number(stamp.maximumSeats)!==Number(frozen.maximumSeats)
      ||Number(stamp.attemptGeneration)!==Number(frozen.attemptGeneration)
      ||stamp.positionId!==entry.id
      ||entry?.executionClass!=='CAPITAL'||entry.entryConfig.executionClass!=='CAPITAL'
      ||!entry.id||!entry.ticker||!entry.eventTicker
      ||!Number.isSafeInteger(Number(entry.count))||Number(entry.count)<1
      ||Number(entry.remainingCount)!==Number(entry.count)
      ||!(Number(entry.entryPriceCents)>0)||!(Number(entry.entryPriceCents)<100)
      ||entry.entryOrderId||entry.exitOrderId
      ||(entry.mode==='SIMULATION' && (entry.status!=='open'||entry.entryClientOrderId))
      ||(entry.mode==='LIVE' && (entry.status!=='entry_pending'||!entry.entryClientOrderId)))
      throw new Error('independent_capital_identity_or_state_invalid');
    if(entry.id!==independentCapitalId({systemName:entry.systemName,ownerId:entry.ownerId,
      mode:entry.mode,resetEpoch:stamp.resetEpoch,parentEntryId:entry.sourceTradeId,concept:c,
      seat:stamp.seat,attemptGeneration:stamp.attemptGeneration}))throw new Error('independent_attempt_id_invalid');
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      await client.query("set local lock_timeout='1500ms'");
      await client.query("set local statement_timeout='5000ms'");
      const current=await client.query("select value from sag_settings where key='runtime' for update");
      const settings=current.rows?.[0]?.value||{};
      const epoch=Number(settings.resetTimestampMs||0);
      if(Number(stamp.maximumSeats)!==Number(settings.sagittariusArrowMultiply)
        ||!Number.isSafeInteger(Number(stamp.maximumSeats))||Number(stamp.maximumSeats)<1||Number(stamp.maximumSeats)>20
        ||!Number.isSafeInteger(Number(stamp.seat))||Number(stamp.seat)<1||Number(stamp.seat)>Number(stamp.maximumSeats))
        throw new Error('independent_multiply_card_changed');
      if(settings.engineActive!==true||settings.mode!==entry.mode
        ||settings.systemName!==entry.systemName||settings.ownerId!==entry.ownerId
        ||epoch!==Number(stamp.resetEpoch)||epoch!==Number(frozen.resetEpoch)
        ||(entry.mode==='LIVE'&&(settings.liveArmed!==true||settings.liveOwnerAuthorized!==true))
        ||(c==='Lightning Plasma'?settings.lightningPlasmaEnabled!==true:settings.sagittariusArrowEnabled!==true))
        throw new Error('independent_settings_or_mode_changed');
      if(typeof isCurrent!=='function'||!isCurrent())throw new Error('independent_signal_changed_before_insert');
      const watchQuery=await client.query(`select * from sag_independent_recovery_v1
        where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
          and authorization_id=$5 and parent_entry_id=$6 and concept=$7 for update`,
        [entry.systemName,entry.ownerId,entry.mode,epoch,stamp.watchAuthorizationId,entry.sourceTradeId,c]);
      const watch=watchQuery.rows?.[0];
      if(!watch||watch.status!=='WATCHING'
        ||Number(watch.revision)!==Number(stamp.watchRevision)
        ||watch.watch?.qualified!==true
        ||Number(watch.watch?.lastQuoteAtMs)!==Number(stamp.signalQuoteAtMs)
        ||watch.watch?.lastQuoteEpoch!==stamp.signalQuoteEpoch
        ||Number(watch.watch?.lastQuoteRevision)!==Number(stamp.signalQuoteRevision)
        ||!(Number(stamp.signalQuoteRevision)>0)
        ||!(Number(stamp.signalQuoteAtMs)>0)
        ||Number(stamp.signalQuoteAtMs)>Date.now()
        ||Date.now()-Number(stamp.signalQuoteAtMs)>5000
        ||Number(entry.openedAtMs)<Number(stamp.signalQuoteAtMs)
        ||Number(watch.watch?.releaseAtMs||0)>Number(entry.openedAtMs)
        ||watch.watch?.link!==(c==='Lightning Plasma'?settings.lightningPlasmaLinkEnabled===true:settings.sagittariusArrowLinkEnabled===true)
        ||(watch.watch?.link!==true && Number(watch.watch?.crashDepthCents||0)<Number(c==='Lightning Plasma'?settings.lightningPlasmaMinCrashCents||0:settings.sagittariusArrowMinCrashCents||0))
        ||(watch.watch?.link!==true && Number(watch.watch?.reboundCents||0)<Number(c==='Lightning Plasma'?settings.lightningPlasmaMinReboundCents||0:settings.sagittariusArrowMinReboundCents||0))
        ||(watch.watch?.link!==true && Number(watch.watch?.upwardTicks||0)<Number(c==='Lightning Plasma'?settings.lightningPlasmaMinUpwardTicks||0:settings.sagittariusArrowMinUpwardTicks||0))
        ||watch.watch?.independentRecovery!==true
        ||watch.watch?.authorization!=='VALID_SHADOW_HARD_STOP'
        ||watch.watch?.parentConcept!=='Athena Exclamation'
        ||watch.watch?.ticker!==entry.ticker||watch.watch?.eventTicker!==entry.eventTicker
        ||watch.watch?.authorizationId!==stamp.watchAuthorizationId
        ||watch.watch?.concept!==c||watch.watch?.parentEntryId!==entry.sourceTradeId)
        throw new Error('independent_durable_watch_revision_or_scope_invalid');
      // Serialize with any parent-state writer until the child admission commits.
      // A detached shadow-stop proof is never sufficient by itself.
      const lockedParent=await client.query('select id from sag_entries where id=$1 for share',[entry.sourceTradeId]);
      if(lockedParent.rows?.length!==1)throw new Error('independent_parent_row_lock_unavailable');
      const scope={systemName:entry.systemName,ownerId:entry.ownerId,mode:entry.mode,resetEpoch:epoch};
      const auth=await this.shadowStore.authorization(entry.sourceTradeId,scope,client);
      const parent=auth?.parent;
      if(!auth||auth.proofHash!==stamp.parentProofHash||!parent
        ||parent.id!==entry.sourceTradeId||parent.conceptName!=='Athena Exclamation'
        ||parent.status!=='closed'||parent.closeReason!=='hard_stop_loss'
        ||parent.executionClass!=='SHADOW_SAINT'||parent.archived===true
        ||Number(parent.remainingCount)!==0||!(Number(parent.pnlCents)<0)
        ||parent.ticker!==entry.ticker||parent.eventTicker!==entry.eventTicker
        ||Number(parent.shadowEpoch)!==epoch
        ||Number(parent.closedAtMs)!==Number(frozen.parentClosedAtMs)
        ||Number(parent.pnlCents)!==Number(frozen.parentPnlCents))
        throw new Error('independent_parent_shadow_loss_proof_invalid');
      const id={version:stamp.version,parentEntryId:entry.sourceTradeId,parentProofHash:auth.proofHash,
        watchAuthorizationId:stamp.watchAuthorizationId,watchRevision:Number(stamp.watchRevision),
        signalQuoteAtMs:Number(stamp.signalQuoteAtMs),signalQuoteEpoch:String(stamp.signalQuoteEpoch),
        signalQuoteRevision:Number(stamp.signalQuoteRevision),
        concept:c,ticker:entry.ticker,eventTicker:entry.eventTicker,
        systemName:entry.systemName,ownerId:entry.ownerId,mode:entry.mode,resetEpoch:epoch,
        lifecycleVersion:INDEPENDENT_LIFECYCLE_VERSION,seat:Number(stamp.seat),
        maximumSeats:Number(stamp.maximumSeats),attemptGeneration:Number(stamp.attemptGeneration)};
      if(frozen.authorizationId!==`INDEP-STOP:${authorityHash(id)}`
        ||frozen.systemName!==entry.systemName||frozen.ownerId!==entry.ownerId
        ||frozen.mode!==entry.mode||frozen.ticker!==entry.ticker
        ||frozen.eventTicker!==entry.eventTicker)
        throw new Error('independent_durable_authority_identity_invalid');
      const maxEntry=Number(c==='Lightning Plasma'?settings.lightningPlasmaMaxEntryCents:settings.sagittariusArrowMaxEntryCents);
      const minEntry=Number(c==='Lightning Plasma'?settings.lightningPlasmaMinEntryCents:settings.sagittariusArrowMinEntryCents);
      if(!Number.isFinite(maxEntry)||!Number.isFinite(minEntry)||maxEntry<minEntry
        ||Number(entry.entryPriceCents)>Math.min(Number(frozen.authorizedMaxEntryCents),watch.watch?.link===true?99:maxEntry)+1e-9
        ||Number(entry.entryPriceCents)<(watch.watch?.link===true?1:minEntry)-1e-9)
        throw new Error('independent_own_card_price_changed');
      if((entry.mode==='LIVE' && (entry.entryConfig?.auroraPending?.exactFillRequired!==true
           ||entry.entryConfig?.auroraPending?.preflight?.ok!==true))
        ||(entry.mode==='SIMULATION' && entry.entryConfig?.aurora?.frozen!==true)
        ||Number(entry.entryConfig?.auroraDamageControlPercent)!==Number(c==='Lightning Plasma'
          ?settings.lightningPlasmaAuroraDamageControlPercent:settings.sagittariusArrowAuroraDamageControlPercent))
        throw new Error('independent_aurora_snapshot_invalid');
      const target=Math.max(Number(entry.entryConfig?.economicTarget?.netPerOriginalContractCents),
        Number(entry.entryConfig?.athenaExit?.minimumProfitNetPerOriginalContractCents||0),
        Number(entry.entryConfig?.infinityBreak?.minimumNetPerOriginalContractCents||0));
      const economics=maximumSettlementNetAdmission({entryPriceCents:entry.entryPriceCents,count:entry.count,
        entryFeeCents:entry.mode==='LIVE'
          ?kalshiGeneralTakerFeeEstimateCents({count:entry.count,priceCents:entry.entryPriceCents})
          :entry.entryFeeCents,minimumNetPerOriginalContractCents:target});
      if(!economics.ok)throw new Error('independent_economic_target_unreachable_at_commit');
      const scopeKey=JSON.stringify(['MW-R25-EVENT',entry.systemName,entry.ownerId,entry.mode,epoch,
        entry.eventTicker,settings.galacticExplosionEnabled===true?c:'*']);
      const lock=await client.query('select pg_try_advisory_xact_lock(hashtextextended($1,0)) as acquired',[scopeKey]);
      if(lock.rows?.[0]?.acquired!==true)throw new Error('independent_durable_event_claim_busy');
      const used=await client.query(`select count(*)::int as used from sag_entries
        where system_name=$1 and owner_id=$2 and mode=$3
          and coalesce(nullif(event_ticker,''),ticker)=$4
          and concept_name=any($5::text[]) and ($6::text is null or concept_name=$6)
          and status<>'rejected'
          and (opened_at_ms >= $7 or status in ('open','entry_pending','exit_pending','pending_recovery'))`,
        [entry.systemName,entry.ownerId,entry.mode,entry.eventTicker,
          PORTFOLIO_CONCEPT_NAMES.filter(n=>n!=='Crash Recovery Hunter'),
          settings.galacticExplosionEnabled===true?c:null,epoch]);
      const maxUsed=Math.max(1,Math.floor(Number(settings.maxEntriesPerTrade)||1),
        Math.floor(Number(c==='Lightning Plasma'?settings.lightningPlasmaMultiply:settings.sagittariusArrowMultiply)||1));
      if(Number(used.rows?.[0]?.used||0)>=maxUsed)throw new Error('independent_event_lifetime_cap');
      const seatRows=await this.independentRecoverySeatRows({...watch.watch,revision:Number(watch.revision),
        status:watch.status,maximumSeats:Number(stamp.maximumSeats)},client,{lock:true});
      const seatBook=independentSeatState(seatRows,{...watch.watch,maximumSeats:Number(stamp.maximumSeats)},settings);
      if(!seatBook.ok||seatBook.pendingIds.length||Number(seatBook.nextSeat)!==Number(stamp.seat)
        ||Number(seatBook.attemptGeneration)!==Number(stamp.attemptGeneration))
        throw new Error(seatBook.ok?'independent_seat_or_no_send_generation_unavailable':seatBook.reason);
      const capacity=await client.query(`select count(*)::int as active from sag_entries
        where system_name=$1 and owner_id=$2 and mode=$3 and archived=false
          and ${CAPITAL_SQL} and concept_name=any($4::text[])
          and status in ('open','entry_pending','exit_pending','pending_recovery')`,
        [entry.systemName,entry.ownerId,entry.mode,PORTFOLIO_CONCEPT_NAMES]);
      if(Number(capacity.rows?.[0]?.active||0)>=Math.max(1,Number(settings.maxPositions)||1))
        throw new Error('independent_capital_capacity_at_commit');
      if(entry.mode==='SIMULATION'){
        const cash=await this.simulationCashAggregate(entry.systemName,
          {simFeeCents:Number(settings.simFeeCents||0),ownerId:entry.ownerId,realizedSinceMs:epoch},client);
        if(Number(settings.startingCapitalCents||0)+cash.realizedCents-cash.reservedCents+1e-9
          <Number(entry.count)*Number(entry.entryPriceCents)+Number(entry.entryFeeCents||0))
          throw new Error('independent_simulation_cash_insufficient');
      }
      entry.entryConfig={...entry.entryConfig,durableEventAdmission:{
        version:'MW-R25-DURABLE-EVENT-CAP',scope:settings.galacticExplosionEnabled===true?c:'all_regular_attacks',
        eventTicker:entry.eventTicker,resetEpoch:epoch,mode:entry.mode,maxEntries:maxUsed,
        consumedBefore:Number(used.rows?.[0]?.used||0),claimedAtMs:Date.now(),
        ordinaryCi1CooldownUnchanged:true,starlightParentChildExempt:true}};
      if(!isCurrent())throw new Error('independent_signal_changed_before_commit');
      // The independent Arrow starter reserves collateral through the same
      // committed pending ledger as their descendants. The runtime settings
      // FOR UPDATE above already serializes these short admission transactions;
      // no additional global owner/mutation lock or wait queue is introduced.
      if(entry.mode==='LIVE')await this.verifyQ17LivePendingCashAtCommit(entry,client);
      await client.query("select set_config('sagittarius.independent_recovery_entry','admitted',true)");
      AUTHORIZED_INDEPENDENT_RECOVERY_INSERTS.add(client);
      let saved;
      try{saved=await this.insertEntry(entry,client);}
      finally{AUTHORIZED_INDEPENDENT_RECOVERY_INSERTS.delete(client);}
      if(!isCurrent())throw new Error('independent_signal_changed_after_insert');
      await client.query('COMMIT');started=false;
      return saved;
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }

  async verifyIndependentRecoveryLiveIntent(entry){
    const stamp=entry?.entryConfig?.independentRecovery;
    if(entry?.mode!=='LIVE'||entry.status!=='entry_pending'
      ||entry.conceptName!=='Sagittarius Arrow Recovery'
      ||stamp?.version!=='INDEPENDENT-ATHENA-LOSS-V2'
      ||!entry.entryClientOrderId||entry.entryOrderId)
      return {ok:false,reconcileOnly:true,reason:'independent_live_intent_identity_invalid'};
    const r=await this.pool.query(`select e.*,s.value as runtime,w.status as watch_status,
      w.revision as watch_revision,w.watch as independent_watch
      from sag_entries e cross join sag_settings s
      left join sag_independent_recovery_v1 w on
       w.system_name=e.system_name and w.owner_id=e.owner_id and w.mode=e.mode
       and w.reset_epoch=(e.entry_config#>>'{independentRecovery,resetEpoch}')::bigint
       and w.authorization_id=e.entry_config#>>'{independentRecovery,watchAuthorizationId}'
      where e.id=$1 and s.key='runtime'`,[entry.id]);
    const row=r.rows?.[0];
    const stored=row?rowEntry(row):null,cfg=stored?.entryConfig||{},settings=row?.runtime||{};
    const rec=cfg.independentRecovery,auth=cfg.independentAuthority;
    if(!stored||stored.id!==entry.id||stored.systemName!==entry.systemName
      ||stored.ownerId!==entry.ownerId||stored.mode!=='LIVE'
      ||stored.status!=='entry_pending'||stored.executionClass!=='CAPITAL'
      ||stored.entryOrderId||stored.entryClientOrderId!==entry.entryClientOrderId
      ||stored.conceptName!==entry.conceptName||stored.sourceTradeId!==entry.sourceTradeId
      ||stored.ticker!==entry.ticker||stored.eventTicker!==entry.eventTicker
      ||Number(stored.count)!==Number(entry.count)||Number(stored.remainingCount)!==Number(entry.count)
      ||Number(stored.entryPriceCents)!==Number(entry.entryPriceCents)
      ||Number(stored.entryFeeCents||0)!==0||Number(stored.exitFilledCount||0)!==0
      ||Number(stored.exitNotionalCents||0)!==0
      ||authorityHash(cfg)!==authorityHash(JSON.parse(JSON.stringify(entry.entryConfig||{})))
      ||rec?.version!=='INDEPENDENT-ATHENA-LOSS-V2'||rec?.authorizationId!==stamp.authorizationId
      ||!['ARMED','WATCHING','PENDING','OPENED'].includes(row.watch_status)
      ||!(Number(row.watch_revision)>=Number(rec.watchRevision))
      ||row.independent_watch?.authorizationId!==rec.watchAuthorizationId
      ||row.independent_watch?.qualified!==true
      ||Number(row.independent_watch?.lastQuoteAtMs)!==Number(rec.signalQuoteAtMs)
      ||row.independent_watch?.lastQuoteEpoch!==rec.signalQuoteEpoch
      ||Number(row.independent_watch?.lastQuoteRevision)!==Number(rec.signalQuoteRevision)
      ||settings.mode!=='LIVE'||settings.engineActive!==true||settings.liveArmed!==true
      ||settings.liveOwnerAuthorized!==true||settings.systemName!==entry.systemName
      ||settings.ownerId!==entry.ownerId||Number(settings.resetTimestampMs||0)!==Number(rec.resetEpoch)
      ||(entry.conceptName==='Lightning Plasma'
        ?settings.lightningPlasmaEnabled!==true:settings.sagittariusArrowEnabled!==true))
      return {ok:false,reconcileOnly:true,reason:'independent_live_intent_changed_or_unarmed'};
    const scope={systemName:entry.systemName,ownerId:entry.ownerId,mode:'LIVE',resetEpoch:Number(rec.resetEpoch)};
    const verified=await this.shadowStore.authorization(entry.sourceTradeId,scope);
    const parent=verified?.parent;
    if(!verified||!parent||parent.conceptName!=='Athena Exclamation'
      ||verified.proofHash!==rec.parentProofHash||auth?.parentProofHash!==rec.parentProofHash
      ||parent.status!=='closed'||parent.executionClass!=='SHADOW_SAINT'
      ||parent.closeReason!=='hard_stop_loss'||!(Number(parent.pnlCents)<0)
      ||Number(parent.closedAtMs)!==Number(auth?.parentClosedAtMs))
      return {ok:false,reason:'independent_live_parent_proof_no_longer_valid'};
    return {ok:true,reason:'independent_durable_athena_stop_intent_current'};
  }

  async rejectUndispatchedIndependentRecoveryIntent(entry,reason,entryConfig=entry?.entryConfig){
    const proof=entryConfig?.dispatchProof,stamp=entry?.entryConfig?.independentRecovery;
    if(entry?.mode!=='LIVE'||entry.status!=='entry_pending'
      ||!['Lightning Plasma','Sagittarius Arrow Recovery'].includes(entry.conceptName)
      ||entry.entryConfig?.independentRecovery?.version!=='INDEPENDENT-ATHENA-LOSS-V2'
      ||!entry.id||!entry.entryClientOrderId||entry.entryOrderId
      ||entry.exitOrderId||entry.entryConfig?.entryFillProof?.authoritative===true
      ||entryConfig?.entryFillProof?.authoritative===true
      ||entry.entryConfig?.dispatchProof?.submitted===true
      ||stamp?.parentEntryId!==entry.sourceTradeId||stamp?.concept!==entry.conceptName
      ||authorityHash(entryConfig?.independentRecovery)!==authorityHash(stamp)
      ||authorityHash(entryConfig?.independentAuthority)!==authorityHash(entry.entryConfig?.independentAuthority)
      ||proof?.version!=='HC2-R1-DISPATCH'||proof.submitted!==false
      ||!String(proof.reason||'')||!Number.isFinite(Number(proof.atMs))
      ||Number(proof.atMs)<Number(entry.openedAtMs||0)||Number(proof.atMs)>Date.now()+1000
      ||!Number.isSafeInteger(Number(stamp?.resetEpoch))
      ||!String(stamp?.watchAuthorizationId||'')
      ||!Number.isSafeInteger(Number(stamp?.seat??1))||Number(stamp?.seat??1)<1||Number(stamp?.seat??1)>20
      ||!Number.isSafeInteger(Number(stamp?.attemptGeneration??0))||Number(stamp?.attemptGeneration??0)<0
      ||Number(stamp?.attemptGeneration??0)>INDEPENDENT_MAX_RETRY_GENERATION)
      return {rejected:false,entry:null};
    // Updating the row and attesting no transmission is one transaction. An
    // old rejected JSON flag cannot retroactively manufacture this certificate.
    const client=await this.pool.connect();let started=false;
    try{
    await client.query('BEGIN');started=true;
    await client.query("set local lock_timeout='1500ms'");
    await client.query("set local statement_timeout='5000ms'");
    const r=await client.query(`update sag_entries set status='rejected',remaining_count=0,
       close_reason=$8,entry_config=$9::jsonb,updated_at_ms=$10
       where id=$1 and system_name=$2 and owner_id=$3 and mode='LIVE'
        and ticker=$4 and entry_client_order_id=$5 and count=$6 and entry_price_cents=$7
        and concept_name=$12 and source_trade_id=$13 and status='entry_pending' and archived=false
        and execution_class='CAPITAL' and entry_config->>'executionClass'='CAPITAL'
        and entry_config#>>'{independentRecovery,version}'='INDEPENDENT-ATHENA-LOSS-V2'
        and coalesce(entry_order_id,'')='' and coalesce(exit_order_id,'')='' and remaining_count=count
        and coalesce(exit_filled_count,0)=0 and coalesce(exit_notional_cents,0)=0
        and coalesce(entry_fee_cents,0)=0 and coalesce(exit_fee_cents,0)=0 and coalesce(pnl_cents,0)=0
        and entry_config#>>'{entryFillProof,authoritative}' is distinct from 'true'
        and entry_config#>>'{dispatchProof,submitted}' is distinct from 'true'
        and entry_config=$11::jsonb returning *`,
       [entry.id,entry.systemName,entry.ownerId,entry.ticker,entry.entryClientOrderId,
        Number(entry.count),Number(entry.entryPriceCents),String(reason).slice(0,240),
        JSON.stringify(entryConfig),Date.now(),JSON.stringify(entry.entryConfig||{}),entry.conceptName,entry.sourceTradeId]);
    if(!r.rows?.[0]){await client.query('ROLLBACK');started=false;return {rejected:false,entry:await this.entryById(entry.id)};}
    await client.query(`insert into sag_independent_no_send_v1
      (entry_id,system_name,owner_id,mode,reset_epoch,parent_entry_id,concept_name,watch_authorization_id,
       seat,attempt_generation,client_order_id,reason,proven_at_ms)
      values($1,$2,$3,'LIVE',$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      [entry.id,entry.systemName,entry.ownerId,Number(stamp.resetEpoch),entry.sourceTradeId,entry.conceptName,
       stamp.watchAuthorizationId,Number(stamp.seat??1),Number(stamp.attemptGeneration??0),
       entry.entryClientOrderId,String(proof.reason).slice(0,240),Number(proof.atMs)]);
    await client.query('COMMIT');started=false;
    return {rejected:true,entry:{...rowEntry(r.rows[0]),independentNoSendCertified:true}};
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }

  async verifyStarlightBrokerIntent(entry){
    // Re-read the exact previously committed LIVE intent and its Athena proof
    // before entry submission. Never manufacture an entry from a shadow row.
    if(entry?.mode!=='LIVE'||entry?.conceptName!=='Crash Recovery Hunter'
      ||!entry.entryClientOrderId||entry.entryOrderId||entry.status!=='entry_pending')
      return {ok:false,reason:'sc1_live_pending_intent_required'};
    const read=await this.pool.query(`select e.*,s.value as runtime from sag_entries e
      cross join sag_settings s where e.id=$1 and s.key='runtime'`,[entry.id]);
    const row=read.rows?.[0],settings=row?.runtime||{},stored=row?rowEntry(row):null;
    // Compare the exact JSON content that PostgreSQL jsonb can persist.
    // Key order is not part of JSONB identity. JSON serialization also omits
    // optional undefined-valued object properties before the row is inserted.
    // Keep all remaining LIVE receipt/scope/parent checks unchanged.
    const persistedSc1AuthorizationHash=value=>authorityHash(JSON.parse(JSON.stringify(value??{})));
    if(!stored||stored.conceptName!=='Crash Recovery Hunter'||isShadowSaintEntry(stored)
      ||stored.mode!=='LIVE'||stored.status!=='entry_pending'
      ||stored.entryOrderId||stored.entryClientOrderId!==entry.entryClientOrderId
      ||Number(stored.count)!==Number(entry.count)||Number(stored.remainingCount)!==Number(stored.count)
      ||Number(stored.entryPriceCents)!==Number(entry.entryPriceCents)
      ||Number(stored.entryFeeCents||0)!==0||Number(stored.exitFilledCount||0)!==0
      ||Number(stored.exitNotionalCents||0)!==0
      ||stored.ticker!==entry.ticker||stored.ownerId!==entry.ownerId||stored.systemName!==entry.systemName
      ||stored.entryConfig?.executionSettingsHash!==entry.entryConfig?.executionSettingsHash
      ||persistedSc1AuthorizationHash(stored.entryConfig?.starlightCapital)!==persistedSc1AuthorizationHash(entry.entryConfig?.starlightCapital)
      ||persistedSc1AuthorizationHash(stored.entryConfig?.starlightRecovery)!==persistedSc1AuthorizationHash(entry.entryConfig?.starlightRecovery))
      return {ok:false,reconcileOnly:true,reason:'sc1_intent_receipted_or_changed'};
    const scope={systemName:entry.systemName,ownerId:entry.ownerId,mode:'LIVE',
      resetEpoch:Number(settings.resetTimestampMs||0)};
    const authority=await this.shadowStore.authorization(entry.sourceTradeId,scope);
    const decision=starlightCapitalAdmission({entry:stored,settings,authority});
    return decision.ok?{ok:true,reason:'sc1_current_verified_stop_and_capital_intent'}:decision;
  }

  async rejectUndispatchedStarlightIntent(entry,reason,entryConfig=entry?.entryConfig){
    // Same strict CAS as LP. An ambiguous receipt can NEVER be rejected here.
    if(!starlightLocalNoSendProof(entryConfig))return {rejected:false,entry:null};
    if(!entry?.id||entry.mode!=='LIVE'||entry.conceptName!=='Crash Recovery Hunter'
      ||!entry.entryClientOrderId||entry.entryOrderId||entry.status!=='entry_pending')
      return {rejected:false,entry:null};
    const r=await this.pool.query(`update sag_entries set status='rejected',remaining_count=0,
      close_reason=$8,entry_config=$9::jsonb,updated_at_ms=$10
      where id=$1 and system_name=$2 and owner_id=$3 and mode='LIVE'
       and ticker=$4 and entry_client_order_id=$5 and count=$6 and entry_price_cents=$7
       and concept_name='Crash Recovery Hunter' and status='entry_pending' and archived=false
       and execution_class='CAPITAL' and entry_config->>'executionClass'='CAPITAL'
       and coalesce(entry_order_id,'')='' and remaining_count=count
       and coalesce(exit_filled_count,0)=0 and coalesce(exit_notional_cents,0)=0
       and coalesce(entry_fee_cents,0)=0 and entry_config=$11::jsonb
      returning *`,[entry.id,entry.systemName,entry.ownerId,entry.ticker,entry.entryClientOrderId,
        Number(entry.count),Number(entry.entryPriceCents),String(reason).slice(0,240),
        JSON.stringify(entryConfig||{}),Date.now(),JSON.stringify(entry.entryConfig||{})]);
    return r.rows[0]?{rejected:true,entry:rowEntry(r.rows[0])}
      :{rejected:false,entry:await this.entryById(entry.id)};
  }

  // Q17-R9: the runtime settings row is FOR UPDATE during every recovery
  // admission. Under that transaction lock, compare the fresh broker shard
  // witness with *only* collateral reserved by pending orders on that shard.
  // A different market's pending intent is no longer an unconditional veto.
  // The order client ID, per-attack parent/seat guards, and retry claim are
  // enforced independently and are not weakened by this accounting check.
  async verifyQ17LivePendingCashAtCommit(entry,client){
    if(entry?.mode!=='LIVE'||entry?.status!=='entry_pending'
      ||!client||typeof client.query!=='function')
      throw new Error('q17_live_cash_admission_scope_invalid');
    const pending=await client.query(`select id,count,entry_price_cents,entry_config
      from sag_entries where owner_id=$1 and system_name=$2 and mode='LIVE'
        and archived=false and ${CAPITAL_SQL} and status='entry_pending'
        and concept_name=any($3::text[]) order by id limit 501`,
      [entry.ownerId,entry.systemName,PORTFOLIO_CONCEPT_NAMES]);
    if(pending.rows.length>500)throw new Error('q17_live_pending_cash_ledger_overflow');
    const other=(pending.rows||[]).map(x=>({id:x.id,count:Number(x.count),
      entryPriceCents:Number(x.entry_price_cents),entryConfig:x.entry_config||{}}));
    const decision=q17LivePendingReserveDecision(entry,other);
    if(!decision.ok)throw new Error(decision.reason);
    return decision;
  }

  async insertAthenaCapitalGroup(shadows,scope,options){
    return reserveAthenaCapitalGroup(this,shadows,scope,{...options,readEntry:rowEntry,writeEntry:async(e,c)=>{
      if(c===this.pool||!verifyAthenaCapitalAdmission(e,scope))throw Error('r45_athena_native_admission_invalid');
      // Exact entry-scoped SQL capability, created only inside the existing
      // locked admission transaction. Transaction rollback clears it on error.
      await c.query("select set_config('sag.r45_athena_capital_writer',$1,true)",[`${e.id}:${e.entryConfig.athenaCapital.sourceProofHash}`]);
      AUTHORIZED_ATHENA_CAPITAL_INSERTS.add(c);
      try{
        const saved=await this.insertEntry(e,c);
        await c.query("select set_config('sag.r45_athena_capital_writer','',true)");
        return saved;
      }finally{AUTHORIZED_ATHENA_CAPITAL_INSERTS.delete(c);}
    }});
  }
  async beginAthenaCapitalDispatch(entry,scope,{isCurrent,token}){
    if(!isAthenaCapitalEntry(entry)||entry.mode!=='LIVE'||!token||entry.entryConfig.athenaCapital.seat!==1||entry.entryConfig.athenaCapital.maximumSeats!==1)throw Error('r45_athena_dispatch_identity_invalid');
    return this.shadowStore.transaction(scope,async(c,settings)=>{
      if(!athenaCapitalSelected(settings)||settings.athenaExclamationEnabled!==true||settings.liveArmed!==true||settings.liveOwnerAuthorized!==true||!executionSettingsHashMatches(entry.entryConfig.executionSettingsHash,settings,entry.conceptName))throw Error('r45_athena_dispatch_authority_changed');
      const r=await c.query(`select * from sag_entries where id=$1 and system_name=$2 and owner_id=$3 and mode='LIVE' and shadow_epoch=$4 and archived=false for update`,[entry.id,scope.systemName,scope.ownerId,scope.resetEpoch]);
      const x=r.rows[0]?rowEntry(r.rows[0]):null;
      if(!isAthenaCapitalEntry(x)||x.status!=='entry_pending'||x.entryOrderId||x.entryClientOrderId!==entry.entryClientOrderId||x.entryConfig?.entryFillProof?.authoritative===true||x.entryConfig.athenaCapital.dispatchState!=='RESERVED'||authorityHash(x.entryConfig)!==authorityHash(entry.entryConfig))throw Error('r45_athena_dispatch_claim_conflict');
      // A validated RESERVED row may still lose its sporting permission.
      // This distinct pre-COMMIT fence is not an unknown dispatch claim.
      if(!isCurrent())throw Error('r45_athena_dispatch_precommit_authority_changed');
      const config={...x.entryConfig,athenaCapital:{...x.entryConfig.athenaCapital,dispatchState:'INTENT',dispatchToken:token,dispatchAtMs:Date.now()}};
      const u=await c.query('update sag_entries set entry_config=$2,updated_at_ms=$3 where id=$1',[x.id,config,Date.now()]);
      if(u.rowCount!==1)throw Error('r45_athena_dispatch_claim_missing');
      return token;
    },{isCurrent,requireActive:true});
  }
  async rejectAthenaCapitalNoSend(entry,receipt,{abandoned=false}={}){
    if(!isAthenaCapitalEntry(entry)||entry.mode!=='LIVE'||!r44PositiveNoSend(receipt,athenaCapitalIdentity(entry)))return false;
    const c=await this.pool.connect();try{
      await c.query('begin');
      const r=await c.query('select * from sag_entries where id=$1 for update',[entry.id]);
      const x=r.rows[0]?rowEntry(r.rows[0]):null,a=x?.entryConfig?.athenaCapital;
      const permitted=isAthenaCapitalEntry(x)&&x.mode==='LIVE'&&x.status==='entry_pending'&&!x.entryOrderId&&x.entryConfig?.entryFillProof?.authoritative!==true&&x.entryClientOrderId===entry.entryClientOrderId&&x.systemName===entry.systemName&&x.ownerId===entry.ownerId&&!x.archived&&r44PositiveNoSend(receipt,athenaCapitalIdentity(x))&&(
        a.dispatchState==='RESERVED'&&(!abandoned||Date.now()-x.openedAtMs>=45000)||
        !abandoned&&a.dispatchState==='INTENT'&&receipt.transportEvidence?.dispatchToken===a.dispatchToken);
      if(!permitted){await c.query('rollback');return false;}
      const config={...x.entryConfig,athenaCapital:{...a,dispatchState:'DENIED_NO_SEND',noSendProof:receipt.transportEvidence,deniedAtMs:Date.now()}};
      await c.query(`update sag_entries set status='rejected',remaining_count=0,entry_config=$2,updated_at_ms=$3,close_reason='r45_athena_proven_no_send' where id=$1`,[x.id,config,Date.now()]);
      await c.query('commit');return true;
    }catch(e){await c.query('rollback').catch(()=>{});throw e;}finally{c.release();}
  }
  async retireUndispatchedAthenaEntry(entry){
    if(!isAthenaCapitalEntry(entry)||entry.entryConfig.athenaCapital.dispatchState!=='RESERVED'||Date.now()-entry.openedAtMs<45000)return false;
    return this.rejectAthenaCapitalNoSend(entry,r44LocalNoSendReceipt(athenaCapitalIdentity(entry),'r45_athena_abandoned_reservation',{source:'NATIVE_DISPATCH_RECOVERY',phase:'DURABLE_INTENT_ABSENT'}),{abandoned:true});
  }
  async recordAthenaCapitalOrderReceipt(entry,orderId){
    // Never promote a POST receipt to a fill. Reconciliation owns economics.
    if(!isAthenaCapitalEntry(entry)||typeof orderId!=='string'||!orderId)return false;
    const r=await this.pool.query(`update sag_entries set entry_order_id=$2,updated_at_ms=$3 where id=$1 and mode='LIVE' and status='entry_pending' and entry_order_id is null and entry_client_order_id=$4 and execution_class='CAPITAL' and entry_config#>>'{athenaCapital,version}'=$5 and entry_config#>>'{athenaCapital,dispatchState}'='INTENT'`,[entry.id,orderId,Date.now(),entry.entryClientOrderId,ATHENA_CAPITAL_VERSION]);
    return r.rowCount===1;
  }
  async insertEntry(e,queryClient=this.pool){
    if(e?.conceptName==='Athena Exclamation'&&!isShadowSaintEntry(e)&&(!isAthenaCapitalEntry(e)||!AUTHORIZED_ATHENA_CAPITAL_INSERTS.has(queryClient)))throw Error('r45_athena_direct_capital_insert_forbidden');
  // R17 root replacement boundary: legacy capital authorizers are retired.
  // This does not touch existing broker-funded positions or their SELL/settlement
  // reconciliation. Old SHADOW scans needed by Athena are still permitted.
  // New R17 capital inserts must carry a transaction-scoped capability.
    if(R17_RETIRED_NEW_CAPITAL_CONCEPTS.has(String(e?.conceptName||''))
       && !isShadowSaintEntry(e) && e?.executionClass!=='SHADOW_SAINT')
      throw new Error('r17_retired_legacy_new_capital_order_forbidden');
    if(R17_GOLDEN_CAPITAL_CONCEPTS.includes(String(e?.conceptName||''))
       && !AUTHORIZED_GOLDEN_SAINT_INSERTS.has(queryClient))
      throw new Error('r17_direct_capital_insert_forbidden');
    if(e?.conceptName==='Sagittarius Arrow Recovery'
      && !(e.mode==='SIMULATION'&&AUTHORIZED_SA_SIM_INSERTS.has(queryClient))
      && !(e.mode==='LIVE'&&AUTHORIZED_SA_LIVE_INSERTS.has(queryClient))
      && !(e.entryConfig?.starlightModelClone===true
        && e.entryConfig?.modelCloneCapital?.version===MODEL_CLONE_CAPITAL_VERSION
        && AUTHORIZED_STARLIGHT_INSERTS.has(queryClient))
      && !(e.entryConfig?.independentRecovery?.version==='INDEPENDENT-ATHENA-LOSS-V2'
        && AUTHORIZED_INDEPENDENT_RECOVERY_INSERTS.has(queryClient)))
      throw new Error('sa1_direct_capital_insert_forbidden');
    if(e?.conceptName==='Scarlet Needle Recovery'
      && !(e.mode==='SIMULATION'&&AUTHORIZED_SN_SIM_INSERTS.has(queryClient))
      && !(e.mode==='LIVE'&&AUTHORIZED_SN_LIVE_INSERTS.has(queryClient)))
      throw new Error('sn2_direct_capital_insert_forbidden');
    if(e?.conceptName==='Pegasus Ryu Sei Ken Recovery'
      && !(e.mode==='SIMULATION'&&AUTHORIZED_PR_SIM_INSERTS.has(queryClient))
      && !(e.mode==='LIVE'&&AUTHORIZED_PR_LIVE_INSERTS.has(queryClient)))
      throw new Error('pr3_direct_capital_insert_forbidden');

    if(e.conceptName==='Great Horn Recovery'
      && !(e.mode==='SIMULATION'&&AUTHORIZED_GH_SIM_INSERTS.has(queryClient))
      && !(e.mode==='LIVE'&&AUTHORIZED_GH_LIVE_INSERTS.has(queryClient)))
      throw new Error('gh1_only_atomic_capital_admission');
    if(e.conceptName==='Crystal Wall Recovery'
      && !(e.mode==='SIMULATION'&&AUTHORIZED_CW_SIM_INSERTS.has(queryClient))
      && !(e.mode==='LIVE'&&AUTHORIZED_CW_LIVE_INSERTS.has(queryClient)))
      throw new Error('cw1_only_atomic_capital_admission');
    if(this.shadowArchitectureRequired && e.conceptName==='Crash Recovery Hunter' && !isShadowSaintEntry(e)
      && !AUTHORIZED_STARLIGHT_INSERTS.has(queryClient))
      throw new Error('sc1_atomic_capital_starlight_admission_required');
    if(this.shadowArchitectureRequired && e.conceptName==='Lightning Plasma' && e.entryConfig?.lightningPlasmaScaleIn && !isShadowSaintEntry(e) && !AUTHORIZED_STARLIGHT_INSERTS.has(queryClient))
      return this.insertLightningPlasmaScaleInEntry(e);
    if(this.shadowArchitectureRequired && PORTFOLIO_CONCEPTS.has(e.conceptName) && !isShadowSaintEntry(e)
      && !(isAthenaCapitalEntry(e) && AUTHORIZED_ATHENA_CAPITAL_INSERTS.has(queryClient))
      && !(R17_GOLDEN_CAPITAL_CONCEPTS.includes(e.conceptName) && AUTHORIZED_GOLDEN_SAINT_INSERTS.has(queryClient))
      && (e.conceptName!=='Crash Recovery Hunter' || !e.entryConfig?.starlightCapital || !AUTHORIZED_STARLIGHT_INSERTS.has(queryClient))
      && (e.conceptName!=='Lightning Plasma' || !(((e.entryConfig?.lightningPlasmaScaleIn || e.entryConfig?.starlightModelClone===true) && AUTHORIZED_STARLIGHT_INSERTS.has(queryClient))
          ||(e.entryConfig?.independentRecovery?.version==='INDEPENDENT-ATHENA-LOSS-V2' && AUTHORIZED_INDEPENDENT_RECOVERY_INSERTS.has(queryClient))))
      && (e.conceptName!=='Great Horn Recovery' || !(AUTHORIZED_GH_SIM_INSERTS.has(queryClient)||AUTHORIZED_GH_LIVE_INSERTS.has(queryClient)))
      && (e.conceptName!=='Crystal Wall Recovery' || !(AUTHORIZED_CW_SIM_INSERTS.has(queryClient)||AUTHORIZED_CW_LIVE_INSERTS.has(queryClient)))
      && (e.conceptName!=='Sagittarius Arrow Recovery' || !((AUTHORIZED_SA_SIM_INSERTS.has(queryClient)||AUTHORIZED_SA_LIVE_INSERTS.has(queryClient)) || (e.entryConfig?.starlightModelClone===true && AUTHORIZED_STARLIGHT_INSERTS.has(queryClient))
          ||(e.entryConfig?.independentRecovery?.version==='INDEPENDENT-ATHENA-LOSS-V2' && AUTHORIZED_INDEPENDENT_RECOVERY_INSERTS.has(queryClient))))
      && (e.conceptName!=='Scarlet Needle Recovery' || !(AUTHORIZED_SN_SIM_INSERTS.has(queryClient)||AUTHORIZED_SN_LIVE_INSERTS.has(queryClient)))
      && (e.conceptName!=='Pegasus Ryu Sei Ken Recovery' || !(AUTHORIZED_PR_SIM_INSERTS.has(queryClient)||AUTHORIZED_PR_LIVE_INSERTS.has(queryClient))))
      throw new Error('aps2_only_verified_lightning_may_open_capital');
    if(isShadowSaintEntry(e) && (queryClient===this.pool || !e.shadowEntryHash || e.shadowRevision!==1))throw new Error('shadow_atomic_admission_required');
    const cols=[
      'id','system_name','owner_id','concept_name','source_feeder','source_trade_id','ticker','event_ticker','market_title','watchdog_model','mode','status',
      'entry_price_cents','exit_price_cents','current_price_cents','peak_price_cents','stop_price_cents','stop_loss_cents','count','remaining_count','volume_24h',
      'spread_at_entry_cents','pnl_cents','entry_fee_cents','profit_harvest_peak_pnl_cents','exit_fee_cents','exit_filled_count','exit_notional_cents','exit_attempt_book_ms','entry_order_id',
      'entry_client_order_id','exit_order_id','exit_client_order_id','close_reason','game_start_time_ms','opened_at_ms','updated_at_ms','closed_at_ms','archived',
      'lowest_price_after_entry_cents','mae_cents','mae_at_ms','recovery_to_entry_at_ms','recovery_to_green_at_ms','recovery_green_price_cents',
      'research_tracking_complete','entry_config','feeder_state','stop_guard_state','profit_guard_state','apex_profit_guard_state','post_exit_state','exit_execution_state',
      'execution_class','shadow_epoch','shadow_revision','shadow_entry_hash','shadow_state',
    ];
    const vals=[
      e.id,e.systemName,e.ownerId,e.conceptName,e.sourceFeeder||null,e.sourceTradeId||null,e.ticker,e.eventTicker,e.marketTitle,e.watchdogModel||'hold-to-settlement',e.mode,e.status,
      entryStorageValue('entryPriceCents',e.entryPriceCents),entryStorageValue('exitPriceCents',e.exitPriceCents??null),entryStorageValue('currentPriceCents',e.currentPriceCents),entryStorageValue('peakPriceCents',e.peakPriceCents),entryStorageValue('stopPriceCents',e.stopPriceCents||0),entryStorageValue('stopLossCents',e.stopLossCents||0),e.count,e.remainingCount??e.count,e.volume24h||0,
      entryStorageValue('spreadAtEntryCents',e.spreadAtEntryCents||0),e.pnlCents||0,e.entryFeeCents||0,e.profitHarvestPeakPnlCents||0,e.exitFeeCents||0,e.exitFilledCount||0,e.exitNotionalCents||0,e.exitAttemptBookMs||0,e.entryOrderId||null,
      e.entryClientOrderId||null,e.exitOrderId||null,e.exitClientOrderId||null,e.closeReason||null,e.gameStartTimeMs||null,e.openedAtMs,e.updatedAtMs,e.closedAtMs||null,Boolean(e.archived),
      entryStorageValue('lowestPriceAfterEntryCents',e.lowestPriceAfterEntryCents??null),entryStorageValue('maeCents',e.maeCents||0),e.maeAtMs??null,e.recoveryToEntryAtMs??null,e.recoveryToGreenAtMs??null,entryStorageValue('recoveryGreenPriceCents',e.recoveryGreenPriceCents??null),
      Boolean(e.researchTrackingComplete),e.entryConfig||{},e.feederState||{},e.stopGuardState||{},e.profitGuardState||{},e.apexProfitGuardState||{},e.postExitState||{},e.exitExecutionState||{},
      isShadowSaintEntry(e)?'SHADOW_SAINT':(e.executionClass||'CAPITAL'),e.shadowEpoch??null,e.shadowRevision||0,e.shadowEntryHash||null,e.shadowState||{},
    ];
    const marks=vals.map((_,i)=>`$${i+1}`).join(',');
    await queryClient.query(`insert into sag_entries(${cols.join(',')}) values(${marks})`,vals);
    return e;
  }
  async updateSimCapitalExit(expected,patch,{depth=null,settlementPayout=null,settlementObservation=null}={}){
    if(expected?.mode!=='SIMULATION'||!capitalPolicyForEntry(expected)||expected.archived===true
      ||!['open','exit_pending'].includes(expected.status)||expected.entryClientOrderId||expected.exitClientOrderId)
      throw Error('r43_sim_exit_identity_invalid');
    if(Boolean(depth)===(settlementPayout!==null))throw Error('r43_sim_exit_authority_invalid');
    return this.goldenSaintStore.transaction(async c=>{
      const r=await c.query(`select * from sag_entries where id=$1 and system_name=$2 and owner_id=$3 and mode='SIMULATION' and archived=false for update`,[expected.id,expected.systemName,expected.ownerId]);
      const current=r.rows?.[0]?rowEntry(r.rows[0]):null;
      if(!current||!capitalPolicyForEntry(current)||current.entryClientOrderId||current.exitClientOrderId
        ||['id','systemName','ownerId','mode','ticker','conceptName','status','shadowEpoch','count','remainingCount','entryPriceCents','entryFeeCents','exitFilledCount','exitNotionalCents','exitFeeCents','pnlCents'].some(k=>current[k]!==expected[k])
        ||authorityHash(current.entryConfig)!==authorityHash(expected.entryConfig))throw Error('r43_sim_exit_concurrent_change');
      let fill,price,fee,execution=null;
      if(depth){
        const obs=depth.observation,at=Number(obs?.atMs||0);
        if(obs?.side!=='SELL'||!Number.isSafeInteger(at)||at<=0||at>Date.now()+2000||Date.now()-at>5000||obs.requestedCount!==current.remainingCount)
          throw Error('r43_sim_exit_depth_invalid');
        const x=await consumeSimDepth(c,simLiquidityScope(current),current.ticker,obs,depth.expected);
        execution=x;fill=x.filled;price=x.avgCents;fee=capitalExitFee(current,fill,price,x.consumedLevels);
      }else{
        if(![0,100].includes(settlementPayout))throw Error('r43_sim_settlement_payout_invalid');
        fill=current.remainingCount;price=settlementPayout;fee=0;
      }
      const remaining=Math.max(0,current.remainingCount-fill),filled=current.exitFilledCount+fill;
      const notional=current.exitNotionalCents+price*fill,fees=current.exitFeeCents+fee;
      const pnl=current.pnlCents+(price-current.entryPriceCents)*fill-current.entryFeeCents*fill/current.count-fee;
      const exact=(a,b)=>Number.isFinite(Number(a))&&Math.abs(Number(a)-b)<=1e-7;
      if(!(fill>=0)||fill>current.remainingCount+1e-9||!exact(patch.remainingCount,remaining)
        ||!exact(patch.exitFilledCount??current.exitFilledCount,filled)||!exact(patch.exitNotionalCents??current.exitNotionalCents,notional)
        ||!exact(patch.exitFeeCents??current.exitFeeCents,fees)||!exact(patch.pnlCents??current.pnlCents,pnl)
        ||(filled>0&&!exact(patch.exitPriceCents??current.exitPriceCents,notional/filled))
        ||patch.status!==(remaining<=1e-9?'closed':'exit_pending'))throw Error('r43_sim_exit_economics_invalid');
      if(depth&&patch.closeReason==='athena_x1_exit'&&(remaining>1e-9||!athenaX1MeetsAggregateNet(current,pnl)))
        throw Error('athena_x1_native_minimum_net_not_met');
      if(modeledExitProofRequired(current)){
        // Provenance is derived from the same locked native economics. A
        // diagnostic failure cannot strand an already valid financial exit.
        try{patch.exitExecutionState=recordModeledExitProof(current,patch,{depth,execution,settlementObservation,fill,price,fee});}
        catch{patch.exitExecutionState={...(current.exitExecutionState||{}),...(patch.exitExecutionState||{}),r50ModeledExitProofIncomplete:{reason:'modeled_exit_audit_recording_failed',atMs:Date.now()}};}
      }
      await this.updateEntry(current.id,patch,null,null,c);
      return {ok:true};
    });
  }
  // R46 evidence-only reconciliation for historical closed R17 positions.
  // Never re-open an exposure, recalculate P&L, or submit an order. The
  // existing R44 identity trigger atomically owns every recovered SELL ID.
  async persistClosedSaintExitEvidence(expected,state){
    if(!isRecoveryEvidenceCapitalEntry(expected)||expected.mode!=='LIVE'||expected.status!=='closed'||expected.archived===true)
      return {ok:false,reason:'r46_saint_historical_scope_invalid'};
    const scope={systemName:expected.systemName,ownerId:expected.ownerId,mode:expected.mode,resetEpoch:expected.shadowEpoch};
    return this.goldenSaintStore.transaction(async c=>{
      await this.goldenSaintStore.lockedSettings(c,scope);
      const row=await c.query(`select * from sag_entries where id=$1 and system_name=$2 and owner_id=$3
        and mode='LIVE' and shadow_epoch=$4 and archived=false for update`,[expected.id,scope.systemName,scope.ownerId,scope.resetEpoch]);
      const current=row.rows?.[0]?rowEntry(row.rows[0]):null;
      if(!current||!isRecoveryEvidenceCapitalEntry(current)||current.status!=='closed'
        ||['id','systemName','ownerId','mode','ticker','eventTicker','conceptName','shadowEpoch','sourceTradeId','status','openedAtMs','closedAtMs','closeReason','entryOrderId','entryClientOrderId','exitOrderId','exitClientOrderId','count','remainingCount','entryPriceCents','entryFeeCents','exitFilledCount','exitNotionalCents','exitPriceCents','exitFeeCents','pnlCents'].some(k=>current[k]!==expected[k])
        ||authorityHash(current.entryConfig)!==authorityHash(expected.entryConfig)
        ||authorityHash(current.exitExecutionState)!==authorityHash(expected.exitExecutionState)
        ||authorityHash(current.postExitState)!==authorityHash(expected.postExitState))return {ok:false,reason:'r46_saint_historical_evidence_changed'};
      const proof=verifyLiveRecoveryParentExit({...current,exitExecutionState:state});
      if(!proof.ok)return proof;
      await this.updateEntry(current.id,{exitExecutionState:state,updatedAtMs:Date.now()},null,null,c);
      const owned=await r44StoredExitIdentityOwnership(c,current.id);
      if(!owned.ok)throw Error('r17_recovery_parent_exit_identity_conflict');
      return {ok:true,reason:'r46_saint_exit_evidence_recovered'};
    });
  }
  async validateLiveExitIdentityOwnership(entryId,clientOrderId=null,orderId=null){
    const stored=await r44StoredExitIdentityOwnership(this.pool,entryId);
    if(!stored.ok)return stored;
    return r44ExitIdentityOwnership(this.pool,entryId,{clientOrderIds:[clientOrderId],orderIds:[orderId]});
  }
  async updateEntry(id,patch,expectedExitReceipt=null,expectedEntryReceipt=null,queryClient=this.pool){
    const col={status:'status',entryPriceCents:'entry_price_cents',exitPriceCents:'exit_price_cents',currentPriceCents:'current_price_cents',peakPriceCents:'peak_price_cents',stopPriceCents:'stop_price_cents',stopLossCents:'stop_loss_cents',count:'count',remainingCount:'remaining_count',pnlCents:'pnl_cents',entryFeeCents:'entry_fee_cents',profitHarvestPeakPnlCents:'profit_harvest_peak_pnl_cents',exitFeeCents:'exit_fee_cents',exitFilledCount:'exit_filled_count',exitNotionalCents:'exit_notional_cents',exitAttemptBookMs:'exit_attempt_book_ms',entryOrderId:'entry_order_id',entryClientOrderId:'entry_client_order_id',exitOrderId:'exit_order_id',exitClientOrderId:'exit_client_order_id',closeReason:'close_reason',updatedAtMs:'updated_at_ms',closedAtMs:'closed_at_ms',archived:'archived',volume24h:'volume_24h',gameStartTimeMs:'game_start_time_ms',lowestPriceAfterEntryCents:'lowest_price_after_entry_cents',maeCents:'mae_cents',maeAtMs:'mae_at_ms',recoveryToEntryAtMs:'recovery_to_entry_at_ms',recoveryToGreenAtMs:'recovery_to_green_at_ms',recoveryGreenPriceCents:'recovery_green_price_cents',researchTrackingComplete:'research_tracking_complete',entryConfig:'entry_config',feederState:'feeder_state',stopGuardState:'stop_guard_state',profitGuardState:'profit_guard_state',apexProfitGuardState:'apex_profit_guard_state',postExitState:'post_exit_state',exitExecutionState:'exit_execution_state'};
    const jsonFields=new Set(['entryConfig','feederState','stopGuardState','profitGuardState','apexProfitGuardState','postExitState','exitExecutionState']);
    const sets=[],vals=[];for(const[k,v]of Object.entries(patch))if(col[k]){const value=jsonFields.has(k)?(v||{}):entryStorageValue(k,v);vals.push(value);sets.push(`${col[k]}=$${vals.length}`);}if(!sets.length)return;
    vals.push(id);
    let where=`id=$${vals.length} and ${CAPITAL_SQL}`;
    if(expectedExitReceipt){
      const clientOrderId=String(expectedExitReceipt.clientOrderId||'');
      const priorCount=Number(expectedExitReceipt.appliedFillCount);
      const snapshot=expectedExitReceipt.snapshot;
      if((!clientOrderId&&!snapshot)||!Number.isFinite(priorCount)||priorCount<0)throw new Error('invalid_expected_exit_receipt');
      vals.push(clientOrderId||null);where+=` and exit_client_order_id is not distinct from $${vals.length}::text`;
      vals.push(priorCount);where+=` and coalesce((exit_execution_state->>'appliedFillCount')::double precision,0)=$${vals.length}`;
      if(snapshot){
        // A queued SELL must still own the exact position and receipt it read.
        // This also fences reservation/withdrawal of an unsent intent, for which
        // the expected client ID is legitimately null. Telemetry is not fenced.
        const e=snapshot;
        // A previous release isolated some funded rows without an economic
        // close. Verified SELL/settlement recovery may close those exact rows,
        // but cannot reopen them or turn a quarantine into sellable inventory.
        const legacyVerifiedClose=isLegacyFundedQuarantine(e)&&patch.status==='closed'
          &&Number(patch.remainingCount)===0&&Number(patch.exitFilledCount)===Number(e.count)
          &&patch.exitClientOrderId==null;
        if(String(e.id)!==String(id)||e.mode!=='LIVE'||e.archived===true
          ||(!['open','exit_pending','pending_recovery'].includes(e.status)&&!legacyVerifiedClose)
          ||!e.systemName||!e.ownerId||!e.ticker
          ||String(e.exitClientOrderId||'')!==clientOrderId)
          throw new Error('invalid_expected_exit_snapshot');
        where+=' and archived=false';
        const fields={systemName:['system_name','text'],ownerId:['owner_id','text'],mode:['mode','text'],
          ticker:['ticker','text'],conceptName:['concept_name','text'],status:['status','text'],
          entryOrderId:['entry_order_id','text'],entryClientOrderId:['entry_client_order_id','text'],
          exitOrderId:['exit_order_id','text'],count:['count','double precision'],
          remainingCount:['remaining_count','double precision'],entryPriceCents:['entry_price_cents','double precision'],
          entryFeeCents:['entry_fee_cents','double precision'],exitFilledCount:['exit_filled_count','double precision'],
          exitFeeCents:['exit_fee_cents','double precision'],exitNotionalCents:['exit_notional_cents','double precision'],
          pnlCents:['pnl_cents','double precision'],closedAtMs:['closed_at_ms','bigint']};
        for(const [key,[column,type]] of Object.entries(fields)){
          const fallback=['entryFeeCents','exitFilledCount','exitFeeCents','exitNotionalCents','pnlCents'].includes(key)?0:null;
          vals.push(entryStorageValue(key,e[key]??fallback));where+=` and ${column} is not distinct from $${vals.length}::${type}`;
        }
        vals.push(e.exitExecutionState||{});where+=` and exit_execution_state=$${vals.length}::jsonb`;
        vals.push(e.entryConfig||{});where+=` and entry_config=$${vals.length}::jsonb`;
      }
    }
    if(expectedEntryReceipt){
      const e=expectedEntryReceipt;
      if(expectedExitReceipt||String(e.id)!==String(id)||e.status!=='entry_pending'||e.mode!=='LIVE'
        ||!e.systemName||!e.ownerId||!e.ticker||!e.entryClientOrderId)
        throw new Error('invalid_expected_entry_receipt');
      // The POST response and recovery worker are independent writers. Only
      // the unchanged original intent may be promoted/rejected by either one.
      where+=" and status='entry_pending' and archived=false";
      const fields={systemName:['system_name','text'],ownerId:['owner_id','text'],mode:['mode','text'],
        ticker:['ticker','text'],entryClientOrderId:['entry_client_order_id','text'],
        entryOrderId:['entry_order_id','text'],exitClientOrderId:['exit_client_order_id','text'],
        exitOrderId:['exit_order_id','text'],count:['count','double precision'],
        remainingCount:['remaining_count','double precision'],entryPriceCents:['entry_price_cents','double precision'],
        entryFeeCents:['entry_fee_cents','double precision'],exitFilledCount:['exit_filled_count','double precision'],
        exitFeeCents:['exit_fee_cents','double precision'],exitNotionalCents:['exit_notional_cents','double precision'],
        pnlCents:['pnl_cents','double precision'],closedAtMs:['closed_at_ms','bigint']};
      for(const [key,[column,type]] of Object.entries(fields)){
        const fallback=['entryFeeCents','exitFilledCount','exitFeeCents','exitNotionalCents','pnlCents'].includes(key)?0:null;
        vals.push(entryStorageValue(key,e[key]??fallback));
        where+=` and ${column} is not distinct from $${vals.length}::${type}`;
      }
      vals.push(e.entryConfig||{});where+=` and entry_config=$${vals.length}::jsonb`;
    }
    const result=await queryClient.query(`update sag_entries set ${sets.join(',')} where ${where}`,vals);
    if(expectedEntryReceipt&&result?.rowCount!==1)throw new Error('sag_entry_receipt_concurrent_change');
    if(expectedExitReceipt&&result?.rowCount!==1)throw new Error('sag_exit_receipt_concurrent_change');
    if(result?.rowCount===0)throw new Error('sag_entry_update_missing');
  }
  async entries(systemName,{limit=5000,includeArchived=false}={}){const r=await this.pool.query(`select * from sag_entries where system_name=$1 ${includeArchived?'':'and archived=false'} order by opened_at_ms desc limit $2`,[systemName,limit]);return r.rows.map(rowEntry);}
  async feederSignalLinkedHunters(systemName,{limit=20000}={}){
    const lim=Math.max(1,Math.min(20_000,Math.floor(Number(limit)||20_000)));
    const r=await this.pool.query(`select id,concept_name,source_feeder,source_trade_id,ticker,status,mode,entry_price_cents,opened_at_ms,closed_at_ms,close_reason,pnl_cents,mae_cents,lowest_price_after_entry_cents,
      entry_config->>'release' as release,entry_config->>'profitAuthority' as profit_authority,
      entry_config#>>'{crashRecoverySource,cosmoSourceId}' as crash_cosmo_source_id,
      entry_config#>>'{athena,version}' as athena_version,entry_config#>>'{athena,brainHash}' as athena_brain_hash,
      entry_config#>>'{athena,classification}' as athena_classification,entry_config#>>'{athena,confidence}' as athena_confidence,entry_config#>>'{athena,score}' as athena_score
      from sag_entries where system_name=$1 and (coalesce(execution_class,'CAPITAL') <> 'SHADOW_SAINT' and coalesce(entry_config->>'executionClass','CAPITAL') <> 'SHADOW_SAINT') and concept_name = any($2::text[]) order by opened_at_ms desc limit $3`,[String(systemName),PORTFOLIO_CONCEPT_NAMES,lim]);
    return r.rows.map((x)=>({
      id:x.id,conceptName:x.concept_name,sourceFeeder:x.source_feeder,sourceTradeId:x.source_trade_id,ticker:x.ticker,status:x.status,mode:x.mode,entryPriceCents:n(x.entry_price_cents),
      openedAtMs:n(x.opened_at_ms),closedAtMs:x.closed_at_ms==null?null:n(x.closed_at_ms),closeReason:x.close_reason,pnlCents:n(x.pnl_cents),maeCents:x.mae_cents==null?null:n(x.mae_cents),lowestPriceAfterEntryCents:x.lowest_price_after_entry_cents==null?null:n(x.lowest_price_after_entry_cents),
      entryConfig:{release:x.release||null,profitAuthority:x.profit_authority||null,crashRecoverySource:{cosmoSourceId:x.crash_cosmo_source_id||null},athena:x.athena_version?{version:x.athena_version,brainHash:x.athena_brain_hash||null,classification:x.athena_classification||null,confidence:x.athena_confidence||null,score:x.athena_score==null?null:n(x.athena_score)}:null},
    }));
  }
  async athenaEconomicEntries(systemName,{limit=20000}={}){
    const lim=Math.max(1,Math.min(20_000,Math.floor(Number(limit)||20_000)));
    const r=await this.pool.query(`select
      id,concept_name,status,closed_at_ms,close_reason,pnl_cents,mae_cents,entry_price_cents,entry_fee_cents,count,source_feeder,watchdog_model,
      entry_config->>'sport' as entry_sport,
      entry_config#>>'{gameClockAuthority,elapsedMinutes}' as game_elapsed_minutes,
      entry_config->>'gameMinutes' as game_minutes,
      entry_config->>'release' as release,entry_config->>'sourceRelease' as source_release,
      entry_config->>'cohortId' as cohort_id,entry_config->>'resetTimestampMs' as reset_timestamp_ms,
      entry_config#>>'{infinityBreak,minimumNetPerOriginalContractCents}' as infinity_target,
      entry_config#>>'{atomicThunder,minimumNetPerOriginalContractCents}' as atomic_target,
      entry_config#>>'{athenaFire,survivalCertificate,status}' as arayashiki_status,
      entry_config#>>'{athenaFire,survivalCertificate,version}' as arayashiki_version,
      entry_config#>>'{athenaFire,survivalCertificate,policyRevision}' as arayashiki_policy_revision
      from sag_entries
      where system_name=$1 and ${CAPITAL_SQL} and concept_name = any($2::text[]) and (status in ('closed','settled') or closed_at_ms is not null)
      order by coalesce(closed_at_ms,updated_at_ms) desc limit $3`,[String(systemName),PORTFOLIO_CONCEPT_NAMES,lim]);
    return r.rows.map((x)=>({
      id:x.id,conceptName:x.concept_name,status:x.status,closedAtMs:x.closed_at_ms==null?null:n(x.closed_at_ms),closeReason:x.close_reason,
      pnlCents:n(x.pnl_cents),maeCents:x.mae_cents==null?null:n(x.mae_cents),entryPriceCents:n(x.entry_price_cents),entryFeeCents:n(x.entry_fee_cents),count:n(x.count),sourceFeeder:x.source_feeder,watchdogModel:x.watchdog_model,
      entryConfig:{sport:x.entry_sport||null,gameClockAuthority:{elapsedMinutes:x.game_elapsed_minutes},gameMinutes:x.game_minutes,release:x.release||null,sourceRelease:x.source_release||null,cohortId:x.cohort_id||null,resetTimestampMs:x.reset_timestamp_ms,infinityBreak:{minimumNetPerOriginalContractCents:x.infinity_target},atomicThunder:{minimumNetPerOriginalContractCents:x.atomic_target},athenaFire:x.arayashiki_status?{survivalCertificate:{status:x.arayashiki_status,version:x.arayashiki_version||null,policyRevision:x.arayashiki_policy_revision||null}}:null},
    }));
  }
  // OOM1: scanners need ticker identities, not copies of every frozen
  // command/book/evidence tree. No limit: every required open ticker survives.
  async openEntryTickers(systemName){
    const r=await this.pool.query("select distinct ticker from sag_entries where system_name=$1 and archived=false and status in ('open','entry_pending','exit_pending','pending_recovery')",[systemName]);
    this.memoryReadStats||={};this.memoryReadStats.openTickerRows=r.rows.length;
    return r.rows.map(x=>String(x.ticker));
  }
  async openHunterCount(systemName){
    const r=await this.pool.query("select count(*)::int as memory_open_count from sag_entries where system_name=$1 and archived=false and (coalesce(execution_class,'CAPITAL') <> 'SHADOW_SAINT' and coalesce(entry_config->>'executionClass','CAPITAL') <> 'SHADOW_SAINT') and concept_name = any($2::text[]) and status in ('open','entry_pending','exit_pending','pending_recovery')",[systemName,PORTFOLIO_CONCEPT_NAMES]);
    return Number(r.rows[0]?.memory_open_count||0);
  }
  async openProtectionIndex(systemName,{ticker=null,reference=false,identityOnly=false}={}){
    // Compact identity/economic projection preserves full-set pruning and
    // Infinity wake registration before any position is protected. Full entry
    // authority is NEVER reconstructed from this projection: pages read it fresh.
    // Quote/reference traversal consumes only IDs from this first snapshot.
    // Full-sweep wake registration and pruning still require economic fields.
    // Keep the original selection, ordering, page boundaries and fresh reads.
    const columns=identityOnly?'id':`id,system_name,owner_id,ticker,concept_name,mode,status,opened_at_ms,
      count,remaining_count,entry_price_cents,entry_fee_cents,pnl_cents,
      jsonb_build_object('infinityBreak',entry_config->'infinityBreak') as entry_config`;
    const r=await this.pool.query(`select ${columns}
      from sag_entries where system_name=$1 and archived=false
      and concept_name=any($2::text[]) and ($3::text is null or ticker=$3)
      and ($4::boolean or (coalesce(execution_class,'CAPITAL') <> 'SHADOW_SAINT' and coalesce(entry_config->>'executionClass','CAPITAL') <> 'SHADOW_SAINT'))
      and status in ('open','entry_pending','exit_pending','pending_recovery') order by opened_at_ms asc,id asc`,
      [systemName,reference?FEEDER_CONCEPT_NAMES:PORTFOLIO_CONCEPT_NAMES,ticker,Boolean(reference)]);
    this.memoryReadStats||={};this.memoryReadStats.protectionIndexRows=r.rows.length;
    if(identityOnly)return r.rows.map(x=>({id:x.id}));
    return r.rows.map(x=>({id:x.id,ticker:x.ticker,conceptName:x.concept_name,mode:x.mode,status:x.status,
      count:n(x.count),remainingCount:n(x.remaining_count),entryPriceCents:n(x.entry_price_cents),entryFeeCents:n(x.entry_fee_cents),pnlCents:n(x.pnl_cents),entryConfig:x.entry_config||{}}));
  }
  async *openProtectionPages(systemName,index,{pageSize=64}={}){
    const size=Math.max(1,Math.min(128,Math.floor(Number(pageSize)||64)));
    for(let start=0;start<index.length;start+=size){
      const ids=index.slice(start,start+size).map(x=>String(x.id));
      const r=await this.pool.query("select * from sag_entries where system_name=$1 and id=any($2::text[]) and archived=false and status in ('open','entry_pending','exit_pending','pending_recovery') order by opened_at_ms asc,id asc",[systemName,ids]);
      this.memoryReadStats||={};this.memoryReadStats.lastProtectionPageRows=r.rows.length;
      this.memoryReadStats.maxProtectionPageRows=Math.max(this.memoryReadStats.maxProtectionPageRows||0,r.rows.length);
      yield r.rows.map(rowEntry);
    }
  }
  async *openProtectionSelectorPages(systemName,index,{pageSize=64}={}){
    // Traversal needs fresh lifecycle/identity and both shadow classifications.
    // protect() reloads the full native row inside its owned entry lock before
    // any quote or decision. Keep the original page snapshots, filters/order.
    const size=Math.max(1,Math.min(128,Math.floor(Number(pageSize)||64)));
    for(let start=0;start<index.length;start+=size){
      const ids=index.slice(start,start+size).map(x=>String(x.id));
      const r=await this.pool.query("select id,system_name,owner_id,ticker,concept_name,mode,status,opened_at_ms,execution_class,entry_config->'executionClass' as config_execution_class from sag_entries where system_name=$1 and id=any($2::text[]) and archived=false and status in ('open','entry_pending','exit_pending','pending_recovery') order by opened_at_ms asc,id asc",[systemName,ids]);
      this.memoryReadStats||={};this.memoryReadStats.lastProtectionPageRows=r.rows.length;
      this.memoryReadStats.maxProtectionPageRows=Math.max(this.memoryReadStats.maxProtectionPageRows||0,r.rows.length);
      yield r.rows.map(x=>({id:x.id,systemName:x.system_name,ownerId:x.owner_id,ticker:x.ticker,conceptName:x.concept_name,
        mode:x.mode,status:x.status,openedAtMs:n(x.opened_at_ms),executionClass:x.execution_class??x.config_execution_class??null,
        entryConfig:{executionClass:x.config_execution_class}}));
    }
  }
  async openEntryContext(systemName,{tickers=[],concepts=[]}={}){
    // Private Athena context contract: every feeder is a complete fresh
    // rowEntry for cross-event fields and causal source ownership. Non-feeders
    // contribute only ticker/status and the fingerprint's concept multiset;
    // their financial/protection JSON is never consumed by this caller.
    // Authoritative execution/protection readers remain complete and separate.
    const tickerNames=[...new Set(Array.from(tickers,ticker=>String(ticker||'')))];
    const conceptNames=[...new Set(Array.from(concepts,concept=>String(concept)))];
    const r=await this.pool.query({text:`select
      id,system_name,owner_id,concept_name,source_feeder,source_trade_id,ticker,event_ticker,market_title,watchdog_model,mode,status,
      entry_price_cents,exit_price_cents,current_price_cents,peak_price_cents,stop_price_cents,stop_loss_cents,count,remaining_count,
      volume_24h,spread_at_entry_cents,pnl_cents,entry_fee_cents,profit_harvest_peak_pnl_cents,exit_fee_cents,exit_filled_count,
      exit_notional_cents,exit_attempt_book_ms,entry_order_id,entry_client_order_id,exit_order_id,exit_client_order_id,close_reason,
      game_start_time_ms,opened_at_ms,updated_at_ms,closed_at_ms,archived,lowest_price_after_entry_cents,mae_cents,mae_at_ms,
      recovery_to_entry_at_ms,recovery_to_green_at_ms,recovery_green_price_cents,research_tracking_complete,
      case when concept_name=any($2::text[]) then entry_config end as entry_config,
      case when concept_name=any($2::text[]) then feeder_state end as feeder_state,
      case when concept_name=any($2::text[]) then stop_guard_state end as stop_guard_state,
      case when concept_name=any($2::text[]) then profit_guard_state end as profit_guard_state,
      case when concept_name=any($2::text[]) then apex_profit_guard_state end as apex_profit_guard_state,
      case when concept_name=any($2::text[]) then post_exit_state end as post_exit_state,
      case when concept_name=any($2::text[]) then exit_execution_state end as exit_execution_state,
      execution_class,shadow_epoch,shadow_revision,shadow_entry_hash,
      case when concept_name=any($2::text[]) then shadow_state end as shadow_state,shadow_last_evaluated_at_ms
      from sag_entries where system_name=$1 and archived=false
      and status in ('open','entry_pending','exit_pending','pending_recovery')
      and (concept_name=any($2::text[]) or coalesce(ticker,'')=any($3::text[]))
      order by opened_at_ms asc`,values:[systemName,conceptNames,tickerNames],rowMode:'array'});
    const columns=Object.fromEntries(r.fields.map((field,index)=>[field.name,index]));
    const entries=r.rows.map(values=>conceptNames.includes(values[columns.concept_name])
      ?rowEntry(Object.fromEntries(r.fields.map((field,index)=>[field.name,values[index]])))
      :{ticker:values[columns.ticker],conceptName:values[columns.concept_name],status:values[columns.status]});
    const feederTimes=new Set();
    // Feeder order can select the first equal-ranked source. The original
    // reader leaves equal opened_at_ms order unspecified, so retain that exact
    // reader for ambiguous feeder ties instead of imposing a new tie-break.
    for(const entry of entries){
      if(!conceptNames.includes(entry.conceptName))continue;
      if(feederTimes.has(entry.openedAtMs))return this.openEntries(systemName);
      feederTimes.add(entry.openedAtMs);
    }
    return entries;
  }
  async openEntries(systemName){const r=await this.pool.query("select * from sag_entries where system_name=$1 and archived=false and status in ('open','entry_pending','exit_pending','pending_recovery') order by opened_at_ms asc",[systemName]);return r.rows.map(rowEntry);}
  // R68/OPI1: dashboard/log readers intentionally project only the scalar
  // ledger truth and the small JSON fragments needed by the UI. The previous
  // select-* state path hydrated large Athena/guard/research graphs every SSE
  // cycle, coupling operator responsiveness to historical JSON size.
  dashboardEntryProjectionSql(){return `execution_class,shadow_epoch,shadow_revision,shadow_entry_hash,shadow_last_evaluated_at_ms,id,system_name,owner_id,concept_name,source_feeder,source_trade_id,ticker,event_ticker,market_title,watchdog_model,mode,status,
    entry_price_cents,exit_price_cents,current_price_cents,peak_price_cents,stop_price_cents,stop_loss_cents,count,remaining_count,volume_24h,spread_at_entry_cents,pnl_cents,
    entry_fee_cents,profit_harvest_peak_pnl_cents,exit_fee_cents,exit_filled_count,exit_notional_cents,exit_attempt_book_ms,entry_order_id,entry_client_order_id,exit_order_id,exit_client_order_id,close_reason,game_start_time_ms,opened_at_ms,updated_at_ms,closed_at_ms,archived,
    lowest_price_after_entry_cents,mae_cents,mae_at_ms,recovery_to_entry_at_ms,recovery_to_green_at_ms,recovery_green_price_cents,research_tracking_complete,
    jsonb_build_object(
      'aurora',coalesce(entry_config->'aurora','{}'::jsonb),
      'infinityBreak',coalesce(entry_config->'infinityBreak','{}'::jsonb),'executionClass',entry_config->>'executionClass',
      'profitAuthority',entry_config->'profitAuthority',
      'greatHornRecovery',coalesce(entry_config->'greatHornRecovery','{}'::jsonb),
      'simFeeCents',entry_config->'simFeeCents','entryFillProof',entry_config->'entryFillProof',
      'athenaCapital',(entry_config->'athenaCapital')-'sourceWitness',
      'capitalEconomicPolicy',case when concept_name='Athena Exclamation' then entry_config->'capitalEconomicPolicy' else null end,
      'athenaExit',case when concept_name='Athena Exclamation' then entry_config->'athenaExit' else null end,
      'freezingCoffin',case when concept_name='Athena Exclamation' then entry_config->'freezingCoffin' else null end,
      'virtualInfinity',coalesce(entry_config->'virtualInfinity','{}'::jsonb),
      'dragonSource',case when entry_config#>'{dragonSource,signalPriceCents}' is null then '{}'::jsonb else jsonb_build_object('signalPriceCents',entry_config#>'{dragonSource,signalPriceCents}') end,
      'phoenixSource',case when entry_config#>'{phoenixSource,signalAskCents}' is null then '{}'::jsonb else jsonb_build_object('signalAskCents',entry_config#>'{phoenixSource,signalAskCents}') end,
      'goldenDragonSource',case when entry_config#>'{goldenDragonSource,signalPriceCents}' is null then '{}'::jsonb else jsonb_build_object('signalPriceCents',entry_config#>'{goldenDragonSource,signalPriceCents}') end
    ) as entry_config,
    jsonb_build_object(
      'atomicThunderBoltId',feeder_state->'atomicThunderBoltId',
      'athenaSelectedAttack',feeder_state->'athenaSelectedAttack',
      'realEntryId',feeder_state->'realEntryId',
      'justiceArrowEntryId',feeder_state->'justiceArrowEntryId'
    ) as feeder_state,
    jsonb_build_object(
      'baseWindowMs',stop_guard_state->'baseWindowMs',
      'deadlineMs',stop_guard_state->'deadlineMs',
      'armedAtMs',stop_guard_state->'armedAtMs',
      'phase',stop_guard_state->'phase'
    ) as stop_guard_state,'{}'::jsonb as profit_guard_state,'{}'::jsonb as apex_profit_guard_state,
    jsonb_build_object(
      'brokerZeroInventoryClose',case when post_exit_state->'brokerZeroInventoryClose' is null then null
        else jsonb_build_object('version',post_exit_state#>'{brokerZeroInventoryClose,version}',
          'economicClosure',post_exit_state#>'{brokerZeroInventoryClose,economicClosure}',
          'closedAtMs',post_exit_state#>'{brokerZeroInventoryClose,closedAtMs}',
          'pnlInferred',post_exit_state#>'{brokerZeroInventoryClose,pnlInferred}',
          'exitPriceInferred',post_exit_state#>'{brokerZeroInventoryClose,exitPriceInferred}') end,
      'latestMarketPriceCents',post_exit_state->'latestMarketPriceCents',
      'deltaFromExitCents',post_exit_state->'deltaFromExitCents',
      'bestExecutableBidCents',post_exit_state->'bestExecutableBidCents',
      'bestDeltaFromExitCents',post_exit_state->'bestDeltaFromExitCents',
      'missedUpsideNetCents',post_exit_state->'missedUpsideNetCents',
      'worstExecutableBidCents',post_exit_state->'worstExecutableBidCents',
      'worstDeltaFromExitCents',post_exit_state->'worstDeltaFromExitCents',
      'lossAvoidedNetCents',post_exit_state->'lossAvoidedNetCents',
      'researchComplete',post_exit_state->'researchComplete'
    ) as post_exit_state`; }
  async dashboardOpenEntries(systemName,{mode=null}={}){
    const book=mode?String(mode):null;
    const r=await this.pool.query(`select ${this.dashboardEntryProjectionSql()} from sag_entries where system_name=$1 and archived=false and ${CAPITAL_SQL} and ($2::text is null or mode=$2) and status in ('open','entry_pending','exit_pending','pending_recovery') order by opened_at_ms asc`,[systemName,book]);
    return r.rows.map(rowEntry);
  }
  async legacyRealOpenEntries(systemName,{ownerId,mode,resetTimestampMs=0,reportingStartMs=0}={}) {
    if(!ownerId||!mode)throw new Error('legacy_risk_scope_required');
    const r=await this.pool.query(`select ${this.dashboardEntryProjectionSql()} from sag_entries
      where system_name=$1 and owner_id=$2 and archived=false and ${CAPITAL_SQL}
        and concept_name=any($3::text[]) and status in ('open','entry_pending','exit_pending','pending_recovery')
        and (concept_name not in ('Lightning Plasma','Great Horn Recovery','Crystal Wall Recovery','Sagittarius Arrow Recovery','Scarlet Needle Recovery','Pegasus Ryu Sei Ken Recovery') or mode is distinct from $4 or opened_at_ms<$5)
      order by opened_at_ms asc`,[systemName,ownerId,PORTFOLIO_CONCEPT_NAMES,mode,Math.max(0,Number(resetTimestampMs)||0,Number(reportingStartMs)||0)]);
    return r.rows.map(rowEntry);
  }
  // Display-only Lightning closed history. Account and legacy readers remain separate.
  async dashboardRecentClosedHunters(systemName,{limit=100,resetTimestampMs=0,mode=null,ownerId=null}={}){
    const lim=Math.max(1,Math.min(200,Math.floor(Number(limit)||100))),reset=Math.max(0,Number(resetTimestampMs)||0), book=mode?String(mode):null;
    const r=await this.pool.query(`select ${this.dashboardEntryProjectionSql()} from sag_entries where system_name=$1 and archived=false and ($5::text is null or mode=$5) and (coalesce(execution_class,'CAPITAL') <> 'SHADOW_SAINT' and coalesce(entry_config->>'executionClass','CAPITAL') <> 'SHADOW_SAINT') and concept_name = any($2::text[]) and status='closed' and count>0 and ($3::bigint=0 or opened_at_ms >= $3) and ($6::text is null or owner_id=$6) order by closed_at_ms desc nulls last,id limit $4`,[String(systemName),['Lightning Plasma'],reset,lim,book,ownerId==null?null:String(ownerId)]);
    return r.rows.map(rowEntry);
  }
  // Read-only operator history for all seven CAPITAL execution attacks. Unlike
  // /api/state's bounded recent rows, keyset pagination can reach every
  // current-reset entry without hydrating the history on every SSE update.
  // No trades, protections, balances, settings or schema are ever modified.
  async capitalTradeHistoryPage(systemName,{ownerId,mode,resetTimestampMs,dashboardStartMs=0,status,limit=100,
    beforeAtMs=null,beforeId=null,snapshotCutoffMs=null}={}){
    if(!systemName||!ownerId||!['SIMULATION','LIVE'].includes(String(mode))
      ||!Number.isSafeInteger(Number(resetTimestampMs))||Number(resetTimestampMs)<0
      ||!Number.isSafeInteger(Number(dashboardStartMs))||Number(dashboardStartMs)<0
      ||!['open','closed'].includes(status))throw new Error('invalid_capital_history_scope');
    const lim=Math.max(1,Math.min(100,Math.trunc(Number(limit)||100)));
    const cursorPresent=beforeAtMs!==null||beforeId!==null;
    if(cursorPresent&&(!Number.isSafeInteger(Number(beforeAtMs))||Number(beforeAtMs)<0
      ||typeof beforeId!=='string'||beforeId.length<1||beforeId.length>256))
      throw new Error('invalid_capital_history_cursor');
    if(snapshotCutoffMs!==null&&(!Number.isSafeInteger(Number(snapshotCutoffMs))||Number(snapshotCutoffMs)<0))
      throw new Error('invalid_capital_history_cutoff');
    const cutoff=snapshotCutoffMs===null?Date.now():Number(snapshotCutoffMs);
    const isOpen=status==='open';
    // A closed row without a close timestamp must still be reachable. The
    // coalesced time is a deterministic display ordering key, not an exit fact.
    const orderAt=isOpen?'opened_at_ms':'coalesce(closed_at_ms,opened_at_ms)';
    const stateFilter=isOpen?`(${ACTUAL_OPEN_SQL})`:`status='closed' and count>0`;
    const values=[String(systemName),String(ownerId),String(mode),Math.max(Number(resetTimestampMs),Number(dashboardStartMs)),
      cursorPresent?Number(beforeAtMs):null,cursorPresent?beforeId:null,cutoff,lim+1,EXECUTION_ATTACKS];
    const client=await this.pool.connect();
    try{
      await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
      await client.query("set local statement_timeout='4000ms'");
      const result=await client.query(`select ${this.dashboardEntryProjectionSql()} from sag_entries
        where system_name=$1 and owner_id=$2 and mode=$3 and archived=false
        and concept_name = any($9::text[])
        and ${CAPITAL_SQL}
        and (${isOpen?'$4::bigint >= 0':'opened_at_ms >= $4'})
        and ${stateFilter} and ${orderAt} <= $7
        and ($5::bigint is null or (${orderAt} < $5 or (${orderAt} = $5 and id < $6)))
        order by ${orderAt} desc,id desc limit $8`,values);
      await client.query('COMMIT');
      const hasMore=result.rows.length>lim,rows=result.rows.slice(0,lim).map(rowEntry).map(e=>({...e,...financialHistoryState(e)})),last=rows.at(-1);
      return {version:'CAPITAL-TRADE-HISTORY-V1',status,
        scope:{systemName:String(systemName),ownerId:String(ownerId),mode:String(mode),resetTimestampMs:Number(resetTimestampMs),dashboardStartMs:Number(dashboardStartMs)},
        snapshotCutoffMs:cutoff,rows,hasMore,nextCursor:hasMore&&last
          ?{beforeAtMs:isOpen?last.openedAtMs:(last.closedAtMs??last.openedAtMs),beforeId:last.id}:null};
    }catch(error){try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }
  async starlightHistoryRows(systemName,{mode=null,limit=5000,resetTimestampMs=0}={}){
    const r=await this.pool.query(`select ${this.dashboardEntryProjectionSql()} from sag_entries
      where system_name=$1 and archived=false and ${STARLIGHT_SQL} and ($2::text is null or mode=$2)
      and (status in ('open','entry_pending','exit_pending','pending_recovery') or closed_at_ms>=$3)
      order by opened_at_ms desc,id asc limit $4`,[systemName,mode,Math.max(0,Number(resetTimestampMs)||0),
      Math.max(1,Math.min(20000,Math.floor(Number(limit)||5000)))]);
    return r.rows.map(rowEntry);
  }
  async tradingLogRows(systemName,{limit=5000}={}){
    const lim=Math.max(1,Math.min(5000,Math.floor(Number(limit)||5000)));
    const r=await this.pool.query(`select ${this.dashboardEntryProjectionSql()} from sag_entries where system_name=$1 and archived=false order by opened_at_ms desc limit $2`,[String(systemName),lim]);
    return r.rows.map(rowEntry);
  }

  async ledgerExportPage(systemName,{limit=80,afterOpenedAtMs=0,afterId='',resetTimestampMs=0,mode=null,ownerId=null,fromMs=0,toMs=0,snapshotCutoffMs=0}={}){
    const lim=Math.max(1,Math.min(100,Math.floor(Number(limit)||80)));
    const book=mode?String(mode):null;
    const reset=Math.max(0,Number(resetTimestampMs)||0);
    const from=Math.max(0,Number(fromMs)||0);
    const to=Math.max(0,Number(toMs)||0);
    const cutoff=Math.max(0,Number(snapshotCutoffMs)||0);
    const afterMs=Math.max(0,Number(afterOpenedAtMs)||0);
    const after=String(afterId||'');
    const r=await this.pool.query(`select *
      from sag_entries
      where system_name=$1 and archived=false
        and ($2::text is null or mode=$2)
        and ($3::bigint=0 or opened_at_ms>=$3 or (status='closed' and closed_at_ms>=$3))
        and ($4::bigint=0 or opened_at_ms>=$4)
        and ($5::bigint=0 or opened_at_ms<=$5)
        and ($6::bigint=0 or opened_at_ms<=$6)
        and (opened_at_ms>$7 or (opened_at_ms=$7 and id>$8))
        and ($10::text is null or owner_id=$10)
      order by opened_at_ms asc, id asc
      limit $9`,[String(systemName),book,reset,from,to,cutoff,afterMs,after,lim,ownerId==null?null:String(ownerId)]);
    return r.rows.map((x)=>({
      storedDatabaseRow:x,
      id:x.id,systemName:x.system_name,ownerId:x.owner_id,conceptName:x.concept_name,sourceFeeder:x.source_feeder,sourceTradeId:x.source_trade_id,
      executionClass:x.execution_class||x.entry_config?.executionClass||null,shadowEpoch:x.shadow_epoch,shadowRevision:x.shadow_revision,shadowEntryHash:x.shadow_entry_hash,shadowState:x.shadow_state||{},
      ticker:x.ticker,eventTicker:x.event_ticker,marketTitle:x.market_title,mode:x.mode,status:x.status,
      entryPriceCents:x.entry_price_cents,exitPriceCents:x.exit_price_cents,currentPriceCents:x.current_price_cents,peakPriceCents:x.peak_price_cents,
      lowestPriceAfterEntryCents:x.lowest_price_after_entry_cents,count:x.count,remainingCount:x.remaining_count,
      pnlCents:x.pnl_cents,entryFeeCents:x.entry_fee_cents,exitFeeCents:x.exit_fee_cents,exitFilledCount:x.exit_filled_count,
      exitNotionalCents:x.exit_notional_cents,exitAttemptBookMs:x.exit_attempt_book_ms,
      entryOrderId:x.entry_order_id,entryClientOrderId:x.entry_client_order_id,exitOrderId:x.exit_order_id,exitClientOrderId:x.exit_client_order_id,
      closeReason:x.close_reason,openedAtMs:x.opened_at_ms,closedAtMs:x.closed_at_ms,updatedAtMs:x.updated_at_ms,
      entryConfig:x.entry_config||{},stopGuardState:x.stop_guard_state&&typeof x.stop_guard_state==='object'?x.stop_guard_state:{},postExitState:x.post_exit_state||{},
      exitExecutionState:x.exit_execution_state&&typeof x.exit_execution_state==='object'?x.exit_execution_state:{},
    }));
  }
  async ledgerExportCount(systemName,{resetTimestampMs=0,mode=null,ownerId=null,fromMs=0,toMs=0,snapshotCutoffMs=0}={}){
    const book=mode?String(mode):null;
    const r=await this.pool.query(`select count(*)::int as n from sag_entries
      where system_name=$1 and archived=false
        and ($2::text is null or mode=$2)
        and ($3::bigint=0 or opened_at_ms>=$3 or (status='closed' and closed_at_ms>=$3))
        and ($4::bigint=0 or opened_at_ms>=$4)
        and ($5::bigint=0 or opened_at_ms<=$5)
        and ($6::bigint=0 or opened_at_ms<=$6) and ($7::text is null or owner_id=$7)`,[String(systemName),book,Math.max(0,Number(resetTimestampMs)||0),Math.max(0,Number(fromMs)||0),Math.max(0,Number(toMs)||0),Math.max(0,Number(snapshotCutoffMs)||0),ownerId==null?null:String(ownerId)]);
    return Number(r.rows[0]?.n||0);
  }
  // R54/RGM3 trade-priority readers: execution and Athena hot paths must never
  // hydrate the historical 5,000-row ledger just to answer compact admission,
  // capital, feeder-context, or recovery questions. These projections preserve
  // the exact durable facts consumed by those decisions while leaving heavy
  // historical entry JSON in PostgreSQL.
  async athenaR2FeederContextRows(systemName,{limit=4096}={}){
    const lim=Math.max(1,Math.min(4096,Math.floor(Number(limit)||4096)));
    const r=await this.pool.query(`select id,concept_name,ticker,event_ticker,entry_price_cents,opened_at_ms,
      entry_config#>>'{dragonSource,signalPriceCents}' as dragon_signal_price_cents
      from sag_entries where system_name=$1 and archived=false and concept_name in ('Pegasus','Dragon')
      order by opened_at_ms desc limit $2`,[String(systemName),lim]);
    return r.rows.map((x)=>({id:x.id,conceptName:x.concept_name,ticker:x.ticker,eventTicker:x.event_ticker||x.ticker,entryPriceCents:n(x.entry_price_cents),openedAtMs:n(x.opened_at_ms),entryConfig:x.concept_name==='Dragon'?{dragonSource:{signalPriceCents:n(x.dragon_signal_price_cents)}}:{}})).reverse();
  }
  async simulationCashAggregate(systemName,{simFeeCents=0,ownerId=null,realizedSinceMs=0}={},queryClient=this.pool){
    const fee=Math.max(0,Number(simFeeCents)||0);
    const r=await queryClient.query(`select
      coalesce(sum(pnl_cents) filter(where mode='SIMULATION' and concept_name = any($2::text[])
        and ($5::bigint=0 or opened_at_ms >= $5)),0)::double precision as realized_cents,
      coalesce(sum((entry_price_cents*greatest(0,remaining_count)) +
        case when count>0 then (case when entry_fee_cents>0 or entry_config#>>'{capitalEconomicPolicy,version}'='R43-CAPITAL-ECONOMICS-V1' or (concept_name like 'R17:%' and entry_fee_cents=0 and entry_config#>>'{aurora,frozen}'='true' and entry_config#>>'{aurora,entryFeeCents}'='0') then entry_fee_cents else $3::double precision*count end)*(greatest(0,remaining_count)/count) else 0 end)
        filter(where mode='SIMULATION' and concept_name = any($2::text[]) and status in ('open','entry_pending','exit_pending','pending_recovery')),0)::double precision as reserved_cents
      from sag_entries where system_name=$1 and archived=false
       and ($4::text is null or owner_id=$4)
       and (coalesce(execution_class,'CAPITAL') <> 'SHADOW_SAINT' and coalesce(entry_config->>'executionClass','CAPITAL') <> 'SHADOW_SAINT')`,
       [String(systemName),PORTFOLIO_CONCEPT_NAMES,fee,ownerId==null?null:String(ownerId),Number(realizedSinceMs)||0]);
    // SQL COALESCE already defines the legitimate empty-ledger result. A
    // missing, null, nonfinite or negative reservation is NOT empty cash.
    const row=r.rows?.length===1?r.rows[0]:null;
    const amount=v=>(typeof v==='number'||typeof v==='string'&&v.trim()!==''&&/^[+-]?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(v))&&Number.isFinite(Number(v))?Number(v):null;
    const realizedCents=amount(row?.realized_cents),reservedCents=amount(row?.reserved_cents);
    if(realizedCents==null||reservedCents==null||reservedCents<0)throw Error('simulation_cash_aggregate_invalid');
    return {realizedCents,reservedCents};
  }
  async hunterEventPolicySnapshot(systemName,eventTicker){
    const event=String(eventTicker||'');
    // R59/GE-C1: one compact query returns both the global event exposure cap
    // and per-Attack last-entry clocks. With Galactic Explosion ON, different
    // Attacks may coexist; only the same Attack's cooldown remains relevant.
    // Keeping this in one query avoids multiplying hot-path DB fanout.
    const r=await this.pool.query(`with event_rows as (
      select concept_name,status,opened_at_ms from sag_entries
      where system_name=$1 and ${CAPITAL_SQL} and archived=false and concept_name = any($2::text[])
        and coalesce(nullif(event_ticker,''),ticker)=$3
    ), by_concept as (
      select concept_name,coalesce(max(opened_at_ms) filter(where status<>'rejected'),0)::bigint as latest_hunter_entry_ms
      from event_rows group by concept_name
    ), aggregate as (
      select count(*) filter(where status in ('open','entry_pending','exit_pending','pending_recovery'))::int as active_entries,
        coalesce(max(opened_at_ms) filter(where status<>'rejected'),0)::bigint as latest_hunter_entry_ms
      from event_rows
    ) select aggregate.active_entries,aggregate.latest_hunter_entry_ms,
      coalesce((select jsonb_object_agg(concept_name,latest_hunter_entry_ms) from by_concept),'{}'::jsonb) as latest_by_concept
      from aggregate`,[String(systemName),PORTFOLIO_CONCEPT_NAMES,event]);
    const by=r.rows[0]?.latest_by_concept||{};
    return{activeEntries:n(r.rows[0]?.active_entries),latestHunterEntryMs:n(r.rows[0]?.latest_hunter_entry_ms),latestByConcept:Object.fromEntries(Object.entries(by).map(([k,v])=>[k,n(v)]))};
  }
  async recoverySourceEntries(systemName,{sinceMs=0}={}){
    const since=Math.max(0,Number(sinceMs)||0);
    const r=await this.pool.query(`select e.id,e.concept_name,e.ticker,e.event_ticker,e.market_title,e.entry_price_cents,e.exit_price_cents,e.closed_at_ms,
      jsonb_build_object('gameClockAuthority',coalesce(e.entry_config->'gameClockAuthority','{}'::jsonb)) as entry_config
      from sag_entries e where e.system_name=$1 and e.archived=false and e.status='closed' and e.close_reason='hard_stop_loss'
      and coalesce(e.execution_class,'CAPITAL')<>'SHADOW_SAINT' and coalesce(e.entry_config->>'executionClass','CAPITAL')<>'SHADOW_SAINT'
      and e.concept_name <> 'Recovery Hunter'
      and e.exit_price_cents>0 and e.closed_at_ms >= $2
      and not exists(select 1 from sag_entries r where r.system_name=e.system_name and r.archived=false and r.concept_name='Recovery Hunter' and r.source_trade_id=e.id)
      order by e.closed_at_ms desc`,[String(systemName),since]);
    return r.rows.map((x)=>({id:x.id,conceptName:x.concept_name,ticker:x.ticker,eventTicker:x.event_ticker||x.ticker,marketTitle:x.market_title||x.ticker,entryPriceCents:n(x.entry_price_cents),exitPriceCents:n(x.exit_price_cents),closedAtMs:n(x.closed_at_ms),entryConfig:x.entry_config||{}}));
  }
  async feederEvaluationContext(systemName,{sinceMs=0,ownerId,mode,resetTimestampMs=0}={}){
    const since=Math.max(0,Number(sinceMs)||0),reset=mode==='SIMULATION'?Math.max(0,Number(resetTimestampMs)||0):0;
    if(!ownerId||!['LIVE','SIMULATION'].includes(mode))throw new Error('cosmo_context_scope_required');
    const r=await this.pool.query(`select system_name,concept_name,ticker,event_ticker,status,opened_at_ms,execution_class,entry_config->>'executionClass' as config_execution_class,owner_id,mode,shadow_epoch,archived from sag_entries
      where system_name=$1 and archived=false and owner_id=$3 and mode=$4 and opened_at_ms >= $5
        and (status in ('open','entry_pending','exit_pending','pending_recovery') or opened_at_ms >= $2)
      order by opened_at_ms asc`,[String(systemName),since,String(ownerId),mode,reset]);
    return r.rows.map((x)=>({systemName:x.system_name,conceptName:x.concept_name,ticker:x.ticker,eventTicker:x.event_ticker||x.ticker,status:x.status,openedAtMs:n(x.opened_at_ms),executionClass:x.execution_class||x.config_execution_class||null,ownerId:x.owner_id,mode:x.mode,shadowEpoch:x.shadow_epoch==null?null:n(x.shadow_epoch),archived:Boolean(x.archived)}));
  }
  async sourceTradeIdsByConcept(systemName,concept,{ownerId,mode,resetTimestampMs=0}={}){
    if(!ownerId||!['LIVE','SIMULATION'].includes(mode))throw new Error('cosmo_context_scope_required');
    const reset=mode==='SIMULATION'?Math.max(0,Number(resetTimestampMs)||0):0;
    const r=await this.pool.query(`select source_trade_id from sag_entries where system_name=$1 and archived=false and concept_name=$2 and source_trade_id is not null and owner_id=$3 and mode=$4 and opened_at_ms >= $5`,[String(systemName),String(concept),String(ownerId),mode,reset]);
    return r.rows.map((x)=>String(x.source_trade_id||'')).filter(Boolean);
  }
  async recoveryObservationsByOriginalEntryIds(systemName,originalEntryIds=[]){
    const ids=[...new Set((originalEntryIds||[]).map(String).filter(Boolean))];if(!ids.length)return[];
    const r=await this.pool.query(`select id,original_entry_id,trough_cents,rebound_cents,recovered,recovery_at_ms,time_to_recover_ms,tracking_complete,settled,final_result,updated_at_ms
      from sag_recovery_observations_v2 where system_name=$1 and original_entry_id = any($2::text[]) order by updated_at_ms desc`,[String(systemName),ids]);
    return r.rows;
  }
  // R54/RGM3 operational dashboard readers. These queries preserve complete
  // portfolio totals without hydrating thousands of full sag_entries JSON
  // objects every SSE refresh. Open positions remain full-fidelity; history is
  // summarized in PostgreSQL and only a bounded recent display window is read.
  async performanceAggregate(systemName,{resetTimestampMs=0,mode=null,ownerId=null}={}){
    const snapshot=await this.executionPerformanceSnapshot(systemName,{resetTimestampMs,mode,ownerId,limit:1});
    const out={closed_hunters:0,open_hunters:0,wins:0,losses:0,scratches:0,closed_realized_cents:0,partial_realized_cents:0,
      day_realized_cents:0,week_realized_cents:0,month_realized_cents:0,year_realized_cents:0};
    for(const r of snapshot.aggregates){out.closed_hunters+=Number(r.closed||0);out.open_hunters+=Number(r.open||0);
      for(const k of ['wins','losses','scratches','closed_realized_cents','partial_realized_cents'])out[k]+=Number(r[k]||0);}
    out.unreconciled=(snapshot.unresolvedAggregates||[]).reduce((sum,r)=>sum+Number(r.unreconciled||0),0);
    out.financial_complete=out.unreconciled===0;
    out.known_realized_cents=out.closed_realized_cents+out.partial_realized_cents
      +(snapshot.unresolvedAggregates||[]).reduce((sum,r)=>sum+Number(r.known_realized_cents||0),0);
    out.realized_cents=out.financial_complete?out.known_realized_cents:null;
    for(const p of ['day','week','month','year']){const key=`${p}_realized_cents`;
      out[key]=[...snapshot.periods,...(snapshot.unresolvedAggregates||[])].some(r=>Number(r[`${p}_unknown`])>0)?null:snapshot.periods.reduce((sum,r)=>sum+Number(r[key]||0),0);}
    return out;
  }
  async recentClosedHunters(systemName,{limit=150,resetTimestampMs=0,mode=null}={}){
    const lim=Math.max(1,Math.min(500,Math.floor(Number(limit)||150))),reset=Math.max(0,Number(resetTimestampMs)||0);
    // R54/RGM3: closed-position dashboard rows do not need the full Athena FIRE
    // evidence, feeder/stop/profit JSON graphs, or other creation-time payloads.
    // Keep only fields required by the closed table and authority summaries.
    const r=await this.pool.query(`select execution_class,shadow_epoch,shadow_revision,shadow_entry_hash,shadow_state,id,system_name,owner_id,concept_name,source_feeder,source_trade_id,ticker,event_ticker,market_title,watchdog_model,mode,status,
      entry_price_cents,exit_price_cents,current_price_cents,peak_price_cents,stop_price_cents,stop_loss_cents,count,remaining_count,volume_24h,spread_at_entry_cents,pnl_cents,
      entry_fee_cents,profit_harvest_peak_pnl_cents,exit_fee_cents,exit_filled_count,exit_notional_cents,exit_attempt_book_ms,close_reason,game_start_time_ms,opened_at_ms,updated_at_ms,closed_at_ms,archived,
      lowest_price_after_entry_cents,mae_cents,mae_at_ms,recovery_to_entry_at_ms,recovery_to_green_at_ms,recovery_green_price_cents,research_tracking_complete,
      jsonb_build_object('aurora',coalesce(entry_config->'aurora','{}'::jsonb),'infinityBreak',coalesce(entry_config->'infinityBreak','{}'::jsonb)) as entry_config,
      '{}'::jsonb as feeder_state,'{}'::jsonb as stop_guard_state,'{}'::jsonb as profit_guard_state,'{}'::jsonb as apex_profit_guard_state,post_exit_state
      from sag_entries where system_name=$1 and ($5::text is null or mode=$5) and archived=false and (coalesce(execution_class,'CAPITAL') <> 'SHADOW_SAINT' and coalesce(entry_config->>'executionClass','CAPITAL') <> 'SHADOW_SAINT') and concept_name = any($2::text[]) and status='closed' and ($3::bigint=0 or closed_at_ms >= $3) order by closed_at_ms desc nulls last limit $4`,[String(systemName),['Crash Recovery Hunter'],reset,lim,mode]);
    return r.rows.map(rowEntry);
  }
  // Retain the original execution-pool guard for optional heavyweight snapshots only.
  financialSnapshotHeadroom(){
    const pool=this.pool;
    if(!pool)return false;
    const max=Number(pool.options?.max||8),busy=Math.max(0,Number(pool.totalCount||0)-Number(pool.idleCount||0));
    return !this.dbInterrupted&&Number(pool.waitingCount||0)===0&&busy<Math.max(1,max-2);
  }
  async conceptStatsAggregate(systemName,{resetTimestampMs=0,mode=null,ownerId=null}={}){
    if(!systemName||!ownerId||!['SIMULATION','LIVE'].includes(mode))throw new Error('cosmo_reporting_scope_required');
    const refuse=code=>{const e=new Error(code);e.code=code;throw e;};
    if(this.dbInterrupted===true)refuse('DB_INTERRUPTED');
    const pool=this.cosmoReportPool;
    if(!pool)refuse('REPORT_POOL_UNAVAILABLE');
    // Reserve synchronously before connect: no queued report requests, even
    // if this DB method is called directly rather than via the shared worker.
    if(this.cosmoReportInFlight||Number(pool.waitingCount||0)>0||Number(pool.totalCount||0)>Number(pool.idleCount||0))refuse('REPORT_LANE_BUSY');
    this.cosmoReportInFlight=true;this.cosmoReportAttempts=Number(this.cosmoReportAttempts||0)+1;
    // SIM reset is not a LIVE-book reset. Use the existing LIVE book, not the
    // unrelated SIM epoch, for the LIVE reference display.
    const reset=Math.max(0,Number(resetTimestampMs)||0),book=String(mode);
    let client=null,destroy=null,phase='connect';
    const query=(text,values)=>client.query({text,values,query_timeout:2500});
    try{
      client=await pool.connect();phase='read';
      // A newer execution-pool interruption during acquisition must not
      // authorize a report under uncertain global database availability.
      if(this.dbInterrupted===true)refuse('DB_INTERRUPTED');
      await query('BEGIN READ ONLY');
      await query("set local statement_timeout='1800ms'");
      await query("set local lock_timeout='250ms'");
      const r=await query(`with portfolio as (
      select concept_name,
        count(*)::int as total,
        count(*) filter(where status in ('open','entry_pending','exit_pending','pending_recovery'))::int as open,
        count(*) filter(where status='closed')::int as closed,
        count(*) filter(where status='closed' and pnl_cents>0)::int as wins,
        count(*) filter(where status='closed' and pnl_cents<0)::int as losses,
        coalesce(sum(pnl_cents) filter(where status='closed'),0)::double precision as pnl_cents,
        coalesce(avg(entry_price_cents),0)::double precision as avg_entry_cents,
        coalesce(avg(current_price_cents),0)::double precision as avg_current_cents,
        coalesce(avg(volume_24h),0)::double precision as avg_liquidity
      from sag_entries where system_name=$1 and owner_id=$6 and archived=false and ($4::bigint=0 or ((status in ('open','entry_pending','exit_pending','pending_recovery') and opened_at_ms >= $4) or (status='closed' and closed_at_ms >= $4))) and ($5::text is null or mode=$5) and (coalesce(execution_class,'CAPITAL') <> 'SHADOW_SAINT' and coalesce(entry_config->>'executionClass','CAPITAL') <> 'SHADOW_SAINT') and concept_name = any($2::text[]) and (concept_name <> 'Lightning Plasma' or status <> 'rejected' or coalesce(remaining_count,0) > 0) group by concept_name
    ), signals as (
      select concept_name,count(*)::int as feeder_signals,
        count(*) filter(where status in ('open','entry_pending','exit_pending','pending_recovery'))::int as signal_open,
        coalesce(avg(case when concept_name='Dragon' then case when jsonb_typeof(entry_config#>'{dragonSource,signalPriceCents}')='number' then (entry_config#>>'{dragonSource,signalPriceCents}')::double precision else entry_price_cents::double precision end when concept_name='Phoenix' then case when jsonb_typeof(entry_config#>'{phoenixSource,signalAskCents}')='number' then (entry_config#>>'{phoenixSource,signalAskCents}')::double precision else entry_price_cents::double precision end else entry_price_cents::double precision end),0)::double precision as avg_entry_cents,
        coalesce(avg(current_price_cents),0)::double precision as avg_current_cents,
        coalesce(avg(volume_24h),0)::double precision as avg_liquidity
      from sag_entries where system_name=$1 and owner_id=$6 and archived=false and ($5::text='LIVE' or opened_at_ms >= $4) and mode=$5 and concept_name = any($3::text[]) group by concept_name
    ), linked as (
      select source_feeder,
        count(*)::int as total,
        count(*) filter(where status in ('open','entry_pending','exit_pending','pending_recovery'))::int as open,
        count(*) filter(where status='closed')::int as closed,
        count(*) filter(where status='closed' and pnl_cents>0)::int as wins,
        count(*) filter(where status='closed' and pnl_cents<0)::int as losses,
        count(*) filter(where status='closed' and pnl_cents=0)::int as scratches,
        coalesce(sum(pnl_cents) filter(where status='closed'),0)::double precision as pnl_cents
      from sag_entries where system_name=$1 and owner_id=$6 and archived=false and ($4::bigint=0 or ((status in ('open','entry_pending','exit_pending','pending_recovery') and opened_at_ms >= $4) or (status='closed' and closed_at_ms >= $4))) and ($5::text is null or mode=$5) and (coalesce(execution_class,'CAPITAL') <> 'SHADOW_SAINT' and coalesce(entry_config->>'executionClass','CAPITAL') <> 'SHADOW_SAINT') and concept_name = 'Crash Recovery Hunter' and source_feeder = any($3::text[]) group by source_feeder
    ) select
      coalesce((select jsonb_agg(to_jsonb(p)) from portfolio p),'[]'::jsonb) as portfolio,
      coalesce((select jsonb_agg(to_jsonb(s)) from signals s),'[]'::jsonb) as signals,
      coalesce((select jsonb_agg(to_jsonb(l)) from linked l),'[]'::jsonb) as linked`,[String(systemName),['Crash Recovery Hunter','Lightning Plasma','Great Horn Recovery','Crystal Wall Recovery'],FEEDER_CONCEPT_NAMES,reset,book,String(ownerId)]);
      const x=r.rows?.[0];
      if(!x||!['portfolio','signals','linked'].every(key=>Array.isArray(x[key])))throw new Error('COSMO_AGGREGATE_INVALID');
      await query('COMMIT');
      this.cosmoReportLastSuccessMs=Date.now();this.cosmoReportLastError=null;
      return {portfolio:x.portfolio,signals:x.signals,linked:x.linked};
    }catch(error){
      // Destroy failed clients, including uncertain client-side timeouts. The
      // next bounded read can reconnect; never fabricate empty statistics.
      destroy=error;this.recordCosmoReportError(error,phase);
      if(phase==='connect'&&!error?.code){const e=new Error('REPORT_CONNECT_FAILED',{cause:error});e.code='REPORT_CONNECT_FAILED';throw e;}
      throw error;
    }finally{
      try{if(client)client.release(destroy||undefined);}finally{this.cosmoReportInFlight=false;}
    }
  }
  async expirePhoenixSignals(systemName, nowMs=Date.now(), {forceAll=false,limit=256,ownerId,mode,resetTimestampMs=0}={}){
    if(!ownerId||!['LIVE','SIMULATION'].includes(mode))throw new Error('cosmo_context_scope_required');
    const reset=mode==='SIMULATION'?Math.max(0,Number(resetTimestampMs)||0):0;
    const lim=Math.max(1,Math.min(1024,Math.floor(Number(limit)||256))),now=Math.max(0,Number(nowMs)||Date.now());
    const r=await this.pool.query(`with stale as (
      select id from sag_entries where system_name=$1 and archived=false and concept_name='Phoenix' and status='open' and owner_id=$5 and mode=$6 and opened_at_ms >= $7
        and ($3::boolean=true or coalesce(nullif(entry_config#>>'{phoenixSource,expiresAtMs}','')::bigint,0) <= $2)
      order by opened_at_ms asc limit $4
    ) update sag_entries e set status='closed',close_reason='phoenix_signal_expired',closed_at_ms=$2,updated_at_ms=$2
      from stale where e.id=stale.id returning e.id,e.ticker`,[String(systemName),now,Boolean(forceAll),lim,String(ownerId),mode,reset]);
    return r.rows.map((x)=>({id:x.id,ticker:x.ticker}));
  }

  async openEntriesByTicker(systemName,ticker){const r=await this.pool.query("select * from sag_entries where system_name=$1 and ticker=$2 and archived=false and status in ('open','entry_pending','exit_pending','pending_recovery') order by opened_at_ms asc",[systemName,ticker]);return r.rows.map(rowEntry);}
  async openHunterEntries(systemName){const r=await this.pool.query("select * from sag_entries where system_name=$1 and archived=false and (coalesce(execution_class,'CAPITAL') <> 'SHADOW_SAINT' and coalesce(entry_config->>'executionClass','CAPITAL') <> 'SHADOW_SAINT') and concept_name = any($2::text[]) and status in ('open','entry_pending','exit_pending','pending_recovery') order by opened_at_ms asc",[systemName,PORTFOLIO_CONCEPT_NAMES]);return r.rows.map(rowEntry);}
  async openGoldenEyeObservationEntries(systemName){
    // Keep the exact openHunterEntries SQL and values: even tied row order can
    // affect Golden Eye's fractional profit sum. rowMode changes only pg's
    // client-side container. Scalar fields retain native parsers; only the
    // two consumed config roots are decoded from fresh, valid native JSON.
    // Execution independently reloads complete rows through manualCashout.
    const r=await this.pool.query({text:"select * from sag_entries where system_name=$1 and archived=false and (coalesce(execution_class,'CAPITAL') <> 'SHADOW_SAINT' and coalesce(entry_config->>'executionClass','CAPITAL') <> 'SHADOW_SAINT') and concept_name = any($2::text[]) and status in ('open','entry_pending','exit_pending','pending_recovery') order by opened_at_ms asc",values:[systemName,PORTFOLIO_CONCEPT_NAMES],rowMode:'array',types:GOLDEN_EYE_OBSERVATION_TYPES});
    const columns=Object.fromEntries(r.fields.map((field,index)=>[field.name,index]));
    const {id,concept_name,ticker,status,mode,entry_price_cents,count,remaining_count,entry_fee_cents,entry_config}=columns;
    const configField=r.fields[entry_config];
    const textJsonConfig=configField?.format==='text'&&(configField.dataTypeID===114||configField.dataTypeID===3802);
    // A differently typed table must still use its native consumed values.
    // The current scalar schema takes the empty fast path; binary config keeps
    // the original parsed-object projection, including native string/Buffer.
    let restoreJsonScalars=null;
    for(const index of [id,concept_name,ticker,status,mode,entry_price_cents,count,remaining_count,entry_fee_cents]){
      const field=r.fields[index];
      if(field?.format==='text'&&(field.dataTypeID===114||field.dataTypeID===3802))
        (restoreJsonScalars??=[]).push([index,pg.types.getTypeParser(field.dataTypeID,'text')]);
    }
    return r.rows.map(x=>{
      if(restoreJsonScalars)for(const[index,parse]of restoreJsonScalars)if(x[index]!==null)x[index]=parse(x[index]);
      const entryConfig=textJsonConfig?goldenEyeConfigFromNativeJson(x[entry_config]):projectGoldenEyeConfig(x[entry_config]);
      return{id:x[id],conceptName:x[concept_name],ticker:x[ticker],status:x[status],mode:x[mode],
        entryPriceCents:n(x[entry_price_cents]),count:n(x[count]),remainingCount:n(x[remaining_count]),entryFeeCents:n(x[entry_fee_cents]),
        entryConfig};
    });
  }
  async openHunterEntriesByTicker(systemName,ticker){const r=await this.pool.query("select * from sag_entries where system_name=$1 and ticker=$2 and archived=false and (coalesce(execution_class,'CAPITAL') <> 'SHADOW_SAINT' and coalesce(entry_config->>'executionClass','CAPITAL') <> 'SHADOW_SAINT') and concept_name = any($3::text[]) and status in ('open','entry_pending','exit_pending','pending_recovery') order by opened_at_ms asc",[systemName,ticker,PORTFOLIO_CONCEPT_NAMES]);return r.rows.map(rowEntry);}
  async openFeederEntries(systemName){const r=await this.pool.query("select * from sag_entries where system_name=$1 and archived=false and concept_name = any($2::text[]) and status in ('open','entry_pending','exit_pending','pending_recovery') order by opened_at_ms asc",[systemName,FEEDER_CONCEPT_NAMES]);return r.rows.map(rowEntry);}
  async entriesByConcept(systemName,conceptName,{limit=200,includeArchived=false}={}){const lim=Math.max(1,Math.min(2000,Math.floor(Number(limit)||200)));const r=await this.pool.query(`select * from sag_entries where system_name=$1 and concept_name=$2 ${includeArchived?'':'and archived=false'} order by opened_at_ms desc limit $3`,[String(systemName),String(conceptName),lim]);return r.rows.map(rowEntry);}

  async listCi1ConsumedEpisodes(systemName, mode,{ownerId,resetEpoch}={}){
    if(!ownerId||!['LIVE','SIMULATION'].includes(mode)||!Number.isSafeInteger(resetEpoch)||resetEpoch<0)throw Error('r50_ci1_scope_required');
    // Include terminal Athena attempts: rejected is a transport disposition,
    // not proof that the source is unconsumed. Archival is a reporting action;
    // exact-scope Athena financial history retains its entitlement. Keep the fields
    // required by the same exact no-send reader used at admission.
    const r=await this.pool.query(`select id,system_name,owner_id,mode,concept_name,execution_class,
      source_trade_id,source_feeder,ticker,event_ticker,shadow_epoch,entry_config,status,archived,
      opened_at_ms,closed_at_ms,remaining_count,count,exit_filled_count,exit_notional_cents,
      entry_price_cents,entry_fee_cents,exit_fee_cents,pnl_cents,close_reason,
      entry_order_id,entry_client_order_id,exit_order_id,exit_client_order_id
      from sag_entries where system_name=$1 and mode=$2 and owner_id=$3 and (archived=false or (concept_name='Athena Exclamation' and execution_class='CAPITAL'
        and entry_config#>>'{athenaCapital,version}'='R45-ATHENA-CAPITAL-V1'))
      and source_trade_id like 'CRASH:%' and (status not in ('rejected','entry_ioc_unfilled')
        or (concept_name='Athena Exclamation' and execution_class='CAPITAL'
          and entry_config#>>'{athenaCapital,version}'='R45-ATHENA-CAPITAL-V1'))
      and ${ci1EpochSql('$4')}`,[String(systemName),String(mode),String(ownerId),resetEpoch]);
    return r.rows.map(rowEntry).filter(x=>scopedCi1EntryConsumes(x,{systemName,ownerId,mode,resetEpoch},x.conceptName,x.sourceTradeId));
  }
  async entryByConceptSourceTradeId(systemName,conceptName,sourceTradeId,{ownerId=null,mode=null,resetEpoch=null,consumedOnly=false}={}){
    if(consumedOnly&&(!ownerId||!['LIVE','SIMULATION'].includes(mode)||!Number.isSafeInteger(resetEpoch)||resetEpoch<0))throw Error('r50_ci1_scope_required');
    if(consumedOnly){
      const scope={systemName,ownerId,mode,resetEpoch};
      // Validate before choosing a result: a newer certified no-send must not
      // hide an older consumed attempt. Keyset pages bound hydration without
      // imposing a retry quota or truncating the durable entitlement history.
      let before=null;
      for(;;){
        const r=await this.pool.query(`select * from sag_entries where system_name=$1 and concept_name=$2 and source_trade_id=$3
          and (archived=false or (concept_name='Athena Exclamation' and execution_class='CAPITAL'
        and entry_config#>>'{athenaCapital,version}'='R45-ATHENA-CAPITAL-V1')) and owner_id=$4 and mode=$5 and (status not in ('rejected','entry_ioc_unfilled')
            or (concept_name='Athena Exclamation' and execution_class='CAPITAL'
              and entry_config#>>'{athenaCapital,version}'='R45-ATHENA-CAPITAL-V1'))
          and ${ci1EpochSql('$6')} and ($7::bigint is null or (opened_at_ms,id)<($7::bigint,$8::text))
          order by opened_at_ms desc,id desc limit 64`,
          [String(systemName),String(conceptName),String(sourceTradeId),String(ownerId),String(mode),resetEpoch,before?.at??null,before?.id??null]);
        for(const row of r.rows){const entry=rowEntry(row);if(scopedCi1EntryConsumes(entry,scope,conceptName,sourceTradeId))return entry;}
        if(r.rows.length<64)return null;
        const last=r.rows.at(-1),at=Number(last.opened_at_ms);
        if(!Number.isSafeInteger(at)||typeof last.id!=='string'||!last.id)throw Error('r50_ci1_history_cursor_invalid');
        before={at,id:last.id};
      }
    }
    // Legacy callers remain unchanged. A recovery caller must supply its
    // COMPLETE parent scope so an unrelated child cannot consume its watch.
    const r=await this.pool.query(`select * from sag_entries where system_name=$1
      and concept_name=$2 and source_trade_id=$3 and archived=false
      and ($4::text is null or owner_id=$4) and ($5::text is null or mode=$5)
      and ($6::bigint is null or
        (case when coalesce(execution_class,entry_config->>'executionClass')='SHADOW_SAINT'
          then shadow_epoch else coalesce(
            (entry_config#>>'{starlightRecovery,resetEpoch}')::bigint,
            (entry_config#>>'{independentRecovery,resetEpoch}')::bigint,
            (entry_config#>>'{athenaCapital,resetEpoch}')::bigint
          ) end)=$6)
      order by opened_at_ms desc,id desc limit 1`,
      [String(systemName),String(conceptName),String(sourceTradeId),
        ownerId==null?null:String(ownerId),mode==null?null:String(mode),
        resetEpoch==null?null:Number(resetEpoch)]);
    return r.rows[0]?rowEntry(r.rows[0]):null;
  }
  // Settlement attribution needs the entire retained ticker history, not
  // merely the open seats. Keep prior closures for idempotent restart recovery.
  async completeFinancialSnapshot(sql,args,mapRow=rowEntry){
    // A transport page is not a financial eligibility limit. Small histories
    // keep the single-query path; larger histories use one read-only snapshot.
    const first=await this.pool.query(`${sql} limit 257`,args);
    if(first.rows.length<=256)return first.rows.map(mapRow);
    const client=await this.pool.connect();let releaseError;
    try{
      await client.query('begin isolation level repeatable read read only');
      await client.query(`declare sag_financial_history no scroll cursor for ${sql}`,args);
      const entries=[];
      for(;;){
        const page=await client.query('fetch forward 256 from sag_financial_history');
        for(const row of page.rows)entries.push(mapRow(row));
        if(page.rows.length<256)break;
      }
      await client.query('close sag_financial_history');
      await client.query('commit');
      return entries;
    }catch(error){
      try{await client.query('rollback');}catch(rollbackError){releaseError=rollbackError;}
      throw error;
    }finally{client.release(releaseError);}
  }
  async liveCapitalTickerHistory(ownerId,ticker){
    if(!ownerId||typeof ticker!=='string'||!ticker.trim())throw Error('invalid_live_ticker_history_scope');
    const sql=`select * from sag_entries where owner_id=$1 and ticker=$2
      and mode='LIVE' and ${CAPITAL_SQL} and concept_name=any($3::text[])
      and (count>0 or status in ('open','exit_pending','entry_pending','pending_recovery'))
      and status not in ('rejected','cancelled','canceled','entry_rejected')
      order by opened_at_ms asc,id asc`;
    return this.completeFinancialSnapshot(sql,[ownerId,ticker,PORTFOLIO_CONCEPT_NAMES]);
  }
  // Historical funded quarantines are NOT active BUY/SELL inventory, but
  // cannot be treated as financially closed until exact broker proof arrives.
  // Closed broker-flat rows are NOT financially closed until a broker receipt
  // proves the disposition. Select beyond reset epochs: absence of dashboard
  // history is never proof that an old economics obligation disappeared.
  // This reader does not change cash reservations, orders, or inventory.

  // Read-only. Account settlement proofs already stored on any clone for this
  // owner. Used only to attribute sibling broker-flat rows. Never writes.
  async liveAccountSettlementProofs(ownerId,{tickers=null}={}){
    if(!ownerId||tickers!==null&&(!Array.isArray(tickers)||tickers.some(t=>typeof t!=='string'||!t.trim())))
      throw Error('invalid_account_settlement_scope');
    if(tickers?.length===0)return [];
    const markets=tickers===null?null:[...new Set(tickers)];
    // Closed archived rows remain paid accounting witnesses. They cannot be
    // payout targets: the unresolved reader and final native CAS exclude them.
    return this.completeFinancialSnapshot(`select ticker, exit_execution_state->'brokerSettlementProof' as proof
      from sag_entries where owner_id=$1 and mode='LIVE' and ${CAPITAL_SQL}
      and concept_name=any($3::text[]) and status='closed' and remaining_count=0 and count>0
      and ($2::text[] is null or ticker=any($2::text[]))
      and exit_execution_state ? 'brokerSettlementProof'
      and jsonb_typeof(exit_execution_state->'brokerSettlementProof')='object'
      order by closed_at_ms desc nulls last,id asc`,[ownerId,markets,PORTFOLIO_CONCEPT_NAMES],row=>({ticker:row.ticker,proof:row.proof}));
  }

  async liveUnresolvedBrokerFlatEntries(ownerId,systemName){
    if(!ownerId||!systemName)throw Error('invalid_closed_broker_flat_scope');
    return this.completeFinancialSnapshot(`select * from sag_entries where owner_id=$1
      and system_name=$2 and mode='LIVE' and archived=false and ${CAPITAL_SQL}
      and concept_name=any($3::text[]) and status='closed'
      and close_reason='broker_zero_inventory_closed' and count>0
      and remaining_count=0 and entry_order_id is not null
      and coalesce(post_exit_state#>>'{brokerZeroInventoryClose,version}','')='BOR1'
      and coalesce(post_exit_state#>>'{brokerZeroInventoryClose,economicClosure}','')='false'
      and coalesce(post_exit_state#>>'{brokerZeroInventoryClose,pnlInferred}','')='false'
      and coalesce(post_exit_state#>>'{brokerZeroInventoryClose,exitPriceInferred}','')='false'
      order by opened_at_ms asc,id asc`,[ownerId,systemName,PORTFOLIO_CONCEPT_NAMES]);
  }

  // Fenced, idempotent and accounting-only rehabilitation of a BOR1 broker-flat
  // closure. Receipt validation is performed in the broker reconciliation path;
  // this method additionally pins the ORIGINAL frozen identity, entry proof,
  // unverified economic state and no SELL receipt before one atomic SQL write.
  // It never makes a closed seat open or grants order authority.
  async finalizeBrokerFlatEconomics(entry,proof){
    // This final native writer accepts explicit finite broker amounts only.
    // Number(null), Number('') and NaN comparisons must never create evidence.
    // Canonical decimal strings preserve authenticated fixed-point receipts.
    const amount=value=>(typeof value==='number'&&Number.isFinite(value)&&value>=0
      ||typeof value==='string'&&/^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(value)&&Number.isFinite(Number(value)))?Number(value):NaN;
    const text=value=>typeof value==='string'&&value.trim().length>0;
    const near=(a,b,tolerance=0.021)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=tolerance;
    const qty=amount(entry?.count),price=amount(entry?.entryPriceCents),entryFee=amount(entry?.entryFeeCents),
      openedAtMs=amount(entry?.openedAtMs),shard=amount(entry?.entryConfig?.brokerRouting?.exchangeIndex);
    if(!entry||entry.mode!=='LIVE'||entry.status!=='closed'||entry.archived===true
      ||entry.closeReason!=='broker_zero_inventory_closed'||!(qty>0)||!(price>0&&price<100)||!Number.isFinite(entryFee)
      ||!Number.isSafeInteger(openedAtMs)||openedAtMs<=0||!Number.isSafeInteger(shard)
      ||amount(entry.remainingCount)!==0||amount(entry.exitFilledCount)!==0
      ||amount(entry.exitNotionalCents)!==0||amount(entry.exitFeeCents)!==0
      ||amount(entry.pnlCents)!==0||entry.exitPriceCents!=null
      ||entry.exitClientOrderId||entry.exitOrderId
      ||![entry.id,entry.systemName,entry.ownerId,entry.ticker,entry.entryOrderId,entry.entryClientOrderId].every(text)
      ||entry.postExitState?.brokerZeroInventoryClose?.version!=='BOR1'
      ||entry.postExitState?.brokerZeroInventoryClose?.economicClosure!==false
      ||entry.postExitState?.brokerZeroInventoryClose?.pnlInferred!==false
      ||entry.postExitState?.brokerZeroInventoryClose?.exitPriceInferred!==false)
      throw Error('broker_flat_original_economic_fence_failed');
    const ep=entry.entryConfig?.entryFillProof;
    if(ep?.authoritative!==true||ep.orderId!==entry.entryOrderId
      ||ep.clientOrderId!==entry.entryClientOrderId
      ||!near(amount(ep.filledCount),qty,1e-7)
      ||!near(amount(ep.averageFillPriceCents),price,0.02)
      ||!near(amount(ep.feePaidCents),entryFee,0.011))
      throw Error('broker_flat_entry_fill_authority_missing');
    const n=amount(proof?.grossProceedsCents),fee=amount(proof?.exitFeeCents),
      receiptAtMs=amount(proof?.receiptAtMs),type=proof?.type,p=proof?.provenance;
    if(!['exact_sell','settlement'].includes(type)||!Number.isFinite(n)||n>qty*100+0.021
      ||!Number.isFinite(fee)||!Number.isSafeInteger(receiptAtMs)
      ||receiptAtMs<openedAtMs||receiptAtMs>Date.now()+30000
      ||!p||typeof p!=='object'||Array.isArray(p)||p.ticker!==entry.ticker
      ||!Number.isSafeInteger(amount(p.exchangeIndex))||amount(p.exchangeIndex)!==shard)
      throw Error('broker_flat_verified_economics_invalid');
    let provenance;
    if(type==='exact_sell'){
      if(p.version!=='LIVE-EXACT-SELL-FILL-RECOVERY-V1'||!text(p.orderId)||!text(p.clientOrderId)
        ||p.orderId===entry.entryOrderId||p.clientOrderId===entry.entryClientOrderId
        ||!near(amount(p.sellQuantity),qty,1e-7)||!(n>0)
        ||!near(amount(p.sellNotionalCents),n)||!near(amount(p.sellFeeCents),fee)
        ||amount(p.lastSellAtMs)!==receiptAtMs)
        throw Error('broker_flat_verified_economics_invalid');
      provenance={...p,exchangeIndex:shard,sellQuantity:amount(p.sellQuantity),sellNotionalCents:amount(p.sellNotionalCents),
        sellFeeCents:amount(p.sellFeeCents),lastSellAtMs:receiptAtMs};
    }else{
      const quantity=amount(p.quantity),sold=amount(p.soldCount),proceeds=amount(p.soldProceedsCents),
        soldFee=amount(p.soldFeeCents),revenue=amount(p.revenueCents),payout=p.marketResult==='yes'?100:p.marketResult==='no'?0:NaN;
      const owned=p.version==='LIVE-BROKER-FLAT-ECONOMIC-REPLAY-V2'
        ?verifySettlementOwnerMembership(entry.id,p.ownerSeatProof)
        :p.version==='LIVE-BROKER-FLAT-ECONOMIC-REPLAY-V1'&&Array.isArray(p.ownerSeatIds)
          &&p.ownerSeatIds.every(text)&&p.ownerSeatIds.includes(entry.id)&&new Set(p.ownerSeatIds).size===p.ownerSeatIds.length;
      if(!owned||amount(p.settledAtMs)!==receiptAtMs||p.entryOrderId!==entry.entryOrderId
        ||p.entryClientOrderId!==entry.entryClientOrderId||!(quantity>0)||quantity>qty+1e-7
        ||!near(quantity+sold,qty,1e-7)||!Number.isFinite(proceeds)||!Number.isFinite(soldFee)
        ||(sold===0?(proceeds!==0||soldFee!==0):!(proceeds>0&&proceeds<=sold*100+0.021))
        ||!near(revenue,payout*quantity,1e-6)||!near(proceeds+revenue,n)||!near(soldFee,fee))
        throw Error('broker_flat_verified_economics_invalid');
      provenance={...p,exchangeIndex:shard,quantity,soldCount:sold,soldProceedsCents:proceeds,soldFeeCents:soldFee,
        revenueCents:revenue,settledAtMs:receiptAtMs};
    }
    const pnl=n-price*qty-entryFee-fee;
    if(!Number.isFinite(pnl))throw Error('broker_flat_verified_economics_invalid');
    const post={...(entry.postExitState||{}),brokerZeroInventoryClose:{
      ...(entry.postExitState?.brokerZeroInventoryClose||{}),economicClosure:true,
      financialRecoveredAtMs:Date.now(),verifiedReceiptAtMs:receiptAtMs,
      disposition:type,brokerProof:provenance,pnlInferred:false,exitPriceInferred:false}};
    const exit={...(entry.exitExecutionState||{}),terminal:true,
      ...(type==='settlement'?{brokerSettlementProof:provenance,
        settlementConfirmed:true,settlementConfirmedAtMs:receiptAtMs}:{}),
      brokerFlatFinancialReconciliation:{version:'BOR1-HISTORICAL-FINANCIAL-RECEIPT-V1',
        type,receiptAtMs,provenance}};
    const values=[entry.id,entry.systemName,entry.ownerId,entry.ticker,entry.entryOrderId,
      entry.entryClientOrderId,qty,entry.entryConfig||{},entry.postExitState||{},
      n/qty,qty,n,fee,pnl,post,exit,entry.exitExecutionState||{},price,entryFee];
    const r=await this.pool.query(`update sag_entries set
      exit_price_cents=$10,exit_filled_count=$11,exit_notional_cents=$12,
      exit_fee_cents=$13,pnl_cents=$14,updated_at_ms=(extract(epoch from clock_timestamp())*1000)::bigint,
      post_exit_state=$15::jsonb,exit_execution_state=$16::jsonb
      where id=$1 and system_name=$2 and owner_id=$3 and ticker=$4
      and entry_order_id=$5 and entry_client_order_id=$6 and count=$7
      and entry_config=$8::jsonb and post_exit_state=$9::jsonb
      and exit_execution_state=$17::jsonb and entry_price_cents=$18 and entry_fee_cents=$19
      and mode='LIVE' and status='closed' and archived=false
      and close_reason='broker_zero_inventory_closed' and remaining_count=0
      and exit_filled_count=0 and exit_notional_cents=0 and exit_fee_cents=0
      and pnl_cents=0 and exit_price_cents is null and exit_order_id is null
      and exit_client_order_id is null
      and post_exit_state#>>'{brokerZeroInventoryClose,economicClosure}'='false'
      and post_exit_state#>>'{brokerZeroInventoryClose,pnlInferred}'='false'
      and post_exit_state#>>'{brokerZeroInventoryClose,exitPriceInferred}'='false'
      returning id`,values);
    return {applied:r.rowCount===1,reason:r.rowCount===1?'verified_economics_committed':'broker_flat_concurrent_or_already_reconciled',pnlCents:r.rowCount===1?pnl:null};
  }

  async liveFundedOrphanEntries(ownerId,systemName){
    if(!ownerId||!systemName)throw Error('invalid_live_funded_orphan_scope');
    return this.completeFinancialSnapshot(`select * from sag_entries where owner_id=$1
      and system_name=$2 and mode='LIVE' and archived=false and ${CAPITAL_SQL}
      and concept_name=any($3::text[]) and status='reconciliation_orphaned'
      and count>0 and entry_order_id is not null
      order by opened_at_ms asc,id asc`,[ownerId,systemName,PORTFOLIO_CONCEPT_NAMES]);
  }
  async liveOpenHunterEntries(ownerId,systemName=null){
    const scoped=typeof systemName==='string'&&systemName.length>0;
    const r=await this.pool.query(`select * from sag_entries where owner_id=$1
      and archived=false and (coalesce(execution_class,'CAPITAL') <> 'SHADOW_SAINT'
        and coalesce(entry_config->>'executionClass','CAPITAL') <> 'SHADOW_SAINT')
      and concept_name = any($2::text[]) and mode='LIVE'
      and status in ('open','entry_pending','exit_pending','pending_recovery')
      and ($3::text is null or system_name=$3)
      order by opened_at_ms asc`,[ownerId,PORTFOLIO_CONCEPT_NAMES,scoped?systemName:null]);
    return r.rows.map(rowEntry);
  }
  async entryById(id){const r=await this.pool.query('select * from sag_entries where id=$1',[id]);return r.rows[0]?rowEntry(r.rows[0]):null;}

  // SE2-R8: Find only orphaned, executable Aurora hard-stop parents. The
  // previous startup scan of 5,000 most-recent sag_entries rows was dominated
  // by high-volume shadow records and could silently miss genuine stopped
  // parents after a Railway restart. NOT EXISTS uses durable parent identity,
  // preventing retries of terminal/consumed watches and child orders.
  async unwatchedStarlightStoppedParents(scope,{limit=64,conceptNames=PORTFOLIO_CONCEPT_NAMES}={}){
    const names=[...new Set((Array.isArray(conceptNames)?conceptNames:[]).map(String))]
      .filter(name=>name && name!=='Crash Recovery Hunter' && name!=='Lightning Plasma');
    if(!names.length)return [];
    const cap=Math.max(1,Math.min(128,Math.floor(Number(limit)||64)));
    const system=String(scope.systemName),owner=String(scope.ownerId),mode=String(scope.mode),epoch=Number(scope.resetEpoch||0);
    const r=await this.pool.query(`select e.* from sag_entries e
      where e.system_name=$1 and e.owner_id=$2 and e.mode=$3
        and e.archived=false and e.status='closed' and e.close_reason='hard_stop_loss'
        and e.closed_at_ms is not null and e.closed_at_ms >= $4
        and e.concept_name = any($5::text[])
        and e.concept_name<>'Lightning Plasma'
        and not exists (select 1 from sag_starlight_recovery_v1 w
          where w.system_name=e.system_name and w.owner_id=e.owner_id
            and w.mode=e.mode and w.reset_epoch=$4 and w.parent_entry_id=e.id)
        and not exists (select 1 from sag_entries child
          where child.system_name=e.system_name and child.owner_id=e.owner_id
            and child.mode=e.mode and child.concept_name='Crash Recovery Hunter'
            and child.source_trade_id=e.id and child.archived=false)
      order by e.closed_at_ms asc,e.id asc limit $6`,[system,owner,mode,epoch,names,cap]);
    return r.rows.map(rowEntry);
  }

  // Durable Starlight watches: all writes compare the exact persisted revision.
  // Stale workers must never overwrite later evidence or resurrect terminal parents.
  runStarlightPersistence(task){
    return this.starlightPersistenceGate?this.starlightPersistenceGate.run(task):Promise.resolve().then(task);
  }
  starlightScope(w){
    return [String(w.systemName),String(w.ownerId),String(w.mode),Number(w.resetEpoch||0),String(w.authorizationId)];
  }
  async insertStarlightWatch(w){
    if(w.authorization==='VALID_SHADOW_HARD_STOP'){
      const verified=await this.verifiedShadowStop(w.parentEntryId,w);
      if(!verified || verified.proofHash!==w.shadowProofHash)return null;
      return {watch:verified.watch,revision:verified.watch.revision,status:verified.watch.status};
    }
    if(this.shadowArchitectureRequired){
      const existing=await this.starlightWatch(w);
      if(existing)return existing;
      throw new Error('new_starlight_watch_requires_committed_shadow_stop');
    }
    const scope=this.starlightScope(w);
    const r=await this.runStarlightPersistence(()=>this.pool.query(`insert into sag_starlight_recovery_v1
      (system_name,owner_id,mode,reset_epoch,authorization_id,parent_entry_id,status,revision,watch,updated_at_ms)
      values($1,$2,$3,$4,$5,$6,$7,1,$8::jsonb,$9)
      on conflict do nothing returning revision,watch,status`,
      [...scope,String(w.parentEntryId),String(w.status),JSON.stringify(w),Date.now()]));
    return r.rows[0]||null;
  }
  async insertIndependentWatch(w){
    const scope=this.starlightScope(w);
    const r=await this.runStarlightPersistence(()=>this.pool.query(`insert into sag_independent_recovery_v1
      (system_name,owner_id,mode,reset_epoch,authorization_id,parent_entry_id,concept,status,revision,watch,updated_at_ms)
      values($1,$2,$3,$4,$5,$6,$7,$8,1,$9::jsonb,$10)
      on conflict do nothing returning revision,watch,status`,
      [...scope,String(w.parentEntryId),String(w.concept),String(w.status),JSON.stringify(w),Date.now()]));
    return r.rows[0]||null;
  }
  async updateIndependentWatch(w,expectedRevision){
    const version=Number(expectedRevision);
    if(!Number.isSafeInteger(version)||version<1)throw new Error('independent_expected_revision_required');
    const r=await this.runStarlightPersistence(()=>this.pool.query(`update sag_independent_recovery_v1
      set watch=$7::jsonb,status=$8,revision=revision+1,updated_at_ms=$9
      where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
      and authorization_id=$5 and revision=$6 returning revision,watch,status`,
      [...this.starlightScope(w),version,JSON.stringify(w),String(w.status),Date.now()]));
    return r.rows[0]||null;
  }
  async independentWatches(scope){
    const r=await this.pool.query(`select watch,revision,status from sag_independent_recovery_v1
      where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
      and status not in ('CONSUMED','BLOCKED','EXPIRED')`,
      this.starlightScope(scope).slice(0,4));
    return r.rows.map(row=>({...row.watch,revision:Number(row.revision),status:row.status}));
  }
  async independentRecoverySeatRows(watch,queryClient=this.pool,{lock=false}={}){
    // Audit history is durable and never truncated to release a seat. Return
    // only the latest attempt per seat, with native aggregates proving that
    // every preceding generation exists exactly once and is certified unsent.
    const r=await queryClient.query(`with scoped as (
      select e.id,coalesce((e.entry_config#>>'{independentRecovery,seat}')::int,1) as seat_n,
       coalesce((e.entry_config#>>'{independentRecovery,attemptGeneration}')::bigint,0) as generation,
       (e.mode='LIVE' and e.status='rejected' and e.execution_class='CAPITAL'
        and e.entry_config->>'executionClass'='CAPITAL'
        and e.entry_config#>>'{independentRecovery,version}'='INDEPENDENT-ATHENA-LOSS-V2'
        and coalesce(e.entry_client_order_id,'')<>'' and e.entry_order_id is null and e.exit_order_id is null
        and e.remaining_count=0 and coalesce(e.entry_fee_cents,0)=0 and coalesce(e.exit_fee_cents,0)=0
        and coalesce(e.exit_filled_count,0)=0 and coalesce(e.exit_notional_cents,0)=0 and coalesce(e.pnl_cents,0)=0
        and e.entry_config#>>'{dispatchProof,version}'='HC2-R1-DISPATCH'
        and e.entry_config#>>'{dispatchProof,submitted}'='false'
        and length(e.entry_config#>>'{dispatchProof,reason}')>0
        and (e.entry_config#>>'{dispatchProof,atMs}')::bigint>=e.opened_at_ms
        and e.entry_config#>>'{entryFillProof,authoritative}' is distinct from 'true'
        and exists(select 1 from sag_independent_no_send_v1 c
         where c.entry_id=e.id and c.system_name=e.system_name and c.owner_id=e.owner_id and c.mode=e.mode
          and c.reset_epoch=$4 and c.parent_entry_id=e.source_trade_id and c.concept_name=e.concept_name
          and c.watch_authorization_id=$7 and c.client_order_id=e.entry_client_order_id
          and c.seat=coalesce((e.entry_config#>>'{independentRecovery,seat}')::int,1)
          and c.attempt_generation=coalesce((e.entry_config#>>'{independentRecovery,attemptGeneration}')::bigint,0))) as certified
       from sag_entries e where e.system_name=$1 and e.owner_id=$2 and e.mode=$3
        and e.source_trade_id=$5 and e.concept_name=$6
        and coalesce((e.entry_config#>>'{independentRecovery,resetEpoch}')::bigint,
          (e.entry_config->>'resetTimestampMs')::bigint,-1)=$4
      ), history as (
       select seat_n,count(*) as attempts,min(generation) as minimum_generation,max(generation) as maximum_generation,
        count(distinct generation) as distinct_generations,count(*) filter(where certified) as certified_no_sends
       from scoped group by seat_n
      ) select e.*,latest.certified as independent_no_send_certified,
       h.attempts,h.minimum_generation,h.maximum_generation,h.distinct_generations,h.certified_no_sends
      from history h join scoped latest on latest.seat_n=h.seat_n and latest.generation=h.maximum_generation
      join sag_entries e on e.id=latest.id order by h.seat_n,e.id limit 21 ${lock?'for update of e':''}`,
       [String(watch.systemName),String(watch.ownerId),String(watch.mode),Number(watch.resetEpoch||0),
        String(watch.parentEntryId),String(watch.concept),String(watch.authorizationId)]);
    return r.rows.map(row=>({...rowEntry(row),independentNoSendCertified:row.independent_no_send_certified===true,
      independentAttemptHistory:{version:'R15-INDEPENDENT-HISTORY-V1',attempts:Number(row.attempts),
        minGeneration:Number(row.minimum_generation),maxGeneration:Number(row.maximum_generation),
        distinctGenerations:Number(row.distinct_generations),certifiedNoSends:Number(row.certified_no_sends)}}));
  }
  async updateStarlightWatch(w,expectedRevision){
    const version=Number(expectedRevision);
    if(!Number.isSafeInteger(version)||version<1)throw new Error('starlight_expected_revision_required');
    const r=await this.runStarlightPersistence(()=>this.pool.query(`update sag_starlight_recovery_v1
      set watch=$7::jsonb,status=$8,revision=revision+1,updated_at_ms=$9
      where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
      and authorization_id=$5 and revision=$6 returning revision,watch,status`,
      [...this.starlightScope(w),version,JSON.stringify(w),String(w.status),Date.now()]));
    return r.rows[0]||null;
  }
  async mergeStarlightModelCloneProgress(watch,clone){
    // A clone status snapshot is NON-AUTHORITY bookkeeping. Never advance the
    // parent's authority revision while an already-committed BUY may be queued.
    // The SQL merges one clone into the CURRENT row under the row UPDATE lock,
    // preventing sibling clones from overwriting each other's updates.
    if(!watch?.authorizationId||!watch?.parentEntryId||!clone?.id
      ||!['Lightning Plasma','Sagittarius Arrow Recovery'].includes(clone.concept)
      ||clone.id!==`STARLIGHT-CLONE:${clone.concept}:${watch.parentEntryId}`
      ||!Number.isSafeInteger(Number(watch.revision))||Number(watch.revision)<1)
      throw new Error('sc_clone_progress_identity_invalid');
    const stamp={id:clone.id,concept:clone.concept,status:clone.status,
      openedSeatIds:[...(clone.openedSeatIds||[])],maximumSeats:clone.maximumSeats||null,
      childId:clone.childId||null,lastAttemptReason:clone.lastAttemptReason||null,
      attempts:Number(clone.attempts||0)};
    const result=await this.pool.query(`update sag_starlight_recovery_v1
      set watch=jsonb_set(watch,'{modelClones}',
        (select coalesce(jsonb_agg(item),'[]'::jsonb)
         from jsonb_array_elements(coalesce(watch->'modelClones','[]'::jsonb)) item
         where item->>'id'<>$7) || jsonb_build_array($8::jsonb),true),
        updated_at_ms=$9
      where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
        and authorization_id=$5 and parent_entry_id=$6
        and revision=$10 and status in ('WATCHING','READY','EXECUTING','CONSUMED')
        and watch->'modelClones' @> jsonb_build_array(jsonb_build_object('id',$7,'concept',$11))
      returning revision,watch,status`,
      [String(watch.systemName),String(watch.ownerId),String(watch.mode),Number(watch.resetEpoch),
        String(watch.authorizationId),String(watch.parentEntryId),clone.id,
        JSON.stringify(stamp),Date.now(),Number(watch.revision),clone.concept]);
    return result.rows?.[0]||null;
  }

  async recordStarlightPreDispatchRefusal(watch, quote, reason, source){
    // R12: only the production entry path, BEFORE its first durable intent,
    // may mint this typed no-broker-intent witness. A lastAttemptReason,
    // missing child, absent order ID, or HTTP status alone is NOT no-send proof.
    if(!watch||watch.mode!=='LIVE'||watch.status!=='EXECUTING'
      ||watch.virtualGroupVersion!==STARLIGHT_CAPITAL_VERSION
      ||!watch.authorizationId||!watch.parentEntryId||!watch.systemName||!watch.ownerId
      ||!Number.isSafeInteger(Number(watch.revision))||Number(watch.revision)<1
      ||watch.consumePending===true
      ||String(quote?.ticker||'')!==String(watch.ticker)
      ||String(quote?.eventTicker||quote?.ticker||'')!==String(watch.eventTicker)
      ||typeof reason!=='string'||!reason||reason.length>180
      ||source?.version!=='SC1-R12-SOURCE-PRE-INTENT'
      ||source?.phase!=='BEFORE_DURABLE_INTENT'||source?.intentBoundaryEntered!==false
      ||typeof source.stage!=='string'||source.stage.length<2||source.stage.length>80
      ||typeof source.attemptId!=='string'||source.attemptId.length<3||source.attemptId.length>180)
      return null;
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      await client.query("set local lock_timeout='1500ms'");
      const scoped=await client.query(`select status,revision,watch from sag_starlight_recovery_v1
        where system_name=$1 and owner_id=$2 and mode='LIVE' and reset_epoch=$3
          and authorization_id=$4 and parent_entry_id=$5 for update`,
        [String(watch.systemName),String(watch.ownerId),Number(watch.resetEpoch||0),
          String(watch.authorizationId),String(watch.parentEntryId)]);
      const row=scoped.rows?.[0],persisted=row?.watch;
      if(scoped.rows?.length!==1||row.status!=='EXECUTING'||!persisted
        ||Number(row.revision)!==Number(watch.revision)
        ||persisted.virtualGroupVersion!==STARLIGHT_CAPITAL_VERSION
        ||persisted.status!=='EXECUTING'||persisted.consumePending===true
        ||String(persisted.parentEntryId)!==String(watch.parentEntryId)
        ||String(persisted.authorizationId)!==String(watch.authorizationId)
        ||String(persisted.systemName)!==String(watch.systemName)
        ||String(persisted.ownerId)!==String(watch.ownerId)
        ||persisted.mode!=='LIVE'||Number(persisted.resetEpoch)!==Number(watch.resetEpoch)
        ||String(persisted.ticker)!==String(watch.ticker)
        ||String(persisted.eventTicker)!==String(watch.eventTicker)
        ||String(persisted.groupSettingsHash)!==String(watch.groupSettingsHash)
        ||String(persisted.shadowProofHash)!==String(watch.shadowProofHash)
        ||Number(persisted.maximumSeats)!==Number(watch.maximumSeats)
        ||starlightNoSendRetryGeneration(persisted)===null){
        await client.query('ROLLBACK');started=false;return null;
      }
      const history=await prepareSC1NoSendHistory(client,{...persisted,revision:Number(row.revision)});
      if(!history){await client.query('ROLLBACK');started=false;return null;}
      const children=await readSC1UncertifiedChildren(client,persisted);
      const childProof=starlightNoSendChildrenForRearm(persisted,children);
      if(!childProof.ok){await client.query('ROLLBACK');started=false;return null;}
      const proofs=Array.isArray(persisted.preDispatchRefusals)?persisted.preDispatchRefusals:[];
      const same=proofs.find(p=>p.source?.attemptId===source.attemptId);
      if(same){await client.query('ROLLBACK');started=false;return null;}
      const generation=history.generation;
      if(generation>=Number.MAX_SAFE_INTEGER){await client.query('ROLLBACK');started=false;return null;}
      const now=Date.now();
      const proof={generation,reason,atMs:now,submitted:false,
        version:'HC2-R1-DISPATCH',ticker:String(quote.ticker),
        eventTicker:String(watch.eventTicker),systemName:String(watch.systemName),
        ownerId:String(watch.ownerId),mode:'LIVE',resetEpoch:Number(watch.resetEpoch),
        source:{version:source.version,phase:source.phase,stage:source.stage,
          attemptId:source.attemptId,intentBoundaryEntered:false},
        claimRevision:Number(row.revision),committedRevision:Number(row.revision)+1,
        authorizationId:String(watch.authorizationId),parentEntryId:String(watch.parentEntryId),
        id:`proof:${watch.authorizationId}:${row.revision}:${generation}`};
      const archived=await archiveSC1NoSendProof(client,persisted,proof);
      if(!archived?.inserted){await client.query('ROLLBACK');started=false;return null;}
      const next={...persisted,preDispatchRefusals:[proof],
        preDispatchRefusalCount:Number(persisted.preDispatchRefusalCount??proofs.length)+1,
        ...(history.marker?{noSendRetryHistory:history.marker}:{}),
        lastPreDispatchRefusal:proof,lastAttemptReason:reason,
        lastAttemptStage:source.stage,lastAttemptAtMs:now};
      const updated=await client.query(`update sag_starlight_recovery_v1
        set watch=$7::jsonb,revision=revision+1,updated_at_ms=$8
        where system_name=$1 and owner_id=$2 and mode='LIVE' and reset_epoch=$3
          and authorization_id=$4 and parent_entry_id=$5 and revision=$6 and status='EXECUTING'
        returning revision,watch,status`,
        [String(watch.systemName),String(watch.ownerId),Number(watch.resetEpoch||0),
          String(watch.authorizationId),String(watch.parentEntryId),Number(row.revision),
          JSON.stringify(next),now]);
      if(updated.rows?.length!==1){await client.query('ROLLBACK');started=false;return null;}
      await client.query('COMMIT');started=false;
      return {kind:'PRE_DISPATCH_REFUSAL',proof,revision:updated.rows[0].revision,watch:updated.rows[0].watch};
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}return null;}
    finally{client.release();}
  }

  async recordPreDispatchRefusalAndRearm(w, reason){
    // R11: this is a proof PRODUCER. It may commit generation+1 only when
    // the proof references, scope and no-send child evidence are committed in
    // that SAME transaction; otherwise the next entry fails the SQL fence.
    // A denial reason alone is never evidence of a broker no-send.
    if(!w||w.mode!=='LIVE'||w.status!=='EXECUTING'
      ||w.virtualGroupVersion!==STARLIGHT_CAPITAL_VERSION
      ||!starlightPreDispatchNoSendReason(reason)
      ||!Number.isSafeInteger(Number(w.revision))||Number(w.revision)<1
      ||!w.authorizationId||!w.parentEntryId||!w.systemName||!w.ownerId)return null;
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      await client.query("set local lock_timeout='1500ms'");
      await client.query("set local statement_timeout='5000ms'");
      const scoped=await client.query(`select status,revision,watch from sag_starlight_recovery_v1
        where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
          and authorization_id=$5 and parent_entry_id=$6 for update`,
        [String(w.systemName),String(w.ownerId),'LIVE',Number(w.resetEpoch||0),
          String(w.authorizationId),String(w.parentEntryId)]);
      const row=scoped.rows?.[0],persisted=row?.watch;
      if(scoped.rows?.length!==1||row.status!=='EXECUTING'
        ||Number(row.revision)!==Number(w.revision)||!persisted
        ||persisted.virtualGroupVersion!==STARLIGHT_CAPITAL_VERSION
        ||String(persisted.authorizationId)!==String(w.authorizationId)
        ||String(persisted.parentEntryId)!==String(w.parentEntryId)
        ||String(persisted.systemName)!==String(w.systemName)
        ||String(persisted.ownerId)!==String(w.ownerId)
        ||persisted.mode!=='LIVE'
        ||Number(persisted.resetEpoch)!==Number(w.resetEpoch)
        ||String(persisted.ticker)!==String(w.ticker)
        ||String(persisted.eventTicker)!==String(w.eventTicker)
        ||String(persisted.groupSettingsHash)!==String(w.groupSettingsHash)
        ||String(persisted.shadowProofHash)!==String(w.shadowProofHash)
        ||Number(persisted.maximumSeats)!==Number(w.maximumSeats)
        ||persisted.consumePending===true){
        await client.query('ROLLBACK');started=false;return null;
      }
      const priorGen=starlightNoSendRetryGeneration(persisted);
      if(priorGen===null||priorGen>=Number.MAX_SAFE_INTEGER){
        await client.query('ROLLBACK');started=false;return null;
      }
      const history=await prepareSC1NoSendHistory(client,{...persisted,revision:Number(row.revision)});
      if(!history){await client.query('ROLLBACK');started=false;return null;}
      const children=await readSC1UncertifiedChildren(client,persisted);
      const childProof=starlightNoSendChildrenForRearm(persisted,children);
      if(!childProof.ok){await client.query('ROLLBACK');started=false;return null;}
      const now=Date.now();
      const refusal={version:'HC2-R1-DISPATCH',submitted:false,
        reason:String(reason).slice(0,160),
        authorizationId:String(w.authorizationId),parentEntryId:String(w.parentEntryId),
        systemName:String(w.systemName),ownerId:String(w.ownerId),mode:'LIVE',
        resetEpoch:Number(w.resetEpoch),claimRevision:Number(row.revision),
        committedRevision:Number(row.revision)+1,atMs:now,
        id:`pre:${w.authorizationId}:${row.revision}:${priorGen+1}`};
      const proofs=Array.isArray(persisted.preDispatchRefusals)?[...persisted.preDispatchRefusals]:[];
      // Full immutable history lives in SQL. Only the newest proof remains
      // in the executable watch so transient denials cannot grow its buffer.
      if(proofs.some(p=>String(p?.id)===refusal.id)){
        await client.query('ROLLBACK');started=false;return null;
      }
      const marker=await commitSC1NoSendGeneration(client,{...persisted,revision:Number(row.revision)},history,
        {children,proof:refusal,proofIds:[refusal.id],reason});
      if(!marker){await client.query('ROLLBACK');started=false;return null;}
      const nextWatch={...persisted,preDispatchRefusals:[refusal],
        preDispatchRefusalCount:Number(persisted.preDispatchRefusalCount??proofs.length)+1,
        noSendRetryHistory:marker,
        lastPreDispatchRefusal:refusal,
        status:'WATCHING',claimAtMs:0,consumePending:false,
        noSendRetryGeneration:priorGen+1,
        recoveredChildId:null,retryNotBeforeMs:now+20_000,
        rearmedNoSubmitChildIds:children.map(child=>String(child.id)),
        rearmedNoSubmitProofIds:[refusal.id],
        rearmedNoSubmitAtMs:now,
        lastAttemptReason:'sc1_verified_pre_dispatch_rejection_rearmed',lastAttemptAtMs:now};
      // Producer/consumer invariant: never commit a WATCHING state that the
      // normal entry ID and admission proof contract would reject.
      if(starlightNoSendRetryGeneration(nextWatch)!==priorGen+1){
        await client.query('ROLLBACK');started=false;return null;
      }
      const updated=await client.query(`update sag_starlight_recovery_v1
        set status='WATCHING',watch=$7::jsonb,revision=revision+1,updated_at_ms=$8
        where system_name=$1 and owner_id=$2 and mode='LIVE' and reset_epoch=$3
          and authorization_id=$4 and parent_entry_id=$5
          and revision=$6 and status='EXECUTING'
        returning revision,watch,status`,
        [String(w.systemName),String(w.ownerId),Number(w.resetEpoch||0),
          String(w.authorizationId),String(w.parentEntryId),Number(w.revision),
          JSON.stringify(nextWatch),now]);
      if(updated.rows?.length!==1){await client.query('ROLLBACK');started=false;return null;}
      await client.query('COMMIT');started=false;
      return updated.rows[0];
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }

  async rearmStarlightAfterVerifiedUnsubmittedRejection(w){
    // R15-R8: rearm on verified no-send child evidence, not a reason string.
    // live_fill_unconfirmed with a proven pre-dispatch rejection is retryable.
    // A terminal pre-dispatch authorization rejection cannot contain a
    // verified BUY. All other failed/uncertain LIVE intents stay quarantined.
    // Lock the parent watch before reading children: every SC1 capital INSERT
    // also locks this watch, so an ambiguous/new child cannot race our proof.
    if(!w||w.mode!=='LIVE'||w.status!=='EXECUTING'
      ||w.virtualGroupVersion!==STARLIGHT_CAPITAL_VERSION
      ||!Number.isSafeInteger(Number(w.revision))||Number(w.revision)<1
      ||!w.authorizationId||!w.parentEntryId||!w.systemName||!w.ownerId)return null;
    const client=await this.pool.connect();let started=false;
    try{
      await client.query('BEGIN');started=true;
      await client.query("set local lock_timeout='1500ms'");
      await client.query("set local statement_timeout='5000ms'");
      const scoped=await client.query(`select status,revision,watch from sag_starlight_recovery_v1
        where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
          and authorization_id=$5 and parent_entry_id=$6 for update`,
        [String(w.systemName),String(w.ownerId),'LIVE',Number(w.resetEpoch||0),
          String(w.authorizationId),String(w.parentEntryId)]);
      const row=scoped.rows?.[0],persisted=row?.watch;
      if(scoped.rows?.length!==1||row.status!=='EXECUTING'
        ||Number(row.revision)!==Number(w.revision)||!persisted
        ||String(persisted.parentEntryId)!==String(w.parentEntryId)
        ||String(persisted.authorizationId)!==String(w.authorizationId)
        ||persisted.virtualGroupVersion!==STARLIGHT_CAPITAL_VERSION
        ||String(persisted.groupSettingsHash)!==String(w.groupSettingsHash)
        ||String(persisted.shadowProofHash)!==String(w.shadowProofHash)
        ||Number(persisted.maximumSeats)!==Number(w.maximumSeats)
        ||Number(persisted.resetEpoch)!==Number(w.resetEpoch)){
        await client.query('ROLLBACK');started=false;return null;
      }
      const history=await prepareSC1NoSendHistory(client,{...persisted,revision:Number(row.revision)});
      if(!history){await client.query('ROLLBACK');started=false;return null;}
      const children=await readSC1UncertifiedChildren(client,persisted);
      const proofs=Array.isArray(persisted.preDispatchRefusals)?persisted.preDispatchRefusals:[];
      const latest=proofs.at(-1);
      const watchProof=latest&&latest.submitted===false&&latest.version==='HC2-R1-DISPATCH'
        &&String(latest.authorizationId)===String(w.authorizationId)
        &&String(latest.parentEntryId)===String(w.parentEntryId)
        &&Number(latest.claimRevision)===Number(row.revision)-1
        &&Number(latest.committedRevision)===Number(row.revision)
        &&(!latest.source || (latest.source.version==='SC1-R12-SOURCE-PRE-INTENT'
          &&latest.source.phase==='BEFORE_DURABLE_INTENT'
          &&latest.source.intentBoundaryEntered===false
          &&typeof latest.source.stage==='string'&&latest.source.stage.length>=2
          &&typeof latest.source.attemptId==='string'&&latest.source.attemptId.length>=3
          &&String(latest.systemName)===String(w.systemName)
          &&String(latest.ownerId)===String(w.ownerId)
          &&latest.mode==='LIVE'&&Number(latest.resetEpoch)===Number(w.resetEpoch)));
      const inspected=starlightNoSendChildrenForRearm(persisted,children);
      const childProof=inspected.ok&&inspected.current.length>0;
      if(!inspected.ok||(!watchProof && !childProof)){

        await client.query('ROLLBACK');started=false;return null;
      }
      const priorGeneration=starlightNoSendRetryGeneration(persisted);
      if(priorGeneration===null||priorGeneration>=Number.MAX_SAFE_INTEGER){
        await client.query('ROLLBACK');started=false;return null;
      }
      const now=Date.now();
      const proofIds=watchProof?[String(latest.id)]:children.map(child=>String(child.id));
      const marker=await commitSC1NoSendGeneration(client,{...persisted,revision:Number(row.revision)},history,
        {children,proof:watchProof?latest:null,proofIds,reason:'sc1_verified_pre_dispatch_rejection_rearmed'});
      if(!marker){await client.query('ROLLBACK');started=false;return null;}
      const watch={...persisted,status:'WATCHING',claimAtMs:0,consumePending:false,
        noSendRetryHistory:marker,preDispatchRefusals:proofs.slice(-1),
        noSendRetryGeneration:priorGeneration+1,
        recoveredChildId:null,retryNotBeforeMs:now+20_000,
        // Retain a persistent proof for precisely THESE historical rejected
        // intent IDs. Market/trigger diagnostics can overwrite the latest
        // reason while WATCHING; they must not silently revoke the proof or
        // allow a new, unverified child to be treated as safely rejected.
        rearmedNoSubmitChildIds:children.map(child=>String(child.id)),
        rearmedNoSubmitProofIds:proofIds,
        rearmedNoSubmitAtMs:now,
        lastAttemptReason:'sc1_verified_pre_dispatch_rejection_rearmed',lastAttemptAtMs:now};
      const updated=await client.query(`update sag_starlight_recovery_v1
        set status='WATCHING',watch=$7::jsonb,revision=revision+1,updated_at_ms=$8
        where system_name=$1 and owner_id=$2 and mode='LIVE' and reset_epoch=$3
          and authorization_id=$4 and parent_entry_id=$5
          and revision=$6 and status='EXECUTING'
        returning revision,watch,status`,
        [String(w.systemName),String(w.ownerId),Number(w.resetEpoch||0),
          String(w.authorizationId),String(w.parentEntryId),Number(w.revision),JSON.stringify(watch),now]);
      if(updated.rows?.length!==1){await client.query('ROLLBACK');started=false;return null;}
      await client.query('COMMIT');started=false;
      return updated.rows[0];
    }catch(error){if(started)try{await client.query('ROLLBACK');}catch{}throw error;}
    finally{client.release();}
  }
  async starlightWatch(w){
    const r=await this.pool.query(`select revision,watch,status from sag_starlight_recovery_v1
      where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4 and authorization_id=$5`,this.starlightScope(w));
    return r.rows[0]||null;
  }
  async listStarlightWatches(scope){
    // Retained compatibility for consumers that expect a bounded snapshot.
    const r=await this.pool.query(`select revision,watch,status from sag_starlight_recovery_v1
      where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
      order by case when status in ('CONSUMED','BLOCKED','EXPIRED') then 1 else 0 end asc,
        updated_at_ms desc limit 10000`,
      [String(scope.systemName),String(scope.ownerId),String(scope.mode),Number(scope.resetEpoch||0)]);
    return r.rows;
  }
  async pageStarlightRecoveryWatches(scope,{limit=512,afterUpdatedAtMs=null,afterAuthorizationId=''}={}){
    // Executable recovery authority must never silently disappear behind the
    // former 10,000-row snapshot cap after restart. Read only unresolved
    // watches in keyset order and expose a stable cursor for the next page.
    const cap=Math.max(1,Math.min(512,Math.floor(Number(limit)||512)));
    const r=await this.pool.query(`select authorization_id,updated_at_ms,revision,watch,status
      from sag_starlight_recovery_v1 where system_name=$1 and owner_id=$2
      and mode=$3 and reset_epoch=$4 and status not in ('CONSUMED','BLOCKED','EXPIRED')
      and ($5::bigint is null or (updated_at_ms,authorization_id)>($5::bigint,$6::text))
      order by updated_at_ms asc,authorization_id asc limit $7`,
      [String(scope.systemName),String(scope.ownerId),String(scope.mode),Number(scope.resetEpoch||0),
       afterUpdatedAtMs==null?null:Number(afterUpdatedAtMs),String(afterAuthorizationId),cap]);
    return r.rows;
  }

  // SE2-R7: bounded, DB-authoritative forensic projection. Unlike runtime
  // counters this survives a process restart and includes retired watches.
  async starlightExportSnapshot(scope,{limit=128}={}){
    const args=[String(scope.systemName),String(scope.ownerId),String(scope.mode),Number(scope.resetEpoch||0)];
    const cap=Math.max(1,Math.min(256,Math.floor(Number(limit)||128)));
    const [counts,rows]=await Promise.all([
      this.pool.query('select status,count(*)::int as count from sag_starlight_recovery_v1 where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4 group by status',args),
      this.pool.query(`select parent_entry_id,status,revision,watch,updated_at_ms from sag_starlight_recovery_v1
        where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
        order by updated_at_ms desc limit $5`,[...args,cap]),
    ]);
    const byStatus=Object.fromEntries(counts.rows.map(r=>[String(r.status),Number(r.count)]));
    const total=Object.values(byStatus).reduce((a,b)=>a+b,0);
    return {available:true,scope:{systemName:args[0],ownerId:args[1],mode:args[2],resetEpoch:args[3]},
      total,byStatus,recordsIncluded:rows.rows.length,recordsOmitted:Math.max(0,total-rows.rows.length),
      records:rows.rows.map(r=>({parentEntryId:r.parent_entry_id,status:r.status,revision:Number(r.revision),
        ticker:r.watch?.ticker||null,armedAtMs:r.watch?.armedAtMs||0,releaseAtMs:r.watch?.releaseAtMs||0,
        stopPriceCents:r.watch?.stopPriceCents??null,lastBidCents:r.watch?.lastBidCents??null,
        lastAskCents:r.watch?.lastAskCents??null,
        lastSpreadCents:Number.isFinite(Number(r.watch?.lastAskCents))&&Number.isFinite(Number(r.watch?.lastBidCents))
          ?Number(r.watch.lastAskCents)-Number(r.watch.lastBidCents):null,
        lastQuoteEpoch:r.watch?.lastQuoteEpoch||null,lastQuoteRevision:Number(r.watch?.lastQuoteRevision||0),
        peakSinceArmCents:r.watch?.peakSinceArmCents??null,troughSinceArmCents:r.watch?.troughSinceArmCents??null,
        upwardTicks:r.watch?.upwardTicks??0,lastQuoteAtMs:r.watch?.lastQuoteAtMs||0,
        lastSignalReason:r.watch?.lastSignalReason||null,lastAttemptReason:r.watch?.lastAttemptReason||null,
        lastAttemptStage:r.watch?.lastAttemptStage||null,lastAttemptAtMs:r.watch?.lastAttemptAtMs||0,
        lastExecutionError:r.watch?.lastExecutionError||null,attempts:r.watch?.attempts||0,
        recoveredChildId:r.watch?.recoveredChildId||null,
        virtualGroupVersion:r.watch?.virtualGroupVersion||null,mode:r.watch?.mode||null,
        maximumSeats:r.watch?.maximumSeats||null,claimAtMs:r.watch?.claimAtMs||null,
        consumePending:r.watch?.consumePending===true,updatedAtMs:Number(r.updated_at_ms)}))};
  }

  async recentClosed(systemName,limit=500){const r=await this.pool.query("select * from sag_entries where system_name=$1 and (coalesce(execution_class,'CAPITAL') <> 'SHADOW_SAINT' and coalesce(entry_config->>'executionClass','CAPITAL') <> 'SHADOW_SAINT') and archived=false and status='closed' order by closed_at_ms desc nulls last limit $2",[systemName,limit]);return r.rows.map(rowEntry);}
  async recentClosedForResearch(systemName,sinceMs,limit=500){const lim=Math.max(1,Math.min(2000,Math.floor(Number(limit)||500)));const r=await this.pool.query("select * from sag_entries where system_name=$1 and (coalesce(execution_class,'CAPITAL') <> 'SHADOW_SAINT' and coalesce(entry_config->>'executionClass','CAPITAL') <> 'SHADOW_SAINT') and status='closed' and closed_at_ms is not null and closed_at_ms >= $2 order by closed_at_ms desc limit $3",[systemName,Number(sinceMs)||0,lim]);return r.rows.map(rowEntry);}
  async recentClosedForUnfinishedResearch(systemName,sinceMs,limit=500){
    const lim=Math.max(1,Math.min(2000,Math.floor(Number(limit)||500)));
    // Exclude only positively complete research in ALL three existing stores.
    // Unknown/legacy states, archived research and broker economic uncertainty
    // remain eligible. No entry/mode/reset scope or research-window change.
    const r=await this.pool.query(`select e.* from sag_entries e
      where e.system_name=$1
        and coalesce(e.execution_class,'CAPITAL')<>'SHADOW_SAINT'
        and coalesce(e.entry_config->>'executionClass','CAPITAL')<>'SHADOW_SAINT'
        and e.status='closed' and e.closed_at_ms is not null and e.closed_at_ms >= $2
        and (((e.close_reason='broker_zero_inventory_closed'
              or coalesce(e.post_exit_state->'brokerZeroInventoryClose','null'::jsonb)<>'null'::jsonb)
            and e.post_exit_state#>'{brokerZeroInventoryClose,economicClosure}' is distinct from 'true'::jsonb)
          or (coalesce(e.post_exit_state->'brokerOwnershipQuarantine','null'::jsonb)<>'null'::jsonb
            and e.post_exit_state#>'{brokerOwnershipQuarantine,economicClosure}' is distinct from 'true'::jsonb)
          or not (e.research_tracking_complete=true
            and coalesce(e.post_exit_state->'researchComplete'='true'::jsonb,false)
            and exists(select 1 from sag_profit_episodes_v1 p where p.id=e.id and p.system_name=e.system_name and p.tracking_complete=true)))
      order by e.closed_at_ms desc limit $3`,[String(systemName),Number(sinceMs)||0,lim]);
    this.memoryReadStats||={};this.memoryReadStats.unfinishedResearchRows=r.rows.length;
    return r.rows.map(rowEntry);
  }

  async updatePostExitResearch(id,patch){
    const safe=postExitResearchPatch(patch);
    const r=await this.pool.query(POST_EXIT_RESEARCH_UPDATE_SQL,[String(id),safe.state,safe.at,safe.currentPriceCents,safe.expectedEconomics]);
    const result=r.rows[0]||{persisted:false,reason:'entry_not_found'};
    return {persisted:result.persisted===true,...(result.persisted?{}:{reason:String(result.reason)})};
  }
  async archiveSimulation(systemName){const r=await this.pool.query("update sag_entries set archived=true,updated_at_ms=$2 where system_name=$1 and archived=false and (mode is null or upper(mode)='SIMULATION')",[systemName,Date.now()]);return r.rowCount||0;}

  async getTracker(systemName,ticker){const r=await this.pool.query('select * from sag_trackers where system_name=$1 and ticker=$2',[systemName,ticker]);return r.rows[0]||null;}
  async upsertTracker(systemName,q,history,conceptsFired=[],phase='tracking'){const now=Date.now();await this.pool.query(`insert into sag_trackers(system_name,ticker,market_title,event_ticker,series_ticker,price_history,concepts_fired,first_seen_ms,last_scan_ms,scan_count,trade_count,yes_bid_cents,yes_ask_cents,volume_24h,game_start_time_ms,game_clock_state,close_time_ms,live_status,phase) values($1,$2,$3,$4,$5,$6,$7,$8,$8,1,$9,$10,$11,$12,$13,$14,$15,$16,$17) on conflict(system_name,ticker) do update set market_title=excluded.market_title,event_ticker=excluded.event_ticker,series_ticker=excluded.series_ticker,price_history=excluded.price_history,concepts_fired=excluded.concepts_fired,last_scan_ms=excluded.last_scan_ms,scan_count=sag_trackers.scan_count+1,trade_count=excluded.trade_count,yes_bid_cents=excluded.yes_bid_cents,yes_ask_cents=excluded.yes_ask_cents,volume_24h=excluded.volume_24h,game_start_time_ms=excluded.game_start_time_ms,game_clock_state=excluded.game_clock_state,close_time_ms=excluded.close_time_ms,live_status=excluded.live_status,phase=excluded.phase`,[systemName,q.ticker,q.title,q.eventTicker,q.seriesTicker,JSON.stringify(history),JSON.stringify(conceptsFired),now,q.recentTrades||0,q.yesBid||0,q.yesAsk||0,q.volume24h||0,q.gameStartTimeMs||null,JSON.stringify(durableGameClockState(q.gameClockState,q.eventTicker||q.ticker)||{}),q.closeTimeMs||null,q.liveStatus||q.status||null,phase]);}
  async upsertTrackers(systemName, rows=[]){
    if(!rows.length)return 0;
    const client=await this.pool.connect();
    try{
      await client.query('BEGIN');
      for(const row of rows){
        const {q,history,conceptsFired,phase}=row;
        await client.query(`insert into sag_trackers(system_name,ticker,market_title,event_ticker,series_ticker,price_history,concepts_fired,first_seen_ms,last_scan_ms,scan_count,trade_count,yes_bid_cents,yes_ask_cents,volume_24h,game_start_time_ms,game_clock_state,close_time_ms,live_status,phase) values($1,$2,$3,$4,$5,$6,$7,$8,$8,1,$9,$10,$11,$12,$13,$14,$15,$16,$17) on conflict(system_name,ticker) do update set market_title=excluded.market_title,event_ticker=excluded.event_ticker,series_ticker=excluded.series_ticker,price_history=excluded.price_history,concepts_fired=excluded.concepts_fired,last_scan_ms=excluded.last_scan_ms,scan_count=sag_trackers.scan_count+1,trade_count=excluded.trade_count,yes_bid_cents=excluded.yes_bid_cents,yes_ask_cents=excluded.yes_ask_cents,volume_24h=excluded.volume_24h,game_start_time_ms=excluded.game_start_time_ms,game_clock_state=excluded.game_clock_state,close_time_ms=excluded.close_time_ms,live_status=excluded.live_status,phase=excluded.phase`,
          [systemName,q.ticker,q.title,q.eventTicker,q.seriesTicker,JSON.stringify(history),JSON.stringify(conceptsFired||[]),Date.now(),q.recentTrades||0,q.yesBid||0,q.yesAsk||0,q.volume24h||0,q.gameStartTimeMs||null,JSON.stringify(durableGameClockState(q.gameClockState,q.eventTicker||q.ticker)||{}),q.closeTimeMs||null,q.liveStatus||q.status||null,phase]);
      }
      await client.query('COMMIT');
      return rows.length;
    }catch(error){try{await client.query('ROLLBACK');}catch{} throw error;}
    finally{client.release();}
  }

  async trackers(systemName,limit=500){const r=await this.pool.query('select * from sag_trackers where system_name=$1 order by last_scan_ms desc limit $2',[systemName,limit]);return r.rows;}
  async trackerHistoryRows(systemName,limit=100){const lim=Math.max(1,Math.min(200,Math.floor(Number(limit)||100)));const r=await this.pool.query('select ticker,price_history,last_scan_ms from sag_trackers where system_name=$1 order by last_scan_ms desc limit $2',[String(systemName),lim]);return r.rows;}
  async trackerDashboardRows(systemName,limit=150){const lim=Math.max(1,Math.min(500,Math.floor(Number(limit)||150)));const r=await this.pool.query('select system_name,ticker,market_title,event_ticker,series_ticker,first_seen_ms,last_scan_ms,scan_count,trade_count,yes_bid_cents,yes_ask_cents,volume_24h,game_start_time_ms,close_time_ms,live_status,phase from sag_trackers where system_name=$1 order by last_scan_ms desc limit $2',[String(systemName),lim]);return r.rows;}
  async trackerSummary(systemName){const r=await this.pool.query(`select count(*)::int as tracked,count(*) filter(where phase='hot')::int as hot,count(*) filter(where phase='about_to_enter')::int as about_to_enter,count(*) filter(where phase='entered')::int as entered,count(*) filter(where phase='recovery')::int as recovery from sag_trackers where system_name=$1`,[String(systemName)]);const x=r.rows[0]||{};return{tracked:Number(x.tracked||0),hot:Number(x.hot||0),aboutToEnter:Number(x.about_to_enter||0),entered:Number(x.entered||0),recovery:Number(x.recovery||0)};}
  async deleteStaleTrackers(systemName,keepTickers=[]){if(!keepTickers.length){await this.pool.query('delete from sag_trackers where system_name=$1',[systemName]);return;}await this.pool.query('delete from sag_trackers where system_name=$1 and not (ticker = any($2::text[]))',[systemName,keepTickers]);}
  async clearTrackers(systemName){await this.pool.query('delete from sag_trackers where system_name=$1',[systemName]);}

  async commitSimulationReset(request){return commitSimulationReset(this.pool,request);}
  async reconcileSimulationReset(request){return reconcileSimulationReset(this.pool,request);}

  async gameClockStates(systemName,eventTickers=[]){
    const events=[...new Set((eventTickers||[]).map(String).filter(Boolean))];
    if(!events.length)return new Map();
    const r=await this.pool.query('select event_ticker,state,last_updated_ms from sag_game_clock_authority where system_name=$1 and event_ticker = any($2::text[])',[systemName,events]);
    return new Map(r.rows.map(x=>[x.event_ticker,restoreGameClockState(x.state,x.event_ticker)]));
  }
  async metadataIdentityKnowledge(systemName,tickers=[]){
    const exact=[...new Set((tickers||[]).map(String).filter(Boolean))];
    if(!exact.length)return [];
    // One scoped batch for the selected observation set. Receipts under a new
    // event retire the old ticker binding denial without copying sporting proof.
    const result=await this.pool.query(`select event_ticker,state from sag_game_clock_authority
      where system_name=$1 and (
        (state->>'phase'='CONFLICT' and coalesce(state->'clockConflict'->'metadataTickers','[]'::jsonb) ?| $2::text[])
        or exists(select 1 from jsonb_array_elements(case when jsonb_typeof(state->'conflictResolution'->'marketIdentity')='array' then state->'conflictResolution'->'marketIdentity' else '[]'::jsonb end) p where p->>'ticker'=any($2::text[]))
        or exists(select 1 from jsonb_array_elements(case when jsonb_typeof(state->'metadataIdentityResolutions')='array' then state->'metadataIdentityResolutions' else '[]'::jsonb end) p where p->>'ticker'=any($2::text[])))
      order by last_updated_ms desc,event_ticker`,[String(systemName),exact]);
    return result.rows.map(row=>restoreGameClockState(row.state,row.event_ticker)).filter(Boolean);
  }
  async upsertGameClockState(systemName,eventTicker,state){
    if(!eventTicker)return {written:false,state:null};
    state=durableGameClockState(state,eventTicker);
    const checkedAtMs=Number(state?.lastCheckedAtMs||0);
    if(String(state?.eventTicker||'')!==String(eventTicker)||!Number.isSafeInteger(checkedAtMs)||checkedAtMs<=0)
      throw new Error('game_clock_persistence_invalid_state');
    let incoming=canonicalJson(state);
    // Use the same structural/provenance normalization as runtime authority.
    // A raw legacy pregame flag or malformed interval must not create a higher
    // SQL source version than the runtime recognizes. Optimistic equality
    // fences concurrent writers without holding a transaction across work.
    for(let attempt=0;attempt<4;attempt++){
      const read=await this.pool.query('select state from sag_game_clock_authority where system_name=$1 and event_ticker=$2',[systemName,eventTicker]);
      const raw=read.rows[0]?.state??null,prior=restoreGameClockState(raw,eventTicker);
      const selected=latestSameEventClockState(eventTicker,prior,state);
      if(prior&&canonicalJson(selected)!==incoming){
        // Independent clock workers may observe different unresolved causes.
        // The canonical union is new denial knowledge, not a rejected input.
        // Persist that union with the same optimistic row fence so neither
        // worker can erase an unresolved exact-identity requirement.
        if(selected?.phase==='CONFLICT'
          &&canonicalJson(selected)!==canonicalJson(prior)){
          state=durableGameClockState(selected,eventTicker);incoming=canonicalJson(state);
        }else return {written:false,state:prior};
      }
      const result=await this.pool.query(`insert into sag_game_clock_authority(system_name,event_ticker,state,last_updated_ms)
        values($1,$2,$3,$4) on conflict(system_name,event_ticker) do update
        set state=excluded.state,last_updated_ms=excluded.last_updated_ms
        where sag_game_clock_authority.state is not distinct from $5::jsonb
        returning state`,[systemName,eventTicker,state,Date.now(),raw]);
      if(result.rowCount)return {written:true,state:restoreGameClockState(result.rows[0].state,eventTicker)};
    }
    // A quiet event may never be resolved again. After repeated optimistic
    // races, make new negative sporting knowledge durable under a short lock
    // on this event only. No provider I/O or runtime-settings lock is involved.
    if(['FINAL','CONFLICT'].includes(state.phase)){
      const client=await this.pool.connect();let inTx=false;
      try{
        await client.query('BEGIN');inTx=true;
        await client.query("set local lock_timeout='1500ms'");
        await client.query("set local statement_timeout='5000ms'");
        // Handle a concurrently inserted or pruned row before selecting. The
        // false UPDATE predicate locks a conflict row without writing it, so
        // a retention prune cannot remove it between here and FOR UPDATE.
        const created=await client.query(`insert into sag_game_clock_authority(system_name,event_ticker,state,last_updated_ms)
          values($1,$2,$3,$4) on conflict(system_name,event_ticker) do update
          set state=sag_game_clock_authority.state where false returning state`,
        [systemName,eventTicker,state,Date.now()]);
        let result;
        if(created.rowCount)result={written:true,state:restoreGameClockState(created.rows[0].state,eventTicker)};
        else{
          const locked=await client.query('select state from sag_game_clock_authority where system_name=$1 and event_ticker=$2 for update',[systemName,eventTicker]);
          const prior=restoreGameClockState(locked.rows[0]?.state,eventTicker);
          const selected=latestSameEventClockState(eventTicker,prior,state);
          if(prior&&canonicalJson(selected)!==incoming){
            if(selected?.phase==='CONFLICT'
              &&canonicalJson(selected)!==canonicalJson(prior)){
              state=durableGameClockState(selected,eventTicker);incoming=canonicalJson(state);
            }else result={written:false,state:prior};
          }
          if(!result){
            const written=await client.query('update sag_game_clock_authority set state=$3,last_updated_ms=$4 where system_name=$1 and event_ticker=$2 returning state',
              [systemName,eventTicker,state,Date.now()]);
            if(written.rowCount!==1)throw new Error('game_clock_negative_persistence_row_missing');
            result={written:true,state:restoreGameClockState(written.rows[0].state,eventTicker)};
          }
        }
        await client.query('COMMIT');inTx=false;return result;
      }catch(error){
        if(inTx)try{await client.query('ROLLBACK');inTx=false;}catch{}
        throw error;
      }finally{client.release(inTx?new Error('game_clock_negative_persistence_incomplete'):undefined);}
    }
    // Bounded positive-proof contention is a wait, never permission to
    // publish stale proof. Its normal future refresh can retry persistence.
    const current=await this.pool.query('select state from sag_game_clock_authority where system_name=$1 and event_ticker=$2',[systemName,eventTicker]);
    return {written:false,state:restoreGameClockState(current.rows[0]?.state,eventTicker)};
  }
  async pruneGameClockStates(systemName,beforeMs){await this.pool.query('delete from sag_game_clock_authority where system_name=$1 and last_updated_ms<$2',[systemName,Number(beforeMs)||0]);}

  async createRecoveryObservation(o){await this.pool.query(`insert into sag_recovery_observations_v2(id,system_name,original_entry_id,ticker,concept_name,sport,entry_price_cents,exit_price_cents,drop_cents,game_minutes_at_entry,exit_at_ms,prices,trough_cents,rebound_cents,recovered,recovery_at_ms,time_to_recover_ms,tracking_complete,settled,final_result,updated_at_ms) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21) on conflict(id) do nothing`,[o.id,o.systemName,o.originalEntryId,o.ticker,o.conceptName,o.sport,Math.round(n(o.entryPriceCents)),Math.round(n(o.exitPriceCents)),Math.round(n(o.dropCents)),o.gameMinutesAtEntry||0,o.exitAtMs,JSON.stringify(o.prices||[]),Math.round(n(o.troughCents)),Math.round(n(o.reboundCents)),Boolean(o.recovered),o.recoveryAtMs||null,o.timeToRecoverMs||0,Boolean(o.trackingComplete),Boolean(o.settled),o.finalResult||null,o.updatedAtMs||Date.now()]);}
  async recoveryObservations(systemName,{complete=null,limit=5000}={}){const cond=complete===null?'':'and tracking_complete=$3';const args=complete===null?[systemName,limit]:[systemName,limit,complete];const r=await this.pool.query(`select * from sag_recovery_observations_v2 where system_name=$1 ${cond} order by updated_at_ms desc,id limit $2`,args);return r.rows;}
  async recoveryObservationByOriginalEntryId(systemName,originalEntryId){const r=await this.pool.query('select id,original_entry_id,tracking_complete,updated_at_ms from sag_recovery_observations_v2 where system_name=$1 and original_entry_id=$2 order by updated_at_ms desc limit 1',[systemName,originalEntryId]);return r.rows[0]||null;}
  async recoveryTrackingCount(systemName){const r=await this.pool.query('select count(*)::int as count from sag_recovery_observations_v2 where system_name=$1 and tracking_complete=false',[systemName]);return Number(r.rows[0]?.count||0);}
  async updateRecoveryObservation(id,patch){const col={prices:'prices',troughCents:'trough_cents',reboundCents:'rebound_cents',recovered:'recovered',recoveryAtMs:'recovery_at_ms',timeToRecoverMs:'time_to_recover_ms',trackingComplete:'tracking_complete',settled:'settled',finalResult:'final_result',updatedAtMs:'updated_at_ms'};const sets=[],vals=[];for(const[k,v]of Object.entries(patch))if(col[k]){vals.push(k==='prices'?JSON.stringify(v):v);sets.push(`${col[k]}=$${vals.length}`);}if(!sets.length)return;vals.push(id);await this.pool.query(`update sag_recovery_observations_v2 set ${sets.join(',')} where id=$${vals.length}`,vals);}
  async upsertPattern(p){await this.pool.query(`insert into sag_recovery_patterns(system_name,pattern_key,sport,entry_price_band,drop_bucket,game_minutes_bucket,trough_bucket,total_observations,recovered_count,recovery_rate,avg_trough_cents,avg_rebound_cents,avg_time_to_recover_ms,confidence_level,enabled,updated_at_ms) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,true,$15) on conflict(system_name,pattern_key) do update set total_observations=excluded.total_observations,recovered_count=excluded.recovered_count,recovery_rate=excluded.recovery_rate,avg_trough_cents=excluded.avg_trough_cents,avg_rebound_cents=excluded.avg_rebound_cents,avg_time_to_recover_ms=excluded.avg_time_to_recover_ms,confidence_level=excluded.confidence_level,updated_at_ms=excluded.updated_at_ms`,[p.systemName,p.patternKey,p.sport,p.entryBand,p.dropBucket,p.gameBucket,p.troughBucket,p.total,p.recovered,p.rate,p.avgTrough,p.avgRebound,p.avgTime,p.confidence,Date.now()]);}
  async patterns(systemName){const r=await this.pool.query('select * from sag_recovery_patterns where system_name=$1 order by total_observations desc,updated_at_ms desc',[systemName]);return r.rows;}

  async createStopGuardRecoveryEpisode(o){
    const key=[o.systemName,o.originalEntryId,o.triggerStage];
    const r=await this.pool.query(`insert into sag_stop_guard_recovery_v1(
      id,system_name,original_entry_id,trigger_stage,ticker,mode,concept_name,source_feeder,sport,entry_price_cents,trigger_price_cents,
      trigger_drop_cents,trigger_loss_cents,danger_line_cents,game_minutes_at_entry,crash_bucket,original_count,tracked_count,entry_fee_cents,base_realized_pnl_cents,trigger_at_ms,
      tracking_complete,recovered,recovery_at_ms,coverage_kind,state,updated_at_ms
    ) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27)
    on conflict(system_name,original_entry_id,trigger_stage) do nothing returning coverage_kind`,[
      o.id,o.systemName,o.originalEntryId,o.triggerStage,o.ticker,o.mode,o.conceptName,o.sourceFeeder||null,o.sport||'Unknown',
      Math.round(n(o.entryPriceCents)),Math.round(n(o.triggerPriceCents)),Math.round(n(o.triggerDropCents)),Number(o.triggerLossCents||0),Math.round(n(o.dangerLineCents)),
      Number(o.gameMinutesAtEntry||0),o.crashBucket||'UNKNOWN',Number(o.originalCount||0),Number(o.trackedCount||0),Number(o.entryFeeCents||0),Number(o.baseRealizedPnlCents||0),Number(o.triggerAtMs||Date.now()),
      Boolean(o.trackingComplete),Boolean(o.recovered),o.recoveryAtMs||null,o.coverageKind||'causal_from_trigger',o.state||{},Number(o.updatedAtMs||Date.now()),
    ]);
    if(r.rows?.[0])return r.rows[0];
    const existing=await this.pool.query('select coverage_kind from sag_stop_guard_recovery_v1 where system_name=$1 and original_entry_id=$2 and trigger_stage=$3',key);
    return existing.rows?.[0]||null;
  }
  async stopGuardRecoveryEpisodes(systemName,{complete=null,triggerStage=null,mode=null,ticker=null,coverageKind=null,decisionEligibleOnly=false,limit=5000,oldestFirst=false,excludeIds=[]}={}){
    const where=['system_name=$1'];const args=[systemName];
    if(complete!==null){args.push(Boolean(complete));where.push(`tracking_complete=$${args.length}`);}
    if(triggerStage){args.push(String(triggerStage));where.push(`trigger_stage=$${args.length}`);}
    if(mode){args.push(String(mode));where.push(`mode=$${args.length}`);}
    if(ticker){args.push(String(ticker));where.push(`ticker=$${args.length}`);}
    if(coverageKind){args.push(String(coverageKind));where.push(`coverage_kind=$${args.length}`);}
    // Filter eligibility before LIMIT, not in the caller after truncation.
    if(decisionEligibleOnly===true)where.push("state->'decisionEvidenceEligible' = 'true'::jsonb");
    const excluded=Array.isArray(excludeIds)?[...new Set(excludeIds.map(String))].slice(0,8256):[];
    if(excluded.length){args.push(excluded);where.push(`not(id=any($${args.length}::text[]))`);}
    args.push(Math.max(1,Math.min(20000,Math.floor(Number(limit)||5000))));
    const order=oldestFirst===true?'asc':'desc';
    const r=await this.pool.query(`select * from sag_stop_guard_recovery_v1 where ${where.join(' and ')} order by updated_at_ms ${order},id limit $${args.length}`,args);
    return r.rows;
  }
  async updateStopGuardRecoveryEpisode(id,patch,expected){
    // Compare the entire prior evidence revision in one native statement.
    // An equal-millisecond competing writer or completed episode is fenced.
    if(!expected?.systemName||expected.triggerAtMs==null||expected.updatedAtMs==null||expected.state==null)throw Error('sgrl_expected_revision_required');
    const col={trackingComplete:'tracking_complete',recovered:'recovered',recoveryAtMs:'recovery_at_ms',state:'state',updatedAtMs:'updated_at_ms'};
    const sets=[],vals=[];
    for(const[k,v]of Object.entries(patch||{}))if(col[k]){vals.push(v);sets.push(`${col[k]}=$${vals.length}`);}
    if(!sets.length)return false;
    const pos=vals.length;vals.push(id,expected.systemName,expected.triggerAtMs,expected.updatedAtMs,JSON.stringify(expected.state));
    const r=await this.pool.query(`update sag_stop_guard_recovery_v1 set ${sets.join(',')} where id=$${pos+1} and system_name=$${pos+2} and trigger_at_ms=$${pos+3} and updated_at_ms=$${pos+4} and state is not distinct from $${pos+5}::jsonb and tracking_complete=false`,vals);
    return r.rowCount===1;
  }

  async stopGuardProfiles(systemName,{triggerStage=null,mode=null,profileKeys=null}={}){
    const revision=STOP_GUARD_RECOVERY_LEARNING.decisionPolicyRevision;
    // Decision readers consume only the latest coherently published namespace.
    // Old per-stage rows and an orphaned/unpublished current row cannot become
    // a learned decision. Absence of a published sample means cold start, not
    // a capital-admission veto. Raw history stays in the research tables.
    const where=['p.system_name=$1','p.mode=$2','u.policy_revision=$3',"left(p.profile_key,length($3)+1)=$3||'|'","p.updated_at_ms=(u.summary->>'cutoffMs')::bigint"];
    const args=[systemName,STOP_GUARD_RECOVERY_LEARNING.decisionEvidenceMode,revision];
    if(mode&&mode!==args[1])return [];
    if(triggerStage){args.push(String(triggerStage));where.push(`p.trigger_stage=$${args.length}`);}
    const keys=Array.isArray(profileKeys)?[...new Set(profileKeys.map(String).filter(k=>k.startsWith(revision+'|')))]:[];
    if(Array.isArray(profileKeys)&&!keys.length)return [];
    if(keys.length){args.push(keys);where.push(`p.profile_key = any($${args.length}::text[])`);}
    const r=await this.pool.query(`select p.*,u.source_generation as source_generation,u.summary->>'corpusHash' as corpus_hash
      from sag_stop_guard_profiles_v1 p join sag_stop_guard_publications_v1 u
      on u.system_name=p.system_name and u.mode=p.mode where ${where.join(' and ')}
      order by p.total_observations desc,p.updated_at_ms desc`,args);
    return r.rows;
  }
  async stopGuardRecoverySummary(systemName,decisionMode='SIMULATION'){
    const r=await this.pool.query(`select
      count(*)::int as tracked,
      count(*) filter(where tracking_complete)::int as complete,
      count(*) filter(where tracking_complete and recovered)::int as recovered,
      count(*) filter(where coverage_kind='causal_from_trigger')::int as causal_from_trigger,
      count(*) filter(where coverage_kind='partial_from_upgrade')::int as partial_from_upgrade,
      count(*) filter(where mode=$2 and coverage_kind='causal_from_trigger' and tracking_complete and state->'decisionEvidenceEligible' = 'true'::jsonb)::int as decision_eligible_complete,
      count(*) filter(where mode=$2 and coverage_kind='causal_from_trigger' and tracking_complete and recovered and state->'decisionEvidenceEligible' = 'true'::jsonb)::int as decision_eligible_recovered
      from sag_stop_guard_recovery_v1 where system_name=$1`,[systemName,String(decisionMode)]);
    const publication=await this.pool.query(`select source_generation,summary,published_at_ms from sag_stop_guard_publications_v1
      where system_name=$1 and mode=$2 and policy_revision=$3`,[systemName,String(decisionMode),STOP_GUARD_RECOVERY_LEARNING.decisionPolicyRevision]);
    const p=publication.rows[0]||null;
    return {...(r.rows[0]||{}),published_observations:p?.summary?.observations??0,published_recovered:p?.summary?.recovered??0,publication:p};
  }
  // A5 corpus publication: one immutable source snapshot and one transaction
  // for both stages. A concurrent completed-evidence correction forces a
  // serialization rollback instead of publishing under a newer generation.
  // No financial entry or broker writes occur here.
  async rebuildStopGuardDecisionCorpus(systemName,mode,revision,compile){
    if(typeof systemName!=='string'||!systemName||mode!==STOP_GUARD_RECOVERY_LEARNING.decisionEvidenceMode
      ||revision!==STOP_GUARD_RECOVERY_LEARNING.decisionPolicyRevision||typeof compile!=='function')throw Error('sgrl_publication_scope_invalid');
    const client=await this.pool.connect();
    try{
      await client.query('begin isolation level repeatable read');
      await client.query("select pg_advisory_xact_lock(hashtextextended(current_schema()||':SGRL-DECISION:'||$1,0))",[systemName]);
      const generation=await this.researchInputGeneration(systemName,'stop_guard',client);
      const readPage=async({cursor=null,limit=256}={})=>{
        const args=[systemName,mode];let after='';
        if(cursor){args.push(cursor.updatedAtMs,cursor.id);after=`and (updated_at_ms<$3::bigint or (updated_at_ms=$3::bigint and id collate "C">$4::text collate "C"))`;}
        args.push(Math.max(1,Math.min(256,Math.floor(Number(limit)||256))));
        const r=await client.query(`select * from sag_stop_guard_recovery_v1 where system_name=$1 and mode=$2 and tracking_complete=true
          and coverage_kind='causal_from_trigger' and state->'decisionEvidenceEligible'='true'::jsonb
          and state->'causalTrainingCandidate'='true'::jsonb and state->>'causalEvidenceRevision'='SGRL1-CAUSAL-A2'
          and state#>>'{economicBasis,version}'='SGRL1-EXACT-ECONOMICS-A3' ${after}
          order by updated_at_ms desc,id collate "C" asc limit $${args.length}`,args);
        return r.rows;
      };
      const result=await compile(readPage,Date.now()),summary=result?.summary,byStage=result?.byStage;
      if(summary?.policyRevision!==revision||!byStage||!Number.isSafeInteger(summary.observations)||summary.observations<0
        ||summary.observations>STOP_GUARD_RECOVERY_LEARNING.maximumEpisodes||!Number.isSafeInteger(summary.recovered)||summary.recovered<0||summary.recovered>summary.observations
        ||typeof summary.corpusHash!=='string'||!/^[0-9a-f]{64}$/.test(summary.corpusHash))throw Error('sgrl_compiled_publication_invalid');
      // Acquire generation fences after the read/compile work. Under RR a
      // concurrent insert/update of either generation row causes serialization
      // failure; no partial profile replacement can become visible.
      await client.query("insert into sag_research_input_generations_v1(system_name,family,generation) values($1,'stop_guard',0) on conflict do nothing",[systemName]);
      const epoch=await client.query("select policy_version,generation::text as epoch from sag_research_input_epochs_v1 where family='stop_guard' for share");
      const gen=await client.query("select generation::text as generation from sag_research_input_generations_v1 where system_name=$1 and family='stop_guard' for share",[systemName]);
      if(epoch.rows.length!==1||gen.rows.length!==1||`${epoch.rows[0].policy_version}:${epoch.rows[0].epoch}:${gen.rows[0].generation}`!==generation)throw Error('sgrl_publication_generation_changed');
      const prefix=revision+'|';
      // Preserve old raw evidence and derived namespaces for explicit rollback;
      // the new reader asks only for the current versioned keys.
      await client.query('delete from sag_stop_guard_profiles_v1 where system_name=$1 and mode=$2 and left(profile_key,length($3))=$3',[systemName,mode,prefix]);
      let inserted=0;
      for(const stage of ['SLW1','USG1']){
        const profiles=byStage[stage];if(!Array.isArray(profiles))throw Error('sgrl_publication_stage_missing');
        for(let i=0;i<profiles.length;i+=500){
          const batch=profiles.slice(i,i+500);
          if(batch.some(p=>typeof p.profileKey!=='string'||!p.profileKey.startsWith(prefix)||!Number.isSafeInteger(p.totalObservations)||p.totalObservations<1||p.totalObservations>summary.observations
            ||!Number.isSafeInteger(p.recoveredCount)||p.recoveredCount<0||p.recoveredCount>p.totalObservations))throw Error('sgrl_publication_profile_invalid');
          const insertedRows=await client.query(`insert into sag_stop_guard_profiles_v1(system_name,trigger_stage,mode,profile_key,specificity,concept_name,source_feeder,sport,entry_band,drop_bucket,game_bucket,crash_bucket,total_observations,recovered_count,avg_time_to_recover_ms,confidence_level,updated_at_ms)
            select $1,$2,$3,p."profileKey",p.specificity,p."conceptName",p."sourceFeeder",p.sport,p."entryBand",p."dropBucket",p."gameBucket",p."crashBucket",p."totalObservations",p."recoveredCount",p."avgTimeToRecoverMs",p."confidenceLevel",p."updatedAtMs"
            from jsonb_to_recordset($4::jsonb) as p("profileKey" text,specificity text,"conceptName" text,"sourceFeeder" text,sport text,"entryBand" text,"dropBucket" text,"gameBucket" text,"crashBucket" text,"totalObservations" int,"recoveredCount" int,"avgTimeToRecoverMs" bigint,"confidenceLevel" text,"updatedAtMs" bigint)`,[systemName,stage,mode,JSON.stringify(batch)]);
          if(insertedRows.rowCount!==batch.length)throw Error('sgrl_publication_insert_count_mismatch');inserted+=batch.length;
        }
      }
      if(inserted!==summary.profiles)throw Error('sgrl_publication_profile_count_mismatch');
      await client.query(`insert into sag_stop_guard_publications_v1(system_name,mode,policy_revision,source_generation,summary,published_at_ms)
        values($1,$2,$3,$4,$5::jsonb,$6) on conflict(system_name,mode,policy_revision) do update set source_generation=excluded.source_generation,summary=excluded.summary,published_at_ms=excluded.published_at_ms`,
        [systemName,mode,revision,generation,JSON.stringify(summary),Date.now()]);
      await client.query('commit');return {...summary,sourceGeneration:generation};
    }catch(error){await client.query('rollback').catch(()=>{});throw error;}finally{client.release();}
  }

  async replaceStopGuardProfiles(systemName,triggerStage,mode,profiles=[]){
    const prefix=STOP_GUARD_RECOVERY_LEARNING.decisionPolicyRevision+'|';
    if(profiles.some(p=>String(p.profileKey||'').startsWith(prefix)))throw Error('sgrl_atomic_publication_required');
    const client=await this.pool.connect();
    try{
      await client.query('begin');
      await client.query('delete from sag_stop_guard_profiles_v1 where system_name=$1 and trigger_stage=$2 and mode=$3 and left(profile_key,length($4))<>$4',[systemName,triggerStage,mode,prefix]);
      for(const p of profiles){
        await client.query(`insert into sag_stop_guard_profiles_v1(
          system_name,trigger_stage,mode,profile_key,specificity,concept_name,source_feeder,sport,entry_band,drop_bucket,game_bucket,crash_bucket,
          total_observations,recovered_count,avg_time_to_recover_ms,confidence_level,updated_at_ms
        ) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)`,[
          systemName,triggerStage,mode,p.profileKey,p.specificity,p.conceptName||null,p.sourceFeeder||null,p.sport||null,p.entryBand||null,
          p.dropBucket||null,p.gameBucket||null,p.crashBucket||null,Number(p.totalObservations||0),Number(p.recoveredCount||0),
          Number(p.avgTimeToRecoverMs||0),p.confidenceLevel||'low',Number(p.updatedAtMs||Date.now()),
        ]);
      }
      await client.query('commit');
    }catch(e){await client.query('rollback').catch(()=>{});throw e;}finally{client.release();}
  }

  async crashMarketStates(systemName,{limit=5000}={}){
    const lim=Math.max(1,Math.min(10000,Math.floor(Number(limit)||5000)));
    const r=await this.pool.query('select system_name,ticker,event_ticker,market_title,sport,episode_count,state,updated_at_ms from sag_crash_market_state_v1 where system_name=$1 order by updated_at_ms desc limit $2',[systemName,lim]);
    return r.rows;
  }
  async upsertCrashMarketState(o){
    await this.runLowPriorityPersistence(()=>this.pool.query(`insert into sag_crash_market_state_v1(system_name,ticker,event_ticker,market_title,sport,episode_count,state,updated_at_ms) values($1,$2,$3,$4,$5,$6,$7,$8) on conflict(system_name,ticker) do update set event_ticker=excluded.event_ticker,market_title=excluded.market_title,sport=excluded.sport,episode_count=excluded.episode_count,state=excluded.state,updated_at_ms=excluded.updated_at_ms where excluded.updated_at_ms>=sag_crash_market_state_v1.updated_at_ms`,[o.systemName,o.ticker,o.eventTicker||null,o.marketTitle||'',o.sport||'Unknown',Number(o.episodeCount||0),o.state||{},Number(o.updatedAtMs||Date.now())]));
  }
  async upsertCrashEpisode(e){
    await this.runLowPriorityPersistence(()=>this.pool.query(`insert into sag_crash_episodes_v1(id,system_name,ticker,event_ticker,episode_index,sport,market_title,state,pre_crash_peak_cents,trough_cents,crash_depth_cents,crash_started_at_ms,trough_at_ms,rebound_confirmed_at_ms,reset_at_ms,stable_observations,upward_ticks,rebound_cents,reclaim_rate,final_result,updated_at_ms) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21) on conflict(id) do update set state=excluded.state,trough_cents=excluded.trough_cents,crash_depth_cents=excluded.crash_depth_cents,trough_at_ms=excluded.trough_at_ms,rebound_confirmed_at_ms=excluded.rebound_confirmed_at_ms,reset_at_ms=excluded.reset_at_ms,stable_observations=excluded.stable_observations,upward_ticks=excluded.upward_ticks,rebound_cents=excluded.rebound_cents,reclaim_rate=excluded.reclaim_rate,final_result=excluded.final_result,updated_at_ms=excluded.updated_at_ms where excluded.updated_at_ms>=sag_crash_episodes_v1.updated_at_ms`,[e.id,e.systemName,e.ticker,e.eventTicker||null,Number(e.episodeIndex||0),e.sport||'Unknown',e.marketTitle||'',e.state||'CRASHING',crashEpisodePrice(e,'preCrashPeakCents'),crashEpisodePrice(e,'troughCents'),crashEpisodePrice(e,'crashDepthCents'),Number(e.crashStartedAtMs||0),Number(e.troughAtMs||0),e.reboundConfirmedAtMs||null,e.resetAtMs||null,Number(e.stableObservations||0),Number(e.upwardTicks||0),crashEpisodePrice(e,'reboundCents'),Number(e.reclaimRate||0),e.finalResult||null,Number(e.updatedAtMs||Date.now())]));
  }
  async crashEpisodes(systemName,{limit=500,ticker=null}={}){
    const lim=Math.max(1,Math.min(5000,Math.floor(Number(limit)||500)));
    if(ticker){const r=await this.pool.query('select * from sag_crash_episodes_v1 where system_name=$1 and ticker=$2 order by episode_index desc,updated_at_ms desc limit $3',[systemName,ticker,lim]);return r.rows;}
    const r=await this.pool.query('select * from sag_crash_episodes_v1 where system_name=$1 order by updated_at_ms desc limit $2',[systemName,lim]);return r.rows;
  }
  async crashSurvivalHistory(systemName,{limit=5000,ticker=null}={}){
    const lim=Math.max(1,Math.min(5000,Math.floor(Number(limit)||5000)));
    const fields="ticker,sport,crash_depth_cents,episode_index,final_result,dragon_signal->>'signalAskCents' as signal_ask_cents";
    if(ticker){
      const r=await this.pool.query(`select ${fields} from sag_crash_episodes_v1 where system_name=$1 and ticker=$2 and lower(coalesce(final_result,'')) in ('yes','no') order by updated_at_ms desc limit $3`,[String(systemName),String(ticker),lim]);
      return r.rows;
    }
    const r=await this.pool.query(`select ${fields} from sag_crash_episodes_v1 where system_name=$1 and lower(coalesce(final_result,'')) in ('yes','no') order by updated_at_ms desc limit $2`,[String(systemName),lim]);
    return r.rows;
  }
  async finalizeCrashEpisodes(systemName,ticker,finalResult,updatedAtMs=Date.now()){
    await this.pool.query('update sag_crash_episodes_v1 set final_result=$3,updated_at_ms=greatest(updated_at_ms,$4) where system_name=$1 and ticker=$2',[systemName,ticker,finalResult||null,Number(updatedAtMs||Date.now())]);
  }
  async markCrashEpisodeDragonSignal(systemName,episodeId,signal,updatedAtMs=Date.now()){
    await this.pool.query('update sag_crash_episodes_v1 set dragon_signal=$3,updated_at_ms=greatest(updated_at_ms,$4) where system_name=$1 and id=$2',[systemName,episodeId,signal||{},Number(updatedAtMs||Date.now())]);
  }
  async clearCrashMarketStates(systemName){await this.pool.query('delete from sag_crash_market_state_v1 where system_name=$1',[systemName]);}

  async seedSportProfiles(rows){for(const p of rows)await this.pool.query(`insert into sag_sport_profiles_v2(ticker_prefix,detected_sport_name,typical_duration_ms,min_game_minutes_for_hunter,observation_count,confidence_level,source,observed_durations,updated_at_ms) values($1,$2,$3,$4,0,'high','manual','[]'::jsonb,$5) on conflict(ticker_prefix) do nothing`,[p.prefix,p.sportName,p.typicalDurationMs,p.minMinutes,Date.now()]);}
  async ensureSportProfile(p){await this.pool.query(`insert into sag_sport_profiles_v2(ticker_prefix,detected_sport_name,typical_duration_ms,min_game_minutes_for_hunter,observation_count,confidence_level,source,observed_durations,updated_at_ms) values($1,$2,$3,$4,0,$5,$6,'[]'::jsonb,$7) on conflict(ticker_prefix) do nothing`,[p.prefix,p.sportName,p.typicalDurationMs,p.minMinutes,p.confidence||'low',p.source||'deterministic',Date.now()]);}
  async sportProfile(prefix){const r=await this.pool.query('select * from sag_sport_profiles_v2 where ticker_prefix=$1',[prefix]);return r.rows[0]||null;}
  async sportProfiles(){const r=await this.pool.query('select * from sag_sport_profiles_v2 order by detected_sport_name,ticker_prefix');return r.rows;}
  async recordSportDuration(prefix,durationMs){const p=await this.sportProfile(prefix);if(!p)return false;let ds=Array.isArray(p.observed_durations)?p.observed_durations:[];ds=[...ds.map(Number).filter(Number.isFinite),Math.round(durationMs)].slice(-50).sort((a,b)=>a-b);const count=n(p.observation_count)+1;const median=ds.length?ds[Math.floor(ds.length/2)]:n(p.typical_duration_ms);const confidence=count>=15?'high':count>=5?'medium':p.confidence_level;const isManual=p.source==='manual';await this.pool.query('update sag_sport_profiles_v2 set observation_count=$2,observed_durations=$3,typical_duration_ms=$4,min_game_minutes_for_hunter=$5,confidence_level=$6,updated_at_ms=$7 where ticker_prefix=$1',[prefix,count,JSON.stringify(ds),isManual?n(p.typical_duration_ms):median,isManual?n(p.min_game_minutes_for_hunter):Math.max(10,Math.round(median/60000*0.25)),confidence,Date.now()]);return true;}
  async recordSportDurationOnce(systemName,ticker,prefix,durationMs){
    const client=await this.pool.connect();
    try{
      await client.query('begin');
      const inserted=await client.query('insert into sag_sport_duration_events_v1(system_name,ticker,ticker_prefix,duration_ms,recorded_at_ms) values($1,$2,$3,$4,$5) on conflict(system_name,ticker) do nothing returning ticker',[systemName,String(ticker||''),prefix,Math.round(Number(durationMs)||0),Date.now()]);
      if(!inserted.rowCount){await client.query('commit');return false;}
      const r=await client.query('select * from sag_sport_profiles_v2 where ticker_prefix=$1 for update',[prefix]);
      const p=r.rows[0];
      if(!p){await client.query('rollback');return false;}
      let ds=Array.isArray(p.observed_durations)?p.observed_durations:[];ds=[...ds.map(Number).filter(Number.isFinite),Math.round(durationMs)].slice(-50).sort((a,b)=>a-b);
      const count=n(p.observation_count)+1;const median=ds.length?ds[Math.floor(ds.length/2)]:n(p.typical_duration_ms);const confidence=count>=15?'high':count>=5?'medium':p.confidence_level;const isManual=p.source==='manual';
      await client.query('update sag_sport_profiles_v2 set observation_count=$2,observed_durations=$3,typical_duration_ms=$4,min_game_minutes_for_hunter=$5,confidence_level=$6,updated_at_ms=$7 where ticker_prefix=$1',[prefix,count,JSON.stringify(ds),isManual?n(p.typical_duration_ms):median,isManual?n(p.min_game_minutes_for_hunter):Math.max(10,Math.round(median/60000*0.25)),confidence,Date.now()]);
      await client.query('commit');return true;
    }catch(e){await client.query('rollback').catch(()=>{});throw e;}finally{client.release();}
  }

  async upsertProfitEpisode(e){
    const r=await this.pool.query(`insert into sag_profit_episodes_v1(id,system_name,ticker,event_ticker,concept_name,source_feeder,sport,entry_price_cents,original_count,opened_at_ms,closed_at_ms,tracking_complete,state,updated_at_ms)
      values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
      on conflict(id) do update set event_ticker=excluded.event_ticker,concept_name=excluded.concept_name,source_feeder=excluded.source_feeder,sport=excluded.sport,
      entry_price_cents=excluded.entry_price_cents,original_count=excluded.original_count,opened_at_ms=excluded.opened_at_ms,closed_at_ms=excluded.closed_at_ms,
      tracking_complete=excluded.tracking_complete,
      state=case when excluded.state->>'storageRevision'='PLI1-COMPACT-R40' then
        excluded.state
        ||case when sag_profit_episodes_v1.state ? 'observations' then jsonb_build_object('observations',sag_profit_episodes_v1.state->'observations') else '{}'::jsonb end
        ||case when sag_profit_episodes_v1.state ? 'shadow' then jsonb_build_object('shadow',sag_profit_episodes_v1.state->'shadow') else '{}'::jsonb end
        ||case when sag_profit_episodes_v1.state ? 'observations' or sag_profit_episodes_v1.state ? 'shadow' then
          jsonb_build_object('researchCoverage',coalesce(excluded.state->'researchCoverage','{}'::jsonb)
            ||jsonb_build_object('legacyDetailPreservedInDatabase',true,'legacyDetailThroughMs',
              coalesce(sag_profit_episodes_v1.state#>'{researchCoverage,legacyDetailThroughMs}',sag_profit_episodes_v1.state->'lastObservedAtMs')))
          else '{}'::jsonb end
        else excluded.state end,
      updated_at_ms=excluded.updated_at_ms
      where excluded.updated_at_ms>=sag_profit_episodes_v1.updated_at_ms
        and excluded.system_name=sag_profit_episodes_v1.system_name
        and excluded.ticker=sag_profit_episodes_v1.ticker
        and (not sag_profit_episodes_v1.tracking_complete or excluded.tracking_complete)
        and (not sag_profit_episodes_v1.tracking_complete or $15::boolean)
      returning id`,[
      e.id,e.systemName,e.ticker,e.eventTicker||null,e.conceptName,e.sourceFeeder||null,e.sport||'Unknown',Math.round(Number(e.entryPriceCents||0)),Number(e.originalCount||0),
      Number(e.openedAtMs||0),e.closedAtMs==null?null:Number(e.closedAtMs),Boolean(e.trackingComplete),e.state||{},Number(e.updatedAtMs||Date.now()),
      e.allowCompletedCorrection!==false,
    ]);
    return {persisted:r.rowCount>0,...(r.rowCount?{}:{reason:'profit_episode_stale_terminal_or_identity_mismatch'})};
  }
  async profitEpisode(id,{compact=false}={}){const projection=compact===true?PROFIT_EPISODE_COMPACT_PROJECTION:'*';const r=await this.pool.query(`select ${projection} from sag_profit_episodes_v1 where id=$1`,[id]);return r.rows[0]||null;}
  async profitEpisodes(systemName,{complete=null,limit=5000,compact=false}={}){
    const lim=Math.max(1,Math.min(10000,Math.floor(Number(limit)||5000)));
    const projection=compact===true?PROFIT_EPISODE_COMPACT_PROJECTION:'*';
    if(complete===null){const r=await this.pool.query(`select ${projection} from sag_profit_episodes_v1 where system_name=$1 order by updated_at_ms desc limit $2`,[systemName,lim]);return r.rows;}
    const r=await this.pool.query(`select ${projection} from sag_profit_episodes_v1 where system_name=$1 and tracking_complete=$2 order by updated_at_ms desc limit $3`,[systemName,Boolean(complete),lim]);return r.rows;
  }
  async profitProfileEpisodes(systemName,{limit=10000}={}){
    const lim=Math.max(1,Math.min(10000,Math.floor(Number(limit)||10000)));
    const r=await this.pool.query(`select id,concept_name,source_feeder,sport,entry_price_cents,
      jsonb_build_object('version',state->'version','economicPolicyKey',state->'economicPolicyKey','economicMode',state->'economicMode','maxExecutableNetCents',state->'maxExecutableNetCents',
       'postExitMaxExecutableNetCents',state->'postExitMaxExecutableNetCents',
       'postExitMinExecutableNetCents',state->'postExitMinExecutableNetCents',
       'terminalNetCents',state->'terminalNetCents','actualRealizedNetCents',state->'actualRealizedNetCents',
       'oneTickPullbackCount',state->'oneTickPullbackCount','oneTickRecoveryCount',state->'oneTickRecoveryCount') as state
      from sag_profit_episodes_v1 where system_name=$1 and tracking_complete=true order by updated_at_ms desc,id limit $2`,[systemName,lim]);
    this.memoryReadStats||={};this.memoryReadStats.profitProfileRows=r.rows.length;
    return r.rows;
  }

  async athenaEconomicProfitEpisodes(systemName,{limit=20000}={}){
    const lim=Math.max(1,Math.min(20_000,Math.floor(Number(limit)||20_000)));
    const r=await this.pool.query(`select id,entry_price_cents,
      state->>'originalCount' as original_count_state,
      state->>'actualRealizedNetCents' as actual_realized_net_cents,
      state->>'maxExecutableNetCents' as max_executable_net_cents,
      state->>'closeReason' as state_close_reason
      from sag_profit_episodes_v1 where system_name=$1 order by updated_at_ms desc limit $2`,[String(systemName),lim]);
    return r.rows.map((x)=>({id:x.id,entry_price_cents:x.entry_price_cents,original_count:x.original_count_state,state:{originalCount:x.original_count_state,actualRealizedNetCents:x.actual_realized_net_cents,maxExecutableNetCents:x.max_executable_net_cents,closeReason:x.state_close_reason||null}}));
  }
  async upsertProfitProfile(p){
    await this.pool.query(`insert into sag_profit_profiles_v1(system_name,profile_key,specificity,concept_name,source_feeder,sport,entry_band,total_observations,one_tick_pullbacks,one_tick_recoveries,collapse_count,avg_peak_capture_rate,avg_post_exit_regret_rate,recommended_retention_ratio,confidence_level,state,updated_at_ms)
      values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
      on conflict(system_name,profile_key) do update set specificity=excluded.specificity,concept_name=excluded.concept_name,source_feeder=excluded.source_feeder,sport=excluded.sport,entry_band=excluded.entry_band,
      total_observations=excluded.total_observations,one_tick_pullbacks=excluded.one_tick_pullbacks,one_tick_recoveries=excluded.one_tick_recoveries,collapse_count=excluded.collapse_count,
      avg_peak_capture_rate=excluded.avg_peak_capture_rate,avg_post_exit_regret_rate=excluded.avg_post_exit_regret_rate,recommended_retention_ratio=excluded.recommended_retention_ratio,
      confidence_level=excluded.confidence_level,state=excluded.state,updated_at_ms=excluded.updated_at_ms
      where excluded.updated_at_ms>=sag_profit_profiles_v1.updated_at_ms`,[
      p.systemName,p.profileKey,p.specificity,p.conceptName||null,p.sourceFeeder||null,p.sport||null,p.entryBand||null,Number(p.totalObservations||0),Number(p.oneTickPullbacks||0),
      Number(p.oneTickRecoveries||0),Number(p.collapseCount||0),Number(p.avgPeakCaptureRate||0),Number(p.avgPostExitRegretRate||0),Number(p.recommendedRetentionRatio||0),
      p.confidenceLevel||'low',p.state||{},Number(p.updatedAtMs||Date.now()),
    ]);
  }
  async profitProfiles(systemName){const r=await this.pool.query('select * from sag_profit_profiles_v1 where system_name=$1 order by total_observations desc,updated_at_ms desc',[systemName]);return r.rows;}
  async completedProfitEpisodeIds(systemName,{limit=1000}={}){const lim=Math.max(1,Math.min(5000,Math.floor(Number(limit)||1000)));const r=await this.pool.query('select id from sag_profit_episodes_v1 where system_name=$1 and tracking_complete=true order by updated_at_ms desc limit $2',[systemName,lim]);return r.rows.map(x=>String(x.id||'')).filter(Boolean);}

  // R34/ATHENA-B1 authoritative training readers intentionally have no arbitrary
  // 5k/10k LIMIT. Athena compiles the complete mature corpus once, reduces it
  // to bounded categorical profiles, persists the frozen brain, and never
  // rereads raw history on the decision path.
  async athenaCrashEpisodes(systemName){const r=await this.pool.query(`select id,ticker,event_ticker,episode_index,sport,crash_depth_cents,final_result,updated_at_ms from sag_crash_episodes_v1 where system_name=$1 and lower(coalesce(final_result,'')) in ('yes','no') order by ticker,updated_at_ms desc,id`,[systemName]);return r.rows;}
  async athenaCrashSignals(systemName){const r=await this.pool.query(`select e.id,e.ticker,e.event_ticker,e.market_title,e.concept_name,e.source_trade_id,e.entry_config,e.opened_at_ms,e.updated_at_ms,c.final_result from sag_entries e join sag_crash_episodes_v1 c on c.system_name=e.system_name and c.id=e.source_trade_id where e.system_name=$1 and e.concept_name in ('Dragon','Golden Dragon') and lower(coalesce(c.final_result,'')) in ('yes','no') order by e.opened_at_ms,e.id`,[systemName]);return r.rows;}
  async athenaRecoveryObservations(systemName){const r=await this.pool.query(`select id,original_entry_id,ticker,concept_name,sport,entry_price_cents,exit_price_cents,drop_cents,game_minutes_at_entry,recovered,time_to_recover_ms,tracking_complete,updated_at_ms from sag_recovery_observations_v2 where system_name=$1 and tracking_complete=true order by ticker,updated_at_ms desc,id`,[systemName]);return r.rows;}
  async athenaProfitEpisodes(systemName){const r=await this.pool.query(`select id,ticker,event_ticker,concept_name,source_feeder,sport,entry_price_cents,tracking_complete,state,updated_at_ms from sag_profit_episodes_v1 where system_name=$1 and tracking_complete=true order by ticker,updated_at_ms desc,id`,[systemName]);return r.rows;}
  async athenaBrain(systemName,version='ATHENA-B1'){const r=await this.pool.query('select * from sag_athena_brains_v1 where system_name=$1 and brain_version=$2 and active=true',[systemName,version]);return r.rows[0]||null;}
  async saveAthenaBrain(b){const now=Date.now();await this.pool.query(`insert into sag_athena_brains_v1(system_name,brain_version,brain_hash,source_release,training_cutoff_ms,brain,stats,active,created_at_ms,updated_at_ms) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$9) on conflict(system_name,brain_version) do update set brain_hash=excluded.brain_hash,source_release=excluded.source_release,training_cutoff_ms=excluded.training_cutoff_ms,brain=excluded.brain,stats=excluded.stats,active=excluded.active,updated_at_ms=excluded.updated_at_ms`,[b.systemName,b.version,b.brainHash,b.sourceRelease||'',Number(b.trainingCutoffMs||0),b.brain||{},b.stats||{},b.active!==false,now]);}

  async saveFeederSignalIntel(r){
    return this.saveFeederSignalIntelBatch([r]);
  }
  async saveFeederSignalIntelBatch(rows=[]){
    const payload=(Array.isArray(rows)?rows:[]).filter((r)=>r?.feederId).map((r)=>({
      feeder_id:String(r.feederId),system_name:String(r.systemName||''),concept_name:String(r.conceptName||''),ticker:String(r.ticker||''),
      event_ticker:r.eventTicker==null?null:String(r.eventTicker),source_episode_id:r.sourceEpisodeId==null?null:String(r.sourceEpisodeId),
      signal_at_ms:Number(r.signalAtMs||0),coverage_started_at_ms:Number(r.coverageStartedAtMs||r.signalAtMs||Date.now()),state:r.state||{},updated_at_ms:Number(r.updatedAtMs||Date.now()),
    }));
    if(!payload.length)return false;
    // Bound both record count (upstream) and serialized SQL payload size. A
    // mature FSI state can contain hundreds of compact observations, so a
    // count-only batch could otherwise create a multi-megabyte transient JSON
    // allocation and a single oversized PostgreSQL parameter.
    const chunks=[];let current=[],bytes=2;
    for(const row of payload){
      const encoded=JSON.stringify(row),rowBytes=Buffer.byteLength(encoded,'utf8')+(current.length?1:0);
      if(current.length&&bytes+rowBytes>LOW_PRIORITY_DB_PERSISTENCE.maximumBatchBytes){chunks.push(current);current=[];bytes=2;}
      current.push(encoded);bytes+=Buffer.byteLength(encoded,'utf8')+(current.length>1?1:0);
    }
    if(current.length)chunks.push(current);
    const sql=`insert into sag_feeder_signal_intel_v1(feeder_id,system_name,concept_name,ticker,event_ticker,source_episode_id,signal_at_ms,coverage_started_at_ms,state,updated_at_ms)
      select x.feeder_id,x.system_name,x.concept_name,x.ticker,x.event_ticker,x.source_episode_id,x.signal_at_ms,x.coverage_started_at_ms,x.state,x.updated_at_ms
      from jsonb_to_recordset($1::jsonb) as x(feeder_id text,system_name text,concept_name text,ticker text,event_ticker text,source_episode_id text,signal_at_ms bigint,coverage_started_at_ms bigint,state jsonb,updated_at_ms bigint)
      on conflict(feeder_id) do update set concept_name=excluded.concept_name,ticker=excluded.ticker,event_ticker=excluded.event_ticker,source_episode_id=excluded.source_episode_id,
      signal_at_ms=excluded.signal_at_ms,coverage_started_at_ms=least(sag_feeder_signal_intel_v1.coverage_started_at_ms,excluded.coverage_started_at_ms),state=excluded.state,updated_at_ms=excluded.updated_at_ms
      where excluded.updated_at_ms>=sag_feeder_signal_intel_v1.updated_at_ms`;
    for(const chunk of chunks){const payloadJson=`[${chunk.join(',')}]`;await this.runLowPriorityPersistence(()=>this.pool.query(sql,[payloadJson]));}
    return true;
  }
  async feederSignalIntel(systemName,{limit=5000,trackingComplete=null,stripObservations=false}={}){
    const lim=Math.max(1,Math.min(20000,Math.floor(Number(limit)||5000)));
    const completion=trackingComplete===true?" and state->>'trackingComplete'='true'":trackingComplete===false?" and coalesce(state->>'trackingComplete','false')<>'true'":'';
    const stateExpr=stripObservations?"state - 'observations' as state":'state';
    const r=await this.pool.query(`select feeder_id,system_name,concept_name,ticker,event_ticker,source_episode_id,signal_at_ms,coverage_started_at_ms,${stateExpr},updated_at_ms from sag_feeder_signal_intel_v1 where system_name=$1${completion} order by signal_at_ms desc limit $2`,[systemName,lim]);
    return r.rows;
  }

  async insertSnapshot(s){
    await this.pool.query(`insert into sag_snapshots(system_name,created_at_ms,portfolio_value_cents,realized_pnl_cents,unrealized_pnl_cents,
      hunter_realized_pnl_cents,hunter_unrealized_pnl_cents,feeder_realized_pnl_cents,feeder_unrealized_pnl_cents,win_rate,open_count,closed_count,
      reporting_version,reporting_scope,reporting_detail) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
      [s.systemName,s.createdAtMs,s.portfolioValueCents,s.realizedPnlCents,s.unrealizedPnlCents,s.hunterRealizedPnlCents,s.hunterUnrealizedPnlCents,
       s.feederRealizedPnlCents,s.feederUnrealizedPnlCents,s.winRate,s.openCount,s.closedCount,s.reportingVersion||null,s.reportingScope||null,s.reportingDetail||null]);
    await this.pool.query('delete from sag_snapshots where id in (select id from sag_snapshots where system_name=$1 order by created_at_ms desc offset 2500)',[s.systemName]);
  }
  async snapshots(systemName,limit=500){const r=await this.pool.query('select * from sag_snapshots where system_name=$1 order by created_at_ms desc limit $2',[systemName,limit]);return r.rows.reverse();}
  async recordAtomicThunderEvent({eventKey,systemName,hunterId,ticker,eventType,atMs=Date.now(),data={}}={}){
    if(!eventKey||!systemName||!hunterId||!ticker||!eventType)return false;
    const r=await this.pool.query(`insert into sag_atomic_thunder_events_v1(event_key,system_name,hunter_id,ticker,event_type,at_ms,data) values($1,$2,$3,$4,$5,$6,$7) on conflict(event_key) do nothing returning id`,[String(eventKey),String(systemName),String(hunterId),String(ticker),String(eventType),Number(atMs)||Date.now(),data||{}]);
    return r.rowCount>0;
  }
  async atomicThunderStats(systemName){
    // R68/OPI1: aggregate the complete harvest history inside PostgreSQL. The
    // previous dashboard reader hydrated every closed Atomic Thunder row plus
    // its profit-episode JSON on each state refresh, making observability cost
    // grow forever with account history.
    const events=await this.pool.query(`select event_type,count(*)::int as count,max(at_ms)::bigint as last_at_ms from sag_atomic_thunder_events_v1 where system_name=$1 group by event_type`,[systemName]);
    const harvests=await this.pool.query(`with raw as (
      select e.pnl_cents::double precision as actual,e.opened_at_ms,e.closed_at_ms,
        case when coalesce(p.state->>'postExitMinExecutableNetCents','') ~ '^-?[0-9]+([.][0-9]+)?$' then (p.state->>'postExitMinExecutableNetCents')::double precision end as post_min,
        case when coalesce(p.state->>'terminalNetCents','') ~ '^-?[0-9]+([.][0-9]+)?$' then (p.state->>'terminalNetCents')::double precision end as terminal,
        case when coalesce(p.state->>'postExitMaxExecutableNetCents','') ~ '^-?[0-9]+([.][0-9]+)?$' then (p.state->>'postExitMaxExecutableNetCents')::double precision end as post_max,
        coalesce((p.state->>'trackingComplete')::boolean,false) as tracking_complete
      from sag_entries e left join sag_profit_episodes_v1 p on p.id=e.id
      where e.system_name=$1 and e.archived=false and e.status='closed' and e.close_reason='atomic_thunder_cashout'
    ), calc as (
      select *,
        case when post_min is null then terminal when terminal is null then post_min else least(post_min,terminal) end as worst,
        greatest(0,coalesce(post_max,0),coalesce(terminal,0)) as best
      from raw
    ) select count(*)::int as harvest_count,coalesce(sum(actual),0)::double precision as realized_pnl_cents,
      coalesce(sum(greatest(0,closed_at_ms-opened_at_ms)),0)::double precision as total_time_ms,
      coalesce(sum(case when worst is not null and worst<actual then greatest(0,actual-worst) else 0 end),0)::double precision as avoided_loss_cents,
      count(*) filter(where worst is not null and worst<actual and worst<0)::int as losses_avoided,
      coalesce(sum(greatest(0,best-actual)),0)::double precision as forgone_upside_cents,
      count(*) filter(where tracking_complete)::int as research_complete
      from calc`,[systemName]);
    const recent=await this.pool.query(`select hunter_id,ticker,event_type,at_ms,data from sag_atomic_thunder_events_v1 where system_name=$1 order by at_ms desc,id desc limit 30`,[systemName]);
    const byEvent=Object.fromEntries(events.rows.map((r)=>[r.event_type,{count:Number(r.count||0),lastAtMs:Number(r.last_at_ms||0)}]));
    const h=harvests.rows[0]||{};const harvestCount=Number(h.harvest_count||0),realizedPnlCents=Number(h.realized_pnl_cents||0),totalTimeMs=Number(h.total_time_ms||0);
    return {
      observedHunters:Number(byEvent.observing?.count||0),opportunitiesDetected:Number(byEvent.opportunity_detected?.count||0),harvestsExecuted:harvestCount,
      invalidOpportunitiesBlocked:Number(byEvent.invalid_opportunity_blocked?.count||0),confirmationResets:Number(byEvent.confirmation_reset?.count||0),
      realizedPnlCents,averageProfitCents:harvestCount?realizedPnlCents/harvestCount:0,averageTimeToHarvestMs:harvestCount?totalTimeMs/harvestCount:0,
      lossesAvoided:Number(h.losses_avoided||0),avoidedLossCents:Number(h.avoided_loss_cents||0),forgoneUpsideCents:Number(h.forgone_upside_cents||0),researchComplete:Number(h.research_complete||0),
      lastHarvestAtMs:Number(byEvent.harvest_executed?.lastAtMs||0)||null,
      recent:recent.rows.map((r)=>({hunterId:r.hunter_id,ticker:r.ticker,eventType:r.event_type,atMs:Number(r.at_ms||0),data:r.data||{}})),
    };
  }
  async initOperationalSchema(){await this.pool.query(OPS_SCHEMA_SQL);}
  async saveOperationalState(scope,instanceId,state){
    const payload=JSON.stringify(state);
    if(Buffer.byteLength(payload)>131072)throw new Error('operational_snapshot_too_large');
    await this.pool.query(`insert into sag_operational_state_v1(scope,instance_id,state) values($1,$2,$3::jsonb)
      on conflict(scope) do update set instance_id=excluded.instance_id,state=excluded.state,updated_at=now()`,[scope,instanceId,payload]);
  }
  async syncOperationalAlerts(scope,reasons){
    const codes=[...new Set((reasons||[]).map(x=>String(x).slice(0,160)))].slice(0,32);
    const client=await this.pool.connect();
    try{
      await client.query('begin');
      for(const code of codes)await client.query(`insert into sag_operational_alerts_v1(scope,code,state) values($1,$2,'ACTIVE')
        on conflict(scope,code) do update set last_at=now(),occurrences=sag_operational_alerts_v1.occurrences+1,
        revision=sag_operational_alerts_v1.revision+case when sag_operational_alerts_v1.state<>'ACTIVE' then 1 else 0 end,
        next_attempt_at=case when sag_operational_alerts_v1.state<>'ACTIVE' then now() else sag_operational_alerts_v1.next_attempt_at end,
        state='ACTIVE',resolved_at=null`,[scope,code]);
      await client.query(`update sag_operational_alerts_v1 set state='RESOLVED',resolved_at=now(),last_at=now(),revision=revision+1,next_attempt_at=now()
        where scope=$1 and state='ACTIVE' and not(code=any($2::text[]))`,[scope,codes]);
      await client.query('commit');
    }catch(error){await client.query('rollback').catch(()=>{});throw error;}finally{client.release();}
  }
  async operationalAlertsDue(scope,limit=8,scopePrefix=null){
    const r=await this.pool.query(`select scope,code,state,revision,attempts from sag_operational_alerts_v1
      where (scope=$1 or ($3::text is not null and left(scope,length($3))=$3)) and delivered_revision<revision and next_attempt_at<=now() order by next_attempt_at limit $2`,[scope,Math.max(1,Math.min(32,Number(limit)||8)),scopePrefix]);
    return r.rows;
  }
  async recordOperationalAlertDelivery(scope,code,revision,delivered){
    // Revision CAS prevents an acknowledgement for ACTIVE from consuming a
    // newer RESOLVED alert. At-least-once delivery; receivers deduplicate keys.
    await this.pool.query(`update sag_operational_alerts_v1 set attempts=least(attempts+1,1000000),
      delivered_revision=case when $4 then $3 else delivered_revision end,
      next_attempt_at=now()+make_interval(secs=>least(300,power(2,least(attempts,8))::int))
      where scope=$1 and code=$2 and revision=$3`,[scope,code,revision,delivered===true]);
  }
  async operationalStorageStats(){
    const r=await this.pool.query(`select pg_database_size(current_database())::text as database_bytes,
      pg_total_relation_size('sag_audit')::text as audit_bytes,pg_total_relation_size('sag_entries')::text as ledger_bytes`);
    return r.rows[0]||{};
  }
  async audit(level,event,data={}){await this.pool.query('insert into sag_audit(level,event,data) values($1,$2,$3)',[level,event,data]);}
  async recentAudit(limit=100){const r=await this.pool.query('select id,ts,level,event,data from sag_audit order by id desc limit $1',[limit]);return r.rows;}
}
