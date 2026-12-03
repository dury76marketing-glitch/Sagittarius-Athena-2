import {athenaTerminalNoFillReceipt} from './athenaAttemptDisposition.mjs';
import {settlementOwnerMembership,verifySettlementOwnerMembership} from './settlementOwnership.mjs';
import {modeledSettlementObservation} from './r50ModeledExitProof.mjs';
import {isGoldSaintCapitalEntry,isRecoveryEvidenceCapitalEntry,saintOwnedExitReceipts,saintReceiptsFromAuthenticatedOrders,verifyLiveRecoveryParentExit,mergeSaintSettlementReceipts} from './liveParentEntryProof.mjs';
import {isAthenaCapitalEntry,isAthenaCapitalNetLossCandidate,freezingCoffinSnapshot} from './doctrine.mjs';
import {athenaStopTrigger,athenaOwnedExitReceipts,athenaExitIntents,appendAthenaExitIntent,athenaRecoveredExitEvidence} from './athenaCapital.mjs';
import {capitalPolicyForEntry,capitalStoredEntryFee,capitalExitFee,capitalTargetPrice,capitalAurora,legacyR17SimFeePerContract} from './capitalEconomicContinuity.mjs';
import {simLiquidityScope,simLiquidityObservation} from './simulatedLiquidity.mjs';
import {GOLDEN_SAINTS_REGULAR} from './goldenSaintCards.mjs';
import {hasKnownZeroLiveEntryFee} from './executionEconomics.mjs';
import {proveSingleLiveSettlement, proveExactLiveSellClose, proveLiveSettlementSeats, isLegacyFundedQuarantine, isBrokerFlatEconomicUnknown, attributeVerifiedSettlementToBrokerFlat} from './liveSettlementReconciliation.mjs';
import {deadline,profitLearningEntry} from './runtimeMemory.mjs';
import { randomUUID } from 'node:crypto';
import {clientCloneTag,classifyCloneRestingOrders} from './cloneIdentity.mjs';
import {brokerReceiptDirection} from './operationalSafety.mjs';
import { authorityHash } from './authority.mjs';
import { validateShadowObservation, consumeBidDepth, buildShadowCloseProof, shadowEntryHash, r42AthenaVirtualFeePerContract } from './shadowProtocol.mjs';
import { FEEDER_CONCEPTS, PORTFOLIO_CONCEPTS, ULTIMATE_STOP_GUARD, STOP_LOSS_WATCHDOG, stopLossWatchdogThresholdsForStakeCents, STOP_GUARD_RECOVERY_LEARNING, ULTIMATE_PROFIT_GUARD, APEX_PROFIT_GUARD, PROTECTED_RUNNER_INTELLIGENCE, PROFIT_LEARNING_INTELLIGENCE, ATHENA_EXIT_INTELLIGENCE, GOLDEN_EYE, ATOMIC_THUNDER, INFINITY_BREAK, AURORA_EXECUTION, POST_EXIT_RESEARCH, LEGACY_STOP_LOSS_CENTS, SCARLET_NEEDLE, calculateAuroraSnapshotFromFeeModel, kalshiGeneralTakerFeeEstimateCents } from './doctrine.mjs';
import { isShadowSaintEntry } from './doctrine.mjs';
import { advanceAthenaExitState, athenaExitTelemetry, frozenAthenaX1MinimumProfitNetPerOriginal, athenaX1PolicyRevisionAccepted, athenaX1RequiredAggregateNetCents, athenaX1MeetsAggregateNet } from './athenaExit.mjs';
import { assessAthenaBrain } from './athena.mjs';
import { classifyDeterministic, captureStopGuardLearningTrigger, SGRL_CAUSAL_REVISION, stopGuardQuantityPair } from './learning.mjs';

// The capability is module-private and is used ONLY by the hermetic virtual journal below.
// A fully reconciled losing Aries-Capricorn position may authorize Aquarius;
// a losing Aquarius may authorize Pisces. Pisces is terminal. This is only a
// wake notification: native PostgreSQL independently re-verifies the entry,
// exit/fill proof, scope, economics and unique recovery lineage.
const R17_RECOVERY_PARENT_CONCEPTS=new Set([
  ...GOLDEN_SAINTS_REGULAR.map(name=>`R17:${name}`),'R17:Aquarius']);
const isR17ClosedNetLoss=(entry)=>Boolean(entry?.status==='closed'
  &&Number(entry?.remainingCount)===0&&Number(entry?.pnlCents)<0
  &&entry?.executionClass==='CAPITAL'
  &&(R17_RECOVERY_PARENT_CONCEPTS.has(entry?.conceptName)||isAthenaCapitalNetLossCandidate(entry)));

const SHADOW_EVALUATION = Symbol('shadow-only-evaluation');
const SHADOW_GUARD_PROCESS = randomUUID();
const SHADOW_RECEIPTS = new WeakMap();
// Only a completed authenticated account-history reconciliation can mint this
// private close authority. JSON, dashboard state and quote marks cannot.
const VERIFIED_LIVE_SETTLEMENTS = new WeakMap();

// The durable close accepts only unmodified evaluations produced by the actual
// frozen protection engine. JSON supplied by a caller cannot mint this receipt.
export function verifyShadowEvaluationReceipt(evaluation, entry, observation) {
  const receipt=SHADOW_RECEIPTS.get(evaluation);
  return Boolean(receipt && receipt.entryHash===shadowEntryHash(entry)
    && receipt.revision===Number(entry.shadowRevision)
    && receipt.observationHash===authorityHash(observation)
    && receipt.evaluationHash===authorityHash(evaluation));
}

const FINAL_STATUSES = new Set(['finalized', 'settled']);
const TERMINAL_ORDER_STATUSES = new Set(['executed', 'filled', 'canceled', 'cancelled', 'rejected', 'expired']);
const QUOTE_STALE_MS = 10_000;
const AMBIGUOUS_ORDER_GRACE_MS = 10_000;
// BOR1-R2 localizes an unprovable legacy ownership mismatch only after the
// authoritative broker has repeatedly reported exactly zero inventory and the
// complete Sagittarius client-prefix history proves this row has no own SELL
// receipt. The row is quarantined, never economically closed.
const BROKER_ORPHAN_ZERO_CONFIRMATIONS = 1;
const BROKER_ORPHAN_ZERO_MIN_SPAN_MS = 5_000;
const BROKER_ORPHAN_HISTORY_RECHECK_MS = 2_000;
const BROKER_ORPHAN_STATUS = 'reconciliation_orphaned';
const INFINITY_OBSERVING_AUDIT_MIN_INTERVAL_MS = 5_000;
const LEGACY_ULTIMATE_PROFIT_GUARD_VERSIONS = new Set(['U-PG1', 'U-PG2']);

const n = (v, d = 0) => Number.isFinite(Number(v)) ? Number(v) : d;
const finalMarket = (q) => FINAL_STATUSES.has(String(q?.status || '').toLowerCase()) && Boolean(q?.result);
const terminalOrder = (truth) => TERMINAL_ORDER_STATUSES.has(String(truth?.status || '').toLowerCase());
const remainingCount = (entry) => Math.max(0, n(entry.remainingCount, n(entry.count)));
const liveExitIdentityConflict = error => error?.code === 'P4401'
  && String(error?.message || '') === 'sag_exit_identity_conflict';
// Read the old format as history; issue and recover the full-identity format
// without widening any existing receipt's ownership to a sibling seat.
const exitHistoryPrefixes = (kalshi, entry) => {
  const prefixes = typeof kalshi?.exitHistoryPrefixesForEntry === 'function'
    ? kalshi.exitHistoryPrefixesForEntry(entry)
    : [kalshi?.exitHistoryPrefixForEntry?.(entry)];
  if (!Array.isArray(prefixes) || !prefixes.length || prefixes.length > 3
    || prefixes.some(prefix => typeof prefix !== 'string' || !prefix.trim()))
    throw new Error('live_ticker_history_prefix_invalid');
  return [...new Set(prefixes)];
};

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function gameMinutesAtHunterEntry(entry) {
  const opened=n(entry?.openedAtMs);
  const frozenStart=n(entry?.entryConfig?.gameClockAuthority?.startTimeMs,n(entry?.gameStartTimeMs));
  if(!(opened>0)||!(frozenStart>0)||opened<frozenStart)return 0;
  return Math.max(0,Math.floor((opened-frozenStart)/60000));
}

function isFrozenAuroraEntry(entry) {
  const aurora=entry?.entryConfig?.aurora;
  return Boolean(aurora?.version===AURORA_EXECUTION.version&&aurora?.frozen===true&&n(aurora.dangerPriceCents)>=0&&n(aurora.stopDistanceCents)>0);
}

function starlightOwnsIndependentAurora(entry){
  return String(entry?.conceptName)==='Crash Recovery Hunter'
    ||String(entry?.conceptName||'').startsWith('R17:');
}

function plasmaScaleInOwnsAurora(entry){
  return String(entry?.conceptName)==='Lightning Plasma' && Boolean(entry?.entryConfig?.lightningPlasmaScaleIn || entry?.entryConfig?.executionClass==='CAPITAL' || entry?.executionClass==='CAPITAL');
}

// GH1 recovery children always use their own immutable Aurora, never a legacy
// Freezing Coffin overlay, including after settings changes or disablement.
function greatHornOwnsIndependentAurora(entry){
  return (String(entry?.conceptName)==='Great Horn Recovery'||String(entry?.conceptName)==='Crystal Wall Recovery'||String(entry?.conceptName)==='Sagittarius Arrow Recovery'||String(entry?.conceptName)==='Scarlet Needle Recovery'||String(entry?.conceptName)==='Pegasus Ryu Sei Ken Recovery'||String(entry?.conceptName||'').startsWith('R17:')) && entry?.entryConfig?.executionClass==='CAPITAL' && isFrozenAuroraEntry(entry);
}
function recoveryOwnsIndependentAurora(entry){
  return starlightOwnsIndependentAurora(entry)||plasmaScaleInOwnsAurora(entry)||greatHornOwnsIndependentAurora(entry);
}

function stopLossForEntry(entry) {
  if(!recoveryOwnsIndependentAurora(entry)){
    const coffin=entry?.entryConfig?.freezingCoffin;
    if(coffin?.frozen===true&&coffin?.enabled===true&&n(coffin.maxDropCents)>0) return n(coffin.maxDropCents);
  }
  const aurora=entry?.entryConfig?.aurora;
  if(aurora?.version===AURORA_EXECUTION.version&&aurora?.frozen===true&&n(aurora.stopDistanceCents)>0) return n(aurora.stopDistanceCents);
  if (n(entry?.stopLossCents) > 0) return n(entry.stopLossCents);
  // Historical pre-Aurora rows remain protected under their creation-era
  // doctrine even after the editable static stop settings are retired.
  return n(LEGACY_STOP_LOSS_CENTS[entry?.conceptName],14);
}

function stopGuardZone(penetrationCents) {
  const p = Math.max(0, n(penetrationCents));
  if (p <= ULTIMATE_STOP_GUARD.recoveryZoneCents) return 'RECOVERY';
  if (p <= ULTIMATE_STOP_GUARD.stressedZoneCents) return 'STRESSED';
  if (p < ULTIMATE_STOP_GUARD.emergencyExtensionCents) return 'CRITICAL';
  return 'EMERGENCY';
}

function stopGuardWindowFactor(penetrationCents) {
  const p = Math.max(0, n(penetrationCents));
  if (p <= ULTIMATE_STOP_GUARD.warningPenetrationCents) return 1;
  if (p <= ULTIMATE_STOP_GUARD.recoveryZoneCents) return ULTIMATE_STOP_GUARD.warningWindowFactor;
  if (p <= ULTIMATE_STOP_GUARD.stressedZoneCents) return ULTIMATE_STOP_GUARD.stressedWindowFactor;
  return ULTIMATE_STOP_GUARD.criticalWindowFactor;
}



export function auroraStopWindowView(entry) {
  const state = entry?.stopGuardState && typeof entry.stopGuardState === 'object' ? entry.stopGuardState : {};
  const base = Number(state.baseWindowMs);
  const armed = Number(state.armedAtMs);
  const deadline = Number(state.deadlineMs);
  if (!(base > 0) || !(armed > 0)) return {armed:false,windowMinutes:null,armedAtMs:null,deadlineMs:null,remainingMinutes:null,phase:null};
  const remaining = deadline > 0 ? Math.max(0, deadline - Date.now()) : null;
  return {
    armed:true,
    windowMinutes:Math.round(base / 60000),
    windowMs:base,
    armedAtMs:armed,
    deadlineMs:Number.isFinite(deadline) && deadline > 0 ? deadline : null,
    remainingMinutes:remaining == null ? null : Math.round(remaining / 60000),
    phase:state.phase || null,
  };
}


export function operatorAuroraStopWindowMs(settings) {
  const minutes = Number(settings?.auroraStopWindowMinutes);
  const clamped = Math.max(1, Math.min(720, Number.isFinite(minutes) && minutes > 0 ? Math.round(minutes) : 90));
  return clamped * 60 * 1000;
}

export function auroraWindowSettings(entry, settings){
  const stamped=Number(entry?.entryConfig?.auroraStopWindowMinutes);
  return Number.isFinite(stamped)&&stamped>0?{...settings,auroraStopWindowMinutes:stamped}:settings;
}
export function applyOperatorAuroraWindow(state, settings, entry=null) {
  if (!state || !(n(state.armedAtMs) > 0)) return state;
  const windowMs = operatorAuroraStopWindowMs(auroraWindowSettings(entry, settings));
  const baseDeadline=n(state.armedAtMs)+windowMs;
  // Re-evaluation must not erase a recovery extension already granted.
  // Old rows may carry only the extended deadline. Never grant a second
  // extension or invent a lost grant; retain the bounded recorded remainder.
  let extensionDeadlineMs=null;
  if(state.extensionUsed===true){
    const priorBase=n(state.armedAtMs)+n(state.baseWindowMs,windowMs);
    const recorded=n(state.extensionDeadlineMs??state.deadlineMs);
    const grantedAt=n(state.extensionGrantedAtMs);
    if(recorded>priorBase&&recorded>0){
      const limit=grantedAt>0?grantedAt+ULTIMATE_STOP_GUARD.reclaimExtensionMs:priorBase+ULTIMATE_STOP_GUARD.reclaimExtensionMs;
      extensionDeadlineMs=Math.min(recorded,limit,windowMs===n(state.baseWindowMs,windowMs)?Infinity:baseDeadline+ULTIMATE_STOP_GUARD.reclaimExtensionMs);
    }
  }
  return {...state,baseWindowMs:windowMs,extensionDeadlineMs,deadlineMs:Math.max(baseDeadline,extensionDeadlineMs||0)};
}

export function adaptOpenTradeRecoveryWindow(state) {
  if (!state || !(n(state.armedAtMs) > 0)) return state;
  const floor = ULTIMATE_STOP_GUARD.defaultRecoveryWindowMs;
  const stored = n(state.baseWindowMs);
  const armedDeadline = n(state.armedAtMs) + floor;
  if (stored >= floor && n(state.deadlineMs) >= armedDeadline) return state;
  return {
    ...state,
    baseWindowMs: Math.max(stored, floor),
    deadlineMs: Math.max(n(state.deadlineMs), armedDeadline),
  };
}

function adaptiveStopGuardWindowMs(profile) {
  const learned = n(profile?.avgRecoveryTimeMs);
  if (learned <= 0) return ULTIMATE_STOP_GUARD.defaultRecoveryWindowMs;
  return clamp(
    learned * ULTIMATE_STOP_GUARD.recoveryWindowMultiplier,
    ULTIMATE_STOP_GUARD.minimumRecoveryWindowMs,
    ULTIMATE_STOP_GUARD.maximumRecoveryWindowMs,
  );
}

function stopGuardState(entry) {
  const state = entry?.stopGuardState;
  return state && typeof state === 'object' && state.version === ULTIMATE_STOP_GUARD.version && n(state.armedAtMs) > 0 ? state : null;
}


function stopLossWatchdogState(entry) {
  const state = entry?.stopGuardState?.watchdog;
  return state && typeof state === 'object' && state.version === STOP_LOSS_WATCHDOG.version && n(state.armedAtMs) > 0 ? state : null;
}

function stopGuardContainerWithWatchdog(entry, watchdog) {
  const current = entry?.stopGuardState && typeof entry.stopGuardState === 'object' ? entry.stopGuardState : {};
  if (current.version === ULTIMATE_STOP_GUARD.version) return { ...current, watchdog:watchdog || current.watchdog || null };
  return watchdog ? { watchdog } : {};
}

function ultimateProfitGuardState(entry) {
  const state = entry?.profitGuardState;
  if (!state || typeof state !== 'object' || n(state.armedAtMs) <= 0) return null;
  if (state.version === ULTIMATE_PROFIT_GUARD.version) return state;
  if (LEGACY_ULTIMATE_PROFIT_GUARD_VERSIONS.has(state.version)) return state;
  return null;
}

function activeApexProfitGuardState(entry) {
  const state = entry?.apexProfitGuardState;
  if (!state || typeof state !== 'object' || state.version !== APEX_PROFIT_GUARD.version || n(state.armedAtMs) <= 0) return null;
  return state;
}

function activeProtectedRunnerState(entry) {
  const state = entry?.profitGuardState;
  if (!state || typeof state !== 'object' || state.version !== PROTECTED_RUNNER_INTELLIGENCE.version) return null;
  return state;
}

function isCommittedProtectedRunnerPhase(phase) {
  return String(phase || '') === 'PRI1_EXIT_COMMITTED';
}

function isProtectedRunnerTradeEntry(entry) {
  if (!entry || FEEDER_CONCEPTS.has(entry.conceptName)) return false;
  return String(entry?.entryConfig?.profitAuthority || '') === PROTECTED_RUNNER_INTELLIGENCE.version
    || activeProtectedRunnerState(entry)?.version === PROTECTED_RUNNER_INTELLIGENCE.version;
}

function isProtectedRunnerR2TradeEntry(entry) {
  if (!isProtectedRunnerTradeEntry(entry)) return false;
  const state = activeProtectedRunnerState(entry);
  const revision = String(entry?.entryConfig?.profitAuthorityRevision || state?.policyRevision || '');
  return revision === PROTECTED_RUNNER_INTELLIGENCE.policyRevision;
}

function activeAthenaExitState(entry) {
  const state = entry?.profitGuardState;
  if (!state || typeof state !== 'object' || state.version !== ATHENA_EXIT_INTELLIGENCE.version) return null;
  return state;
}

function isCommittedAthenaExitPhase(phase) {
  return String(phase || '') === 'X1_EXIT_COMMITTED';
}

function isAthenaExitTradeEntry(entry) {
  if (!entry || FEEDER_CONCEPTS.has(entry.conceptName)) return false;
  return String(entry?.entryConfig?.profitAuthority || '') === ATHENA_EXIT_INTELLIGENCE.version
    || activeAthenaExitState(entry)?.version === ATHENA_EXIT_INTELLIGENCE.version;
}

function isGoldenEyeTradeEntry(entry) {
  if (!entry || FEEDER_CONCEPTS.has(entry.conceptName)) return false;
  return String(entry?.entryConfig?.profitAuthority || '') === GOLDEN_EYE.version;
}

function athenaExitPolicyRevision(entry) {
  const state=activeAthenaExitState(entry);
  return String(entry?.entryConfig?.profitAuthorityRevision || state?.policyRevision || '');
}

function athenaExitPolicyRevisionSupported(entry) {
  const frozen=athenaExitPolicyRevision(entry);
  if(!frozen)return true;
  const allowed=ATHENA_EXIT_INTELLIGENCE.acceptedPolicyRevisions||[ATHENA_EXIT_INTELLIGENCE.policyRevision];
  return frozen===ATHENA_EXIT_INTELLIGENCE.policyRevision||allowed.includes(frozen);
}

function athenaExitBookTimestampFresh(updatedAtMs, nowMs = Date.now()) {
  const ts=n(updatedAtMs);
  const now=n(nowMs);
  if(ts<=0||now<=0)return false;
  const age=now-ts;
  return age>=-ATHENA_EXIT_INTELLIGENCE.maximumFutureBookSkewMs
    && age<=ATHENA_EXIT_INTELLIGENCE.maximumExecutableBookAgeMs;
}

function isCommittedApexProfitGuardPhase(phase) {
  return String(phase || '') === 'APG1_EXIT_COMMITTED';
}

function isLegacyUltimateProfitGuardVersion(version) {
  return LEGACY_ULTIMATE_PROFIT_GUARD_VERSIONS.has(String(version || ''));
}

function isCommittedUltimateProfitGuardPhase(phase) {
  return ['UPG3_EXIT_COMMITTED', 'UPG2_EXIT_COMMITTED', 'UPG1_EXIT_COMMITTED'].includes(String(phase || ''));
}

function isRecoveryUltimateProfitGuardPhase(phase) {
  return ['UPG3_RECOVERY_ZONE', 'UPG3_FAILURE_CONFIRMING', 'UPG3_PROFIT_FLOOR_LOST', 'UPG3_RECLAIMING'].includes(String(phase || ''));
}

function conceptMaxSpread(settings, conceptName) {
  if (conceptName === 'Momentum Hunter') return n(settings.momentumMaxSpreadCents, n(settings.maxSpreadCents, 3));
  if (conceptName === 'Wave Surfer') return n(settings.waveMaxSpreadCents, n(settings.maxSpreadCents, 3));
  if (conceptName === 'Crash Recovery Hunter') return n(settings.crashRecoveryMaxSpreadCents, n(settings.maxSpreadCents, 3));
  if (conceptName === 'Lightning Plasma') return n(settings.lightningPlasmaMaxSpreadCents, n(settings.maxSpreadCents, 3));
  if (conceptName === 'Dragon Recovery Hunter') return n(settings.dragonRecoveryMaxSpreadCents, n(settings.maxSpreadCents, 3));
  if (conceptName === 'Golden Dragon Hunter') return n(settings.goldenDragonHunterMaxSpreadCents, n(settings.maxSpreadCents, 3));
  return n(settings.maxSpreadCents, 3);
}

function virtualFixedFee(entry,settings) {
  return r42AthenaVirtualFeePerContract(entry) ?? legacyR17SimFeePerContract(entry) ?? n(settings?.simFeeCents);
}

function totalEntryFee(entry, settings) {
  const recordedCapitalFee=capitalStoredEntryFee(entry);if(recordedCapitalFee!==null)return recordedCapitalFee;
  const commonFee=r42AthenaVirtualFeePerContract(entry);
  if(commonFee!==null)return commonFee*Math.max(0,n(entry.count));
  const stored = n(entry.entryFeeCents);
  // A broker-confirmed zero fee is economic evidence, not an absent value.
  if (stored > 0 || hasKnownZeroLiveEntryFee(entry)) return stored;
  return n(settings.simFeeCents) * Math.max(0, n(entry.count));
}

function allocatedEntryFee(entry, filled, settings) {
  const original = Math.max(0, n(entry.count));
  if (original <= 0 || filled <= 0) return 0;
  return totalEntryFee(entry, settings) * (filled / original);
}

function infinityBreakTotalEntryFee(entry, settings) {
  const recordedCapitalFee=capitalStoredEntryFee(entry);if(recordedCapitalFee!==null)return recordedCapitalFee;
  const commonFee=r42AthenaVirtualFeePerContract(entry);
  if(commonFee!==null)return commonFee*Math.max(0,n(entry.count));
  const stored=n(entry?.entryFeeCents);
  if(stored>0 || hasKnownZeroLiveEntryFee(entry))return stored;
  const qty=Math.max(0,n(entry?.count));
  if(!(qty>0))return 0;
  if(String(entry?.mode||settings?.mode||'SIMULATION').toUpperCase()==='LIVE')
    return kalshiGeneralTakerFeeEstimateCents({count:qty,priceCents:n(entry?.entryPriceCents)});
  return Math.max(0,n(settings?.simFeeCents))*qty;
}

function infinityBreakAllocatedEntryFee(entry, filled, settings) {
  const original=Math.max(0,n(entry?.count));
  const qty=Math.max(0,n(filled));
  if(!(original>0)||!(qty>0))return 0;
  return infinityBreakTotalEntryFee(entry,settings)*(qty/original);
}

function infinityBreakExpectedExitFee(entry, count, priceCents, settings, consumedLevels=null) {
  const qty=Math.max(0,n(count));
  if(!(qty>0))return 0;
  const commonFee=r42AthenaVirtualFeePerContract(entry);
  if(commonFee!==null)return commonFee*qty;
  const modeled=capitalExitFee(entry,qty,n(priceCents),consumedLevels);if(modeled!==null)return modeled;
  if(String(entry?.mode||settings?.mode||'SIMULATION').toUpperCase()==='LIVE'){
    if(Array.isArray(consumedLevels)&&consumedLevels.length){
      return consumedLevels.reduce((sum,level)=>sum+kalshiGeneralTakerFeeEstimateCents({count:Math.max(0,n(level?.count)),priceCents:n(level?.priceCents)}),0);
    }
    return kalshiGeneralTakerFeeEstimateCents({count:qty,priceCents:n(priceCents)});
  }
  return Math.max(0,n(settings?.simFeeCents))*qty;
}

export function profitGuardDecision(entry, q, settings) {
  const bid = n(q?.yesBid);
  const isFinal = finalMarket(q);
  const resultKnown = Boolean(q?.result);

  if (FEEDER_CONCEPTS.has(entry.conceptName)) {
    if (isFinal) {
      return {
        action: 'close_ghost',
        exitPriceCents: entry.entryPriceCents,
        reason: 'ghost_signal',
        guardState: 'SETTLED',
      };
    }
    if (resultKnown) {
      return {
        action: 'hold_ghost',
        guardState: 'SETTLEMENT_PENDING',
        currentPriceCents: bid > 0 ? bid : entry.currentPriceCents,
        peakPriceCents: Math.max(entry.peakPriceCents || entry.entryPriceCents, bid || 0),
        stopPriceCents: 0,
      };
    }
    return {
      action: 'hold_ghost',
      guardState: 'FEEDER',
      currentPriceCents: bid > 0 ? bid : entry.currentPriceCents,
      peakPriceCents: Math.max(entry.peakPriceCents || entry.entryPriceCents, bid || 0),
      stopPriceCents: 0,
    };
  }

  if (isFinal) {
    const won = String(q.result).toLowerCase() === 'yes';
    return {
      action: 'settlement',
      exitPriceCents: won ? 100 : 0,
      reason: won ? 'settlement_win' : 'settlement_loss',
      r50SettlementObservation:modeledSettlementObservation(q),
      guardState: 'SETTLEMENT',
    };
  }
  if (resultKnown) {
    return {
      action: 'hold',
      guardState: 'SETTLEMENT_PENDING',
      currentPriceCents: bid > 0 ? bid : entry.currentPriceCents,
      peakPriceCents: Math.max(entry.peakPriceCents || entry.entryPriceCents, bid || 0),
      stopPriceCents: entry.stopPriceCents || 0,
    };
  }
  if (bid <= 0) return { action: 'hold', guardState: 'WAITING_FOR_BID' };

  const stopLoss = stopLossForEntry(entry);
  const hard = Math.max(0, entry.entryPriceCents - stopLoss);
  if (bid <= hard) {
    // The trigger remains the frozen hard-stop threshold. Execution is handled
    // separately at the real executable bid; a gap through the stop is never
    // paper-filled back at the theoretical threshold.
    return {
      action: 'hard_stop',
      exitPriceCents: hard,
      liveExitPriceCents: bid,
      reason: 'hard_stop_loss',
      guardState: 'HARD_STOP',
      stopPriceCents: hard,
      peakPriceCents: Math.max(entry.peakPriceCents || entry.entryPriceCents, bid),
    };
  }

  const peak = Math.max(entry.peakPriceCents || entry.entryPriceCents, bid);
  return {
    action: 'hold',
    guardState: 'PROTECTED',
    currentPriceCents: bid,
    peakPriceCents: peak,
    stopPriceCents: hard,
    hardStopCents: hard,
  };
}

export class ProfitGuard {
  constructor({ db, kalshi, market, learning, athena = null, getSettings, onOpportunityCompleted = null, onPositionClosed = null }) {
    this.db = db;
    this.kalshi = kalshi;
    this.market = market;
    this.learning = learning;
    // ATHENA-B1 remains frozen entry intelligence. X1 receives only a read-only
    // reference so it can query the already-frozen no-lookahead crash-depth
    // survival surface through the pure assessor without incrementing B1
    // assessment counters or granting B1 any exit authority.
    this.athena = athena;
    this.getSettings = getSettings;
    this.onOpportunityCompleted = typeof onOpportunityCompleted === 'function' ? onOpportunityCompleted : null;
    this.onPositionClosed = typeof onPositionClosed === 'function' ? onPositionClosed : null;
    this.states = new Map();
    // Atomic Thunder confirmation state is process-local and deliberately
    // fail-closed. A restart requires two new distinct fresh-book confirmations
    // and therefore cannot authorize a profit exit from stale memory.
    this.atomicThunderStates = new Map();
    this.entryLocks = new Map();
    // R45 Galactic Explosion can create multiple independently owned logical
    // positions on one broker ticker. Broker inventory is aggregate by ticker,
    // so all LIVE sells on that ticker must be serialized even when their
    // per-entry protection locks are distinct.
    this.tickerExitLocks = new Map();
    this.activeTickers = new Set();
    // IB1-R2: bounded, in-memory near-target wake metadata. This never grants
    // exit authority; it only lets the engine bypass the normal 125ms debounce
    // when an already-protected Infinity position is close to its frozen target.
    this.infinityBreakFastWake = new Map();
    // BOR1-R2 confirmation state is deliberately process-local. Restarting does
    // not inherit a quarantine decision; authoritative zero inventory + no own
    // exit receipt must be observed again before a local ledger row is isolated.
    this.brokerOrphanCandidates = new Map();
    // Throttle read-only exact SELL receipt reconciliation when closed markets
    // no longer publish an executable book; no new order is submitted here.
    this.livePendingExitReceiptCheckedAtMs = new Map();
    // R16: a historic ambiguous BUY must remain durable, but the broker
    // current+archival readback cannot run on every protection sweep. New
    // intents / already-filled partials retain a fast reconciliation cadence.
    this.pendingEntryInspectionAtMs = new Map();
    // Infinity fast wake stays immediate, but low-value observing telemetry is
    // bounded independently so protection cannot turn into a hot DB write loop.
    this.infinityObservingAudit = new Map();
    this.profitLearningQueues = new Map();
    this.profitLearningQueuedAtMs = new Map();
    // R52 PER2: post-exit research is non-authoritative telemetry. Keep the
    // newest state per closed entry and serialize it through the shared bounded
    // low-priority DB lane so restored regret/protection analytics can never
    // recreate the R51 quote->database pressure failure.
    this.postExitRuntimeState = new Map();
    this.postExitPersistencePending = new Map();
    this.postExitPersistenceActive = false;
    this.postExitPersistenceActiveId = null;
    this.postExitPersistenceRetryTimer = null;
    this.postExitPersistenceRetryAtMs = 0;
    this.postExitPersistenceTotalQueued = 0;
    this.postExitPersistenceTotalCoalesced = 0;
    this.postExitPersistenceTotalCompleted = 0;
    this.postExitPersistenceTotalRefused = 0;
    this.postExitPersistenceTotalFailed = 0;
    this.postExitPersistenceTotalDropped = 0;
    this.postExitPersistenceMaxObservedPending = 0;
    this.protectionOk = true;
    this.lastError = null;
  }

  getState(id) { return this.states.get(id) || null; }

  pruneRuntimeState(activeEntries = []) {
    const activeIds=new Set((activeEntries||[]).map((e)=>String(e?.id||'')).filter(Boolean));
    for(const id of [...this.states.keys()])if(!activeIds.has(String(id)))this.states.delete(id);
    for(const id of [...this.atomicThunderStates.keys()])if(!activeIds.has(String(id)))this.atomicThunderStates.delete(id);
    const activeTickers=new Set((activeEntries||[]).map((e)=>String(e?.ticker||'')).filter(Boolean));
    for(const ticker of [...this.infinityBreakFastWake.keys()])if(!activeTickers.has(String(ticker)))this.infinityBreakFastWake.delete(ticker);
    for(const id of [...this.brokerOrphanCandidates.keys()])if(!activeIds.has(String(id)))this.brokerOrphanCandidates.delete(id);
    for(const id of [...this.livePendingExitReceiptCheckedAtMs.keys()])if(!activeIds.has(String(id)))this.livePendingExitReceiptCheckedAtMs.delete(id);
    for(const id of [...this.pendingEntryInspectionAtMs.keys()])if(!activeIds.has(String(id)))this.pendingEntryInspectionAtMs.delete(id);
    for(const id of [...this.infinityObservingAudit.keys()])if(!activeIds.has(String(id)))this.infinityObservingAudit.delete(id);
  }

  pruneProfitLearningTimestamps(recentClosed = []) {
    const keep=new Set([...(recentClosed||[]).map((e)=>String(e?.id||'')).filter(Boolean),...this.states.keys(),...this.profitLearningQueues.keys()]);
    for(const id of [...this.profitLearningQueuedAtMs.keys()])if(!keep.has(String(id)))this.profitLearningQueuedAtMs.delete(id);
  }

  enqueuePostExitPersistence(entryId, patch) {
    const id=String(entryId||'');
    if(!id||!patch||typeof patch!=='object')return false;
    const existing=this.postExitPersistencePending.get(id);
    if(existing){
      this.postExitPersistencePending.set(id,{...existing,...structuredClone(patch)});
      this.postExitPersistenceTotalCoalesced+=1;
      return false;
    }
    if(this.postExitPersistencePending.size>=POST_EXIT_RESEARCH.maximumPendingEntries){
      this.postExitPersistenceTotalDropped+=1;
      this.audit('post_exit_research_backpressure',{entryId:id,pending:this.postExitPersistencePending.size,maximumPending:POST_EXIT_RESEARCH.maximumPendingEntries},'warning').catch(()=>{});
      return false;
    }
    this.postExitPersistencePending.set(id,structuredClone(patch));
    this.postExitPersistenceTotalQueued+=1;
    this.postExitPersistenceMaxObservedPending=Math.max(this.postExitPersistenceMaxObservedPending,this.postExitPersistencePending.size);
    this.pumpPostExitPersistence();
    return true;
  }

  schedulePostExitPersistenceRetry() {
    if(this.postExitPersistenceRetryTimer||!this.postExitPersistencePending.size)return;
    const delay=Math.max(1,this.postExitPersistenceRetryAtMs-Date.now());
    this.postExitPersistenceRetryTimer=setTimeout(()=>{this.postExitPersistenceRetryTimer=null;this.postExitPersistenceRetryAtMs=0;this.pumpPostExitPersistence();},delay);
    this.postExitPersistenceRetryTimer?.unref?.();
  }

  pumpPostExitPersistence() {
    if(this.postExitPersistenceActive||!this.postExitPersistencePending.size)return;
    if(this.postExitPersistenceRetryAtMs>Date.now()){this.schedulePostExitPersistenceRetry();return;}
    const first=this.postExitPersistencePending.entries().next().value;
    if(!first)return;
    const [id,patch]=first;
    this.postExitPersistencePending.delete(id);
    this.postExitPersistenceActive=true;
    this.postExitPersistenceActiveId=id;
    // Research may update its own projection, never replace concurrently
    // reconciled broker ownership/receipt evidence in post_exit_state.
    const write=()=>typeof this.db.updatePostExitResearch==='function'
      ?this.db.updatePostExitResearch(id,patch):this.db.updateEntry(id,patch);
    const work=typeof this.db?.runLowPriorityPersistence==='function'?()=>this.db.runLowPriorityPersistence(write):write;
    Promise.resolve().then(work).then((result)=>{
      if(result?.persisted===false){
        this.postExitPersistenceTotalRefused+=1;
        // A broker correction changes the basis of counterfactual research.
        // Revisit the fresh durable row on the next research sweep; repeatedly
        // retrying a stale snapshot cannot make it valid.
        if(['economics_changed','research_superseded'].includes(result.reason))this.postExitRuntimeState.delete(id);
        return;
      }
      this.postExitPersistenceTotalCompleted+=1;
    }).catch((error)=>{
      this.postExitPersistenceTotalFailed+=1;
      const newer=this.postExitPersistencePending.get(id)||{};
      if(this.postExitPersistencePending.size<POST_EXIT_RESEARCH.maximumPendingEntries||this.postExitPersistencePending.has(id)){
        this.postExitPersistencePending.set(id,{...patch,...newer});
        this.postExitPersistenceRetryAtMs=Date.now()+POST_EXIT_RESEARCH.retryCooldownMs;
      }else this.postExitPersistenceTotalDropped+=1;
      this.audit('post_exit_research_persistence_failed',{entryId:id,error:String(error?.message||error)},'warning').catch(()=>{});
    }).finally(()=>{
      this.postExitPersistenceActive=false;
      this.postExitPersistenceActiveId=null;
      if(this.postExitPersistenceRetryAtMs>Date.now())this.schedulePostExitPersistenceRetry();else this.pumpPostExitPersistence();
    });
  }

  async flushPostExitPersistence(timeoutMs = 2000) {
    const deadline=Date.now()+Math.max(0,Number(timeoutMs)||0);
    // Orderly shutdown is a bounded one-shot flush point. If a prior
    // low-priority write is cooling down after a transient failure, cancel the
    // timer and permit one immediate retry rather than guaranteeing loss of the
    // latest post-exit research snapshot when PostgreSQL is about to close.
    if(this.postExitPersistenceRetryTimer){clearTimeout(this.postExitPersistenceRetryTimer);this.postExitPersistenceRetryTimer=null;}
    this.postExitPersistenceRetryAtMs=0;
    while((this.postExitPersistenceActive||this.postExitPersistencePending.size)&&Date.now()<deadline){
      this.pumpPostExitPersistence();
      await new Promise(resolve=>setTimeout(resolve,5));
    }
    return !this.postExitPersistenceActive&&this.postExitPersistencePending.size===0;
  }

  resourceSnapshot() {
    return {
      guardStates:this.states.size,
      sweepInFlight:Boolean(this.sweepInFlight),lastSweepDurationMs:Number(this.lastSweepDurationMs||0),
      atomicThunderStates:this.atomicThunderStates.size,
      entryLocks:this.entryLocks.size,
      tickerExitLocks:this.tickerExitLocks.size,
      activeTickers:this.activeTickers.size,
      infinityBreakFastWakeTickers:this.infinityBreakFastWake.size,
      infinityBreakPolicyRevision:INFINITY_BREAK.policyRevision,
      brokerOrphanCandidates:this.brokerOrphanCandidates.size,
      infinityObservingAuditStates:this.infinityObservingAudit.size,
      profitLearningQueues:this.profitLearningQueues.size,
      profitLearningTimestamps:this.profitLearningQueuedAtMs.size,
      postExitResearchStates:this.postExitRuntimeState.size,
      postExitPersistence:{version:POST_EXIT_RESEARCH.version,maxPending:POST_EXIT_RESEARCH.maximumPendingEntries,active:this.postExitPersistenceActive?1:0,activeEntryId:this.postExitPersistenceActiveId,pending:this.postExitPersistencePending.size,totalQueued:this.postExitPersistenceTotalQueued,totalCoalesced:this.postExitPersistenceTotalCoalesced,totalCompleted:this.postExitPersistenceTotalCompleted,totalRefused:this.postExitPersistenceTotalRefused,totalFailed:this.postExitPersistenceTotalFailed,totalDropped:this.postExitPersistenceTotalDropped,maxObservedPending:this.postExitPersistenceMaxObservedPending},
    };
  }

  async completeOpportunityEpisode(entry,{closedAtMs=null}={}) {
    const boltId=String(entry?.entryConfig?.athenaFire?.boltId||'');
    if(!boltId||typeof this.db?.opportunityEpisode!=='function'||typeof this.db?.upsertOpportunityEpisode!=='function')return null;
    const prior=await this.db.opportunityEpisode(boltId).catch(()=>null);if(!prior)return null;
    const reason=String(entry?.closeReason||'');const pnl=n(entry?.pnlCents);const mae=n(entry?.maeCents);const targetPerContract=n(entry?.entryConfig?.infinityBreak?.minimumNetPerOriginalContractCents,n(entry?.entryConfig?.athenaFire?.economicTarget?.netPerOriginalContractCents,n(entry?.entryConfig?.economicTarget?.netPerOriginalContractCents,5)));
    let label='EXPIRED_NO_IMPULSE';
    if(reason==='infinity_break')label=mae<=targetPerContract+1e-9?'CLEAN_BOLT':'TOXIC_LATE_BOLT';
    else if(String(entry?.conceptName||'')==='Sagittarius Justice Arrow'&&reason==='athena_x1_exit'&&pnl>0)label='CLEAN_BOLT';
    else if(/aurora|hard_stop|stop_loss|ultimate_stop/i.test(reason)||pnl<0)label='FALSE_BOLT';
    const doneAt=Number(closedAtMs||entry?.closedAtMs||Date.now());
    const outcome={
      version:'ATHENA-OPPORTUNITY-OUTCOME-V1',labelPolicy:'OEL1-ECONOMIC-PATH',closeReason:reason,realizedPnlCents:pnl,maeCents:mae,
      peakPriceCents:n(entry?.peakPriceCents),entryPriceCents:n(entry?.entryPriceCents),exitPriceCents:n(entry?.exitPriceCents),
      timeOpenMs:Math.max(0,doneAt-n(entry?.openedAtMs,doneAt)),infinityBreak:Boolean(reason==='infinity_break'),athenaX1:Boolean(reason==='athena_x1_exit'),auroraExit:/aurora|hard_stop|stop_loss|ultimate_stop/i.test(reason),
      targetNetPerOriginalContractCents:targetPerContract,completedAtMs:doneAt,
    };
    const merged={...prior,outcome,outcomeLabel:label,trackingComplete:true,updatedAtMs:Date.now()};
    await this.db.upsertOpportunityEpisode(merged);
    const completed=await this.db.opportunityEpisode(boltId).catch(()=>merged);
    try{await this.onOpportunityCompleted?.(completed);}catch(error){await this.audit('athena_continuous_learning_callback_failed',{boltId,message:String(error?.message||error)},'warning').catch(()=>{});}
    return completed;
  }

  withEntryLock(id, fn) {
    const running = this.entryLocks.get(id);
    if (running) return running;
    const p = Promise.resolve().then(fn).finally(() => {
      if (this.entryLocks.get(id) === p) this.entryLocks.delete(id);
    });
    this.entryLocks.set(id, p);
    return p;
  }

  async withEntryLockQueued(id, fn) {
    const running = this.entryLocks.get(id);
    if (running) {
      try { await running; } catch {}
      return this.withEntryLockQueued(id, fn);
    }
    return this.withEntryLock(id, fn);
  }

  async withTickerExitLockQueued(ticker, fn) {
    const key=typeof ticker==='string'?ticker.trim():'';
    // A missing or non-canonical market identity must never bypass the
    // database ticker lock before a LIVE protective SELL.
    if(!key||key!==ticker){
      await this.audit('live_broker_mutation_ticker_invalid',{ticker:String(ticker??''),operation:'exit'},'error');
      return {closed:false,pending:false,skipped:'ticker_broker_mutation_ticker_invalid'};
    }
    const prior=this.tickerExitLocks.get(key);
    if(prior){try{await prior;}catch{}return this.withTickerExitLockQueued(key,fn);}
    const p=(async()=>{
      let unlock=null;
      try{
        // LIVE BUYs require this durable lock. Protective SELLs must not
        // silently fall back to a process-local lock if DB support is absent.
        if(typeof this.db?.acquireHunterTickerLock!=='function'){
          await this.audit('live_broker_mutation_ticker_db_lock_unavailable',{ticker:key,operation:'exit'},'error');
          return {closed:false,pending:false,skipped:'ticker_broker_mutation_lock_unavailable'};
        }
        const ownerId=this.getSettings()?.ownerId;
        if(typeof ownerId!=='string'||!ownerId.trim()||ownerId!==ownerId.trim()){
          await this.audit('live_broker_mutation_owner_invalid',{ticker:key,operation:'exit'},'error');
          return {closed:false,pending:false,skipped:'ticker_broker_mutation_owner_invalid'};
        }
        unlock=await this.db.acquireHunterTickerLock(ownerId,`broker:${key}`);
        if(!unlock){await this.audit('live_broker_mutation_ticker_db_lock_busy',{ticker:key,operation:'exit'},'warning');return{closed:false,pending:false,skipped:'ticker_broker_mutation_lock_busy'};}
        return await fn();
      }finally{if(unlock)await unlock().catch(()=>{});}
    })().finally(()=>{if(this.tickerExitLocks.get(key)===p)this.tickerExitLocks.delete(key);});
    this.tickerExitLocks.set(key,p);
    return p;
  }

  async liveTickerOwnershipSnapshot(entry) {
    const s=this.getSettings();
    if(!entry||entry.mode!=='LIVE'||entry.ownerId!==s.ownerId||entry.systemName!==s.systemName)
      return {ok:false,reason:'entry_owner_scope_mismatch'};
    if(typeof this.kalshi?.getPositions!=='function')return{ok:false,reason:'broker_position_reader_unavailable'};
    // Reconciliation is owner-wide, not system-name-wide. A shared database may
    // legitimately hold several Sagittarius system names for the same owner;
    // every active LIVE Hunter row on the ticker must be covered before a SELL.
    let rows=[];
    if(typeof this.db.liveOpenHunterEntries==='function') rows=await this.db.liveOpenHunterEntries(s.ownerId);
    else if(typeof this.db.openHunterEntriesByTicker==='function') rows=await this.db.openHunterEntriesByTicker(s.systemName,entry.ticker);
    else if(typeof this.db.openEntriesByTicker==='function') rows=await this.db.openEntriesByTicker(s.systemName,entry.ticker);
    const owned=(rows||[]).filter((e)=>String(e.ticker||'')===String(entry.ticker||'')&&PORTFOLIO_CONCEPTS.has(e.conceptName)&&String(e.ownerId||'')===String(s.ownerId||'')&&String(e.mode||'')==='LIVE'&&['open','entry_pending','exit_pending','pending_recovery'].includes(String(e.status||'')));
    if(!owned.some(e=>e.id===entry.id&&e.systemName===entry.systemName&&e.conceptName===entry.conceptName))
      return {ok:false,reason:'entry_missing_from_owned_ledger',ownedEntries:owned};
    const ownedRemaining=owned.reduce((sum,e)=>sum+remainingCount(e),0);
    let positions;
    try{positions=await this.kalshi.getPositions();}catch(error){return{ok:false,reason:'broker_position_read_failed',message:String(error?.message||error)};}
    const brokerCount=(positions||[]).filter((p)=>String(p.ticker||p.market_ticker||'')===String(entry.ticker||'')).reduce((sum,p)=>{
      const raw=Number(p?.position_fp??p?.position??p?.market_position??0);
      // Positions are signed net YES inventory. A NO holding cannot cover a YES sell.
      return sum+(Number.isFinite(raw)?Math.max(0,raw):0);
    },0);
    if(brokerCount+1e-9<ownedRemaining)return{ok:false,reason:'broker_below_owned_ledger',brokerCount,ownedRemaining,ownedRows:owned.length,ownedEntries:owned};
    if(remainingCount(entry)>ownedRemaining+1e-9)return{ok:false,reason:'entry_exceeds_owned_ledger',brokerCount,ownedRemaining,entryRemaining:remainingCount(entry),ownedEntries:owned};
    return{ok:true,brokerCount,ownedRemaining,ownedRows:owned.length,ownedEntries:owned};
  }

  async recoverHistoricalExitFill(entry, { auditContext='ownership_reconciliation', assertAccountRecoveryAuthority=null,evidenceOnly=false }={}) {
    assertAccountRecoveryAuthority?.();
    if(!entry||String(entry.mode||'')!=='LIVE'||(evidenceOnly
      ?!isRecoveryEvidenceCapitalEntry(entry)||entry.status!=='closed'||entry.archived===true||remainingCount(entry)>1e-9
      :remainingCount(entry)<=1e-9))return{recovered:false,reason:'not_recoverable'};
    if(entry.exitClientOrderId)return{recovered:false,reason:'exact_exit_receipt_present'};
    if((typeof this.kalshi?.exitHistoryPrefixesForEntry!=='function'&&typeof this.kalshi?.exitHistoryPrefixForEntry!=='function')||typeof this.kalshi?.inspectOrderHistoryByClientPrefix!=='function')return{recovered:false,reason:'broker_exit_history_reader_unavailable'};
    const s=this.getSettings();
    let prefixes;
    try{prefixes=exitHistoryPrefixes(this.kalshi,entry);}catch{return{recovered:false,reason:'broker_exit_history_owner_unavailable'};}
    const prefix=prefixes.length===1?prefixes[0]:prefixes;
    const minTsSec=Math.max(0,Math.floor(n(entry.openedAtMs)/1000)-120);
    const inspected=await this.kalshi.inspectOrderHistoryByClientPrefix(entry.ticker,prefix,minTsSec).catch((error)=>({found:false,authoritative:false,orders:[],error:String(error?.message||error)}));
    assertAccountRecoveryAuthority?.();
    if(!inspected?.authoritative){
      await this.audit('live_exit_orphan_history_inconclusive',{id:entry.id,ticker:entry.ticker,clientOrderPrefix:prefix,auditContext,message:inspected?.error||null},'warning');
      return{recovered:false,reason:'broker_exit_history_inconclusive'};
    }
    if(!Array.isArray(inspected.orders)||(n(inspected.fillCount)>0&&!inspected.orders.some(o=>n(o?.fillCount)>0)))
      return{recovered:false,reason:'broker_exit_history_inconclusive'};
    // The legacy clone prefix truncates the entry ID; Multiply siblings can
    // therefore share it. Authenticated broker history proves a real SELL,
    // but does not identify its seat until complete durable ticker history
    // gives that client ID exactly one owner. Read AFTER the broker await so
    // closed/archived siblings and newly admitted collisions remain visible.
    let history;
    try{
      if(typeof this.db?.liveCapitalTickerHistory!=='function')throw Error('live_ticker_history_reader_unavailable');
      history=await this.db.liveCapitalTickerHistory(entry.ownerId,entry.ticker);
      if(!Array.isArray(history)
        ||history.some(e=>!e||e.ownerId!==entry.ownerId||e.ticker!==entry.ticker||e.mode!=='LIVE'))
        throw Error('live_ticker_history_scope_invalid');
    }catch(error){
      await this.audit('live_exit_orphan_owner_history_unavailable',{id:entry.id,ticker:entry.ticker,auditContext,message:String(error?.message||error)},'warning');
      return{recovered:false,reason:'broker_exit_history_owner_unavailable'};
    }
    assertAccountRecoveryAuthority?.();
    const target=history.find(e=>e.id===entry.id);
    if(!target||['id','systemName','ownerId','ticker','mode','conceptName'].some(k=>target[k]!==entry[k]))
      return{recovered:false,reason:'broker_exit_history_target_changed'};
    try{
      const candidates=history.map(e=>{
        return{entry:e,prefixes:exitHistoryPrefixes(this.kalshi,e)};
      });
      for(const order of inspected.orders||[]){
        const clientId=String(order?.clientOrderId||'');
        const orderId=String(order?.orderId||'');
        const owners=candidates.filter(e=>clientId&&e.prefixes.some(prefix=>clientId.startsWith(prefix))).map(e=>e.entry);
        // A legacy BUY may select a legacy history prefix even though a later
        // SELL used the modern prefix. Exact durable receipts outrank that
        // prefix projection, including crossed order/client claims.
        const exactOtherOwners=history.filter(e=>e.id!==entry.id&&(
          (orderId&&[e.exitOrderId,e.exitExecutionState?.orderId].some(id=>id!=null&&String(id)===orderId))
          ||(clientId&&[e.exitClientOrderId,e.exitExecutionState?.clientOrderId].some(id=>id!=null&&String(id)===clientId))));
        if(!clientId||!orderId||owners.length!==1||owners[0].id!==entry.id||exactOtherOwners.length){
          await this.audit('live_exit_orphan_history_owner_conflict',{id:entry.id,ticker:entry.ticker,auditContext,
            orderId:orderId||null,clientOrderId:clientId||null,matchingOwners:owners.map(e=>e.id),exactOtherOwners:exactOtherOwners.map(e=>e.id)},'warning');
          return{recovered:false,reason:'broker_exit_history_owner_conflict'};
        }
        if(await this.liveExitIdentityOwnershipFailure(entry,clientId,orderId,{auditContext}))
          return{recovered:false,reason:'broker_exit_history_owner_conflict'};
      }
    }catch(error){
      await this.audit('live_exit_orphan_owner_history_invalid',{id:entry.id,ticker:entry.ticker,auditContext,message:String(error?.message||error)},'warning');
      return{recovered:false,reason:'broker_exit_history_owner_unavailable'};
    }
    // Prefix recovery must not finalize a partial order that can still fill.
    // The exact-order path accounts partial fills; this fallback waits for
    // terminal history and never steals its receipt ownership.
    if((inspected.orders||[]).some(o=>!terminalOrder(o))){
      await this.audit('live_exit_orphan_history_pending',{id:entry.id,ticker:entry.ticker,clientOrderPrefix:prefix,auditContext},'warning');
      return{recovered:false,reason:'broker_exit_history_pending',authoritativeHistory:true};
    }
    if(n(inspected.fillCount)<=0){
      return{recovered:false,reason:'no_authoritative_exit_fill',authoritativeHistory:true};
    }

    const persistedFilled=n(entry.exitFilledCount);
    const persistedNotional=n(entry.exitNotionalCents);
    const persistedFee=n(entry.exitFeeCents);
    const historicalFilled=n(inspected.fillCount);
    const historicalNotional=n(inspected.notionalCents);
    const historicalFee=n(inspected.feePaidCents);
    const missingFill=historicalFilled-persistedFilled;
    const saint=isGoldSaintCapitalEntry(entry);
    const evidenceParent=saint||evidenceOnly&&isAthenaCapitalEntry(entry);
    const saintRows=evidenceParent?saintReceiptsFromAuthenticatedOrders(entry,inspected.orders):null;
    if(evidenceParent&&(!saintRows||Math.abs(saintRows.reduce((n,r)=>n+Number(r.appliedFillCount),0)-historicalFilled)>1e-9
      ||Math.abs(saintRows.reduce((n,r)=>n+Number(r.appliedNotionalCents),0)-historicalNotional)>1e-6
      ||Math.abs(saintRows.reduce((n,r)=>n+Number(r.appliedFeeCents),0)-historicalFee)>1e-6))
      return {recovered:false,reason:'r46_saint_exit_history_economic_conflict'};
    if(evidenceOnly){
      // No financial mutation and no order transport. Only enrich a closed
      // row when every economic component matches the ALREADY closed ledger.
      const old=entry.exitExecutionState||{};
      const settled=old.settlementConfirmed===true;
      const last=saintRows?.find(r=>r.orderId===entry.exitOrderId&&r.appliedFillCount>0);
      if(!settled&&!last)return {recovered:false,reason:'r46_saint_historical_final_order_missing'};
      const state={...old,...(!settled?last:{}),r44OwnedExitReceipts:saintRows};
      const candidate={...entry,exitExecutionState:state};
      const verified=verifyLiveRecoveryParentExit(candidate);
      if(!verified.ok)return {recovered:false,reason:verified.reason};
      assertAccountRecoveryAuthority?.();
      const saved=await this.db.persistClosedSaintExitEvidence(entry,state);
      return {recovered:saved?.ok===true,reason:saved?.reason||'r46_saint_exit_evidence_recovered'};
    }
    // An orphaned pre-repair funded seat is not active broker exposure. Only
    // complete authenticated SELL history can close it; partial history must
    // wait for a separately proven market settlement rather than reopen it.
    if(isLegacyFundedQuarantine(entry) && (n(entry.exitFilledCount)>0
      || Math.abs(missingFill-remainingCount(entry))>1e-7))
      return {recovered:false,reason:'legacy_orphan_sell_history_not_full'};
    const missingNotional=historicalNotional-persistedNotional;
    const missingFee=historicalFee-persistedFee;
    if(missingFill<=1e-9)return{recovered:false,reason:'exit_history_already_persisted'};
    if(missingFill>remainingCount(entry)+1e-6||missingNotional<-1e-6||missingFee<-1e-6||!Number.isFinite(missingNotional)||missingNotional<=0){
      await this.audit('live_exit_orphan_history_conflict',{id:entry.id,ticker:entry.ticker,clientOrderPrefix:prefix,auditContext,historicalFilled,persistedFilled,remaining:remainingCount(entry),historicalNotional,persistedNotional,historicalFee,persistedFee},'error');
      return{recovered:false,reason:'broker_exit_history_conflict'};
    }
    const fillPriceCents=missingNotional/missingFill;
    if(!Number.isFinite(fillPriceCents)||fillPriceCents<0||fillPriceCents>100)return{recovered:false,reason:'broker_exit_history_invalid_price'};
    const lastFilled=[...(inspected.orders||[])].filter((o)=>n(o.fillCount)>0).at(-1)||null;
    // The historical client prefix proves Sagittarius itself submitted the SELL,
    // but an old release may not have durably retained the strategy reason.
    // Use a neutral reconciliation reason unless a durable order receipt exists;
    // this prevents falsely firing profit-continuation side effects.
    const athenaRecovery=isAthenaCapitalEntry(entry)?athenaRecoveredExitEvidence(entry,inspected.orders):null;
    if(isAthenaCapitalEntry(entry)){
      const owned=athenaRecovery?.receipt?.r44OwnedExitReceipts;
      if(!Array.isArray(owned)||Math.abs(owned.reduce((sum,r)=>sum+Number(r.appliedFillCount),0)-historicalFilled)>1e-9
        ||Math.abs(owned.reduce((sum,r)=>sum+Number(r.appliedFeeCents),0)-historicalFee)>1e-6
        ||Math.abs(owned.reduce((sum,r)=>sum+Number(r.appliedNotionalCents),0)-historicalNotional)>1e-6)
        return {recovered:false,reason:'r45_athena_exit_history_economic_conflict'};
    }
    const reason=athenaRecovery?.reason||'broker_reconciled_exit';
    const saintFinal=saintRows?.filter(r=>r.appliedFillCount>0).at(-1)||null;
    const saintState=saintFinal?{...saintFinal,r44OwnedExitReceipts:saintRows}:null;
    const decision={action:'broker_reconciled_exit',reason,peakPriceCents:entry.peakPriceCents,stopPriceCents:entry.stopPriceCents,...(athenaRecovery?.stopTrigger?{r45AthenaStopTrigger:athenaRecovery.stopTrigger}:{})};
    let applied;
    try{
      applied=await this.applyExitFill(entry,decision,{fillCount:missingFill,fillPriceCents,
        exitFeeCents:Math.max(0,missingFee),orderId:athenaRecovery?.lastOrderId||saintFinal?.orderId||lastFilled?.orderId||entry.exitOrderId||null,clearClientId:true,
        // Claim every authenticated historical SELL in the SAME native
        // financial update, including receipts older than the final order.
        exitExecutionState:athenaRecovery?.receipt||saintState||{...(entry.exitExecutionState||{}),
          r44OwnedExitReceipts:(inspected.orders||[]).map(order=>({
            clientOrderId:order.clientOrderId,orderId:order.orderId,
          }))},
        ...(assertAccountRecoveryAuthority?{assertAccountRecoveryAuthority}:{})});
    }catch(error){
      if(liveExitIdentityConflict(error)){
        await this.recordLiveExitIdentityConflict(entry,error,{auditContext});
        return{recovered:false,reason:'broker_exit_history_owner_conflict'};
      }
      if(String(error?.message||'')!=='sag_exit_receipt_concurrent_change')throw error;
      await this.audit('live_exit_orphan_history_concurrent_change',{id:entry.id,ticker:entry.ticker,auditContext},'warning');
      return{recovered:false,reason:'broker_exit_history_concurrent_change'};
    }
    await this.audit('live_exit_orphan_fill_recovered',{id:entry.id,ticker:entry.ticker,concept:entry.conceptName,auditContext,clientOrderPrefix:prefix,missingFill,fillPriceCents,exitFeeCents:Math.max(0,missingFee),historicalFilled,persistedFilled,remainingAfter:applied.remaining,closed:applied.closed,orders:(inspected.orders||[]).map((o)=>({orderId:o.orderId,clientOrderId:o.clientOrderId,fillCount:o.fillCount,status:o.status}))},'warning');
    return{recovered:true,...applied};
  }

  async quarantineZeroInventoryOrphan(entry,{ticker,brokerCount,observation,nowMs=Date.now(),assertAccountRecoveryAuthority=null}={}) {
    assertAccountRecoveryAuthority?.();
    if(!entry||String(entry.mode||'')!=='LIVE'||remainingCount(entry)<=1e-9)return{quarantined:false,reason:'not_quarantinable'};
    if(brokerCount===null||brokerCount===undefined||brokerCount==='')return{quarantined:false,reason:'broker_inventory_unavailable'};
    const authoritativeBrokerCount=Number(brokerCount);
    if(!Number.isFinite(authoritativeBrokerCount))return{quarantined:false,reason:'broker_inventory_unavailable'};
    if(Math.abs(authoritativeBrokerCount)>1e-9)return{quarantined:false,reason:'broker_inventory_nonzero'};
    if(entry.exitClientOrderId)return{quarantined:false,reason:'exact_exit_receipt_present'};
    const state=observation||this.brokerOrphanCandidates.get(entry.id);
    if(!state||n(state.confirmations)<BROKER_ORPHAN_ZERO_CONFIRMATIONS||n(nowMs)-n(state.firstObservedAtMs)<BROKER_ORPHAN_ZERO_MIN_SPAN_MS)return{quarantined:false,reason:'zero_inventory_confirmation_pending'};
    const fresh=typeof this.db.entryById==='function'?await this.db.entryById(entry.id):entry;
    assertAccountRecoveryAuthority?.();
    if(!fresh||remainingCount(fresh)<=1e-9||!['open','exit_pending','pending_recovery'].includes(String(fresh.status||''))||fresh.exitClientOrderId)return{quarantined:false,reason:'entry_changed_before_quarantine'};
    const priorPostExit=fresh.postExitState&&typeof fresh.postExitState==='object'?fresh.postExitState:{};
    // Broker inventory is exactly zero after repeated confirmation. The
    // contracts are already gone at Kalshi. Close the local row without
    // inventing an exit price or P/L. Quarantine would leave a funded orphan
    // and keep blocking new entries.
    if(fresh.mode==='LIVE' && Number(fresh.count)>0 && fresh.entryOrderId){
      const closePatch={
        status:'closed',remainingCount:0,closedAtMs:n(nowMs),updatedAtMs:n(nowMs),
        closeReason:'broker_zero_inventory_closed',
        postExitState:{...priorPostExit,brokerZeroInventoryClose:{
          version:'BOR1',policyRevision:'BOR1-R4-BROKER-FLAT-CLOSE',
          reason:'authoritative_broker_zero_no_own_exit_fill',ticker:String(ticker||fresh.ticker||''),
          brokerCount:0,originalStatus:String(fresh.status||''),originalCount:Number(fresh.count),
          confirmations:n(state.confirmations),firstObservedAtMs:n(state.firstObservedAtMs),
          closedAtMs:n(nowMs),economicClosure:false,pnlInferred:false,exitPriceInferred:false,
          financialStatus:'BROKER_FLAT_FINANCIAL_RECONCILIATION_PENDING',
        }},
      };
      if(!await this.persistLiveExitSnapshot(fresh,closePatch,{assertAccountRecoveryAuthority}))
        return{quarantined:false,closed:false,reason:'entry_changed_before_close'};
      this.brokerOrphanCandidates.delete(fresh.id);
      this.atomicThunderStates.delete(fresh.id);
      this.states.delete(fresh.id);
      this.infinityObservingAudit.delete(fresh.id);
      await this.audit('live_broker_zero_inventory_closed',{
        id:fresh.id,ticker:fresh.ticker,concept:fresh.conceptName,brokerCount:0,
        originalCount:Number(fresh.count),confirmations:n(state.confirmations),
        economicClosure:false,pnlInferred:false,exitPriceInferred:false,
      },'warning');
      return{quarantined:true,closed:true,id:fresh.id,status:'closed',remaining:0};
    }
    const quarantine={
      version:'BOR1',policyRevision:'BOR1-R2-ZERO-INVENTORY-ORPHAN-QUARANTINE',
      reason:'authoritative_broker_zero_no_own_exit_fill',ticker:String(ticker||fresh.ticker||''),
      brokerCount:0,remainingCount:remainingCount(fresh),originalStatus:String(fresh.status||''),
      confirmations:n(state.confirmations),firstObservedAtMs:n(state.firstObservedAtMs),lastObservedAtMs:n(state.lastObservedAtMs),
      quarantinedAtMs:n(nowMs),economicClosure:false,pnlInferred:false,exitPriceInferred:false,
    };
    const quarantinePatch={
      status:BROKER_ORPHAN_STATUS,
      closeReason:'broker_zero_inventory_orphan_quarantined',
      postExitState:{...priorPostExit,brokerOwnershipQuarantine:quarantine},
      updatedAtMs:n(nowMs),
    };
    if(!await this.persistLiveExitSnapshot(fresh,quarantinePatch,{assertAccountRecoveryAuthority}))
      return{quarantined:false,reason:'entry_changed_before_quarantine'};
    this.brokerOrphanCandidates.delete(fresh.id);
    this.atomicThunderStates.delete(fresh.id);
    this.states.delete(fresh.id);
    this.infinityObservingAudit.delete(fresh.id);
    await this.audit('live_broker_ownership_orphan_quarantined',{
      id:fresh.id,ticker:fresh.ticker,concept:fresh.conceptName,brokerCount:0,remainingCount:remainingCount(fresh),
      confirmations:quarantine.confirmations,firstObservedAtMs:quarantine.firstObservedAtMs,lastObservedAtMs:quarantine.lastObservedAtMs,
      policyRevision:quarantine.policyRevision,economicClosure:false,pnlInferred:false,exitPriceInferred:false,
    },'warning');
    return{quarantined:true,id:fresh.id,status:BROKER_ORPHAN_STATUS,remaining:remainingCount(fresh)};
  }

  async reconcileBrokerOwnershipShortfall({ticker,brokerCount=null,entries=[],nowMs=Date.now(),assertAccountRecoveryAuthority=null}={}) {
    assertAccountRecoveryAuthority?.();
    const candidates=(entries||[]).filter((e)=>e&&String(e.mode||'')==='LIVE'&&String(e.ticker||'')===String(ticker||'')&&remainingCount(e)>1e-9);
    let recovered=0;
    const authoritativeNoFill=[];
    for(const original of candidates){
      let entry=typeof this.db.entryById==='function'?await this.db.entryById(original.id):original;
      assertAccountRecoveryAuthority?.();
      if(!entry||remainingCount(entry)<=1e-9||!['open','exit_pending','pending_recovery'].includes(String(entry.status||'')))continue;
      let out=null;
      if(entry.exitClientOrderId){
        this.brokerOrphanCandidates.delete(entry.id);
        const reason=String(entry.closeReason||'broker_reconciled_exit');
        out=await this.reconcileExistingExitIntent(entry,{action:reason,reason,peakPriceCents:entry.peakPriceCents,stopPriceCents:entry.stopPriceCents},
          {assertAccountRecoveryAuthority}).catch(()=>null);
        assertAccountRecoveryAuthority?.();
      }else{
        const prior=this.brokerOrphanCandidates.get(entry.id);
        const historyDue=!prior||n(nowMs)-n(prior.lastHistoryCheckedAtMs)>=BROKER_ORPHAN_HISTORY_RECHECK_MS;
        if(historyDue){
          out=await this.recoverHistoricalExitFill(entry,{auditContext:'broker_reconciliation',
            ...(assertAccountRecoveryAuthority?{assertAccountRecoveryAuthority}:{})}).catch(()=>null);
          assertAccountRecoveryAuthority?.();
          const flat=Number.isFinite(Number(brokerCount))&&Math.abs(Number(brokerCount))<=1e-9;
          const historyMiss=out?.reason==='no_authoritative_exit_fill'&&out?.authoritativeHistory;
          const historyUnknown=flat&&(out?.reason==='broker_exit_history_inconclusive'||out?.reason==='broker_exit_history_reader_unavailable');
          if(historyMiss||historyUnknown){
            const next={
              firstObservedAtMs:prior?.firstObservedAtMs??n(nowMs),lastObservedAtMs:n(nowMs),lastHistoryCheckedAtMs:n(nowMs),
              confirmations:n(prior?.confirmations)+1,brokerCount:n(brokerCount),ticker:String(ticker||entry.ticker||''),
            };
            this.brokerOrphanCandidates.set(entry.id,next);
            authoritativeNoFill.push({entry,observation:next});
          }else if(!out?.recovered&&!out?.closed&&n(out?.filled)<=0){
            this.brokerOrphanCandidates.delete(entry.id);
          }
        }
      }
      if(out?.closed||n(out?.filled)>0||out?.recovered)recovered+=1;
    }
    if(recovered>0){
      // A recovered fill changes the ledger. Never quarantine any sibling row
      // from the stale pre-recovery broker snapshot; the engine must re-read
      // both authorities first.
      for(const x of candidates)this.brokerOrphanCandidates.delete(x.id);
      await this.audit('live_broker_ownership_shortfall_recovery',{ticker,brokerCount,recovered,candidates:candidates.length},'warning');
      return{recovered:true,recoveredEntries:recovered,quarantined:false,quarantinedEntries:0,candidates:candidates.length};
    }

    let quarantined=0;
    // Positive-but-insufficient broker inventory is ambiguous ownership and must
    // remain globally fail-closed. Only repeated exact ZERO inventory can be
    // localized, because there is no broker exposure left for this local row to
    // protect or accidentally sell.
    const authoritativeBrokerCount=(brokerCount===null||brokerCount===undefined||brokerCount==='')?NaN:Number(brokerCount);
    if(Number.isFinite(authoritativeBrokerCount)&&Math.abs(authoritativeBrokerCount)<=1e-9){
      for(const {entry,observation} of authoritativeNoFill){
        const out=await this.quarantineZeroInventoryOrphan(entry,{ticker,brokerCount,observation,nowMs,
          ...(assertAccountRecoveryAuthority?{assertAccountRecoveryAuthority}:{})});
        assertAccountRecoveryAuthority?.();
        if(out?.quarantined)quarantined+=1;
      }
    }else{
      for(const x of candidates)this.brokerOrphanCandidates.delete(x.id);
    }
    return{recovered:false,recoveredEntries:0,quarantined:quarantined>0,quarantinedEntries:quarantined,candidates:candidates.length};
  }


  // Lane C. Does not gate entries. Attributes a proven account settlement to
  // this clone's broker-flat rows only when quantity conservation holds.
  async reconcileBrokerFlatSettlements(){
    if(typeof this.db.liveUnresolvedBrokerFlatEntries!=='function')return {ok:false,reason:'reader_unavailable'};
    if(typeof this.db.liveAccountSettlementProofs!=='function')return {ok:false,reason:'proof_reader_unavailable'};
    const s=this.getSettings();
    const flat=await this.db.liveUnresolvedBrokerFlatEntries(s.ownerId,s.systemName).catch(()=>[]);
    if(!flat.length)return {ok:true,attributed:0};
    const proofs=await this.db.liveAccountSettlementProofs(s.ownerId,{tickers:[...new Set(flat.map(e=>e.ticker))]}).catch(()=>[]);
    const amount=value=>(typeof value==='number'&&Number.isFinite(value)&&value>=0
      ||typeof value==='string'&&/^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(value)&&Number.isFinite(Number(value)))?Number(value):NaN;
    const proofKey=(ticker,p)=>JSON.stringify([ticker,amount(p.exchangeIndex),amount(p.settledAtMs),p.marketResult]);
    const byTicker=new Map();
    const proofQty=new Map();
    for(const p of proofs){
      const proof=p.proof||{};
      const qty=amount(proof.quantity),shard=amount(proof.exchangeIndex),time=amount(proof.settledAtMs);
      if(proof.ticker!==p.ticker||!(qty>0)||!Number.isSafeInteger(shard)||!Number.isSafeInteger(time)
        ||time<=0||time>Date.now()+30000||!['yes','no'].includes(proof.marketResult))continue;
      const key=proofKey(p.ticker,proof);
      proofQty.set(key,(proofQty.get(key)||0)+qty);
      if(!byTicker.has(p.ticker))byTicker.set(p.ticker,[]);
      byTicker.get(p.ticker).push(proof);
    }
    let attributed=0;
    const grouped=new Map();
    for(const e of flat){
      if(!grouped.has(e.ticker))grouped.set(e.ticker,[]);
      grouped.get(e.ticker).push(e);
    }
    for(const [ticker,rows] of grouped){
      const candidates=byTicker.get(ticker)||[],processed=new Set();let financialSeats,ownerMembership,sourceByOrder,members;
      for(const proof of candidates){
        const key=proofKey(ticker,proof),shard=amount(proof.exchangeIndex),net=amount(proof.accountNetQuantity);
        if(processed.has(key)||!Number.isFinite(net))continue;
        const scopedRows=rows.filter(e=>e.ownerId===s.ownerId&&e.systemName===s.systemName&&e.mode==='LIVE'
          &&amount(e.entryConfig?.brokerRouting?.exchangeIndex)===shard&&isBrokerFlatEconomicUnknown(e));
        if(!scopedRows.length)continue;
        if(typeof this.db.liveCapitalTickerHistory!=='function')continue;
        if(financialSeats===undefined){
          try{
            financialSeats=(await this.db.liveCapitalTickerHistory(s.ownerId,ticker)).filter(e=>e.status!=='entry_pending');
            ownerMembership=settlementOwnerMembership(financialSeats.map(e=>e.id));
            sourceByOrder=new Map(financialSeats.map(e=>[e.entryOrderId,e]));members=new Set(financialSeats.map(e=>e.id));
          }catch{financialSeats=null;}
        }
        if(!financialSeats)continue;
        const source=sourceByOrder.get(proof.entryOrderId);
        if(!source||source.entryClientOrderId!==proof.entryClientOrderId||source.status!=='closed'
          ||authorityHash(source.exitExecutionState?.brokerSettlementProof)!==authorityHash(proof))continue;
        let ownership;
        if(['LIVE-MULTISEAT-SETTLEMENT-V3','LIVE-BROKER-FLAT-ECONOMIC-REPLAY-V2'].includes(proof.version)){
          if(!verifySettlementOwnerMembership(source.id,proof.ownerSeatProof))continue;
          const expected=ownerMembership(source.id);
          if(expected.root!==proof.ownerSeatProof.root||expected.count!==proof.ownerSeatProof.count)continue;
          if(scopedRows.some(e=>!members.has(e.id)))continue;
          ownership=id=>({version:'LIVE-BROKER-FLAT-ECONOMIC-REPLAY-V2',ownerSeatProof:ownerMembership(id)});
        }else if(['LIVE-MULTISEAT-SETTLEMENT-V2','LIVE-BROKER-FLAT-ECONOMIC-REPLAY-V1'].includes(proof.version)){
          const ids=proof.ownerSeatIds,members=Array.isArray(ids)?new Set(ids):null;
          if(!members||ids.some(id=>typeof id!=='string'||!id.trim())||members.size!==ids.length
            ||scopedRows.some(e=>!members.has(e.id)))continue;
          // Retain the proven legacy owner set without copying its entire ID
          // list into every new receipt. Existing V1 receipts remain readable.
          const legacyMembership=settlementOwnerMembership(ids);
          ownership=id=>({version:'LIVE-BROKER-FLAT-ECONOMIC-REPLAY-V2',ownerSeatProof:legacyMembership(id)});
        }else continue;
        const decision=attributeVerifiedSettlementToBrokerFlat({
          marketResult:proof.marketResult,accountNetQuantity:net,
          payoutCents:proof.marketResult==='no'?0:100,settledAtMs:amount(proof.settledAtMs),
          ticker,alreadySettledSameSide:proofQty.get(key),brokerFlatRows:scopedRows,
        });
        if(!decision.ok)continue;
        processed.add(key);const byId=new Map(scopedRows.map(e=>[e.id,e]));
        for(const alloc of decision.allocations){
          const entry=byId.get(alloc.entryId);
          if(!entry)continue;
          const commit=await this.db.finalizeBrokerFlatEconomics(entry,{
            type:'settlement',receiptAtMs:Number(alloc.settledAtMs),
            grossProceedsCents:alloc.proceedsCents,exitFeeCents:0,provenance:{
              ...ownership(entry.id),ticker,marketResult:alloc.marketResult,
              // Account identity is inherited from the proven source receipt.
              // It must never be filled in from the target ledger or a default.
              exchangeIndex:proof.exchangeIndex,accountNetQuantity:net,
              quantity:alloc.quantity,soldCount:0,soldProceedsCents:0,soldFeeCents:0,
              revenueCents:alloc.proceedsCents,settledAtMs:alloc.settledAtMs,
              entryOrderId:entry.entryOrderId,entryClientOrderId:entry.entryClientOrderId,
              source:'account_settlement_sibling_attribution',
            },
          }).catch((error)=>{
            this.audit?.('live_broker_flat_attribution_rejected',{id:entry.id,ticker,reason:String(error?.message||error)},'warning').catch(()=>{});
            return null;
          });
          if(commit?.applied)attributed++;
        }
      }
    }
    return {ok:true,attributed};
  }

  setState(entry, state) {
    this.states.set(entry.id, { ...state, updatedAtMs: Date.now() });
  }

  async audit(event, data = {}, level = 'info') {
    await this.db.audit(level, event, data).catch(() => {});
  }

  stopLossWatchdogStakeBasisCents(entry) {
    // Use the immutable original filled exposure, not the mutable remaining
    // quantity and not today's settings. This keeps thresholds stable across
    // settings edits and unavoidable partial exits, and it also handles a
    // partial entry fill according to the capital actually put at risk.
    const entryPrice = n(entry?.entryPriceCents);
    const originalCount = n(entry?.count);
    const actualOriginalNotional = entryPrice > 0 && originalCount > 0 ? entryPrice * originalCount : 0;
    if (actualOriginalNotional > 0) return actualOriginalNotional;
    const frozenStake = n(entry?.entryConfig?.stakeCents);
    if (frozenStake > 0) return frozenStake;
    return STOP_LOSS_WATCHDOG.referenceStakeCents;
  }

  stopLossWatchdogThresholds(entry) {
    return stopLossWatchdogThresholdsForStakeCents(this.stopLossWatchdogStakeBasisCents(entry));
  }

  async stopGuardLearningProfile(entry, bid, penetrationCents, cohort = {}) {
    if (typeof this.learning?.stopGuardProfile !== 'function') return null;
    return this.learning.stopGuardProfile({
      ticker:entry.ticker,
      title:entry.marketTitle || '',
      conceptName:entry.conceptName,
      sourceFeeder:entry.sourceFeeder || null,
      mode:entry.mode || 'SIMULATION',
      entryPriceCents:n(entry.entryPriceCents),
      totalDropCents:n(cohort.triggerDropCents,Math.max(0,n(entry.entryPriceCents)-n(bid))),
      gameMinutes:gameMinutesAtHunterEntry(entry),
      crashBucket:cohort.crashBucket || null,
      penetrationCents,
      minimumObservations:ULTIMATE_STOP_GUARD.minimumLearningObservations,
    }).catch(() => null);
  }


  async stopLossWatchdogLearningProfile(entry, bid, cohort = {}) {
    const fn = this.learning?.lossWatchdogProfile;
    if (typeof fn !== 'function') return null;
    return fn.call(this.learning, {
      ticker:entry.ticker,
      title:entry.marketTitle || '',
      conceptName:entry.conceptName,
      sourceFeeder:entry.sourceFeeder || null,
      mode:entry.mode || 'SIMULATION',
      entryPriceCents:n(entry.entryPriceCents),
      totalDropCents:n(cohort.triggerDropCents,Math.max(0,n(entry.entryPriceCents)-n(bid))),
      gameMinutes:gameMinutesAtHunterEntry(entry),
      crashBucket:cohort.crashBucket || null,
      minimumObservations:STOP_LOSS_WATCHDOG.minimumLearningObservations,
    }).catch(() => null);
  }

  async beginStopGuardLearningEpisode(entry, triggerStage, { triggerPriceCents=0, triggerLossCents=0, dangerLineCents=0, crash=null, coverageKind='causal_from_trigger', atMs=Date.now(), triggerWitness=null } = {}) {
    if (typeof this.learning?.beginStopGuardRecoveryEpisode !== 'function') return null;
    try {
      return await this.learning.beginStopGuardRecoveryEpisode(entry, { triggerStage, triggerPriceCents, triggerLossCents, dangerLineCents, crash, coverageKind, atMs, triggerWitness });
    } catch (error) {
      await this.audit('stop_guard_recovery_learning_episode_error', {
        id:entry?.id, ticker:entry?.ticker, concept:entry?.conceptName, triggerStage,
        error:String(error?.message || error), evidenceVersion:STOP_GUARD_RECOVERY_LEARNING.version,
      }, 'warning');
      return null;
    }
  }

  notifyPositionClosed(entry) {
    if (!this.onPositionClosed || !entry?.id) return false;
    const snapshot=structuredClone(entry);
    queueMicrotask(()=>{
      // Preserve the original one-microtask handoff timing (including GH/CW
      // settlement), while capturing both synchronous and async callback errors.
      let pending;
      try {pending=this.onPositionClosed(snapshot);} catch(error){pending=Promise.reject(error);}
      Promise.resolve(pending).catch((error)=>{
        void this.audit('position_closed_handoff_failed',{id:snapshot.id,ticker:snapshot.ticker,concept:snapshot.conceptName,closeReason:snapshot.closeReason,message:String(error?.message||error)},'error').catch(()=>{});
      });
    });
    return true;
  }

  async verifyFrozenAuroraTouch(entry, q, dangerLineCents) {
    const danger=Math.max(0,n(dangerLineCents));
    await this.market.ensureFreshBook(entry.ticker, STOP_LOSS_WATCHDOG.maximumBookAgeMs).catch(()=>null);
    const now=Date.now();
    const freshQ=this.market.getQuote(entry.ticker)||q;
    const book=this.market.getBook?.(entry.ticker);
    const bookMs=n(book?.updatedAtMs,n(freshQ?.updatedAtMs));
    const ageMs=bookMs>0?now-bookMs:Infinity;
    const bid=n(freshQ?.yesBid),ask=n(freshQ?.yesAsk);
    const bookFresh=Boolean(book&&bookMs>0&&ageMs>=-STOP_LOSS_WATCHDOG.maximumFutureBookSkewMs&&ageMs<=STOP_LOSS_WATCHDOG.maximumBookAgeMs&&!freshQ?.bookInvalid&&bid>0&&ask>0&&bid<=ask);
    const residual=stopGuardQuantityPair(entry.count,entry.remainingCount)?.trackedCount;
    const probeQty=residual==null?0:Math.min(1,residual);
    const exec=bookFresh&&probeQty>0?this.market.executableBid?.(entry.ticker,probeQty,1):null;
    const executable=Boolean(exec?.full&&n(exec.filled)+1e-9>=probeQty&&probeQty>0&&n(exec.avgCents)>0);
    const executableBidCents=executable?n(exec.avgCents):0;
    const confirmed=Boolean(bookFresh&&executable&&bid<=danger+1e-9&&executableBidCents<=danger+1e-9);
    let reason='verified_executable_touch';
    if(!bookFresh)reason='book_not_fresh_or_valid';
    else if(!executable)reason='no_executable_bid';
    else if(bid>danger+1e-9)reason='fresh_bid_above_danger';
    else if(executableBidCents>danger+1e-9)reason='executable_bid_above_danger';
    return {confirmed,reason,quote:freshQ,bookMs,bookAgeMs:ageMs,bidCents:bid,askCents:ask,executableBidCents,dangerLineCents:danger,verifiedAtMs:now};
  }

  async persistStopLossWatchdog(entry, state, guardState, q, { nonBlocking = false } = {}) {
    const persisted = { ...state, phase:guardState, updatedAtMs:Date.now() };
    const container = stopGuardContainerWithWatchdog(entry, persisted);
    await this.db.updateEntry(entry.id, {
      stopGuardState:container,
      currentPriceCents:n(q?.yesBid, entry.currentPriceCents),
      peakPriceCents:Math.max(n(entry.peakPriceCents, entry.entryPriceCents), n(q?.yesBid)),
      updatedAtMs:Date.now(),
      volume24h:q?.volume24h || entry.volume24h,
    });
    entry.stopGuardState = container;
    entry.currentPriceCents = n(q?.yesBid, entry.currentPriceCents);
    this.setState(entry, {
      action:'hold', guardState,
      stopLossWatchdog:STOP_LOSS_WATCHDOG.version,
      stopLossWatchdogLossCents:n(state.currentLossCents),
      stopLossWatchdogPeakLossCents:n(state.peakLossCents),
      stopLossWatchdogLearningRate:state.profile?.smoothedRecoveryRate ?? null,
      stopLossWatchdogLearningObservations:state.profile?.totalObservations ?? 0,
      stopLossWatchdogLearningSpecificity:state.profile?.specificity ?? null,
      stopLossWatchdogStructureStrong:Boolean(state.structureStrong),
      stopLossWatchdogCrashPhase:String(state.crash?.phase || 'NORMAL'),
      stopLossWatchdogLowerLows:n(state.lowerLowCount),
      stopLossWatchdogConsecutiveDown:n(state.consecutiveDown),
      stopPriceCents:Math.max(0,n(entry.entryPriceCents)-stopLossForEntry(entry,this.getSettings())),
    });
    return nonBlocking
      ? { handled:false, observed:true, result:{ protected:true, action:'stop_loss_watchdog_observation', guardState } }
      : { handled:true, result:{ protected:true, action:'stop_loss_watchdog', guardState } };
  }

  async clearStopLossWatchdog(entry, q, state, reason='recovered_below_reset') {
    const current = entry?.stopGuardState && typeof entry.stopGuardState === 'object' ? entry.stopGuardState : {};
    const container = current.version === ULTIMATE_STOP_GUARD.version ? { ...current } : {};
    delete container.watchdog;
    await this.db.updateEntry(entry.id, {
      stopGuardState:container,
      currentPriceCents:n(q?.yesBid,entry.currentPriceCents),
      updatedAtMs:Date.now(),
    });
    entry.stopGuardState = container;
    await this.audit('slw1_cleared', {
      id:entry.id,ticker:entry.ticker,concept:entry.conceptName,reason,
      currentLossCents:n(state?.currentLossCents),peakLossCents:n(state?.peakLossCents),
      armedAtMs:n(state?.armedAtMs),observations:n(state?.observationCount),
    });
    return { handled:false, cleared:true };
  }

  async handleStopLossWatchdog(entry, q, settings, { observationOnly = false } = {}) {
    if (FEEDER_CONCEPTS.has(entry.conceptName) || Boolean(q?.result) || finalMarket(q)) return { handled:false };
    const bid0=n(q?.yesBid);
    if (bid0<=0) return { handled:false };
    const stopLoss=stopLossForEntry(entry,settings);
    const danger=Math.max(0,n(entry.entryPriceCents)-stopLoss);
    // Once the immutable model stop is touched, SLW1 gets completely out of the
    // way. Standard U-SG1 owns everything from the Danger Line downward.
    if (bid0<=danger || stopGuardState(entry)) return { handled:false };

    const lossThresholds=this.stopLossWatchdogThresholds(entry);
    let state=stopLossWatchdogState(entry);
    const quantities=stopGuardQuantityPair(entry.count,entry.remainingCount);
    if(!quantities)return {handled:true,result:{protected:true,action:'stop_guard_quantity_unverified',guardState:'STOP_GUARD_QUANTITY_UNVERIFIED'}};
    const optimisticNet0=this.aggregateExecutableNetCents(entry,quantities.trackedCount,bid0,settings);
    const optimisticLoss0=optimisticNet0==null?0:Math.max(0,-optimisticNet0);
    if (!state && optimisticLoss0 + 1e-9 < lossThresholds.wakeLossCents) return { handled:false };

    await this.market.ensureFreshBook(entry.ticker, STOP_LOSS_WATCHDOG.maximumBookAgeMs).catch(() => null);
    const freshQ=this.market.getQuote(entry.ticker)||q;
    const bid=n(freshQ?.yesBid,bid0),ask=n(freshQ?.yesAsk);
    const book=this.market.getBook?.(entry.ticker);
    const bookMs=n(book?.updatedAtMs,n(freshQ?.updatedAtMs));
    const bookAgeMs=bookMs>0?Date.now()-bookMs:Infinity;
    const bookFresh=Boolean(book&&bookMs>0&&bookAgeMs>=-STOP_LOSS_WATCHDOG.maximumFutureBookSkewMs&&bookAgeMs<=STOP_LOSS_WATCHDOG.maximumBookAgeMs&&!freshQ?.bookInvalid&&bid>0&&ask>0&&bid<=ask);
    const count=remainingCount(entry);
    const optimisticNet=this.aggregateExecutableNetCents(entry,count,bid,settings);
    const optimisticLoss=optimisticNet==null?0:Math.max(0,-optimisticNet);
    const exec=bookFresh?this.market.executableBid?.(entry.ticker,count,1):null;
    const executableFull=Boolean(exec?.full&&n(exec.filled)+1e-9>=count&&n(exec.avgCents)>0);
    const executableNet=executableFull?this.aggregateExecutableNetCents(entry,count,n(exec.avgCents),settings,exec?.consumedLevels):null;
    const executableLoss=executableNet==null?0:Math.max(0,-executableNet);
    const observedLoss=Math.max(optimisticLoss,executableLoss);

    if (state && observedLoss <= lossThresholds.resetLossCents) return this.clearStopLossWatchdog(entry,freshQ,state);
    if (!state && observedLoss + 1e-9 < lossThresholds.wakeLossCents) return { handled:false };

    const now=Date.now();
    const observedBookMs=Math.max(1,bookMs||n(freshQ?.updatedAtMs,now));
    const currentDrop=Math.max(0,n(entry.entryPriceCents)-bid);
    const triggerSnapshot=!state?captureStopGuardLearningTrigger(entry,{triggerStage:'SLW1',triggerPriceCents:executableFull?n(exec.avgCents,bid):bid,triggerLossCents:observedLoss,dangerLineCents:danger,crash:typeof this.learning?.crashState==='function'?this.learning.crashState(entry.ticker)||{}:{},coverageKind:'causal_from_trigger',atMs:now},freshQ,book):null;
    const refreshProfile=!state||now-n(state.profileUpdatedAtMs)>=60_000
      ||(state.profile!=null&&state.profile.decisionPolicyRevision!==STOP_GUARD_RECOVERY_LEARNING.decisionPolicyRevision);
    const profile=refreshProfile?await this.stopLossWatchdogLearningProfile(entry,bid,{triggerDropCents:state?.recoveryLearningTriggerDropCents??currentDrop,crashBucket:state?.recoveryLearningCrashBucket||null}):(state.profile||null);
    const crash=typeof this.learning?.crashState==='function'?(this.learning.crashState(entry.ticker)||{}):{};

    if(!state){
      state={
        version:STOP_LOSS_WATCHDOG.version,phase:'SLW1_ARMED',armedAtMs:now,lastObservedBookMs:bookFresh?observedBookMs:0,
        observationCount:bookFresh?1:0,lastBidCents:bid,minBidCents:bid,lowerLowCount:0,consecutiveDown:0,
        stableObservations:1,upwardTicks:0,reboundFromTroughCents:0,currentLossCents:observedLoss,peakLossCents:observedLoss,
        optimisticLossCents:optimisticLoss,executableLossCents:executableFull?executableLoss:null,executableFull,bookFresh,
        structureStrong:false,profile,profileUpdatedAtMs:now,
        stakeNormalization:{...lossThresholds},
        recoveryLearningTriggerDropCents:currentDrop,recoveryLearningCrashBucket:String(profile?.crashBucket||'UNKNOWN'),recoveryLearningGameMinutesAtEntry:gameMinutesAtHunterEntry(entry),recoveryLearningEpisodeVersion:null,recoveryLearningCoverageKind:'causal_from_trigger',crash:{phase:String(crash.phase||'NORMAL'),lowerLowCount:n(crash.lowerLowCount),reboundCents:n(crash.reboundCents),stableObservations:n(crash.stableObservations),upwardTicks:n(crash.upwardTicks)},
      };
      await this.audit('slw1_armed',{id:entry.id,ticker:entry.ticker,concept:entry.conceptName,bidCents:bid,currentLossCents:observedLoss,wakeLossCents:lossThresholds.wakeLossCents,stakeBasisCents:lossThresholds.basisStakeCents,stakeNormalizationRevision:lossThresholds.policyRevision,executableFull,learningRate:profile?.smoothedRecoveryRate??null,learningObservations:profile?.totalObservations??0,learningSpecificity:profile?.specificity??null,learningEvidenceVersion:profile?.evidenceVersion??STOP_GUARD_RECOVERY_LEARNING.version});
      state.recoveryLearningTrigger=triggerSnapshot;
      const learningEpisode=await this.beginStopGuardLearningEpisode(triggerSnapshot.entry,'SLW1',triggerSnapshot.options);
      if(learningEpisode) {state={...state,recoveryLearningEpisodeVersion:STOP_GUARD_RECOVERY_LEARNING.version,recoveryLearningCoverageKind:learningEpisode.coverageKind||triggerSnapshot.options.coverageKind};delete state.recoveryLearningTrigger;}
    } else if(bookFresh&&observedBookMs>n(state.lastObservedBookMs)){
      const priorBid=n(state.lastBidCents,bid);
      const newLow=bid<n(state.minBidCents,bid);
      const minBid=Math.min(n(state.minBidCents,bid),bid);
      const lowerLowCount=n(state.lowerLowCount)+(newLow?1:0);
      const consecutiveDown=bid<priorBid?n(state.consecutiveDown)+1:bid>priorBid?0:n(state.consecutiveDown);
      const stableObservations=bid>=priorBid?n(state.stableObservations)+1:0;
      const upwardTicks=bid>priorBid?n(state.upwardTicks)+1:bid<priorBid?0:n(state.upwardTicks);
      state={...state,recoveryLearningTriggerDropCents:state.recoveryLearningTriggerDropCents??currentDrop,recoveryLearningCrashBucket:state.recoveryLearningCrashBucket||String(profile?.crashBucket||'UNKNOWN'),recoveryLearningGameMinutesAtEntry:state.recoveryLearningGameMinutesAtEntry??gameMinutesAtHunterEntry(entry),lastObservedBookMs:observedBookMs,observationCount:n(state.observationCount)+1,lastBidCents:bid,minBidCents:minBid,lowerLowCount,consecutiveDown,stableObservations,upwardTicks,reboundFromTroughCents:Math.max(0,bid-minBid),currentLossCents:observedLoss,peakLossCents:Math.max(n(state.peakLossCents),observedLoss),optimisticLossCents:optimisticLoss,executableLossCents:executableFull?executableLoss:null,executableFull,bookFresh,profile,profileUpdatedAtMs:refreshProfile?now:state.profileUpdatedAtMs,crash:{phase:String(crash.phase||'NORMAL'),lowerLowCount:n(crash.lowerLowCount),reboundCents:n(crash.reboundCents),stableObservations:n(crash.stableObservations),upwardTicks:n(crash.upwardTicks)}};
    } else {
      state={...state,recoveryLearningTriggerDropCents:state.recoveryLearningTriggerDropCents??currentDrop,recoveryLearningCrashBucket:state.recoveryLearningCrashBucket||String(profile?.crashBucket||'UNKNOWN'),recoveryLearningGameMinutesAtEntry:state.recoveryLearningGameMinutesAtEntry??gameMinutesAtHunterEntry(entry),currentLossCents:observedLoss,peakLossCents:Math.max(n(state.peakLossCents),observedLoss),optimisticLossCents:optimisticLoss,executableLossCents:executableFull?executableLoss:null,executableFull,bookFresh,profile,profileUpdatedAtMs:refreshProfile?now:state.profileUpdatedAtMs,crash:{phase:String(crash.phase||'NORMAL'),lowerLowCount:n(crash.lowerLowCount),reboundCents:n(crash.reboundCents),stableObservations:n(crash.stableObservations),upwardTicks:n(crash.upwardTicks)}};
    }

    if(state&&state.recoveryLearningEpisodeVersion!==STOP_GUARD_RECOVERY_LEARNING.version){
      const snapshot=state.recoveryLearningTrigger?.version===SGRL_CAUSAL_REVISION?state.recoveryLearningTrigger:null;
      const retryCoverage=snapshot?.options?.coverageKind||'partial_from_upgrade';
      const migratedEpisode=await this.beginStopGuardLearningEpisode(snapshot?.entry||entry,'SLW1',snapshot?.options||{triggerPriceCents:executableFull?n(exec?.avgCents,bid):bid,triggerLossCents:observedLoss,dangerLineCents:danger,crash,coverageKind:retryCoverage,atMs:now});
      if(migratedEpisode) {state={...state,recoveryLearningEpisodeVersion:STOP_GUARD_RECOVERY_LEARNING.version,recoveryLearningCoverageKind:migratedEpisode.coverageKind||retryCoverage};delete state.recoveryLearningTrigger;}
    }

    const spreadOk=ask>0&&(ask-bid)<=conceptMaxSpread(settings,entry.conceptName);
    const structureStrong=n(state.reboundFromTroughCents)>=STOP_LOSS_WATCHDOG.minimumReboundCents&&n(state.stableObservations)>=STOP_LOSS_WATCHDOG.minimumStableObservations&&n(state.upwardTicks)>=STOP_LOSS_WATCHDOG.minimumUpwardTicks&&spreadOk;
    const observations=n(profile?.totalObservations);
    const learnedRate=n(profile?.smoothedRecoveryRate,0.5);
    const historicalStrong=observations>=STOP_LOSS_WATCHDOG.minimumLearningObservations&&learnedRate>=STOP_LOSS_WATCHDOG.strongRecoveryRate;
    const historicalWeak=observations>=STOP_LOSS_WATCHDOG.minimumLearningObservations&&learnedRate<=STOP_LOSS_WATCHDOG.weakRecoveryRate;
    const liveDeteriorating=n(state.lowerLowCount)>=STOP_LOSS_WATCHDOG.minimumLowerLowsForDead&&n(state.consecutiveDown)>=STOP_LOSS_WATCHDOG.minimumConsecutiveDownForDead;
    const crashDeteriorating=String(crash.phase||'')==='CRASHING'&&n(crash.lowerLowCount)>=STOP_LOSS_WATCHDOG.crashOverrideLowerLows&&n(crash.reboundCents)<STOP_LOSS_WATCHDOG.minimumReboundCents&&n(crash.upwardTicks)===0;
    state={...state,structureStrong,historicalStrong,historicalWeak,liveDeteriorating,crashDeteriorating};

    if(!bookFresh){
      return this.persistStopLossWatchdog(entry,state,'SLW1_DATA_HOLD',freshQ,{nonBlocking:observationOnly});
    }

    const enoughFresh=n(state.observationCount)>=STOP_LOSS_WATCHDOG.minimumFreshObservations;
    const watchdogAgeMs=Math.max(0,now-n(state.armedAtMs,now));
    const liveOverrideAgeMs=historicalStrong?STOP_LOSS_WATCHDOG.strongHistorySevereGraceMs:STOP_LOSS_WATCHDOG.minimumLiveOverrideAgeMs;
    const weakOverrideAgeMs=historicalWeak?STOP_LOSS_WATCHDOG.weakHistoryGraceMs:liveOverrideAgeMs;
    const learnedDead=enoughFresh&&historicalWeak&&liveDeteriorating&&!structureStrong&&watchdogAgeMs>=STOP_LOSS_WATCHDOG.weakHistoryGraceMs;
    // R41: new Hunter-only history is advisory. Cold-start/unknown evidence is
    // deliberately given the empirically replayed 25-minute recovery window so
    // SLW1 does not collapse back into a disguised tight fixed stop. Strong
    // history may buy five more minutes, while mature weak evidence can shorten
    // the override to five minutes.
    const severeLiveDead=enoughFresh&&observedLoss>=lossThresholds.severeLossCents&&liveDeteriorating&&!structureStrong
      &&watchdogAgeMs>=weakOverrideAgeMs;
    const crashDead=enoughFresh&&observedLoss>=lossThresholds.severeLossCents&&crashDeteriorating&&!structureStrong
      &&watchdogAgeMs>=weakOverrideAgeMs;
    const severeStalled=enoughFresh&&observedLoss>=lossThresholds.severeLossCents&&!structureStrong
      &&n(state.reboundFromTroughCents)<STOP_LOSS_WATCHDOG.minimumReboundCents
      &&watchdogAgeMs>=STOP_LOSS_WATCHDOG.severeStallMs;
    // A near-total executable loss that has remained structurally dead for a
    // long interval must not be kept alive by a prior, even a strong one.
    const catastrophicStalled=enoughFresh&&observedLoss>=lossThresholds.catastrophicLossCents&&!structureStrong
      &&watchdogAgeMs>=STOP_LOSS_WATCHDOG.catastrophicStallMs;
    state={...state,watchdogAgeMs,liveOverrideAgeMs,weakOverrideAgeMs,severeLiveDead,severeStalled,catastrophicStalled};
    if(learnedDead||crashDead||severeLiveDead||severeStalled||catastrophicStalled){
      const reason=learnedDead?'slw1_historical_dead_market'
        :crashDead?'slw1_crash_dead_market'
          :catastrophicStalled?'slw1_catastrophic_stall'
            :severeLiveDead?'slw1_severe_live_deterioration'
              :'slw1_severe_stall';
      const merged={
        version:ULTIMATE_STOP_GUARD.version,phase:'SLW1_EXIT_COMMITTED',armedAtMs:n(state.armedAtMs),dangerLineCents:danger,stopLossCents:stopLoss,
        zone:'EARLY_WATCHDOG',penetrationCents:0,minBidCents:n(state.minBidCents,bid),lastBidCents:bid,lastObservedQuoteMs:n(freshQ?.updatedAtMs,observedBookMs),
        profile,profileUpdatedAtMs:n(state.profileUpdatedAtMs),structureStrong:false,watchdog:state,
      };
      await this.audit('slw1_dead_market_detected',{id:entry.id,ticker:entry.ticker,concept:entry.conceptName,reason,bidCents:bid,currentLossCents:observedLoss,peakLossCents:n(state.peakLossCents),observations:n(state.observationCount),lowerLowCount:n(state.lowerLowCount),consecutiveDown:n(state.consecutiveDown),watchdogAgeMs,historicalStrong,historicalWeak,structureStrong,liveDeteriorating,crashDeteriorating,learningRate:profile?.smoothedRecoveryRate??null,learningObservations:profile?.totalObservations??0,learningEvidenceVersion:profile?.evidenceVersion??STOP_GUARD_RECOVERY_LEARNING.version,crashPhase:String(crash.phase||'NORMAL'),crashLowerLowCount:n(crash.lowerLowCount),observationOnly},'warning');
      if(observationOnly){
        await this.audit('slw1_dead_market_observed_above_aurora',{id:entry.id,ticker:entry.ticker,concept:entry.conceptName,reason,bidCents:bid,dangerLineCents:danger,policy:'OBSERVATION_ONLY_UNTIL_VERIFIED_AURORA_TOUCH'},'warning');
        return this.persistStopLossWatchdog(entry,{...state,deadMarketReason:reason,deadMarketObservedAtMs:now},'SLW1_OBSERVE_ONLY_DEAD',freshQ,{nonBlocking:true});
      }
      return this.commitStopGuardExit(entry,freshQ,merged,reason);
    }

    const recoveryGrace=!structureStrong&&observedLoss>=lossThresholds.severeLossCents&&watchdogAgeMs<weakOverrideAgeMs;
    const guardState=structureStrong?'SLW1_ALIVE':recoveryGrace?(historicalStrong?'SLW1_HISTORY_GRACE':'SLW1_RECOVERY_GRACE'):'SLW1_DANGER';
    return this.persistStopLossWatchdog(entry,state,guardState,freshQ,{nonBlocking:observationOnly});
  }

  async persistStopGuardHold(entry, q, state, guardState) {
    const bid = n(q?.yesBid, n(entry.currentPriceCents));
    const peak = Math.max(n(entry.peakPriceCents, entry.entryPriceCents), bid);
    const persisted = { ...state, phase:guardState, updatedAtMs:Date.now() };
    await this.db.updateEntry(entry.id, {
      currentPriceCents:bid,
      peakPriceCents:peak,
      stopPriceCents:n(state.dangerLineCents),
      stopGuardState:persisted,
      updatedAtMs:Date.now(),
      volume24h:q?.volume24h || entry.volume24h,
    });
    entry.stopGuardState = persisted;
    entry.currentPriceCents = bid;
    entry.peakPriceCents = peak;
    entry.stopPriceCents = n(state.dangerLineCents);
    this.setState(entry, {
      action:'hold',
      guardState,
      currentPriceCents:bid,
      peakPriceCents:peak,
      stopPriceCents:n(state.dangerLineCents),
      hardStopCents:n(state.dangerLineCents),
      stopGuardVersion:ULTIMATE_STOP_GUARD.version,
      stopGuardZone:state.zone,
      stopGuardPenetrationCents:state.penetrationCents,
      stopGuardMinBidCents:state.minBidCents,
      stopGuardReboundCents:state.reboundFromTroughCents,
      stopGuardDeadlineMs:state.deadlineMs,
      stopGuardLearningRate:state.profile?.smoothedRecoveryRate ?? null,
      stopGuardLearningObservations:state.profile?.totalObservations ?? 0,
      stopGuardLearningSpecificity:state.profile?.specificity ?? null,
      stopGuardStructureStrong:Boolean(state.structureStrong),
    });
    return { handled:true, result:{ protected:true, action:'stop_guard', guardState } };
  }

  async commitStopGuardExit(entry, q, state, exitReason) {
    if(isFrozenAuroraEntry(entry)){
      const danger=Math.max(0,n(entry.entryPriceCents)-stopLossForEntry(entry));
      const verification=await this.verifyFrozenAuroraTouch(entry,q,danger);
      // A prior touch grants a recovery episode, not authority to commit on
      // stale quotes. Preserve the two-confirmation recovery doctrine, while
      // preventing a newly recovered executable book from being stopped on
      // the stale evaluation that triggered the deadline branch.
      const priorTouch=state?.auroraTouchVerification==='FRESH_EXECUTABLE_BOOK'
        &&n(state.auroraTouchVerifiedAtMs)>0&&n(state.auroraTouchBookMs)>0
        &&Math.abs(n(state.dangerLineCents,-1)-danger)<1e-9
        &&n(state.auroraTouchBidCents)>0&&n(state.auroraTouchBidCents)<=danger+1e-9
        &&n(state.auroraTouchExecutableBidCents)>0&&n(state.auroraTouchExecutableBidCents)<=danger+1e-9;
      const freshExecutable=verification.reason==='verified_executable_touch'||verification.reason==='fresh_bid_above_danger'||verification.reason==='executable_bid_above_danger';
      const reclaimLine=danger+ULTIMATE_STOP_GUARD.reclaimBufferCents;
      const reclaimDepth=freshExecutable&&verification.bidCents>=reclaimLine&&verification.executableBidCents>=reclaimLine
        ?this.market.executableBid?.(entry.ticker,remainingCount(entry),reclaimLine):null;
      const recovered=Boolean(reclaimDepth?.full&&n(reclaimDepth.filled)+1e-9>=remainingCount(entry)&&n(reclaimDepth.avgCents)>=reclaimLine);
      if(!freshExecutable||(!priorTouch&&!verification.confirmed)||recovered){
        await this.audit('aurora_commit_revalidation_hold',{id:entry.id,ticker:entry.ticker,concept:entry.conceptName,exitReason,dangerLineCents:danger,bidCents:verification.bidCents,executableBidCents:verification.executableBidCents,reason:recovered?'fresh_reclaim_observed':verification.reason},'warning');
        // Do not advance the old observation cursor here: the next normal
        // guard evaluation owns the independent reclaim confirmation count.
        if(priorTouch)return this.persistStopGuardHold(entry,freshExecutable?(verification.quote||q):q,state,recovered?'USG1_RECLAIMING':'AURORA_TOUCH_UNVERIFIED');
        return {handled:true,result:{protected:true,action:'aurora_touch_unverified_hold',guardState:'AURORA_TOUCH_UNVERIFIED'}};
      }
      q=verification.quote||q;
      state={...state,dangerLineCents:danger,stopLossCents:stopLossForEntry(entry),
        ...(verification.confirmed?{auroraTouchVerifiedAtMs:verification.verifiedAtMs,auroraTouchBookMs:verification.bookMs,auroraTouchBidCents:verification.bidCents,auroraTouchExecutableBidCents:verification.executableBidCents,auroraTouchVerification:'FRESH_EXECUTABLE_BOOK'}:{})};
    }
    const bid = n(q?.yesBid, n(entry.currentPriceCents));
    const danger = n(state.dangerLineCents);
    const committedState = {
      ...state,
      phase:'EXIT_COMMITTED',
      exitReason,
      exitCommittedAtMs:Date.now(),
      exitBidCents:bid,
      updatedAtMs:Date.now(),
    };
    if(isAthenaCapitalEntry(entry)){
      const t=athenaStopTrigger(entry,{confirmed:state.auroraTouchVerification==='FRESH_EXECUTABLE_BOOK',dangerLineCents:danger,bidCents:state.auroraTouchBidCents,executableBidCents:state.auroraTouchExecutableBidCents,verifiedAtMs:state.auroraTouchVerifiedAtMs,bookMs:state.auroraTouchBookMs});
      if(t)committedState.r45AthenaStopTrigger=t;
    }
    await this.db.updateEntry(entry.id, {
      stopGuardState:committedState,
      currentPriceCents:bid,
      stopPriceCents:danger,
      updatedAtMs:Date.now(),
    });
    entry.stopGuardState = committedState;
    const decision = {
      action:'hard_stop',
      exitPriceCents:danger,
      liveExitPriceCents:bid,
      reason:'hard_stop_loss',
      guardState:exitReason === 'emergency_boundary' ? 'USG1_EMERGENCY_EXIT' : 'USG1_EXIT',
      stopPriceCents:danger,
      peakPriceCents:Math.max(n(entry.peakPriceCents, entry.entryPriceCents), bid),
      stopGuardVersion:ULTIMATE_STOP_GUARD.version,
      stopGuardExitReason:exitReason,
      stopGuardZone:state.zone,
      stopGuardPenetrationCents:state.penetrationCents,
      stopGuardLearningRate:state.profile?.smoothedRecoveryRate ?? null,
      stopGuardLearningObservations:state.profile?.totalObservations ?? 0,
    };
    this.setState(entry, decision);
    await this.audit('usg1_exit_committed', {
      id:entry.id, ticker:entry.ticker, concept:entry.conceptName, exitReason,
      dangerLineCents:danger, bidCents:bid, penetrationCents:state.penetrationCents,
      zone:state.zone, armedAtMs:state.armedAtMs, deadlineMs:state.deadlineMs,
      learningRate:state.profile?.smoothedRecoveryRate ?? null,
      learningObservations:state.profile?.totalObservations ?? 0,
      learningSpecificity:state.profile?.specificity ?? null,
      structureStrong:Boolean(state.structureStrong),
    }, exitReason === 'emergency_boundary' ? 'warning' : 'info');
    const out = entry.mode === 'LIVE'
      ? await this.liveExit(entry, decision)
      : await this.simulationExit(entry, decision, q);
    if (out.closed) {
      const fresh = await this.db.entryById(entry.id);
      if (fresh) await this.learning.onHardStop(fresh);
    }
    return { handled:true, result:out };
  }

  async handleUltimateStopGuard(entry, q, settings, rawDecision = null) {
    if (FEEDER_CONCEPTS.has(entry.conceptName) || Boolean(q?.result) || finalMarket(q)) return { handled:false };
    let bid = n(q?.yesBid);
    if (bid <= 0) return { handled:false };
    if(!stopGuardQuantityPair(entry.count,entry.remainingCount))return {handled:true,result:{protected:true,action:'stop_guard_quantity_unverified',guardState:'STOP_GUARD_QUANTITY_UNVERIFIED'}};
    const coffin=entry?.entryConfig?.freezingCoffin;
    if(!recoveryOwnsIndependentAurora(entry)&&coffin?.frozen===true&&coffin?.enabled===true&&n(coffin.maxDropCents)>0){
      const coffinDanger=n(coffin.dangerPriceCents, n(entry.entryPriceCents)-n(coffin.maxDropCents));
      if(bid>coffinDanger) return {handled:false};
      const verification=await this.verifyFrozenAuroraTouch(entry,q,coffinDanger);
      if(!verification.confirmed){
        await this.audit('freezing_coffin_touch_unverified',{id:entry.id,ticker:entry.ticker,concept:entry.conceptName,dangerLineCents:coffinDanger,bidCents:bid,reason:verification.reason},'warning');
        return {handled:true,result:{protected:true,action:'freezing_coffin_touch_unverified_hold',guardState:'FREEZING_COFFIN_TOUCH_UNVERIFIED'}};
      }
      const fresh=verification.quote||q;
      const sellBid=n(verification.executableBidCents, verification.bidCents);
      const decision={action:'hard_stop',exitPriceCents:coffinDanger,liveExitPriceCents:sellBid,reason:'hard_stop_loss',guardState:'FREEZING_COFFIN_EXIT',stopPriceCents:coffinDanger,peakPriceCents:Math.max(n(entry.peakPriceCents,entry.entryPriceCents),sellBid),freezingCoffin:coffin.version};
      if(isAthenaCapitalEntry(entry))decision.r45AthenaStopTrigger=athenaStopTrigger(entry,verification);
      this.setState(entry, decision);
      const out=entry.mode==='LIVE'?await this.liveExit(entry, decision):await this.simulationExit(entry, decision, fresh);
      return {handled:true,result:out};
    }

    let state = stopGuardState(entry);
    const stopLoss = stopLossForEntry(entry);
    const configuredDanger = Math.max(0, n(entry.entryPriceCents) - stopLoss);
    const frozenAurora=isFrozenAuroraEntry(entry);
    if(state&&frozenAurora&&Math.abs(n(state.dangerLineCents,-1)-configuredDanger)>1e-9){
      // Do not overwrite an outstanding broker intent. Inconsistent, uncommitted
      // recovery state may not authorize a stop against a different frozen card.
      if(entry.exitClientOrderId||entry.status==='exit_pending')return {handled:true,result:{protected:true,action:'aurora_intent_reconciliation_required'}};
      await this.audit('aurora_guard_danger_mismatch',{id:entry.id,ticker:entry.ticker,storedDanger:state.dangerLineCents,frozenDanger:configuredDanger},'warning');
      await this.db.updateEntry(entry.id,{stopGuardState:{},stopPriceCents:configuredDanger,updatedAtMs:Date.now()});
      entry.stopGuardState={};state=null;
    }
    const danger = state ? n(state.dangerLineCents, configuredDanger) : configuredDanger;
    let touchVerification=null;
    let touched = rawDecision?.action === 'hard_stop' || bid <= danger;
    if(!state&&frozenAurora){
      if(bid>danger+1e-9){
        const watchdog=await this.handleStopLossWatchdog(entry,q,settings,{observationOnly:true});
        if(watchdog.cleared)return watchdog;
        return {handled:false,observed:watchdog.observed===true};
      }
      touchVerification=await this.verifyFrozenAuroraTouch(entry,q,danger);
      if(!touchVerification.confirmed){
        await this.audit('aurora_touch_rejected_unverified',{id:entry.id,ticker:entry.ticker,concept:entry.conceptName,dangerLineCents:danger,observedBidCents:bid,freshBidCents:touchVerification.bidCents,executableBidCents:touchVerification.executableBidCents,bookAgeMs:touchVerification.bookAgeMs,reason:touchVerification.reason},'warning');
        return {handled:true,result:{protected:true,action:'aurora_touch_unverified_hold',guardState:'AURORA_TOUCH_UNVERIFIED'}};
      }
      q=touchVerification.quote||q;
      bid=touchVerification.bidCents;
      touched=true;
    }
    if (!state && !touched) {
      const watchdog = await this.handleStopLossWatchdog(entry, q, settings);
      if (watchdog.handled || watchdog.cleared) return watchdog;
      return { handled:false };
    }

    const now = Date.now();
    const observedMs = Math.max(1, n(q?.updatedAtMs, now));
    const penetrationCents = Math.max(0, danger - bid);
    const zone = stopGuardZone(penetrationCents);
    const currentDropCents=Math.max(0,n(entry.entryPriceCents)-bid);
    const triggerSnapshot=!state?captureStopGuardLearningTrigger(entry,{triggerStage:'USG1',triggerPriceCents:bid,triggerLossCents:Math.max(0,-n(this.aggregateExecutableNetCents(entry,remainingCount(entry),bid,settings))),dangerLineCents:danger,crash:typeof this.learning?.crashState==='function'?this.learning.crashState(entry.ticker)||{}:{},coverageKind:'causal_from_trigger',atMs:now},q,this.market.getBook?.(entry.ticker)):null;
    const refreshProfile = !state || now - n(state.profileUpdatedAtMs) >= 60_000
      || (state.profile!=null&&state.profile.decisionPolicyRevision!==STOP_GUARD_RECOVERY_LEARNING.decisionPolicyRevision);
    const profile = refreshProfile
      ? await this.stopGuardLearningProfile(entry,bid,penetrationCents,{triggerDropCents:state?.recoveryLearningTriggerDropCents??currentDropCents,crashBucket:state?.recoveryLearningCrashBucket||null})
      : (state.profile || null);

    if (!state) {
      // One operator window for every capital Aurora attack. Arrow and real
      // Starlight carry the same setting they opened with; others use it live.
      const baseWindowMs = operatorAuroraStopWindowMs(auroraWindowSettings(entry, settings));
      state = {
        version:ULTIMATE_STOP_GUARD.version,
        phase:'USG1_ARMED',
        armedAtMs:now,
        dangerLineCents:danger,
        stopLossCents:stopLoss,
        baseWindowMs,
        deadlineMs:now + baseWindowMs,
        minBidCents:bid,
        lastBidCents:bid,
        lastObservedQuoteMs:observedMs,
        maxPenetrationCents:penetrationCents,
        penetrationCents,
        zone,
        criticalEnteredAtMs:zone === 'CRITICAL' ? now : null,
        stableObservations:1,
        upwardTicks:0,
        reclaimConfirmations:0,
        extensionUsed:false,
        reboundFromTroughCents:0,
        structureStrong:false,
        profile,
        profileUpdatedAtMs:now,
        recoveryLearningTriggerDropCents:currentDropCents,
        recoveryLearningCrashBucket:String(profile?.crashBucket||'UNKNOWN'),
        recoveryLearningGameMinutesAtEntry:gameMinutesAtHunterEntry(entry),
        recoveryLearningEpisodeVersion:null,
        recoveryLearningCoverageKind:'causal_from_trigger',
        watchdog:stopLossWatchdogState(entry) || entry?.stopGuardState?.watchdog || null,
        ...(touchVerification?.confirmed?{auroraTouchVerifiedAtMs:touchVerification.verifiedAtMs,auroraTouchBookMs:touchVerification.bookMs,auroraTouchBidCents:touchVerification.bidCents,auroraTouchExecutableBidCents:touchVerification.executableBidCents,auroraTouchVerification:'FRESH_EXECUTABLE_BOOK'}:{}),
      };
      await this.audit('usg1_armed', {
        id:entry.id, ticker:entry.ticker, concept:entry.conceptName,
        dangerLineCents:danger, bidCents:bid, penetrationCents,
        baseWindowMs, deadlineMs:state.deadlineMs,
        learningRate:profile?.smoothedRecoveryRate ?? null,
        learningObservations:profile?.totalObservations ?? 0,
        learningSpecificity:profile?.specificity ?? null,
        learningEvidenceVersion:profile?.evidenceVersion ?? STOP_GUARD_RECOVERY_LEARNING.version,
        auroraTouchVerified:frozenAurora?Boolean(state.auroraTouchVerifiedAtMs):null,
      });
      state.recoveryLearningTrigger=triggerSnapshot;
      const learningEpisode=await this.beginStopGuardLearningEpisode(triggerSnapshot.entry,'USG1',triggerSnapshot.options);
      if(learningEpisode) {state={...state,recoveryLearningEpisodeVersion:STOP_GUARD_RECOVERY_LEARNING.version,recoveryLearningCoverageKind:learningEpisode.coverageKind||triggerSnapshot.options.coverageKind};delete state.recoveryLearningTrigger;}
    } else {
      const previousZone = state.zone;
      const freshObservation = observedMs > n(state.lastObservedQuoteMs);
      let minBid = n(state.minBidCents, bid);
      let stable = n(state.stableObservations, 0);
      let upward = n(state.upwardTicks, 0);
      let reclaim = n(state.reclaimConfirmations, 0);
      if (freshObservation) {
        const priorBid = n(state.lastBidCents, bid);
        if (bid < minBid) minBid = bid;
        stable = bid >= priorBid ? stable + 1 : 0;
        upward = bid > priorBid ? upward + 1 : bid < priorBid ? 0 : upward;
        reclaim = bid >= danger + ULTIMATE_STOP_GUARD.reclaimBufferCents ? reclaim + 1 : 0;
      }
      const maxPenetration = Math.max(n(state.maxPenetrationCents), penetrationCents);
      state = applyOperatorAuroraWindow(state, settings, entry);
      let deadlineMs = n(state.deadlineMs, n(state.armedAtMs) + operatorAuroraStopWindowMs(auroraWindowSettings(entry, settings)));
      state = {
        ...state,
        deadlineMs,
        minBidCents:minBid,
        lastBidCents:freshObservation ? bid : state.lastBidCents,
        lastObservedQuoteMs:freshObservation ? observedMs : state.lastObservedQuoteMs,
        maxPenetrationCents:maxPenetration,
        penetrationCents,
        zone,
        criticalEnteredAtMs:zone === 'CRITICAL' ? (n(state.criticalEnteredAtMs) || now) : null,
        stableObservations:stable,
        upwardTicks:upward,
        reclaimConfirmations:reclaim,
        reboundFromTroughCents:Math.max(0, bid - minBid),
        profile,
        profileUpdatedAtMs:refreshProfile ? now : state.profileUpdatedAtMs,
        recoveryLearningTriggerDropCents:state.recoveryLearningTriggerDropCents??currentDropCents,
        recoveryLearningCrashBucket:state.recoveryLearningCrashBucket||String(profile?.crashBucket||'UNKNOWN'),
        recoveryLearningGameMinutesAtEntry:state.recoveryLearningGameMinutesAtEntry??gameMinutesAtHunterEntry(entry),
      };
      if (previousZone !== zone) {
        await this.audit('usg1_zone_changed', {
          id:entry.id, ticker:entry.ticker, from:previousZone, to:zone,
          bidCents:bid, penetrationCents, deadlineMs,
          learningRate:profile?.smoothedRecoveryRate ?? null,
          learningObservations:profile?.totalObservations ?? 0,
        });
      }
    }

    if(state&&state.recoveryLearningEpisodeVersion!==STOP_GUARD_RECOVERY_LEARNING.version){
      const snapshot=state.recoveryLearningTrigger?.version===SGRL_CAUSAL_REVISION?state.recoveryLearningTrigger:null;
      const retryCoverage=snapshot?.options?.coverageKind||'partial_from_upgrade';
      const migratedEpisode=await this.beginStopGuardLearningEpisode(snapshot?.entry||entry,'USG1',snapshot?.options||{triggerPriceCents:bid,triggerLossCents:Math.max(0,-n(this.aggregateExecutableNetCents(entry,remainingCount(entry),bid,settings))),dangerLineCents:danger,coverageKind:retryCoverage,atMs:now});
      if(migratedEpisode) {state={...state,recoveryLearningEpisodeVersion:STOP_GUARD_RECOVERY_LEARNING.version,recoveryLearningCoverageKind:migratedEpisode.coverageKind||retryCoverage};delete state.recoveryLearningTrigger;}
    }

    if (observedMs > n(state.lastObservedQuoteMs) && bid >= danger + ULTIMATE_STOP_GUARD.reclaimBufferCents) {
      // This branch is retained for defensive compatibility with a state that
      // was persisted by an earlier R15 build before lastObservedQuoteMs moved.
      state.reclaimConfirmations = n(state.reclaimConfirmations) + 1;
      state.lastObservedQuoteMs = observedMs;
      state.lastBidCents = bid;
    }

    if (n(state.reclaimConfirmations) >= ULTIMATE_STOP_GUARD.reclaimConfirmations) {
      const retainedWatchdog = state.watchdog && state.watchdog.version === STOP_LOSS_WATCHDOG.version ? state.watchdog : null;
      await this.db.updateEntry(entry.id, {
        stopGuardState:retainedWatchdog ? { watchdog:retainedWatchdog } : {},
        currentPriceCents:bid,
        peakPriceCents:Math.max(n(entry.peakPriceCents, entry.entryPriceCents), bid),
        stopPriceCents:danger,
        updatedAtMs:now,
      });
      entry.stopGuardState = retainedWatchdog ? { watchdog:retainedWatchdog } : {};
      await this.audit('usg1_recovered', {
        id:entry.id, ticker:entry.ticker, concept:entry.conceptName,
        dangerLineCents:danger, bidCents:bid, armedAtMs:state.armedAtMs,
        recoveredAfterMs:Math.max(0, now - n(state.armedAtMs)),
        maxPenetrationCents:state.maxPenetrationCents,
      });
      return { handled:false, cleared:true };
    }

    if (zone === 'EMERGENCY' && now >= n(state.deadlineMs)) return this.commitStopGuardExit(entry, q, state, 'emergency_boundary');

    let executableFull = false;
    let executableAvgCents = null;
    let executableLevels=null;
    let spreadOk = (n(q?.yesAsk) - bid) <= conceptMaxSpread(settings, entry.conceptName);
    const qty=remainingCount(entry);
    const lossThresholds=this.stopLossWatchdogThresholds(entry);
    const optimisticEconomicNet=this.aggregateExecutableNetCents(entry,qty,bid,settings);
    const optimisticEconomicLoss=optimisticEconomicNet==null?0:Math.max(0,-optimisticEconomicNet);
    const retainedWatchdog=state.watchdog&&state.watchdog.version===STOP_LOSS_WATCHDOG.version?state.watchdog:null;
    const economicProbeRequired=optimisticEconomicLoss>=lossThresholds.severeLossCents
      ||n(retainedWatchdog?.peakLossCents)>=lossThresholds.severeLossCents;
    if (zone !== 'RECOVERY' || now >= n(state.deadlineMs) || economicProbeRequired) {
      await this.market.ensureFreshBook(entry.ticker, STOP_LOSS_WATCHDOG.maximumBookAgeMs).catch(() => null);
      const freshQ = this.market.getQuote(entry.ticker) || q;
      const freshBid = n(freshQ?.yesBid, bid);
      spreadOk = n(freshQ?.yesAsk) > 0 && (n(freshQ.yesAsk) - freshBid) <= conceptMaxSpread(settings, entry.conceptName);
      const book=this.market.getBook?.(entry.ticker);
      const bookMs=n(book?.updatedAtMs,n(freshQ?.updatedAtMs));
      const bookAge=bookMs>0?Date.now()-bookMs:Infinity;
      const bookFresh=Boolean(book&&bookMs>0&&bookAge>=-STOP_LOSS_WATCHDOG.maximumFutureBookSkewMs&&bookAge<=STOP_LOSS_WATCHDOG.maximumBookAgeMs&&!freshQ?.bookInvalid);
      const exec = bookFresh?this.market.executableBid?.(entry.ticker, qty, 1):null;
      executableFull = Boolean(exec?.full && n(exec.filled) + 1e-9 >= qty && n(exec.avgCents) > 0);
      executableAvgCents = executableFull ? n(exec.avgCents) : null;
      executableLevels=executableFull?exec?.consumedLevels:null;
    }

    const structureStrong = n(state.reboundFromTroughCents) >= ULTIMATE_STOP_GUARD.minimumReboundCents
      && n(state.stableObservations) >= ULTIMATE_STOP_GUARD.minimumStableObservations
      && n(state.upwardTicks) >= ULTIMATE_STOP_GUARD.minimumUpwardTicks
      && spreadOk
      && (zone === 'RECOVERY' || executableFull);
    state.structureStrong = structureStrong;
    state.executableFull = executableFull;
    state.executableAvgCents = executableAvgCents;

    if(executableFull){
      const executableEconomicNet=this.aggregateExecutableNetCents(entry,qty,executableAvgCents,settings,executableLevels);
      const executableEconomicLoss=executableEconomicNet==null?0:Math.max(0,-executableEconomicNet);
      const lossAgeMs=Math.max(0,now-n(retainedWatchdog?.armedAtMs,state.armedAtMs));
      const watchdogLiveDeteriorating=Boolean(retainedWatchdog?.liveDeteriorating)
        ||(n(retainedWatchdog?.lowerLowCount)>=STOP_LOSS_WATCHDOG.minimumLowerLowsForDead&&n(retainedWatchdog?.consecutiveDown)>=STOP_LOSS_WATCHDOG.minimumConsecutiveDownForDead);
      const historyObservations=n(profile?.totalObservations);const historyRate=n(profile?.smoothedRecoveryRate,0.5);
      const historyStrong=historyObservations>=STOP_LOSS_WATCHDOG.minimumLearningObservations&&historyRate>=STOP_LOSS_WATCHDOG.strongRecoveryRate;
      const historyWeak=historyObservations>=STOP_LOSS_WATCHDOG.minimumLearningObservations&&historyRate<=STOP_LOSS_WATCHDOG.weakRecoveryRate;
      const economicOverrideAgeMs=historyWeak?STOP_LOSS_WATCHDOG.weakHistoryGraceMs:historyStrong?STOP_LOSS_WATCHDOG.strongHistorySevereGraceMs:STOP_LOSS_WATCHDOG.minimumLiveOverrideAgeMs;
      const economicSevereLiveDead=executableEconomicLoss>=lossThresholds.severeLossCents&&!structureStrong&&watchdogLiveDeteriorating
        &&lossAgeMs>=economicOverrideAgeMs;
      const economicSevereStalled=executableEconomicLoss>=lossThresholds.severeLossCents&&!structureStrong
        &&n(state.reboundFromTroughCents)<ULTIMATE_STOP_GUARD.minimumReboundCents&&lossAgeMs>=STOP_LOSS_WATCHDOG.severeStallMs;
      const economicCatastrophicStalled=executableEconomicLoss>=lossThresholds.catastrophicLossCents&&!structureStrong
        &&lossAgeMs>=STOP_LOSS_WATCHDOG.catastrophicStallMs;
      state={...state,executableEconomicLossCents:executableEconomicLoss,lossAgeMs,economicOverrideAgeMs,economicSevereLiveDead,economicSevereStalled,economicCatastrophicStalled,stakeNormalization:{...lossThresholds}};
      if((economicSevereLiveDead||economicSevereStalled||economicCatastrophicStalled) && now >= n(state.deadlineMs)){
        const reason=economicCatastrophicStalled?'economic_catastrophic_stall':economicSevereStalled?'economic_severe_stall':'economic_severe_live_deterioration';
        await this.audit('usg1_economic_dead_market_detected',{id:entry.id,ticker:entry.ticker,concept:entry.conceptName,reason,zone,bidCents:bid,executableAvgCents,economicLossCents:executableEconomicLoss,lossAgeMs,structureStrong,watchdogLiveDeteriorating,stakeBasisCents:lossThresholds.basisStakeCents,severeLossCents:lossThresholds.severeLossCents,catastrophicLossCents:lossThresholds.catastrophicLossCents,stakeNormalizationRevision:lossThresholds.policyRevision,learningRate:profile?.smoothedRecoveryRate??null,learningObservations:profile?.totalObservations??0,learningEvidenceVersion:profile?.evidenceVersion??STOP_GUARD_RECOVERY_LEARNING.version},'warning');
        return this.commitStopGuardExit(entry,q,state,reason);
      }
    }

    let criticalProbe = false;
    if (zone === 'CRITICAL') {
      const observations = n(profile?.totalObservations);
      const learnedRate = n(profile?.smoothedRecoveryRate,0.5);
      const historyReady = observations >= ULTIMATE_STOP_GUARD.minimumLearningObservations;
      const historicalWeak = historyReady && learnedRate < ULTIMATE_STOP_GUARD.minimumCriticalRecoveryRate;
      // R41: historical evidence is advisory. Mature weak Hunter-only evidence
      // can accelerate a structurally dead exit, but strong/unknown history can
      // no longer override the bounded live structure grace.
      if (historicalWeak && !structureStrong && now >= n(state.deadlineMs)) return this.commitStopGuardExit(entry, q, state, 'critical_learning_failed');
      if (!structureStrong) {
        const criticalAgeMs = Math.max(0, now - n(state.criticalEnteredAtMs, now));
        if (criticalAgeMs >= ULTIMATE_STOP_GUARD.criticalStructureGraceMs && now >= n(state.deadlineMs)) {
          return this.commitStopGuardExit(entry, q, state, 'critical_structure_failed');
        }
        criticalProbe = true;
      }
    }

    if (now >= n(state.deadlineMs)) {
      const reclaiming = structureStrong && bid > n(state.minBidCents);
      if (!state.extensionUsed && reclaiming) {
        state.extensionUsed = true;
        state.extensionGrantedAtMs=now;
        state.extensionDeadlineMs=now+ULTIMATE_STOP_GUARD.reclaimExtensionMs;
        state.deadlineMs=state.extensionDeadlineMs;
        await this.audit('usg1_deadline_extended', {
          id:entry.id, ticker:entry.ticker, zone:state.zone, bidCents:bid,
          reboundCents:state.reboundFromTroughCents, deadlineMs:state.deadlineMs,
        });
      } else {
        return this.commitStopGuardExit(entry, q, state, state.extensionUsed ? 'recovery_extension_expired' : 'recovery_clock_expired');
      }
    }

    const guardState = bid > danger
      ? 'USG1_RECLAIMING'
      : zone === 'RECOVERY'
        ? 'USG1_RECOVERY_ZONE'
        : zone === 'STRESSED'
          ? 'USG1_STRESSED_ZONE'
          : criticalProbe ? 'USG1_CRITICAL_PROBE' : 'USG1_CRITICAL_ZONE';
    return this.persistStopGuardHold(entry, q, state, guardState);
  }

  async refreshProtectionQuote(entry) {
    let q = this.market.getQuote(entry.ticker);
    const age = this.market.quoteAgeMs(entry.ticker);
    const needsRefresh = !q || q.bookInvalid || age > QUOTE_STALE_MS || n(q.yesBid) <= 0 || Boolean(q.result);
    if (needsRefresh) {
      const refreshed = await this.market.refreshTicker(entry.ticker).catch(() => null);
      if (refreshed) q = refreshed;
    }
    if (!q) return null;
    if (!finalMarket(q) && this.market.quoteAgeMs(entry.ticker) > QUOTE_STALE_MS) return null;
    if (q.bookInvalid && !finalMarket(q)) return null;
    return q;
  }

  researchPrice(entry, q, count = remainingCount(entry), { requireFull = false } = {}) {
    if (finalMarket(q)) return String(q.result).toLowerCase() === 'yes' ? 100 : 0;
    const bid = n(q?.yesBid);
    if (bid <= 0) return null;
    // Prefer a full-position executable liquidation VWAP when the native YES
    // book contains enough depth. Otherwise retain the observed best bid rather
    // than fabricating depth that was not present.
    const hasExecutableBook = typeof this.market.executableBid === 'function';
    const exec = Number.isFinite(Number(count))&&Number(count)>0?this.market.executableBid?.(entry.ticker, Number(count), 1):null;
    if (exec?.full && n(exec.avgCents) > 0) return Math.round(n(exec.avgCents));
    if (requireFull && hasExecutableBook) return null;
    return Math.round(bid);
  }

  async updateMae(entry, q) {
    if (FEEDER_CONCEPTS.has(entry.conceptName)) return entry;
    const price = this.researchPrice(entry, q);
    if (price == null) return entry;
    const prior = entry.lowestPriceAfterEntryCents == null ? null : n(entry.lowestPriceAfterEntryCents);
    if (prior != null && price >= prior) return entry;
    const observedAtMs = n(q?.updatedAtMs, Date.now());
    const patch = {
      lowestPriceAfterEntryCents: price,
      maeCents: Math.max(0, n(entry.entryPriceCents) - price),
      maeAtMs: observedAtMs,
    };
    await this.db.updateEntry(entry.id, patch);
    Object.assign(entry, patch);
    return entry;
  }

  minimumPositiveProfitPriceCents(entry, count, settings, minimumNetProfitPerContractCents = ULTIMATE_PROFIT_GUARD.minimumNetProfitPerContractCents) {
    const qty = Math.max(1e-9, n(count));
    const originalQty = Math.max(qty, n(entry.count, qty));
    const entryFee = allocatedEntryFee(entry, qty, settings);
    const expectedExitFee = virtualFixedFee(entry,settings) * qty;
    // The +net covenant belongs to the original Hunter allocation, not merely
    // whatever quantity happens to remain after a partial IOC. Otherwise each
    // partial fill would silently shrink the required total profit and could
    // let the final aggregate trade close below +1c per original contract.
    const requiredNetTotal = n(minimumNetProfitPerContractCents) * originalQty;
    const commonTarget=capitalTargetPrice(entry,qty,requiredNetTotal);if(commonTarget!==null)return commonTarget;
    const requiredDelta = (requiredNetTotal - n(entry.pnlCents) + entryFee + expectedExitFee) / qty;
    return clamp(Math.ceil(n(entry.entryPriceCents) + requiredDelta - 1e-9), 0, 100);
  }

  economicBreakEvenPriceCents(entry, count, settings) {
    const qty = Math.max(1e-9, n(count));
    const commonTarget=capitalTargetPrice(entry,qty,0);if(commonTarget!==null)return commonTarget;
    const entryFee = allocatedEntryFee(entry, qty, settings);
    const expectedExitFee = virtualFixedFee(entry,settings) * qty;
    // pnlCents contains any already-realized partial-exit P/L. The remaining
    // liquidation price must therefore cover that accumulated result plus the
    // remaining allocated entry fee and expected exit fee. Ceil is deliberate:
    // a rounded-down cent could label a negative-net liquidation as break-even.
    const requiredDelta = (-n(entry.pnlCents) + entryFee + expectedExitFee) / qty;
    return clamp(Math.ceil(n(entry.entryPriceCents) + requiredDelta - 1e-9), 0, 100);
  }


  aggregateExecutableNetCents(entry, count, executableBidCents, settings, consumedLevels=null) {
    const qty = Math.max(0, n(count));
    if (qty <= 1e-9 || !Number.isFinite(Number(executableBidCents))) return null;
    const entryFee = allocatedEntryFee(entry, qty, settings);
    const expectedExitFee = capitalExitFee(entry,qty,n(executableBidCents),consumedLevels)??virtualFixedFee(entry,settings) * qty;
    return n(entry.pnlCents) + (n(executableBidCents) - n(entry.entryPriceCents)) * qty - entryFee - expectedExitFee;
  }

  infinityBreakExecutableNetCents(entry, count, executableBidCents, settings) {
    const qty=Math.max(0,n(count));
    if(qty<=1e-9||!Number.isFinite(Number(executableBidCents)))return null;
    const entryFee=infinityBreakAllocatedEntryFee(entry,qty,settings);
    const expectedExitFee=infinityBreakExpectedExitFee(entry,qty,executableBidCents,settings);
    return n(entry?.pnlCents)+(n(executableBidCents)-n(entry?.entryPriceCents))*qty-entryFee-expectedExitFee;
  }

  infinityBreakTargetPriceCents(entry, count, settings, targetNetCents = 0) {
    const qty=Math.max(1e-9,n(count));
    const commonTarget=capitalTargetPrice(entry,qty,targetNetCents);if(commonTarget!==null)return commonTarget;
    // LIVE Kalshi exit fees are price-dependent. Search the integer contract
    // prices exactly rather than reusing the SIM linear approximation.
    for(let px=1;px<=99;px+=1){
      const net=this.infinityBreakExecutableNetCents(entry,qty,px,settings);
      if(n(net,-Infinity)+1e-9>=n(targetNetCents))return px;
    }
    return 100;
  }

  infinityBreakFastWakeThresholdCents(entry, settings=this.getSettings()) {
    if(!this.isInfinityBreakTrade(entry))return null;
    const remain=remainingCount(entry);
    if(!(remain>0))return null;
    return this.infinityBreakTargetPriceCents(entry,remain,settings,this.atomicThunderTargetNetCents(entry,settings));
  }

  registerInfinityBreakFastWake(entry, settings=this.getSettings()) {
    if(!entry?.ticker||!this.isInfinityBreakTrade(entry))return false;
    const target=this.infinityBreakFastWakeThresholdCents(entry,settings);
    if(!Number.isFinite(Number(target)))return false;
    const ticker=String(entry.ticker);
    const prior=this.infinityBreakFastWake.get(ticker);
    // Multiple Galactic Explosion rows may share a ticker. Wake for the lowest
    // near-target threshold so no owned Infinity position is starved.
    this.infinityBreakFastWake.set(ticker,prior==null?target:Math.min(n(prior,target),target));
    return true;
  }

  shouldFastWakeInfinity(ticker, q=null) {
    const threshold=this.infinityBreakFastWake.get(String(ticker||''));
    if(!Number.isFinite(Number(threshold)))return false;
    const quote=q||this.market?.getQuote?.(ticker)||null;
    const bid=n(quote?.yesBid);
    return bid>0&&bid+2+1e-9>=n(threshold);
  }

  async assessInfinityBreakExecution(entry, q, settings=this.getSettings(), {ensureFresh=true}={}) {
    const policy=this.atomicThunderPolicy(entry,settings);
    const remain=remainingCount(entry);
    const targetNetCents=this.atomicThunderTargetNetCents(entry,settings);
    const exitFloorCents=this.infinityBreakTargetPriceCents(entry,remain,settings,targetNetCents);
    if(!(remain>0))return{ok:false,qualifies:false,reason:'no_remaining_position',policy,targetNetCents,exitFloorCents,remaining:remain};
    if(ensureFresh){
      if(typeof this.market?.ensureFreshBook!=='function')return{ok:false,qualifies:false,reason:'fresh_book_revalidation_unavailable',policy,targetNetCents,exitFloorCents,remaining:remain};
      try{
        const refreshed=await this.market.ensureFreshBook(entry.ticker,policy.maximumBookAgeMs);
        if(!refreshed)return{ok:false,qualifies:false,reason:'fresh_book_revalidation_failed',policy,targetNetCents,exitFloorCents,remaining:remain};
      }catch(error){
        return{ok:false,qualifies:false,reason:'fresh_book_revalidation_failed',policy,targetNetCents,exitFloorCents,remaining:remain,message:String(error?.message||error)};
      }
    }
    const freshQ=this.market.getQuote(entry.ticker)||q;
    const book=this.market.getBook?.(entry.ticker);
    const bookMs=n(book?.updatedAtMs);
    const quoteMs=n(freshQ?.updatedAtMs,bookMs);
    const now=Date.now();
    const bookAgeMs=bookMs>0?now-bookMs:Infinity;
    const quoteAgeMs=quoteMs>0?now-quoteMs:Infinity;
    const bid=n(freshQ?.yesBid),ask=n(freshQ?.yesAsk);
    const validFresh=Boolean(book&&bookMs>0&&bookAgeMs>=-STOP_LOSS_WATCHDOG.maximumFutureBookSkewMs&&bookAgeMs<=policy.maximumBookAgeMs
      &&quoteMs>0&&quoteAgeMs>=-STOP_LOSS_WATCHDOG.maximumFutureBookSkewMs&&quoteAgeMs<=Math.max(1000,policy.maximumBookAgeMs)
      &&!freshQ?.bookInvalid&&bid>0&&(ask<=0||bid<=ask));
    if(!validFresh)return{ok:false,qualifies:false,reason:'stale_or_invalid_book',policy,q:freshQ,targetNetCents,exitFloorCents,remaining:remain,bookMs,bookAgeMs,quoteAgeMs};
    const exec=this.market.executableBid?.(entry.ticker,remain,1)||null;
    const fullExecutable=Boolean(exec?.full&&n(exec?.filled)+1e-9>=remain&&n(exec?.avgCents)>0);
    const executableBidCents=fullExecutable?n(exec.avgCents):null;
    const executableNetCents=fullExecutable?n(entry.pnlCents)+(n(executableBidCents)-n(entry.entryPriceCents))*remain-infinityBreakAllocatedEntryFee(entry,remain,settings)-infinityBreakExpectedExitFee(entry,remain,executableBidCents,settings,exec?.consumedLevels):null;
    const qualifies=fullExecutable&&n(executableNetCents,-Infinity)+1e-9>=targetNetCents;
    const lowestConsumedCents=fullExecutable?n(exec?.lowestConsumedCents,executableBidCents):null;
    const expectedExitFeeCents=fullExecutable?infinityBreakExpectedExitFee(entry,remain,executableBidCents,settings,exec?.consumedLevels):null;
    const entryFeeCents=infinityBreakAllocatedEntryFee(entry,remain,settings);
    return{ok:true,qualifies,reason:!fullExecutable?'insufficient_full_position_depth':qualifies?'target_met':'net_below_threshold',policy,q:freshQ,targetNetCents,exitFloorCents,remaining:remain,bookMs,bookAgeMs,quoteAgeMs,exec,fullExecutable,executableBidCents,executableNetCents,lowestConsumedCents,expectedExitFeeCents,entryFeeCents};
  }

  priceForAggregateNetTargetCents(entry, count, settings, targetNetCents = 0) {
    const qty = Math.max(1e-9, n(count));
    const commonTarget=capitalTargetPrice(entry,qty,targetNetCents);if(commonTarget!==null)return commonTarget;
    const entryFee = allocatedEntryFee(entry, qty, settings);
    const expectedExitFee = virtualFixedFee(entry,settings) * qty;
    const requiredDelta = (n(targetNetCents) - n(entry.pnlCents) + entryFee + expectedExitFee) / qty;
    return clamp(Math.ceil(n(entry.entryPriceCents) + requiredDelta - 1e-9), 0, 100);
  }


  fullPositionCounterfactualNetCents(entry, priceCents, settings, { settlement = false } = {}) {
    const qty = Math.max(0, n(entry.count));
    if (qty <= 1e-9 || !Number.isFinite(Number(priceCents))) return null;
    const entryFee = totalEntryFee(entry, settings);
    const commonFee=r42AthenaVirtualFeePerContract(entry);
    const exitFee = settlement ? 0 : commonFee!==null ? commonFee*qty : capitalExitFee(entry,qty,n(priceCents))??(String(entry?.mode||'SIMULATION').toUpperCase()==='LIVE'
      ? Math.max(n(settings.simFeeCents)*qty,kalshiGeneralTakerFeeEstimateCents({count:qty,priceCents:n(priceCents)}))
      : n(settings.simFeeCents) * qty);
    return (n(priceCents) - n(entry.entryPriceCents)) * qty - entryFee - exitFee;
  }

  isProtectedRunnerTrade(entry) {
    return isProtectedRunnerTradeEntry(entry);
  }

  isProtectedRunnerR2Trade(entry) {
    return isProtectedRunnerR2TradeEntry(entry);
  }

  isProtectedRunnerExitDecision(entry, decision) {
    if (String(decision?.reason || '') !== 'protected_runner_intelligence') return false;
    return this.isProtectedRunnerTrade(entry)
      || String(decision?.protectedRunnerIntelligence || '') === PROTECTED_RUNNER_INTELLIGENCE.version;
  }

  isAthenaExitTrade(entry) {
    return isAthenaExitTradeEntry(entry);
  }
  isGoldenEyeTrade(entry) {
    return isGoldenEyeTradeEntry(entry);
  }

  isInfinityBreakTrade(entry) {
    if (!entry || FEEDER_CONCEPTS.has(entry.conceptName)) return false;
    return String(entry?.entryConfig?.infinityBreak?.version || '') === INFINITY_BREAK.version;
  }

  isInfinityBreakExitDecision(entry, decision) {
    if (String(decision?.reason || '') !== 'infinity_break') return false;
    return this.isInfinityBreakTrade(entry) || String(decision?.infinityBreak || '') === INFINITY_BREAK.version;
  }

  isAtomicThunderTrade(entry) {
    if (!entry || FEEDER_CONCEPTS.has(entry.conceptName)) return false;
    return String(entry?.entryConfig?.atomicThunder?.version || '') === ATOMIC_THUNDER.version;
  }

  isAtomicThunderExitDecision(entry, decision) {
    if (this.isInfinityBreakExitDecision(entry,decision)) return true;
    if (String(decision?.reason || '') !== 'atomic_thunder_cashout') return false;
    return this.isAtomicThunderTrade(entry)
      || String(decision?.atomicThunder || '') === ATOMIC_THUNDER.version;
  }

  atomicThunderPolicy(entry, settings = this.getSettings()) {
    if (this.isInfinityBreakTrade(entry)) {
      const frozen=entry?.entryConfig?.infinityBreak||{};
      return {
        enabled:frozen?.enabledAtEntry!==false,
        minimumNetPerOriginalContractCents:Math.max(0.01,n(frozen?.minimumNetPerOriginalContractCents,INFINITY_BREAK.defaultMinimumNetPerOriginalContractCents)),
        requiredFreshConfirmations:Math.max(1,Math.floor(n(frozen?.requiredFreshConfirmations,INFINITY_BREAK.defaultRequiredFreshConfirmations))),
        maximumBookAgeMs:Math.max(100,Math.floor(n(frozen?.maximumBookAgeMs,INFINITY_BREAK.defaultMaximumBookAgeMs))),
        confirmationWindowMs:Math.max(250,Math.floor(n(frozen?.confirmationWindowMs,INFINITY_BREAK.defaultConfirmationWindowMs))),
        authority:INFINITY_BREAK.version,policyRevision:INFINITY_BREAK.policyRevision,
      };
    }
    const frozen = entry?.entryConfig?.atomicThunder;
    const enabled = this.isAtomicThunderTrade(entry) && frozen?.enabledAtEntry !== false;
    const minimumNetPerOriginalContractCents = Math.max(0.01, n(frozen?.minimumNetPerOriginalContractCents, ATOMIC_THUNDER.minimumNetPerOriginalContractCents));
    const requiredFreshConfirmations = Math.max(1, Math.floor(n(frozen?.requiredFreshConfirmations, ATOMIC_THUNDER.requiredFreshConfirmations)));
    const maximumBookAgeMs = Math.max(100, Math.floor(n(frozen?.maximumBookAgeMs, ATOMIC_THUNDER.maximumBookAgeMs)));
    const confirmationWindowMs = Math.max(250, Math.floor(n(frozen?.confirmationWindowMs, ATOMIC_THUNDER.confirmationWindowMs)));
    return { enabled, minimumNetPerOriginalContractCents, requiredFreshConfirmations, maximumBookAgeMs, confirmationWindowMs, authority:ATOMIC_THUNDER.version, policyRevision:ATOMIC_THUNDER.policyRevision };
  }

  atomicThunderTargetNetCents(entry, settings = this.getSettings()) {
    const policy = this.atomicThunderPolicy(entry, settings);
    return policy.minimumNetPerOriginalContractCents * Math.max(0, n(entry?.count));
  }

  atomicThunderExitFloorCents(entry, settings = this.getSettings()) {
    const remain=remainingCount(entry),target=this.atomicThunderTargetNetCents(entry,settings);
    return this.isInfinityBreakTrade(entry)
      ? this.infinityBreakTargetPriceCents(entry,remain,settings,target)
      : this.priceForAggregateNetTargetCents(entry,remain,settings,target);
  }

  async recordAtomicThunderEvent(entry, eventType, data = {}, eventSuffix = '') {
    if (this.isInfinityBreakTrade(entry)) {
      if(eventType==='observing'&&entry?.id){
        const now=Date.now();
        const prior=n(this.infinityObservingAudit.get(entry.id));
        if(prior>0&&now-prior<INFINITY_OBSERVING_AUDIT_MIN_INTERVAL_MS)return false;
        this.infinityObservingAudit.set(entry.id,now);
      }
      await this.audit(`infinity_break_${eventType}`,{id:entry?.id||null,ticker:entry?.ticker||null,...(data||{})}).catch(()=>{});
      return true;
    }
    if (typeof this.db?.recordAtomicThunderEvent !== 'function' || !entry?.id) return false;
    const suffix = eventSuffix ? `:${eventSuffix}` : '';
    const systemName = entry.systemName || this.getSettings()?.systemName || 'SAGITTARIUS';
    const eventKey = `${systemName}:${ATOMIC_THUNDER.version}:${entry.id}:${eventType}${suffix}`;
    return this.db.recordAtomicThunderEvent({
      eventKey, systemName, hunterId:entry.id, ticker:entry.ticker, eventType, atMs:Date.now(),
      data:{ version:ATOMIC_THUNDER.version, policyRevision:ATOMIC_THUNDER.policyRevision, ...(data || {}) },
    }).catch(() => false);
  }

  async resetAtomicThunderConfirmation(entry, reason, extra = {}) {
    const prior = this.atomicThunderStates.get(entry.id);
    if (!prior || n(prior.confirmations) <= 0) return;
    this.atomicThunderStates.delete(entry.id);
    await this.recordAtomicThunderEvent(entry, 'confirmation_reset', {
      reason, priorConfirmations:n(prior.confirmations), lastEvidenceMs:n(prior.lastEvidenceMs), ...extra,
    }, `${n(prior.lastEvidenceMs)}:${reason}`);
  }

  atomicThunderTelemetry(entry, assessment = null) {
    const state=this.atomicThunderStates.get(entry?.id)||{},a=assessment||{},isInfinity=this.isInfinityBreakTrade(entry);
    const authority=isInfinity?INFINITY_BREAK.version:ATOMIC_THUNDER.version;
    const revision=isInfinity?INFINITY_BREAK.policyRevision:ATOMIC_THUNDER.policyRevision;
    const prefix=isInfinity?'INFINITY_BREAK':'ATOMIC_THUNDER';
    const out={profitAuthority:authority,profitAuthorityPolicyRevision:revision,profitHarvestState:a.triggered?`${prefix}_READY`:n(state.confirmations)>0?'PROFIT_CONFIRMING':'OBSERVING',profitHarvestConfirmations:n(state.confirmations),profitHarvestRequiredConfirmations:n(a.policy?.requiredFreshConfirmations,n(state.requiredFreshConfirmations,2)),profitHarvestExecutableNetCents:Number.isFinite(Number(a.executableNetCents))?n(a.executableNetCents):null,profitHarvestTargetNetCents:Number.isFinite(Number(a.targetNetCents))?n(a.targetNetCents):null,profitHarvestExitFloorCents:Number.isFinite(Number(a.exitFloorCents))?n(a.exitFloorCents):null,profitHarvestExecutableBidCents:Number.isFinite(Number(a.executableBidCents))?n(a.executableBidCents):null,profitHarvestLowestConsumedCents:Number.isFinite(Number(a.lowestConsumedCents))?n(a.lowestConsumedCents):null,profitHarvestExpectedExitFeeCents:Number.isFinite(Number(a.expectedExitFeeCents))?n(a.expectedExitFeeCents):null,profitHarvestEntryFeeCents:Number.isFinite(Number(a.entryFeeCents))?n(a.entryFeeCents):null,profitHarvestBookMs:Number.isFinite(Number(a.bookMs))?n(a.bookMs):null};
    if(isInfinity)return{...out,infinityBreak:INFINITY_BREAK.version,infinityBreakPolicyRevision:INFINITY_BREAK.policyRevision,infinityBreakState:out.profitHarvestState,infinityBreakConfirmations:out.profitHarvestConfirmations,infinityBreakRequiredConfirmations:out.profitHarvestRequiredConfirmations,infinityBreakExecutableNetCents:out.profitHarvestExecutableNetCents,infinityBreakTargetNetCents:out.profitHarvestTargetNetCents,infinityBreakExitFloorCents:out.profitHarvestExitFloorCents,infinityBreakExecutableBidCents:out.profitHarvestExecutableBidCents,infinityBreakLowestConsumedCents:out.profitHarvestLowestConsumedCents,infinityBreakExpectedExitFeeCents:out.profitHarvestExpectedExitFeeCents,infinityBreakEntryFeeCents:out.profitHarvestEntryFeeCents,infinityBreakBookMs:out.profitHarvestBookMs};
    return{...out,atomicThunder:ATOMIC_THUNDER.version,atomicThunderPolicyRevision:ATOMIC_THUNDER.policyRevision,atomicThunderState:out.profitHarvestState,atomicThunderConfirmations:out.profitHarvestConfirmations,atomicThunderRequiredConfirmations:out.profitHarvestRequiredConfirmations,atomicThunderExecutableNetCents:out.profitHarvestExecutableNetCents,atomicThunderTargetNetCents:out.profitHarvestTargetNetCents,atomicThunderExitFloorCents:out.profitHarvestExitFloorCents,atomicThunderExecutableBidCents:out.profitHarvestExecutableBidCents};
  }

  async evaluateAtomicThunder(entry, q, settings) {
    const policy = this.atomicThunderPolicy(entry, settings);
    if (!policy.enabled) {
      this.atomicThunderStates.delete(entry?.id);
      return { eligible:false, triggered:false, policy, q };
    }

    await this.recordAtomicThunderEvent(entry, 'observing', {
      concept:entry.conceptName, sourceFeeder:entry.sourceFeeder || null,
      minimumNetPerOriginalContractCents:policy.minimumNetPerOriginalContractCents,
      requiredFreshConfirmations:policy.requiredFreshConfirmations,
    });

    const remain = remainingCount(entry);
    if (remain <= 1e-9) return { eligible:true, triggered:false, policy, q, reason:'no_remaining_position' };

    await this.market.ensureFreshBook(entry.ticker, policy.maximumBookAgeMs).catch(() => null);
    const freshQ = this.market.getQuote(entry.ticker) || q;
    const book = this.market.getBook?.(entry.ticker);
    const bookMs = n(book?.updatedAtMs);
    const quoteMs = n(freshQ?.updatedAtMs, bookMs);
    const now = Date.now();
    const bookAgeMs = bookMs > 0 ? now - bookMs : Infinity;
    const quoteAgeMs = quoteMs > 0 ? now - quoteMs : Infinity;
    const bid = n(freshQ?.yesBid);
    const ask = n(freshQ?.yesAsk);
    const validFresh = Boolean(
      book && bookMs > 0 && bookAgeMs >= -STOP_LOSS_WATCHDOG.maximumFutureBookSkewMs && bookAgeMs <= policy.maximumBookAgeMs
      && quoteMs > 0 && quoteAgeMs >= -STOP_LOSS_WATCHDOG.maximumFutureBookSkewMs && quoteAgeMs <= Math.max(1000,policy.maximumBookAgeMs)
      && !freshQ?.bookInvalid && bid > 0 && (ask <= 0 || bid <= ask)
    );
    if (!validFresh) {
      await this.resetAtomicThunderConfirmation(entry, 'stale_or_invalid_book', { bookAgeMs, quoteAgeMs, bidCents:bid });
      if (bid > n(entry.entryPriceCents)) await this.recordAtomicThunderEvent(entry, 'invalid_opportunity_blocked', { reason:'stale_or_invalid_book', bidCents:bid, bookAgeMs, quoteAgeMs }, 'stale_or_invalid_book');
      return { eligible:true, triggered:false, policy, q:freshQ, reason:'stale_or_invalid_book', bookMs, bookAgeMs, quoteAgeMs };
    }

    const targetNetCents = this.atomicThunderTargetNetCents(entry, settings);
    const exitFloorCents = this.atomicThunderExitFloorCents(entry, settings);
    const exec = this.market.executableBid?.(entry.ticker, remain, 1) || null;
    const fullExecutable = Boolean(exec?.full && n(exec?.filled) + 1e-9 >= remain && n(exec?.avgCents) > 0);
    const executableBidCents = fullExecutable ? n(exec.avgCents) : null;
    const infinityBreak = this.isInfinityBreakTrade(entry);
    const executableNetCents = fullExecutable
      ? (infinityBreak
        ? n(entry.pnlCents)+(n(executableBidCents)-n(entry.entryPriceCents))*remain-infinityBreakAllocatedEntryFee(entry,remain,settings)-infinityBreakExpectedExitFee(entry,remain,executableBidCents,settings,exec?.consumedLevels)
        : this.aggregateExecutableNetCents(entry, remain, executableBidCents, settings,exec?.consumedLevels))
      : null;
    const lowestConsumedCents = fullExecutable ? n(exec?.lowestConsumedCents,executableBidCents) : null;
    const expectedExitFeeCents = fullExecutable
      ? (infinityBreak ? infinityBreakExpectedExitFee(entry, remain, executableBidCents, settings,exec?.consumedLevels) : capitalExitFee(entry,remain,executableBidCents,exec?.consumedLevels)??virtualFixedFee(entry,settings) * remain)
      : null;
    const entryFeeCents = infinityBreak ? infinityBreakAllocatedEntryFee(entry, remain, settings) : allocatedEntryFee(entry, remain, settings);
    const qualifies = fullExecutable && n(executableNetCents, -Infinity) + 1e-9 >= targetNetCents;

    if (!qualifies) {
      const prior = this.atomicThunderStates.get(entry.id);
      if (prior?.confirmations) await this.resetAtomicThunderConfirmation(entry, 'profit_window_lost', { bidCents:bid, exitFloorCents, executableFull:fullExecutable, executableFilled:n(exec?.filled), executableNetCents });
      if (bid > n(entry.entryPriceCents)) {
        const reason = !fullExecutable ? 'insufficient_full_position_depth' : 'fee_adjusted_net_below_threshold';
        await this.recordAtomicThunderEvent(entry, 'invalid_opportunity_blocked', {
          reason, bidCents:bid, exitFloorCents, remaining:remain, executableFilled:n(exec?.filled), executableFull:fullExecutable,
          executableNetCents, targetNetCents,
        }, reason);
      }
      return { eligible:true, triggered:false, policy, q:freshQ, reason:!fullExecutable?'insufficient_full_position_depth':'net_below_threshold', targetNetCents, exitFloorCents, executableNetCents, executableBidCents, lowestConsumedCents, expectedExitFeeCents, entryFeeCents, fullExecutable, bookMs };
    }

    const prior = this.atomicThunderStates.get(entry.id);
    const distinctEvidence = !prior || bookMs > n(prior.lastEvidenceMs);
    let confirmations = n(prior?.confirmations);
    const withinWindow = Boolean(prior) && now - n(prior?.lastQualifiedAtMs) <= policy.confirmationWindowMs;
    if (!withinWindow) confirmations = 0;
    if (distinctEvidence) confirmations += 1;
    const state = {
      confirmations, requiredFreshConfirmations:policy.requiredFreshConfirmations,
      firstQualifiedAtMs:withinWindow ? n(prior?.firstQualifiedAtMs, now) : now,
      lastQualifiedAtMs:now, lastEvidenceMs:distinctEvidence ? bookMs : n(prior?.lastEvidenceMs, bookMs),
      executableNetCents, targetNetCents, exitFloorCents, executableBidCents,
      lowestConsumedCents, expectedExitFeeCents, entryFeeCents,
    };
    this.atomicThunderStates.set(entry.id, state);
    if (confirmations === 1 && distinctEvidence) {
      await this.recordAtomicThunderEvent(entry, 'opportunity_detected', {
        bidCents:bid, executableBidCents, executableNetCents, targetNetCents, exitFloorCents,
        lowestConsumedCents, expectedExitFeeCents, entryFeeCents,
        confirmations, requiredFreshConfirmations:policy.requiredFreshConfirmations, bookMs,
      });
    }
    const triggered = confirmations >= policy.requiredFreshConfirmations;
    return { eligible:true, triggered, policy, q:freshQ, targetNetCents, exitFloorCents, executableNetCents, executableBidCents, lowestConsumedCents, expectedExitFeeCents, entryFeeCents, fullExecutable:true, confirmations, bookMs, state };
  }

  isGoldenEyeExitDecision(entry, decision) {
    if (String(decision?.reason || '') !== 'golden_eye_cashout') return false;
    return this.isGoldenEyeTrade(entry) || String(decision?.goldenEye || '') === GOLDEN_EYE.version;
  }

  goldenEyeBreakEvenPriceCents(entry, settings) {
    return this.priceForAggregateNetTargetCents(entry, remainingCount(entry), settings, 0);
  }

  isProfitLearningTrade(entry) {
    return this.isInfinityBreakTrade(entry) || this.isAtomicThunderTrade(entry) || this.isProtectedRunnerTrade(entry) || this.isAthenaExitTrade(entry) || this.isGoldenEyeTrade(entry);
  }

  isAthenaExitDecision(entry, decision) {
    if (String(decision?.reason || '') !== 'athena_x1_exit') return false;
    return this.isAthenaExitTrade(entry)
      || String(decision?.athenaExitIntelligence || '') === ATHENA_EXIT_INTELLIGENCE.version;
  }

  athenaExitBreakEvenPriceCents(entry, settings) {
    return this.priceForAggregateNetTargetCents(entry, remainingCount(entry), settings, 0);
  }

  athenaExitRequiredNetCents(entry) {return athenaX1RequiredAggregateNetCents(entry);}

  athenaExitTargetSatisfied(entry, net) {return athenaX1MeetsAggregateNet(entry,net);}

  athenaExitMinimumExecutionPriceCents(entry, settings) {
    const target=this.athenaExitRequiredNetCents(entry);
    return Number.isFinite(target)?this.priceForAggregateNetTargetCents(entry,remainingCount(entry),settings,target):100;
  }

  athenaExitExecutable(entry, exec, settings) {
    const remain=remainingCount(entry);
    return Boolean(remain>0&&exec?.full&&n(exec.filled)+1e-9>=remain
      &&exec.avgCents!=null&&Number.isFinite(Number(exec.avgCents))&&n(exec.avgCents)>0
      &&this.athenaExitTargetSatisfied(entry,this.aggregateExecutableNetCents(entry,remain,exec.avgCents,settings,exec.consumedLevels)));
  }

  async persistAthenaExitState(entry, state) {
    const frozenRevision=athenaExitPolicyRevision(entry);
    const stateRevision=String(state?.policyRevision || frozenRevision || '');
    if((frozenRevision&&!athenaExitPolicyRevisionSupported(entry))
      || (stateRevision&&!athenaX1PolicyRevisionAccepted(stateRevision))){
      throw new Error('athena_x1_policy_revision_mismatch');
    }
    const now=Date.now();
    const persisted={...state,version:ATHENA_EXIT_INTELLIGENCE.version,policyRevision:ATHENA_EXIT_INTELLIGENCE.policyRevision,updatedAtMs:now};
    await this.db.updateEntry(entry.id,{profitGuardState:persisted,updatedAtMs:now});
    entry.profitGuardState=persisted;
    return persisted;
  }

  protectedRunnerBreakEvenPriceCents(entry, settings) {
    return this.priceForAggregateNetTargetCents(entry, remainingCount(entry), settings, 0);
  }

  protectedRunnerTelemetry(state, executableBidCents = null, executableNetCents = null, executableFull = null) {
    if (!state) return {};
    const r2 = String(state.policyRevision || '') === PROTECTED_RUNNER_INTELLIGENCE.policyRevision;
    return {
      protectedRunnerIntelligence:PROTECTED_RUNNER_INTELLIGENCE.version,
      protectedRunnerPolicyRevision:r2 ? PROTECTED_RUNNER_INTELLIGENCE.policyRevision : 'PRI1-R1',
      profitLearningIntelligence:PROFIT_LEARNING_INTELLIGENCE.version,
      pri1Armed:true,
      pri1Phase:state.phase || 'PRI1_RUNNER',
      pri1RetentionRatio:n(state.retentionRatio, PROTECTED_RUNNER_INTELLIGENCE.legacyColdStartRetentionRatio),
      pri1RetentionSource:String(state.retentionSource || state.runnerGivebackSource || 'cold_start'),
      pri1RunnerGivebackCents:r2 ? n(state.runnerGivebackCents, PROTECTED_RUNNER_INTELLIGENCE.coldStartRunnerGivebackNetPerContractCents) : null,
      pri1EffectiveRunnerGivebackCents:r2 ? n(state.effectiveRunnerGivebackCents, state.runnerGivebackCents) : null,
      pri1RunnerGivebackSource:r2 ? String(state.runnerGivebackSource || 'cold_start') : null,
      pri1ProfitFloorArmed:r2 ? Boolean(state.profitFloorArmed) : true,
      pri1LateProfitTightened:r2 ? Boolean(state.lateProfitTightened) : false,
      pri1ProfitFloorArmTargetNetCents:r2 ? n(state.profitFloorArmTargetNetCents) : null,
      pri1DataHoldReason:r2 ? (state.dataHoldReason || null) : null,
      pri1PeakExecutableBidCents:n(state.peakExecutableBidCents),
      pri1PeakExecutableNetCents:n(state.peakExecutableNetCents),
      pri1ProtectedNetFloorCents:n(state.protectedNetFloorCents),
      pri1ProtectedPriceFloorCents:n(state.protectedPriceFloorCents),
      pri1BreakEvenPriceCents:n(state.breakEvenPriceCents),
      pri1CapitalLatchTargetNetCents:n(state.capitalLatchTargetNetCents),
      pri1ExecutableBidCents:executableBidCents == null ? n(state.lastExecutableBidCents) : n(executableBidCents),
      pri1ExecutableNetCents:executableNetCents == null ? n(state.lastExecutableNetCents) : n(executableNetCents),
      pri1ExecutableFull:executableFull == null ? Boolean(state.executableFull) : Boolean(executableFull),
      pri1CapitalFloorGapped:Boolean(state.capitalFloorGapped),
      pri1ExitCommitted:isCommittedProtectedRunnerPhase(state.phase),
    };
  }

  async persistProtectedRunnerState(entry, state) {
    const persisted = { ...state, version:PROTECTED_RUNNER_INTELLIGENCE.version, updatedAtMs:Date.now() };
    await this.db.updateEntry(entry.id, { profitGuardState:persisted, updatedAtMs:Date.now() });
    entry.profitGuardState = persisted;
    return persisted;
  }

  queueProfitLearningTask(entry, taskName, task) {
    const id=String(entry?.id||'');if(!id||typeof task!=='function')return false;
    const prior=this.profitLearningQueues.get(id)||Promise.resolve();
    const next=prior.catch(()=>{}).then(async()=>{
      if(taskName!=='observation'&&typeof this.learning?.flushProfitObservation==='function'){
        const persisted=await this.learning.flushProfitObservation(id,0);
        if(!persisted)throw new Error('profit_observation_persistence_unconfirmed');
      }
      return task();
    }).catch((error)=>{
      void this.audit(`pli1_${String(taskName||'task')}_failed`,{id:entry.id,ticker:entry.ticker,error:String(error?.message||error)},'warning');
      return null;
    }).finally(()=>{if(this.profitLearningQueues.get(id)===next)this.profitLearningQueues.delete(id);});
    this.profitLearningQueues.set(id,next);
    return true;
  }

  queueProfitLearningObservation(entry, observation) {
    if (typeof this.learning?.observeProfitOpportunity !== 'function') return false;
    const id=String(entry?.id||'');if(!id)return false;
    const observedAtMs=Math.max(1,n(observation?.observedAtMs,Date.now()));
    if(observedAtMs<=n(this.profitLearningQueuedAtMs.get(id)))return false;
    this.profitLearningQueuedAtMs.set(id,observedAtMs);
    if(typeof this.learning?.bufferProfitObservation==='function')return this.learning.bufferProfitObservation(entry,{...observation,observedAtMs});
    const compact=profitLearningEntry(entry);
    return this.queueProfitLearningTask(compact,'observation',()=>this.learning.observeProfitOpportunity(compact,{...observation,observedAtMs}));
  }

  profitLearningStatus(entryId) {
    // Protection asks only whether this real book observation is new. Avoid
    // cloning the episode's research state on every funded-position wake.
    if(typeof this.learning?.profitLearningStatus==='function')return this.learning.profitLearningStatus(entryId);
    return typeof this.learning?.profitLearningState==='function'?this.learning.profitLearningState(entryId):null;
  }

  async flushProfitLearningEntry(entryId, timeoutMs = 1000) {
    const pending=this.profitLearningQueues.get(String(entryId||''));
    if(!pending)return typeof this.learning?.flushProfitObservation==='function'?this.learning.flushProfitObservation(entryId,timeoutMs):true;
    const drained=Promise.resolve(pending).then(()=>true,()=>true);
    if(!(Number(timeoutMs)>0))return drained;
    return deadline(drained,timeoutMs,false);
  }

  async flushProfitLearningQueues(timeoutMs = 2000) {
    const pending=[...this.profitLearningQueues.values()];
    if(typeof this.learning?.flushProfitObservations==='function')pending.push(this.learning.flushProfitObservations(timeoutMs));
    if(!pending.length)return true;
    const drained=Promise.allSettled(pending).then(results=>results.every(r=>r.status==='fulfilled'&&r.value!==false));
    if(!(Number(timeoutMs)>0))return drained;
    return deadline(drained,timeoutMs,false);
  }

  athenaExitHistoricalDrawdownEvidence(entry, observedDrawdownCents, sportName='Unknown') {
    const brain=this.athena?.brain;
    const depth=Math.max(0,n(observedDrawdownCents));
    if(!brain||depth<15)return null;
    try{
      const assessment=assessAthenaBrain(brain,{
        conceptName:entry.conceptName,sourceFeeder:entry.sourceFeeder,ticker:entry.ticker,title:entry.marketTitle||'',
        sport:String(sportName||'Unknown'),entryPriceCents:n(entry.entryPriceCents),crashDepthCents:depth,
      });
      const evidence=(assessment?.evidence||[]).find(x=>x?.kind==='crash_depth_survival');
      if(!evidence)return null;
      return{
        available:true,brainHash:String(assessment.brainHash||''),thresholdCents:n(evidence.thresholdCents),
        probability:n(evidence.probability,n(evidence.smoothedRate,.5)),totalObservations:n(evidence.totalObservations),
        wilsonLow:n(evidence.wilsonLow,0),wilsonHigh:n(evidence.wilsonHigh,1),specificity:String(evidence.specificity||'global'),
        strongNegative:n(evidence.totalObservations)>=20&&Number.isFinite(Number(evidence.wilsonHigh))&&n(evidence.wilsonHigh,1)<.5,
      };
    }catch{
      return null;
    }
  }

  async evaluateAthenaExit(entry, q, settings) {
    if (!this.isAthenaExitTrade(entry) || FEEDER_CONCEPTS.has(entry.conceptName) || Boolean(q?.result) || finalMarket(q)) return null;
    const count=remainingCount(entry);
    if(count<=1e-9)return null;

    let state=activeAthenaExitState(entry);
    if(!athenaExitPolicyRevisionSupported(entry)){
      await this.audit('athena_x1_policy_revision_mismatch',{
        id:entry.id,ticker:entry.ticker,concept:entry.conceptName,
        frozenRevision:athenaExitPolicyRevision(entry),runtimeRevision:ATHENA_EXIT_INTELLIGENCE.policyRevision,
      },'error');
      return{q,state,armed:Boolean(state),committed:isCommittedAthenaExitPhase(state?.phase),triggered:false,executable:false,executableFull:false,policyMismatch:true,...athenaExitTelemetry(state)};
    }
    await this.market.ensureFreshBook(entry.ticker,5000).catch(()=>null);
    const freshQ=this.market.getQuote(entry.ticker)||q;
    const bid=n(freshQ?.yesBid),ask=n(freshQ?.yesAsk);
    const book=this.market.getBook?.(entry.ticker);
    const nowMs=Date.now();
    const observedBookMs=Math.max(1,n(book?.updatedAtMs,n(freshQ?.updatedAtMs,nowMs)));
    const bookFresh=Boolean(book&&athenaExitBookTimestampFresh(observedBookMs,nowMs)&&!freshQ?.bookInvalid&&bid>0&&ask>0&&bid<=ask);
    const breakEvenPriceCents=this.athenaExitBreakEvenPriceCents(entry,settings);
    const minimumExecutionPriceCents=this.athenaExitMinimumExecutionPriceCents(entry,settings);
    const minimumExecutionNetCents=this.athenaExitRequiredNetCents(entry);
    const committed=isCommittedAthenaExitPhase(state?.phase);

    if(!bookFresh){
      if(state&&!committed)state=await this.persistAthenaExitState(entry,{...state,executableFull:false,dataHoldReason:'stale_or_invalid_book',breakEvenPriceCents,minimumExecutionPriceCents,minimumExecutionNetCents});
      return{q:freshQ,state,armed:Boolean(state),committed,triggered:false,executable:false,executableFull:false,breakEvenPriceCents,minimumExecutionPriceCents,minimumExecutionNetCents,...athenaExitTelemetry(state)};
    }
    const exec=this.market.executableBid(entry.ticker,count,0);
    const executableFull=Boolean(exec?.full&&n(exec.filled)+1e-9>=count&&Number.isFinite(Number(exec.avgCents)));
    if(!executableFull){
      if(state&&!committed)state=await this.persistAthenaExitState(entry,{...state,executableFull:false,dataHoldReason:'partial_executable_depth',breakEvenPriceCents,minimumExecutionPriceCents,minimumExecutionNetCents});
      return{q:freshQ,state,armed:Boolean(state),committed,triggered:false,executable:false,executableFull:false,breakEvenPriceCents,minimumExecutionPriceCents,minimumExecutionNetCents,...athenaExitTelemetry(state)};
    }

    const executableBidCents=n(exec.avgCents);
    const executableNetCents=this.aggregateExecutableNetCents(entry,count,executableBidCents,settings,exec?.consumedLevels);
    const pliState=this.profitLearningStatus(entry.id);
    if(observedBookMs>Math.max(n(pliState?.lastObservedAtMs),n(this.profitLearningQueuedAtMs.get(entry.id)))){
      this.queueProfitLearningObservation(entry,{fullExecutable:true,executableBidCents,executableNetCents,observedAtMs:observedBookMs});
    }

    if(committed){
      const executable=this.athenaExitTargetSatisfied(entry,executableNetCents);
      return{q:freshQ,state,armed:true,committed:true,triggered:executable,executable,executableFull:true,executableBidCents,executableNetCents,breakEvenPriceCents,minimumExecutionPriceCents,minimumExecutionNetCents,...athenaExitTelemetry(state)};
    }
    if(observedBookMs<=n(state?.lastObservedBookMs)){
      return{q:freshQ,state,armed:Boolean(state),committed:false,triggered:false,executable:true,executableFull:true,executableBidCents,executableNetCents,breakEvenPriceCents,minimumExecutionPriceCents,minimumExecutionNetCents,...athenaExitTelemetry(state)};
    }

    let profile={promoted:false,specificity:'cold_start',totalObservations:0,oneTickPullbacks:0,oneTickRecoveries:0,continuationRate:0.5,collapseRate:0.25};
    if(typeof this.learning?.profitRetentionProfileCached==='function'){
      try{profile={...profile,...this.learning.profitRetentionProfileCached(entry)};}
      catch(error){void this.audit('athena_x1_pli1_profile_cache_failed',{id:entry.id,ticker:entry.ticker,error:String(error?.message||error)},'warning');}
    }
    const crash=typeof this.learning?.crashState==='function'?(this.learning.crashState(entry.ticker)||{}):{};
    const sport=classifyDeterministic(entry.ticker,entry.marketTitle||'');
    const localExecutableDrawdown=Math.max(0,n(state?.peakExecutableBidCents,executableBidCents)-executableBidCents);
    // Historical drawdown survival must describe the current Hunter's own
    // post-entry executable drawdown. CI1 crashDepth can describe the source
    // feeder's pre-entry crash and is already evaluated independently below.
    const observedDrawdownCents=localExecutableDrawdown;
    const historicalDrawdownEvidence=this.athenaExitHistoricalDrawdownEvidence(entry,observedDrawdownCents,sport.sportName);
    const entryAthena=entry?.entryConfig?.athena||{};
    let advanced;
    try{
      advanced=advanceAthenaExitState(state,{
        observation:{observedAtMs:observedBookMs,executableBidCents,executableNetCents,askCents:ask},
        context:{
          entryPriceCents:n(entry.entryPriceCents),originalCount:Math.max(count,n(entry.count,count)),
          gameStartTimeMs:n(entry.gameStartTimeMs),typicalDurationMs:n(sport.typicalDurationMs,120*60_000),
          entryAthenaScore:n(entryAthena.score,50),entryAthenaClassification:String(entryAthena.classification||'UNKNOWN'),
          ...(frozenAthenaX1MinimumProfitNetPerOriginal(entry)==null?{}:{minimumProfitNetPerOriginalContractCents:frozenAthenaX1MinimumProfitNetPerOriginal(entry)}),
          profile,crash,historicalDrawdownEvidence,nowMs,
        },
      });
    }catch(error){
      await this.audit('athena_x1_evaluation_failed',{id:entry.id,ticker:entry.ticker,error:String(error?.message||error)},'error');
      return{q:freshQ,state,armed:Boolean(state),committed:false,triggered:false,executable:true,executableFull:true,executableBidCents,executableNetCents,breakEvenPriceCents,minimumExecutionPriceCents,minimumExecutionNetCents,evaluationError:true,...athenaExitTelemetry(state)};
    }
    const priorPhase=String(state?.phase||'');
    state=await this.persistAthenaExitState(entry,{...advanced.state,executableFull:true,dataHoldReason:null,breakEvenPriceCents,minimumExecutionPriceCents,minimumExecutionNetCents});
    if(advanced.newPeak){
      await this.audit('athena_x1_peak_advanced',{id:entry.id,ticker:entry.ticker,concept:entry.conceptName,executableBidCents,executableNetCents,continuationScore:state.continuationScore,recoveryScore:state.recoveryScore,failureScore:state.failureScore});
    }else if(priorPhase!==state.phase&&state.phase==='X1_RECOVERY_WATCH'){
      await this.audit('athena_x1_recovery_watch',{id:entry.id,ticker:entry.ticker,concept:entry.conceptName,pullbackCents:state.pullbackCents,adaptivePullbackCents:state.adaptivePullbackCents,continuationScore:state.continuationScore,recoveryScore:state.recoveryScore,failureScore:state.failureScore});
    }
    if(advanced.decision==='EXIT'){
      await this.audit('athena_x1_exit_committed',{id:entry.id,ticker:entry.ticker,concept:entry.conceptName,reason:state.exitTrigger,executableBidCents,executableNetCents,peakExecutableBidCents:state.peakExecutableBidCents,pullbackCents:state.pullbackCents,continuationScore:state.continuationScore,recoveryScore:state.recoveryScore,failureScore:state.failureScore,crashPhase:state.crash?.phase||'NORMAL',crashDepthCents:n(state.crash?.depthCents),historicalDrawdownThresholdCents:n(state.historicalDrawdown?.thresholdCents),historicalDrawdownProbability:n(state.historicalDrawdown?.probability,.5),historicalDrawdownObservations:n(state.historicalDrawdown?.totalObservations),peakExhaustion:Boolean(state.peakExhaustion)});
    }
    const executable=this.athenaExitTargetSatisfied(entry,executableNetCents);
    return{q:freshQ,state,armed:true,committed:advanced.decision==='EXIT',triggered:advanced.decision==='EXIT'&&executable,executable,executableFull:true,executableBidCents,executableNetCents,breakEvenPriceCents,minimumExecutionPriceCents,minimumExecutionNetCents,...athenaExitTelemetry(state)};
  }

  async evaluateProtectedRunnerLegacyR32(entry, q, settings) {
    if (!this.isProtectedRunnerTrade(entry) || FEEDER_CONCEPTS.has(entry.conceptName) || Boolean(q?.result) || finalMarket(q)) return null;
    const count = remainingCount(entry);
    if (count <= 1e-9) return null;

    let state = activeProtectedRunnerState(entry);
    await this.market.ensureFreshBook(entry.ticker, 5000).catch(() => null);
    const freshQ = this.market.getQuote(entry.ticker) || q;
    const bid = n(freshQ?.yesBid);
    const ask = n(freshQ?.yesAsk);
    const book = this.market.getBook?.(entry.ticker);
    const observedBookMs = Math.max(1, n(book?.updatedAtMs, n(freshQ?.updatedAtMs, Date.now())));
    const bookFresh = Boolean(
      book && observedBookMs > 0 && Date.now() - observedBookMs <= 5000
      && !freshQ?.bookInvalid && bid > 0 && (ask <= 0 || bid <= ask)
    );
    const breakEvenPriceCents = this.protectedRunnerBreakEvenPriceCents(entry, settings);
    const originalCount = Math.max(count, n(entry.count, count));
    const capitalLatchTargetNetCents = Math.max(0, PROTECTED_RUNNER_INTELLIGENCE.capitalLatchNetPerOriginalContractCents * originalCount);
    const committed = isCommittedProtectedRunnerPhase(state?.phase);

    if (!bookFresh) {
      if (state && !committed && state.phase !== 'PRI1_CAPITAL_FLOOR_GAPPED') {
        state = await this.persistProtectedRunnerState(entry, {
          ...state, phase:'PRI1_WAITING_FOR_FULL_DEPTH', executableFull:false,
          breakEvenPriceCents, capitalLatchTargetNetCents,
        });
      }
      return { q:freshQ, state, armed:Boolean(state), committed, triggered:false, executable:false, executableFull:false, breakEvenPriceCents, capitalLatchTargetNetCents, ...this.protectedRunnerTelemetry(state, bid, null, false) };
    }

    const exec = this.market.executableBid(entry.ticker, count, 0);
    const executableFull = Boolean(exec?.full && n(exec.filled) + 1e-9 >= count && Number.isFinite(Number(exec.avgCents)));
    if (!executableFull) {
      if (state && !committed && state.phase !== 'PRI1_CAPITAL_FLOOR_GAPPED') {
        state = await this.persistProtectedRunnerState(entry, {
          ...state, phase:'PRI1_WAITING_FOR_FULL_DEPTH', executableFull:false,
          breakEvenPriceCents, capitalLatchTargetNetCents,
        });
      }
      return { q:freshQ, state, armed:Boolean(state), committed, triggered:false, executable:false, executableFull:false, breakEvenPriceCents, capitalLatchTargetNetCents, ...this.protectedRunnerTelemetry(state, null, null, false) };
    }

    const executableBidCents = n(exec.avgCents);
    const executableNetCents = this.aggregateExecutableNetCents(entry, count, executableBidCents, settings,exec?.consumedLevels);
    const freshObservation = observedBookMs > n(state?.lastObservedBookMs);
    const pliState = this.profitLearningStatus(entry.id);
    if (observedBookMs > Math.max(n(pliState?.lastObservedAtMs),n(this.profitLearningQueuedAtMs.get(entry.id)))) {
      this.queueProfitLearningObservation(entry, {
        fullExecutable:true, executableBidCents, executableNetCents, observedAtMs:observedBookMs,
      });
    }

    if (committed) {
      const executable = executableNetCents >= -1e-9;
      return { q:freshQ, state, armed:true, committed:true, triggered:executable, executable, executableFull:true, executableBidCents, executableNetCents, breakEvenPriceCents, capitalLatchTargetNetCents, ...this.protectedRunnerTelemetry(state, executableBidCents, executableNetCents, true) };
    }

    if (!state) {
      if (executableNetCents + 1e-9 < capitalLatchTargetNetCents) {
        return { q:freshQ, state:null, armed:false, committed:false, triggered:false, executable:true, executableFull:true, executableBidCents, executableNetCents, breakEvenPriceCents, capitalLatchTargetNetCents };
      }
      let profile = { retentionRatio:PROTECTED_RUNNER_INTELLIGENCE.coldStartRetentionRatio, specificity:'cold_start', promoted:false, totalObservations:0, confidence:'low' };
      // Risk/profit protection must never wait on learning I/O. PLI1 profiles are
      // hydrated/cached at engine initialization and refreshed after each completed
      // episode. A cache miss deterministically falls back to the frozen cold-start
      // policy; asynchronous learning can update only future trades.
      if (typeof this.learning?.profitRetentionProfileCached === 'function') {
        try { profile = { ...profile, ...this.learning.profitRetentionProfileCached(entry) }; }
        catch (error) { void this.audit('pli1_profile_cache_failed', { id:entry.id, ticker:entry.ticker, error:String(error?.message || error) }, 'warning'); }
      }
      const retentionRatio = clamp(
        n(profile.retentionRatio, PROTECTED_RUNNER_INTELLIGENCE.coldStartRetentionRatio),
        PROTECTED_RUNNER_INTELLIGENCE.minimumRetentionRatio,
        PROTECTED_RUNNER_INTELLIGENCE.maximumRetentionRatio,
      );
      const minimumGivebackNetCents = count * PROTECTED_RUNNER_INTELLIGENCE.minimumExecutionBufferCents;
      const allowedGivebackNetCents = Math.max(minimumGivebackNetCents, executableNetCents * (1 - retentionRatio));
      const protectedNetFloorCents = Math.max(0, executableNetCents - allowedGivebackNetCents);
      const protectedPriceFloorCents = this.priceForAggregateNetTargetCents(entry, count, settings, protectedNetFloorCents);
      state = await this.persistProtectedRunnerState(entry, {
        version:PROTECTED_RUNNER_INTELLIGENCE.version, phase:'PRI1_CAPITAL_LATCHED',
        armedAtMs:Date.now(), latchedAtMs:Date.now(), retentionRatio,
        retentionSource:String(profile.specificity || 'cold_start'), retentionProfileKey:profile.profileKey || null,
        retentionProfileObservations:n(profile.totalObservations), retentionConfidence:String(profile.confidence || 'low'),
        peakExecutableBidCents:executableBidCents, peakExecutableNetCents:executableNetCents,
        protectedNetFloorCents, protectedPriceFloorCents, breakEvenPriceCents,
        capitalLatchTargetNetCents, minimumGivebackNetCents, allowedGivebackNetCents,
        lastExecutableBidCents:executableBidCents, lastExecutableNetCents:executableNetCents,
        lastObservedBookMs:observedBookMs, executableFull:true, capitalFloorGapped:false,
      });
      await this.audit('pri1_capital_latched', {
        id:entry.id, ticker:entry.ticker, concept:entry.conceptName, entryPriceCents:n(entry.entryPriceCents),
        executableBidCents, executableNetCents, capitalLatchTargetNetCents, retentionRatio,
        retentionSource:state.retentionSource, protectedNetFloorCents, protectedPriceFloorCents, breakEvenPriceCents,
      });
      return { q:freshQ, state, armed:true, committed:false, triggered:false, executable:true, executableFull:true, executableBidCents, executableNetCents, breakEvenPriceCents, capitalLatchTargetNetCents, guardState:'PRI1_CAPITAL_LATCHED', ...this.protectedRunnerTelemetry(state, executableBidCents, executableNetCents, true) };
    }

    if (!freshObservation) {
      return { q:freshQ, state, armed:true, committed:false, triggered:false, executable:true, executableFull:true, executableBidCents, executableNetCents, breakEvenPriceCents, capitalLatchTargetNetCents, ...this.protectedRunnerTelemetry(state, executableBidCents, executableNetCents, true) };
    }

    const retentionRatio = clamp(
      n(state.retentionRatio, PROTECTED_RUNNER_INTELLIGENCE.coldStartRetentionRatio),
      PROTECTED_RUNNER_INTELLIGENCE.minimumRetentionRatio,
      PROTECTED_RUNNER_INTELLIGENCE.maximumRetentionRatio,
    );
    const priorPeakNetCents = n(state.peakExecutableNetCents, executableNetCents);
    const peakExecutableNetCents = Math.max(priorPeakNetCents, executableNetCents);
    const priorPeakBidCents = n(state.peakExecutableBidCents, executableBidCents);
    const peakExecutableBidCents = executableNetCents > priorPeakNetCents + 1e-9
      ? executableBidCents
      : Math.max(priorPeakBidCents, executableBidCents);
    const minimumGivebackNetCents = count * PROTECTED_RUNNER_INTELLIGENCE.minimumExecutionBufferCents;
    const allowedGivebackNetCents = Math.max(minimumGivebackNetCents, peakExecutableNetCents * (1 - retentionRatio));
    const protectedNetFloorCents = Math.max(0, n(state.protectedNetFloorCents), peakExecutableNetCents - allowedGivebackNetCents);
    const protectedPriceFloorCents = this.priceForAggregateNetTargetCents(entry, count, settings, protectedNetFloorCents);
    const wasGapped = state.phase === 'PRI1_CAPITAL_FLOOR_GAPPED' || Boolean(state.capitalFloorGapped);
    const floorBreached = executableNetCents <= protectedNetFloorCents + 1e-9;

    if (wasGapped && executableNetCents >= -1e-9) {
      state = await this.persistProtectedRunnerState(entry, {
        ...state, phase:'PRI1_EXIT_COMMITTED', exitCommittedAtMs:Date.now(),
        exitTrigger:'capital_floor_recovered', triggerExecutableBidCents:executableBidCents,
        triggerExecutableNetCents:executableNetCents, peakExecutableBidCents, peakExecutableNetCents,
        protectedNetFloorCents, protectedPriceFloorCents, breakEvenPriceCents, capitalLatchTargetNetCents,
        minimumGivebackNetCents, allowedGivebackNetCents, lastExecutableBidCents:executableBidCents,
        lastExecutableNetCents:executableNetCents, lastObservedBookMs:observedBookMs, executableFull:true, capitalFloorGapped:false,
      });
      await this.audit('pri1_exit_committed', { id:entry.id, ticker:entry.ticker, concept:entry.conceptName, reason:'capital_floor_recovered', executableBidCents, executableNetCents, protectedNetFloorCents, peakExecutableNetCents, retentionRatio });
      return { q:freshQ, state, armed:true, committed:true, triggered:true, executable:true, executableFull:true, executableBidCents, executableNetCents, breakEvenPriceCents, capitalLatchTargetNetCents, ...this.protectedRunnerTelemetry(state, executableBidCents, executableNetCents, true) };
    }

    if (floorBreached && executableNetCents < -1e-9) {
      state = await this.persistProtectedRunnerState(entry, {
        ...state, phase:'PRI1_CAPITAL_FLOOR_GAPPED', capitalFloorGapped:true,
        peakExecutableBidCents, peakExecutableNetCents, protectedNetFloorCents, protectedPriceFloorCents,
        breakEvenPriceCents, capitalLatchTargetNetCents, minimumGivebackNetCents, allowedGivebackNetCents,
        lastExecutableBidCents:executableBidCents, lastExecutableNetCents:executableNetCents,
        lastObservedBookMs:observedBookMs, executableFull:true,
      });
      await this.audit('pri1_capital_floor_gapped', { id:entry.id, ticker:entry.ticker, concept:entry.conceptName, executableBidCents, executableNetCents, protectedNetFloorCents, breakEvenPriceCents }, 'warning');
      return { q:freshQ, state, armed:true, committed:false, triggered:false, executable:false, executableFull:true, executableBidCents, executableNetCents, breakEvenPriceCents, capitalLatchTargetNetCents, capitalFloorGapped:true, ...this.protectedRunnerTelemetry(state, executableBidCents, executableNetCents, true) };
    }

    if (floorBreached) {
      state = await this.persistProtectedRunnerState(entry, {
        ...state, phase:'PRI1_EXIT_COMMITTED', exitCommittedAtMs:Date.now(), exitTrigger:'protected_net_floor',
        triggerExecutableBidCents:executableBidCents, triggerExecutableNetCents:executableNetCents,
        peakExecutableBidCents, peakExecutableNetCents, protectedNetFloorCents, protectedPriceFloorCents,
        breakEvenPriceCents, capitalLatchTargetNetCents, minimumGivebackNetCents, allowedGivebackNetCents,
        lastExecutableBidCents:executableBidCents, lastExecutableNetCents:executableNetCents,
        lastObservedBookMs:observedBookMs, executableFull:true, capitalFloorGapped:false,
      });
      await this.audit('pri1_exit_committed', { id:entry.id, ticker:entry.ticker, concept:entry.conceptName, reason:'protected_net_floor', executableBidCents, executableNetCents, protectedNetFloorCents, peakExecutableNetCents, retentionRatio });
      return { q:freshQ, state, armed:true, committed:true, triggered:true, executable:true, executableFull:true, executableBidCents, executableNetCents, breakEvenPriceCents, capitalLatchTargetNetCents, ...this.protectedRunnerTelemetry(state, executableBidCents, executableNetCents, true) };
    }

    const peakAdvanced = peakExecutableNetCents > priorPeakNetCents + 1e-9;
    state = await this.persistProtectedRunnerState(entry, {
      ...state, phase:'PRI1_RUNNER', retentionRatio, peakExecutableBidCents, peakExecutableNetCents,
      protectedNetFloorCents, protectedPriceFloorCents, breakEvenPriceCents, capitalLatchTargetNetCents,
      minimumGivebackNetCents, allowedGivebackNetCents, lastExecutableBidCents:executableBidCents,
      lastExecutableNetCents:executableNetCents, lastObservedBookMs:observedBookMs, executableFull:true, capitalFloorGapped:false,
    });
    if (peakAdvanced) await this.audit('pri1_peak_ratchet', { id:entry.id, ticker:entry.ticker, concept:entry.conceptName, executableBidCents, executableNetCents, peakExecutableNetCents, protectedNetFloorCents, protectedPriceFloorCents, retentionRatio });
    return { q:freshQ, state, armed:true, committed:false, triggered:false, executable:true, executableFull:true, executableBidCents, executableNetCents, breakEvenPriceCents, capitalLatchTargetNetCents, guardState:'PRI1_RUNNER', ...this.protectedRunnerTelemetry(state, executableBidCents, executableNetCents, true) };
  }


  async evaluateProtectedRunner(entry, q, settings) {
    if (this.isProtectedRunnerR2Trade(entry)) return this.evaluateProtectedRunnerR2(entry, q, settings);
    return this.evaluateProtectedRunnerLegacyR32(entry, q, settings);
  }

  async evaluateProtectedRunnerR2(entry, q, settings) {
    if (!this.isProtectedRunnerR2Trade(entry) || FEEDER_CONCEPTS.has(entry.conceptName) || Boolean(q?.result) || finalMarket(q)) return null;
    const count = remainingCount(entry);
    if (count <= 1e-9) return null;

    let state = activeProtectedRunnerState(entry);
    await this.market.ensureFreshBook(entry.ticker, 5000).catch(() => null);
    const freshQ = this.market.getQuote(entry.ticker) || q;
    const bid = n(freshQ?.yesBid);
    const ask = n(freshQ?.yesAsk);
    const book = this.market.getBook?.(entry.ticker);
    const observedBookMs = Math.max(1, n(book?.updatedAtMs, n(freshQ?.updatedAtMs, Date.now())));
    const bookFresh = Boolean(
      book && observedBookMs > 0 && Date.now() - observedBookMs <= 5000
      && !freshQ?.bookInvalid && bid > 0 && (ask <= 0 || bid <= ask)
    );
    const breakEvenPriceCents = this.protectedRunnerBreakEvenPriceCents(entry, settings);
    const originalCount = Math.max(count, n(entry.count, count));
    const capitalLatchTargetNetCents = Math.max(0, PROTECTED_RUNNER_INTELLIGENCE.capitalLatchNetPerOriginalContractCents * originalCount);
    const profitFloorArmTargetNetCents = Math.max(capitalLatchTargetNetCents, PROTECTED_RUNNER_INTELLIGENCE.profitFloorArmNetPerOriginalContractCents * originalCount);
    const lateProfitTightenTargetNetCents = Math.max(profitFloorArmTargetNetCents, PROTECTED_RUNNER_INTELLIGENCE.lateProfitTightenAtNetPerOriginalContractCents * originalCount);
    const committed = isCommittedProtectedRunnerPhase(state?.phase);

    // R33 data holds are orthogonal to the economic state. R32 replaced the
    // phase with WAITING_FOR_FULL_DEPTH, which erased whether a profit floor
    // had already been armed. Preserve the phase and expose a separate hold
    // reason so restarts and partial books cannot weaken or invent authority.
    if (!bookFresh) {
      if (state && !committed) {
        state = await this.persistProtectedRunnerState(entry, {
          ...state, policyRevision:PROTECTED_RUNNER_INTELLIGENCE.policyRevision,
          executableFull:false, dataHoldReason:'stale_or_invalid_book',
          breakEvenPriceCents, capitalLatchTargetNetCents, profitFloorArmTargetNetCents,
          lateProfitTightenTargetNetCents,
        });
      }
      return { q:freshQ, state, armed:Boolean(state), committed, triggered:false, executable:false, executableFull:false, breakEvenPriceCents, capitalLatchTargetNetCents, profitFloorArmTargetNetCents, ...this.protectedRunnerTelemetry(state, bid, null, false) };
    }

    const exec = this.market.executableBid(entry.ticker, count, 0);
    const executableFull = Boolean(exec?.full && n(exec.filled) + 1e-9 >= count && Number.isFinite(Number(exec.avgCents)));
    if (!executableFull) {
      if (state && !committed) {
        state = await this.persistProtectedRunnerState(entry, {
          ...state, policyRevision:PROTECTED_RUNNER_INTELLIGENCE.policyRevision,
          executableFull:false, dataHoldReason:'partial_executable_depth',
          breakEvenPriceCents, capitalLatchTargetNetCents, profitFloorArmTargetNetCents,
          lateProfitTightenTargetNetCents,
        });
      }
      return { q:freshQ, state, armed:Boolean(state), committed, triggered:false, executable:false, executableFull:false, breakEvenPriceCents, capitalLatchTargetNetCents, profitFloorArmTargetNetCents, ...this.protectedRunnerTelemetry(state, null, null, false) };
    }

    const executableBidCents = n(exec.avgCents);
    const executableNetCents = this.aggregateExecutableNetCents(entry, count, executableBidCents, settings,exec?.consumedLevels);
    const freshObservation = observedBookMs > n(state?.lastObservedBookMs);
    const pliState = this.profitLearningStatus(entry.id);
    if (observedBookMs > Math.max(n(pliState?.lastObservedAtMs), n(this.profitLearningQueuedAtMs.get(entry.id)))) {
      this.queueProfitLearningObservation(entry, {
        fullExecutable:true, executableBidCents, executableNetCents, observedAtMs:observedBookMs,
      });
    }

    if (committed) {
      const executable = executableNetCents >= -1e-9;
      return { q:freshQ, state, armed:true, committed:true, triggered:executable, executable, executableFull:true, executableBidCents, executableNetCents, breakEvenPriceCents, capitalLatchTargetNetCents, profitFloorArmTargetNetCents, ...this.protectedRunnerTelemetry(state, executableBidCents, executableNetCents, true) };
    }

    if (!state) {
      if (executableNetCents + 1e-9 < capitalLatchTargetNetCents) {
        return { q:freshQ, state:null, armed:false, committed:false, triggered:false, executable:true, executableFull:true, executableBidCents, executableNetCents, breakEvenPriceCents, capitalLatchTargetNetCents, profitFloorArmTargetNetCents };
      }
      let profile = {
        runnerGivebackCents:PROTECTED_RUNNER_INTELLIGENCE.coldStartRunnerGivebackNetPerContractCents,
        retentionRatio:PROTECTED_RUNNER_INTELLIGENCE.legacyColdStartRetentionRatio,
        specificity:'cold_start', promoted:false, totalObservations:0, confidence:'low',
      };
      if (typeof this.learning?.profitRetentionProfileCached === 'function') {
        try { profile = { ...profile, ...this.learning.profitRetentionProfileCached(entry) }; }
        catch (error) { void this.audit('pli1_profile_cache_failed', { id:entry.id, ticker:entry.ticker, error:String(error?.message || error) }, 'warning'); }
      }
      const runnerGivebackCents = clamp(
        n(profile.runnerGivebackCents, PROTECTED_RUNNER_INTELLIGENCE.coldStartRunnerGivebackNetPerContractCents),
        PROTECTED_RUNNER_INTELLIGENCE.minimumRunnerGivebackNetPerContractCents,
        PROTECTED_RUNNER_INTELLIGENCE.maximumRunnerGivebackNetPerContractCents,
      );
      const peakExecutableNetCents = executableNetCents;
      const peakExecutableBidCents = executableBidCents;
      const profitFloorArmed = peakExecutableNetCents + 1e-9 >= profitFloorArmTargetNetCents;
      const lateProfitTightened = profitFloorArmed && peakExecutableNetCents + 1e-9 >= lateProfitTightenTargetNetCents;
      const effectiveRunnerGivebackCents = lateProfitTightened
        ? Math.min(runnerGivebackCents, PROTECTED_RUNNER_INTELLIGENCE.lateProfitGivebackNetPerContractCents)
        : runnerGivebackCents;
      const allowedGivebackNetCents = profitFloorArmed ? count * effectiveRunnerGivebackCents : null;
      const protectedNetFloorCents = profitFloorArmed ? Math.max(0, peakExecutableNetCents - allowedGivebackNetCents) : 0;
      const protectedPriceFloorCents = profitFloorArmed ? this.priceForAggregateNetTargetCents(entry, count, settings, protectedNetFloorCents) : breakEvenPriceCents;
      const phase = !profitFloorArmed ? 'PRI1_CAPITAL_SAFE' : protectedNetFloorCents > 1e-9 ? 'PRI1_PROFIT_FLOOR_ARMED' : 'PRI1_CAPITAL_FLOOR_ARMED';
      state = await this.persistProtectedRunnerState(entry, {
        version:PROTECTED_RUNNER_INTELLIGENCE.version, policyRevision:PROTECTED_RUNNER_INTELLIGENCE.policyRevision,
        phase, armedAtMs:Date.now(), latchedAtMs:Date.now(), capitalSafeAtMs:Date.now(),
        profitFloorArmed, ...(profitFloorArmed ? { profitFloorArmedAtMs:Date.now() } : {}),
        runnerGivebackCents, effectiveRunnerGivebackCents,
        runnerGivebackSource:String(profile.specificity || 'cold_start'), runnerGivebackProfileKey:profile.profileKey || null,
        runnerGivebackProfileObservations:n(profile.totalObservations), runnerGivebackConfidence:String(profile.confidence || 'low'),
        // Preserve the old fields for diagnostics/forensics only. They do not
        // control R33 execution.
        retentionRatio:n(profile.retentionRatio, PROTECTED_RUNNER_INTELLIGENCE.legacyColdStartRetentionRatio),
        retentionSource:String(profile.specificity || 'cold_start'), retentionProfileKey:profile.profileKey || null,
        retentionProfileObservations:n(profile.totalObservations), retentionConfidence:String(profile.confidence || 'low'),
        peakExecutableBidCents, peakExecutableNetCents, protectedNetFloorCents, protectedPriceFloorCents,
        breakEvenPriceCents, capitalLatchTargetNetCents, profitFloorArmTargetNetCents, lateProfitTightenTargetNetCents,
        lateProfitTightened, allowedGivebackNetCents,
        lastExecutableBidCents:executableBidCents, lastExecutableNetCents:executableNetCents,
        lastObservedBookMs:observedBookMs, executableFull:true, dataHoldReason:null, capitalFloorGapped:false,
      });
      await this.audit(profitFloorArmed ? 'pri1_r2_profit_floor_armed' : 'pri1_r2_capital_safe', {
        id:entry.id, ticker:entry.ticker, concept:entry.conceptName, entryPriceCents:n(entry.entryPriceCents),
        executableBidCents, executableNetCents, capitalLatchTargetNetCents, profitFloorArmTargetNetCents,
        runnerGivebackCents, runnerGivebackSource:state.runnerGivebackSource,
        protectedNetFloorCents, protectedPriceFloorCents, breakEvenPriceCents,
      });
      return { q:freshQ, state, armed:true, committed:false, triggered:false, executable:true, executableFull:true, executableBidCents, executableNetCents, breakEvenPriceCents, capitalLatchTargetNetCents, profitFloorArmTargetNetCents, guardState:phase, ...this.protectedRunnerTelemetry(state, executableBidCents, executableNetCents, true) };
    }

    if (!freshObservation) {
      return { q:freshQ, state, armed:true, committed:false, triggered:false, executable:true, executableFull:true, executableBidCents, executableNetCents, breakEvenPriceCents, capitalLatchTargetNetCents, profitFloorArmTargetNetCents, ...this.protectedRunnerTelemetry(state, executableBidCents, executableNetCents, true) };
    }

    const runnerGivebackCents = clamp(
      n(state.runnerGivebackCents, PROTECTED_RUNNER_INTELLIGENCE.coldStartRunnerGivebackNetPerContractCents),
      PROTECTED_RUNNER_INTELLIGENCE.minimumRunnerGivebackNetPerContractCents,
      PROTECTED_RUNNER_INTELLIGENCE.maximumRunnerGivebackNetPerContractCents,
    );
    const priorPeakNetCents = n(state.peakExecutableNetCents, executableNetCents);
    const peakExecutableNetCents = Math.max(priorPeakNetCents, executableNetCents);
    const priorPeakBidCents = n(state.peakExecutableBidCents, executableBidCents);
    const peakExecutableBidCents = executableNetCents > priorPeakNetCents + 1e-9
      ? executableBidCents
      : Math.max(priorPeakBidCents, executableBidCents);
    const wasFloorArmed = Boolean(state.profitFloorArmed)
      || ['PRI1_CAPITAL_FLOOR_ARMED','PRI1_PROFIT_FLOOR_ARMED','PRI1_PROFIT_FLOOR_GAPPED'].includes(String(state.phase || ''));
    const profitFloorArmed = wasFloorArmed || peakExecutableNetCents + 1e-9 >= profitFloorArmTargetNetCents;
    const lateProfitTightened = profitFloorArmed && peakExecutableNetCents + 1e-9 >= lateProfitTightenTargetNetCents;
    const effectiveRunnerGivebackCents = lateProfitTightened
      ? Math.min(runnerGivebackCents, PROTECTED_RUNNER_INTELLIGENCE.lateProfitGivebackNetPerContractCents)
      : runnerGivebackCents;
    const allowedGivebackNetCents = profitFloorArmed ? count * effectiveRunnerGivebackCents : null;
    const priorProtectedNetFloorCents = profitFloorArmed ? Math.max(0, n(state.protectedNetFloorCents)) : 0;
    const protectedNetFloorCents = profitFloorArmed
      ? Math.max(0, priorProtectedNetFloorCents, peakExecutableNetCents - allowedGivebackNetCents)
      : 0;
    const protectedPriceFloorCents = profitFloorArmed
      ? this.priceForAggregateNetTargetCents(entry, count, settings, protectedNetFloorCents)
      : breakEvenPriceCents;
    const wasGapped = profitFloorArmed && (state.phase === 'PRI1_PROFIT_FLOOR_GAPPED' || Boolean(state.capitalFloorGapped));
    const floorBreached = profitFloorArmed && executableNetCents <= protectedNetFloorCents + 1e-9;

    // A gap obligation exists only after sell authority has actually armed.
    // Merely reaching CAPITAL_SAFE is telemetry; a dip below zero and recovery
    // cannot create a break-even sell by itself.
    if (wasGapped && executableNetCents >= -1e-9) {
      state = await this.persistProtectedRunnerState(entry, {
        ...state, policyRevision:PROTECTED_RUNNER_INTELLIGENCE.policyRevision,
        phase:'PRI1_EXIT_COMMITTED', exitCommittedAtMs:Date.now(), exitTrigger:'capital_floor_recovered',
        triggerExecutableBidCents:executableBidCents, triggerExecutableNetCents:executableNetCents,
        peakExecutableBidCents, peakExecutableNetCents, profitFloorArmed:true,
        protectedNetFloorCents, protectedPriceFloorCents, breakEvenPriceCents,
        capitalLatchTargetNetCents, profitFloorArmTargetNetCents, lateProfitTightenTargetNetCents,
        runnerGivebackCents, effectiveRunnerGivebackCents, lateProfitTightened, allowedGivebackNetCents,
        lastExecutableBidCents:executableBidCents, lastExecutableNetCents:executableNetCents,
        lastObservedBookMs:observedBookMs, executableFull:true, dataHoldReason:null, capitalFloorGapped:false,
      });
      await this.audit('pri1_r2_exit_committed', { id:entry.id, ticker:entry.ticker, concept:entry.conceptName, reason:'capital_floor_recovered', executableBidCents, executableNetCents, protectedNetFloorCents, peakExecutableNetCents, runnerGivebackCents });
      return { q:freshQ, state, armed:true, committed:true, triggered:true, executable:true, executableFull:true, executableBidCents, executableNetCents, breakEvenPriceCents, capitalLatchTargetNetCents, profitFloorArmTargetNetCents, ...this.protectedRunnerTelemetry(state, executableBidCents, executableNetCents, true) };
    }

    if (floorBreached && executableNetCents < -1e-9) {
      state = await this.persistProtectedRunnerState(entry, {
        ...state, policyRevision:PROTECTED_RUNNER_INTELLIGENCE.policyRevision,
        phase:'PRI1_PROFIT_FLOOR_GAPPED', profitFloorArmed:true, capitalFloorGapped:true,
        peakExecutableBidCents, peakExecutableNetCents, protectedNetFloorCents, protectedPriceFloorCents,
        breakEvenPriceCents, capitalLatchTargetNetCents, profitFloorArmTargetNetCents, lateProfitTightenTargetNetCents,
        runnerGivebackCents, effectiveRunnerGivebackCents, lateProfitTightened, allowedGivebackNetCents,
        lastExecutableBidCents:executableBidCents, lastExecutableNetCents:executableNetCents,
        lastObservedBookMs:observedBookMs, executableFull:true, dataHoldReason:null,
      });
      await this.audit('pri1_r2_profit_floor_gapped', { id:entry.id, ticker:entry.ticker, concept:entry.conceptName, executableBidCents, executableNetCents, protectedNetFloorCents, breakEvenPriceCents }, 'warning');
      return { q:freshQ, state, armed:true, committed:false, triggered:false, executable:false, executableFull:true, executableBidCents, executableNetCents, breakEvenPriceCents, capitalLatchTargetNetCents, profitFloorArmTargetNetCents, capitalFloorGapped:true, ...this.protectedRunnerTelemetry(state, executableBidCents, executableNetCents, true) };
    }

    if (floorBreached) {
      state = await this.persistProtectedRunnerState(entry, {
        ...state, policyRevision:PROTECTED_RUNNER_INTELLIGENCE.policyRevision,
        phase:'PRI1_EXIT_COMMITTED', profitFloorArmed:true, exitCommittedAtMs:Date.now(), exitTrigger:'protected_net_floor',
        triggerExecutableBidCents:executableBidCents, triggerExecutableNetCents:executableNetCents,
        peakExecutableBidCents, peakExecutableNetCents, protectedNetFloorCents, protectedPriceFloorCents,
        breakEvenPriceCents, capitalLatchTargetNetCents, profitFloorArmTargetNetCents, lateProfitTightenTargetNetCents,
        runnerGivebackCents, effectiveRunnerGivebackCents, lateProfitTightened, allowedGivebackNetCents,
        lastExecutableBidCents:executableBidCents, lastExecutableNetCents:executableNetCents,
        lastObservedBookMs:observedBookMs, executableFull:true, dataHoldReason:null, capitalFloorGapped:false,
      });
      await this.audit('pri1_r2_exit_committed', { id:entry.id, ticker:entry.ticker, concept:entry.conceptName, reason:'protected_net_floor', executableBidCents, executableNetCents, protectedNetFloorCents, peakExecutableNetCents, runnerGivebackCents, effectiveRunnerGivebackCents });
      return { q:freshQ, state, armed:true, committed:true, triggered:true, executable:true, executableFull:true, executableBidCents, executableNetCents, breakEvenPriceCents, capitalLatchTargetNetCents, profitFloorArmTargetNetCents, ...this.protectedRunnerTelemetry(state, executableBidCents, executableNetCents, true) };
    }

    const newlyArmed = !wasFloorArmed && profitFloorArmed;
    const peakAdvanced = peakExecutableNetCents > priorPeakNetCents + 1e-9;
    const phase = !profitFloorArmed ? 'PRI1_CAPITAL_SAFE' : protectedNetFloorCents > 1e-9 ? 'PRI1_PROFIT_FLOOR_ARMED' : 'PRI1_CAPITAL_FLOOR_ARMED';
    state = await this.persistProtectedRunnerState(entry, {
      ...state, policyRevision:PROTECTED_RUNNER_INTELLIGENCE.policyRevision,
      phase, profitFloorArmed,
      ...(newlyArmed && !n(state.profitFloorArmedAtMs) ? { profitFloorArmedAtMs:Date.now() } : {}),
      runnerGivebackCents, effectiveRunnerGivebackCents, lateProfitTightened,
      peakExecutableBidCents, peakExecutableNetCents, protectedNetFloorCents, protectedPriceFloorCents,
      breakEvenPriceCents, capitalLatchTargetNetCents, profitFloorArmTargetNetCents, lateProfitTightenTargetNetCents,
      allowedGivebackNetCents, lastExecutableBidCents:executableBidCents, lastExecutableNetCents:executableNetCents,
      lastObservedBookMs:observedBookMs, executableFull:true, dataHoldReason:null, capitalFloorGapped:false,
    });
    if (newlyArmed) await this.audit('pri1_r2_profit_floor_armed', { id:entry.id, ticker:entry.ticker, concept:entry.conceptName, executableBidCents, executableNetCents, protectedNetFloorCents, protectedPriceFloorCents, runnerGivebackCents, effectiveRunnerGivebackCents });
    else if (peakAdvanced) await this.audit('pri1_r2_peak_ratchet', { id:entry.id, ticker:entry.ticker, concept:entry.conceptName, executableBidCents, executableNetCents, peakExecutableNetCents, protectedNetFloorCents, protectedPriceFloorCents, runnerGivebackCents, effectiveRunnerGivebackCents, lateProfitTightened });
    return { q:freshQ, state, armed:true, committed:false, triggered:false, executable:true, executableFull:true, executableBidCents, executableNetCents, breakEvenPriceCents, capitalLatchTargetNetCents, profitFloorArmTargetNetCents, guardState:phase, ...this.protectedRunnerTelemetry(state, executableBidCents, executableNetCents, true) };
  }


  isApexProfitGuardExitDecision(entry, decision) {
    if (String(decision?.reason || '') !== 'apex_profit_guard') return false;
    const state = activeApexProfitGuardState(entry);
    return state?.version === APEX_PROFIT_GUARD.version || String(decision?.apexProfitGuard || '') === APEX_PROFIT_GUARD.version;
  }

  apexProfitGuardExitFloorCents(entry, settings) {
    return this.minimumPositiveProfitPriceCents(entry, remainingCount(entry), settings, APEX_PROFIT_GUARD.minimumNetProfitPerContractCents);
  }

  apexProfitGuardTelemetry(state, executableBidCents = null, executableFull = null) {
    if (!state) return {};
    return {
      apexProfitGuard:APEX_PROFIT_GUARD.version,
      apg1Armed:true,
      apg1Phase:state.phase || 'APG1_ARMED',
      apg1PeakExecutableBidCents:n(state.peakExecutableBidCents),
      apg1TrailLineCents:n(state.trailLineCents),
      apg1MinimumPositivePriceCents:n(state.minimumPositivePriceCents),
      apg1HeadroomArmPriceCents:n(state.headroomArmPriceCents),
      apg1ExecutableBidCents:executableBidCents == null ? n(state.lastExecutableBidCents) : n(executableBidCents),
      apg1FailureConfirmations:n(state.failureConfirmations),
      apg1RequiredFailureConfirmations:n(state.requiredFailureConfirmations, APEX_PROFIT_GUARD.failureConfirmations),
      apg1ImmediateGapThrough:Boolean(state.immediateGapThrough),
      apg1ProfitFloorLost:Boolean(state.profitFloorLost),
      apg1ExecutableFull:executableFull == null ? Boolean(state.executableFull) : Boolean(executableFull),
    };
  }

  async persistApexProfitGuardState(entry, state) {
    const persisted = { ...state, version:APEX_PROFIT_GUARD.version, updatedAtMs:Date.now() };
    await this.db.updateEntry(entry.id, {
      apexProfitGuardState:persisted,
      updatedAtMs:Date.now(),
    });
    entry.apexProfitGuardState = persisted;
    return persisted;
  }

  async evaluateApexProfitGuard(entry, q, settings) {
    if (FEEDER_CONCEPTS.has(entry.conceptName) || Boolean(q?.result) || finalMarket(q)) return null;
    const count = remainingCount(entry);
    if (count <= 1e-9) return null;

    let state = activeApexProfitGuardState(entry);
    await this.market.ensureFreshBook(entry.ticker, 5000).catch(() => null);
    const freshQ = this.market.getQuote(entry.ticker) || q;
    const bid = n(freshQ?.yesBid);
    const book = this.market.getBook?.(entry.ticker);
    const observedBookMs = Math.max(1, n(book?.updatedAtMs, n(freshQ?.updatedAtMs, Date.now())));
    const minimumPositivePriceCents = this.minimumPositiveProfitPriceCents(entry, count, settings, APEX_PROFIT_GUARD.minimumNetProfitPerContractCents);
    const headroomArmPriceCents = Math.max(
      n(entry.entryPriceCents) + APEX_PROFIT_GUARD.activationMoveCents,
      minimumPositivePriceCents + APEX_PROFIT_GUARD.peakGivebackCents,
    );
    const committed = isCommittedApexProfitGuardPhase(state?.phase);
    const bookFresh = Boolean(book && observedBookMs > 0 && Date.now() - observedBookMs <= 5000 && !freshQ?.bookInvalid);

    if (bid <= 0 || !bookFresh) {
      if (state && !committed) state = await this.persistApexProfitGuardState(entry, { ...state, phase:'APG1_WAITING_FOR_FULL_DEPTH', executableFull:false, minimumPositivePriceCents, headroomArmPriceCents });
      return { q:freshQ, state, armed:Boolean(state), triggered:committed, committed, executable:false, executableFull:false, minimumPositivePriceCents, headroomArmPriceCents, ...this.apexProfitGuardTelemetry(state, bid, false) };
    }

    if (state && !committed && bid < minimumPositivePriceCents) {
      state = await this.persistApexProfitGuardState(entry, {
        ...state, phase:'APG1_PROFIT_FLOOR_LOST', executableFull:false,
        minimumPositivePriceCents, headroomArmPriceCents, lastExecutableBidCents:bid,
        failureConfirmations:0, requiredFailureConfirmations:APEX_PROFIT_GUARD.failureConfirmations,
        profitFloorLost:true, immediateGapThrough:false, lastObservedBookMs:observedBookMs,
      });
      return { q:freshQ, state, armed:true, triggered:false, committed:false, executable:false, executableFull:false, executableBidCents:bid, minimumPositivePriceCents, headroomArmPriceCents, profitFloorLost:true, ...this.apexProfitGuardTelemetry(state, bid, false) };
    }

    const exec = this.market.executableBid(entry.ticker, count, minimumPositivePriceCents);
    const executableFull = Boolean(exec?.full && n(exec.filled) + 1e-9 >= count && Number.isFinite(Number(exec.avgCents)) && n(exec.avgCents) >= minimumPositivePriceCents);
    if (!executableFull) {
      if (state && !committed) state = await this.persistApexProfitGuardState(entry, { ...state, phase:'APG1_WAITING_FOR_FULL_DEPTH', executableFull:false, minimumPositivePriceCents, headroomArmPriceCents });
      return { q:freshQ, state, armed:Boolean(state), triggered:committed, committed, executable:false, executableFull:false, minimumPositivePriceCents, headroomArmPriceCents, ...this.apexProfitGuardTelemetry(state, null, false) };
    }

    const executableBidCents = n(exec.avgCents);
    if (committed) {
      return { q:freshQ, state, armed:true, triggered:true, committed:true, executable:true, executableFull:true, executableBidCents, minimumPositivePriceCents, headroomArmPriceCents, ...this.apexProfitGuardTelemetry(state, executableBidCents, true) };
    }

    const favorableMoveCents = executableBidCents - n(entry.entryPriceCents);
    if (!state) {
      if (favorableMoveCents + 1e-9 < APEX_PROFIT_GUARD.activationMoveCents || executableBidCents + 1e-9 < headroomArmPriceCents) {
        return { q:freshQ, state:null, armed:false, triggered:false, committed:false, executable:true, executableFull:true, executableBidCents, favorableMoveCents, minimumPositivePriceCents, headroomArmPriceCents };
      }
      const peakExecutableBidCents = executableBidCents;
      const trailLineCents = Math.max(minimumPositivePriceCents, peakExecutableBidCents - APEX_PROFIT_GUARD.peakGivebackCents);
      state = await this.persistApexProfitGuardState(entry, {
        version:APEX_PROFIT_GUARD.version, phase:'APG1_ARMED', armedAtMs:Date.now(),
        peakExecutableBidCents, trailLineCents, minimumPositivePriceCents, headroomArmPriceCents,
        favorableMoveCents, lastExecutableBidCents:executableBidCents, minExecutableBidCents:executableBidCents,
        lastObservedBookMs:observedBookMs, failureConfirmations:0,
        requiredFailureConfirmations:APEX_PROFIT_GUARD.failureConfirmations,
        immediateGapThrough:false, executableFull:true, profitFloorLost:false,
      });
      await this.audit('apg1_armed', {
        id:entry.id, ticker:entry.ticker, concept:entry.conceptName,
        entryPriceCents:n(entry.entryPriceCents), executableBidCents, favorableMoveCents,
        peakExecutableBidCents, trailLineCents, minimumPositivePriceCents, headroomArmPriceCents,
      });
      return { q:freshQ, state, armed:true, triggered:false, committed:false, executable:true, executableFull:true, executableBidCents, guardState:'APG1_ARMED', minimumPositivePriceCents, headroomArmPriceCents, ...this.apexProfitGuardTelemetry(state, executableBidCents, true) };
    }

    const freshObservation = observedBookMs > n(state.lastObservedBookMs);
    const priorPeak = n(state.peakExecutableBidCents, executableBidCents);
    const peakAdvanced = executableBidCents > priorPeak + 1e-9;
    const peakExecutableBidCents = Math.max(priorPeak, executableBidCents);
    const trailLineCents = Math.max(minimumPositivePriceCents, peakExecutableBidCents - APEX_PROFIT_GUARD.peakGivebackCents);
    let failureConfirmations = n(state.failureConfirmations);
    let immediateGapThrough = false;

    if (freshObservation) {
      if (peakAdvanced) {
        failureConfirmations = 0;
      } else if (executableBidCents <= trailLineCents + 1e-9) {
        failureConfirmations += 1;
        immediateGapThrough = executableBidCents <= trailLineCents - APEX_PROFIT_GUARD.immediateGapThroughCents + 1e-9;
      } else {
        failureConfirmations = 0;
      }
    }

    const triggered = executableBidCents >= minimumPositivePriceCents && (
      immediateGapThrough || failureConfirmations >= APEX_PROFIT_GUARD.failureConfirmations
    );
    const phase = triggered ? 'APG1_EXIT_COMMITTED' : failureConfirmations > 0 ? 'APG1_CONFIRMING' : 'APG1_ARMED';
    state = await this.persistApexProfitGuardState(entry, {
      ...state, version:APEX_PROFIT_GUARD.version, phase,
      peakExecutableBidCents, trailLineCents, minimumPositivePriceCents, headroomArmPriceCents,
      favorableMoveCents:Math.max(n(state.favorableMoveCents), peakExecutableBidCents - n(entry.entryPriceCents)),
      lastExecutableBidCents:executableBidCents,
      minExecutableBidCents:Math.min(n(state.minExecutableBidCents, executableBidCents), executableBidCents),
      lastObservedBookMs:freshObservation ? observedBookMs : state.lastObservedBookMs,
      failureConfirmations, requiredFailureConfirmations:APEX_PROFIT_GUARD.failureConfirmations,
      immediateGapThrough, executableFull:true, profitFloorLost:false,
      ...(triggered ? { exitCommittedAtMs:Date.now(), triggerExecutableBidCents:executableBidCents } : {}),
    });

    if (peakAdvanced) await this.audit('apg1_peak_ratchet', { id:entry.id, ticker:entry.ticker, concept:entry.conceptName, peakExecutableBidCents, trailLineCents, executableBidCents, minimumPositivePriceCents });
    if (triggered) await this.audit('apg1_exit_committed', { id:entry.id, ticker:entry.ticker, concept:entry.conceptName, peakExecutableBidCents, trailLineCents, executableBidCents, minimumPositivePriceCents, failureConfirmations, immediateGapThrough });
    else if (failureConfirmations > 0) await this.audit('apg1_failure_confirming', { id:entry.id, ticker:entry.ticker, concept:entry.conceptName, peakExecutableBidCents, trailLineCents, executableBidCents, failureConfirmations, requiredFailureConfirmations:APEX_PROFIT_GUARD.failureConfirmations });

    return { q:freshQ, state, armed:true, triggered, committed:triggered, executable:true, executableFull:true, executableBidCents, guardState:phase, minimumPositivePriceCents, headroomArmPriceCents, immediateGapThrough, ...this.apexProfitGuardTelemetry(state, executableBidCents, true) };
  }

  isUpg3ExitDecision(entry, decision) {
    if (String(decision?.reason || '') !== 'ultimate_profit_guard') return false;
    const persisted = ultimateProfitGuardState(entry);
    // Persisted version is authoritative across deployment boundaries. Legacy
    // U-PG1/U-PG2 commitments must retain their original liquidation semantics
    // and must never be reclassified as U-PG3 merely because current telemetry
    // is rendered by the newer runtime.
    if (persisted?.version) return persisted.version === ULTIMATE_PROFIT_GUARD.version;
    return String(decision?.ultimateProfitGuard || '') === ULTIMATE_PROFIT_GUARD.version;
  }

  upg3ExitFloorCents(entry, settings) {
    return this.minimumPositiveProfitPriceCents(entry, remainingCount(entry), settings);
  }

  async persistUltimateProfitGuardState(entry, q, state) {
    const bid = n(q?.yesBid, n(entry.currentPriceCents));
    const peak = Math.max(n(entry.peakPriceCents, entry.entryPriceCents), bid, n(state.peakExecutableBidCents));
    const persisted = { ...state, updatedAtMs:Date.now() };
    await this.db.updateEntry(entry.id, {
      currentPriceCents:bid,
      peakPriceCents:peak,
      stopPriceCents:n(state.dangerLineCents, entry.stopPriceCents),
      profitGuardState:persisted,
      updatedAtMs:Date.now(),
      volume24h:q?.volume24h || entry.volume24h,
    });
    entry.currentPriceCents = bid;
    entry.peakPriceCents = peak;
    entry.stopPriceCents = n(state.dangerLineCents, entry.stopPriceCents);
    entry.profitGuardState = persisted;
    return persisted;
  }

  async migrateLegacyUltimateProfitGuardState(entry, q, state, count, settings, observedBookMs = Date.now()) {
    if (!state || !isLegacyUltimateProfitGuardVersion(state.version)) return state;
    if (isCommittedUltimateProfitGuardPhase(state.phase)) return state;

    const minimumPositivePriceCents = this.minimumPositiveProfitPriceCents(entry, count, settings);
    const economicBreakEvenPriceCents = this.economicBreakEvenPriceCents(entry, count, settings);
    const headroomRequiredCents = ULTIMATE_PROFIT_GUARD.peakGivebackCents + ULTIMATE_PROFIT_GUARD.recoveryBufferCents;
    const headroomArmPriceCents = minimumPositivePriceCents + headroomRequiredCents;
    const peakExecutableBidCents = Math.max(
      n(state.peakExecutableBidCents, entry.entryPriceCents),
      n(entry.peakPriceCents, entry.entryPriceCents),
      n(entry.entryPriceCents),
    );

    // R18's non-committed U-PG2 state may have armed with only +6c and an
    // immediate break-even boundary. If that historical peak never funded the
    // complete U-PG3 breathing room above the positive-profit floor, the safe
    // migration is to disarm profit protection and restore the frozen model
    // stop. Already committed U-PG1/U-PG2 exits are handled before migration
    // and remain sticky.
    if (headroomArmPriceCents > 100 || peakExecutableBidCents < headroomArmPriceCents) {
      const hardStopCents = Math.max(0, n(entry.entryPriceCents) - stopLossForEntry(entry));
      await this.db.updateEntry(entry.id, {
        profitGuardState:{},
        stopPriceCents:hardStopCents,
        updatedAtMs:Date.now(),
      });
      entry.profitGuardState = {};
      entry.stopPriceCents = hardStopCents;
      await this.audit('upg3_legacy_state_disarmed', {
        id:entry.id, ticker:entry.ticker, concept:entry.conceptName,
        fromVersion:state.version, fromPhase:state.phase,
        peakExecutableBidCents, minimumPositivePriceCents,
        economicBreakEvenPriceCents, headroomRequiredCents,
        headroomArmPriceCents, hardStopCents,
      });
      return null;
    }

    const dangerLineCents = peakExecutableBidCents - ULTIMATE_PROFIT_GUARD.peakGivebackCents;
    const structuralLineCents = Math.max(
      minimumPositivePriceCents,
      peakExecutableBidCents - headroomRequiredCents,
    );
    const migrated = {
      version:ULTIMATE_PROFIT_GUARD.version,
      phase:'UPG3_ARMED',
      armedAtMs:n(state.armedAtMs, Date.now()),
      migratedFromVersion:state.version,
      migratedFromPhase:state.phase,
      migratedAtMs:Date.now(),
      minimumPositivePriceCents,
      economicBreakEvenPriceCents,
      headroomRequiredCents,
      headroomArmPriceCents,
      peakExecutableBidCents,
      dangerLineCents,
      structuralLineCents,
      favorableMoveCents:peakExecutableBidCents - n(entry.entryPriceCents),
      penetrationCents:0,
      lastExecutableBidCents:n(state.lastExecutableBidCents, peakExecutableBidCents),
      minExecutableBidCents:n(state.minExecutableBidCents, peakExecutableBidCents),
      lastObservedBookMs:Math.max(n(state.lastObservedBookMs), n(observedBookMs)),
      failureConfirmations:0,
      reclaimConfirmations:0,
      executableFull:true,
      profitFloorLost:false,
    };
    const persisted = await this.persistUltimateProfitGuardState(entry, q, migrated);
    await this.audit('upg3_legacy_state_migrated', {
      id:entry.id, ticker:entry.ticker, concept:entry.conceptName,
      fromVersion:state.version, fromPhase:state.phase,
      minimumPositivePriceCents, economicBreakEvenPriceCents,
      headroomRequiredCents, headroomArmPriceCents,
      peakExecutableBidCents, dangerLineCents, structuralLineCents,
    });
    return persisted;
  }

  ultimateProfitGuardTelemetry(state, executableBidCents = null) {
    if (!state) return {};
    return {
      ultimateProfitGuard:ULTIMATE_PROFIT_GUARD.version,
      upg3Armed:true,
      upg3PeakExecutableBidCents:n(state.peakExecutableBidCents),
      upg3DangerLineCents:n(state.dangerLineCents),
      upg3StructuralLineCents:n(state.structuralLineCents),
      upg3MinimumPositivePriceCents:n(state.minimumPositivePriceCents),
      upg3EconomicBreakEvenPriceCents:n(state.economicBreakEvenPriceCents),
      upg3HeadroomArmPriceCents:n(state.headroomArmPriceCents),
      upg3ExecutableBidCents:executableBidCents == null ? n(state.lastExecutableBidCents) : n(executableBidCents),
      upg3FavorableMoveCents:n(state.favorableMoveCents),
      upg3PenetrationCents:n(state.penetrationCents),
      upg3FailureConfirmations:n(state.failureConfirmations),
      upg3ReclaimConfirmations:n(state.reclaimConfirmations),
      upg3ProfitFloorLost:Boolean(state.profitFloorLost),
    };
  }

  async evaluateUltimateProfitGuard(entry, q, settings) {
    if (FEEDER_CONCEPTS.has(entry.conceptName) || Boolean(q?.result) || finalMarket(q)) return null;
    const count = remainingCount(entry);
    if (count <= 1e-9) return null;

    let state = ultimateProfitGuardState(entry);
    await this.market.ensureFreshBook(entry.ticker, 5000).catch(() => null);
    const freshQ = this.market.getQuote(entry.ticker) || q;
    const bid = n(freshQ?.yesBid);

    if (isCommittedUltimateProfitGuardPhase(state?.phase)) {
      return {
        q:freshQ, executable:false, armed:true, triggered:true, committed:true, state,
        guardState:String(state.phase || '').includes('UPG1') ? 'UPG1_EXIT_COMMITTED'
          : String(state.phase || '').includes('UPG2') ? 'UPG2_EXIT_COMMITTED'
            : 'UPG3_EXIT_COMMITTED',
        executableBidCents:bid,
        ...this.ultimateProfitGuardTelemetry(state, bid),
      };
    }

    const book = this.market.getBook?.(entry.ticker);
    const observedBookMs = Math.max(1, n(book?.updatedAtMs, n(freshQ?.updatedAtMs, Date.now())));
    if (bid <= 0 || !book) {
      if (state?.version === ULTIMATE_PROFIT_GUARD.version) {
        state = await this.persistUltimateProfitGuardState(entry, freshQ, { ...state, phase:'UPG3_WAITING_FOR_FULL_DEPTH' });
      }
      return { q:freshQ, executable:false, state, armed:Boolean(state), triggered:false };
    }

    const minimumPositivePriceCents = this.minimumPositiveProfitPriceCents(entry, count, settings);
    const economicBreakEvenPriceCents = this.economicBreakEvenPriceCents(entry, count, settings);
    const headroomRequiredCents = ULTIMATE_PROFIT_GUARD.peakGivebackCents + ULTIMATE_PROFIT_GUARD.recoveryBufferCents;
    const headroomArmPriceCents = minimumPositivePriceCents + headroomRequiredCents;
    const now = Date.now();

    if (state && isLegacyUltimateProfitGuardVersion(state.version)) {
      state = await this.migrateLegacyUltimateProfitGuardState(entry, freshQ, state, count, settings, observedBookMs);
    }

    // U-PG3 learns and acts only from the full remaining quantity that is
    // actually executable at or ABOVE the dynamic positive-net floor. Unlike
    // U-PG1/U-PG2, deeper profitable bid levels are allowed to contribute to
    // the liquidation VWAP; depth below the floor is deliberately excluded.
    // This measures the economic object we actually care about instead of
    // requiring the entire position to exist at the single best-bid level.
    if (state?.version === ULTIMATE_PROFIT_GUARD.version && bid < minimumPositivePriceCents) {
      const lost = {
        ...state, phase:'UPG3_PROFIT_FLOOR_LOST', executableFull:false,
        minimumPositivePriceCents, economicBreakEvenPriceCents,
        headroomRequiredCents, headroomArmPriceCents,
        lastExecutableBidCents:bid, profitFloorLost:true,
        failureConfirmations:0, reclaimConfirmations:0,
        lastObservedBookMs:observedBookMs,
      };
      state = await this.persistUltimateProfitGuardState(entry, freshQ, lost);
      return {
        q:freshQ, executable:false, armed:true, triggered:false, state,
        guardState:'UPG3_PROFIT_FLOOR_LOST', executableBidCents:bid,
        profitFloorLost:true, economicBreakEvenTriggered:false,
        ...this.ultimateProfitGuardTelemetry(state, bid),
      };
    }

    const exec = this.market.executableBid(entry.ticker, count, minimumPositivePriceCents);
    const executableFull = Boolean(exec?.full && n(exec.filled) + 1e-9 >= count && n(exec.avgCents) >= minimumPositivePriceCents);
    if (!executableFull) {
      if (state?.version === ULTIMATE_PROFIT_GUARD.version) {
        const waiting = {
          ...state, phase:'UPG3_WAITING_FOR_FULL_DEPTH', executableFull:false,
          minimumPositivePriceCents, economicBreakEvenPriceCents,
          headroomRequiredCents, headroomArmPriceCents,
        };
        state = await this.persistUltimateProfitGuardState(entry, freshQ, waiting);
      }
      return {
        q:freshQ, executable:false, state, armed:Boolean(state), triggered:false,
        minimumPositivePriceCents, economicBreakEvenPriceCents,
        headroomRequiredCents, headroomArmPriceCents,
      };
    }

    const executableBidCents = n(exec.avgCents);
    const favorableMoveCents = executableBidCents - n(entry.entryPriceCents);

    if (!state) {
      const headroomQualified = headroomArmPriceCents <= 100 && executableBidCents >= headroomArmPriceCents;
      if (favorableMoveCents < ULTIMATE_PROFIT_GUARD.activationMoveCents || !headroomQualified) {
        return {
          q:freshQ, executable:true, armed:false, triggered:false,
          executableBidCents, favorableMoveCents, minimumPositivePriceCents,
          economicBreakEvenPriceCents, headroomRequiredCents, headroomArmPriceCents,
          headroomQualified:false,
        };
      }

      const peakExecutableBidCents = executableBidCents;
      const dangerLineCents = peakExecutableBidCents - ULTIMATE_PROFIT_GUARD.peakGivebackCents;
      const structuralLineCents = Math.max(
        minimumPositivePriceCents,
        peakExecutableBidCents - headroomRequiredCents,
      );
      state = {
        version:ULTIMATE_PROFIT_GUARD.version,
        phase:'UPG3_ARMED',
        armedAtMs:now,
        peakExecutableBidCents,
        dangerLineCents,
        structuralLineCents,
        minimumPositivePriceCents,
        economicBreakEvenPriceCents,
        headroomRequiredCents,
        headroomArmPriceCents,
        favorableMoveCents,
        penetrationCents:0,
        lastExecutableBidCents:executableBidCents,
        minExecutableBidCents:executableBidCents,
        lastObservedBookMs:observedBookMs,
        failureConfirmations:0,
        reclaimConfirmations:0,
        executableFull:true,
        profitFloorLost:false,
      };
      state = await this.persistUltimateProfitGuardState(entry, freshQ, state);
      await this.audit('upg3_armed', {
        id:entry.id, ticker:entry.ticker, concept:entry.conceptName,
        entryPriceCents:n(entry.entryPriceCents), executableBidCents,
        favorableMoveCents, peakExecutableBidCents, dangerLineCents,
        structuralLineCents, minimumPositivePriceCents, economicBreakEvenPriceCents,
        headroomRequiredCents, headroomArmPriceCents,
      });
      return {
        q:freshQ, executable:true, armed:true, triggered:false, state,
        guardState:'UPG3_ARMED', executableBidCents,
        ...this.ultimateProfitGuardTelemetry(state, executableBidCents),
      };
    }

    const freshObservation = observedBookMs > n(state.lastObservedBookMs);
    const priorPhase = state.phase;
    const priorPeak = n(state.peakExecutableBidCents, executableBidCents);
    const peakExecutableBidCents = Math.max(priorPeak, executableBidCents);
    const dangerLineCents = Math.max(
      n(state.dangerLineCents),
      peakExecutableBidCents - ULTIMATE_PROFIT_GUARD.peakGivebackCents,
    );
    const structuralLineCents = Math.max(
      n(state.structuralLineCents),
      minimumPositivePriceCents,
      peakExecutableBidCents - headroomRequiredCents,
    );
    const penetrationCents = Math.max(0, dangerLineCents - executableBidCents);
    const profitFloorLost = executableBidCents < minimumPositivePriceCents;
    const priorRecoveryPhase = isRecoveryUltimateProfitGuardPhase(priorPhase);
    let failureConfirmations = n(state.failureConfirmations);
    let reclaimConfirmations = n(state.reclaimConfirmations);
    let phase = 'UPG3_ARMED';

    if (freshObservation) {
      if (profitFloorLost) {
        // Once positive-profit execution is unavailable, U-PG3 has no sell
        // jurisdiction. It stays observable for a possible recovery, while
        // U-SG1 exclusively manages the loss domain.
        failureConfirmations = 0;
        reclaimConfirmations = 0;
      } else if (executableBidCents <= structuralLineCents) {
        failureConfirmations += 1;
        reclaimConfirmations = 0;
      } else if (executableBidCents <= dangerLineCents) {
        failureConfirmations = 0;
        reclaimConfirmations = 0;
      } else if (priorRecoveryPhase && executableBidCents >= dangerLineCents + ULTIMATE_PROFIT_GUARD.reclaimBufferCents) {
        reclaimConfirmations += 1;
        failureConfirmations = 0;
      } else if (priorRecoveryPhase) {
        failureConfirmations = 0;
        reclaimConfirmations = 0;
      } else {
        failureConfirmations = 0;
        reclaimConfirmations = 0;
      }
    }

    // At the exact minimum-positive floor there is no additional profitable
    // cent available for a second confirmation, so the full 11c drawdown itself
    // is sufficient confirmation. Above that floor the original two-fresh-
    // observation structural confirmation remains intact.
    const requiredFailureConfirmations = structuralLineCents <= minimumPositivePriceCents
      ? 1
      : ULTIMATE_PROFIT_GUARD.structuralFailureConfirmations;
    const immediateGapThrough = freshObservation
      && !profitFloorLost
      && executableBidCents >= minimumPositivePriceCents
      && executableBidCents <= structuralLineCents - ULTIMATE_PROFIT_GUARD.immediateGapThroughCents;
    const triggered = !profitFloorLost && (
      immediateGapThrough
      || failureConfirmations >= requiredFailureConfirmations
    );

    if (profitFloorLost) phase = 'UPG3_PROFIT_FLOOR_LOST';
    else if (triggered) phase = 'UPG3_EXIT_TRIGGERED';
    else if (executableBidCents <= structuralLineCents) phase = 'UPG3_FAILURE_CONFIRMING';
    else if (executableBidCents <= dangerLineCents) phase = 'UPG3_RECOVERY_ZONE';
    else if (priorRecoveryPhase && reclaimConfirmations > 0) phase = 'UPG3_RECLAIMING';

    const recovered = priorRecoveryPhase
      && !profitFloorLost
      && reclaimConfirmations >= ULTIMATE_PROFIT_GUARD.reclaimConfirmations;
    if (recovered) {
      phase = 'UPG3_ARMED';
      reclaimConfirmations = 0;
      failureConfirmations = 0;
    }

    state = {
      ...state,
      version:ULTIMATE_PROFIT_GUARD.version,
      phase,
      peakExecutableBidCents,
      dangerLineCents,
      structuralLineCents,
      minimumPositivePriceCents,
      economicBreakEvenPriceCents,
      headroomRequiredCents,
      headroomArmPriceCents,
      favorableMoveCents:Math.max(n(state.favorableMoveCents), peakExecutableBidCents - n(entry.entryPriceCents)),
      penetrationCents,
      lastExecutableBidCents:executableBidCents,
      minExecutableBidCents:Math.min(n(state.minExecutableBidCents, executableBidCents), executableBidCents),
      lastObservedBookMs:freshObservation ? observedBookMs : state.lastObservedBookMs,
      failureConfirmations,
      reclaimConfirmations,
      requiredFailureConfirmations,
      executableFull:true,
      profitFloorLost,
      economicBreakEvenTriggered:false,
    };
    state = await this.persistUltimateProfitGuardState(entry, freshQ, state);

    if (recovered) {
      await this.audit('upg3_recovered', {
        id:entry.id, ticker:entry.ticker, concept:entry.conceptName,
        executableBidCents, dangerLineCents, structuralLineCents,
        minimumPositivePriceCents, economicBreakEvenPriceCents,
        peakExecutableBidCents,
      });
    } else if (priorPhase !== phase) {
      await this.audit('upg3_state_changed', {
        id:entry.id, ticker:entry.ticker, from:priorPhase, to:phase,
        executableBidCents, dangerLineCents, structuralLineCents,
        minimumPositivePriceCents, economicBreakEvenPriceCents,
        profitFloorLost, failureConfirmations, reclaimConfirmations,
        requiredFailureConfirmations,
      });
    }

    return {
      q:freshQ, executable:true, armed:true, triggered, state,
      guardState:phase, executableBidCents, immediateGapThrough,
      profitFloorLost, requiredFailureConfirmations,
      economicBreakEvenTriggered:false,
      ...this.ultimateProfitGuardTelemetry(state, executableBidCents),
    };
  }

  async persistPendingEntryResult(entry,patch){
    try{
      await this.db.updateEntry(entry.id,patch,null,entry);
      return {applied:true,entry:{...entry,...patch}};
    }catch(error){
      if(String(error?.message||'')!=='sag_entry_receipt_concurrent_change')throw error;
      await this.audit('entry_receipt_concurrent_change',{id:entry.id,ticker:entry.ticker,
        clientOrderId:entry.entryClientOrderId,orderId:entry.entryOrderId||null},'warning');
      // Never overwrite a newer receipt or discard its owned exposure.
      const current=await this.db.entryById(entry.id);
      if(!current)throw new Error('entry_receipt_conflict_current_row_missing');
      return {applied:false,entry:current};
    }
  }

  /** A partially filled IOC is real exposure even while its BUY remainder
   * is still working. Cancel only that exact owned remainder, persist intent
   * before mutation, and require terminal authenticated cumulative fills
   * before handing the full actual position to the ordinary protection path.
   * Entry Stop/disarm/mode controls never disable protection of owned capital.
   */
  async resolveR44PendingBuyRemainder(entry){
    const markerVersion='R44-ENTRY-REMAINDER-CANCEL-V1';
    if(entry.mode!=='LIVE'||entry.status!=='entry_pending'
      ||(!String(entry.conceptName||'').startsWith('R17:')&&!isAthenaCapitalEntry(entry))||entry.executionClass!=='CAPITAL'
      ||!entry.entryOrderId||entry.entryConfig?.entryFillProof?.authoritative!==true)
      return {entry,terminal:false};
    if(typeof this.kalshi.cancelRemainingEntryOrder!=='function'){
      await this.audit('r44_partial_entry_protection_unresolved',{id:entry.id,
        reason:'exact_buy_remainder_cancel_unavailable'},'error');
      return {entry,terminal:false};
    }
    let current=entry,ownedToken=null;
    const ownerCurrent=()=>{
      const s=this.getSettings();
      return s.systemName===entry.systemName&&s.ownerId===entry.ownerId;
    };
    const sameIntent=x=>x&&x.id===entry.id&&x.mode==='LIVE'&&x.status==='entry_pending'
      &&x.executionClass==='CAPITAL'&&x.archived!==true
      &&x.systemName===entry.systemName&&x.ownerId===entry.ownerId
      &&x.ticker===entry.ticker&&x.entryOrderId===entry.entryOrderId
      &&x.entryClientOrderId===entry.entryClientOrderId;
    const prior=entry.entryConfig?.r44EntryRemainderCancellation;
    const priorMatches=prior?.version===markerVersion&&prior.orderId===entry.entryOrderId
      &&prior.clientOrderId===entry.entryClientOrderId;
    // A restarted worker reads the original cancellation outcome. It never
    // creates a second BUY or assumes that a lost cancellation reply succeeded.
    const readOnly=priorMatches&&prior.phase!=='DEFERRED_NO_SEND';
    const beforeDispatch=async()=>{
      if(!ownerCurrent())return {ok:false,reason:'r44_partial_entry_owner_changed'};
      const fresh=await this.db.entryById(entry.id);
      if(!sameIntent(fresh))return {ok:false,ambiguous:true,reason:'r44_partial_entry_receipt_changed'};
      current=fresh;
      const previous=fresh.entryConfig?.r44EntryRemainderCancellation;
      if(previous&&previous.phase!=='DEFERRED_NO_SEND')
        return {ok:false,ambiguous:true,reason:'r44_partial_entry_cancel_already_recorded'};
      const token=randomUUID();
      const marker={version:markerVersion,orderId:entry.entryOrderId,
        clientOrderId:entry.entryClientOrderId,token,phase:'INTENT_RECORDED',
        attemptNo:Math.min(2147483646,Number(previous?.attemptNo||0)+1),recordedAtMs:Date.now()};
      const saved=await this.persistPendingEntryResult(fresh,{
        entryConfig:{...fresh.entryConfig,r44EntryRemainderCancellation:marker},updatedAtMs:Date.now()});
      current=saved.entry;
      if(!saved.applied)return {ok:false,ambiguous:true,reason:'r44_partial_entry_cancel_commit_fenced'};
      ownedToken=token;return {ok:true,dispatchToken:token};
    };
    const confirmDispatch=()=>ownedToken&&ownerCurrent()?{ok:true}:
      {ok:false,reason:'r44_partial_entry_cancel_final_owner_changed'};
    let result;
    try{result=await this.kalshi.cancelRemainingEntryOrder({orderId:entry.entryOrderId,
      clientOrderId:entry.entryClientOrderId,ticker:entry.ticker,
      exchangeIndex:entry.entryConfig?.brokerRouting?.exchangeIndex??null},
      {beforeDispatch,confirmDispatch,readOnly});}
    catch{
      await this.audit('r44_partial_entry_protection_unresolved',{id:entry.id,
        reason:'exact_buy_remainder_cancel_uncertain'},'error');
      return {entry:current,terminal:false};
    }
    // This financial receipt comes only from the exact owned broker reader.
    // The cancellation HTTP acknowledgement alone is never fill finality.
    const terminal=result?.ok===true&&result.authoritative===true&&result.found===true
      &&terminalOrder(result.order)&&result.order.orderId===entry.entryOrderId
      &&result.order.clientOrderId===entry.entryClientOrderId;
    let latest=await this.db.entryById(entry.id);
    if(!sameIntent(latest))return {entry:latest||current,terminal:false};
    const marker=latest.entryConfig?.r44EntryRemainderCancellation;
    if(marker?.version===markerVersion&&marker.orderId===entry.entryOrderId
      &&marker.clientOrderId===entry.entryClientOrderId){
      // A read-only observer, or a caller refused before it acquired intent,
      // does not own another invocation's cancellation outcome. In particular
      // its stale nonterminal read must never erase a newer zero-send proof or
      // terminal receipt. Only this invocation's still-current intent may
      // become uncertain/deferred; an exact terminal broker read can advance
      // any marker for this same owned order.
      const ownsCurrentIntent=ownedToken!==null&&marker.token===ownedToken
        &&marker.phase==='INTENT_RECORDED';
      const provenUnsent=result?.cancellation?.localNoSend===true&&ownedToken!==null
        &&result.cancellation.dispatchToken===ownedToken&&marker.token===ownedToken;
      if(terminal||ownsCurrentIntent){
        const next={...marker,phase:terminal?'TERMINAL_VERIFIED':provenUnsent?'DEFERRED_NO_SEND':'UNCERTAIN',
          lastObservedAtMs:Date.now(),reason:String(result?.reason||'broker_readback_required').slice(0,120)};
        const saved=await this.persistPendingEntryResult(latest,{
          entryConfig:{...latest.entryConfig,r44EntryRemainderCancellation:next},updatedAtMs:Date.now()});
        latest=saved.entry;
      }
    }
    if(!terminal){
      await this.audit('r44_partial_entry_protection_unresolved',{id:entry.id,
        reason:String(result?.reason||'broker_terminal_readback_required').slice(0,120)},'error');
      return {entry:latest,terminal:false};
    }
    return {entry:latest,terminal:true,inspected:{found:true,authoritative:true,order:result.order}};
  }

  async reconcilePending(entry) {
    if (isShadowSaintEntry(entry)) return {ok:false, closed:false, reason:"shadow_saint_no_broker"};
    if (entry.mode !== 'LIVE' || !entry.entryClientOrderId || entry.status!=='entry_pending') return entry;
    if(isAthenaCapitalEntry(entry)&&entry.entryConfig.athenaCapital.dispatchState==='RESERVED'){
      // RESERVED cannot have reached transport. Its abandonment CAS races
      // safely with the native INTENT claim; never infer no-send from absence.
      if(await this.db.retireUndispatchedAthenaEntry(entry))return await this.db.entryById(entry.id)||entry;
      return entry;
    }
    entry=structuredClone(entry);
    const inspectedById = entry.entryOrderId && typeof this.kalshi.inspectOrderById === 'function'
      ? await this.kalshi.inspectOrderById(entry.entryOrderId, entry.entryClientOrderId, entry.ticker, 'bid').catch(() => ({ found:false, authoritative:false, order:null }))
      : null;
    const inspected = inspectedById?.found ? inspectedById : await this.kalshi.inspectOrderByClientId(
      entry.ticker,
      entry.entryClientOrderId,
      Math.floor(entry.openedAtMs / 1000) - 120,
      2, 'bid',
    ).catch(() => ({ found: false, authoritative: false, order: null }));
    return this.#applyPendingInspection(entry,inspected);
  }
  async #applyPendingInspection(entry,inspected,{allowCancellation=true}={}){
    if(entry?.mode!=='LIVE'||entry.status!=='entry_pending')return entry;
    const truth = inspected?.authoritative ? inspected.order : null;
    if (!inspected?.authoritative) {
      await this.audit('entry_pending_broker_truth_incomplete', {id:entry.id,ticker:entry.ticker,clientOrderId:entry.entryClientOrderId,orderId:entry.entryOrderId||null,reason:inspected?.reason||'unverified_broker_state'}, 'warning');
      return entry;
    }
    // Exact authenticated identity is required before an Athena disposition
    // advances. A missing/ambiguous quantity is not a terminal zero-fill.
    if (truth && isAthenaCapitalEntry(entry) && (inspected.found!==true
        ||typeof truth.orderId!=='string'||!truth.orderId
        ||truth.clientOrderId!==entry.entryClientOrderId||truth.ambiguous===true
        ||!Number.isFinite(truth.fillCount)||truth.fillCount<0)) {
      await this.audit('entry_pending_broker_identity_or_quantity_incomplete',
        {id:entry.id,ticker:entry.ticker,clientOrderId:entry.entryClientOrderId},'warning');
      return entry;
    }
    if (truth?.orderId && entry.entryOrderId && truth.orderId !== entry.entryOrderId) {
      await this.audit('entry_pending_broker_order_id_conflict', {id:entry.id,ticker:entry.ticker,expectedOrderId:entry.entryOrderId,foundOrderId:truth.orderId},'error');
      return entry;
    }
    // Broker readback can arrive out of order independently of database CAS.
    // Never erase a previously confirmed BUY fill with an older broker view.
    const priorFill=entry.entryConfig?.entryFillProof;
    if(truth && priorFill?.authoritative===true && Number(priorFill.filledCount)>0){
      const known=Number(priorFill.filledCount),observed=Number(truth.fillCount);
      if(!Number.isFinite(observed)||observed+1e-9<known){
        await this.audit('entry_pending_broker_fill_regression',{id:entry.id,ticker:entry.ticker,
          clientOrderId:entry.entryClientOrderId,orderId:entry.entryOrderId||null,
          confirmedFillCount:known,reportedFillCount:truth.fillCount??null},'error');
        return entry;
      }
    }
    // Broker-confirmed cost basis is mandatory for EVERY LIVE capital attack,
    // including partial fills. SIM estimates cannot become LIVE receipts.
    if (truth?.fillCount > 0 && (truth.feePaidCents==null
        || !Number.isFinite(Number(truth.feePaidCents)) || Number(truth.feePaidCents)<0
        || truth.averageFillPriceCents==null
        || !Number.isFinite(Number(truth.averageFillPriceCents))
        || Number(truth.averageFillPriceCents)<=0||Number(truth.averageFillPriceCents)>=100)) {
      await this.audit('live_entry_fill_economics_missing',{id:entry.id,ticker:entry.ticker,
        clientOrderId:entry.entryClientOrderId,filled:truth.fillCount},'error');
      return entry;
    }
    // IOC is normally immediately terminal, but never manufacture an OPEN
    // position while a broker reports it is still capable of further fills.
    if (truth?.fillCount > 0 && truth.status && !terminalOrder(truth)) {
      const patch={status:'entry_pending',entryOrderId:truth.orderId||entry.entryOrderId,
        count:truth.fillCount,remainingCount:truth.fillCount,
        entryPriceCents:Number(truth.averageFillPriceCents),
        entryFeeCents:Number(truth.feePaidCents),
        entryConfig:{...(entry.entryConfig||{}),entryFillProof:{version:'ENTRY-FILL-REPORT-V1',authoritative:true,filledCount:Number(truth.fillCount),averageFillPriceCents:Number(truth.averageFillPriceCents),feePaidCents:Number(truth.feePaidCents),orderId:truth.orderId||entry.entryOrderId,clientOrderId:entry.entryClientOrderId,observedAtMs:Date.now()}},updatedAtMs:Date.now()};
      const saved=await this.persistPendingEntryResult(entry,patch);
      if(!saved.applied)return saved.entry;
      await this.audit('entry_pending_nonterminal_partial_held',{id:entry.id,ticker:entry.ticker,orderId:patch.entryOrderId,confirmedFillCount:truth.fillCount},'warning');
      if(allowCancellation&&(String(entry.conceptName||'').startsWith('R17:')||isAthenaCapitalEntry(entry))){
        const resolved=await this.resolveR44PendingBuyRemainder(saved.entry);
        if(resolved.terminal)return this.#applyPendingInspection(resolved.entry,resolved.inspected,{allowCancellation:false});
        return resolved.entry;
      }
      return saved.entry;
    }
    if (truth?.fillCount > 0) {
      const price = Number(truth.averageFillPriceCents);
      const settings=this.getSettings();
      const fee = Number(truth.feePaidCents);
      let entryConfig=entry.entryConfig&&typeof entry.entryConfig==='object'?structuredClone(entry.entryConfig):{};
      entryConfig.entryFillProof={version:'ENTRY-FILL-REPORT-V1',authoritative:true,
        filledCount:truth.fillCount,averageFillPriceCents:price,feePaidCents:fee,orderId:truth.orderId||entry.entryOrderId,
        clientOrderId:entry.entryClientOrderId,observedAtMs:Date.now()};
      let stopLossCents=n(entry.stopLossCents);
      let stopPriceCents=n(entry.stopPriceCents);
      let forcedProtectionReason=null;
      // LP can receive more fills after its first nonterminal partial receipt.
      // Preserve the frozen operator percentage, but freeze that same Aurora
      // formula against the FINAL authoritative quantity/price/fees, not the
      // earlier smaller partial position. Other attacks' behavior is unchanged.
      const lpFinalFillChanged=(plasmaScaleInOwnsAurora(entry)||greatHornOwnsIndependentAurora(entry))&&entryConfig?.aurora?.frozen===true&&(
        Number(entryConfig.aurora.originalContractCount)!==Number(truth.fillCount)
        ||Number(entryConfig.aurora.entryPriceCents)!==price||Number(entryConfig.aurora.entryFeeCents)!==fee);
      const capitalPolicy=capitalPolicyForEntry(entry);
      if((entryConfig?.auroraPending?.version===AURORA_EXECUTION.version && (capitalPolicy||!(entryConfig?.aurora?.frozen===true)))||lpFinalFillChanged){
        const frozenDamagePercent=n(entryConfig?.auroraDamageControlPercent,n(entryConfig?.athenaFire?.auroraDamageControlPercent,n(settings.auroraDamageControlPercent,AURORA_EXECUTION.defaultDamageControlPercent)));
        const aurora=capitalPolicy?capitalAurora(capitalPolicy,{entryPriceCents:price,count:Number(truth.fillCount),entryFeeCents:fee,mode:'LIVE',damageControlPercent:frozenDamagePercent,calculatedAtMs:Date.now()}):calculateAuroraSnapshotFromFeeModel({entryPriceCents:price,count:truth.fillCount,entryFeeCents:fee,mode:'LIVE',simFeeCents:n(settings.simFeeCents),damageControlPercent:frozenDamagePercent,calculatedAtMs:Date.now()});
        if(capitalPolicy){
          // Record estimate-versus-broker evidence; never override actual fees.
          entryConfig.capitalEconomicReceipt={version:capitalPolicy.version,feeAuthority:'AUTHENTICATED_BROKER',
            count:Number(truth.fillCount),priceCents:price,feeCents:fee,observedAtMs:Date.now()};
        }
        delete entryConfig.auroraPending;
        if(!aurora.ok){
          // The BUY was durably owned before submission. If the exact broker fill
          // economics cannot satisfy the frozen Aurora damage-control covenant, do not invent a
          // wider stop: persist a tight fail-safe line and commit a full-position
          // protection exit on the next protection step.
          const qty=Math.max(1,n(truth.fillCount,1));
          const maxLoss=price*qty*(frozenDamagePercent/100);
          const emergencyPriceLoss=qty;
          const withinOneCent=(emergencyPriceLoss+fee)<=maxLoss+1e-9;
          entryConfig.auroraFault={version:AURORA_EXECUTION.version,policyRevision:AURORA_EXECUTION.policyRevision,reason:aurora.reason||'reconciled_fee_overrun',detectedAtMs:Date.now(),unprotectable:!withinOneCent};
          // Preserve the immutable preflight protection evidence for verified-loss lineage. The pending forced exit below remains authoritative.
          stopLossCents=1;
          stopPriceCents=Math.max(0,price-1);
          forcedProtectionReason='aurora_covenant_fault';
          await this.audit('aurora_reconciled_fee_covenant_fault',{id:entry.id,ticker:entry.ticker,reason:entryConfig.auroraFault.reason,entryPriceCents:price,count:truth.fillCount,entryFeeCents:fee,withinOneCent},'error');
        }else{
          stopLossCents=n(aurora.stopDistanceCents);
          stopPriceCents=n(aurora.dangerPriceCents);
          entryConfig.aurora=aurora;
        }
      }
      if(isAthenaCapitalEntry(entry)&&entryConfig.freezingCoffin?.enabled===true&&!forcedProtectionReason){
        const coffin=freezingCoffinSnapshot({entryPriceCents:price,maxDropCents:entryConfig.freezingCoffin.maxDropCents,calculatedAtMs:Date.now()});
        if(coffin.ok){entryConfig.freezingCoffin=coffin;stopLossCents=coffin.stopDistanceCents;stopPriceCents=coffin.dangerPriceCents;}
        else {forcedProtectionReason='aurora_covenant_fault';entryConfig.auroraFault={version:AURORA_EXECUTION.version,reason:coffin.reason,detectedAtMs:Date.now(),unprotectable:true};}
      }
      const patch = {
        status:forcedProtectionReason?'exit_pending':'open' ,entryPriceCents:price,entryOrderId:truth.orderId,count:truth.fillCount,remainingCount:truth.fillCount,entryFeeCents:fee,
        currentPriceCents:price,peakPriceCents:price,stopLossCents,stopPriceCents,entryConfig,closeReason:forcedProtectionReason,updatedAtMs:Date.now(),
      };
      const saved=await this.persistPendingEntryResult(entry,patch);
      if(!saved.applied)return saved.entry;
      await this.audit('entry_pending_reconciled_fill', { id:entry.id,ticker:entry.ticker,clientOrderId:entry.entryClientOrderId,fillCount:truth.fillCount,priceCents:price,auroraVersion:entryConfig?.aurora?.version||null,auroraDangerPriceCents:entryConfig?.aurora?.dangerPriceCents??null });
      return { ...entry, ...patch, entryPriceCents: price };
    }

    if (truth && terminalOrder(truth)) {
      const athena=isAthenaCapitalEntry(entry);
      const athenaReceipt=athena?athenaTerminalNoFillReceipt(entry,inspected):null;
      if(athena&&!athenaReceipt)return entry;
      const marker=athenaReceipt||(entry.conceptName?.startsWith('R17:')&&truth.orderId&&truth.fillCount===0
        ?{version:'R44-BROKER-TERMINAL-NO-FILL-V1',authoritative:true,orderId:truth.orderId,
          clientOrderId:entry.entryClientOrderId,filledCount:0,observedAtMs:Date.now()}:null);
      const terminalNoFill=marker?{entryConfig:{...entry.entryConfig,r44BrokerTerminalNoFill:marker,
        ...(athena?{athenaCapital:{...entry.entryConfig.athenaCapital,dispatchState:'BROKER_TERMINAL_UNFILLED'}}:{})}}:{};
      const saved=await this.persistPendingEntryResult(entry,{status:'rejected',remainingCount:0,entryOrderId:truth.orderId,
        ...(athena?{closeReason:'r50_athena_broker_terminal_zero_fill'}:{}),updatedAtMs:Date.now(),...terminalNoFill});
      if(!saved.applied)return saved.entry;
      await this.audit('entry_pending_reconciled_unfilled', { id:entry.id,ticker:entry.ticker,
        clientOrderId:entry.entryClientOrderId,orderId:truth.orderId,
        ...(athena?{disposition:'BROKER_TERMINAL_UNFILLED',retryAllowed:false}:{}) });
      // Return the same committed evidence seen by restart/history readers.
      return saved.entry;
    }

    if (!truth && inspected.authoritative && Date.now() - n(entry.updatedAtMs, entry.openedAtMs) >= AMBIGUOUS_ORDER_GRACE_MS) {
      // An empty paginated search is NOT proof a timed-out POST was never
      // accepted. Do not release or reject a durable client receipt on absence
      // alone: a late broker fill could otherwise become an unowned position.
      await this.audit('entry_pending_order_absence_unproven', { id:entry.id,ticker:entry.ticker,clientOrderId:entry.entryClientOrderId,orderId:entry.entryOrderId||null }, 'warning');
    }
    return entry;
  }

  async applyExitFill(entry, decision, { fillCount, fillPriceCents, exitFeeCents = 0, orderId = null, clearClientId = true, exitExecutionState = null, expectedExitReceipt = null, assertAccountRecoveryAuthority = null, simulatedDepth = null }) {
    if (isShadowSaintEntry(entry)) return {ok:false, closed:false, reason:"shadow_saint_no_broker"};
    const s = this.getSettings();
    const filled = Math.max(0, Math.min(remainingCount(entry), n(fillCount)));
    const terminalOnly=filled<=0 && remainingCount(entry)<=1e-9 && entry.mode==='LIVE'
      && entry.status==='exit_pending' && n(entry.exitFilledCount)>0
      && exitExecutionState?.terminal===true && Boolean(entry.exitClientOrderId)
      && expectedExitReceipt?.clientOrderId===entry.exitClientOrderId;
    if (filled <= 0 && !terminalOnly) return { closed: false, remaining: remainingCount(entry), filled: 0 };
    const px = Math.max(0, Math.min(100, n(fillPriceCents)));
    const residual = Math.max(0, remainingCount(entry) - filled);
    const remaining=residual<=1e-9?0:residual;
    const isClosed=remaining===0 && !(entry.mode==='LIVE' && exitExecutionState?.terminal===false);
    const entryFeeShare = allocatedEntryFee(entry, filled, s);
    const realized = (px - n(entry.entryPriceCents)) * filled - entryFeeShare - n(exitFeeCents);
    const pnl = n(entry.pnlCents) + realized;
    if(this.isAthenaExitDecision(entry,decision)){
      if(entry.mode==='SIMULATION'&&(remaining>1e-9||!this.athenaExitTargetSatisfied(entry,pnl)))
        return {closed:false,remaining:remainingCount(entry),filled:0,skipped:'athena_x1_minimum_net_not_met'};
      if(entry.mode==='LIVE'&&isClosed&&!this.athenaExitTargetSatisfied(entry,pnl))
        await this.audit('athena_x1_broker_fill_below_minimum_net',{id:entry.id,ticker:entry.ticker,realizedNetCents:pnl,requiredNetCents:this.athenaExitRequiredNetCents(entry)},'warning');
    }
    const exitFilledCount = n(entry.exitFilledCount) + filled;
    const exitNotionalCents = n(entry.exitNotionalCents) + px * filled;
    const averageExit = exitFilledCount > 0
      ? (entry.mode==='LIVE'||capitalPolicyForEntry(entry) ? exitNotionalCents / exitFilledCount : Math.round(exitNotionalCents / exitFilledCount)) : px;
    const closedAtMs = isClosed ? Date.now() : null;
    const profitLearningTrade = this.isProfitLearningTrade(entry);
    const pri1Exit = this.isProtectedRunnerExitDecision(entry, decision);
    const x1Exit = this.isAthenaExitDecision(entry, decision);
    const goldenEyeExit = this.isGoldenEyeExitDecision(entry, decision);
    const atomicThunderExit = this.isAtomicThunderExitDecision(entry, decision);
    const infinityBreakExit = atomicThunderExit && this.isInfinityBreakTrade(entry);
    let nextPri1State = null;
    let nextX1State = null;
    let nextInfinityState = null;
    if (pri1Exit) {
      const prior = activeProtectedRunnerState(entry) || {};
      nextPri1State = {
        ...prior, version:PROTECTED_RUNNER_INTELLIGENCE.version,
        phase:isClosed ? 'PRI1_EXIT_FILLED' : 'PRI1_EXIT_COMMITTED',
        exitFilledCount, exitVwapCents:averageExit, realizedNetCents:pnl,
        remainingCount:remaining, lastFillPriceCents:px, lastFillCount:filled,
        exitOrderId:orderId || entry.exitOrderId || null,
        ...(isClosed ? { exitFilledAtMs:closedAtMs } : {}),
        updatedAtMs:Date.now(),
      };
    }
    if (x1Exit) {
      const prior = activeAthenaExitState(entry) || {};
      nextX1State = {
        ...prior, version:ATHENA_EXIT_INTELLIGENCE.version, policyRevision:athenaExitPolicyRevision(entry)||ATHENA_EXIT_INTELLIGENCE.policyRevision,
        phase:isClosed ? 'X1_EXIT_FILLED' : 'X1_EXIT_COMMITTED',
        exitFilledCount, exitVwapCents:averageExit, realizedNetCents:pnl,
        remainingCount:remaining, lastFillPriceCents:px, lastFillCount:filled,
        exitOrderId:orderId || entry.exitOrderId || null,
        ...(isClosed ? { exitFilledAtMs:closedAtMs } : {}),
        updatedAtMs:Date.now(),
      };
    }
    if (infinityBreakExit) {
      const prior=entry?.profitGuardState?.version===INFINITY_BREAK.version?entry.profitGuardState:{};
      nextInfinityState={
        ...prior,version:INFINITY_BREAK.version,policyRevision:INFINITY_BREAK.policyRevision,
        phase:isClosed?'INFINITY_BREAK_EXIT_FILLED':'INFINITY_BREAK_EXIT_PARTIAL',
        targetNetCents:n(decision.infinityBreakTargetNetCents,prior.targetNetCents),
        executableNetCents:n(decision.infinityBreakExecutableNetCents,prior.executableNetCents),
        executableBidCents:n(decision.infinityBreakExecutableBidCents,prior.executableBidCents),
        lowestConsumedCents:n(decision.infinityBreakLowestConsumedCents,prior.lowestConsumedCents),
        expectedExitFeeCents:n(decision.infinityBreakExpectedExitFeeCents,prior.expectedExitFeeCents),
        entryFeeCents:n(decision.infinityBreakEntryFeeCents,prior.entryFeeCents),
        bookMs:n(decision.infinityBreakBookMs,prior.bookMs),
        revalidatedAtMs:n(decision.infinityBreakRevalidatedAtMs,prior.revalidatedAtMs),
        exitFilledCount,exitVwapCents:averageExit,realizedNetCents:pnl,remainingCount:remaining,
        lastFillPriceCents:px,lastFillCount:filled,exitOrderId:orderId||entry.exitOrderId||null,
        ...(isClosed?{exitFilledAtMs:closedAtMs}:{}),updatedAtMs:Date.now(),
      };
    }
    const patch = {
      status: isClosed ? 'closed' : 'exit_pending',
      remainingCount: remaining,
      pnlCents: pnl,
      exitFeeCents: n(entry.exitFeeCents) + n(exitFeeCents),
      exitFilledCount,
      exitNotionalCents,
      exitPriceCents: averageExit,
      currentPriceCents: px,
      peakPriceCents: decision.peakPriceCents ?? entry.peakPriceCents,
      stopPriceCents: decision.stopPriceCents ?? entry.stopPriceCents,
      exitOrderId: orderId || entry.exitOrderId,
      exitClientOrderId: clearClientId ? null : entry.exitClientOrderId,
      ...(exitExecutionState ? { exitExecutionState } : {}),
      ...(isAthenaCapitalEntry(entry)&&decision.reason==='hard_stop_loss'&&decision.r45AthenaStopTrigger?{stopGuardState:{...entry.stopGuardState,r45AthenaStopTrigger:decision.r45AthenaStopTrigger}}:{}),
      closeReason: decision.reason,
      closedAtMs,
      // Every R32 Hunter remains research-active after a non-terminal exit so
      // PLI1 can measure post-exit executable opportunity and regret. Legacy
      // rows keep the pre-R32 lifecycle unchanged.
      researchTrackingComplete: isClosed
        ? (profitLearningTrade ? false : decision.reason !== 'hard_stop_loss')
        : Boolean(entry.researchTrackingComplete),
      ...(nextX1State ? { profitGuardState:nextX1State } : nextPri1State ? { profitGuardState:nextPri1State } : nextInfinityState ? { profitGuardState:nextInfinityState } : {}),
      updatedAtMs: Date.now(),
    };
    // A stale worker cannot overwrite a newer cumulative receipt. The JSONB
    // counter and all economic columns are updated by one conditional SQL row
    // mutation; a failed predicate means retry from newly persisted truth.
    const expected=expectedExitReceipt || (entry.mode==='LIVE'
      ? {clientOrderId:entry.exitClientOrderId||null,appliedFillCount:Number(entry.exitExecutionState?.appliedFillCount||0),snapshot:entry} : null);
    // Account-origin recovery may outlive a credential or scope change while
    // reading broker/native evidence. Fence synchronously at dispatch; once
    // submitted, the existing native CAS and durable completion remain intact.
    assertAccountRecoveryAuthority?.();
    if(entry.mode==='SIMULATION'&&capitalPolicyForEntry(entry)){
      if(!simulatedDepth)throw Error('r43_sim_exit_depth_required');
      await this.db.updateSimCapitalExit(entry,patch,{depth:simulatedDepth});
    }else await this.db.updateEntry(entry.id, patch, expected);

    const closedEntry = { ...entry, ...patch };
    if(isClosed)await this.completeOpportunityEpisode(closedEntry,{closedAtMs}).catch(()=>{});
    if (profitLearningTrade && isClosed && typeof this.learning?.markProfitExit === 'function') {
      // Economic truth is already durable above. Keep all PLI1 I/O off the
      // protection critical path while preserving per-entry ordering behind the
      // final pre-exit observation. Shutdown and post-exit research drain this
      // queue with bounded waits.
      const learningEntry=profitLearningEntry(closedEntry);
      this.queueProfitLearningTask(learningEntry,'exit_mark',()=>this.learning.markProfitExit(learningEntry,{
        realizedNetCents:pnl, exitVwapCents:averageExit, closedAtMs, closeReason:decision.reason,
      }));
    }
    if (pri1Exit) {
      await this.audit(isClosed ? 'pri1_exit_filled' : 'pri1_exit_partial', {
        id:entry.id, ticker:entry.ticker, concept:entry.conceptName, filled, remaining,
        fillPriceCents:px, exitVwapCents:averageExit, realizedNetCents:pnl,
      });
    }
    if (x1Exit) {
      await this.audit(isClosed ? 'athena_x1_exit_filled' : 'athena_x1_exit_partial', {
        id:entry.id, ticker:entry.ticker, concept:entry.conceptName, filled, remaining,
        fillPriceCents:px, exitVwapCents:averageExit, realizedNetCents:pnl,
      });
    }
    if (goldenEyeExit) {
      await this.audit(isClosed ? 'golden_eye_exit_filled' : 'golden_eye_exit_partial', {
        id:entry.id, ticker:entry.ticker, concept:entry.conceptName, filled, remaining,
        fillPriceCents:px, exitVwapCents:averageExit, realizedNetCents:pnl,
      });
    }
    if (atomicThunderExit) {
      const eventType = isClosed ? 'harvest_executed' : 'harvest_partial';
      const targetNetCents=infinityBreakExit?n(decision.infinityBreakTargetNetCents):n(decision.atomicThunderTargetNetCents);
      const executableNetCents=infinityBreakExit?n(decision.infinityBreakExecutableNetCents):n(decision.atomicThunderExecutableNetCents);
      const executableBidCents=infinityBreakExit?n(decision.infinityBreakExecutableBidCents):n(decision.atomicThunderExecutableBidCents);
      await this.recordAtomicThunderEvent(closedEntry, eventType, {
        concept:entry.conceptName, sourceFeeder:entry.sourceFeeder || null, filled, remaining,
        fillPriceCents:px, exitVwapCents:averageExit, realizedNetCents:pnl,
        timeToHarvestMs:closedAtMs ? Math.max(0, closedAtMs - n(entry.openedAtMs)) : null,
        targetNetCents,executableNetCents,executableBidCents,
        lowestConsumedCents:infinityBreakExit?n(decision.infinityBreakLowestConsumedCents):null,
        expectedExitFeeCents:infinityBreakExit?n(decision.infinityBreakExpectedExitFeeCents):null,
        revalidatedBookMs:infinityBreakExit?n(decision.infinityBreakBookMs):null,
      });
      await this.audit(infinityBreakExit
        ? (isClosed ? 'infinity_break_filled' : 'infinity_break_partial')
        : (isClosed ? 'atomic_thunder_harvest_filled' : 'atomic_thunder_harvest_partial'), {
        id:entry.id, ticker:entry.ticker, concept:entry.conceptName, filled, remaining,
        fillPriceCents:px, exitVwapCents:averageExit, realizedNetCents:pnl,
        ...(infinityBreakExit?{targetNetCents,executableNetCents,executableBidCents,lowestConsumedCents:n(decision.infinityBreakLowestConsumedCents),expectedExitFeeCents:n(decision.infinityBreakExpectedExitFeeCents),entryFeeCents:n(decision.infinityBreakEntryFeeCents),revalidatedBookMs:n(decision.infinityBreakBookMs)}:{}),
      });
      if (isClosed) this.atomicThunderStates.delete(entry.id);
    }
    // GH1-ROOT1: every FULLY reconciled losing Lightning parent must reach
    // GH's durable close callback, not only an exact hard_stop_loss label.
    // Preserve the existing profitable Infinity and hard-stop notifications
    // (including Starlight's independent hard-stop qualification), but emit
    // at most one notification for any given close in this execution path.
    if(isClosed&&(
      (pnl>0&&this.isInfinityBreakExitDecision(closedEntry,decision))
      ||String(closedEntry.closeReason||decision?.reason||'')==='hard_stop_loss'
      ||(closedEntry.conceptName==='Lightning Plasma'&&pnl<0)
      // CW1 notification only: a verified losing Great Horn close must wake
      // Crystal Wall regardless of Aurora/settlement exit reason. The DB
      // still independently proves the fully reconciled financial loss.
      ||(closedEntry.conceptName==='Great Horn Recovery'&&pnl<0)
      ||(closedEntry.conceptName==='Sagittarius Arrow Recovery'&&pnl<0)
      ||(closedEntry.conceptName==='Scarlet Needle Recovery'&&pnl<0)
      ||isR17ClosedNetLoss(closedEntry)
    ))this.notifyPositionClosed(closedEntry);
    return { closed: isClosed, remaining, filled, fillPriceCents: px, pnlCents: pnl, patch };
  }

  // Reconcile a LIVE position that is broker-flat but still owned in the
  // capital ledger. Called by the account worker ONLY after a complete broker
  // inventory snapshot shows no inventory. A missing quote never blocks an
  // exact SELL receipt from completing its existing exit reconciliation.
  async reconcileBrokerSettledPosition(snapshot) {
    // The production DB supplies complete ticker history, including already
    // closed siblings. Compatibility adapters retain the original single-seat
    // path below, but never gain multi-seat closure authority from a subset.
    if(typeof this.db?.liveCapitalTickerHistory==='function')
      return this.reconcileLiveTickerPositions(snapshot);
    if(!snapshot||snapshot.mode!=='LIVE'||isShadowSaintEntry(snapshot)
      ||!['open','exit_pending'].includes(snapshot.status))return{closed:false,skipped:'settlement_candidate_invalid'};
    if(typeof this.kalshi?.getSettlementsForTicker!=='function'||typeof this.kalshi?.getFillsForTicker!=='function')
      return{closed:false,skipped:'broker_settlement_history_unavailable'};
    return this.withTickerExitLockQueued(snapshot.ticker,async()=>{
      const settings=this.getSettings();
      let current=await this.db.entryById(snapshot.id);
      if(!current||current.archived===true||current.mode!=='LIVE'||isShadowSaintEntry(current)
        ||!['open','exit_pending'].includes(current.status)
        ||['id','systemName','ownerId','ticker','conceptName','mode'].some(k=>current[k]!==snapshot[k])
        ||String(current.ownerId)!==String(settings.ownerId)||String(current.systemName)!==String(settings.systemName))
        return{closed:false,skipped:'settlement_identity_changed'};
      // An actual SELL fill always takes precedence over account settlement.
      // The exact client order must be terminal before crediting any payout.
      let unresolvedExitReceipt=false;
      if(current.exitClientOrderId){
        const prior=await this.reconcileExistingExitIntent(current,{action:'committed_exit',
          reason:current.closeReason||'exit_pending',peakPriceCents:current.peakPriceCents,
          stopPriceCents:current.stopPriceCents});
        current=await this.db.entryById(snapshot.id);
        if(!current)return{closed:false,skipped:'settlement_entry_disappeared'};
        if(current.status==='closed'&&remainingCount(current)<=1e-9)return{closed:true,reconciledSell:true};
        // A returned but contradictory order must not be overridden by a
        // different source. A fully paginated account fill/settlement record
        // can, however, prove a completed old order absent from GET history.
        if(prior?.ambiguous && prior?.brokerInspectionFound===true)
          return{closed:false,skipped:'settlement_exit_order_broker_conflict'};
        if(current.exitClientOrderId){
          if(!prior?.ambiguous)return{closed:false,skipped:'settlement_exit_order_still_active'};
          unresolvedExitReceipt=true;
        }
      }
      if(current.exitOrderId&&!unresolvedExitReceipt){
        const receipt=current.exitExecutionState||{};
        if(receipt.terminal!==true||n(receipt.appliedFillCount)!==0)
          return{closed:false,skipped:'settlement_old_sell_receipt_unverified'};
      }
      // Re-read both broker and owner-wide DB authority under the SAME ticker
      // lock as protective SELLs and new capital BUYs. A missing position alone
      // never authorizes financial close.
      const [brokerPositions,brokerOrders,ownedRows]=await Promise.all([
        this.kalshi.getPositions(),this.kalshi.getOpenOrders(),
        this.db.liveOpenHunterEntries(settings.ownerId),
      ]);
      if((brokerPositions||[]).some(p=>String(p?.ticker??p?.market_ticker??'')===String(current.ticker)
        &&Math.abs(Number(p?.position_fp??p?.position??p?.market_position??0))>1e-9))
        return{closed:false,skipped:'settlement_broker_inventory_not_zero'};
      if((brokerOrders||[]).some(o=>String(o?.ticker??o?.market_ticker??'')===String(current.ticker)))
        return{closed:false,skipped:'settlement_resting_order_present'};
      const sameTicker=(ownedRows||[]).filter(e=>String(e?.ticker??'')===String(current.ticker));
      // Account settlement rows have NO per-seat order ID. If Multiply or
      // another system could own even part of the payout, never guess a seat.
      if(sameTicker.length!==1||String(sameTicker[0].id)!==String(current.id))
        return{closed:false,skipped:'settlement_multiple_owned_seats_ambiguous'};
      const [settlements,fills,market]=await Promise.all([
        this.kalshi.getSettlementsForTicker(current.ticker,current.openedAtMs),
        this.kalshi.getFillsForTicker(current.ticker,current.openedAtMs),
        typeof this.kalshi.getMarket==='function'
          ?this.kalshi.getMarket(current.ticker,{protectiveRead:true}).catch(()=>null):null,
      ]);
      if(unresolvedExitReceipt){
        const sell=proveExactLiveSellClose(current,fills);
        if(sell.ok){
          // An account settlement on the same ticker could represent
          // another ownership or payout. A SELL and a positive settlement
          // must not both be credited for the same claimed single position.
          if(!Array.isArray(settlements)||settlements.length!==0){
            await this.audit('live_broker_sell_and_settlement_history_conflict',{
              id:current.id,ticker:current.ticker,
              settlementCount:Array.isArray(settlements)?settlements.length:null},'warning');
            return{closed:false,skipped:'broker_sell_and_settlement_history_conflict'};
          }
          // A complete exact SELL fill history proves the financial exit even
          // if an older GET /orders/{id} no longer returns the order. Never
          // replay this path for partial fills or for another owner's seat.
          const out=await this.applyBrokerExitTruth(current,{action:'committed_exit',
            reason:current.closeReason||'broker_reconciled_exit',
            peakPriceCents:current.peakPriceCents,stopPriceCents:current.stopPriceCents},
            {orderId:sell.orderId,fillCount:sell.fillCount,
              averageFillPriceCents:sell.averageFillPriceCents,
              feePaidCents:sell.feePaidCents,status:'executed'});
          if(out?.closed)await this.audit('live_broker_exact_sell_fill_recovered',{
            id:current.id,ticker:current.ticker,proof:sell.provenance},'info');
          return out;
        }
        await this.audit('live_broker_exact_sell_proof_refused',{
          id:current.id,ticker:current.ticker,reason:sell.reason},'warning');
      }
      const verified=proveSingleLiveSettlement(current,settlements,fills,market);
      if(!verified.ok){
        await this.audit('live_broker_settlement_proof_refused',{id:current.id,ticker:current.ticker,
          reason:verified.reason,unresolvedExitReceipt},'warning');
        return{closed:false,skipped:verified.reason};
      }
      const decision={action:'settlement',exitPriceCents:verified.payoutCents,
        reason:verified.payoutCents===100?'settlement_win':'settlement_loss',guardState:'SETTLEMENT'};
      VERIFIED_LIVE_SETTLEMENTS.set(decision,{id:current.id,remaining:remainingCount(current),
        payoutCents:verified.payoutCents,provenance:verified.provenance,
        // The complete account fill history proves NO SELL fill and this exact
        // settlement proves the account paid the full contract. Preserve the
        // old outbound order receipt in provenance without double-realizing it.
        unresolvedExitClientOrderId:unresolvedExitReceipt?current.exitClientOrderId:null,
        unresolvedExitOrderId:unresolvedExitReceipt?current.exitOrderId:null});
      const out=await this.closeAtSettlement(current,decision);
      if(out?.closed)await this.audit('live_broker_verified_settlement_close',{
        id:current.id,ticker:current.ticker,proofVersion:verified.provenance.version,
        settleTimeMs:verified.settledAtMs,payoutCents:verified.payoutCents,
        count:verified.provenance.quantity},'info');
      return out;
    });
  }


  // Reconcile exact SELLs first, even while another Multiply seat still owns
  // inventory. Only aggregate settlement recovery requires a broker-flat ticker.
  async reconcileLiveTickerPositions(snapshot) {
    const settings=this.getSettings();
    if(!snapshot||snapshot.mode!=='LIVE'||isShadowSaintEntry(snapshot)
      ||snapshot.ownerId!==settings.ownerId||snapshot.systemName!==settings.systemName
      ||!(['open','exit_pending'].includes(snapshot.status)||isLegacyFundedQuarantine(snapshot)
        ||isBrokerFlatEconomicUnknown(snapshot)))
      return {closed:false,skipped:'settlement_candidate_invalid'};
    if(typeof this.db?.entryById!=='function'||typeof this.db?.liveOpenHunterEntries!=='function'
      ||typeof this.db?.liveCapitalTickerHistory!=='function')
      return {closed:false,skipped:'settlement_ownership_reader_unavailable'};
    return this.withTickerExitLockQueued(snapshot.ticker,async()=>{
      const ticker=snapshot.ticker,closedIds=[],seatResults=[];
      let updated=false;
      const findLegacyOrphans=async()=>{
        const history=await this.db.liveCapitalTickerHistory(settings.ownerId,ticker);
        if(!Array.isArray(history))throw Error('legacy_orphan_history_invalid');
        return history.filter(e=>isLegacyFundedQuarantine(e)||isBrokerFlatEconomicUnknown(e));
      };
      let legacyOrphans=await findLegacyOrphans();
      const outcome=(reason,extra={})=>({closed:closedIds.includes(snapshot.id),closedIds,
        updated,skipped:reason,seatResults:seatResults.slice(-25),...extra});
      const loadActive=async()=>{
        const all=await this.db.liveOpenHunterEntries(settings.ownerId);
        if(!Array.isArray(all))throw Error('settlement_ownership_response_invalid');
        return all.filter(e=>e.ticker===ticker);
      };
      let active=await loadActive();
      if(active.some(e=>e.ownerId!==settings.ownerId||e.mode!=='LIVE'||isShadowSaintEntry(e)))
        return outcome('settlement_ownership_scope_invalid');
      if(active.some(e=>e.systemName!==settings.systemName))return outcome('settlement_other_system_owner_requires_coordination');
      // Multiply admits independently owned seats. Seat count is not evidence
      // against their broker receipts: a valid ten-Saint x20 batch already
      // contains 200 seats. Reconcile the complete ticker ownership set below;
      // keep exact-order, account conservation and per-seat CAS checks.
      if(!active.some(e=>e.id===snapshot.id)
        &&!legacyOrphans.some(e=>e.id===snapshot.id)){
        const e=await this.db.entryById(snapshot.id);
        return outcome(e?.status==='closed'&&!isBrokerFlatEconomicUnknown(e)
          ?'position_already_closed':'settlement_candidate_changed',
          {closed:e?.status==='closed'&&!isBrokerFlatEconomicUnknown(e)
            &&e?.ownerId===settings.ownerId&&e?.ticker===ticker});
      }
      const conflicts=[];
      for(const original of active){
        let e=await this.db.entryById(original.id);
        if(!e||!['open','exit_pending'].includes(e.status))continue;
        if(e.exitClientOrderId){
          const result=await this.reconcileExistingExitIntent(e,{action:'committed_exit',
            reason:e.closeReason||'broker_reconciled_exit',peakPriceCents:e.peakPriceCents,stopPriceCents:e.stopPriceCents});
          const current=await this.db.entryById(e.id);
          if(current?.status==='closed'){closedIds.push(e.id);updated=true;}
          else if(current&&Number(current.remainingCount)!==Number(e.remainingCount))updated=true;
          seatResults.push({positionId:e.id,closed:current?.status==='closed',
            reason:result?.brokerInspectionReason||result?.skipped||(result?.closed?'verified_sell_close':'exit_receipt_pending'),
            brokerEvidence:result?.brokerEvidence||null});
          if(result?.ambiguous&&result.brokerInspectionFound===true)
            conflicts.push({positionId:e.id,reason:result.brokerInspectionReason||result.skipped||'broker_order_conflict',
              brokerEvidence:result.brokerEvidence||null});
        }
      }
      // Recover older funded seats hidden by the previous quarantine version
      // only from complete, authenticated, uniquely owned SELL history.
      // A contradictory current SELL is still a conflict for its own seat.
      for(const old of legacyOrphans.filter(isLegacyFundedQuarantine).slice(0,4)){
        const e=await this.db.entryById(old.id);
        if(!isLegacyFundedQuarantine(e))continue;
        const p=e.entryConfig?.entryFillProof;
        if(p?.authoritative!==true||String(p.orderId)!==String(e.entryOrderId)
          ||String(p.clientOrderId)!==String(e.entryClientOrderId)
          ||Math.abs(Number(p.filledCount)-Number(e.count))>1e-7)continue;
        const proof=await this.recoverHistoricalExitFill(e,{auditContext:'legacy_funded_orphan'})
          .catch(()=>({recovered:false,reason:'legacy_orphan_broker_history_failed'}));
        seatResults.push({positionId:e.id,closed:proof?.closed===true,reason:proof?.reason||'verified_exit'});
        if(proof?.closed){closedIds.push(e.id);updated=true;}
      }
      legacyOrphans=await findLegacyOrphans();
      active=await loadActive();
      if(!active.length&&!legacyOrphans.length)return outcome(null,{closed:true,reason:'verified_close'});
      // Contradictory exact-order evidence is never replaced by an inferred
      // ticker payout. Retain its actual reason in future diagnostic exports.
      if(conflicts.length)return outcome('settlement_exit_order_broker_conflict',{conflicts});
      if(active.some(e=>!['open','exit_pending'].includes(e.status)&&!isBrokerFlatEconomicUnknown(e)))return outcome('settlement_entry_still_pending');
      const [positions,orders]=await Promise.all([this.kalshi.getPositions(),this.kalshi.getOpenOrders()]);
      if(!Array.isArray(positions)||!Array.isArray(orders))return outcome('settlement_broker_snapshot_invalid');
      if(positions.some(p=>String(p?.ticker??p?.market_ticker??'')===ticker
        &&(!Number.isFinite(Number(p.position_fp??p.position??p.market_position))
          ||Math.abs(Number(p.position_fp??p.position??p.market_position))>1e-9)))
        return outcome('settlement_broker_inventory_not_zero');
      let history=await this.db.liveCapitalTickerHistory(settings.ownerId,ticker);
      if(!Array.isArray(history)||!history.length)return outcome('settlement_ticker_history_unavailable');
      const restingOnTicker=orders.filter(o=>String(o?.ticker??o?.market_ticker??'')===ticker);
      if(restingOnTicker.length){
        // Authenticated broker orders from other clone IDs stay external.
        // Own and unattributed resting orders still block settlement proof.
        const issues=classifyCloneRestingOrders(restingOnTicker,history,{
          localTag:this.kalshi.cloneIdentity?.tag});
        if(issues.knownResting||issues.unknownOnOwned||issues.ownershipConflicts
          ||issues.unattributed)return outcome('settlement_resting_order_present');
      }
      const buyIds=new Set(),sellIds=new Set();
      let unprovenPendingBuy=false;
      for(const e of history){
        // An unsent/ambiguous BUY is not funded inventory and has no broker
        // ORDER id. Do not mistake it for a duplicate; it will bar settlement
        // attribution later but cannot block unrelated exact SELL evidence.
        if(e.status==='entry_pending'&&!e.entryOrderId){unprovenPendingBuy=true;continue;}
        if(!e.entryOrderId||buyIds.has(e.entryOrderId)||(e.exitOrderId&&sellIds.has(e.exitOrderId)))
          return outcome('settlement_duplicate_order_owner');
        buyIds.add(e.entryOrderId);if(e.exitOrderId)sellIds.add(e.exitOrderId);
      }
      if([...buyIds].some(id=>sellIds.has(id)))return outcome('settlement_duplicate_order_owner');
      const openedAtMs=history.reduce((oldest,e)=>Math.min(oldest,Number(e.openedAtMs)),Infinity);
      const [settlements,fills,market]=await Promise.all([
        this.kalshi.getSettlementsForTicker(ticker,openedAtMs),this.kalshi.getFillsForTicker(ticker,openedAtMs),
        typeof this.kalshi.getMarket==='function'?this.kalshi.getMarket(ticker,{protectiveRead:true}).catch(()=>null):null]);
      if(!Array.isArray(fills)||!Array.isArray(settlements))return outcome('settlement_account_history_invalid');
      const fillsByOrder=new Map();
      for(const fill of fills){
        const id=String(fill?.order_id||'');
        if(!fillsByOrder.has(id))fillsByOrder.set(id,[]);
        fillsByOrder.get(id).push(fill);
      }
      // Exact full SELL fill history is per-order authority. A sibling's
      // settlement or entry does not invalidate this seat's proven SELL.
      for(const e of active){
        if(!e.exitClientOrderId||!e.exitOrderId)continue;
        const ownFills=[...(fillsByOrder.get(String(e.entryOrderId))||[]),
          ...(fillsByOrder.get(String(e.exitOrderId))||[])];
        const proof=proveExactLiveSellClose(e,ownFills);
        if(!proof.ok)continue;
        const result=await this.applyBrokerExitTruth(e,{action:'committed_exit',reason:e.closeReason||'broker_reconciled_exit'},
          {orderId:proof.orderId,fillCount:proof.fillCount,averageFillPriceCents:proof.averageFillPriceCents,
            feePaidCents:proof.feePaidCents,status:'executed'});
        if(result?.closed){closedIds.push(e.id);updated=true;seatResults.push({positionId:e.id,closed:true,reason:'verified_exact_sell_fills'});}
      }
      active=await loadActive();
      legacyOrphans=await findLegacyOrphans();
      if(!active.length&&!legacyOrphans.length)return outcome(null,{closed:true,reason:'verified_close'});
      history=await this.db.liveCapitalTickerHistory(settings.ownerId,ticker);
      // Historical partial SELL orders can predate the last stored exit ID.
      // Recover ownership only from an authenticated, exact order receipt and
      // a unique existing Sagittarius seat prefix, never from ticker or FIFO.
      const known=new Set(history.flatMap(e=>[e.entryOrderId,e.exitOrderId]).filter(Boolean));
      const unknown=[...fillsByOrder.keys()].filter(id=>!known.has(id));
      const historicalOrders=[],verifiedForeignOrders=[];
      const ownersByPrefix=new Map(),prefixLengths=new Set(),pendingClients=new Set();
      for(const e of history)if(e.status==='entry_pending')pendingClients.add(e.entryClientOrderId);
      let prefixesIndexed=false;
      const historicalOwners=clientId=>{
        if(!prefixesIndexed){
          for(const e of history)for(const prefix of exitHistoryPrefixes(this.kalshi,e)){
            prefixLengths.add(prefix.length);
            if(!ownersByPrefix.has(prefix))ownersByPrefix.set(prefix,new Map());
            ownersByPrefix.get(prefix).set(e.id,e);
          }
          prefixesIndexed=true;
        }
        const ownersById=new Map();
        for(const length of prefixLengths)for(const [id,e] of ownersByPrefix.get(clientId.slice(0,length))||[])
          ownersById.set(id,e);
        return [...ownersById.values()];
      };
      const inspectHistoricalOrder=async id=>{
        if(!id||typeof this.kalshi.inspectOrderById!=='function'||typeof this.kalshi.clientOrderPrefix!=='function')
          return {refused:'settlement_unowned_account_fill'};
        const matching=fillsByOrder.get(id)||[];
        // Kalshi's documented fill ledger names ORDER IDs, not client-order
        // IDs. Inspect the exact broker ORDER before assigning foreign owner
        // identity; never infer client IDs from a fill or market ticker.
        const inspected=await this.kalshi.inspectOrderById(id,null,ticker,null);
        const order=inspected?.order;
        if(!inspected?.authoritative||!order||!terminalOrder(order)
          ||String(order.orderId)!==id||String(order.raw?.ticker??order.raw?.market_ticker??order.ticker)!==ticker)
          return {refused:'settlement_historical_order_unverified'};
        const clientId=String(order.clientOrderId||'');
        if(!clientId||matching.some(f=>f.client_order_id!=null&&String(f.client_order_id)!==clientId))
          return {refused:'settlement_foreign_order_client_conflict'};
        const foreignTag=clientCloneTag(clientId),localTag=this.kalshi?.cloneIdentity?.tag||null;
        const taggedForeign=Boolean(foreignTag&&localTag&&foreignTag!==localTag);
        // Foreign clone identity must come from inspecting this exact broker
        // order, never from ticker ownership or a shared database claim.
        if(taggedForeign){
          // Authenticated foreign ownership affects only the ACCOUNT totals;
          // this clone never adopts, closes or credits the foreign order.
          return {foreign:{orderId:id,clientOrderId:clientId}};
        }
        // Every historical local SELL must remain a verified ASK. A local BUY
        // or any unidentified order must never become an exit receipt.
        if(brokerReceiptDirection(order.raw).bookSide!=='ask'){
          // Read-only evidence of the SAME durable pending client may be a
          // legitimate BUY, never an exit. Its uncertain fill state still
          // blocks settlement allocation, not exact historical SELL replay.
          if(brokerReceiptDirection(order.raw).bookSide==='bid'
            &&pendingClients.has(clientId)){
            return {unprovenPendingBuy:true};
          }
          return {refused:'settlement_historical_order_side_unverified'};
        }
        const owners=historicalOwners(clientId);
        if(owners.length!==1)return {refused:'settlement_historical_order_owner_conflict'};
        if(await this.liveExitIdentityOwnershipFailure(owners[0],clientId,id,{auditContext:'settlement_history'}))
          return {refused:'settlement_historical_order_owner_conflict'};
        return {historical:{...order,entryId:owners[0].id,authoritative:true}};
      };
      // This bounds concurrent read-only broker inspection, not the number of
      // legitimate receipts. Every page must be verified before allocation;
      // no truncated history is ever treated as a complete account proof.
      for(let offset=0;offset<unknown.length;offset+=4){
        const inspected=await Promise.allSettled(unknown.slice(offset,offset+4).map(inspectHistoricalOrder));
        for(const result of inspected){
          if(result.status==='rejected')throw result.reason;
          if(result.value.refused)return outcome(result.value.refused);
          if(result.value.foreign)verifiedForeignOrders.push(result.value.foreign);
          if(result.value.historical)historicalOrders.push(result.value.historical);
          if(result.value.unprovenPendingBuy)unprovenPendingBuy=true;
        }
      }
      const historicalBySeat=new Map();
      for(const order of historicalOrders){
        if(!historicalBySeat.has(order.entryId))historicalBySeat.set(order.entryId,[]);
        historicalBySeat.get(order.entryId).push(order);
      }
      // A CLOSED BOR1 row can be rehabilitated by the same strict exact-order
      // proof as an exit_pending row, but with an atomic FINANCIAL-ONLY update.
      // No seat is reopened; the original unauthenticated zero remains a
      // non-economic historical fact until this complete broker proof passes.
      for(const old of history.filter(isBrokerFlatEconomicUnknown)){
        const exact=(historicalBySeat.get(old.id)||[]).filter(o=>Number(o.fillCount)>0);
        if(exact.length!==1)continue;
        const order=exact[0];
        const ownFills=[...(fillsByOrder.get(String(old.entryOrderId))||[]),
          ...(fillsByOrder.get(String(order.orderId))||[])];
        const synthetic={...old,status:'exit_pending',remainingCount:old.count,
          exitOrderId:order.orderId,exitClientOrderId:order.clientOrderId};
        const receipt=proveExactLiveSellClose(synthetic,ownFills);
        if(!receipt.ok){seatResults.push({positionId:old.id,closed:false,reason:receipt.reason});continue;}
        const current=await this.db.entryById(old.id);
        if(!isBrokerFlatEconomicUnknown(current))continue;
        const commit=await this.db.finalizeBrokerFlatEconomics(current,{
          type:'exact_sell',grossProceedsCents:receipt.fillCount*receipt.averageFillPriceCents,
          exitFeeCents:receipt.feePaidCents,receiptAtMs:receipt.provenance.lastSellAtMs,
          provenance:receipt.provenance});
        seatResults.push({positionId:old.id,closed:commit.applied,reason:commit.reason});
        if(commit.applied){updated=true;closedIds.push(old.id);}
      }
      if(updated){
        history=await this.db.liveCapitalTickerHistory(settings.ownerId,ticker);
        legacyOrphans=await findLegacyOrphans();
      }
      if(!active.length&&!legacyOrphans.length)return outcome(null,{closed:true,reason:'verified_close'});
      // A planned entry_pending BUY is neither filled inventory nor safe to
      // silently ignore. It overlaps the historical BOR1 markets in real
      // production ledgers. Only a COMPLETE broker current+archive order
      // inspection plus COMPLETE ticker fill history can establish that this
      // pending intent contributes ZERO to the account settlement. This does
      // not delete, retry, cancel, or mark the pending order as no-send.
      const pendingBuys=history.filter(e=>e.status==='entry_pending');
      if(unprovenPendingBuy||pendingBuys.length){
        if(!pendingBuys.length||typeof this.kalshi.inspectOrderByClientId!=='function')
          return outcome('settlement_pending_buy_order_inspection_unavailable');
        for(const pending of pendingBuys){
          if(!pending.entryClientOrderId||pending.entryConfig?.entryFillProof?.authoritative===true
            &&Number(pending.entryConfig.entryFillProof.filledCount)>0)
            return outcome('settlement_pending_buy_funding_possible');
          const inspected=await this.kalshi.inspectOrderByClientId(ticker,
            pending.entryClientOrderId,Math.max(0,Math.floor(Number(pending.openedAtMs)/1000)-120),1,'bid');
          if(inspected?.authoritative!==true)
            return outcome('settlement_pending_buy_broker_history_unavailable');
          if(inspected.found){
            if(!inspected.order||!terminalOrder(inspected.order)
              ||Number(inspected.order.fillCount)!==0
              ||(pending.entryOrderId&&String(inspected.order.orderId)!==String(pending.entryOrderId)))
              return outcome('settlement_pending_buy_not_proved_unfilled');
          }else if(pending.entryOrderId){
            // A recorded broker order ID cannot disappear from complete
            // order history and be treated as proven unfilled.
            return outcome('settlement_pending_buy_order_identity_missing');
          }
          if(fills.some(f=>String(f.client_order_id||'')===String(pending.entryClientOrderId)
            ||(pending.entryOrderId&&String(f.order_id)===String(pending.entryOrderId))))
            return outcome('settlement_pending_buy_fill_history_conflict');
        }
      }
      // No pending seat becomes an economic beneficiary. The authoritative
      // ACCOUNT settlement will still have to explain every ticker fill,
      // aggregate quantity, cost and fee exactly (including foreign clones).
      const financialSeats=history.filter(e=>e.status!=='entry_pending');
      // Independent systems have no shared registry. Tags proven by an
      // authenticated order inspection are the foreign set for this proof.
      const verifiedTags=[...new Set(verifiedForeignOrders.map(o=>clientCloneTag(o.clientOrderId)).filter(Boolean))];
      const proof=proveLiveSettlementSeats(financialSeats,settlements,fills,market,{
        historicalOrders,foreignCloneTags:verifiedTags,verifiedForeignOrders});
      if(!proof.ok){await this.audit('live_multiseat_settlement_proof_refused',{
        ticker,reason:proof.reason,detail:proof.detail||null,proofEvidence:proof.evidence||null,seatIds:active.map(e=>e.id)},'warning');
        return outcome(proof.reason,{proofDetail:proof.detail||null,proofEvidence:proof.evidence||null});}
      for(const allocation of proof.allocations){
        const current=await this.db.entryById(allocation.entryId);
        if(!current||current.ownerId!==settings.ownerId||current.systemName!==settings.systemName
          ||current.ticker!==ticker
          ||!(['open','exit_pending'].includes(current.status)||isLegacyFundedQuarantine(current)
            ||isBrokerFlatEconomicUnknown(current))
          ||(isBrokerFlatEconomicUnknown(current)
            ?Math.abs(Number(current.count)-Number(allocation.soldCount||0)-Number(allocation.quantity))>1e-7
            :Math.abs(remainingCount(current)-allocation.quantity)>1e-7))
          return outcome('settlement_seat_changed_before_close');
        const decision={action:'settlement',exitPriceCents:allocation.payoutCents,
          reason:allocation.payoutCents===100?'settlement_win':'settlement_loss',guardState:'SETTLEMENT'};
        VERIFIED_LIVE_SETTLEMENTS.set(decision,{id:current.id,remaining:allocation.quantity,
          payoutCents:allocation.payoutCents,provenance:allocation.provenance,
          ownedExitReceipts:isRecoveryEvidenceCapitalEntry(current)
            ?mergeSaintSettlementReceipts(current,allocation.verifiedSellReceipts||[])
            :(historicalBySeat.get(current.id)||[]).map(order=>({
              clientOrderId:order.clientOrderId,orderId:order.orderId,
            })),
          unresolvedExitClientOrderId:current.exitClientOrderId||null,unresolvedExitOrderId:current.exitOrderId||null,
          brokerFlatHistorical:allocation.brokerFlatHistorical===true,
          soldProceedsCents:allocation.soldProceedsCents||0,soldFeeCents:allocation.soldFeeCents||0,
          settledAtMs:allocation.settledAtMs});
        const result=await this.closeAtSettlement(current,decision);
        seatResults.push({positionId:current.id,closed:result?.closed===true,reason:result?.skipped||'verified_settlement'});
        if(!result?.closed)return outcome(result?.skipped||'settlement_seat_close_failed');
        closedIds.push(current.id);updated=true;
        await this.audit('live_broker_verified_settlement_close',{id:current.id,ticker,
          proofVersion:allocation.provenance.version,count:allocation.quantity,payoutCents:allocation.payoutCents,
          settleTimeMs:allocation.settledAtMs,
          inventoryRepresentation:proof.inventoryRepresentation,revenueRepresentation:proof.revenueRepresentation,
          accountRevenueCents:proof.revenueCents,accountNetRevenueCents:proof.settlementRevenueCents},'info');
      }
      return outcome(null,{closed:closedIds.includes(snapshot.id),reason:'verified_close',
        proofEvidence:proof.evidence,settlementNormalization:{version:'LIVE-SETTLEMENT-NORMALIZATION-V2',
          inventoryRepresentation:proof.inventoryRepresentation,revenueRepresentation:proof.revenueRepresentation}});
    });
  }

  async closeAtSettlement(entry, decision) {
    if (isShadowSaintEntry(entry)) return {ok:false, closed:false, reason:"shadow_saint_no_broker"};
    if(entry.mode==='LIVE'){
      const current=await this.db.entryById(entry.id);
      if(!current || current.archived===true || isShadowSaintEntry(current)
        || ['id','systemName','ownerId','mode','ticker','conceptName'].some(k=>current[k]!==entry[k]))
        return{closed:false,pending:true,ambiguous:true,skipped:'settlement_position_identity_changed'};
      if(current.status==='closed' && remainingCount(current)<=1e-9){
        const witness=VERIFIED_LIVE_SETTLEMENTS.get(decision);
        if(isBrokerFlatEconomicUnknown(current)&&witness?.brokerFlatHistorical===true
          &&String(witness.id)===String(current.id)
          &&Number(witness.payoutCents)===Number(decision.exitPriceCents)
          &&Number.isFinite(Number(witness.settledAtMs))
          &&['LIVE-BROKER-FLAT-ECONOMIC-REPLAY-V1','LIVE-BROKER-FLAT-ECONOMIC-REPLAY-V2'].includes(witness.provenance?.version)) {
          const commit=await this.db.finalizeBrokerFlatEconomics(current,{
            type:'settlement',receiptAtMs:Number(witness.settledAtMs),
            grossProceedsCents:Number(witness.soldProceedsCents||0)
              +Number(witness.payoutCents)*Number(witness.remaining),
            exitFeeCents:Number(witness.soldFeeCents||0),provenance:{...witness.provenance,
              r44OwnedExitReceipts:witness.ownedExitReceipts||[]}});
          return {closed:commit.applied,reconciled:commit.applied,
            skipped:commit.applied?null:commit.reason,pnlCents:commit.pnlCents};
        }
        return{closed:true,reconciled:true,skipped:'position_already_closed'};
      }
      if(!(['open','exit_pending'].includes(current.status)
        ||(isLegacyFundedQuarantine(current)&&VERIFIED_LIVE_SETTLEMENTS.has(decision))))
        return{closed:false,pending:true,skipped:'settlement_position_not_ready'};
      entry=current;
    }
    const verifiedBrokerSettlement=VERIFIED_LIVE_SETTLEMENTS.get(decision);
    const receiptProvesUnfilledExit=entry.mode==='LIVE' && Boolean(entry.exitClientOrderId)
      &&verifiedBrokerSettlement?.unresolvedExitClientOrderId===entry.exitClientOrderId
      &&verifiedBrokerSettlement?.unresolvedExitOrderId===entry.exitOrderId;
    if(entry.mode==='LIVE' && entry.exitClientOrderId && !receiptProvesUnfilledExit){
      const reconciled=await this.reconcileExistingExitIntent(entry,{action:'committed_exit',reason:entry.closeReason||decision.reason,peakPriceCents:entry.peakPriceCents,stopPriceCents:entry.stopPriceCents});
      if(reconciled.ambiguous)return{closed:false,pending:true,ambiguous:true,skipped:'settlement_waits_for_broker_exit_receipt'};
      const current=await this.db.entryById(entry.id);
      if(!current)return{closed:false,pending:true,ambiguous:true,skipped:'settlement_ledger_unavailable'};
      if(current.status==='closed')return{closed:true,reconciled:true};
      if(current.exitClientOrderId)return{closed:false,pending:true,ambiguous:true,skipped:'settlement_exit_order_still_active'};
      entry=current;
    }
    // A terminal market quote is an outcome signal, not an authenticated
    // account-level settlement receipt. LIVE financial closure requires the
    // broker-backed proof minted by reconcileBrokerSettledPosition; SIM stays
    // on the preexisting simulator path.
    if(entry.mode==='LIVE' && !verifiedBrokerSettlement){
      return {closed:false,pending:true,skipped:'live_settlement_requires_account_receipt'};
    }
    if(verifiedBrokerSettlement && (entry.mode!=='LIVE'
      ||String(verifiedBrokerSettlement.id)!==String(entry.id)
      ||Math.abs(verifiedBrokerSettlement.remaining-remainingCount(entry))>1e-9
      ||Number(decision.exitPriceCents)!==verifiedBrokerSettlement.payoutCents
      ||(Boolean(entry.exitClientOrderId)&&!receiptProvesUnfilledExit)))
      return{closed:false,pending:true,ambiguous:true,skipped:'verified_settlement_receipt_changed'};
    const s = this.getSettings();
    const remain = remainingCount(entry);
    const payout = n(decision.exitPriceCents);
    const closedAtMs = Date.now();
    // CW1 only: GH LIVE settlement has no sell-order receipt by design.
    // Once the EXISTING settlement authority is already closing a genuine
    // Great Horn loss, preserve that terminal fact for Crystal Wall's parent
    // verification. This is metadata only: it does not change the decision,
    // cash, price, protections, position state, or any other Saint's exits.
    const crystalWallGreatHornSettlementProof =
      entry.mode==='LIVE' && entry.conceptName==='Great Horn Recovery'
      && decision?.action==='settlement' && decision?.reason==='settlement_loss'
      && payout===0 && !entry.exitClientOrderId
        ? {exitExecutionState:{...(entry.exitExecutionState||{}),terminal:true,
            settlementConfirmed:true,settlementConfirmedAtMs:closedAtMs,
            settlementPriceCents:payout,settlementProofVersion:'CW1-GH-LOSS-SETTLEMENT-V1'}}
        : {};
    // MEGAWAVE SN2/PR3: terminal LIVE settlement can have no SELL receipt.
    // Preserve the authoritative settlement proof for the two newly introduced
    // capital parents, without extending the existing GH/CW trading doctrine.
    const megawaveRecoveryLossSettlementProof =
      entry.mode==='LIVE'
      && (entry.conceptName==='Sagittarius Arrow Recovery'||entry.conceptName==='Scarlet Needle Recovery')
      && decision?.action==='settlement' && decision?.reason==='settlement_loss'
      && payout===0 && !entry.exitClientOrderId
        ? {exitExecutionState:{...(entry.exitExecutionState||{}),terminal:true,
            settlementConfirmed:true,settlementConfirmedAtMs:closedAtMs,
            settlementPriceCents:payout,settlementProofVersion:'MEGAWAVE-CAPITAL-LOSS-SETTLEMENT-V1'}}
        : {};
    const brokerSettlementMetadata=verifiedBrokerSettlement?{
      exitExecutionState:{...(entry.exitExecutionState||{}),
        ...(crystalWallGreatHornSettlementProof.exitExecutionState||{}),
        ...(megawaveRecoveryLossSettlementProof.exitExecutionState||{}),
        terminal:true,settlementConfirmed:true,
        settlementPriceCents:payout,settlementConfirmedAtMs:closedAtMs,
        brokerSettlementProof:verifiedBrokerSettlement.provenance,
        r44OwnedExitReceipts:isRecoveryEvidenceCapitalEntry(entry)
          ?mergeSaintSettlementReceipts(entry,verifiedBrokerSettlement.ownedExitReceipts||[])
          :verifiedBrokerSettlement.ownedExitReceipts||[],
        ...(receiptProvesUnfilledExit?{
          priorUnfilledExitOrderId:entry.exitOrderId,
          priorUnfilledExitClientOrderId:entry.exitClientOrderId,
          priorUnfilledExitReconciledBy:'verified_full_account_settlement',
        }:{}),
      }
    }:{};
    const x1Trade = this.isAthenaExitTrade(entry);
    const profitLearningTrade = this.isProfitLearningTrade(entry);
    const priorPri1 = activeProtectedRunnerState(entry);
    const settlementPri1State = priorPri1 ? {
      ...priorPri1, version:PROTECTED_RUNNER_INTELLIGENCE.version, phase:'PRI1_SETTLED',
      settlementPriceCents:payout, settlementReason:decision.reason, settledAtMs:closedAtMs, updatedAtMs:closedAtMs,
    } : null;
    const priorX1 = activeAthenaExitState(entry);
    const settlementX1State = x1Trade ? {
      ...(priorX1 || {}), version:ATHENA_EXIT_INTELLIGENCE.version, policyRevision:athenaExitPolicyRevision(entry)||ATHENA_EXIT_INTELLIGENCE.policyRevision, phase:'X1_SETTLED',
      settlementPriceCents:payout, settlementReason:decision.reason, settledAtMs:closedAtMs, updatedAtMs:closedAtMs,
    } : null;

    if (remain <= 1e-9) {
      const patch = {
        status:'closed', remainingCount:0, closeReason:decision.reason, researchTrackingComplete:true,
        closedAtMs, updatedAtMs:closedAtMs, ...crystalWallGreatHornSettlementProof, ...megawaveRecoveryLossSettlementProof, ...brokerSettlementMetadata,
        ...(settlementX1State ? { profitGuardState:settlementX1State } : settlementPri1State ? { profitGuardState:settlementPri1State } : {}),
      };
      if(entry.mode==='LIVE'){
        if(!await this.persistLiveExitSnapshot(entry,patch))return{closed:false,pending:true,ambiguous:true,skipped:'settlement_receipt_concurrent_change'};
      }else if(capitalPolicyForEntry(entry))await this.db.updateSimCapitalExit(entry,patch,{settlementPayout:payout,settlementObservation:decision.r50SettlementObservation||modeledSettlementObservation(this.market?.getQuote?.(entry.ticker))});
      else await this.db.updateEntry(entry.id,patch);
      const closedEntry={...entry,...patch};
      await this.completeOpportunityEpisode(closedEntry,{closedAtMs}).catch(()=>{});
      if((closedEntry.conceptName==='Lightning Plasma'||closedEntry.conceptName==='Great Horn Recovery'
        ||closedEntry.conceptName==='Sagittarius Arrow Recovery'||closedEntry.conceptName==='Scarlet Needle Recovery'
        ||isR17ClosedNetLoss(closedEntry))
        &&Number(closedEntry.pnlCents)<0)
        this.notifyPositionClosed(closedEntry);
      if(profitLearningTrade){
        const learningEntry=profitLearningEntry(closedEntry);
      this.queueProfitLearningTask(learningEntry,'settlement_finalize',async()=>{
          if(typeof this.learning?.markProfitExit==='function')await this.learning.markProfitExit(learningEntry,{realizedNetCents:n(learningEntry.pnlCents),exitVwapCents:payout,closedAtMs,closeReason:decision.reason});
          if(typeof this.learning?.finalizeProfitLearning==='function')await this.learning.finalizeProfitLearning(learningEntry,{finalResult:payout>=100?'yes':'no',terminalNetCents:n(learningEntry.pnlCents),reason:'market_final'});
        });
      }
      return { closed:true, exitPrice:payout };
    }
    const entryFeeShare = allocatedEntryFee(entry, remain, s);
    const realized = (payout - n(entry.entryPriceCents)) * remain - entryFeeShare;
    const pnl = n(entry.pnlCents) + realized;
    const filledTotal = n(entry.exitFilledCount) + remain;
    const notional = n(entry.exitNotionalCents) + payout * remain;
    const averageExit = filledTotal > 0
      ? (entry.mode==='LIVE'||capitalPolicyForEntry(entry) ? notional / filledTotal : Math.round(notional / filledTotal)) : payout;
    const patch = {
      status:'closed', remainingCount:0, pnlCents:pnl,
      exitFilledCount:filledTotal, exitNotionalCents:notional, exitPriceCents:averageExit,
      currentPriceCents:payout,
      peakPriceCents:Math.max(n(entry.peakPriceCents, entry.entryPriceCents), payout),
      stopPriceCents:decision.stopPriceCents ?? entry.stopPriceCents,
      exitClientOrderId:null, closeReason:decision.reason, researchTrackingComplete:true,
      closedAtMs, updatedAtMs:closedAtMs, ...crystalWallGreatHornSettlementProof, ...megawaveRecoveryLossSettlementProof, ...brokerSettlementMetadata,
      ...(settlementX1State ? { profitGuardState:settlementX1State } : settlementPri1State ? { profitGuardState:settlementPri1State } : {}),
    };
    if(entry.mode==='LIVE'){
        if(!await this.persistLiveExitSnapshot(entry,patch))return{closed:false,pending:true,ambiguous:true,skipped:'settlement_receipt_concurrent_change'};
      }else if(capitalPolicyForEntry(entry))await this.db.updateSimCapitalExit(entry,patch,{settlementPayout:payout,settlementObservation:decision.r50SettlementObservation||modeledSettlementObservation(this.market?.getQuote?.(entry.ticker))});
      else await this.db.updateEntry(entry.id,patch);
    const closedEntry={...entry,...patch};
    await this.completeOpportunityEpisode(closedEntry,{closedAtMs}).catch(()=>{});
    if((closedEntry.conceptName==='Lightning Plasma'||closedEntry.conceptName==='Great Horn Recovery'
      ||closedEntry.conceptName==='Sagittarius Arrow Recovery'||closedEntry.conceptName==='Scarlet Needle Recovery'
      ||isR17ClosedNetLoss(closedEntry))
      &&pnl<0)
      this.notifyPositionClosed(closedEntry);
    if(profitLearningTrade){
      const learningEntry=profitLearningEntry(closedEntry);
      this.queueProfitLearningTask(learningEntry,'settlement_finalize',async()=>{
        if(typeof this.learning?.markProfitExit==='function')await this.learning.markProfitExit(learningEntry,{realizedNetCents:pnl,exitVwapCents:averageExit,closedAtMs,closeReason:decision.reason});
        if(typeof this.learning?.finalizeProfitLearning==='function')await this.learning.finalizeProfitLearning(learningEntry,{finalResult:payout>=100?'yes':'no',terminalNetCents:pnl,reason:'market_final'});
      });
    }
    return { closed:true, exitPrice:payout, pnlCents:pnl };
  }

  async simulationExit(entry, decision, q) {
    if (isShadowSaintEntry(entry)) return {ok:false, closed:false, reason:"shadow_saint_no_broker"};
    const s = this.getSettings();
    const goldenEyeExitPre = this.isGoldenEyeExitDecision(entry, decision);
    const atomicThunderExitPre = this.isAtomicThunderExitDecision(entry, decision);
    const atomicPolicyPre = atomicThunderExitPre ? this.atomicThunderPolicy(entry, s) : null;
    const requiredBookAgeMs = atomicThunderExitPre ? atomicPolicyPre.maximumBookAgeMs : goldenEyeExitPre ? GOLDEN_EYE.maximumExecutionBookAgeMs : 5000;
    await this.market.ensureFreshBook(entry.ticker, requiredBookAgeMs).catch(() => null);
    const freshQ = this.market.getQuote(entry.ticker) || q;
    const book = this.market.getBook(entry.ticker);
    const bookMs = n(book?.updatedAtMs);
    if (entry.exitAttemptBookMs && bookMs > 0 && bookMs <= n(entry.exitAttemptBookMs)) {
      this.setState(entry, { ...decision, action: 'committed_exit', guardState: 'EXIT_PENDING_BOOK_REFRESH' });
      return { closed: false, pending: true, remaining: remainingCount(entry), skipped: 'waiting_for_book_refresh' };
    }
    const bid = n(freshQ?.yesBid);
    const upg3Exit = this.isUpg3ExitDecision(entry, decision);
    const apexExit = this.isApexProfitGuardExitDecision(entry, decision);
    const pri1Exit = this.isProtectedRunnerExitDecision(entry, decision);
    const x1Exit = this.isAthenaExitDecision(entry, decision);
    const goldenEyeExit = goldenEyeExitPre;
    const atomicThunderExit = atomicThunderExitPre;
    const infinityBreakExit = atomicThunderExit && this.isInfinityBreakTrade(entry);
    const emergencyExit = String(decision?.reason||'') === 'emergency_exit';
    const auroraCovenantFaultExit = String(decision?.reason||'') === 'aurora_covenant_fault';
    const atomicPolicy = atomicThunderExit ? this.atomicThunderPolicy(entry, s) : null;
    const profitProtectedExit = upg3Exit || apexExit || pri1Exit || x1Exit || goldenEyeExit || atomicThunderExit;
    const fullPositionExit = atomicThunderExit || x1Exit || goldenEyeExit || emergencyExit || auroraCovenantFaultExit;
    if (atomicThunderExit && (!book || bookMs <= 0 || Date.now() - bookMs > atomicPolicy.maximumBookAgeMs || freshQ?.bookInvalid)) {
      await this.audit(infinityBreakExit?'infinity_break_exit_waiting_executable_book':'atomic_thunder_exit_waiting_executable_book', { id:entry.id, ticker:entry.ticker, mode:'SIMULATION', bidCents:bid, remaining:remainingCount(entry), reason:'stale_or_invalid_book' }, 'warning');
      return { closed:false, pending:false, remaining:remainingCount(entry), skipped:infinityBreakExit?'infinity_break_stale_book':'atomic_thunder_stale_book' };
    }
    if (pri1Exit && (!book || bookMs <= 0 || Date.now() - bookMs > 5000 || freshQ?.bookInvalid)) {
      await this.audit('pri1_exit_waiting_capital_execution', { id:entry.id, ticker:entry.ticker, mode:'SIMULATION', bidCents:bid, remaining:remainingCount(entry), reason:'stale_or_invalid_book' });
      return { closed:false, pending:false, remaining:remainingCount(entry), skipped:'pri1_stale_book' };
    }
    if (x1Exit && (!book || !athenaExitBookTimestampFresh(bookMs) || freshQ?.bookInvalid)) {
      await this.audit('athena_x1_exit_waiting_capital_execution', { id:entry.id, ticker:entry.ticker, mode:'SIMULATION', bidCents:bid, remaining:remainingCount(entry), reason:'stale_or_invalid_book' });
      return { closed:false, pending:false, remaining:remainingCount(entry), skipped:'athena_x1_stale_book' };
    }
    if (goldenEyeExit && (!book || bookMs <= 0 || Date.now() - bookMs > GOLDEN_EYE.maximumExecutionBookAgeMs || freshQ?.bookInvalid)) {
      await this.audit('golden_eye_exit_waiting_executable_book', { id:entry.id, ticker:entry.ticker, mode:'SIMULATION', bidCents:bid, remaining:remainingCount(entry), reason:'stale_or_invalid_book' });
      return { closed:false, pending:false, remaining:remainingCount(entry), skipped:'golden_eye_stale_book' };
    }
    if (apexExit && (!book || bookMs <= 0 || Date.now() - bookMs > 5000 || freshQ?.bookInvalid)) {
      await this.audit('apex_profit_guard_exit_waiting_positive_execution', { id:entry.id, ticker:entry.ticker, mode:'SIMULATION', bidCents:bid, remaining:remainingCount(entry), reason:'stale_or_invalid_book' });
      return { closed:false, pending:false, remaining:remainingCount(entry), skipped:'apex_profit_guard_stale_book' };
    }
    if (bid <= 0 || !book) {
      if (atomicThunderExit) {
        await this.audit(infinityBreakExit?'infinity_break_exit_waiting_executable_book':'atomic_thunder_exit_waiting_executable_book', { id:entry.id, ticker:entry.ticker, mode:'SIMULATION', bidCents:bid, remaining:remainingCount(entry), reason:'no_executable_bid' });
        return { closed:false, pending:false, remaining:remainingCount(entry), skipped:infinityBreakExit?'infinity_break_no_executable_bid':'atomic_thunder_no_executable_bid' };
      }
      if (goldenEyeExit) {
        await this.audit('golden_eye_exit_waiting_executable_book', { id:entry.id, ticker:entry.ticker, mode:'SIMULATION', bidCents:bid, remaining:remainingCount(entry), reason:'no_executable_bid' });
        return { closed:false, pending:false, remaining:remainingCount(entry), skipped:'golden_eye_no_executable_bid' };
      }
      if (pri1Exit) {
        await this.audit('pri1_exit_waiting_capital_execution', { id:entry.id, ticker:entry.ticker, mode:'SIMULATION', bidCents:bid, remaining:remainingCount(entry), reason:'no_executable_bid' });
        return { closed:false, pending:false, remaining:remainingCount(entry), skipped:'pri1_no_executable_bid' };
      }
      if (x1Exit) {
        await this.audit('athena_x1_exit_waiting_capital_execution', { id:entry.id, ticker:entry.ticker, mode:'SIMULATION', bidCents:bid, remaining:remainingCount(entry), reason:'no_executable_bid' });
        return { closed:false, pending:false, remaining:remainingCount(entry), skipped:'athena_x1_no_executable_bid' };
      }
      if (apexExit) {
        await this.audit('apex_profit_guard_exit_waiting_positive_execution', { id:entry.id, ticker:entry.ticker, mode:'SIMULATION', bidCents:bid, remaining:remainingCount(entry), reason:'no_executable_bid' });
        return { closed:false, pending:false, remaining:remainingCount(entry), skipped:'apex_profit_guard_no_executable_bid' };
      }
      await this.db.updateEntry(entry.id, {
        status: 'exit_pending', closeReason: decision.reason,
        ...(isAthenaCapitalEntry(entry)&&decision.reason==='hard_stop_loss'&&decision.r45AthenaStopTrigger?{stopGuardState:{...entry.stopGuardState,r45AthenaStopTrigger:decision.r45AthenaStopTrigger}}:{}),
        peakPriceCents: decision.peakPriceCents ?? entry.peakPriceCents,
        stopPriceCents: decision.stopPriceCents ?? entry.stopPriceCents,
        exitAttemptBookMs: bookMs || entry.exitAttemptBookMs || 0,
        updatedAtMs: Date.now(),
      });
      return { closed: false, pending: true, remaining: remainingCount(entry), skipped: 'no_executable_bid' };
    }
    const exitFloorCents = profitProtectedExit ? (atomicThunderExit ? this.atomicThunderExitFloorCents(entry, s) : goldenEyeExit ? this.goldenEyeBreakEvenPriceCents(entry, s) : x1Exit ? this.athenaExitMinimumExecutionPriceCents(entry, s) : pri1Exit ? this.protectedRunnerBreakEvenPriceCents(entry, s) : apexExit ? this.apexProfitGuardExitFloorCents(entry, s) : this.upg3ExitFloorCents(entry, s)) : bid;
    if (profitProtectedExit && !infinityBreakExit && bid < exitFloorCents) {
      if (atomicThunderExit) {
        await this.audit(infinityBreakExit?'infinity_break_exit_window_lost':'atomic_thunder_exit_window_lost', { id:entry.id, ticker:entry.ticker, mode:'SIMULATION', bidCents:bid, profitFloorCents:exitFloorCents, remaining:remainingCount(entry) }, 'warning');
        return { closed:false, pending:false, remaining:remainingCount(entry), skipped:infinityBreakExit?'infinity_break_profit_floor_unavailable':'atomic_thunder_profit_floor_unavailable' };
      }
      if (goldenEyeExit) {
        await this.audit('golden_eye_exit_waiting_positive_execution', { id:entry.id, ticker:entry.ticker, mode:'SIMULATION', bidCents:bid, breakEvenPriceCents:exitFloorCents, remaining:remainingCount(entry), reason:'capital_floor_unavailable' });
        return { closed:false, pending:false, remaining:remainingCount(entry), skipped:'golden_eye_capital_floor_unavailable' };
      }
      if (x1Exit) {
        await this.audit('athena_x1_exit_suspended_to_stop_guard', {
          id:entry.id, ticker:entry.ticker, mode:'SIMULATION', bidCents:bid,
          breakEvenPriceCents:exitFloorCents, remaining:remainingCount(entry), reason:'capital_floor_unavailable',
        }, 'warning');
        return { closed:false, pending:false, remaining:remainingCount(entry), skipped:'athena_x1_capital_floor_unavailable' };
      }
      if (pri1Exit) {
        await this.audit('pri1_exit_suspended_to_stop_guard', {
          id:entry.id, ticker:entry.ticker, mode:'SIMULATION', bidCents:bid,
          breakEvenPriceCents:exitFloorCents, remaining:remainingCount(entry), reason:'capital_floor_unavailable',
        }, 'warning');
        return { closed:false, pending:false, remaining:remainingCount(entry), skipped:'pri1_capital_floor_unavailable' };
      }
      if (apexExit) {
        await this.audit('apex_profit_guard_exit_waiting_positive_execution', {
          id:entry.id, ticker:entry.ticker, mode:'SIMULATION', bidCents:bid,
          minimumPositivePriceCents:exitFloorCents, remaining:remainingCount(entry), reason:'profit_floor_unavailable',
        });
        return { closed:false, pending:false, remaining:remainingCount(entry), skipped:'apex_profit_guard_profit_floor_unavailable' };
      }
      await this.db.updateEntry(entry.id, {
        status: 'exit_pending', closeReason: decision.reason,
        ...(isAthenaCapitalEntry(entry)&&decision.reason==='hard_stop_loss'&&decision.r45AthenaStopTrigger?{stopGuardState:{...entry.stopGuardState,r45AthenaStopTrigger:decision.r45AthenaStopTrigger}}:{}),
        peakPriceCents: decision.peakPriceCents ?? entry.peakPriceCents,
        stopPriceCents: decision.stopPriceCents ?? entry.stopPriceCents,
        exitAttemptBookMs: bookMs,
        updatedAtMs: Date.now(),
      });
      await this.audit('upg3_exit_waiting_positive_execution', {
        id:entry.id, ticker:entry.ticker, mode:'SIMULATION', bidCents:bid,
        minimumPositivePriceCents:exitFloorCents, remaining:remainingCount(entry),
      });
      return { closed:false, pending:true, remaining:remainingCount(entry), skipped:'upg3_profit_floor_unavailable' };
    }
    let infinityRevalidation=null;
    if(infinityBreakExit){
      infinityRevalidation=await this.assessInfinityBreakExecution(entry,freshQ,s,{ensureFresh:true});
      if(!infinityRevalidation?.qualifies){
        this.atomicThunderStates.delete(entry.id);
        await this.audit('infinity_break_exit_window_lost',{
          id:entry.id,ticker:entry.ticker,mode:'SIMULATION',bidCents:n(infinityRevalidation?.q?.yesBid,bid),
          profitFloorCents:n(infinityRevalidation?.exitFloorCents,exitFloorCents),remaining:remainingCount(entry),
          targetNetCents:n(infinityRevalidation?.targetNetCents),executableNetCents:infinityRevalidation?.executableNetCents??null,
          executableBidCents:infinityRevalidation?.executableBidCents??null,lowestConsumedCents:infinityRevalidation?.lowestConsumedCents??null,
          reason:infinityRevalidation?.reason||'revalidation_failed'
        },'warning');
        return{closed:false,pending:false,remaining:remainingCount(entry),skipped:'infinity_break_revalidation_failed'};
      }
    }
    let exec = infinityBreakExit ? infinityRevalidation.exec : this.market.executableBid(entry.ticker, remainingCount(entry), exitFloorCents);
    let simulatedDepth=null;
    const capitalPolicy=capitalPolicyForEntry(entry);
    if(capitalPolicy){
      try{
        const snapshot=this.market.getBook(entry.ticker),at=Number(snapshot?.updatedAtMs||0);
        if(!(at>0)||Date.now()-at>requiredBookAgeMs||at>Date.now()+2000||freshQ?.bookInvalid)
          return {closed:false,pending:true,remaining:remainingCount(entry),skipped:'r43_sim_exit_book_stale'};
        const limit=infinityBreakExit?n(infinityRevalidation.lowestConsumedCents,1):exitFloorCents;
        const observation=simLiquidityObservation({book:snapshot,side:'SELL',limitCents:limit,requestedCount:remainingCount(entry),observedAtMs:at});
        const modeled=await this.db.goldenSaintStore.previewSimLiquidity(simLiquidityScope(entry),entry.ticker,observation);
        exec=modeled.ok?modeled.exec:null;
        if(exec?.filled>0){
          simulatedDepth={observation,expected:exec};
          const net=this.aggregateExecutableNetCents(entry,exec.filled,exec.avgCents,s,exec.consumedLevels);
          if((infinityBreakExit&&(!exec.full||net+1e-9<this.atomicThunderTargetNetCents(entry,s)))
            ||(x1Exit&&!this.athenaExitExecutable(entry,exec,s)))
            return {closed:false,pending:false,remaining:remainingCount(entry),skipped:'r43_sim_exit_economic_window_lost'};
          if(infinityBreakExit)infinityRevalidation={...infinityRevalidation,exec,executableNetCents:net,executableBidCents:exec.avgCents,
            lowestConsumedCents:exec.lowestConsumedCents,expectedExitFeeCents:capitalExitFee(entry,exec.filled,exec.avgCents,exec.consumedLevels),bookMs:at};
        }
      }catch(error){await this.audit('r43_sim_exit_depth_unavailable',{id:entry.id,reason:String(error?.message||error)},'warning');
        return {closed:false,pending:true,remaining:remainingCount(entry),skipped:'r43_sim_exit_depth_unavailable'};}
    }
    if (!exec || exec.filled <= 0) {
      if (atomicThunderExit) {
        await this.audit(infinityBreakExit?'infinity_break_exit_waiting_executable_book':'atomic_thunder_exit_waiting_executable_book', { id:entry.id, ticker:entry.ticker, mode:'SIMULATION', bidCents:bid, profitFloorCents:exitFloorCents, remaining:remainingCount(entry), reason:'no_executable_bid' });
        return { closed:false, pending:false, remaining:remainingCount(entry), skipped:infinityBreakExit?'infinity_break_no_executable_bid':'atomic_thunder_no_executable_bid' };
      }
      if (goldenEyeExit) {
        await this.audit('golden_eye_exit_waiting_executable_book', { id:entry.id, ticker:entry.ticker, mode:'SIMULATION', bidCents:bid, breakEvenPriceCents:exitFloorCents, remaining:remainingCount(entry), reason:'no_executable_bid' });
        return { closed:false, pending:false, remaining:remainingCount(entry), skipped:'golden_eye_no_executable_bid' };
      }
      if (x1Exit) {
        await this.audit('athena_x1_exit_waiting_capital_execution', { id:entry.id, ticker:entry.ticker, mode:'SIMULATION', bidCents:bid, breakEvenPriceCents:exitFloorCents, remaining:remainingCount(entry), reason:'no_executable_bid' });
        return { closed:false, pending:false, remaining:remainingCount(entry), skipped:'athena_x1_no_executable_bid' };
      }
      if (pri1Exit) {
        await this.audit('pri1_exit_waiting_capital_execution', { id:entry.id, ticker:entry.ticker, mode:'SIMULATION', bidCents:bid, breakEvenPriceCents:exitFloorCents, remaining:remainingCount(entry), reason:'no_executable_bid' });
        return { closed:false, pending:false, remaining:remainingCount(entry), skipped:'pri1_no_executable_bid' };
      }
      if (apexExit) {
        await this.audit('apex_profit_guard_exit_waiting_positive_execution', { id:entry.id, ticker:entry.ticker, mode:'SIMULATION', bidCents:bid, minimumPositivePriceCents:exitFloorCents, remaining:remainingCount(entry), reason:'no_executable_bid' });
        return { closed:false, pending:false, remaining:remainingCount(entry), skipped:'apex_profit_guard_no_executable_bid' };
      }
      await this.db.updateEntry(entry.id, {
        status: 'exit_pending', closeReason: decision.reason,
        ...(isAthenaCapitalEntry(entry)&&decision.reason==='hard_stop_loss'&&decision.r45AthenaStopTrigger?{stopGuardState:{...entry.stopGuardState,r45AthenaStopTrigger:decision.r45AthenaStopTrigger}}:{}),
        peakPriceCents: decision.peakPriceCents ?? entry.peakPriceCents,
        stopPriceCents: decision.stopPriceCents ?? entry.stopPriceCents,
        exitAttemptBookMs: bookMs,
        updatedAtMs: Date.now(),
      });
      await this.audit('sim_exit_no_executable_bid', { id: entry.id, ticker: entry.ticker, reason: decision.reason, bidCents: bid, remaining: remainingCount(entry) });
      return { closed: false, pending: true, remaining: remainingCount(entry), skipped: 'no_executable_bid' };
    }
    if (fullPositionExit && (!exec.full || n(exec.filled) + 1e-9 < remainingCount(entry))) {
      const depthEvent = emergencyExit ? 'emergency_exit_waiting_full_position_depth' : atomicThunderExit ? (infinityBreakExit?'infinity_break_exit_waiting_full_position_depth':'atomic_thunder_exit_waiting_full_position_depth') : goldenEyeExit ? 'golden_eye_exit_waiting_full_position_depth' : 'athena_x1_exit_waiting_full_position_depth';
      await this.audit(depthEvent, {id:entry.id,ticker:entry.ticker,mode:'SIMULATION',bidCents:bid,remaining:remainingCount(entry),executableFilled:n(exec.filled),executableFull:Boolean(exec.full)}, 'warning');
      return { closed:false,pending:false,remaining:remainingCount(entry),skipped:emergencyExit?'emergency_partial_depth_no_split':atomicThunderExit?(infinityBreakExit?'infinity_break_partial_depth_no_split':'atomic_thunder_partial_depth_no_split'):goldenEyeExit?'golden_eye_partial_depth_no_split':'athena_x1_partial_depth_no_split' };
    }
    const executionCount=fullPositionExit?remainingCount(entry):n(exec.filled);
    const executionPrice=n(exec.avgCents,bid);
    const fee = capitalExitFee(entry,executionCount,executionPrice,exec?.consumedLevels)??(infinityBreakExit
      ? infinityBreakExpectedExitFee(entry,executionCount,executionPrice,s)
      : n(s.simFeeCents) * executionCount);
    // Last SIM boundary uses exactly the fees and quantity to be booked.
    if(x1Exit&&!this.athenaExitTargetSatisfied(entry,n(entry.pnlCents)+(executionPrice-n(entry.entryPriceCents))*executionCount-allocatedEntryFee(entry,executionCount,s)-fee))
      return {closed:false,pending:false,remaining:remainingCount(entry),skipped:'athena_x1_minimum_net_not_met'};
    const effectiveDecision=infinityBreakExit?{...decision,
      infinityBreakTargetNetCents:n(infinityRevalidation?.targetNetCents,decision.infinityBreakTargetNetCents),
      infinityBreakExecutableNetCents:n(infinityRevalidation?.executableNetCents,decision.infinityBreakExecutableNetCents),
      infinityBreakExecutableBidCents:n(infinityRevalidation?.executableBidCents,executionPrice),
      infinityBreakLowestConsumedCents:n(infinityRevalidation?.lowestConsumedCents,exec.lowestConsumedCents),
      infinityBreakExpectedExitFeeCents:n(infinityRevalidation?.expectedExitFeeCents,fee),
      infinityBreakEntryFeeCents:n(infinityRevalidation?.entryFeeCents),
      infinityBreakBookMs:n(infinityRevalidation?.bookMs,bookMs),
      infinityBreakRevalidatedAtMs:Date.now(),
    }:decision;
    const result = await this.applyExitFill(entry, effectiveDecision, {
      fillCount: executionCount,
      fillPriceCents: executionPrice,
      exitFeeCents: fee,
      clearClientId: true,simulatedDepth,
    });
    await this.db.updateEntry(entry.id, { exitAttemptBookMs: bookMs, updatedAtMs: Date.now() });
    if (!result.closed) await this.audit('sim_exit_partial', { id: entry.id, ticker: entry.ticker, reason: decision.reason, filled: result.filled, remaining: result.remaining, averageFillPriceCents: result.fillPriceCents });
    return { ...result, pending: !result.closed };
  }

  async recordLiveExitIdentityConflict(entry,error,context={}) {
    await this.audit('live_exit_identity_conflict',{
      id:entry.id,ticker:entry.ticker,
      clientOrderId:entry.exitClientOrderId||null,orderId:entry.exitOrderId||null,
      ...context,detail:String(error?.detail||'').slice(0,2048),
    },'error');
    return {closed:false,pending:true,ambiguous:true,skipped:'exit_identity_conflict'};
  }

  async liveExitIdentityOwnershipFailure(entry,clientOrderId,orderId,context={}) {
    // The native write trigger is the atomic fence. This read also blocks
    // adoption of pre-migration duplicate receipts before any financial work.
    // Older in-memory fixture adapters do not implement the native reader.
    if(typeof this.db?.validateLiveExitIdentityOwnership!=='function')return null;
    const ownership=await this.db.validateLiveExitIdentityOwnership(entry.id,clientOrderId,orderId);
    if(ownership?.ok===true)return null;
    await this.audit('live_exit_identity_conflict',{
      id:entry.id,ticker:entry.ticker,clientOrderId:clientOrderId||null,orderId:orderId||null,
      ...context,reason:ownership?.reason||'exit_identity_ownership_unproven',
      conflicts:ownership?.conflicts||[],
    },'error');
    return {closed:false,pending:true,ambiguous:true,skipped:'exit_identity_conflict'};
  }

  // R11: the broker supplies CUMULATIVE order fills. Only the unaccounted
  // delta may ever enter the position ledger. Receipt and ledger update share
  // one durable database mutation, including when a restart interrupts SELL.
  async applyBrokerExitTruth(entry, decision, truth, { immediateIocResponse = false, assertAccountRecoveryAuthority = null } = {}) {
    if (isShadowSaintEntry(entry)) return {ok:false, closed:false, reason:"shadow_saint_no_broker"};
    const clientOrderId = String(entry.exitClientOrderId || '');
    const previous = entry.exitExecutionState?.clientOrderId === clientOrderId
      ? entry.exitExecutionState : {};
    const priorCount = Math.max(0, n(previous.appliedFillCount));
    const totalCount = Number(truth?.fillCount ?? 0);
    const orderId = truth?.orderId || previous.orderId || entry.exitOrderId || null;
    if(!clientOrderId||(totalCount>0&&!orderId)
      ||(truth?.clientOrderId!=null&&truth.clientOrderId!==clientOrderId)){
      await this.audit('live_exit_broker_identity_unverified',{id:entry.id,ticker:entry.ticker,
        clientOrderId,orderId,reportedClientOrderId:truth?.clientOrderId||null},'error');
      return {closed:false,pending:true,ambiguous:true,skipped:'broker_exit_identity_unverified'};
    }
    const identityFailure=await this.liveExitIdentityOwnershipFailure(entry,clientOrderId,orderId);
    if(identityFailure)return identityFailure;
    assertAccountRecoveryAuthority?.();
    if (previous.orderId && truth?.orderId && previous.orderId !== truth.orderId) {
      await this.audit('live_exit_broker_order_id_conflict',{id:entry.id,ticker:entry.ticker,clientOrderId,expectedOrderId:previous.orderId,foundOrderId:truth.orderId},'error');
      return {closed:false,pending:true,ambiguous:true,skipped:'broker_order_id_conflict'};
    }
    if (!Number.isFinite(totalCount) || totalCount < priorCount - 1e-9 || totalCount - priorCount > remainingCount(entry) + 1e-9) {
      await this.audit('live_exit_broker_cumulative_fill_conflict', { id:entry.id,ticker:entry.ticker,clientOrderId,orderId,priorCount,totalCount,remainingCount:remainingCount(entry) }, 'error');
      return { closed:false,pending:true,ambiguous:true,skipped:'broker_cumulative_fill_conflict' };
    }
    const priorFee = Math.max(0, n(previous.appliedFeeCents));
    if (totalCount > 0 && (truth?.feePaidCents==null
        || !Number.isFinite(Number(truth.feePaidCents)) || Number(truth.feePaidCents)<0)) {
      await this.audit('live_exit_broker_fee_evidence_missing',
        {id:entry.id,ticker:entry.ticker,clientOrderId,orderId,totalCount},'error');
      return {closed:false,pending:true,ambiguous:true,skipped:'broker_fee_evidence_missing'};
    }
    const feeTotal = totalCount > 0 ? Number(truth.feePaidCents) : 0;
    if (feeTotal < priorFee - 1e-9) {
      await this.audit('live_exit_broker_cumulative_fee_conflict', { id:entry.id,ticker:entry.ticker,clientOrderId,orderId,priorFee,feeTotal }, 'error');
      return { closed:false,pending:true,ambiguous:true,skipped:'broker_cumulative_fee_conflict' };
    }
    const reportedPrice = truth?.averageFillPriceCents;
    if (totalCount > 0 && (reportedPrice == null || !Number.isFinite(Number(reportedPrice)) || Number(reportedPrice) <= 0 || Number(reportedPrice) > 100)) {
      await this.audit('live_exit_broker_fill_price_unavailable',{id:entry.id,ticker:entry.ticker,clientOrderId,orderId,totalCount,reportedPrice:reportedPrice??null},'error');
      return {closed:false,pending:true,ambiguous:true,skipped:'broker_fill_price_unavailable'};
    }
    const price = n(reportedPrice,entry.currentPriceCents);
    const priorNotional = Math.max(0, n(previous.appliedNotionalCents));
    const totalNotional = totalCount * price;
    const delta = Math.max(0, totalCount - priorCount);
    if (delta <= 1e-9 && (Math.abs(totalNotional-priorNotional)>1e-7 || Math.abs(feeTotal-priorFee)>1e-7)) {
      await this.audit('live_exit_broker_cumulative_economic_revision',{id:entry.id,ticker:entry.ticker,clientOrderId,orderId,priorNotional,totalNotional,priorFee,feeTotal},'error');
      return {closed:false,pending:true,ambiguous:true,skipped:'broker_cumulative_economic_revision'};
    }
    if (delta > 1e-9 && (totalNotional < priorNotional - 1e-9 || (totalNotional-priorNotional)/delta <= 0 || (totalNotional-priorNotional)/delta > 100)) {
      await this.audit('live_exit_broker_cumulative_notional_conflict', { id:entry.id,ticker:entry.ticker,clientOrderId,orderId,priorNotional,totalNotional }, 'error');
      return { closed:false,pending:true,ambiguous:true,skipped:'broker_cumulative_notional_conflict' };
    }
    const terminal = terminalOrder(truth) || (immediateIocResponse && !truth?.status);
    const receipt = { version:'R11-EXIT-EXECUTION-RECEIPT', clientOrderId, orderId,
      appliedFillCount:totalCount, appliedFeeCents:feeTotal, appliedNotionalCents:totalNotional,
      terminal, brokerStatus:String(truth?.status|| (terminal?'ioc_response':'unknown')),
      updatedAtMs:Date.now() };
    if(isAthenaCapitalEntry(entry)){receipt.r44OwnedExitReceipts=athenaOwnedExitReceipts(entry,receipt);receipt.r45AthenaExitIntents=athenaExitIntents(entry);}
    else if(isGoldSaintCapitalEntry(entry))receipt.r44OwnedExitReceipts=saintOwnedExitReceipts(entry,receipt);
    if (delta > 1e-9) {
      let result;
      try {
        result = await this.applyExitFill(entry, decision, {
          fillCount:delta, fillPriceCents:(totalNotional-priorNotional)/delta,
          exitFeeCents:feeTotal-priorFee, orderId, clearClientId:terminal,
          exitExecutionState:receipt,
          expectedExitReceipt:{clientOrderId,appliedFillCount:priorCount,snapshot:entry},
          ...(assertAccountRecoveryAuthority?{assertAccountRecoveryAuthority}:{}),
        });
      } catch (error) {
        if(liveExitIdentityConflict(error))return this.recordLiveExitIdentityConflict(entry,error,{clientOrderId,orderId});
        if (String(error?.message||'') !== 'sag_exit_receipt_concurrent_change') throw error;
        await this.audit('live_exit_receipt_concurrent_change', {id:entry.id,ticker:entry.ticker,clientOrderId,orderId,priorCount,totalCount}, 'warning');
        return {closed:false,pending:true,ambiguous:true,skipped:'exit_receipt_concurrent_change'};
      }
      return { ...result, pending: !result.closed, ambiguous: !terminal && !result.closed };
    }
    // All inventory may already have been accounted while the SELL was still
    // active. Finalize once, under the same receipt CAS, without a second fill.
    if(terminal && remainingCount(entry)<=1e-9 && priorCount>0){
      try{
        const result=await this.applyExitFill(entry,decision,{fillCount:0,fillPriceCents:price,
          exitFeeCents:0,orderId,clearClientId:true,exitExecutionState:receipt,
          expectedExitReceipt:{clientOrderId,appliedFillCount:priorCount,snapshot:entry},
          ...(assertAccountRecoveryAuthority?{assertAccountRecoveryAuthority}:{})});
        return {...result,pending:!result.closed};
      }catch(error){
        if(liveExitIdentityConflict(error))return this.recordLiveExitIdentityConflict(entry,error,{clientOrderId,orderId});
        if(String(error?.message||'')!=='sag_exit_receipt_concurrent_change')throw error;
        await this.audit('live_exit_receipt_concurrent_change',{id:entry.id,ticker:entry.ticker,
          clientOrderId,orderId,priorCount,totalCount},'warning');
        return {closed:false,pending:true,ambiguous:true,skipped:'exit_receipt_concurrent_change'};
      }
    }
    // A zero-delta readback is still a state mutation. A stale terminal reply
    // must not clear a newer SELL identity or rewind its cumulative receipt.
    // Use the same compare-and-swap ownership fence as a positive fill.
    try {
      assertAccountRecoveryAuthority?.();
      await this.db.updateEntry(entry.id, { exitOrderId:orderId,
        ...(terminal ? {exitClientOrderId:null,status:'exit_pending'} : {}),
        exitExecutionState:receipt,updatedAtMs:Date.now() },
        {clientOrderId,appliedFillCount:priorCount,snapshot:entry});
    } catch (error) {
      if(liveExitIdentityConflict(error))return this.recordLiveExitIdentityConflict(entry,error,{clientOrderId,orderId});
      if(String(error?.message||'')!=='sag_exit_receipt_concurrent_change')throw error;
      await this.audit('live_exit_receipt_concurrent_change',
        {id:entry.id,ticker:entry.ticker,clientOrderId,orderId,priorCount,totalCount},'warning');
      return {closed:false,pending:true,ambiguous:true,skipped:'exit_receipt_concurrent_change'};
    }
    if (terminal) return { closed:false,pending:true,remaining:remainingCount(entry),retryLater:true };
    return { closed:false,pending:true,remaining:remainingCount(entry),ambiguous:true };
  }

  async reconcileExistingExitIntent(entry, decision, {assertAccountRecoveryAuthority=null}={}) {
    assertAccountRecoveryAuthority?.();
    if (isShadowSaintEntry(entry)) return {ok:false, closed:false, reason:"shadow_saint_no_broker"};
    const persistedInfinity=entry?.profitGuardState?.version===INFINITY_BREAK.version?entry.profitGuardState:null;
    const infinityPending=this.isInfinityBreakTrade(entry)&&String(entry?.closeReason||decision?.reason||'')==='infinity_break';
    const effectiveDecision=infinityPending&&persistedInfinity?{...decision,
      infinityBreak:INFINITY_BREAK.version,infinityBreakPolicyRevision:INFINITY_BREAK.policyRevision,
      infinityBreakTargetNetCents:n(persistedInfinity.targetNetCents,decision?.infinityBreakTargetNetCents),
      infinityBreakExecutableNetCents:n(persistedInfinity.executableNetCents,decision?.infinityBreakExecutableNetCents),
      infinityBreakExecutableBidCents:n(persistedInfinity.executableBidCents,decision?.infinityBreakExecutableBidCents),
      infinityBreakLowestConsumedCents:n(persistedInfinity.lowestConsumedCents,decision?.infinityBreakLowestConsumedCents),
      infinityBreakExpectedExitFeeCents:n(persistedInfinity.expectedExitFeeCents,decision?.infinityBreakExpectedExitFeeCents),
      infinityBreakEntryFeeCents:n(persistedInfinity.entryFeeCents,decision?.infinityBreakEntryFeeCents),
      infinityBreakBookMs:n(persistedInfinity.bookMs,decision?.infinityBreakBookMs),
      infinityBreakRevalidatedAtMs:n(persistedInfinity.revalidatedAtMs,decision?.infinityBreakRevalidatedAtMs),
    }:decision;
    // Prefer the exact persisted broker order ID, but never trust a response
    // for another client receipt; fall back to fully paginated client history.
    const inspectedById=entry.exitOrderId&&typeof this.kalshi.inspectOrderById==='function'
      ?await this.kalshi.inspectOrderById(entry.exitOrderId,entry.exitClientOrderId,entry.ticker,'ask').catch(()=>({found:false,authoritative:false,order:null}))
      :null;
    assertAccountRecoveryAuthority?.();
    const inspected=inspectedById?.found?inspectedById:await this.kalshi.inspectOrderByClientId(
      entry.ticker,entry.exitClientOrderId,
      Math.floor(n(entry.openedAtMs,entry.updatedAtMs)/1000)-120,2,'ask',
    ).catch(()=>({found:false,authoritative:false,order:null}));
    assertAccountRecoveryAuthority?.();
    const truth=inspected?.authoritative ? inspected.order : null;
    if (!inspected?.authoritative) {
      await this.audit('live_exit_broker_truth_incomplete', {id:entry.id,ticker:entry.ticker,clientOrderId:entry.exitClientOrderId,orderId:entry.exitOrderId||null,reason:inspected?.reason||'unverified_broker_state',brokerEvidence:inspected?.brokerEvidence||null}, 'warning');
      return {closed:false,pending:true,ambiguous:true,skipped:'broker_truth_incomplete',
        brokerInspectionFound:inspected?.found===true,brokerInspectionReason:inspected?.reason||null,
        brokerEvidence:inspected?.brokerEvidence||null};
    }
    if (truth?.orderId && entry.exitOrderId && truth.orderId !== entry.exitOrderId) {
      await this.audit('live_exit_broker_order_id_conflict',{id:entry.id,ticker:entry.ticker,clientOrderId:entry.exitClientOrderId,expectedOrderId:entry.exitOrderId,foundOrderId:truth.orderId},'error');
      return {closed:false,pending:true,ambiguous:true,skipped:'broker_order_id_conflict',brokerInspectionFound:true};
    }
    if (truth) {
      const out=await this.applyBrokerExitTruth(entry,effectiveDecision,truth,{assertAccountRecoveryAuthority});
      if (!out.ambiguous && !out.filled && truth.fillCount <= 0 && terminalOrder(truth))
        await this.audit('live_exit_ioc_unfilled',{id:entry.id,ticker:entry.ticker,clientOrderId:entry.exitClientOrderId,orderId:truth.orderId,reason:decision.reason});
      return {...out,brokerInspectionFound:true};
    }
    // A persisted order ID cannot be discarded merely because a client list
    // did not return it. Request errors and pagination truncation stay pending.
    if (inspected.authoritative && Date.now()-n(entry.updatedAtMs,entry.openedAtMs)>=AMBIGUOUS_ORDER_GRACE_MS) {
      // A negative broker listing can lag an accepted order. Preserve the
      // original idempotency receipt until terminal order evidence arrives.
      await this.audit('live_exit_order_absence_unproven',{id:entry.id,ticker:entry.ticker,clientOrderId:entry.exitClientOrderId,reason:decision.reason},'warning');
    }
    this.setState(entry,{...effectiveDecision,action:'committed_exit',guardState:'EXIT_PENDING_RECONCILIATION'});
    return {closed:false,pending:true,remaining:remainingCount(entry),ambiguous:true,brokerInspectionFound:false};
  }

  async releaseProfitExitCommitment(entry,{clearOrderId=false}={}){
    const patch={status:'open',closeReason:null,updatedAtMs:Date.now(),...(clearOrderId?{exitOrderId:null}:{})};
    if(entry.mode==='LIVE')return this.persistLiveExitSnapshot(entry,patch);
    await this.db.updateEntry(entry.id,patch);
    return true;
  }

  async persistLiveExitSnapshot(entry,patch,{assertAccountRecoveryAuthority=null}={}){
    const receipt=entry.exitExecutionState||{};
    try{
      assertAccountRecoveryAuthority?.();
      await this.db.updateEntry(entry.id,patch,{clientOrderId:entry.exitClientOrderId||null,
        appliedFillCount:Number(receipt.appliedFillCount||0),snapshot:entry});
      return true;
    }catch(error){
      if(liveExitIdentityConflict(error)){
        await this.recordLiveExitIdentityConflict(entry,error,{
          clientOrderId:patch.exitClientOrderId??entry.exitClientOrderId??null,
          orderId:patch.exitOrderId??entry.exitOrderId??null,auditContext:'snapshot_commit',
        });
        return false;
      }
      if(String(error?.message||'')!=='sag_exit_receipt_concurrent_change')throw error;
      await this.audit('live_exit_snapshot_concurrent_change',{id:entry.id,ticker:entry.ticker,
        clientOrderId:entry.exitClientOrderId||null},'warning');
      return false;
    }
  }

  async liveExit(entry, decision) {
    if(isShadowSaintEntry(entry)){await this.audit?.("shadow_saint_broker_wall",{id:entry?.id,path:"liveExit"});return {ok:false,reason:"shadow_saint_no_broker"};}
    return this.withTickerExitLockQueued(entry.ticker,async()=>{
      // Locks serialize executions, not the snapshots captured before waiting.
      // Re-read after owning the ticker lane so a completed position cannot
      // sell a Multiply sibling's broker inventory using stale local state.
      const current=await this.db.entryById(entry.id);
      const settings=this.getSettings();
      if(!current||isShadowSaintEntry(current)||current.archived===true||current.mode!=='LIVE'
        ||current.ownerId!==settings.ownerId||current.systemName!==settings.systemName
        ||['id','systemName','ownerId','ticker','conceptName'].some(k=>current[k]!==entry[k])){
        await this.audit('live_exit_position_identity_changed',{id:entry.id,ticker:entry.ticker},'error');
        return {closed:false,pending:true,ambiguous:true,skipped:'exit_position_identity_changed'};
      }
      if(current.status==='closed'&&remainingCount(current)<=1e-9)
        return {closed:true,remaining:0,reconciled:true,skipped:'position_already_closed'};
      if(!['open','exit_pending'].includes(current.status))
        return {closed:false,pending:true,skipped:'exit_position_not_ready'};
      return this._liveExit(current,decision);
    });
  }

  async _liveExit(entry, decision) {
    if (isShadowSaintEntry(entry)) return {ok:false, closed:false, reason:"shadow_saint_no_broker"};
    const s = this.getSettings();
    if (entry.exitClientOrderId) return this.reconcileExistingExitIntent(entry, decision);
    if (remainingCount(entry) <= 1e-9) return { closed: true, exitPrice: decision.liveExitPriceCents };

    // Reconstruct missing owned fills before calculating quantity, fee shares,
    // depth or profit limits. A repaired partial SELL can reduce this seat's
    // remainder; an earlier book calculation must never sell a sibling seat.
    // R45 ownership/reconciliation boundary. Kalshi exposes aggregate ticker
    // inventory, while Galactic Explosion may have several logical SAGITTARIUS
    // rows on that ticker. Prove the aggregate broker inventory still covers
    // every active SAGITTARIUS-owned row before selling this row's quantity.
    let ownership=await this.liveTickerOwnershipSnapshot(entry);
    if(!ownership.ok&&ownership.reason==='broker_below_owned_ledger'){
      // Before blocking, reconstruct only exact Sagittarius-owned historical
      // exit receipts. Never infer a fill from aggregate broker quantity alone.
      const repaired=await this.reconcileBrokerOwnershipShortfall({ticker:entry.ticker,brokerCount:ownership.brokerCount,entries:ownership.ownedEntries||[entry]});
      if(repaired.recovered||repaired.quarantined){
        const current=typeof this.db.entryById==='function'?await this.db.entryById(entry.id):entry;
        if(!current||remainingCount(current)<=1e-9||String(current.status||'')==='closed')return{closed:true,remaining:0,reconciled:true};
        if(String(current.status||'')===BROKER_ORPHAN_STATUS){
          return{closed:false,pending:false,remaining:remainingCount(current),quarantined:true,skipped:'broker_ownership_orphan_quarantined'};
        }
        entry=current;
        ownership=await this.liveTickerOwnershipSnapshot(entry);
      }
    }
    if(!ownership.ok){
      await this.audit('live_exit_ownership_reconciliation_blocked',{id:entry.id,ticker:entry.ticker,concept:entry.conceptName,reason:ownership.reason,brokerCount:ownership.brokerCount??null,ownedRemaining:ownership.ownedRemaining??null,entryRemaining:remainingCount(entry),message:ownership.message||null},'error');
      // Automatic exits must not manufacture a broker-commit lifecycle state
      // when no mutation receipt exists. Explicit operator emergency/manual
      // intent remains sticky by design so it executes as soon as ownership is
      // provable; that intent is not treated as evidence that a SELL was sent.
      const explicitOperatorIntent=['emergency_exit','manual_cashout'].includes(String(decision?.reason||''));
      if(explicitOperatorIntent&&String(entry.status||'')!=='exit_pending'){
        const now=Date.now();
        await this.persistLiveExitSnapshot(entry,{status:'exit_pending',closeReason:decision.reason,updatedAtMs:now});
        entry={...entry,status:'exit_pending',closeReason:decision.reason,updatedAtMs:now};
      }
      return{closed:false,pending:String(entry.status||'')==='exit_pending',remaining:remainingCount(entry),skipped:ownership.reason};
    }

    const remain = remainingCount(entry);

    const goldenEyeExitPre = this.isGoldenEyeExitDecision(entry, decision);
    const atomicThunderExitPre = this.isAtomicThunderExitDecision(entry, decision);
    const atomicPolicyPre = atomicThunderExitPre ? this.atomicThunderPolicy(entry, s) : null;
    const requiredBookAgeMs = atomicThunderExitPre ? atomicPolicyPre.maximumBookAgeMs : goldenEyeExitPre ? GOLDEN_EYE.maximumExecutionBookAgeMs : 5000;
    await this.market.ensureFreshBook(entry.ticker, requiredBookAgeMs).catch(() => null);
    const q = this.market.getQuote(entry.ticker);
    const bid = n(q?.yesBid);
    const upg3Exit = this.isUpg3ExitDecision(entry, decision);
    const apexExit = this.isApexProfitGuardExitDecision(entry, decision);
    const pri1Exit = this.isProtectedRunnerExitDecision(entry, decision);
    const x1Exit = this.isAthenaExitDecision(entry, decision);
    const goldenEyeExit = goldenEyeExitPre;
    const atomicThunderExit = atomicThunderExitPre;
    const infinityBreakExit = atomicThunderExit && this.isInfinityBreakTrade(entry);
    const emergencyExit = String(decision?.reason||'') === 'emergency_exit';
    const auroraCovenantFaultExit = String(decision?.reason||'') === 'aurora_covenant_fault';
    const atomicPolicy = atomicThunderExit ? this.atomicThunderPolicy(entry, s) : null;
    const profitProtectedExit = upg3Exit || apexExit || pri1Exit || x1Exit || goldenEyeExit || atomicThunderExit;
    const fullPositionExit = atomicThunderExit || x1Exit || goldenEyeExit || emergencyExit || auroraCovenantFaultExit;
    const exitBook = this.market.getBook?.(entry.ticker);
    const exitBookMs = n(exitBook?.updatedAtMs);
    if (atomicThunderExit && (!exitBook || exitBookMs <= 0 || Date.now() - exitBookMs > atomicPolicy.maximumBookAgeMs || q?.bookInvalid)) {
      await this.audit(infinityBreakExit?'infinity_break_exit_waiting_executable_book':'atomic_thunder_exit_waiting_executable_book', { id:entry.id, ticker:entry.ticker, mode:'LIVE', bidCents:bid, remaining:remain, reason:'stale_or_invalid_book' }, 'warning');
      return { closed:false, pending:false, remaining:remain, skipped:infinityBreakExit?'infinity_break_stale_book':'atomic_thunder_stale_book' };
    }
    if (pri1Exit && (!exitBook || exitBookMs <= 0 || Date.now() - exitBookMs > 5000 || q?.bookInvalid)) {
      await this.audit('pri1_exit_waiting_capital_execution', { id:entry.id, ticker:entry.ticker, mode:'LIVE', bidCents:bid, remaining:remain, reason:'stale_or_invalid_book' }, 'warning');
      return { closed:false, pending:false, remaining:remain, skipped:'pri1_stale_book' };
    }
    if (x1Exit && (!exitBook || !athenaExitBookTimestampFresh(exitBookMs) || q?.bookInvalid)) {
      await this.audit('athena_x1_exit_waiting_capital_execution', { id:entry.id, ticker:entry.ticker, mode:'LIVE', bidCents:bid, remaining:remain, reason:'stale_or_invalid_book' }, 'warning');
      return { closed:false, pending:false, remaining:remain, skipped:'athena_x1_stale_book' };
    }
    if (goldenEyeExit && (!exitBook || exitBookMs <= 0 || Date.now() - exitBookMs > GOLDEN_EYE.maximumExecutionBookAgeMs || q?.bookInvalid)) {
      await this.audit('golden_eye_exit_waiting_executable_book', { id:entry.id, ticker:entry.ticker, mode:'LIVE', bidCents:bid, remaining:remain, reason:'stale_or_invalid_book' }, 'warning');
      return { closed:false, pending:false, remaining:remain, skipped:'golden_eye_stale_book' };
    }
    if (apexExit && (!exitBook || exitBookMs <= 0 || Date.now() - exitBookMs > 5000 || q?.bookInvalid)) {
      await this.audit('apex_profit_guard_exit_waiting_positive_execution', { id:entry.id, ticker:entry.ticker, mode:'LIVE', bidCents:bid, remaining:remain, reason:'stale_or_invalid_book' }, 'warning');
      return { closed:false, pending:false, remaining:remain, skipped:'apex_profit_guard_stale_book' };
    }
    if (bid <= 0) {
      if (atomicThunderExit) {
        await this.audit(infinityBreakExit?'infinity_break_exit_waiting_executable_book':'atomic_thunder_exit_waiting_executable_book', { id:entry.id, ticker:entry.ticker, mode:'LIVE', bidCents:bid, remaining:remain, reason:'no_bid' });
        return { closed:false, pending:false, remaining:remain, skipped:infinityBreakExit?'infinity_break_no_bid':'atomic_thunder_no_bid' };
      }
      if (goldenEyeExit) {
        await this.audit('golden_eye_exit_waiting_executable_book', { id:entry.id, ticker:entry.ticker, mode:'LIVE', bidCents:bid, remaining:remain, reason:'no_bid' });
        return { closed:false, pending:false, remaining:remain, skipped:'golden_eye_no_bid' };
      }
      if (x1Exit) {
        await this.audit('athena_x1_exit_waiting_capital_execution', { id:entry.id, ticker:entry.ticker, mode:'LIVE', bidCents:bid, remaining:remain, reason:'no_bid' });
        return { closed:false, pending:false, remaining:remain, skipped:'athena_x1_no_bid' };
      }
      if (pri1Exit) {
        await this.audit('pri1_exit_waiting_capital_execution', { id:entry.id, ticker:entry.ticker, mode:'LIVE', bidCents:bid, remaining:remain, reason:'no_bid' });
        return { closed:false, pending:false, remaining:remain, skipped:'pri1_no_bid' };
      }
      if (apexExit) {
        await this.audit('apex_profit_guard_exit_waiting_positive_execution', { id:entry.id, ticker:entry.ticker, mode:'LIVE', bidCents:bid, remaining:remain, reason:'no_bid' });
        return { closed:false, pending:false, remaining:remain, skipped:'apex_profit_guard_no_bid' };
      }
      await this.persistLiveExitSnapshot(entry, {
        status: 'exit_pending', closeReason: decision.reason,
        ...(isAthenaCapitalEntry(entry)&&decision.reason==='hard_stop_loss'&&decision.r45AthenaStopTrigger?{stopGuardState:{...entry.stopGuardState,r45AthenaStopTrigger:decision.r45AthenaStopTrigger}}:{}),
        peakPriceCents: decision.peakPriceCents ?? entry.peakPriceCents,
        stopPriceCents: decision.stopPriceCents ?? entry.stopPriceCents,
        updatedAtMs: Date.now(),
      });
      return { closed: false, pending: true, remaining: remain, skipped: 'no_bid' };
    }

    const exitFloorCents = profitProtectedExit ? (atomicThunderExit ? this.atomicThunderExitFloorCents(entry, s) : goldenEyeExit ? this.goldenEyeBreakEvenPriceCents(entry, s) : x1Exit ? this.athenaExitMinimumExecutionPriceCents(entry, s) : pri1Exit ? this.protectedRunnerBreakEvenPriceCents(entry, s) : apexExit ? this.apexProfitGuardExitFloorCents(entry, s) : this.upg3ExitFloorCents(entry, s)) : bid;
    if (profitProtectedExit && !infinityBreakExit && bid < exitFloorCents) {
      if (atomicThunderExit) {
        await this.audit(infinityBreakExit?'infinity_break_exit_window_lost':'atomic_thunder_exit_window_lost', { id:entry.id, ticker:entry.ticker, mode:'LIVE', bidCents:bid, profitFloorCents:exitFloorCents, remaining:remain }, 'warning');
        return { closed:false, pending:false, remaining:remain, skipped:infinityBreakExit?'infinity_break_profit_floor_unavailable':'atomic_thunder_profit_floor_unavailable' };
      }
      if (goldenEyeExit) {
        await this.audit('golden_eye_exit_waiting_positive_execution', { id:entry.id, ticker:entry.ticker, mode:'LIVE', bidCents:bid, breakEvenPriceCents:exitFloorCents, remaining:remain, reason:'capital_floor_unavailable' }, 'warning');
        return { closed:false, pending:false, remaining:remain, skipped:'golden_eye_capital_floor_unavailable' };
      }
      if (x1Exit) {
        await this.audit('athena_x1_exit_suspended_to_stop_guard', {
          id:entry.id, ticker:entry.ticker, mode:'LIVE', bidCents:bid,
          breakEvenPriceCents:exitFloorCents, remaining:remain, reason:'capital_floor_unavailable',
        }, 'warning');
        return { closed:false, pending:false, remaining:remain, skipped:'athena_x1_capital_floor_unavailable' };
      }
      if (pri1Exit) {
        await this.audit('pri1_exit_suspended_to_stop_guard', {
          id:entry.id, ticker:entry.ticker, mode:'LIVE', bidCents:bid,
          breakEvenPriceCents:exitFloorCents, remaining:remain, reason:'capital_floor_unavailable',
        }, 'warning');
        return { closed:false, pending:false, remaining:remain, skipped:'pri1_capital_floor_unavailable' };
      }
      if (apexExit) {
        await this.audit('apex_profit_guard_exit_waiting_positive_execution', {
          id:entry.id, ticker:entry.ticker, mode:'LIVE', bidCents:bid,
          minimumPositivePriceCents:exitFloorCents, remaining:remain, reason:'profit_floor_unavailable',
        }, 'warning');
        return { closed:false, pending:false, remaining:remain, skipped:'apex_profit_guard_profit_floor_unavailable' };
      }
      await this.persistLiveExitSnapshot(entry, {
        status:'exit_pending', closeReason:decision.reason,
        peakPriceCents:decision.peakPriceCents ?? entry.peakPriceCents,
        stopPriceCents:decision.stopPriceCents ?? entry.stopPriceCents,
        updatedAtMs:Date.now(),
      });
      await this.audit('upg3_exit_waiting_positive_execution', {
        id:entry.id, ticker:entry.ticker, mode:'LIVE', bidCents:bid,
        minimumPositivePriceCents:exitFloorCents, remaining:remain,
      }, 'warning');
      return { closed:false, pending:true, remaining:remain, skipped:'upg3_profit_floor_unavailable' };
    }

    const exec = this.market.executableBid(entry.ticker, remain, infinityBreakExit ? 1 : exitFloorCents);
    if (fullPositionExit && exec && n(exec.filled) > 0 && (!exec.full || n(exec.filled) + 1e-9 < remain)) {
      const depthEvent = emergencyExit ? 'emergency_exit_waiting_full_position_depth' : atomicThunderExit ? (infinityBreakExit?'infinity_break_exit_waiting_full_position_depth':'atomic_thunder_exit_waiting_full_position_depth') : goldenEyeExit ? 'golden_eye_exit_waiting_full_position_depth' : 'athena_x1_exit_waiting_full_position_depth';
      await this.audit(depthEvent, {id:entry.id,ticker:entry.ticker,mode:'LIVE',bidCents:bid,remaining:remain,executableFilled:n(exec.filled),executableFull:Boolean(exec.full)}, 'warning');
      return { closed:false,pending:false,remaining:remain,skipped:emergencyExit?'emergency_partial_depth_no_split':atomicThunderExit?(infinityBreakExit?'infinity_break_partial_depth_no_split':'atomic_thunder_partial_depth_no_split'):goldenEyeExit?'golden_eye_partial_depth_no_split':'athena_x1_partial_depth_no_split' };
    }
    const preliminaryInfinityNet = infinityBreakExit && exec?.full
      ? n(entry.pnlCents)+(n(exec.avgCents)-n(entry.entryPriceCents))*remain-infinityBreakAllocatedEntryFee(entry,remain,s)-infinityBreakExpectedExitFee(entry,remain,n(exec.avgCents),s,exec?.consumedLevels)
      : null;
    const preliminaryInfinityTarget = infinityBreakExit ? this.atomicThunderTargetNetCents(entry,s) : null;
    if(infinityBreakExit && (!exec?.full || n(exec.filled)+1e-9<remain || n(preliminaryInfinityNet,-Infinity)+1e-9<n(preliminaryInfinityTarget))){
      this.atomicThunderStates.delete(entry.id);
      await this.audit('infinity_break_exit_window_lost',{id:entry.id,ticker:entry.ticker,mode:'LIVE',bidCents:bid,profitFloorCents:exitFloorCents,remaining:remain,targetNetCents:preliminaryInfinityTarget,executableNetCents:preliminaryInfinityNet,executableBidCents:exec?.avgCents??null,lowestConsumedCents:exec?.lowestConsumedCents??null,reason:!exec?.full?'insufficient_full_position_depth':'net_below_threshold'},'warning');
      return{closed:false,pending:false,remaining:remain,skipped:'infinity_break_revalidation_failed'};
    }
    const submitCount = fullPositionExit && exec?.full && n(exec.filled) + 1e-9 >= remain ? remain : Math.max(0, n(exec?.filled));
    if (submitCount <= 0) {
      if (atomicThunderExit) {
        await this.audit(infinityBreakExit?'infinity_break_exit_waiting_executable_book':'atomic_thunder_exit_waiting_executable_book', { id:entry.id, ticker:entry.ticker, mode:'LIVE', bidCents:bid, profitFloorCents:exitFloorCents, remaining:remain, reason:'no_executable_bid' }, 'warning');
        return { closed:false, pending:false, remaining:remain, skipped:infinityBreakExit?'infinity_break_no_executable_bid':'atomic_thunder_no_executable_bid' };
      }
      if (goldenEyeExit) {
        await this.audit('golden_eye_exit_waiting_executable_book', { id:entry.id, ticker:entry.ticker, mode:'LIVE', bidCents:bid, breakEvenPriceCents:exitFloorCents, remaining:remain, reason:'no_executable_bid' }, 'warning');
        return { closed:false, pending:false, remaining:remain, skipped:'golden_eye_no_executable_bid' };
      }
      if (x1Exit) {
        await this.audit('athena_x1_exit_waiting_capital_execution', { id:entry.id, ticker:entry.ticker, mode:'LIVE', bidCents:bid, breakEvenPriceCents:exitFloorCents, remaining:remain, reason:'no_executable_bid' }, 'warning');
        return { closed:false, pending:false, remaining:remain, skipped:'athena_x1_no_executable_bid' };
      }
      if (pri1Exit) {
        await this.audit('pri1_exit_waiting_capital_execution', { id:entry.id, ticker:entry.ticker, mode:'LIVE', bidCents:bid, breakEvenPriceCents:exitFloorCents, remaining:remain, reason:'no_executable_bid' }, 'warning');
        return { closed:false, pending:false, remaining:remain, skipped:'pri1_no_executable_bid' };
      }
      if (apexExit) {
        await this.audit('apex_profit_guard_exit_waiting_positive_execution', { id:entry.id, ticker:entry.ticker, mode:'LIVE', bidCents:bid, minimumPositivePriceCents:exitFloorCents, remaining:remain, reason:'no_executable_bid' }, 'warning');
        return { closed:false, pending:false, remaining:remain, skipped:'apex_profit_guard_no_executable_bid' };
      }
      await this.persistLiveExitSnapshot(entry, {
        status: 'exit_pending', closeReason: decision.reason,
        ...(isAthenaCapitalEntry(entry)&&decision.reason==='hard_stop_loss'&&decision.r45AthenaStopTrigger?{stopGuardState:{...entry.stopGuardState,r45AthenaStopTrigger:decision.r45AthenaStopTrigger}}:{}),
        peakPriceCents: decision.peakPriceCents ?? entry.peakPriceCents,
        stopPriceCents: decision.stopPriceCents ?? entry.stopPriceCents,
        updatedAtMs: Date.now(),
      });
      await this.audit('live_exit_no_executable_bid', { id: entry.id, ticker: entry.ticker, reason: decision.reason, bidCents: bid, remaining: remain }, 'warning');
      return { closed: false, pending: true, remaining: remain, skipped: 'no_executable_bid' };
    }

    if(x1Exit&&!this.athenaExitExecutable(entry,exec,s))
      return {closed:false,pending:false,remaining:remain,skipped:'athena_x1_minimum_net_not_met'};
    const client = this.kalshi.buildClientOrderId(this.getSettings().ownerId, entry.id, 'exit');
    // Persist the exact mutation receipt BEFORE sending. If the process dies
    // after the broker accepts the order, restart reconciliation has the one
    // client order ID it must resolve and cannot blindly duplicate the sell.
    const durableIntentAtMs=Date.now();
    const intentPatch={
      status: 'exit_pending', exitClientOrderId: client, exitOrderId:null,
      exitExecutionState:{version:'R11-EXIT-EXECUTION-RECEIPT',clientOrderId:client,orderId:null,appliedFillCount:0,appliedFeeCents:0,appliedNotionalCents:0,terminal:false,updatedAtMs:durableIntentAtMs,...(isAthenaCapitalEntry(entry)?{r44OwnedExitReceipts:athenaOwnedExitReceipts(entry),r45AthenaExitIntents:appendAthenaExitIntent(entry,client,decision,durableIntentAtMs)}:isGoldSaintCapitalEntry(entry)?{r44OwnedExitReceipts:saintOwnedExitReceipts(entry)}:{})},
      ...(isAthenaCapitalEntry(entry)&&decision.reason==='hard_stop_loss'&&decision.r45AthenaStopTrigger?{stopGuardState:{...entry.stopGuardState,r45AthenaStopTrigger:decision.r45AthenaStopTrigger}}:{}),
      closeReason: decision.reason,
      peakPriceCents: decision.peakPriceCents ?? entry.peakPriceCents,
      stopPriceCents: decision.stopPriceCents ?? entry.stopPriceCents,
      ...(infinityBreakExit?{profitGuardState:{
        version:INFINITY_BREAK.version,policyRevision:INFINITY_BREAK.policyRevision,phase:'INFINITY_BREAK_EXIT_INTENT_DURABLE',
        targetNetCents:n(decision.infinityBreakTargetNetCents,preliminaryInfinityTarget),
        executableNetCents:n(decision.infinityBreakExecutableNetCents,preliminaryInfinityNet),
        executableBidCents:n(decision.infinityBreakExecutableBidCents,exec?.avgCents),
        lowestConsumedCents:n(decision.infinityBreakLowestConsumedCents,exec?.lowestConsumedCents),
        committedAtMs:durableIntentAtMs,updatedAtMs:durableIntentAtMs,
      }}:{}),
      updatedAtMs: durableIntentAtMs,
     };
    if(!(await this.persistLiveExitSnapshot(entry,intentPatch)))
      return {closed:false,pending:true,ambiguous:true,skipped:'exit_intent_not_committed'};
    const durableExitSnapshot={...entry,...intentPatch};

    // IB1-R2 final authority boundary: after ownership proof and after the exact
    // client mutation receipt is durable, reacquire a fresh book and recompute
    // the SAME aggregate full-position net covenant used by detection. If the
    // window disappeared, clear the unsent intent and fail closed.
    let infinityRevalidation=null;
    let effectiveDecision=decision;
    if(infinityBreakExit){
      infinityRevalidation=await this.assessInfinityBreakExecution(entry,q,s,{ensureFresh:true});
      if(!infinityRevalidation?.qualifies||!Number.isFinite(Number(infinityRevalidation?.lowestConsumedCents))){
        this.atomicThunderStates.delete(entry.id);
        const lostAtMs=Date.now();
        const withdrawn=await this.persistLiveExitSnapshot(durableExitSnapshot,{status:'open',exitClientOrderId:null,closeReason:null,profitGuardState:{version:INFINITY_BREAK.version,policyRevision:INFINITY_BREAK.policyRevision,phase:'INFINITY_BREAK_WINDOW_LOST_BEFORE_SUBMIT',targetNetCents:n(infinityRevalidation?.targetNetCents,preliminaryInfinityTarget),executableNetCents:infinityRevalidation?.executableNetCents??null,executableBidCents:infinityRevalidation?.executableBidCents??null,lowestConsumedCents:infinityRevalidation?.lowestConsumedCents??null,updatedAtMs:lostAtMs},updatedAtMs:lostAtMs});
        if(!withdrawn)return {closed:false,pending:true,ambiguous:true,skipped:'exit_receipt_concurrent_change'};
        await this.audit('infinity_break_exit_window_lost',{id:entry.id,ticker:entry.ticker,mode:'LIVE',bidCents:n(infinityRevalidation?.q?.yesBid,bid),profitFloorCents:n(infinityRevalidation?.exitFloorCents,exitFloorCents),remaining:remain,targetNetCents:n(infinityRevalidation?.targetNetCents,preliminaryInfinityTarget),executableNetCents:infinityRevalidation?.executableNetCents??null,executableBidCents:infinityRevalidation?.executableBidCents??null,lowestConsumedCents:infinityRevalidation?.lowestConsumedCents??null,reason:infinityRevalidation?.reason||'revalidation_failed',stage:'immediately_before_submit'},'warning');
        return{closed:false,pending:false,remaining:remain,skipped:'infinity_break_revalidation_failed'};
      }
      effectiveDecision={...decision,
        infinityBreakTargetNetCents:n(infinityRevalidation.targetNetCents),
        infinityBreakExecutableNetCents:n(infinityRevalidation.executableNetCents),
        infinityBreakExecutableBidCents:n(infinityRevalidation.executableBidCents),
        infinityBreakLowestConsumedCents:n(infinityRevalidation.lowestConsumedCents),
        infinityBreakExpectedExitFeeCents:n(infinityRevalidation.expectedExitFeeCents),
        infinityBreakEntryFeeCents:n(infinityRevalidation.entryFeeCents),
        infinityBreakBookMs:n(infinityRevalidation.bookMs),
        infinityBreakRevalidatedAtMs:Date.now(),
      };
      const revalidationPatch={profitGuardState:{version:INFINITY_BREAK.version,policyRevision:INFINITY_BREAK.policyRevision,phase:'INFINITY_BREAK_EXIT_REVALIDATED',targetNetCents:effectiveDecision.infinityBreakTargetNetCents,executableNetCents:effectiveDecision.infinityBreakExecutableNetCents,executableBidCents:effectiveDecision.infinityBreakExecutableBidCents,lowestConsumedCents:effectiveDecision.infinityBreakLowestConsumedCents,expectedExitFeeCents:effectiveDecision.infinityBreakExpectedExitFeeCents,entryFeeCents:effectiveDecision.infinityBreakEntryFeeCents,bookMs:effectiveDecision.infinityBreakBookMs,revalidatedAtMs:effectiveDecision.infinityBreakRevalidatedAtMs,updatedAtMs:Date.now()},updatedAtMs:Date.now()};
      if(!(await this.persistLiveExitSnapshot(durableExitSnapshot,revalidationPatch)))
        return {closed:false,pending:true,ambiguous:true,skipped:'exit_receipt_concurrent_change'};
      Object.assign(durableExitSnapshot,revalidationPatch);
    }
    const submitted=durableExitSnapshot;
    // IB1-R2 uses the lowest level actually consumed by the qualifying full-book
    // sweep as the IOC limit. Other profit authorities preserve their own floors.
    const orderLimitCents = infinityBreakExit ? n(infinityRevalidation.lowestConsumedCents) : profitProtectedExit ? exitFloorCents : bid;
    const routedExchangeIndex=entry?.entryConfig?.brokerRouting?.exchangeIndex;
    const quoteExchangeIndex=q?.exchangeIndex;
    // Never truncate a malformed routed shard to a DIFFERENT account's shard.
    // The common Kalshi builder validates any supplied index exactly; a
    // missing legacy route can still use the quote's route / broker auto-route.
    const exchangeIndex = routedExchangeIndex!=null&&String(routedExchangeIndex).trim()!==''
      ? routedExchangeIndex
      : quoteExchangeIndex!=null&&String(quoteExchangeIndex).trim()!=='' ? quoteExchangeIndex : null;

    // The mutation lane can wait after the intent was saved. At dispatch,
    // prove the SAME seat and payload again, then refresh executable liquidity
    // after database / account waits. The final check is synchronous so no
    // await separates its book/net covenant from signing and sending the IOC.
    const dispatchMaximumBookAgeMs=x1Exit
      ?ATHENA_EXIT_INTELLIGENCE.maximumExecutableBookAgeMs:requiredBookAgeMs;
    let dispatchSnapshot=null;
    const sameDurableExit=current=>Boolean(current&&current.archived!==true
      &&current.status==='exit_pending'&&current.mode==='LIVE'&&!isShadowSaintEntry(current)
      &&['id','systemName','ownerId','ticker','conceptName','count','remainingCount','entryPriceCents',
        'entryFeeCents','entryOrderId','entryClientOrderId','exitFilledCount','exitFeeCents',
        'exitNotionalCents','pnlCents','exitOrderId','exitClientOrderId','closeReason']
        .every(key=>(current[key]??null)===(submitted[key]??null))
      &&authorityHash(current.entryConfig||{})===authorityHash(submitted.entryConfig||{})
      &&authorityHash(current.exitExecutionState||{})===authorityHash(submitted.exitExecutionState||{}));
    const confirmExitDispatch=()=>{
      const currentSettings=this.getSettings();
      if(!sameDurableExit(dispatchSnapshot)||currentSettings.ownerId!==submitted.ownerId
        ||currentSettings.systemName!==submitted.systemName)
        return {ok:false,reason:'exit_dispatch_durable_intent_changed'};
      const currentQ=this.market.getQuote(entry.ticker),book=this.market.getBook?.(entry.ticker);
      const now=Date.now(),bookMs=Number(book?.updatedAtMs);
      const quoteMs=Number(currentQ?.quoteAtMs??currentQ?.updatedAtMs??bookMs);
      const age=now-bookMs,quoteAge=now-quoteMs;
      if(!book||!Number.isFinite(bookMs)||bookMs<=0
        ||age < -STOP_LOSS_WATCHDOG.maximumFutureBookSkewMs||age>dispatchMaximumBookAgeMs
        ||!Number.isFinite(quoteMs)||quoteMs<=0
        ||quoteAge < -STOP_LOSS_WATCHDOG.maximumFutureBookSkewMs||quoteAge>Math.max(1000,dispatchMaximumBookAgeMs)
        ||book.sequenceValid===false||currentQ?.bookInvalid||n(currentQ?.yesBid)<=0
        ||(n(currentQ?.yesAsk)>0&&n(currentQ.yesBid)>n(currentQ.yesAsk))
        ||FINAL_STATUSES.has(String(currentQ?.status||'').toLowerCase()))
        return {ok:false,reason:'exit_dispatch_stale_or_invalid_book'};
      if(currentQ?.ticker!==entry.ticker
        ||(exchangeIndex!=null&&Number(exchangeIndex)>=0&&currentQ?.exchangeIndex!=null
          &&Number(currentQ.exchangeIndex)!==Number(exchangeIndex)))
        return {ok:false,reason:'exit_dispatch_market_route_changed'};
      const currentExec=this.market.executableBid(entry.ticker,submitCount,orderLimitCents);
      if(!currentExec?.full||n(currentExec.filled)+1e-9<submitCount||n(currentExec.avgCents)<=0)
        return {ok:false,reason:'exit_dispatch_insufficient_depth_at_original_limit'};
      if(infinityBreakExit){
        const net=n(submitted.pnlCents)+(n(currentExec.avgCents)-n(submitted.entryPriceCents))*submitCount
          -infinityBreakAllocatedEntryFee(submitted,submitCount,currentSettings)
          -infinityBreakExpectedExitFee(submitted,submitCount,n(currentExec.avgCents),currentSettings,currentExec.consumedLevels);
        if(net+1e-9<this.atomicThunderTargetNetCents(submitted,currentSettings))
          return {ok:false,reason:'exit_dispatch_infinity_net_below_threshold'};
      }else if(profitProtectedExit){
        const currentFloor=atomicThunderExit?this.atomicThunderExitFloorCents(submitted,currentSettings)
          :goldenEyeExit?this.goldenEyeBreakEvenPriceCents(submitted,currentSettings)
            :x1Exit?this.athenaExitMinimumExecutionPriceCents(submitted,currentSettings)
              :pri1Exit?this.protectedRunnerBreakEvenPriceCents(submitted,currentSettings)
                :apexExit?this.apexProfitGuardExitFloorCents(submitted,currentSettings)
                  :this.upg3ExitFloorCents(submitted,currentSettings);
        if(orderLimitCents+1e-9<currentFloor)
          return {ok:false,reason:'exit_dispatch_profit_floor_changed'};
        if(x1Exit&&!this.athenaExitExecutable(submitted,currentExec,currentSettings))
          return {ok:false,reason:'exit_dispatch_athena_x1_minimum_net_not_met'};
      }
      return {ok:true};
    };
    const r = await this.kalshi.placeOrder({ ticker: entry.ticker, action: 'sell', count: submitCount, priceCents: orderLimitCents, clientOrderId: client, exchangeIndex },{
      beforeDispatch:async()=>{
        const current=await this.db.entryById(entry.id);
        if(!sameDurableExit(current))return {ok:false,reason:'exit_dispatch_durable_intent_changed'};
        const owned=await this.liveTickerOwnershipSnapshot(current);
        if(!owned.ok)return {ok:false,reason:`exit_dispatch_ownership_${owned.reason}`};
        if(typeof this.market.ensureFreshBook!=='function'
          ||!await this.market.ensureFreshBook(entry.ticker,dispatchMaximumBookAgeMs))
          return {ok:false,reason:'exit_dispatch_fresh_book_unavailable'};
        dispatchSnapshot=await this.db.entryById(entry.id);
        return confirmExitDispatch();
      },
      confirmDispatch:confirmExitDispatch,
    });
    // A definite 4xx rejection without ANY order identity or fill is positive
    // evidence that this SELL did not execute. Holding that client ID forever
    // would disable protection, since no later broker order can resolve it.
    // Timeouts, duplicate IDs, 5xx and any possible accepted order stay pending.
    const rejectionBody=r.raw?.order||r.raw||{};
    const bodyMayHaveAccepted=Boolean(r.raw?.order||rejectionBody.accepted===true||rejectionBody.success===true
      ||rejectionBody.order_id||rejectionBody.client_order_id||n(r.remainingCount)>0
      ||!['','rejected','error','failed'].includes(String(r.status||'').toLowerCase()));
    const rejectedWithoutOrder=r.ok===false&&[400,401,403,404,422,429].includes(r.httpStatus)
      &&!bodyMayHaveAccepted;
    if((r.notSubmitted===true||rejectedWithoutOrder) && !r.orderId && !(Number(r.fillCount)>0) && r.ambiguous!==true){
      const reason=String(r.localRejectionReason||(rejectedWithoutOrder?`exit_broker_rejected_${r.httpStatus}`:'exit_not_transmitted'));
      const released=await this.persistLiveExitSnapshot(submitted,{status:'exit_pending',exitClientOrderId:null,
        exitOrderId:null,exitExecutionState:{...submitted.exitExecutionState,terminal:true,
          notSubmitted:r.notSubmitted===true,brokerRejected:rejectedWithoutOrder,reason,updatedAtMs:Date.now()},updatedAtMs:Date.now()});
      await this.audit(rejectedWithoutOrder?'live_exit_broker_rejected_without_order':'live_exit_not_transmitted',{id:entry.id,ticker:entry.ticker,
        clientOrderId:client,reason,released},'warning');
      return {closed:false,pending:true,remaining:remain,retryLater:released,
        ambiguous:!released,skipped:released?(rejectedWithoutOrder?'exit_broker_rejected':'exit_not_transmitted'):'exit_receipt_concurrent_change'};
    }
    if (n(r.fillCount)>0) {
      const verification = r.orderId && typeof this.kalshi.inspectOrderById === 'function'
        ? await this.kalshi.inspectOrderById(r.orderId, client, entry.ticker, 'ask').catch(()=>({found:false,authoritative:false,order:null}))
        : null;
      if (verification?.authoritative!==true || !verification.order) {
        // Never apply a SELL based solely on a POST receipt when the order
        // inspector is missing, incomplete, or returned conflicting evidence.
        if(!(await this.persistLiveExitSnapshot(submitted,{exitOrderId:r.orderId||null,status:'exit_pending',updatedAtMs:Date.now()})))return {closed:false,pending:true,ambiguous:true,skipped:'exit_receipt_concurrent_change'};
        await this.audit('live_exit_immediate_fill_awaiting_verification', {id:entry.id,ticker:entry.ticker,clientOrderId:client,orderId:r.orderId||null,reportedFillCount:r.fillCount,reason:verification?.reason||'authoritative_order_inspection_unavailable'}, 'warning');
        return {closed:false,pending:true,remaining:remain,ambiguous:true};
      }
      const applied = await this.applyBrokerExitTruth(submitted,effectiveDecision,verification.order,{immediateIocResponse:true});
      if ((atomicThunderExit || goldenEyeExit) && !applied.closed && applied.remaining > 0 && !applied.ambiguous) {
        if(!(await this.persistLiveExitSnapshot({...submitted,...applied.patch},{ status:'open', closeReason:null, exitClientOrderId:null, updatedAtMs:Date.now() })))return {...applied,pending:true,ambiguous:true,skipped:'exit_receipt_concurrent_change'};
        await this.audit(atomicThunderExit ? (infinityBreakExit?'infinity_break_live_partial_reopened':'atomic_thunder_live_partial_reopened') : 'golden_eye_live_partial_reopened', { id:entry.id,ticker:entry.ticker,filled:applied.filled,remaining:applied.remaining,fillPriceCents:applied.fillPriceCents }, 'warning');
        return { ...applied, pending:false, reopened:true };
      }
      return applied;
    }
    if (r.ambiguous) {
      if(!(await this.persistLiveExitSnapshot(submitted,{ exitOrderId:r.orderId||null,status:'exit_pending',updatedAtMs:submitted.updatedAtMs })))return {closed:false,pending:true,ambiguous:true,skipped:'exit_receipt_concurrent_change'};
      this.setState(entry, { ...effectiveDecision, action: 'committed_exit', guardState: 'EXIT_PENDING_RECONCILIATION' });
      return { closed: false, pending: true, remaining: remain, ambiguous: true };
    }

    if (r.status && !terminalOrder(r)) {
      if(!(await this.persistLiveExitSnapshot(submitted,{exitOrderId:r.orderId||null,status:'exit_pending',updatedAtMs:Date.now()})))return {closed:false,pending:true,ambiguous:true,skipped:'exit_receipt_concurrent_change'};
      return {closed:false,pending:true,remaining:remain,ambiguous:true};
    }
    if(!(await this.persistLiveExitSnapshot(submitted,{exitOrderId:r.orderId||null,status:'exit_pending',updatedAtMs:Date.now()})))return {closed:false,pending:true,ambiguous:true,skipped:'exit_receipt_concurrent_change'};
    await this.audit('live_exit_ioc_unfilled_awaiting_verification', { id: entry.id, ticker: entry.ticker, clientOrderId: client, orderId: r.orderId||null, reason: decision.reason });
    return { closed: false, pending: true, remaining: remain, ambiguous: true };
  }

  async _protect(entry, capability = null) {
    if(isShadowSaintEntry(entry) && capability !== SHADOW_EVALUATION){await this.audit?.("shadow_saint_broker_wall",{id:entry?.id,path:"_protect"});return {ok:false,reason:"shadow_saint_no_broker"};}
    const s = this.getSettings();
    if(this.isInfinityBreakTrade(entry))this.registerInfinityBreakFastWake(entry,s);
    if (entry.status === 'entry_pending') {
      // The ticker's cash/broker protection is governed by the account and
      // durable entry intent, not by repeatedly querying old archival orders.
      // Exact known order IDs / partial fills remain short-cadence safety
      // reads. Ambiguous no-order-ID intents receive bounded later rechecks.
      const now=Date.now(),prior=Number(this.pendingEntryInspectionAtMs.get(entry.id)||0);
      const brokerOwned=Boolean(entry.entryOrderId
        ||(entry.entryConfig?.entryFillProof?.authoritative===true
          &&Number(entry.entryConfig?.entryFillProof?.filledCount)>0));
      const age=now-Number(entry.openedAtMs||now);
      const delay=brokerOwned?2000:age<60_000?3000:15_000;
      if(now-prior<delay)return {protected:false,status:'entry_pending',skipped:'pending_broker_history_paced'};
      this.pendingEntryInspectionAtMs.set(entry.id,now);
      entry = await this.reconcilePending(entry);
      if(entry.status!=='entry_pending')this.pendingEntryInspectionAtMs.delete(entry.id);
    }
    if (!['open', 'exit_pending'].includes(entry.status)) return { protected: false, status: entry.status };

    // Receipt completion is independent of quote availability. A fully sold
    // position must not wait forever for a market book that may have finalized.
    if(entry.mode==='LIVE' && entry.status==='exit_pending' && entry.exitClientOrderId){
      if(remainingCount(entry)<=1e-9)
        return this.liveExit(entry,{action:'committed_exit',reason:entry.closeReason||'exit_pending',
          peakPriceCents:entry.peakPriceCents,stopPriceCents:entry.stopPriceCents});
      const now=Date.now();
      if(now-Number(this.livePendingExitReceiptCheckedAtMs.get(entry.id)||0)>=10_000){
        this.livePendingExitReceiptCheckedAtMs.set(entry.id,now);
        // A stale quote never suppresses verification of an already-sent SELL.
        // liveExit acquires the existing durable ticker lock, and when a client
        // receipt is present it reconciles that order only (no second SELL).
        const out=await this.liveExit(entry,{action:'committed_exit',
          reason:entry.closeReason||'exit_pending',peakPriceCents:entry.peakPriceCents,
          stopPriceCents:entry.stopPriceCents});
        if(out?.closed||out?.ambiguous)return out;
        const current=await this.db.entryById(entry.id);
        if(!current||current.status==='closed')return{closed:true,reconciledExistingExit:true};
        entry=current;
      }
    }

    const q = await this.refreshProtectionQuote(entry);
    if (!q) {
      this.setState(entry, { action: 'hold', guardState: 'MARKET_DATA_STALE' });
      return { protected: false, stale: true };
    }

    entry = await this.updateMae(entry, q);

    // Finalization cannot bypass an unresolved LIVE exit receipt. An ambiguous
    // sell may already have filled before the lifecycle event; reconcile that
    // exact client ID first so settlement accounting cannot double-count it.
    if (entry.mode === 'LIVE' && entry.exitClientOrderId && finalMarket(q)) {
      const pendingDecision = {
        action: 'committed_exit', reason: entry.closeReason || 'exit_pending',
        guardState: 'EXIT_PENDING_RECONCILIATION', stopPriceCents: entry.stopPriceCents,
        peakPriceCents: entry.peakPriceCents,
      };
      const reconciled = await this.reconcileExistingExitIntent(entry, pendingDecision);
      if (reconciled.ambiguous) {
        this.setState(entry, { ...pendingDecision, guardState: 'SETTLEMENT_PENDING_EXIT_RECONCILIATION' });
        return reconciled;
      }
      const fresh = await this.db.entryById(entry.id);
      if (!fresh || fresh.status === 'closed') return { closed: true };
      entry = fresh;
    }

    // Atomic Thunder is a cash-now profit opportunity, never a durable license
    // to chase a remainder below its fee-adjusted target. If an IOC is terminal
    // or unfilled and no broker receipt remains, reopen immediately when the
    // full-position profit covenant disappears. U-SG1 then regains the normal
    // loss path while Atomic Thunder waits for a newly confirmed profit window.
    if (entry.status === 'exit_pending' && (entry.closeReason === 'atomic_thunder_cashout' || entry.closeReason === 'infinity_break') && !entry.exitClientOrderId && !finalMarket(q)) {
      const infinityBreakPending = entry.closeReason === 'infinity_break' || this.isInfinityBreakTrade(entry);
      const atPolicy = this.atomicThunderPolicy(entry, s);
      await this.market.ensureFreshBook(entry.ticker, atPolicy.maximumBookAgeMs).catch(() => null);
      const atFloor = this.atomicThunderExitFloorCents(entry, s);
      const atQ = this.market.getQuote(entry.ticker) || q;
      const atBid = n(atQ?.yesBid);
      const atTarget = this.atomicThunderTargetNetCents(entry, s);
      const infinityAssessment=infinityBreakPending?await this.assessInfinityBreakExecution(entry,atQ,s,{ensureFresh:false}):null;
      const atBook = this.market.getBook?.(entry.ticker);
      const atBookMs = n(atBook?.updatedAtMs);
      const atBookFresh = Boolean(atBook && atBookMs > 0 && Date.now() - atBookMs <= atPolicy.maximumBookAgeMs && !atQ?.bookInvalid);
      const atExec = infinityBreakPending
        ? infinityAssessment?.exec||null
        : atBookFresh && atBid >= atFloor ? this.market.executableBid(entry.ticker, remainingCount(entry), atFloor) : null;
      const atNet = infinityBreakPending
        ? infinityAssessment?.executableNetCents??null
        : atExec?.full ? this.aggregateExecutableNetCents(entry, remainingCount(entry), n(atExec.avgCents), s) : null;
      const atWindowValid=infinityBreakPending
        ? Boolean(infinityAssessment?.qualifies)
        : Boolean(atExec?.full&&n(atExec.filled)+1e-9>=remainingCount(entry)&&n(atNet,-Infinity)+1e-9>=atTarget);
      if (!atWindowValid) {
        if(!await this.releaseProfitExitCommitment(entry,{clearOrderId:true}))return{closed:false,pending:true,ambiguous:true,skipped:'profit_release_receipt_concurrent_change'};
        entry.status = 'open';
        entry.closeReason = null;
        entry.exitOrderId = null;
        this.atomicThunderStates.delete(entry.id);
        await this.audit(infinityBreakPending?'infinity_break_exit_released_after_window':'atomic_thunder_exit_released_after_window', {
          id:entry.id, ticker:entry.ticker, concept:entry.conceptName, bidCents:atBid,
          profitFloorCents:atFloor, targetNetCents:atTarget, executableNetCents:atNet,
          executableBidCents:infinityBreakPending?infinityAssessment?.executableBidCents??null:atExec?.avgCents??null,
          lowestConsumedCents:infinityBreakPending?infinityAssessment?.lowestConsumedCents??null:atExec?.lowestConsumedCents??null,
          remaining:remainingCount(entry), executableFull:Boolean(atExec?.full),
        }, 'warning');
      }
    }

    // Golden Eye is a cash-now opportunity, not a durable permission to chase
    // price downward. If an IOC has no unresolved broker receipt and the whole
    // remainder is no longer executable at aggregate break-even, release the
    // intent immediately so U-SG1 keeps exclusive loss-domain authority.
    if (entry.status === 'exit_pending' && entry.closeReason === 'golden_eye_cashout' && !entry.exitClientOrderId && !finalMarket(q)) {
      await this.market.ensureFreshBook(entry.ticker, GOLDEN_EYE.maximumExecutionBookAgeMs).catch(() => null);
      const geFloor = this.goldenEyeBreakEvenPriceCents(entry, s);
      const geQ = this.market.getQuote(entry.ticker) || q;
      const geBid = n(geQ?.yesBid);
      const geBook = this.market.getBook?.(entry.ticker);
      const geBookMs = n(geBook?.updatedAtMs);
      const geBookFresh = Boolean(geBook && geBookMs > 0 && Date.now() - geBookMs <= GOLDEN_EYE.maximumExecutionBookAgeMs && !geQ?.bookInvalid);
      const geExec = geBookFresh && geBid >= geFloor
        ? this.market.executableBid(entry.ticker, remainingCount(entry), geFloor)
        : null;
      if (!geExec?.full || n(geExec.filled) + 1e-9 < remainingCount(entry)) {
        if(!await this.releaseProfitExitCommitment(entry))return{closed:false,pending:true,ambiguous:true,skipped:'profit_release_receipt_concurrent_change'};
        entry.status = 'open';
        entry.closeReason = null;
        await this.audit('golden_eye_exit_released_after_window', {
          id:entry.id, ticker:entry.ticker, concept:entry.conceptName, bidCents:geBid,
          breakEvenPriceCents:geFloor, remaining:remainingCount(entry), executableFull:Boolean(geExec?.full),
        }, 'warning');
      }
    }

    // ATHENA-X1 exit commitments are durable but remain strictly profit-domain
    // obligations. A partial/unfilled IOC never grants authority to sell the
    // remainder below aggregate break-even. Reopen the remainder when that
    // executable covenant disappears so U-SG1 can retain exclusive loss-domain
    // authority; the X1 commitment remains persisted and resumes on recovery.
    if (entry.status === 'exit_pending' && entry.closeReason === 'athena_x1_exit' && !entry.exitClientOrderId && !finalMarket(q)) {
      await this.market.ensureFreshBook(entry.ticker, 5000).catch(() => null);
      const x1Floor = this.athenaExitMinimumExecutionPriceCents(entry, s);
      const x1Q = this.market.getQuote(entry.ticker) || q;
      const x1Bid = n(x1Q?.yesBid);
      const x1Book = this.market.getBook?.(entry.ticker);
      const x1BookFresh = Boolean(x1Book && athenaExitBookTimestampFresh(n(x1Book.updatedAtMs)) && !x1Q?.bookInvalid);
      const x1Exec = x1BookFresh && x1Bid >= x1Floor
        ? this.market.executableBid(entry.ticker, remainingCount(entry), x1Floor)
        : null;
      if (!this.athenaExitExecutable(entry,x1Exec,s)) {
        if(!await this.releaseProfitExitCommitment(entry))return{closed:false,pending:true,ambiguous:true,skipped:'profit_release_receipt_concurrent_change'};
        entry.status = 'open';
        entry.closeReason = null;
        await this.audit('athena_x1_exit_suspended_to_stop_guard', {
          id:entry.id, ticker:entry.ticker, concept:entry.conceptName, bidCents:x1Bid,
          breakEvenPriceCents:x1Floor, remaining:remainingCount(entry), executableFull:Boolean(x1Exec?.full),
        }, 'warning');
      }
    }

    // PRI1 exit commitments are durable, but the capital covenant never gives
    // the Profit Guard permission to sell a remainder at aggregate negative
    // net. If a partial/unfilled IOC leaves no unresolved broker receipt and
    // full break-even depth has disappeared, reopen the remainder while keeping
    // the PRI1 commitment persisted. The next protection pass therefore gives
    // U-SG1 normal loss-domain authority; PRI1 resumes the committed exit as
    // soon as full non-negative executable depth returns.
    if (entry.status === 'exit_pending' && entry.closeReason === 'protected_runner_intelligence' && !entry.exitClientOrderId && !finalMarket(q)) {
      await this.market.ensureFreshBook(entry.ticker, 5000).catch(() => null);
      const priFloor = this.protectedRunnerBreakEvenPriceCents(entry, s);
      const priQ = this.market.getQuote(entry.ticker) || q;
      const priBid = n(priQ?.yesBid);
      const priBook = this.market.getBook?.(entry.ticker);
      const priBookFresh = Boolean(priBook && n(priBook.updatedAtMs) > 0 && Date.now() - n(priBook.updatedAtMs) <= 5000 && !priQ?.bookInvalid);
      const priExec = priBookFresh && priBid >= priFloor
        ? this.market.executableBid(entry.ticker, remainingCount(entry), priFloor)
        : null;
      if (!priExec?.full) {
        if(!await this.releaseProfitExitCommitment(entry))return{closed:false,pending:true,ambiguous:true,skipped:'profit_release_receipt_concurrent_change'};
        entry.status = 'open';
        entry.closeReason = null;
        await this.audit('pri1_exit_suspended_to_stop_guard', {
          id:entry.id, ticker:entry.ticker, concept:entry.conceptName, bidCents:priBid,
          breakEvenPriceCents:priFloor, remaining:remainingCount(entry), executableFull:Boolean(priExec?.full),
        }, 'warning');
      }
    }

    // APG1 uses a durable profit intent but never lets that intent become a
    // loss-domain sell. After a confirmed terminal/unfilled or partial IOC has
    // no unresolved broker client ID, temporarily reopen the remaining quantity
    // when the whole remainder can no longer be liquidated at positive net.
    // The APG1 commit stays persisted and will resume on renewed positive depth;
    // reopening also lets U-SG1 retain authority if the position collapses.
    if (entry.status === 'exit_pending' && entry.closeReason === 'apex_profit_guard' && !entry.exitClientOrderId && !finalMarket(q)) {
      await this.market.ensureFreshBook(entry.ticker, 5000).catch(() => null);
      const apexFloor = this.apexProfitGuardExitFloorCents(entry, s);
      const apexBid = n((this.market.getQuote(entry.ticker) || q)?.yesBid);
      const apexBook = this.market.getBook?.(entry.ticker);
      const apexBookFresh = Boolean(apexBook && n(apexBook.updatedAtMs) > 0 && Date.now() - n(apexBook.updatedAtMs) <= 5000 && !(this.market.getQuote(entry.ticker) || q)?.bookInvalid);
      const apexExec = apexBookFresh && apexBid >= apexFloor
        ? this.market.executableBid(entry.ticker, remainingCount(entry), apexFloor)
        : null;
      if (!apexExec?.full) {
        if(!await this.releaseProfitExitCommitment(entry))return{closed:false,pending:true,ambiguous:true,skipped:'profit_release_receipt_concurrent_change'};
        entry.status = 'open';
        entry.closeReason = null;
        await this.audit('apex_profit_guard_exit_suspended_to_stop_guard', {
          id:entry.id, ticker:entry.ticker, concept:entry.conceptName,
          bidCents:apexBid, minimumPositivePriceCents:apexFloor,
          remaining:remainingCount(entry), executableFull:Boolean(apexExec?.full),
        }, 'warning');
      }
    }

    // Once an exit is committed, a later price recovery must never silently
    // cancel it. Both SIM and LIVE continue the same durable obligation until
    // remaining quantity reaches zero or the market finalizes.
    if (entry.status === 'exit_pending' && entry.closeReason && !finalMarket(q)) {
      const committed = {
        action: 'committed_exit',
        exitPriceCents: n(q.yesBid, entry.currentPriceCents),
        liveExitPriceCents: n(q.yesBid, entry.currentPriceCents),
        reason: entry.closeReason,
        atomicThunder: entry.closeReason === 'atomic_thunder_cashout' ? ATOMIC_THUNDER.version : null,
        atomicThunderPolicyRevision: entry.closeReason === 'atomic_thunder_cashout' ? ATOMIC_THUNDER.policyRevision : null,
        goldenEye: entry.closeReason === 'golden_eye_cashout' ? GOLDEN_EYE.version : null,
        goldenEyePolicyRevision: entry.closeReason === 'golden_eye_cashout' ? GOLDEN_EYE.policyRevision : null,
        guardState: n(q.yesBid) > 0 ? 'EXIT_PENDING' : 'EXIT_PENDING_NO_BID',
        stopPriceCents: entry.stopPriceCents,
        peakPriceCents: entry.peakPriceCents,
      };
      this.setState(entry, committed);
      const out = entry.mode === 'LIVE'
        ? await this.liveExit(entry, committed)
        : await this.simulationExit(entry, committed, q);
      if (out.closed && entry.closeReason === 'hard_stop_loss') {
        const fresh = await this.db.entryById(entry.id);
        if (fresh) await this.learning.onHardStop(fresh);
      }
      return out;
    }

    let d = profitGuardDecision(entry, q, s);

    if (d.action === 'hold_ghost') {
      this.setState(entry, d);
      await this.db.updateEntry(entry.id, {
        currentPriceCents: d.currentPriceCents,
        peakPriceCents: d.peakPriceCents,
        stopPriceCents: 0,
        updatedAtMs: Date.now(),
        volume24h: q.volume24h || entry.volume24h,
      });
      return { protected: true, action: d.action };
    }
    if (d.action === 'close_ghost') {
      this.setState(entry, d);
      await this.db.updateEntry(entry.id, {
        status: 'closed', remainingCount: 0,
        exitPriceCents: entry.entryPriceCents, currentPriceCents: entry.entryPriceCents,
        pnlCents: 0, closeReason: 'ghost_signal',
        closedAtMs: Date.now(), updatedAtMs: Date.now(),
      });
      return { closed: true, action: d.action };
    }
    if (d.action === 'settlement') {
      this.setState(entry, d);
      return this.closeAtSettlement(entry, d);
    }

    // U-PG3 commits are durable even across a crash/restart that happens in
    // the narrow interval after the profit decision is persisted but before
    // the exit path has marked the row exit_pending. Settlement still wins,
    // but no later Stop Guard state or price recovery may cancel this sell.
    // Legacy U-PG1/U-PG2 commits are also honored exactly once after deployment
    // so an upgrade cannot silently cancel an already-committed liquidation.
    const persistedProfitCommit = ultimateProfitGuardState(entry);
    if (isCommittedUltimateProfitGuardPhase(persistedProfitCommit?.phase)) {
      const committed = {
        ...this.ultimateProfitGuardTelemetry(persistedProfitCommit, n(q?.yesBid)),
        action:'committed_exit',
        exitPriceCents:n(q?.yesBid, entry.currentPriceCents),
        liveExitPriceCents:n(q?.yesBid, entry.currentPriceCents),
        reason:'ultimate_profit_guard',
        guardState:String(persistedProfitCommit.phase || '').includes('UPG1') ? 'UPG1_EXIT_COMMITTED' : String(persistedProfitCommit.phase || '').includes('UPG2') ? 'UPG2_EXIT_COMMITTED' : 'UPG3_EXIT_COMMITTED',
        stopPriceCents:n(persistedProfitCommit.dangerLineCents, entry.stopPriceCents),
        peakPriceCents:Math.max(n(entry.peakPriceCents, entry.entryPriceCents), n(persistedProfitCommit.peakExecutableBidCents)),
      };
      this.setState(entry, committed);
      return entry.mode === 'LIVE'
        ? this.liveExit(entry, committed)
        : this.simulationExit(entry, committed, q);
    }

    const stopGuardFirst = await this.handleUltimateStopGuard(entry, q, s, d);
    if (stopGuardFirst.handled) return stopGuardFirst.result;
    if (stopGuardFirst.cleared) d = profitGuardDecision(entry, q, s);
    if (d.action === 'hard_stop') {
      if(isFrozenAuroraEntry(entry)){
        const coffin=entry?.entryConfig?.freezingCoffin;
        const coffinActive=!recoveryOwnsIndependentAurora(entry)&&coffin?.frozen===true&&coffin?.enabled===true;
        const danger=coffinActive?n(coffin.dangerPriceCents,entry.stopPriceCents):n(entry?.entryConfig?.aurora?.dangerPriceCents,entry.stopPriceCents);
        const verification=await this.verifyFrozenAuroraTouch(entry,q,danger);
        if(!verification.confirmed){
          await this.audit('aurora_direct_hard_stop_blocked_without_verified_touch',{id:entry.id,ticker:entry.ticker,concept:entry.conceptName,dangerLineCents:verification.dangerLineCents,bidCents:verification.bidCents,executableBidCents:verification.executableBidCents,reason:verification.reason},'warning');
          return {protected:true,action:'aurora_touch_unverified_hold'};
        }
        if(isAthenaCapitalEntry(entry))d={...d,r45AthenaStopTrigger:athenaStopTrigger(entry,verification)};
      }
      // Defensive fail-safe only: every ordinary hard-stop touch is intercepted
      // by U-SG1 above. If a future incompatible decision bypasses U-SG1, retain
      // the original immediate liquidation behavior rather than fail open.
      this.setState(entry, d);
      const out = entry.mode === 'LIVE' ? await this.liveExit(entry, d) : await this.simulationExit(entry, d, q);
      if (out.closed) {
        const fresh = await this.db.entryById(entry.id);
        if (fresh) await this.learning.onHardStop(fresh);
      }
      return out;
    }

    // R45 Atomic Thunder owns the individual profit domain for new Aurora-protected
    // Execution Attacks. Loss protection and settlement have already run above. While
    // Atomic Thunder is enabled for the frozen entry, Golden Eye and all legacy
    // profit authorities are research-only for this Hunter and cannot race the
    // first independently confirmed full-position net-profit harvest.
    if ((this.isInfinityBreakTrade(entry) || this.isAtomicThunderTrade(entry)) && this.atomicThunderPolicy(entry, s).enabled) {
      const at = await this.evaluateAtomicThunder(entry, q, s);
      const atQ = at?.q || q;
      if (at?.triggered) {
        const meta = this.atomicThunderTelemetry(entry, at);
        const pd = {
          ...d, ...meta,
          action:this.isInfinityBreakTrade(entry)?'infinity_break':'atomic_thunder_cashout', reason:this.isInfinityBreakTrade(entry)?'infinity_break':'atomic_thunder_cashout',
          guardState:this.isInfinityBreakTrade(entry)?'INFINITY_BREAK_EXIT':'ATOMIC_THUNDER_EXIT',
          exitPriceCents:n(atQ?.yesBid, entry.currentPriceCents),
          liveExitPriceCents:n(atQ?.yesBid, entry.currentPriceCents),
          ...(this.isInfinityBreakTrade(entry)?{infinityBreak:INFINITY_BREAK.version,infinityBreakPolicyRevision:INFINITY_BREAK.policyRevision}:{atomicThunder:ATOMIC_THUNDER.version,atomicThunderPolicyRevision:ATOMIC_THUNDER.policyRevision}),
          stopPriceCents:n(d.hardStopCents,d.stopPriceCents),
          peakPriceCents:Math.max(n(entry.peakPriceCents,entry.entryPriceCents),n(atQ?.yesBid)),
        };
        this.setState(entry,pd);
        await this.audit(this.isInfinityBreakTrade(entry)?'infinity_break_committed':'atomic_thunder_harvest_committed', {
          id:entry.id,ticker:entry.ticker,concept:entry.conceptName,sourceFeeder:entry.sourceFeeder||null,
          executableNetCents:n(at.executableNetCents),targetNetCents:n(at.targetNetCents),
          executableBidCents:n(at.executableBidCents),profitFloorCents:n(at.exitFloorCents),
          lowestConsumedCents:Number.isFinite(Number(at.lowestConsumedCents))?n(at.lowestConsumedCents):null,
          expectedExitFeeCents:Number.isFinite(Number(at.expectedExitFeeCents))?n(at.expectedExitFeeCents):null,
          entryFeeCents:Number.isFinite(Number(at.entryFeeCents))?n(at.entryFeeCents):null,bookMs:n(at.bookMs),
          confirmations:n(at.confirmations),requiredFreshConfirmations:n(at.policy?.requiredFreshConfirmations),
          fullPositionOnly:true,lossAuthority:this.isInfinityBreakTrade(entry)?INFINITY_BREAK.lossAuthority:ATOMIC_THUNDER.lossAuthority,
        });
        const out = entry.mode === 'LIVE' ? await this.liveExit(entry,pd) : await this.simulationExit(entry,pd,atQ);
        if (!out.closed && !out.pending) this.atomicThunderStates.delete(entry.id);
        return out;
      }
      const meta = this.atomicThunderTelemetry(entry,at);
      const hold = {
        ...d,...meta,action:'hold',guardState:meta.atomicThunderState,
        stopPriceCents:n(d.hardStopCents,d.stopPriceCents),
      };
      this.setState(entry,hold);
      await this.db.updateEntry(entry.id,{
        currentPriceCents:n(atQ?.yesBid,entry.currentPriceCents),
        peakPriceCents:Math.max(n(entry.peakPriceCents,entry.entryPriceCents),n(atQ?.yesBid)),
        stopPriceCents:n(d.hardStopCents,d.stopPriceCents),
        updatedAtMs:Date.now(),volume24h:atQ?.volume24h||entry.volume24h,
      });
      return { protected:true, action:'hold', profitAuthority:this.isInfinityBreakTrade(entry)?INFINITY_BREAK.version:ATOMIC_THUNDER.version, ...(this.isInfinityBreakTrade(entry)?{infinityBreak:meta}:{atomicThunder:meta}) };
    }

    // R37 Golden Eye owns the profit domain for new R37 Hunters at the
    // portfolio level. Per-position protection intentionally does not run any
    // trailing/forecast profit exit here: settlement and U-SG1 have already
    // executed above, while Golden Eye watches the aggregate cash-now signal
    // independently from the quote event loop. This prevents ATHENA-X1/APG1/
    // U-PG3 from racing the global Golden Eye cashout on new R37 positions.
    if (this.isGoldenEyeTrade(entry)) {
      const gd = {
        ...d, action:'hold', guardState:'GOLDEN_EYE_PORTFOLIO_GUARD',
        goldenEye:GOLDEN_EYE.version, goldenEyePolicyRevision:GOLDEN_EYE.policyRevision,
        stopPriceCents:n(d.hardStopCents,d.stopPriceCents),
      };
      this.setState(entry,gd);
      await this.db.updateEntry(entry.id,{
        currentPriceCents:n(q.yesBid,entry.currentPriceCents),
        peakPriceCents:Math.max(n(entry.peakPriceCents,entry.entryPriceCents),n(q.yesBid)),
        stopPriceCents:n(d.hardStopCents,d.stopPriceCents),
        updatedAtMs:Date.now(),volume24h:q.volume24h||entry.volume24h,
      });
      return { protected:true, action:'hold', profitAuthority:GOLDEN_EYE.version };
    }

    // R36 ATHENA-X1 is the sole profit authority for new R36 Hunters whose
    // immutable creation snapshot freezes profitAuthority=ATHENA-X1. Athena B1
    // remains entry-only and untouched. U-SG1 has already run above, so X1 can
    // reason about 100% of a profitable position without ever acquiring loss-
    // domain authority or bypassing settlement/execution safeguards.
    if (this.isAthenaExitTrade(entry)) {
      const x1 = await this.evaluateAthenaExit(entry, q, s);
      const x1Quote = x1?.q || q;
      d = profitGuardDecision(entry, x1Quote, s);
      if (d.action === 'settlement') {
        this.setState(entry, d);
        return this.closeAtSettlement(entry, d);
      }
      const stopGuardX1 = await this.handleUltimateStopGuard(entry, x1Quote, s, d);
      if (stopGuardX1.handled) return stopGuardX1.result;
      if (stopGuardX1.cleared) d = profitGuardDecision(entry, x1Quote, s);
      if (d.action === 'hard_stop') {
        this.setState(entry, d);
        const out = entry.mode === 'LIVE' ? await this.liveExit(entry, d) : await this.simulationExit(entry, d, x1Quote);
        if (out.closed) {
          const fresh = await this.db.entryById(entry.id);
          if (fresh) await this.learning.onHardStop(fresh);
        }
        return out;
      }
      if(x1?.policyMismatch){
        const mismatchDecision={...d,action:'hold',guardState:'ATHENA_X1_POLICY_REVISION_MISMATCH_HOLD',stopPriceCents:n(d.hardStopCents,d.stopPriceCents)};
        this.setState(entry,mismatchDecision);
        await this.db.updateEntry(entry.id,{currentPriceCents:n(x1Quote?.yesBid,entry.currentPriceCents),updatedAtMs:Date.now()});
        return {protected:true,action:'athena_x1_policy_revision_mismatch_hold',policyMismatch:true};
      }

      const x1Meta = x1?.state ? athenaExitTelemetry(x1.state) : {};
      if (x1?.committed) {
        const xd = {
          ...d, ...x1Meta, action:'athena_x1_exit',
          exitPriceCents:n(x1Quote?.yesBid, entry.currentPriceCents),
          liveExitPriceCents:n(x1Quote?.yesBid, entry.currentPriceCents),
          reason:'athena_x1_exit',
          guardState:x1.executable ? 'ATHENA_X1_EXIT' : 'ATHENA_X1_EXIT_COMMITTED_WAITING_CAPITAL_DEPTH',
          stopPriceCents:n(d.hardStopCents, d.stopPriceCents),
          peakPriceCents:Math.max(n(entry.peakPriceCents, entry.entryPriceCents), n(x1.state?.peakExecutableBidCents)),
        };
        this.setState(entry, xd);
        if (!x1.executable) {
          await this.audit('athena_x1_exit_suspended_to_stop_guard', {
            id:entry.id,ticker:entry.ticker,concept:entry.conceptName,
            bidCents:n(x1Quote?.yesBid),breakEvenPriceCents:n(x1.breakEvenPriceCents),
            remaining:remainingCount(entry),reason:'committed_profit_exit_below_frozen_minimum_or_depth',
          }, 'warning');
          return { protected:true, action:'athena_x1_wait', pending:false, skipped:'waiting_for_frozen_minimum_full_depth' };
        }
        return entry.mode === 'LIVE' ? this.liveExit(entry, xd) : this.simulationExit(entry, xd, x1Quote);
      }

      const displayDecision={
        ...d,...x1Meta,
        guardState:x1?.state?.phase||d.guardState||'ATHENA_X1_TRACKING',
        stopPriceCents:n(d.hardStopCents,d.stopPriceCents),
        peakPriceCents:Math.max(n(d.peakPriceCents,entry.entryPriceCents),n(x1?.state?.peakExecutableBidCents)),
      };
      this.setState(entry,displayDecision);
      if(d.action==='hold'){
        await this.db.updateEntry(entry.id,{
          currentPriceCents:displayDecision.currentPriceCents??(n(x1Quote.yesBid)>0?x1Quote.yesBid:entry.currentPriceCents),
          peakPriceCents:displayDecision.peakPriceCents??entry.peakPriceCents,
          stopPriceCents:n(d.hardStopCents,d.stopPriceCents),updatedAtMs:Date.now(),volume24h:x1Quote.volume24h||entry.volume24h,
        });
      }
      return { protected:true, action:d.action, profitAuthority:ATHENA_EXIT_INTELLIGENCE.version };
    }

    // PRI1 is the sole profit authority for Hunters whose creation-time
    // entryConfig froze profitAuthority=PRI1. New R33 Hunters additionally
    // freeze policyRevision=PRI1-R2; R32 PRI1-R1 positions retain their exact
    // legacy creation-time behavior, while R30/R31 positions retain APG1/U-PG3.
    // U-SG1 is always evaluated first and remains the exclusive loss authority.
    if (this.isProtectedRunnerTrade(entry)) {
      const pri = await this.evaluateProtectedRunner(entry, q, s);
      const priQuote = pri?.q || q;
      d = profitGuardDecision(entry, priQuote, s);
      if (d.action === 'settlement') {
        this.setState(entry, d);
        return this.closeAtSettlement(entry, d);
      }
      const stopGuardPri = await this.handleUltimateStopGuard(entry, priQuote, s, d);
      if (stopGuardPri.handled) return stopGuardPri.result;
      if (stopGuardPri.cleared) d = profitGuardDecision(entry, priQuote, s);
      if (d.action === 'hard_stop') {
        this.setState(entry, d);
        const out = entry.mode === 'LIVE' ? await this.liveExit(entry, d) : await this.simulationExit(entry, d, priQuote);
        if (out.closed) {
          const fresh = await this.db.entryById(entry.id);
          if (fresh) await this.learning.onHardStop(fresh);
        }
        return out;
      }

      const priMeta = pri?.armed
        ? this.protectedRunnerTelemetry(pri.state, pri.executableBidCents, pri.executableNetCents, pri.executableFull)
        : {};
      if (pri?.triggered) {
        const pd = {
          ...d, ...priMeta, action:'protected_runner_intelligence',
          exitPriceCents:n(priQuote?.yesBid, entry.currentPriceCents),
          liveExitPriceCents:n(priQuote?.yesBid, entry.currentPriceCents),
          reason:'protected_runner_intelligence',
          guardState:pri.executable ? 'PRI1_EXIT' : 'PRI1_EXIT_COMMITTED_WAITING_CAPITAL_DEPTH',
          stopPriceCents:n(d.hardStopCents, d.stopPriceCents),
          peakPriceCents:Math.max(n(entry.peakPriceCents, entry.entryPriceCents), n(pri.state?.peakExecutableBidCents)),
        };
        this.setState(entry, pd);
        if (!pri.executable) {
          return { protected:true, action:'protected_runner_wait', pending:false, skipped:'waiting_for_frozen_minimum_full_depth' };
        }
        return entry.mode === 'LIVE' ? this.liveExit(entry, pd) : this.simulationExit(entry, pd, priQuote);
      }

      const displayDecision = {
        ...d, ...priMeta,
        guardState:pri?.state?.phase || d.guardState || 'PROTECTED',
        stopPriceCents:n(d.hardStopCents, d.stopPriceCents),
        peakPriceCents:Math.max(n(d.peakPriceCents, entry.entryPriceCents), n(pri?.state?.peakExecutableBidCents)),
      };
      this.setState(entry, displayDecision);
      if (d.action === 'hold') {
        await this.db.updateEntry(entry.id, {
          currentPriceCents:displayDecision.currentPriceCents ?? (n(priQuote.yesBid) > 0 ? priQuote.yesBid : entry.currentPriceCents),
          peakPriceCents:displayDecision.peakPriceCents ?? entry.peakPriceCents,
          stopPriceCents:n(d.hardStopCents, d.stopPriceCents),
          updatedAtMs:Date.now(), volume24h:priQuote.volume24h || entry.volume24h,
        });
        return { protected:true, action:d.action, profitAuthority:PROTECTED_RUNNER_INTELLIGENCE.version };
      }
      return { protected:true, action:d.action, profitAuthority:PROTECTED_RUNNER_INTELLIGENCE.version };
    }

    // R30 APG1 adds a fee-aware, full-depth executable 2c high-water capture lane.
    // It is deliberately evaluated after U-SG1 so profit capture can never
    // supersede the stop/loss domain, and before U-PG3 so a meaningful
    // executable peak can be protected without waiting for U-PG3's much
    // wider 11c structural breathing room. APG1 and U-PG3 persist independently.
    const apex = await this.evaluateApexProfitGuard(entry, q, s);
    const apexQuote = apex?.q || q;
    d = profitGuardDecision(entry, apexQuote, s);
    if (d.action === 'settlement') {
      this.setState(entry, d);
      return this.closeAtSettlement(entry, d);
    }
    const stopGuardApex = await this.handleUltimateStopGuard(entry, apexQuote, s, d);
    if (stopGuardApex.handled) return stopGuardApex.result;
    if (stopGuardApex.cleared) d = profitGuardDecision(entry, apexQuote, s);
    if (d.action === 'hard_stop') {
      this.setState(entry, d);
      const out = entry.mode === 'LIVE' ? await this.liveExit(entry, d) : await this.simulationExit(entry, d, apexQuote);
      if (out.closed) {
        const fresh = await this.db.entryById(entry.id);
        if (fresh) await this.learning.onHardStop(fresh);
      }
      return out;
    }

    const apexMeta = apex?.armed
      ? this.apexProfitGuardTelemetry(apex.state, apex.executableBidCents, apex.executableFull)
      : {};
    if (apex?.triggered) {
      const pd = {
        ...d,
        ...apexMeta,
        action:'apex_profit_guard',
        exitPriceCents:n(apexQuote?.yesBid, entry.currentPriceCents),
        liveExitPriceCents:n(apexQuote?.yesBid, entry.currentPriceCents),
        reason:'apex_profit_guard',
        guardState:apex.executable ? 'APG1_EXIT' : 'APG1_EXIT_COMMITTED_WAITING_POSITIVE_DEPTH',
        stopPriceCents:entry.stopPriceCents,
        peakPriceCents:Math.max(n(entry.peakPriceCents, entry.entryPriceCents), n(apex.state?.peakExecutableBidCents)),
      };
      this.setState(entry, pd);
      if (!apex.executable) {
        return { protected:true, action:'apex_profit_guard_wait', pending:false, skipped:'waiting_for_full_positive_depth' };
      }
      return entry.mode === 'LIVE' ? this.liveExit(entry, pd) : this.simulationExit(entry, pd, apexQuote);
    }

    // R19 U-PG3 remains the wide fallback: it may harvest only while
    // the full remaining position can still realize positive net profit. The
    // executable peak must first fund the complete configured 7c giveback plus
    // 4c recovery buffer above that floor. Economic break-even is telemetry
    // only. If positive-profit execution disappears, U-PG3 suspends and U-SG1
    // remains the sole loss-domain authority.
    const upg = await this.evaluateUltimateProfitGuard(entry, q, s);
    const decisionQuote = upg?.q || q;
    d = profitGuardDecision(entry, decisionQuote, s);
    if (d.action === 'settlement') {
      this.setState(entry, d);
      return this.closeAtSettlement(entry, d);
    }
    const stopGuardFresh = await this.handleUltimateStopGuard(entry, decisionQuote, s, d);
    if (stopGuardFresh.handled) return stopGuardFresh.result;
    if (stopGuardFresh.cleared) d = profitGuardDecision(entry, decisionQuote, s);
    if (d.action === 'hard_stop') {
      this.setState(entry, d);
      const out = entry.mode === 'LIVE' ? await this.liveExit(entry, d) : await this.simulationExit(entry, d, decisionQuote);
      if (out.closed) {
        const fresh = await this.db.entryById(entry.id);
        if (fresh) await this.learning.onHardStop(fresh);
      }
      return out;
    }

    const upgMeta = upg?.armed ? this.ultimateProfitGuardTelemetry(upg.state, upg.executableBidCents) : {};
    if (upg?.triggered) {
      const committedState = {
        ...(upg.state || {}),
        phase:'UPG3_EXIT_COMMITTED',
        exitCommittedAtMs:Date.now(),
        exitExecutableBidCents:n(upg.executableBidCents, n(decisionQuote?.yesBid)),
        updatedAtMs:Date.now(),
      };
      await this.db.updateEntry(entry.id, { profitGuardState:committedState, updatedAtMs:Date.now() });
      entry.profitGuardState = committedState;
      const pd = {
        ...d,
        ...apexMeta,
        ...upgMeta,
        action:'ultimate_profit_guard',
        exitPriceCents:n(decisionQuote?.yesBid),
        liveExitPriceCents:n(decisionQuote?.yesBid),
        reason:'ultimate_profit_guard',
        guardState:'UPG3_EXIT',
        stopPriceCents:n(committedState.dangerLineCents, entry.stopPriceCents),
        peakPriceCents:Math.max(n(entry.peakPriceCents, entry.entryPriceCents), n(committedState.peakExecutableBidCents)),
      };
      this.setState(entry, pd);
      await this.audit('upg3_exit_committed', {
        id:entry.id, ticker:entry.ticker, concept:entry.conceptName,
        executableBidCents:n(upg.executableBidCents, n(decisionQuote?.yesBid)),
        peakExecutableBidCents:n(committedState.peakExecutableBidCents),
        dangerLineCents:n(committedState.dangerLineCents),
        structuralLineCents:n(committedState.structuralLineCents),
        minimumPositivePriceCents:n(committedState.minimumPositivePriceCents),
        economicBreakEvenPriceCents:n(committedState.economicBreakEvenPriceCents),
        headroomArmPriceCents:n(committedState.headroomArmPriceCents),
        failureConfirmations:n(committedState.failureConfirmations),
        requiredFailureConfirmations:n(committedState.requiredFailureConfirmations),
        immediateGapThrough:Boolean(upg.immediateGapThrough),
        profitFloorLost:Boolean(upg.profitFloorLost),
      });
      return entry.mode === 'LIVE' ? this.liveExit(entry, pd) : this.simulationExit(entry, pd, decisionQuote);
    }

    const displayDecision = upg?.armed && d.action === 'hold'
      ? {
          ...d,
          ...apexMeta,
          ...upgMeta,
          guardState:upg.guardState || upg.state?.phase || 'UPG3_ARMED',
          stopPriceCents:upg.state?.phase === 'UPG3_PROFIT_FLOOR_LOST' ? n(d.hardStopCents, d.stopPriceCents) : n(upg.state?.dangerLineCents, d.stopPriceCents),
          peakPriceCents:Math.max(n(d.peakPriceCents, entry.entryPriceCents), n(upg.state?.peakExecutableBidCents)),
        }
      : { ...d, ...apexMeta };
    this.setState(entry, displayDecision);
    if (d.action === 'hold') {
      await this.db.updateEntry(entry.id, {
        currentPriceCents: displayDecision.currentPriceCents ?? (n(decisionQuote.yesBid) > 0 ? decisionQuote.yesBid : entry.currentPriceCents),
        peakPriceCents: displayDecision.peakPriceCents ?? entry.peakPriceCents,
        stopPriceCents: displayDecision.stopPriceCents ?? entry.stopPriceCents,
        updatedAtMs: Date.now(), volume24h: decisionQuote.volume24h || entry.volume24h,
      });
      return { protected: true, action: d.action };
    }

  }

  protect(entry) {
    return this.withEntryLock(entry.id, async () => {
      // The paged scanner and quote lane may hold different old copies of this
      // row. The lock prevents overlap, but only a read inside its owned turn
      // prevents a completed guard/receipt update from being overwritten later.
      // Retain the original public shadow wall; virtual evaluation uses its
      // separate private capability and never enters this native reader.
      if(isShadowSaintEntry(entry))return this._protect(entry);
      if(typeof this.db?.entryById!=='function')throw new Error('protection_authority_reader_unavailable');
      const current=await this.db.entryById(entry.id);
      if(!current)return {protected:false,status:'missing',skipped:'protection_entry_missing'};
      if(isShadowSaintEntry(current))return this._protect(current);
      if(current.archived===true)return {protected:false,status:current.status,skipped:'protection_entry_archived'};
      // Exposure may outlive a settings mode/owner change. Compare its original
      // selector identity, not current settings; quantities, receipts and guard
      // state must come from the new row and are deliberately not compared.
      if(['id','systemName','ownerId','ticker','mode','conceptName','openedAtMs'].some(key=>current[key]!==entry[key]))
        return {protected:false,status:current.status,skipped:'protection_entry_identity_changed'};
      if(!['open','entry_pending','exit_pending','pending_recovery'].includes(current.status))
        return {protected:false,status:current.status,skipped:'protection_entry_inactive'};
      return this._protect(current);
    });
  }

  async protectTicker(ticker) {
    const s=this.getSettings();
    // A quote owns at most three entry turns on this ticker. Start selectors in
    // their existing page order; each turn still acquires its own entry lock
    // and fresh native row, while LIVE mutations retain the ticker lock.
    // The separate full/reference traversals keep their original serial order.
    // A row-local exception must not abandon unrelated funded siblings or
    // subsequent selector pages. Preserve the original bounded workers, locks
    // and fresh reads; surface the first failure after the finite pass. A
    // failed selector-page read still aborts (no invented inventory).
    let failed=false,firstError;
    const protectPage=async entries=>{
      let next=0,count=0;
      const worker=async()=>{
        while(next<entries.length){
          const entry=entries[next++];
          try{await this.protect(entry);count++;}
          catch(error){if(!failed){failed=true;firstError=error;}}
        }
      };
      // Drain every started turn before releasing the quote queue slot.
      await Promise.all([worker(),worker(),worker()]);
      return count;
    };
    if(typeof this.db.openProtectionIndex==='function'&&typeof this.db.openProtectionPages==='function'){
      const index=await this.db.openProtectionIndex(s.systemName,{ticker,identityOnly:true});let count=0;
      const pages=typeof this.db.openProtectionSelectorPages==='function'&&typeof this.db.entryById==='function'
        ?this.db.openProtectionSelectorPages(s.systemName,index):this.db.openProtectionPages(s.systemName,index);
      for await(const page of pages)count+=await protectPage(page);
      if(failed)throw firstError;
      return count;
    }
    const entries=typeof this.db.openHunterEntriesByTicker==='function'
      ?await this.db.openHunterEntriesByTicker(s.systemName,ticker)
      :(await this.db.openEntriesByTicker(s.systemName,ticker)).filter(e=>PORTFOLIO_CONCEPTS.has(e.conceptName));
    await protectPage(entries);
    if(failed)throw firstError;
    return entries.length;
  }

  async emergencyExit(entry, q = null) {
    if(isShadowSaintEntry(entry)){await this.audit?.("shadow_saint_broker_wall",{id:entry?.id,path:"emergencyExit"});return {ok:false,reason:"shadow_saint_no_broker"};}
    return this.withEntryLockQueued(entry.id, async () => {
      const settings=this.getSettings();
      let current=typeof this.db.entryById==='function' ? await this.db.entryById(entry.id) : entry;
      current=current||entry;
      if(!current||FEEDER_CONCEPTS.has(current.conceptName))return{closed:false,skipped:'not_real_hunter'};
      if(String(current.systemName||'')!==String(settings.systemName||'')||String(current.ownerId||'')!==String(settings.ownerId||'')){
        await this.audit('emergency_exit_owner_mismatch',{id:current.id,ticker:current.ticker,entrySystemName:current.systemName,entryOwnerId:current.ownerId,runtimeSystemName:settings.systemName,runtimeOwnerId:settings.ownerId},'error');
        return{closed:false,skipped:'owner_mismatch'};
      }
      if(current.status==='entry_pending'){
        current=await this.reconcilePending(current);
        if(current.status==='entry_pending')return{closed:false,pending:true,skipped:'entry_pending_reconciliation'};
      }
      if(['closed','rejected'].includes(String(current.status)))return{closed:current.status==='closed',skipped:'position_not_open',status:current.status};
      if(!['open','exit_pending'].includes(String(current.status)))return{closed:false,skipped:'position_not_actionable',status:current.status};

      // Never stack a second broker SELL on top of an unresolved mutation. The
      // operator command has highest non-settlement precedence, but ownership
      // safety requires resolving the exact outstanding client order first.
      if(current.mode==='LIVE'&&current.exitClientOrderId){
        const prior={action:'committed_exit',reason:current.closeReason||'exit_pending',guardState:'EXIT_PENDING_RECONCILIATION',stopPriceCents:current.stopPriceCents,peakPriceCents:current.peakPriceCents};
        const reconciled=await this.reconcileExistingExitIntent(current,prior);
        if(reconciled?.ambiguous)return{...reconciled,pending:true,skipped:'existing_exit_reconciliation'};
        const fresh=await this.db.entryById(current.id);
        if(!fresh||fresh.status==='closed')return{closed:true,reconciledExistingExit:true};
        current=fresh;
      }

      let quote=q;
      if(!quote||this.market.quoteAgeMs(current.ticker)>5000||n(quote.yesBid)<=0||quote.bookInvalid){
        quote=await this.market.refreshTicker(current.ticker).catch(()=>null);
      }
      if(!quote||finalMarket(quote))return{closed:false,skipped:finalMarket(quote)?'market_finality_has_priority':'market_data_unavailable'};
      if(n(quote.yesBid)<=0||quote.bookInvalid)return{closed:false,skipped:'no_valid_bid'};
      await this.market.ensureFreshBook(current.ticker,5000).catch(()=>null);
      quote=this.market.getQuote(current.ticker)||quote;
      const book=this.market.getBook?.(current.ticker);
      const bookAge=this.market.bookAgeMs?.(current.ticker)??Infinity;
      if(!book||bookAge>5000||quote?.bookInvalid)return{closed:false,skipped:'stale_or_invalid_book'};
      const remain=remainingCount(current);
      if(!(remain>0))return{closed:false,skipped:'no_remaining_quantity'};
      const exec=this.market.executableBid(current.ticker,remain);
      if(!exec||!exec.full||n(exec.filled)+1e-9<remain){
        await this.audit('emergency_exit_waiting_full_position_depth',{id:current.id,ticker:current.ticker,concept:current.conceptName,remaining:remain,executableFilled:n(exec?.filled),executableFull:Boolean(exec?.full)},'warning');
        return{closed:false,pending:false,skipped:'emergency_partial_depth_no_split',remaining:remain,executableFilled:n(exec?.filled)};
      }
      const decision={
        action:'emergency_exit',reason:'emergency_exit',guardState:'EMERGENCY_EXIT_COMMITTED',
        exitPriceCents:n(quote.yesBid),liveExitPriceCents:n(quote.yesBid),
        stopPriceCents:current.stopPriceCents,peakPriceCents:Math.max(n(current.peakPriceCents,current.entryPriceCents),n(quote.yesBid)),
      };
      await this.audit('emergency_exit_requested',{id:current.id,ticker:current.ticker,concept:current.conceptName,mode:current.mode,remaining:remain,executableBidCents:n(exec.avgCents,quote.yesBid),bookAgeMs:bookAge});
      this.setState(current,decision);
      const out=current.mode==='LIVE'?await this.liveExit(current,decision):await this.simulationExit(current,decision,quote);
      await this.audit(out.closed?'emergency_exit_completed':'emergency_exit_not_completed',{id:current.id,ticker:current.ticker,concept:current.conceptName,mode:current.mode,closed:Boolean(out.closed),pending:Boolean(out.pending),skipped:out.skipped||null,remaining:out.remaining??null},out.closed?'info':'warning');
      return{...out,pending:Boolean(out.pending)};
    });
  }

  async manualCashout(entry, q, { reason = 'manual_cashout' } = {}) {
    if(isShadowSaintEntry(entry)){await this.audit?.("shadow_saint_broker_wall",{id:entry?.id,path:"manualCashout"});return {ok:false,reason:"shadow_saint_no_broker"};}
    return this.withEntryLockQueued(entry.id, async () => {
      const exitReason = reason === 'golden_eye_cashout' ? 'golden_eye_cashout' : 'manual_cashout';
      const goldenEyeExit = exitReason === 'golden_eye_cashout';
      if (goldenEyeExit && (this.isInfinityBreakTrade(entry)||this.isAtomicThunderTrade(entry)) && this.atomicThunderPolicy(entry, this.getSettings()).enabled) {
        const infinityBreakPriority=this.isInfinityBreakTrade(entry);
        await this.audit(infinityBreakPriority?'golden_eye_cashout_skipped_infinity_break_priority':'golden_eye_cashout_skipped_atomic_thunder_priority', { id:entry.id,ticker:entry.ticker,concept:entry.conceptName,...(infinityBreakPriority?{infinityBreak:INFINITY_BREAK.version}:{atomicThunder:ATOMIC_THUNDER.version}) });
        return { closed:false, skipped:infinityBreakPriority?'infinity_break_has_priority':'atomic_thunder_has_priority' };
      }
      const maximumBookAgeMs = goldenEyeExit ? GOLDEN_EYE.maximumExecutionBookAgeMs : QUOTE_STALE_MS;
      let current = q;
      if (!current || this.market.quoteAgeMs(entry.ticker) > maximumBookAgeMs || n(current.yesBid) <= 0) current = await this.market.refreshTicker(entry.ticker).catch(() => null);
      if (!current || n(current.yesBid) <= 0 || current.bookInvalid) return { closed:false, skipped:'no_bid' };
      await this.market.ensureFreshBook(entry.ticker, goldenEyeExit ? GOLDEN_EYE.maximumExecutionBookAgeMs : 5000).catch(() => null);
      current = this.market.getQuote(entry.ticker) || current;
      const book = this.market.getBook?.(entry.ticker);
      const bookAge = this.market.bookAgeMs?.(entry.ticker) ?? Infinity;
      if (goldenEyeExit && (!book || bookAge > GOLDEN_EYE.maximumExecutionBookAgeMs || current.bookInvalid)) return { closed:false, skipped:'golden_eye_stale_book' };
      const s = this.getSettings();
      const remain = remainingCount(entry);
      const floor = goldenEyeExit ? this.goldenEyeBreakEvenPriceCents(entry, s) : n(current.yesBid);
      const exec = this.market.executableBid(entry.ticker, remain, floor);
      if (!exec || exec.filled <= 0) return { closed:false, skipped:'no_executable_bid' };
      if (goldenEyeExit && (!exec.full || n(exec.filled) + 1e-9 < remain)) return { closed:false, skipped:'golden_eye_partial_depth_no_split' };
      const fillCount = goldenEyeExit ? remain : n(exec.filled);
      const entryFee = allocatedEntryFee(entry, fillCount, s);
      const expectedExitFee = capitalExitFee(entry,fillCount,n(exec.avgCents,current.yesBid),exec?.consumedLevels)??n(s.simFeeCents) * fillCount;
      const net = (n(exec.avgCents, current.yesBid) - entry.entryPriceCents) * fillCount - entryFee - expectedExitFee;
      if (net <= 0) return { closed:false, skipped:'not_profitable', netPnlCents:net };
      const decision = {
        action:exitReason,
        exitPriceCents:current.yesBid,
        liveExitPriceCents:current.yesBid,
        reason:exitReason,
        guardState:goldenEyeExit ? 'GOLDEN_EYE_CASHOUT' : 'MANUAL_CASHOUT',
        goldenEye:goldenEyeExit ? GOLDEN_EYE.version : null,
        goldenEyePolicyRevision:goldenEyeExit ? GOLDEN_EYE.policyRevision : null,
        goldenEyeBreakEvenPriceCents:goldenEyeExit ? floor : null,
        goldenEyeExecutableNetCents:goldenEyeExit ? net : null,
        stopPriceCents:entry.stopPriceCents,
        peakPriceCents:Math.max(entry.peakPriceCents || entry.entryPriceCents,current.yesBid),
      };
      this.setState(entry,decision);
      const out=entry.mode==='LIVE'?await this.liveExit(entry,decision):await this.simulationExit(entry,decision,current);
      return { ...out, pending:Boolean(out.pending) };
    });
  }

  sweep() {
    // Overlapping scanner/backup requests share one traversal. Quote-driven
    // per-ticker protection remains independent and keeps its entry locks.
    if(this.sweepInFlight)return this.sweepInFlight;
    const started=Date.now();
    const task=this.sweepOwnedPositions().finally(()=>{this.lastSweepDurationMs=Date.now()-started;if(this.sweepInFlight===task)this.sweepInFlight=null;});
    this.sweepInFlight=task;return task;
  }

  async sweepOwnedPositions(){
    try{
      this.protectionOk=true;this.lastError=null;const s=this.getSettings();
      const paged=typeof this.db.openProtectionIndex==='function'&&typeof this.db.openProtectionPages==='function';
      const entries=paged?await this.db.openProtectionIndex(s.systemName)
        :typeof this.db.openHunterEntries==='function'?await this.db.openHunterEntries(s.systemName)
        :(await this.db.openEntries(s.systemName)).filter(e=>PORTFOLIO_CONCEPTS.has(e.conceptName));
      this.pruneRuntimeState(entries);this.activeTickers=new Set(entries.map(e=>e.ticker));this.infinityBreakFastWake=new Map();
      for(const e of entries)if(this.isInfinityBreakTrade(e))this.registerInfinityBreakFastWake(e,s);
      // R16: missing historical BUY receipts are still investigated, but
      // expensive order-history GETs may never precede a currently funded
      // position's protective SELL. Process funded seats first across ALL
      // pages; then durable ambiguous BUY intents on their own paced lane.
      const pending=[];let count=0,failed=false,firstError;
      // A failed owned row remains a failed sweep, but must not prevent
      // protection of other funded rows. Do not enter the lower-priority BUY
      // receipt phase if funded protection failed. No inline retry or new lock.
      const visit=async e=>{
        try{await this.protect(e);}
        catch(error){if(!failed){failed=true;firstError=error;}}
      };
      const prioritize=async e=>{
        if(e.status==='entry_pending')pending.push(e);
        else await visit(e);
        count++;
      };
      if(paged){const pages=typeof this.db.openProtectionSelectorPages==='function'&&typeof this.db.entryById==='function'
          ?this.db.openProtectionSelectorPages(s.systemName,entries):this.db.openProtectionPages(s.systemName,entries);
        for await(const page of pages)
        for(const e of page)await prioritize(e);}
      else{for(const e of entries)await prioritize(e);}
      if(failed)throw firstError;
      for(const e of pending)await visit(e);
      if(failed)throw firstError;
      return count;
    }catch(e){this.protectionOk=false;this.lastError=String(e?.message||e);throw e;}
  }

  async referenceSweep(){
    const s=this.getSettings();
    if(typeof this.db.openProtectionIndex==='function'&&typeof this.db.openProtectionPages==='function'){
      const index=await this.db.openProtectionIndex(s.systemName,{reference:true,identityOnly:true});let count=0;
      const pages=typeof this.db.openProtectionSelectorPages==='function'&&typeof this.db.entryById==='function'
        ?this.db.openProtectionSelectorPages(s.systemName,index):this.db.openProtectionPages(s.systemName,index);
      for await(const page of pages){for(const e of page){await this.protect(e);count++;}}return count;
    }
    const entries=typeof this.db.openFeederEntries==='function'?await this.db.openFeederEntries(s.systemName)
      :(await this.db.openEntries(s.systemName)).filter(e=>FEEDER_CONCEPTS.has(e.conceptName));
    for(const e of entries)await this.protect(e);return entries.length;
  }

  async trackPostExit() {
    const s = this.getSettings();
    const now = Date.now();
    const researchWindowMs = Math.max(1, n(s.recoveryTrackingHours, 24)) * 3600000;
    const researchCut = now - researchWindowMs;
    // Post-exit evidence is part of durable learning, not the visible current
    // simulation cohort. Continue the bounded research window across a Reset
    // Simulation archive boundary so resetting statistics never amputates the
    // economic path that was already being observed for a just-closed trade.
    const closed = typeof this.db?.recentClosedForUnfinishedResearch==='function'
      ? await this.db.recentClosedForUnfinishedResearch(s.systemName,researchCut-POST_EXIT_RESEARCH.completionGraceMs,POST_EXIT_RESEARCH.maximumRowsPerSweep)
      : typeof this.db?.recentClosedForResearch==='function'
        ? await this.db.recentClosedForResearch(s.systemName,researchCut-POST_EXIT_RESEARCH.completionGraceMs,POST_EXIT_RESEARCH.maximumRowsPerSweep)
        : await this.db.recentClosed(s.systemName, POST_EXIT_RESEARCH.maximumRowsPerSweep);
    this.pruneProfitLearningTimestamps(closed);
    const keepIds=new Set((closed||[]).map(e=>String(e?.id||'')).filter(Boolean));
    for(const id of [...this.postExitRuntimeState.keys()])if(!keepIds.has(String(id)))this.postExitRuntimeState.delete(id);
    const tickerContexts=new Map();

    const marketContext=async(e)=>{
      const ticker=String(e?.ticker||'');
      if(tickerContexts.has(ticker))return tickerContexts.get(ticker);
      let q=this.market.getQuote(ticker);
      if(!q||this.market.quoteAgeMs(ticker)>30_000)q=await this.market.refreshTicker(ticker).catch(()=>q);
      if(!q){const none={q:null,isFinal:false,finalPayout:null,displayPrice:null,book:null,bookMs:0,bookFresh:false};tickerContexts.set(ticker,none);return none;}
      const isFinal=finalMarket(q),finalPayout=isFinal?(String(q.result).toLowerCase()==='yes'?100:0):null;
      let book=null,bookMs=0,bookFresh=false;
      if(!isFinal){
        try{await this.market.ensureFreshBook?.(ticker,5000);}catch{}
        q=this.market.getQuote(ticker)||q;
        book=this.market.getBook?.(ticker)||null;
        bookMs=n(book?.updatedAtMs,n(q?.updatedAtMs));
        bookFresh=Boolean(book&&bookMs>0&&Date.now()-bookMs<=5000&&!q?.bookInvalid&&n(q?.yesBid)>0);
      }
      const displayPrice=isFinal?finalPayout:(n(q?.yesBid)>0&&n(q?.yesAsk)>0?(n(q.yesBid)+n(q.yesAsk))/2:(n(q?.yesBid)||n(q?.yesAsk)||null));
      const ctx={q,isFinal,finalPayout,displayPrice,book,bookMs,bookFresh};tickerContexts.set(ticker,ctx);return ctx;
    };

    for (const e of closed) {
      if (!e.closedAtMs) continue;
      const expectedEconomics={closedAtMs:n(e.closedAtMs),pnlCents:n(e.pnlCents),count:n(e.count),
        entryPriceCents:n(e.entryPriceCents),entryFeeCents:n(e.entryFeeCents),exitFeeCents:n(e.exitFeeCents),
        exitPriceCents:e.exitPriceCents==null?null:n(e.exitPriceCents)};
      const isHunter=!FEEDER_CONCEPTS.has(e.conceptName);
      const isHardStop = e.closeReason === 'hard_stop_loss';
      const profitLearningTrade = this.isProfitLearningTrade(e);
      if (profitLearningTrade) {
        const learningDrained = await this.flushProfitLearningEntry(e.id, 250).catch(()=>false);
        if (!learningDrained) continue;
      }
      const pliState = profitLearningTrade ? this.profitLearningStatus(e.id) : null;
      const pliComplete = Boolean(pliState?.trackingComplete);
      if(pliComplete)this.profitLearningQueuedAtMs.delete(String(e.id));
      const needsPliResearch = profitLearningTrade && !pliComplete && e.closedAtMs >= researchCut;
      const needsRecoveryResearch = isHardStop && !e.researchTrackingComplete && e.closedAtMs >= researchCut;
      const researchExpired = e.closedAtMs < researchCut;
      const persistedPost=e.postExitState&&typeof e.postExitState==='object'?e.postExitState:{};
      const priorPost=this.postExitRuntimeState.get(String(e.id))||persistedPost;
      const postComplete=priorPost?.researchComplete===true;
      const needsPostExitResearch=isHunter&&!postComplete&&!researchExpired;
      const needsPostExitCompletion=isHunter&&!postComplete&&researchExpired;

      if (!profitLearningTrade && !isHardStop && !e.researchTrackingComplete) {
        await this.db.updateEntry(e.id, { researchTrackingComplete:true, updatedAtMs:now });
      }

      if (!needsPliResearch && !needsRecoveryResearch && !needsPostExitResearch) {
        if (isHardStop && !e.researchTrackingComplete && researchExpired) {
          await this.db.updateEntry(e.id, { researchTrackingComplete:true, updatedAtMs:now });
        }
        if (profitLearningTrade && !pliComplete && researchExpired && typeof this.learning?.finalizeProfitLearning === 'function') {
          try { await this.learning.finalizeProfitLearning(e, { reason:'research_window_complete' }); }
          catch (error) { await this.audit('pli1_post_exit_finalize_failed', { id:e.id, ticker:e.ticker, error:String(error?.message || error) }, 'warning'); }
        }
        if(needsPostExitCompletion){
          const state={...priorPost,version:POST_EXIT_RESEARCH.version,policyRevision:POST_EXIT_RESEARCH.policyRevision,exitPriceCents:n(e.exitPriceCents),actualRealizedPnlCents:n(e.pnlCents),researchComplete:true,completionReason:'research_window_complete',completedAtMs:now,lastPersistedAtMs:now,economicBasis:'full_position_executable_after_exit'};
          this.postExitRuntimeState.set(String(e.id),state);
          this.enqueuePostExitPersistence(e.id,{postExitState:state,updatedAtMs:now,expectedEconomics});
        }
        continue;
      }

      const ctx=await marketContext(e);
      const q=ctx.q;
      if (!q) {
        if (profitLearningTrade && !pliComplete && now - e.closedAtMs >= researchWindowMs && typeof this.learning?.finalizeProfitLearning === 'function') {
          try { await this.learning.finalizeProfitLearning(e, { reason:'research_window_complete_no_quote' }); }
          catch (error) { await this.audit('pli1_post_exit_finalize_failed', { id:e.id, ticker:e.ticker, error:String(error?.message || error) }, 'warning'); }
        }
        continue;
      }

      const {isFinal,finalPayout,displayPrice,bookMs,bookFresh}=ctx;
      const patch = {};
      let executableBidCents=null,executableNetCents=null,executableObservedAtMs=null;
      if(isHunter){
        if(isFinal){
          executableBidCents=finalPayout;
          executableNetCents=this.fullPositionCounterfactualNetCents(e,finalPayout,s,{settlement:true});
          executableObservedAtMs=Math.max(n(q?.updatedAtMs,now),n(e.closedAtMs));
        }else if(bookFresh&&typeof this.market.executableBid==='function'){
          const qty=n(e.count);
          const exec=this.market.executableBid(e.ticker,qty,1);
          if(exec?.full&&n(exec.filled)+1e-9>=qty&&Number.isFinite(Number(exec.avgCents))){
            executableBidCents=n(exec.avgCents);
            executableNetCents=this.fullPositionCounterfactualNetCents(e,executableBidCents,s);
            executableObservedAtMs=bookMs;
          }
        }
      }

      if(needsPostExitResearch){
        const exitPrice=n(e.exitPriceCents);
        const actualPnl=n(e.pnlCents);
        const state={...priorPost,version:POST_EXIT_RESEARCH.version,policyRevision:POST_EXIT_RESEARCH.policyRevision,economicBasis:'full_position_executable_after_exit',exitPriceCents:exitPrice,actualRealizedPnlCents:actualPnl,researchWindowHours:Math.max(1,n(s.recoveryTrackingHours,24)),latestObservedAtMs:Math.max(n(q?.updatedAtMs,now),n(e.closedAtMs)),latestMarketPriceCents:displayPrice,deltaFromExitCents:displayPrice==null?null:Number((displayPrice-exitPrice).toFixed(6))};
        let newExtreme=false;
        if(executableBidCents!=null&&executableNetCents!=null){
          state.latestExecutableBidCents=executableBidCents;state.latestExecutableNetCents=executableNetCents;state.latestExecutableAtMs=executableObservedAtMs;
          if(state.bestExecutableNetCents==null||executableNetCents>n(state.bestExecutableNetCents)+1e-9){state.bestExecutableNetCents=executableNetCents;state.bestExecutableBidCents=executableBidCents;state.bestObservedAtMs=executableObservedAtMs;newExtreme=true;}
          if(state.worstExecutableNetCents==null||executableNetCents<n(state.worstExecutableNetCents)-1e-9){state.worstExecutableNetCents=executableNetCents;state.worstExecutableBidCents=executableBidCents;state.worstObservedAtMs=executableObservedAtMs;newExtreme=true;}
        }
        if(state.bestExecutableNetCents!=null){state.missedUpsideNetCents=Math.max(0,n(state.bestExecutableNetCents)-actualPnl);state.bestDeltaFromExitCents=state.bestExecutableBidCents==null?null:Number((n(state.bestExecutableBidCents)-exitPrice).toFixed(6));}
        if(state.worstExecutableNetCents!=null){state.lossAvoidedNetCents=Math.max(0,actualPnl-n(state.worstExecutableNetCents));state.worstDeltaFromExitCents=state.worstExecutableBidCents==null?null:Number((n(state.worstExecutableBidCents)-exitPrice).toFixed(6));}
        if(isFinal){state.finalized=true;state.finalResult=String(q.result||'').toLowerCase();state.finalPayoutCents=finalPayout;state.researchComplete=true;state.completionReason='market_final';state.completedAtMs=now;}
        const priorPersist=n(priorPost?.lastPersistedAtMs,0),due=now-priorPersist>=POST_EXIT_RESEARCH.persistenceIntervalMs;
        const changedDisplay=state.latestMarketPriceCents!==priorPost?.latestMarketPriceCents||state.deltaFromExitCents!==priorPost?.deltaFromExitCents;
        const changedExecutable=state.latestExecutableBidCents!==priorPost?.latestExecutableBidCents||state.latestExecutableNetCents!==priorPost?.latestExecutableNetCents;
        const terminalChanged=state.researchComplete===true&&priorPost?.researchComplete!==true;
        const first=priorPost?.version!==POST_EXIT_RESEARCH.version;
        if(first||newExtreme||terminalChanged||(due&&(changedDisplay||changedExecutable))){
          state.lastPersistedAtMs=now;
          this.enqueuePostExitPersistence(e.id,{currentPriceCents:displayPrice==null?e.currentPriceCents:displayPrice,postExitState:state,updatedAtMs:now,expectedEconomics});
        }
        this.postExitRuntimeState.set(String(e.id),state);
      }

      if (needsRecoveryResearch) {
        const price = this.researchPrice(e, q, n(e.count), { requireFull:true });
        if (price != null) {
          const observedAtMs = Math.max(n(e.closedAtMs), n(q?.updatedAtMs, now));
          if (e.recoveryToEntryAtMs == null && price >= n(e.entryPriceCents)) patch.recoveryToEntryAtMs = observedAtMs;
          const entryFee = totalEntryFee(e,s);
          const exitFee = capitalExitFee(e,n(e.count),price)??n(s.simFeeCents) * n(e.count);
          const hypotheticalNet = (price - n(e.entryPriceCents)) * n(e.count) - entryFee - exitFee;
          if (e.recoveryToGreenAtMs == null && hypotheticalNet > 0) {
            patch.recoveryToGreenAtMs = observedAtMs;
            patch.recoveryGreenPriceCents = price;
            patch.researchTrackingComplete = true;
          }
        }
        if (isFinal || now - e.closedAtMs >= researchWindowMs) patch.researchTrackingComplete = true;
      }

      if (needsPliResearch) {
        try {
          if (isFinal) {
            if (typeof this.learning?.observeProfitPostExit === 'function') {
              await this.learning.observeProfitPostExit(e, { executableBidCents:finalPayout, executableNetCents, observedAtMs:executableObservedAtMs, finalResult:String(q.result || '').toLowerCase(), terminalNetCents:executableNetCents });
            }
            if (typeof this.learning?.finalizeProfitLearning === 'function') {
              await this.learning.finalizeProfitLearning(e, { finalResult:String(q.result || '').toLowerCase(), terminalNetCents:executableNetCents, reason:'market_final' });
            }
            if (!isHardStop) patch.researchTrackingComplete = true;
          } else {
            if (executableBidCents!=null&&executableNetCents!=null&&typeof this.learning?.observeProfitPostExit === 'function') {
              await this.learning.observeProfitPostExit(e, { executableBidCents, executableNetCents, observedAtMs:executableObservedAtMs });
            }
            if (now - e.closedAtMs >= researchWindowMs && typeof this.learning?.finalizeProfitLearning === 'function') {
              await this.learning.finalizeProfitLearning(e, { reason:'research_window_complete' });
              if (!isHardStop) patch.researchTrackingComplete = true;
            }
          }
        } catch (error) {
          await this.audit('pli1_post_exit_observation_failed', { id:e.id, ticker:e.ticker, error:String(error?.message || error) }, 'warning');
        }
      }

      if (Object.keys(patch).length) {
        patch.updatedAtMs = now;
        await this.db.updateEntry(e.id, patch);
      }
    }
    return closed.length;
  }
}



/**
 * Run the ORIGINAL frozen protection doctrine against a broker-free virtual journal.
 * This is not a LIVE/SIM toggle: neither a real Database nor a Kalshi client can be
 * injected. All writes are buffered and returned for scoped ShadowStore CAS.
 * A fresh instance cannot inherit a broker receipt or asynchronous persistence task.
 */
export async function evaluateShadowWithOriginalGuard(entry, observation, {settings, learning = null, athena = null} = {}) {
  if (!isShadowSaintEntry(entry) || entry.status !== 'open' || entry.entryOrderId || entry.exitOrderId
      || entry.entryClientOrderId || entry.exitClientOrderId) throw new Error('shadow_guard_entry_invalid');
  const witness = structuredClone(observation);
  const checked = validateShadowObservation(entry, witness, Date.now(), {allowSame:true});
  if (!checked.ok) return {closed:false, deferred:true, reason:checked.reason};
  const original = structuredClone(entry), frozenHash = shadowEntryHash(original);
  const current = structuredClone(entry), events = [];
  const virtualSettings = structuredClone(settings);
  const feeModel = original.entryConfig?.shadowSaint?.feeModel;
  // Validate a new frozen policy on every broker-free lifecycle evaluation.
  r42AthenaVirtualFeePerContract(original);
  if (feeModel?.kind === 'SIM_PER_CONTRACT') virtualSettings.simFeeCents = feeModel.simFeeCents;
  const immutable = new Set(['id','systemName','ownerId','mode','ticker','eventTicker','conceptName','count',
    'entryPriceCents','entryFeeCents','openedAtMs','entryConfig','sourceTradeId','sourceFeeder','executionClass']);
  const forbid = () => { throw new Error('shadow_evaluator_external_effect_forbidden'); };
  const record = async (...args) => { events.push(structuredClone(args)); if(events.length>32)events.shift(); };
  const journal = {
    audit: record, recordAtomicThunderEvent: record,
    entryById: async id => { if(id !== current.id) throw new Error('shadow_journal_cross_entry'); return structuredClone(current); },
    updateEntry: async (id, patch) => {
      if(id !== current.id || Object.keys(patch).some(k=>immutable.has(k))) throw new Error('shadow_journal_immutable_write');
      if(patch.entryOrderId || patch.exitOrderId || patch.entryClientOrderId || patch.exitClientOrderId) forbid();
      Object.assign(current, structuredClone(patch)); return structuredClone(current);
    },
    opportunityEpisode: async () => null,
    upsertOpportunityEpisode: record,
    runLowPriorityPersistence: async (_tag, work) => typeof _tag === 'function' ? _tag() : work(),
  };
  const q = witness.quote, book = witness.book;
  const sameTicker = ticker => { if(ticker !== original.ticker) throw new Error('shadow_journal_cross_market'); };
  const market = {
    getQuote: ticker => {sameTicker(ticker); return q;},
    getBook: ticker => {sameTicker(ticker); return book;},
    quoteAgeMs: ticker => {sameTicker(ticker); return Date.now()-Number(q.quoteAtMs);},
    bookAgeMs: ticker => {sameTicker(ticker); return Date.now()-Number(book?.updatedAtMs);},
    ensureFreshBook: async (ticker, maxAge=5000) => {
      sameTicker(ticker);
      if(!book || Date.now()-book.updatedAtMs>maxAge || book.updatedAtMs>Date.now()) throw new Error('shadow_book_expired_during_evaluation');
      return book;
    },
    refreshTicker: async ticker => {sameTicker(ticker); return q;},
    executableBid: (ticker, count, limit=1) => {sameTicker(ticker); return consumeBidDepth(book, count, limit);},
  };
  // The guard may READ frozen/no-lookahead research, but virtual profit/loss may
  // not be written into actual account learning or cause broker-facing callbacks.
  const readOnlyLearning = {};
  for(const name of ['crashState','stopGuardProfile','lossWatchdogProfile','profitLearningState','profitRetentionProfileCached'])
    readOnlyLearning[name] = (...args) => ['stopGuardProfile','lossWatchdogProfile'].includes(name)
      ? Promise.resolve(learning?.[name]?.(...args) ?? null) : learning?.[name]?.(...args) ?? null;
  for(const name of ['beginStopGuardRecoveryEpisode','finalizeProfitLearning','markProfitExit',
      'observeProfitOpportunity','observeProfitPostExit','onHardStop']) readOnlyLearning[name] = async () => null;
  const guard = new ProfitGuard({db:journal, market, learning:readOnlyLearning, athena,
    kalshi:new Proxy({}, {get:()=>forbid}), getSettings:()=>virtualSettings});
  let decision = null, proof = null;
  const virtualClose = async (_entry, exitDecision) => {
    // Recompute from the original validated full-size book, never a requested
    // threshold, simulated receipt, or a favorable price supplied by the guard.
    proof = buildShadowCloseProof(original, witness, exitDecision, Date.now());
    decision = structuredClone(exitDecision);
    Object.assign(current,{status:'closed',remainingCount:0,exitPriceCents:Math.round(proof.exitPriceCents),
      exitFeeCents:proof.exitFeeCents,pnlCents:proof.pnlCents,closeReason:proof.closeReason,
      closedAtMs:proof.closedAtMs,exitFilledCount:proof.count,exitNotionalCents:proof.exitPriceCents*proof.count});
    return {closed:true,virtual:true,pnlCents:proof.pnlCents,exitPrice:proof.exitPriceCents};
  };
  guard.liveExit = virtualClose;
  guard.simulationExit = virtualClose;
  guard.closeAtSettlement = virtualClose;
  // Original doctrine requires fresh profit confirmations after a process
  // restart. Persist within-process continuity without inheriting old permission.
  const runtime = original.shadowState?.guardRuntime;
  if(runtime?.processId === SHADOW_GUARD_PROCESS && runtime.atomicThunder)
    guard.atomicThunderStates.set(original.id, structuredClone(runtime.atomicThunder));
  const result = await guard._protect(structuredClone(current), SHADOW_EVALUATION);
  await guard.flushProfitLearningQueues(1000);
  if(shadowEntryHash(current)!==frozenHash) throw new Error('shadow_guard_mutated_frozen_entry');
  const evaluation={closed:Boolean(proof),decision,nextEntry:current,result,auditTail:events,
    guardRuntime:{processId:SHADOW_GUARD_PROCESS,atomicThunder:guard.atomicThunderStates.get(original.id)||null}};
  SHADOW_RECEIPTS.set(evaluation,{entryHash:frozenHash,revision:Number(original.shadowRevision),
    observationHash:authorityHash(witness),evaluationHash:authorityHash(evaluation)});
  return evaluation;
}
