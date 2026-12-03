import {verifyLiveRecoveryParentExit} from './liveParentEntryProof.mjs';
import {r44AttemptIdentity,r44LocalNoSendReceipt,r44PositiveNoSend} from './r44CapitalContinuity.mjs';
import {simLiquidityObservation} from './simulatedLiquidity.mjs';
/** R17 Golden Saints runtime: durable Athena-net-loss fan-out, isolated ten
 * Starlight-derived price watches, two loss-recovery stages, broker-fenced
 * execution. Legacy entry routes have NO new-capital insert authority.
 * No network request from a websocket callback or inside a PostgreSQL TX.
 */
import {REGULAR_SAINTS,ALL_SAINTS,R17_VERSION,r17ScopedId,
  r17SignalUsingOriginalStarlight,r17RequalifyLinkedObservation,r17RequalifyClaimedObservation,r17CardFingerprint,r17PersistedObservationQuote,r17QualifiedObservationEvidence,saintRole} from './goldenSaintDomain.mjs';
import {createGoldenSaintCapitalEntry,goldenSaintQuoteRefusal,GOLDEN_SAINT_QUOTE_SUBREASONS} from './goldenSaintCapital.mjs';
import {liveEntryDispatchBookConfirmation} from './liveEntryDispatchBook.mjs';
import {liveRecoveryCollateralRequirement} from './executionEconomics.mjs';
import {stampLiveEpoch} from './strategy.mjs';
import {R17_FEED_POLICY,terminalR17MarketEvidence,r17WatchQuoteNeedsRefresh} from './goldenSaintFeedPolicy.mjs';
import {GAME_CLOCK_AUTHORITY,isEntryAuthorizedGameClockState,normalizeGameClockState} from './gameClock.mjs';
import {latestSameEventClockState} from './gameClockRuntime.mjs';

const scopedSettings=s=>({systemName:s?.systemName,ownerId:s?.ownerId,
  mode:s?.mode,resetEpoch:Number(s?.resetTimestampMs||0)});
const refusals=new Set(['r17_watch_or_card_invalid','r17_market_identity_mismatch','r17_fresh_quote_spread_invalid']);
const validScope=(a,b)=>a?.systemName===b?.systemName&&a?.ownerId===b?.ownerId
  &&a?.mode===b?.mode&&Number(a?.resetEpoch)===Number(b?.resetEpoch);
// One additional preparation may replace an expired signal before any seat
// exists. Two original five-second signal windows bound this recovery;
// transport and SQL retain their existing individual request deadlines.
const ENTRY_REQUALIFICATION_MAX_ELAPSED_MS=10_000;
const QUOTE_SUBREASONS=new Set(GOLDEN_SAINT_QUOTE_SUBREASONS);
const QUOTE_REFUSAL_PHASES=new Set(['before_async_preparation','after_async_preparation','authentic_requalification']);
const REQUALIFICATION_FAILURES=new Set(['quote_unavailable','stream_epoch_changed',
  'new_observation_required','original_price_limit_exceeded','fresh_quote_invalid',
  'same_card_signal_unqualified','authority_changed','deadline_exceeded','second_preparation_expired']);
const CONTINUITY_LATENCY_BOUNDS_MS=Object.freeze([1,5,10,25,50,100,250,500,1000,2500,5000,10000,30000]);

export function regularWindowDecision(quote, settings, now=Date.now(), stage='REGULAR_SAINT'){
  const event=String(quote?.eventTicker||quote?.ticker||'');
  const state=normalizeGameClockState(quote?.gameClockState,event);
  if(state?.phase==='FINAL')return {action:'BLOCK',reason:'game_final'};
  const status=String(quote?.status||'').toLowerCase();
  if(quote?.result||['closed','determined','disputed','settled','finalized','amended','canceled','cancelled'].includes(status))
    return {action:'BLOCK',reason:'game_market_terminal'};
  if(state?.phase==='CONFLICT')return {action:'BLOCK',reason:'game_clock_conflict'};
  const proven=state?.phase==='CONFIRMED'&&state.confirmed===true
    &&state.actualStartConfidence==='proven'&&Number(state.actualStartMs)>0;
  const bounded=state?.phase==='BOUNDED'&&state.confirmed===false
    &&state.actualStartConfidence==='bounded'
    &&Number(state.boundedStartLowerMs)>0
    &&Number(state.boundedStartUpperMs)>Number(state.boundedStartLowerMs);
  const scheduled=state?.phase==='SCHEDULE_LIVE'&&state.confirmed===false
    &&state.actualStartConfidence==='scheduled_estimate'
    &&state.source==='kalshi_milestone_schedule_fresh_live_reference'
    &&state.scheduleReferenceMilestoneId===state.milestoneId
    &&Number(state.scheduledStartMs)>0;
  if(!proven&&!bounded&&!scheduled)return {action:'BLOCK',reason:'live_start_unknown'};
  if(!isEntryAuthorizedGameClockState(state,event,now))
    return {action:'BLOCK',reason:'sporting_evidence_stale_or_unverified'};
  // Scheduled reference is an owner-authorized approximation, NEVER
  // an actual-start bracket. Report it distinctly to the trade ledger.
  const clockReference=scheduled?Number(state.scheduledStartMs):
    Number(bounded?state.boundedStartUpperMs:state.actualStartMs);
  const earliestElapsed=now-clockReference;
  const latestElapsed=now-Number(scheduled?state.scheduledStartMs:
    bounded?state.boundedStartLowerMs:state.actualStartMs);
  if(earliestElapsed< -2000)return {action:'BLOCK',reason:'actual_start_in_future'};
  const minMs=Math.max(0,Number(settings.minGameMinutes||0))*60_000;
  // A16: optional regular-Saint maximum. 0 means use the shared window.
  // Athena continues to use maxGameMinutes. Existing installs are unchanged.
  // A17: stage-specific maximum. Athena always uses the shared window.
  // Saints use regularSaintMaxGameMinutes only when the owner set it.
  const saintMax=stage==='REGULAR_SAINT'?Number(settings.regularSaintMaxGameMinutes||0):0;
  const maxMin=Math.max(0,saintMax>0?saintMax:Number(settings.maxGameMinutes||0));
  if(earliestElapsed+1e-9<minMs)
    return {action:'BLOCK',reason:'minimum_game_time_wait',
      nextEligibleAtMs:clockReference+minMs,...(scheduled?{revisableSchedule:true}:{})};
  if(maxMin>0&&latestElapsed-1e-9>maxMin*60_000)
    return {action:'BLOCK',reason:'maximum_game_time_exceeded',...(scheduled?{revisableSchedule:true}:{})};
  return {action:'ALLOW',
    reason:scheduled?'scheduled_live_reference_entry_window':bounded?'bounded_sporting_start_entry_window':'confirmed_entry_window',
    startEvidence:scheduled?'matched_milestone_schedule_live_reference_estimate':bounded?'bounded_provider_status_transition':'explicit_actual_start',
    actualKickoffProven:proven,scheduledStartIsEstimate:scheduled};
}

const needsClockRefresh=decision=>['live_start_unknown','sporting_evidence_stale_or_unverified','game_clock_conflict'].includes(decision?.reason)
  ||decision?.revisableSchedule===true;
const quotedNow=(quote)=>Number(quote?.quoteAtMs||quote?.updatedAtMs||quote?.quoteObservation?.observedAtMs||0);
function deny(reason){return {ok:false,reason};}
const parentRefusal=error=>{const code=String(error?.message||error);return /^r(?:17|45|46|47|50)_[a-z0-9_]{1,94}$/.test(code)?code:'r46_parent_verification_unavailable';};

export class GoldenSaintRuntime {
  constructor(engine){
    if(!engine?.db?.goldenSaintStore||!engine?.market||!engine?.strategy||!engine?.kalshi)
      throw new Error('r17_runtime_native_dependencies_required');
    this.engine=engine;this.store=engine.db.goldenSaintStore;
    this.started=false;this.busy=false;this.timer=null;this.recoveryTimer=null;this.wakeTimer=null;this.wakeAtMs=0;
    this.activeTickers=new Set();this.watchInterest=new Map();
    this.pendingQuoteTickers=new Set();this.quoteSamples=new Map();
    this.quotePageLastAtMs=new Map();this.quotePageCursor=new Map();
    this.quotePageBoundary=new Map();
    this.quotePageFailed=new Set();this.quoteTapeGap=new Map();
    // Admission proofs/claims run on a bounded independent lane. A slow REST
    // BUY preflight must not prevent all other Saints from observing quotes.
    this.executionQueue=new Map();this.executionInFlight=new Set();
    // A full bounded execution queue must not require a NEW market tick to
    // reconsider a still-valid authoritative WATCH after a slot frees.
    this.capacityWaitTickers=new Set();this.lastLiveAdmissionWakeAtMs=0;
    this.lastObservedAdmissionReady=false;this.lastAdmissionEvidenceAtMs=0;this.lastAdmissionMeasuredAtMs=0;
    this.executionRunning=0;this.executionGeneration=0;
    this.clockRefreshPromises=new Map();this.clockRefreshMemo=new Map();
    // Clock-only work never occupies the two capital workers. Each event
    // owns one bounded retry record, independent of the number of Saints.
    this.clockWaits=new Map();this.clockRefreshRunning=0;
    this.clockWakeTimer=null;this.clockWakeAtMs=0;this.clockEvidenceVersions=new Map();
    this.clockWaitEvidence=new Map();this.parentDecisionEvidence=new Map();
    this.scopeKey=JSON.stringify(this.scope());
    this.tickerCohortStart=null;this.tickerCohortNext=null;
    this.tickerCohortRefreshPhase=0;this.tickerCohortAccepted=false;
    this.tickerCohortAtMs=0;this.tickerCohortDirty=true;this.tickerCardSignature='';
    this.cardRevalidationCursor=null;this.cardRevalidationScope='';this.cardRevalidationComplete=false;
    this.receiptRepairCursor=null;this.receiptRepairComplete=false;
    // The durable WATCHING record, not a second in-memory synthetic watch,
    // owns a qualified observation across temporary LIVE readiness gaps.
    // Revalidation below always uses the current authenticated MarketHub quote.
    this.pageCursor=null;this.recoveryCursor=null;this.forceFullPage=false;
    this.lastFullPageAtMs=0;this.sweepRetryAtMs=0;this.recoveryBusy=false;this.terminalProbing=false;
    this.terminalProbeAtMs=new Map();this.lastTerminalProbeAtMs=0;
    this.lastTerminalProofs=new Map();this.tickAgain=false;
    this.lastRecoverySweepAtMs=0;this.lastNoSeatSweepAtMs=0;this.lastResult=null;
    this.lastSaintEvidenceSweepAtMs=0;this.saintEvidenceCursor=null;this.saintEvidenceBusy=false;
    this.stats={sweeps:0,opened:0,armed:0,denied:0,pending:0,
      recoveredAbandonedNoSeatClaims:0,terminalWatchesRetired:0,
      watchesRevalidated:0,watchRevalidationSkipped:0,clockProviderRefreshes:0,clockSharedRefreshes:0,
      clockDeferred:0,clockWaitCapacity:0,clockRefreshCompleted:0,tickerDiscoveryPages:0,
      quoteDrivenPages:0,fullPages:0,terminalProbes:0,
      quotesPreserved:0,quoteQueueOverflow:0,executionQueued:0,
      executionCompleted:0,executionErrors:0,executionQueueFull:0,
      quotePreparationRetries:0,noSendRetriesScheduled:0,actualReservations:0,retriedReservations:0,
      dispatchIntents:0,recordedBrokerSubmissions:0,ambiguousTransportOutcomes:0,
      provenLocalNoSends:0,duplicateDispatchAttemptsPrevented:0,wakeCallbacks:0,
      authenticatedSeatMetadataRepairs:0,receiptConflicts:0,restartProvenUnsentAttempts:0,
      saintExitEvidenceRepairs:0,saintExitEvidenceRefusals:0,
      clockNegativeResolutionsDeferred:0,clockUnusableRecoveryScheduled:0,lastError:null};
    // Bounded R17-specific eligibility evidence. The retired R16 entry
    // pipeline cannot establish LIVE/SIM parity for constellation attacks.
    this.decisionEvents=[];this.decisionKeys=new Set();this.decisionCounts={};
    this.quoteAdmissionCounts={bySubreason:{},byPhase:{},byRequalificationFailure:{}};
    this.continuityMetrics={};
  }
  continuityMetric(saint,mode,metric,{milliseconds=null,reason=null}={}){
    // Fixed Saint/mode/stage domains bound memory independently of watch count.
    try{
      if(!ALL_SAINTS.includes(saint)||!['SIMULATION','LIVE'].includes(mode))return;
      if(!['quoteToReservation','reservationToDispatchIntent','reservationToTransport',
        'readinessRestoredToReservation','firstRefusal','localNoSend'].includes(metric))return;
      const key=saint+':'+mode;
      const group=this.continuityMetrics[key]??={};
      if(reason){
        const counts=group[metric]??={};
        const label=/^[a-z][a-z0-9_]{1,119}$/.test(String(reason))?String(reason):'other';
        const bounded=Object.hasOwn(counts,label)||Object.keys(counts).length<63?label:'other';
        counts[bounded]=Number(counts[bounded]||0)+1;return;
      }
      if(!Number.isFinite(milliseconds)||milliseconds<0)return;
      const h=group[metric]??={count:0,totalMs:0,maximumMs:0,
        bins:Array(CONTINUITY_LATENCY_BOUNDS_MS.length+1).fill(0)};
      h.count++;h.totalMs+=milliseconds;h.maximumMs=Math.max(h.maximumMs,milliseconds);
      let bucket=CONTINUITY_LATENCY_BOUNDS_MS.findIndex(x=>milliseconds<=x);
      if(bucket<0)bucket=CONTINUITY_LATENCY_BOUNDS_MS.length;
      h.bins[bucket]++;
    }catch{/* observation never participates in execution authority */}
  }
  noteDecision(stage,reason,watch,quote=null,details=null){
    // Diagnostic only. Every event is a sampled decision/evaluation, not an
    // independent opportunity or an authenticated broker receipt.
    try{
      const subreason=QUOTE_SUBREASONS.has(details?.subreason)?details.subreason:null;
      const refusalPhase=QUOTE_REFUSAL_PHASES.has(details?.refusalPhase)?details.refusalPhase:null;
      const requalificationFailure=REQUALIFICATION_FAILURES.has(details?.requalificationFailure)?details.requalificationFailure:null;
      const observation=quote?.quoteObservation||{},key=JSON.stringify([
        watch?.authorizationId||'',watch?.cardFingerprint||'',this.settings().minGameMinutes,this.settings().maxGameMinutes,String(stage||''),String(reason||''),
        String(observation.epoch||''),Number(observation.revision||0),
        Number(quote?.quoteAtMs||quote?.updatedAtMs||0),subreason,refusalPhase,requalificationFailure]);
      if(this.decisionKeys.has(key))return;
      try{if(watch?.parentEntryId){
        const parentId=String(watch.parentEntryId).slice(0,200),atMs=Date.now();
        let row=this.parentDecisionEvidence.get(parentId);
        if(!row){row={parentEntryId:parentId,ticker:String(watch.ticker||'').slice(0,160),eventTicker:String(watch.eventTicker||'').slice(0,160),
          closedAtMs:Number(watch.armedAtMs)||null,parentEntryCents:Number(watch.parentOriginalEntryPriceCents),
          parentExitCents:Number(watch.stopPriceCents),firstAtMs:atMs,saints:{}};}
        const saint=String(watch.saint||'');
        if(saintRole(saint)){
          const prior=row.saints[saint];
          const progress=['strategy_qualified','queued_live_or_sim_execution','seat_reserved'].includes(String(reason));
          const last=progress?prior?.lastProgress:prior?.lastRefusal;
          if(!last||last.reason!==String(reason)||last.stage!==String(stage)||last.cardFingerprint!==watch.cardFingerprint||last.minGameMinutes!==this.settings().minGameMinutes||last.maxGameMinutes!==this.settings().maxGameMinutes||atMs-last.atMs>=30000){
          const card=this.settings().goldenSaints?.[saint],clock=quote?this.regularClockQuote(quote).gameClockState:null;
          const observationEvidence={atMs,stage:String(stage).slice(0,45),reason:String(reason).slice(0,100),
            bid:quote?.yesBid??null,ask:quote?.yesAsk??null,marketStatus:quote?.status??null,marketResult:quote?.result??null,
            bookInvalid:quote?.bookInvalid===true,quoteAtMs:Number(quote?.quoteAtMs||0)||null,
            receivedAtMs:Number(observation.receivedAtMs)||null,clockPhase:clock?.phase??null,
            clockReason:clock?.reason?String(clock.reason).slice(0,160):null,clockSourceAtMs:Number(clock?.sourceObservationAtMs)||null,
            clockActualStartMs:Number(clock?.actualStartMs)||null,clockScheduledStartMs:Number(clock?.scheduledStartMs)||null,
            clockBoundLowerMs:Number(clock?.boundedStartLowerMs)||null,clockBoundUpperMs:Number(clock?.boundedStartUpperMs)||null,
            cardFingerprint:watch.cardFingerprint||null,link:card?.linkEnabled===true,parentRiseCents:card?.parentEntryRiseCents??null,
            minEntryCents:card?.minEntryCents??null,maxEntryCents:card?.maxEntryCents??null,
            minimumReboundCents:card?.minReboundCents??null,minimumCrashCents:card?.minCrashCents??null,
            minimumUpwardTicks:card?.minUpwardTicks??null,maximumSpreadCents:card?.maxSpreadCents??null,
            minimumProfitCents:card?.minProfitNetPerOriginalContractCents??null,
            requiredParentBidCents:card?.parentEntryRiseCents>0&&Number(watch.parentOriginalEntryPriceCents)>0
              &&(watch.role==='REGULAR'||card.linkEnabled!==true)?Number(watch.parentOriginalEntryPriceCents)+card.parentEntryRiseCents:null,
            minGameMinutes:this.settings().minGameMinutes,maxGameMinutes:this.settings().maxGameMinutes};
          row.saints[saint]={...prior,first:prior?.first||observationEvidence,
            ...(progress?{lastProgress:observationEvidence}:{firstRefusal:prior?.firstRefusal||observationEvidence,lastRefusal:observationEvidence})};
          row.lastAtMs=atMs;this.parentDecisionEvidence.delete(parentId);this.parentDecisionEvidence.set(parentId,row);
          while(this.parentDecisionEvidence.size>32)this.parentDecisionEvidence.delete(this.parentDecisionEvidence.keys().next().value);
          }
        }
      }
      }catch{/* bounded parent evidence must not suppress the original decision trace */}
      this.decisionKeys.add(key);
      const progress=['strategy_qualified','queued_live_or_sim_execution','seat_reserved'].includes(String(reason));
      const retryable=/wait|refresh|stale|missing|unavailable|retry|not_ready|busy|unqualified|price_band|rise_unmet|crash_rebound_or_ticks|qualification_expired|book_expired/.test(String(reason));
      this.recordFunnel({candidateId:watch?.authorizationId,parentEntryId:watch?.parentEntryId,
        eventTicker:watch?.eventTicker||quote?.eventTicker,ticker:watch?.ticker||quote?.ticker,
        stage:'r17_'+String(stage||'stage'),status:progress?'progress':retryable?'wait':'refused',reason,
        ...(subreason?{subreason}:{}),...(refusalPhase?{refusalPhase}:{}),
        ...(requalificationFailure?{requalificationFailure}:{} )});
      if(this.decisionKeys.size>512)
        this.decisionKeys.delete(this.decisionKeys.values().next().value);
      const label=`${String(stage||'stage')}:${String(reason||'unknown')}`.slice(0,120);
      if(Object.keys(this.decisionCounts).length<64||Object.hasOwn(this.decisionCounts,label))
        this.decisionCounts[label]=Number(this.decisionCounts[label]||0)+1;
      for(const [group,value] of [['bySubreason',subreason],['byPhase',refusalPhase],
        ['byRequalificationFailure',requalificationFailure]]){
        if(value)this.quoteAdmissionCounts[group][value]=Number(this.quoteAdmissionCounts[group][value]||0)+1;
      }
      this.decisionEvents.push({atMs:Date.now(),stage:String(stage||'').slice(0,45),
        reason:String(reason||'').slice(0,100),saint:String(watch?.saint||'').slice(0,32),
        ticker:String(watch?.ticker||'').slice(0,160),
        authorizationId:String(watch?.authorizationId||'').slice(0,100),
        cardFingerprint:String(watch?.cardFingerprint||'').slice(0,90),
        quoteAtMs:Number(quote?.quoteAtMs||quote?.updatedAtMs||0)||null,
        quoteEpoch:String(observation.epoch||'').slice(0,80),
        quoteRevision:Number(observation.revision||0),mode:this.scope().mode,
        ...(subreason?{subreason}:{}),...(refusalPhase?{refusalPhase}:{}),
        ...(requalificationFailure?{requalificationFailure}:{}),
        ...(details?{details}:{} )});
      if(this.decisionEvents.length>128)this.decisionEvents.shift();
    }catch{/* optional evidence may never block trading or protection */}
  }
  recordFunnel(event){
    try{this.engine.recordTradingFunnelStage?.({...event,atMs:Date.now()});}
    catch{/* optional diagnostics never change trading authority */}
  }
  decisionTraceSnapshot(){return {version:'R17-DECISION-TRACE-1',
    countingRule:'bounded deduplicated evaluation stages, NOT independent opportunities or fills',
    source:'R17 GoldenSaintRuntime',totalRetained:this.decisionEvents.length,
    byStageReason:{...this.decisionCounts},events:[...this.decisionEvents],
    parentDecisionEvidence:{version:'R48-PARENT-DECISIONS-1',countingRule:'first and sampled last progress/refusal for 32 parents, current process/scope only; not complete history',rows:[...this.parentDecisionEvidence.values()]},
    quoteAdmission:{version:'R41-QUOTE-ADMISSION-1',
      countingRule:'bounded deduplicated evaluation stages, NOT independent opportunities or fills',
      bySubreason:{...this.quoteAdmissionCounts.bySubreason},
      byPhase:{...this.quoteAdmissionCounts.byPhase},
      byRequalificationFailure:{...this.quoteAdmissionCounts.byRequalificationFailure}},
    limitations:['process_local_since_restart','bounded_parent_card_context_not_complete_history','not_matched_sim_live_tape']};}
  settings(){return this.engine.settings;}
  scope(){return scopedSettings(this.settings());}
  // Preserve the strategy's price/revision tape while consulting the current
  // same-event authority. Refreshes on another sibling must be immediately
  // reusable; copying a clock never renews its provider observation timestamp.
  regularClockQuote(quote){
    const event=String(quote?.eventTicker||quote?.ticker||'');
    const current=this.engine.market?.getQuote?.(quote?.ticker);
    if(current&&String(current.eventTicker||current.ticker||'')!==event)
      return {...quote,gameClockIdentityMismatch:true};
    const scopeKey=JSON.stringify(this.scope());
    const memo=this.clockRefreshMemo.get(event);
    const states=[this.engine.currentGameClockState?.(event),current?.gameClockState,
      quote?.gameClockState,memo?.scopeKey===scopeKey?memo.state:null]
      .map(raw=>normalizeGameClockState(raw,event)).filter(Boolean);
    // An explicit foreign-event state never grants authority to this market.
    if(states.some(state=>state.eventTicker!==event))
      return {...quote,gameClockIdentityMismatch:true};
    // Use the shared provider-observation ordering. Local checked-at churn
    // must not let an older response erase newer proof or a real conflict.
    const state=latestSameEventClockState(event,...states);
    return {...quote,
      ...(current?{status:current.status??quote?.status,result:current.result??quote?.result}:{}),
      gameClockState:state||quote?.gameClockState,
      gameStartTimeMs:state?.confirmed===true?Number(state.actualStartMs)||null:null};
  }
  regularClockAssessment(quote,settings=this.settings(),now=Date.now(),stage='REGULAR_SAINT'){
    const current=this.regularClockQuote(quote);
    return {quote:current,decision:current.gameClockIdentityMismatch
      ?{action:'BLOCK',reason:'clock_event_identity_mismatch'}
      :regularWindowDecision(current,settings,now,stage)};
  }
  regularClockDecision(quote,settings=this.settings(),now=Date.now(),stage='REGULAR_SAINT'){
    return this.regularClockAssessment(quote,settings,now,stage).decision;
  }
  // Only qualified REGULAR capital entries request official data. All gates
  // consume the same inexpensive snapshot contract; network/SQL work happens
  // only when existing sporting evidence is missing or actually stale.
  async regularClockPreflight(quote,stage='REGULAR_SAINT'){
    const scopeKey=JSON.stringify(this.scope()),generation=this.executionGeneration,now=Date.now();
    const applyCurrent=()=>{
      const {quote:current,decision}=this.regularClockAssessment(quote,this.settings(),Date.now(),stage);
      if(current.gameClockState){
        quote.gameClockState=current.gameClockState;
        quote.gameStartTimeMs=current.gameStartTimeMs;
      }
      return decision;
    };
    let decision=applyCurrent();
    const event=String(quote?.eventTicker||quote?.ticker||'');
    if(decision.action!=='ALLOW'&&event)this.sampleClockWait(event,quote,decision.reason);
    if(decision.action==='ALLOW'||!this.engine?.refreshGameClockForQuote
      ||!needsClockRefresh(decision))
      return {decision,quote};
    const key=JSON.stringify([scopeKey,event]);
    // Join an already running sibling lookup before applying retry pacing.
    // Pacing never suppresses a fresh result that became available meanwhile.
    let pending=this.clockRefreshPromises.get(key);
    if(pending)this.stats.clockSharedRefreshes++;
    if(!pending){
      const priorProbe=this.clockRefreshMemo.get(event);
      if(priorProbe?.scopeKey===scopeKey&&now<priorProbe.nextAtMs)
        return {decision,quote};
      const target=this.engine.market?.getQuote?.(quote?.ticker)||quote;
      this.stats.clockProviderRefreshes++;
      pending=Promise.resolve().then(()=>this.engine.refreshGameClockForQuote(target,
        {forceFresh:true,clockOnly:true})).catch(()=>null);
      this.clockRefreshPromises.set(key,pending);
      pending.finally(()=>{if(this.clockRefreshPromises.get(key)===pending)this.clockRefreshPromises.delete(key);});
    }
    const refreshed=await pending;
    if(generation!==this.executionGeneration||scopeKey!==JSON.stringify(this.scope()))
      return {decision:{action:'BLOCK',reason:'clock_scope_changed'},quote};
    if(refreshed?.gameClockState){
      // The shared result is available to every sibling even with test/backward
      // compatible engines that have no in-memory event-authority accessor.
      const prior=this.clockRefreshMemo.get(event);
      this.clockRefreshMemo.set(event,{scopeKey,nextAtMs:prior?.nextAtMs||0,
        state:refreshed.gameClockState});
    }
    decision=applyCurrent();
    let retryMs=decision.action==='ALLOW'?0:
      decision.revisableSchedule?GAME_CLOCK_AUTHORITY.milestoneForceRefreshMinIntervalMs:
        ['live_start_unknown','game_clock_conflict'].includes(decision.reason)?10000:2000;
    const completedAt=Date.now(),nextDiscovery=Number(refreshed?.nextMilestoneDiscoveryAtMs||0);
    // Only the resolver's exact clean-negative cache can extend this retry.
    // Current authority was reapplied above; positive/stale/error paths retain
    // their own refresh policy and evidence changes still invalidate the memo.
    if(decision.reason==='live_start_unknown'&&Number.isFinite(nextDiscovery)
      &&nextDiscovery>completedAt&&nextDiscovery-completedAt<=GAME_CLOCK_AUTHORITY.milestoneForceRefreshMinIntervalMs){
      if(nextDiscovery-completedAt>retryMs)this.stats.clockNegativeResolutionsDeferred++;
      retryMs=Math.max(retryMs,nextDiscovery-completedAt);
    }
    // The authority owns the backoff for an exact non-authorizing slow or
    // delayed sporting response. Reusing this absolute deadline never renews
    // provider timestamps or converts a denial into permission to trade.
    const nextRecovery=Number(refreshed?.nextLiveRecoveryAtMs||0);
    if(['live_start_unknown','sporting_evidence_stale_or_unverified'].includes(decision.reason)
      &&Number.isFinite(nextRecovery)&&nextRecovery>0
      &&nextRecovery<=completedAt+GAME_CLOCK_AUTHORITY.liveRecoveryMaximumDelayMs){
      const boundedRetry=Math.max(1,nextRecovery-completedAt);
      if(boundedRetry<retryMs)this.stats.clockUnusableRecoveryScheduled++;
      retryMs=Math.min(retryMs,boundedRetry);
    }
    const state=this.clockRefreshMemo.get(event)?.state||null;
    this.clockRefreshMemo.delete(event);
    this.clockRefreshMemo.set(event,{scopeKey,state,nextAtMs:completedAt+retryMs});
    if(this.clockRefreshMemo.size>512)this.clockRefreshMemo.delete(this.clockRefreshMemo.keys().next().value);
    return {decision,quote};
  }
  async audit(event,fields,level='info'){try{await this.engine.db.audit(level,`r17_${event}`,fields);}catch{}}
  onQuote(tickerOrQuote){
    this.resetScope();
    const quote=tickerOrQuote&&typeof tickerOrQuote==='object'?tickerOrQuote:null;
    const key=String(quote?.ticker||tickerOrQuote||'');
    if(!this.started||!this.activeTickers.has(key))return;
    // Broker observation revisions must not disappear behind the original
    // 90ms wake coalescing: four distinct upward ticks can arrive within 90ms.
    // Bounded per-ticker queue is a *signal* tape, never execution-book proof.
    const observation=quote?.quoteObservation;
    if(quote&&Number.isSafeInteger(Number(observation?.revision))&&Number(observation.revision)>0
      &&String(observation.epoch||'')===String(this.engine.market?.quoteEpoch||'')){
      const existing=this.quoteSamples.get(key)||[];
      if(!existing.some(q=>Number(q.quoteObservation?.revision)===Number(observation.revision))){
        existing.push({...quote});
        // A bounded tape must not silently award upward ticks across missing
        // quotes. Record any overwritten revision as a trend discontinuity.
        if(existing.length>R17_FEED_POLICY.quoteTapeMaximumPerTicker){
          const dropped=existing.shift();
          const through=Number(dropped?.quoteObservation?.revision||0);
          this.quoteTapeGap.set(key,{epoch:String(dropped?.quoteObservation?.epoch||''),through});
          this.stats.quoteQueueOverflow++;
        }
        this.quoteSamples.set(key,existing);
        this.stats.quotesPreserved++;
        // Never evict a ticker that still has unprocessed durable quote tape.
        // The production active universe is smaller than this generous bound.
        if(this.quoteSamples.size>R17_FEED_POLICY.quoteTapeMaximumTickers)
          this.stats.lastError='r17_quote_tape_ticker_capacity_exceeded';
      }
    }
    this.pendingQuoteTickers.add(key);
    this.scheduleWake(90);
  }
  wakeClockEvent(event,wait=null){
    const candidates=new Set([...this.activeTickers,...this.quoteSamples.keys(),...(wait?.tickers||[])]);
    let affected=0;
    for(const ticker of candidates){
      const quote=this.engine.market?.getQuote?.(ticker)||this.quoteSamples.get(ticker)?.at(-1);
      if(String(quote?.eventTicker||quote?.ticker||'')!==event&&!wait?.tickers?.has(ticker))continue;
      this.pendingQuoteTickers.add(ticker);affected++;
    }
    if(affected)this.requestTick();
    return affected;
  }
  onGameClockEvidence(eventTicker,evidence=null){
    this.resetScope();
    if(!this.started||this.engine.shuttingDown)return 0;
    const event=String(eventTicker||'');if(!event)return 0;
    const state=latestSameEventClockState(event,this.engine.currentGameClockState?.(event),evidence);
    // A routine recheck or equal LIVE heartbeat is not a new opportunity.
    // Proof, permission and terminal transitions are; provider timestamps
    // remain untouched and are still checked at every capital boundary.
    const now=Date.now(),authorized=isEntryAuthorizedGameClockState(state,event,now);
    const signature=JSON.stringify([state?.phase,state?.milestoneId,state?.actualStartMs,
      state?.boundedStartLowerMs,state?.boundedStartUpperMs,state?.scheduledStartMs,
      state?.scheduleReferenceMilestoneId,state?.source,state?.occurrenceConflict,
      state?.liveStatus,state?.liveDataDelayed,state?.entryAuthorized,
      authorized]);
    const previous=this.clockEvidenceVersions.get(event);
    const recoveredAfterExpiry=authorized&&previous&&Number(previous.authorizedUntilMs||0)<now;
    this.clockEvidenceVersions.delete(event);this.clockEvidenceVersions.set(event,{signature,
      authorizedUntilMs:authorized?Number(state.evidenceObservedAtMs)+GAME_CLOCK_AUTHORITY.entryAuthorizationMaxAgeMs:0});
    if(this.clockEvidenceVersions.size>512)this.clockEvidenceVersions.delete(this.clockEvidenceVersions.keys().next().value);
    if(previous?.signature===signature&&!recoveredAfterExpiry)return 0;
    const memo=this.clockRefreshMemo.get(event);
    if(memo)memo.nextAtMs=0;
    const wait=this.clockWaits.get(event);
    if(wait)wait.dueAtMs=Date.now();
    const affected=this.wakeClockEvent(event,wait);
    this.drainClockWaits();
    return affected;
  }
  async armAthena(parentId){
    const s=this.settings();if(!s||!parentId)return deny('r17_athena_arm_scope_invalid');
    let result;
    try{result=await this.store.armAthena(parentId,s);}
    catch(error){this.stats.denied++;this.noteDecision('parent_loss',parentRefusal(error),{authorizationId:parentId,saint:'Athena Exclamation'});throw error;}
    this.recordArmedOutcome('athena',result);
    this.stats.armed+=Number(result?.created||0);
    if(result?.created){this.tickerCohortDirty=true;this.forceFullPage=true;this.requestTick();}
    return result;
  }
  async armCapitalLoss(entry){
    if(!entry?.id||!String(entry.conceptName||'').startsWith('R17:'))return deny('r17_not_a_capital_saint');
    const s=this.settings();
    if(entry.systemName!==s.systemName||entry.ownerId!==s.ownerId||entry.mode!==s.mode
       ||Number(entry.shadowEpoch)!==Number(s.resetTimestampMs||0))return deny('r17_loss_scope_changed');
    let result;
    try{result=await this.store.armCapitalLoss(entry.id,s);}
    catch(error){this.stats.denied++;this.noteDecision('parent_loss',parentRefusal(error),{authorizationId:entry.id,saint:saintRole(entry.conceptName)?.name});throw error;}
    this.recordArmedOutcome('recovery',result,entry);
    this.stats.armed+=Number(result?.created||0);
    if(result?.created){this.tickerCohortDirty=true;this.forceFullPage=true;this.requestTick();}
    return result;
  }
  recordArmedOutcome(kind,result,parent=null){
    if(result?.ok!==true)return;
    const identity={eventTicker:result.eventTicker||parent?.eventTicker,
      ticker:result.ticker||parent?.ticker};
    if(kind==='athena'){
      this.recordFunnel({...identity,candidateId:result.parentEntryId,
        stage:'athena_stop_verified',status:'progress',reason:result.parentExecutionClass==='CAPITAL'?'native_athena_capital_net_loss_verified':'native_shadow_net_loss_verified'});
      for(const watch of result.watches||[])this.recordFunnel({...identity,
        candidateId:watch.authorizationId,parentEntryId:result.parentEntryId,
        stage:watch.created?'regular_watch_created':'regular_watch_existing',
        status:'progress',reason:watch.created?'native_unique_watch_committed':'native_existing_authorization'});
    }else{
      this.recordFunnel({...identity,candidateId:result.parentEntryId,parentEntryId:parent?.sourceTradeId,
        stage:'capital_position_closed_verified',status:'progress',reason:'native_reconciled_parent_closed'});
      this.recordFunnel({...identity,candidateId:result.parentEntryId,parentEntryId:parent?.sourceTradeId,
        stage:'capital_net_loss_verified',status:'progress',reason:'native_reconciled_net_loss'});
      if(['Aquarius','Pisces'].includes(result.nextSaint))this.recordFunnel({...identity,candidateId:result.authorizationId,parentEntryId:result.parentEntryId,
        stage:result.created?(result.nextSaint==='Aquarius'?'aquarius_authorized':'pisces_authorized'):'recovery_watch_existing',
        status:'progress',reason:result.created?'native_unique_recovery_watch_committed':'native_existing_authorization'});
    }
  }
  start(){
    this.resetScope();
    if(this.started){this.drainClockWaits();this.drainExecutionQueue();this.requestTick();return;}
    this.started=true;this.executionGeneration++;
    this.timer=setInterval(()=>{void this.tick();},R17_FEED_POLICY.fullPageIntervalMs);
    this.timer.unref?.();
    // Crash recovery/history replay is independent of the market-quote path.
    // A slow historical SQL reader must not delay a 4-up-tick signal.
    this.recoveryTimer=setInterval(()=>{void this.replayRecoveryLane();},5000);
    this.recoveryTimer.unref?.();
    void this.replayRecoveryLane();this.requestTick();
  }
  stop(){
    this.started=false;clearInterval(this.timer);this.timer=null;
    clearInterval(this.recoveryTimer);this.recoveryTimer=null;
    this.resetScope(this.settings(),{force:true});
  }
  // An explicit reset and lazy scope changes share the same invalidation.
  // In-flight counters stay owned by their finally blocks. Clearing them
  // here would permit new work to exceed the concurrency limits on restart.
  resetScope(settings=this.settings(),{force=false}={}){
    const key=JSON.stringify(scopedSettings(settings));
    if(!force&&key===this.scopeKey)return false;
    this.scopeKey=key;
    if(this.wakeTimer)clearTimeout(this.wakeTimer);
    if(this.clockWakeTimer)clearTimeout(this.clockWakeTimer);
    this.clockWakeTimer=null;this.clockWakeAtMs=0;
    this.wakeTimer=null;this.wakeAtMs=0;this.activeTickers.clear();this.watchInterest.clear();
    this.pendingQuoteTickers.clear();this.quoteSamples.clear();
    this.quotePageLastAtMs.clear();this.quotePageCursor.clear();
    this.quotePageBoundary.clear();
    this.quotePageFailed.clear();this.quoteTapeGap.clear();
    this.executionQueue.clear();this.capacityWaitTickers.clear();this.executionGeneration++;
    this.lastObservedAdmissionReady=false;this.lastAdmissionEvidenceAtMs=0;this.lastAdmissionMeasuredAtMs=0;
    this.pageCursor=null;this.recoveryCursor=null;this.forceFullPage=true;
    this.lastFullPageAtMs=0;this.sweepRetryAtMs=0;this.lastRecoverySweepAtMs=0;this.lastNoSeatSweepAtMs=0;
    this.lastSaintEvidenceSweepAtMs=0;this.saintEvidenceCursor=null;
    this.clockRefreshPromises.clear();this.clockRefreshMemo.clear();
    this.clockWaits.clear();this.clockEvidenceVersions.clear();this.clockWaitEvidence.clear();this.parentDecisionEvidence.clear();
    this.tickerCohortStart=null;this.tickerCohortNext=null;
    this.tickerCohortRefreshPhase=0;this.tickerCohortAccepted=false;
    this.tickerCohortAtMs=0;this.tickerCohortDirty=true;this.tickerCardSignature='';
    this.cardRevalidationCursor=null;this.cardRevalidationScope='';this.cardRevalidationComplete=false;
    this.receiptRepairCursor=null;this.receiptRepairComplete=false;
    this.terminalProbeAtMs.clear();this.lastTerminalProofs.clear();
    this.engine.market?.setR17WatchTickers?.([],{refreshPhase:0});
    if(this.started)this.requestTick();
    return true;
  }
  // Earliest deadline wins: a ticker that becomes due while another ticker
  // is cooling down must not inherit the previous ticker's 250ms wait.
  // Coalescing still ensures only one wake timer exists per runtime.
  scheduleWake(delayMs){
    if(!this.started||this.engine.shuttingDown)return;
    const delay=Math.max(0,Math.ceil(delayMs));
    const dueAt=Date.now()+delay;
    if(this.wakeTimer&&this.wakeAtMs<=dueAt)return;
    if(this.wakeTimer)clearTimeout(this.wakeTimer);
    this.wakeAtMs=dueAt;
    this.wakeTimer=setTimeout(()=>{
      this.wakeTimer=null;this.wakeAtMs=0;this.stats.wakeCallbacks++;void this.tick();
    },delay);
    this.wakeTimer.unref?.();
  }
  requestTick(){if(!this.started)return;
    if(this.busy){this.tickAgain=true;return;}
    this.scheduleWake(0);
  }
  requestQuotePageAfter(delayMs){this.scheduleWake(Math.max(1,delayMs));}
  onLiveAdmissionRestored(){
    if(!this.started||this.scope().mode!=='LIVE')return false;
    // Coalesce changes from protection and account refresh into one prompt
    // reconsideration. Do not start a 250ms SQL polling loop while disarmed.
    const now=Date.now();
    if(this.liveExecutionReady()!==true)return false;
    if(!this.lastObservedAdmissionReady){
      this.lastAdmissionEvidenceAtMs=Math.max(now,this.lastAdmissionEvidenceAtMs+1);
      this.lastObservedAdmissionReady=true;
    }
    if(now-this.lastLiveAdmissionWakeAtMs<1000)return false;
    this.lastLiveAdmissionWakeAtMs=now;
    if(!this.activeTickers.size)this.forceFullPage=true;
    else for(const ticker of this.activeTickers)this.pendingQuoteTickers.add(ticker);
    this.requestTick();return true;
  }
  // No duplicated deferred-qualification objects or broker intents. A WATCHING
  // row already retains source-authenticated observation provenance and full
  // strategy geometry. If LIVE is temporarily unavailable, periodic scoped
  // pages reconsider the SAME durable row without requiring a new quote tick.
  // This also works after restart, once MarketHub has fresh authenticated
  // evidence. Expired/changed/terminal evidence never mints a BUY intent.
  currentQuoteMatchesPersistedWatch(watch,raw,epoch){
    const saved=r17PersistedObservationQuote(watch);
    const obs=raw?.quoteObservation||{},prior=saved?.quoteObservation||{};
    return Boolean(saved&&raw&&String(raw.ticker||'')===String(watch.ticker)
      &&String(raw.eventTicker||raw.ticker||'')===String(watch.eventTicker)
      &&String(obs.epoch||'')===epoch&&String(prior.epoch||'')===epoch
      &&Number(obs.revision)===Number(prior.revision)
      &&Number(obs.receivedAtMs)===Number(prior.receivedAtMs)
      &&Number(raw.quoteAtMs||raw.updatedAtMs||0)===Number(saved.quoteAtMs)
      &&Number(raw.yesBid)===Number(saved.yesBid)
      &&Number(raw.yesAsk)===Number(saved.yesAsk));
  }
  sampleClockWait(event,quote,reason){
    // Bounded, read-only observation. One sample per event/reason/30s, not
    // per Saint or quote. No provider requests, SQL, or admission changes.
    try{
      const now=Date.now(),previous=this.clockWaitEvidence.get(event);
      if(previous?.verdict===reason&&now-previous.atMs<30000)return;
      const state=this.regularClockQuote(quote).gameClockState;
      const evidence=state?.evidence||{},live=evidence.liveData||evidence.currentLiveData||{};
      const str=v=>v==null?null:String(v).slice(0,160);
      this.clockWaitEvidence.delete(event);
      this.clockWaitEvidence.set(event,{atMs:now,eventTicker:event,ticker:str(quote?.ticker),
        verdict:reason,phase:str(state?.phase),cause:str(state?.reason),
        milestoneId:str(state?.milestoneId),discoverySource:str(state?.milestoneDiscoverySource),
        milestoneReason:str(evidence.milestoneReason),liveClassification:str(live.classification||state?.liveStatus),
        providerDelayed:live.delayed===true||state?.liveDataDelayed===true,
        providerError:Boolean(evidence.liveError||evidence.statsError||evidence.milestoneError),
        pregameAccepted:state?.pregameObservationAccepted===true,
        pregameAtMs:Number(state?.pregameObservedAtMs)||null,
        sourceObservedAtMs:Number(state?.sourceObservationAtMs)||null,
        evidenceObservedAtMs:Number(state?.evidenceObservedAtMs)||null,
        occurrenceAtMs:Number(state?.occurrenceTimeMs)||null,
        scheduledAtMs:Number(state?.scheduledStartMs||state?.milestoneStartMs)||null,
        boundedLowerMs:Number(state?.boundedStartLowerMs)||null,
        boundedUpperMs:Number(state?.boundedStartUpperMs)||null,
        minGameMinutes:Number(this.settings().minGameMinutes||0),
        maxGameMinutes:Number(this.settings().maxGameMinutes||0)});
      while(this.clockWaitEvidence.size>64)this.clockWaitEvidence.delete(this.clockWaitEvidence.keys().next().value);
    }catch{/* diagnostic only */}
  }
  deferRegularClockCandidate(watch,quote,scope){
    if(saintRole(watch?.saint)?.role!=='REGULAR')return false;
    const decision=this.regularClockDecision(quote);
    const event=String(quote?.eventTicker||quote?.ticker||'');
    if(decision.action==='ALLOW'){
      const prior=this.clockWaits.get(event);
      if(prior&&!prior.running){this.clockWaits.delete(event);this.wakeClockEvent(event,prior);}
      return false;
    }
    this.stats.clockDeferred++;
    this.noteDecision('clock_wait',decision.reason,watch,quote);
    if(!event||!validScope(scope,this.scope()))return true;
    this.sampleClockWait(event,quote,decision.reason);
    const retryable=needsClockRefresh(decision)||decision.reason==='minimum_game_time_wait';
    if(!retryable){
      // FINAL and a proven elapsed maximum are not periodic refresh jobs.
      // A meaningful authority/card/quote change still rechecks this row.
      const prior=this.clockWaits.get(event);
      if(prior&&!prior.running)this.clockWaits.delete(event);
      return true;
    }
    const now=Date.now(),scopeKey=JSON.stringify(scope),memo=this.clockRefreshMemo.get(event);
    const refreshAt=Math.max(now,memo?.scopeKey===scopeKey?Number(memo.nextAtMs)||0:0);
    const dueAtMs=decision.reason==='minimum_game_time_wait'
      ?decision.revisableSchedule?Math.min(Math.max(now,Number(decision.nextEligibleAtMs)||now),refreshAt)
        :Math.max(now,Number(decision.nextEligibleAtMs)||now)
      :refreshAt;
    let wait=this.clockWaits.get(event);
    if(!wait){
      if(this.clockWaits.size>=R17_FEED_POLICY.clockWaitMaximumEvents){
        // Give new due work a slot held by the most distant parked retry.
        // Otherwise 256 permanently unknown events could monopolize the map
        // forever. In-flight/due work is never evicted; durable scope pages
        // rehydrate the displaced event using its unchanged retry memo.
        let replace=null;
        for(const candidate of this.clockWaits.values())
          if(!candidate.running&&candidate.dueAtMs>now&&candidate.dueAtMs>=dueAtMs
            &&(!replace||candidate.dueAtMs>replace.dueAtMs))replace=candidate;
        this.stats.clockWaitCapacity++;
        if(replace)this.clockWaits.delete(replace.event);
        else return true;
      }
      wait={event,scope,generation:this.executionGeneration,tickers:new Set(),
        ticker:String(watch?.ticker||quote?.ticker||''),dueAtMs,running:false};
      this.clockWaits.set(event,wait);
    }else if(!wait.running){
      // Recompute from current settings/evidence, including a changed window.
      wait.dueAtMs=dueAtMs;
    }
    if(wait.tickers.size<R17_FEED_POLICY.maximumWatchedTickers)
      wait.tickers.add(String(watch?.ticker||quote?.ticker||''));
    this.drainClockWaits();
    return true;
  }
  scheduleClockWait(){
    let next=Infinity;
    if(this.started&&!this.engine.shuttingDown&&this.engine.running&&this.settings().engineActive===true
      &&this.clockRefreshRunning<R17_FEED_POLICY.clockRefreshConcurrency){
      for(const wait of this.clockWaits.values())if(!wait.running)next=Math.min(next,wait.dueAtMs);
    }
    const now=Date.now();
    const delay=Number.isFinite(next)?Math.max(0,Math.min(2_147_483_647,Math.ceil(next-now))):null;
    const due=delay===null?0:now+delay;
    // Repeated identical refusals must not cancel/reallocate the same wake.
    // A changed earliest deadline, scope reset or stop still cancels it.
    if(this.clockWakeTimer&&delay!==null&&this.clockWakeAtMs===due)return;
    if(this.clockWakeTimer)clearTimeout(this.clockWakeTimer);
    this.clockWakeTimer=null;this.clockWakeAtMs=0;
    if(delay===null)return;
    this.clockWakeAtMs=due;
    this.clockWakeTimer=setTimeout(()=>{
      this.clockWakeTimer=null;this.clockWakeAtMs=0;this.drainClockWaits();
    },delay);
    this.clockWakeTimer.unref?.();
  }
  drainClockWaits(){
    if(!this.started||this.engine.shuttingDown||!this.engine.running||this.settings().engineActive!==true)return;
    const now=Date.now();
    for(const [event,wait] of this.clockWaits){
      if(this.clockRefreshRunning>=R17_FEED_POLICY.clockRefreshConcurrency)break;
      if(wait.running||wait.dueAtMs>now)continue;
      if(wait.generation!==this.executionGeneration||!validScope(wait.scope,this.scope())){
        this.clockWaits.delete(event);continue;
      }
      wait.running=true;this.clockRefreshRunning++;
      void Promise.resolve().then(async()=>{
        if(!this.started||wait.generation!==this.executionGeneration
          ||!validScope(wait.scope,this.scope()))return;
        const targets=[wait.ticker,...wait.tickers];let quote=null,fallback=null;
        for(const ticker of targets){
          const current=this.engine.market?.getQuote?.(ticker);
          if(current&&String(current.eventTicker||current.ticker||'')!==event)continue;
          const candidate=current||this.quoteSamples.get(ticker)?.at(-1);
          if(candidate&&String(candidate.eventTicker||candidate.ticker||'')===event){quote=candidate;break;}
          if(!candidate&&!fallback)fallback={ticker,eventTicker:event};
        }
        quote=quote||fallback;
        // A reused ticker may not transport another event's authority; a
        // valid sibling may still own this event's pending refresh.
        if(!quote)return {decision:{action:'BLOCK',reason:'clock_event_identity_mismatch'}};
        return this.regularClockPreflight({...quote});
      }).then(result=>{
        if(!result||!this.started||wait.generation!==this.executionGeneration
          ||!validScope(wait.scope,this.scope())||this.clockWaits.get(event)!==wait)return;
        const decision=result.decision;
        if(decision.action==='ALLOW'){
          this.clockWaits.delete(event);this.wakeClockEvent(event,wait);
        }else if(decision.reason==='minimum_game_time_wait'){
          const eligible=Number(decision.nextEligibleAtMs)||Date.now()+2000;
          const retry=Number(this.clockRefreshMemo.get(event)?.nextAtMs)||Date.now()+GAME_CLOCK_AUTHORITY.milestoneForceRefreshMinIntervalMs;
          wait.dueAtMs=Math.max(Date.now()+1,decision.revisableSchedule?Math.min(eligible,retry):eligible);
        }else if(needsClockRefresh(decision)){
          const memo=this.clockRefreshMemo.get(event);
          wait.dueAtMs=Math.max(Date.now()+1,Number(memo?.nextAtMs)||Date.now()+2000);
        }else this.clockWaits.delete(event);
      }).catch(error=>{
        wait.dueAtMs=Date.now()+2000;
        this.stats.lastError=String(error?.message||error).slice(0,200);
      }).finally(()=>{
        this.clockRefreshRunning--;this.stats.clockRefreshCompleted++;
        // Move a denied event behind other due events, retaining one retry.
        if(this.clockWaits.get(event)===wait){
          wait.running=false;this.clockWaits.delete(event);this.clockWaits.set(event,wait);
        }
        this.drainClockWaits();
      });
    }
    this.scheduleClockWait();
  }
  queueExecution(watch,card,quote,scope){
    this.resetScope();
    if(!this.started||this.engine.shuttingDown||!validScope(scope,this.scope()))return false;
    if(this.deferRegularClockCandidate(watch,quote,scope))return false;
    const key=String(watch?.authorizationId||'');
    if(!key||this.executionQueue.has(key)||this.executionInFlight.has(key))return false;
    if(this.executionQueue.size>=48){
      this.stats.executionQueueFull++;
      if(watch?.ticker)this.capacityWaitTickers.add(String(watch.ticker));
      return false;
    }
    this.executionQueue.set(key,{watch,card,quote,scope,generation:this.executionGeneration});
    this.stats.executionQueued++;this.drainExecutionQueue();return true;
  }
  drainExecutionQueue(){
    if(!this.started||this.engine.shuttingDown||!this.engine.running)return;
    while(this.executionRunning<2&&this.executionQueue.size){
      const [key,item]=this.executionQueue.entries().next().value;
      this.executionQueue.delete(key);
      if(item.generation!==this.executionGeneration||!validScope(item.scope,this.scope()))continue;
      // Queue wait can outlast the ten-second permission. Re-route before
      // spending a capital worker; executeWatch still repeats every gate.
      if(this.deferRegularClockCandidate(item.watch,item.quote,item.scope))continue;
      this.executionInFlight.add(key);
      this.executionRunning++;
      void Promise.resolve().then(async()=>{
        if(!this.started||item.generation!==this.executionGeneration
          ||!validScope(item.scope,this.scope()))return deny('r17_execution_generation_changed');
        // executeWatch always performs a FRESH broker book/cash verification.
        // A queued price observation is NEVER treated as execution authority.
        return this.executeWatch(item.watch,item.card,item.quote,item.scope,item.generation);
      }).then(result=>{
        if(item.generation!==this.executionGeneration||!validScope(item.scope,this.scope()))return;
        this.noteDecision('entry_result',result?.ok?'seat_reserved':result?.reason||'not_reserved',
          item.watch,item.quote);
      }).catch(error=>{
        this.stats.executionErrors++;
        this.stats.lastError=String(error?.message||error).slice(0,200);
        void this.audit('entry_lane_failure',{reason:this.stats.lastError});
      }).finally(()=>{
        this.stats.executionCompleted++;
        this.executionRunning--;this.executionInFlight.delete(key);
        // Do not launch another task in a stopped or changed generation.
        this.drainExecutionQueue();
        if(this.started&&this.capacityWaitTickers.size&&this.executionQueue.size<48){
          for(const ticker of this.capacityWaitTickers)this.pendingQuoteTickers.add(ticker);
          this.capacityWaitTickers.clear();this.requestTick();
        }
      });
    }
  }
  async replayRecoveryLane(){
    this.resetScope();
    if(!this.started||this.recoveryBusy||this.engine.shuttingDown||!this.engine.running)return;
    this.recoveryBusy=true;const scope=this.scope(),generation=this.executionGeneration;
    try{
      // Each lane owns a bounded, separately validated transaction. A failed
      // abandoned claim or metadata repair must not suppress a committed
      // parent-loss replay (and vice versa). Never bypass the lane's guards.
      const tasks=[['claim_recovery',()=>this.replayAbandonedNoSeatClaims(scope)],
        ['loss_replay',()=>this.replayMissedRecoveryArms(scope)],
        ['card_revalidation',()=>this.revalidateChangedWatchCards(scope)],
        ['seat_metadata',()=>this.repairAuthenticatedSeatMetadata(scope)],
        ['exit_evidence',()=>this.requestClosedSaintEvidenceRepair(scope,generation)]];
      for(const [stage,run] of tasks){
        if(!this.started||this.engine.shuttingDown||!this.engine.running
          ||generation!==this.executionGeneration||!validScope(scope,this.scope()))break;
        try{await run();}
        catch(error){
          this.stats.lastError=String(error?.message||error).slice(0,200);
          void this.audit('recovery_lane_failure',{stage,reason:this.stats.lastError});
        }
      }
    }finally{this.recoveryBusy=false;}
  }
  // Settings edits reconcile remaining logical seats in the existing bounded
  // recovery lane. An optional repair transaction cannot hold up quote pages,
  // execution-book work, or protective exits.
  async revalidateChangedWatchCards(scope){
    const generation=this.executionGeneration;
    if(typeof this.store.revalidateUnseatedWatches!=='function')return;
    const cards=this.settings().goldenSaints||{};
    const signature=JSON.stringify([scope,ALL_SAINTS.map(saint=>[
      saint,cards[saint]?.enabled===true?r17CardFingerprint(cards[saint]):null])]);
    if(signature!==this.cardRevalidationScope){
      this.cardRevalidationScope=signature;this.cardRevalidationCursor=null;this.cardRevalidationComplete=false;
    }
    if(this.cardRevalidationComplete)return;
    const result=await this.store.revalidateUnseatedWatches(scope,
      {after:this.cardRevalidationCursor,limit:40,now:Date.now()});
    if(generation!==this.executionGeneration||!validScope(scope,this.scope())||signature!==this.cardRevalidationScope)return;
    this.cardRevalidationCursor=result?.morePossible?result.nextCursor:null;
    this.cardRevalidationComplete=result?.ok===true&&result.morePossible!==true;
    this.stats.watchesRevalidated+=Number(result?.revalidated||0);
    this.stats.watchRevalidationSkipped+=Number(result?.skipped||0);
    if(Number(result?.revalidated)>0){
      this.tickerCohortDirty=true;this.forceFullPage=true;this.requestTick();
      await this.audit('eligible_watch_cards_revalidated',{
        revalidated:Number(result.revalidated),skipped:Number(result.skipped||0),
        resetEpoch:scope.resetEpoch,mode:scope.mode});
    }
  }
  async repairAuthenticatedSeatMetadata(scope){
    if(this.receiptRepairComplete)return;
    if(scope.mode!=='LIVE'){this.receiptRepairComplete=true;return;}
    const generation=this.executionGeneration;
    const result=await this.store.repairAuthenticatedReceiptSeats(scope,{
      after:this.receiptRepairCursor,limit:40});
    if(generation!==this.executionGeneration||!validScope(scope,this.scope())||!result?.ok)return;
    this.receiptRepairCursor=result.nextCursor||null;
    this.receiptRepairComplete=result.morePossible!==true;
    this.stats.authenticatedSeatMetadataRepairs+=Number(result.repaired||0);
    this.stats.receiptConflicts+=Number(result.conflicts||0);
    if(result.repaired||result.conflicts)await this.audit('authenticated_seat_metadata_repaired',{
      examined:Number(result.examined||0),repaired:Number(result.repaired||0),
      conflicts:Number(result.conflicts||0),historicalFinancialFieldsUnchanged:true},
      result.conflicts?'error':'info');
  }
  /** At most four global low-priority REST market checks per minute, only for WATCHING
   * tickers lacking any quote. No probe is awaited in the LIVE price loop.
   * A positive terminal broker result may persist an irreversible BLOCKED
   * watch tombstone; missing/failed REST is never treated as terminal.
   */
  requestTerminalProbe(scope,ticker){
    if(!this.started||this.terminalProbing||!validScope(scope,this.scope())
      ||this.engine.market?.priorityRestPending?.has(ticker))return;
    const requestRevision=this.engine.market?.quoteRevision??null;
    const generation=this.executionGeneration,now=Date.now(),last=Number(this.terminalProbeAtMs.get(ticker)||0);
    if(now-last<R17_FEED_POLICY.terminalProbeIntervalMs
      ||now-this.lastTerminalProbeAtMs<15_000)return;
    this.terminalProbing=true;this.lastTerminalProbeAtMs=now;
    this.terminalProbeAtMs.set(ticker,now);
    if(this.terminalProbeAtMs.size>1024)this.terminalProbeAtMs.delete(this.terminalProbeAtMs.keys().next().value);
    void Promise.resolve().then(async()=>{
      const budget=R17_FEED_POLICY.priorityRestRecoveryTimeoutMs;
      let timeout=null;
      const timeoutResult=new Promise(resolve=>{
        timeout=setTimeout(()=>resolve(null),budget);timeout.unref?.();
      });
      let quote;
      try{
        quote=await Promise.race([
          Promise.resolve().then(()=>this.engine.kalshi.getMarket(ticker,
            {deadline:performance.now()+budget})).catch(()=>null),
          timeoutResult]);
      }finally{clearTimeout(timeout);}
      if(!this.started||generation!==this.executionGeneration||!validScope(scope,this.scope())||quote?.ticker!==ticker)return;
      const brokerQuote={...quote,quoteAtMs:Date.now(),
        quoteObservation:{source:'BROKER_REST',epoch:String(this.engine.market?.quoteEpoch||'')}};
      const proof=terminalR17MarketEvidence(ticker,brokerQuote);
      if(proof)await this.retireTerminalTicker(scope,ticker,proof);
      else if(String(quote.status||'').toLowerCase()==='active')this.engine.market?.seed?.(quote,{requestRevision,strictRequestRevision:true,emit:true});
      this.stats.terminalProbes++;
    }).catch(error=>{void this.audit('terminal_probe_failed',{reason:String(error?.message||error).slice(0,110)});})
      .finally(()=>{this.terminalProbing=false;});
  }
  async retireTerminalTicker(scope,ticker,proof){
    if(!this.started||!validScope(scope,this.scope()))return;
    if(typeof this.store.retireTerminalWatches!=='function')return;
    const generation=this.executionGeneration;
    const result=await this.store.retireTerminalWatches(scope,{ticker,proof});
    if(!this.started||generation!==this.executionGeneration||!validScope(scope,this.scope()))return;
    this.stats.terminalWatchesRetired+=Number(result?.retired||0);
    this.lastTerminalProofs.set(ticker,{proof,atMs:Date.now()});
    if(this.lastTerminalProofs.size>256)this.lastTerminalProofs.delete(this.lastTerminalProofs.keys().next().value);
    this.watchInterest.delete(ticker);this.activeTickers.delete(ticker);
    this.tickerCohortDirty=true;
    this.engine.market?.setR17WatchTickers?.([...this.activeTickers],{refreshPhase:this.tickerCohortRefreshPhase});
  }
  async replayAbandonedNoSeatClaims(scope){
    const generation=this.executionGeneration;
    const now=Date.now();
    if(now-this.lastNoSeatSweepAtMs<10_000)return;
    if(typeof this.store.reclaimAbandonedNoSeatClaims!=='function')
      throw new Error('r17_native_claim_recovery_reader_required');
    // Reclaim the abandoned parent claim, including partial progress.
    // Durable possibly-sent attempts remain occupied and are never resent.
    const result=await this.store.reclaimAbandonedNoSeatClaims(scope,
      {minAgeMs:45000,limit:16,now});
    if(generation!==this.executionGeneration||!validScope(scope,this.scope()))return;
    this.lastNoSeatSweepAtMs=Date.now();
    this.stats.recoveredAbandonedNoSeatClaims+=Number(result.recovered||0);
    this.stats.restartProvenUnsentAttempts+=Number(result.provenNoSends||0);
    if(result.recovered){this.cardRevalidationComplete=false;this.cardRevalidationCursor=null;}
    if(result.recovered)await this.audit('abandoned_partial_claim_reconciled',
      {count:result.recovered,ownerScope:scope.mode});
  }
  // Historical evidence repair is independently throttled. No broker read
  // can hold up a quote page, protection task, or the 10-second loss replay.
  requestClosedSaintEvidenceRepair(scope,generation){
    if(scope.mode!=='LIVE'||this.saintEvidenceBusy||!this.started||!this.engine.running||this.engine.shuttingDown
      ||Date.now()-this.lastSaintEvidenceSweepAtMs<60_000||typeof this.store.closedSaintEvidencePage!=='function'
      ||typeof this.engine.profitGuard?.recoverHistoricalExitFill!=='function')return;
    this.saintEvidenceBusy=true;this.lastSaintEvidenceSweepAtMs=Date.now();
    const revision=this.engine.runtimeSettingsSafetyRevision,broker=this.engine.kalshi;
    const current=()=>this.started&&this.engine.running&&!this.engine.shuttingDown&&generation===this.executionGeneration
      &&validScope(scope,this.scope())&&revision===this.engine.runtimeSettingsSafetyRevision&&broker===this.engine.kalshi;
    const assertCurrent=()=>{if(!current())throw Error('r46_saint_evidence_scope_changed');};
    void Promise.resolve().then(async()=>{
      const page=await this.store.closedSaintEvidencePage(scope,{after:this.saintEvidenceCursor,limit:24});
      assertCurrent();let attempted=false;
      for(const entry of page){
        assertCurrent();this.saintEvidenceCursor=entry.id;
        const proof=verifyLiveRecoveryParentExit(entry);
        if(proof.ok||proof.reason!=='r46_saint_exit_evidence_incomplete'||entry.exitClientOrderId)continue;
        attempted=true;
        const result=await this.engine.profitGuard.recoverHistoricalExitFill(entry,{
          auditContext:'r46_closed_saint_evidence',evidenceOnly:true,assertAccountRecoveryAuthority:assertCurrent});
        assertCurrent();
        if(result?.recovered){this.stats.saintExitEvidenceRepairs++;this.lastRecoverySweepAtMs=0;
          this.noteDecision('parent_evidence','r46_saint_exit_evidence_recovered',{authorizationId:entry.id,saint:saintRole(entry.conceptName)?.name});}
        else{this.stats.saintExitEvidenceRefusals++;this.noteDecision('parent_evidence',parentRefusal(result?.reason),{authorizationId:entry.id,saint:saintRole(entry.conceptName)?.name});}
        break; // At most one complete broker-history repair per minute/clone.
      }
      if(!attempted&&page.length<24)this.saintEvidenceCursor=null;
    }).catch(error=>{if(current())this.noteDecision('parent_evidence',parentRefusal(error),{});})
      .finally(()=>{this.saintEvidenceBusy=false;});
  }
  async replayMissedRecoveryArms(scope){
    const generation=this.executionGeneration;
    const now=Date.now();
    // Immediate post-close callbacks are primary. A bounded 10-second native
    // outbox replay covers crash/network gaps; it never blindly resends BUYs.
    if(now-this.lastRecoverySweepAtMs<10_000)return;
    if(typeof this.store.pendingRecoverableLosses!=='function')
      throw new Error('r17_recovery_replay_reader_required');
    const ids=await this.store.pendingRecoverableLosses(scope,{after:this.recoveryCursor,limit:80});
    if(generation!==this.executionGeneration||!validScope(scope,this.scope()))return;
    // Update the clock only after a successful database read. A failed read
    // must not suppress replay for an entire interval.
    this.lastRecoverySweepAtMs=now;
    this.recoveryCursor=ids.length===80?ids[ids.length-1]:null;
    for(const entryId of ids){
      if(generation!==this.executionGeneration||!validScope(scope,this.scope())||!this.started||this.engine.shuttingDown)break;
      try{const saved=await this.store.armCapitalLoss(entryId,this.settings());
        this.recordArmedOutcome(saved?.watches?'athena':'recovery',saved);
        if(saved?.created){this.stats.armed+=saved?.watches?Number(saved.created):1;this.tickerCohortDirty=true;this.forceFullPage=true;this.requestTick();}}
      catch(error){this.stats.denied++;this.noteDecision('parent_loss_replay',parentRefusal(error),{authorizationId:entryId});await this.audit('recovery_replay_denied',
        {parentId:entryId,reason:String(error?.message||error).slice(0,160)});}
    }
  }
  async refreshTickerCohort(scope,enabledFingerprints,generation){
    const now=Date.now(),signature=JSON.stringify([enabledFingerprints,
      Number(this.settings().minGameMinutes||0),Number(this.settings().maxGameMinutes||0)]);
    const changed=signature!==this.tickerCardSignature;
    if(changed){
      this.tickerCohortDirty=true;
      // A settings change must reach already observed qualified rows promptly.
      this.pageCursor=null;this.forceFullPage=true;
      for(const ticker of this.activeTickers)this.pendingQuoteTickers.add(ticker);
      for(const wait of this.clockWaits.values())wait.dueAtMs=now;
    }
    const rotate=now-this.tickerCohortAtMs>=R17_FEED_POLICY.rotationIntervalMs;
    if(!this.tickerCohortDirty&&!rotate)return;
    if(typeof this.store.tickerPage!=='function')throw new Error('r17_native_ticker_discovery_required');
    const anchor=rotate?this.tickerCohortNext:this.tickerCohortStart;
    const maximum=R17_FEED_POLICY.maximumWatchedTickers;
    // Consume only the dirty signal owned by this read. A parent close may
    // commit a new watch while SQL is outstanding; its wake must survive
    // this older membership snapshot, including an empty result.
    this.tickerCohortDirty=false;
    let tickers,next;
    try{
      const first=await this.store.tickerPage(scope,{after:anchor,limit:maximum,enabledFingerprints});
      if(generation!==this.executionGeneration||!validScope(scope,this.scope())||!this.started)return;
      this.stats.tickerDiscoveryPages++;
      tickers=first.tickers||[];next=first.nextCursor||null;
      // Retain the native page boundary, including a short final cohort.
      // Mixing its tail with a second head read shifts page positions on each
      // lap and can repeatedly strand the same optional quote-recovery jobs.
      // The following accepted rotation starts a new traversal at the head.
    }catch(error){
      if(generation===this.executionGeneration&&validScope(scope,this.scope()))this.tickerCohortDirty=true;
      throw error;
    }
    const selected=new Set(tickers.slice(0,maximum));
    const tapeUniverse=new Set([...this.quoteSamples.keys(),...selected]);
    if(tapeUniverse.size>R17_FEED_POLICY.quoteTapeMaximumTickers){
      // Drain already accepted revisions before rotating into more tickers.
      // Never discard an unread trend merely because a subscription rotated.
      for(const ticker of this.quoteSamples.keys())this.pendingQuoteTickers.add(ticker);
      this.tickerCohortAtMs=now;this.tickerCardSignature=signature;
      this.stats.lastError='r17_ticker_rotation_waiting_for_quote_tape';
      return;
    }
    // Five is coprime to the 48-ticker cohort bound. Rotate tied optional
    // recovery priority across complete native traversals without retaining
    // an unbounded history. A dirty reread or rejected cohort cannot spend
    // this phase: only a successfully accepted return to the head advances it.
    if(rotate&&anchor===null&&this.tickerCohortAccepted)
      this.tickerCohortRefreshPhase=(this.tickerCohortRefreshPhase+5)%maximum;
    // Parent-close dirty reads refresh membership, not the rotation clock.
    // Repeated closes inside thirty seconds must not indefinitely postpone
    // the next native page. Tape-pressure rejection above retains its own
    // intentional bounded retry interval without spending cursor or phase.
    if(rotate||!this.tickerCohortAccepted)this.tickerCohortAtMs=now;
    this.tickerCohortAccepted=true;
    this.tickerCohortStart=anchor;this.tickerCohortNext=next;
    this.tickerCardSignature=signature;
    for(const ticker of selected)if(!this.activeTickers.has(ticker))this.pendingQuoteTickers.add(ticker);
    // Replace membership only after authoritative scoped discovery completes.
    // Partial 500-watch pages and quote silence are not removal evidence.
    this.activeTickers=selected;this.watchInterest=new Map([...selected].map(ticker=>[ticker,now]));
    this.engine.market?.setR17WatchTickers?.([...selected],{refreshPhase:this.tickerCohortRefreshPhase});
    this.drainClockWaits();
  }
  pruneConsumedQuoteState(){
    for(const ticker of this.quotePageLastAtMs.keys()){
      if(this.activeTickers.has(ticker)||this.quoteSamples.has(ticker)
        ||this.pendingQuoteTickers.has(ticker)||this.quotePageCursor.has(ticker))continue;
      this.quotePageLastAtMs.delete(ticker);this.quotePageFailed.delete(ticker);this.quoteTapeGap.delete(ticker);
    }
  }
  async tick(){
    this.resetScope();
    if(!this.started||this.engine.shuttingDown||!this.engine.running)return;
    if(this.busy){this.tickAgain=true;return;}
    const settings=this.settings(),scope=scopedSettings(settings),generation=this.executionGeneration;
    if(settings.engineActive!==true||!['LIVE','SIMULATION'].includes(scope.mode))return;
    // Native discovery/full-page failures retain their pending work, but a
    // failed SQL connection must not turn a retained wake into a zero-delay
    // query/audit loop. Quotes and parent closes keep their original evidence
    // while the existing per-page retry interval bounds this failed sweep.
    if(Date.now()<this.sweepRetryAtMs){
      this.requestQuotePageAfter(this.sweepRetryAtMs-Date.now());return;
    }
    this.sweepRetryAtMs=0;
    this.busy=true;
    // Track attempted quote pages outside the try block: a failed PostgreSQL
    // read must not erase the pending ticker that triggered it.
    const selectedTickerReads=new Set();
    try{
      // Stable input tape for this tick: quotes received during a slow query
      // are handled in the next iteration, not silently dropped.
      const tickQuoteSnapshot=new Map([...this.quoteSamples].map(([t,arr])=>
        [t,arr.length?Number(arr[arr.length-1]?.quoteObservation?.revision||0):0]));
      const enabledFingerprints=Object.fromEntries(ALL_SAINTS.flatMap(saint=>{
        const card=settings.goldenSaints?.[saint];
        return card?.enabled===true?[[saint,r17CardFingerprint(card)]]:[];
      }));
      await this.refreshTickerCohort(scope,enabledFingerprints,generation);
      if(generation!==this.executionGeneration||!this.started||!validScope(scope,this.scope()))return;
      const now=Date.now();
      const fullDue=this.forceFullPage===true
        ||now-this.lastFullPageAtMs>=R17_FEED_POLICY.fullPageIntervalMs;
      if(!fullDue&&!this.pendingQuoteTickers.size)return;
      let watches=[];
      let completeScopePage=false;
      let quoteDriven=false,completedTickers=new Set(),earliestCooldown=Infinity;
      if(fullDue){
        const cursorBefore=this.pageCursor;
        this.forceFullPage=false;
        try{watches=await this.store.page(scope,
          {limit:500,after:cursorBefore,enabledFingerprints});}
        catch(error){this.forceFullPage=true;throw error;}
        if(generation!==this.executionGeneration||!this.started||!validScope(scope,this.scope()))return;
        this.pageCursor=watches.length===500?watches[watches.length-1].authorizationId:null;
        completeScopePage=!cursorBefore&&watches.length<500;
        this.lastFullPageAtMs=Date.now();this.stats.fullPages++;
      }else{
        // Per-ticker 250ms SQL cooldown. A new quote remains in memory until
        // its next fair read; duplicates do not cause 12 identical SQL reads.
        const due=[];
        for(const ticker of [...this.pendingQuoteTickers]){
          if(due.length>=8)break;
          const elapsed=now-Number(this.quotePageLastAtMs.get(ticker)||0);
          if(elapsed<R17_FEED_POLICY.quoteDrivenPageMinimumIntervalMs){
            earliestCooldown=Math.min(earliestCooldown,
              R17_FEED_POLICY.quoteDrivenPageMinimumIntervalMs-elapsed);
            continue;
          }
          due.push(ticker);selectedTickerReads.add(ticker);
          this.pendingQuoteTickers.delete(ticker);
        }
        if(due.length){
          quoteDriven=true;
          for(const ticker of due){
            const cursor=this.quotePageCursor.get(ticker)||null;
            // A full-ticker replay starts from the first watch. Any previous
            // conflict has to be rechecked against PostgreSQL before the tape
            // can be acknowledged, including rows earlier than a page cursor.
            if(!cursor){
              this.quotePageFailed.delete(ticker);
              this.quotePageBoundary.set(ticker,tickQuoteSnapshot.get(ticker)
                ??Number(this.engine.market?.getQuote?.(ticker)?.quoteObservation?.revision||0));
            }
            // Every page in one ticker cycle consumes the same revision
            // boundary, even when more quotes arrive between SQL pages.
            tickQuoteSnapshot.set(ticker,Number(this.quotePageBoundary.get(ticker)||0));
            const page=await this.store.page(scope,
              {ticker,limit:500,after:cursor,enabledFingerprints});
            if(generation!==this.executionGeneration||!this.started||!validScope(scope,this.scope()))return;
            watches.push(...page);
            this.quotePageLastAtMs.set(ticker,Date.now());
            if(page.length===500){
              this.quotePageCursor.set(ticker,page.at(-1).authorizationId);
              this.pendingQuoteTickers.add(ticker);
              earliestCooldown=Math.min(earliestCooldown,R17_FEED_POLICY.quoteDrivenPageMinimumIntervalMs);
            }else{
              this.quotePageCursor.delete(ticker);
              completedTickers.add(ticker);
            }
          }
          this.stats.quoteDrivenPages++;
        }else{
          // Suppress empty cooldown polls; the timer wakes the actual due work.
          if(Number.isFinite(earliestCooldown))
            this.requestQuotePageAfter(earliestCooldown);
          return;
        }
      }
      if(!this.started||!validScope(scope,this.scope()))return;
      const provenTerminal=new Set(),retryTickers=new Set();
      // Every WATCHING row is a durable reconsideration candidate. SQL page
      // visibility and the quote's real provenance replace a fragile 32-slot
      // in-memory deferred queue. No additional scan beyond the existing page.
      for(const w of watches){
        if(!this.started||generation!==this.executionGeneration||!validScope(scope,this.scope())||this.settings().engineActive!==true)return;
        if(w.status!=='WATCHING'||!validScope(w.scope,scope)
          ||Number(w.retryNotBeforeMs||0)>Date.now())continue;
        const card=this.settings().goldenSaints?.[w.saint];
        if(!card||card.enabled!==true||r17CardFingerprint(card)!==w.cardFingerprint){
          this.noteDecision('card','disabled_or_fingerprint_mismatch',w);continue;
        }
        if(provenTerminal.has(w.ticker))continue;
        const priorTerminal=this.lastTerminalProofs.get(w.ticker)?.proof;
        if(priorTerminal){
          provenTerminal.add(w.ticker);
          await this.retireTerminalTicker(scope,w.ticker,priorTerminal);
          continue;
        }
        const q=this.engine.market.getQuote?.(w.ticker)
          ||this.quoteSamples.get(w.ticker)?.at(-1)||null;
        // Missing, pre-parent and expired quotes all need a real observation.
        // Queue before the missing-quote return so quiet/restarted cohorts
        // share the same bounded fair broker-read lane. Never mint a newer
        // timestamp or alter the recorded parent arm time.
        if(this.activeTickers.has(w.ticker)&&r17WatchQuoteNeedsRefresh(q,{
          armedAtMs:w.armedAtMs,liveEpoch:this.engine.market.quoteEpoch,now:Date.now()}))
          this.engine.market.schedulePriorityMarketRecovery?.([w.ticker],this.engine.market.quoteRevision,
            {requireFresh:true,armedAtMs:w.armedAtMs});
        if(!q){
          this.noteDecision('quote','market_snapshot_missing',w);
          this.requestTerminalProbe(scope,w.ticker);continue;
        }
        const terminal=terminalR17MarketEvidence(w.ticker,q);
        if(terminal){
          provenTerminal.add(w.ticker);
          await this.retireTerminalTicker(scope,w.ticker,terminal);
          this.noteDecision('market','broker_verified_terminal',w,q);continue;
        }
        // One terminal market may have more than forty associated watches;
        // subsequent sweeps complete cleanup under the same durable proof.
        const epoch=String(this.engine.market.quoteEpoch||'');
        const boundary=tickQuoteSnapshot.get(w.ticker);
        const buffered=(this.quoteSamples.get(w.ticker)||[]).filter(x=>
          boundary!=null&&Number(x.quoteObservation?.revision||0)<=boundary);
        const qRevision=Number(q.quoteObservation?.revision||0);
        // CRITICAL: do not jump to a quote delivered during the SQL wait.
        // Its intermediate revisions remain on the per-ticker tape and are
        // replayed on the next tick in exactly the received order.
        const arrivals=[...buffered,...(qRevision>0&&(boundary==null||qRevision<=boundary)?[q]:[])];
        const ordered=arrivals.filter(item=>item&&item.ticker===w.ticker
          &&String(item.quoteObservation?.epoch||'')===epoch
          &&Number(item.quoteObservation?.revision||0)>0)
          .sort((a,b)=>Number(a.quoteObservation.revision)-Number(b.quoteObservation.revision));
        let updated=w,stamped=null;
        const visited=new Set();
        const gap=this.quoteTapeGap.get(w.ticker);
        let gapHandled=false;
        for(const item of ordered){
          const revision=Number(item.quoteObservation.revision);
          if(visited.has(revision)||revision<=Number(w.lastQuoteRevision||0)
            &&String(w.lastQuoteEpoch||'')===epoch)continue;
          visited.add(revision);
          const sample=stampLiveEpoch({...item},epoch);
          // After a bounded-tape overflow, restart the trend with a fresh
          // baseline price. Never award synthetic 'consecutive' ticks across
          // a gap; still retain valid broker quote and downward evidence.
          if(!gapHandled&&gap?.epoch===epoch
            &&Number(w.lastQuoteRevision||0)<gap.through){
            updated={...updated,upwardTicks:0,lastBidCents:Number(sample.yesBid)};
            gapHandled=true;
            this.noteDecision('quote','observation_gap_trend_reset',w,sample);
          }
          const signal=r17SignalUsingOriginalStarlight({watch:updated,quote:sample,card,
            now:Date.now(),advance:true,liveEpoch:epoch});
          if(!signal.ok||!signal.signal){
            this.noteDecision('signal',signal.reason||'signal_invalid',w,sample);continue;
          }
          updated=signal.signal;stamped=sample;
        }
        let saved=null;
        if(stamped){
          // A genuine new quote observation needs a durable revision commit
          // before it can qualify for any broker/seat admission.
          if(Number(updated.lastQuoteAtMs||0)===Number(w.lastQuoteAtMs||0)
            &&updated.lastQuoteEpoch===w.lastQuoteEpoch
            &&Number(updated.lastQuoteRevision||0)===Number(w.lastQuoteRevision||0))continue;
          try{saved=await this.store.persistObserved({...updated,status:'WATCHING'},w.revision);}
          catch(error){
            this.noteDecision('persistence','observation_write_retry',w,stamped);
            this.stats.lastError=String(error?.message||error).slice(0,200);
          }
          if(generation!==this.executionGeneration||!this.started||!validScope(scope,this.scope()))return;
          if(!saved){
            retryTickers.add(w.ticker);this.quotePageFailed.add(w.ticker);continue;
          }
        }else{
          // No new revision: revisit the full AUTHORITATIVE durable watch,
          // NEVER a truncated synthetic watch. This is a qualification
          // reconsideration, not a new upward tick, broker order, or fill.
          const current=this.engine.market.getQuote?.(w.ticker);
          if(!this.currentQuoteMatchesPersistedWatch(w,current,epoch))continue;
          stamped=stampLiveEpoch({...current},epoch);
          saved=w;
        }
        const final=r17SignalUsingOriginalStarlight({watch:saved,quote:stamped,card,
          now:Date.now(),advance:false,liveEpoch:epoch});
        if(!final.ok||!final.signal?.qualified){
          this.noteDecision('qualification',final.signal?.reason||final.reason||'unqualified',saved,stamped);continue;
        }
        this.noteDecision('qualification','strategy_qualified',saved,stamped);
        if(scope.mode==='LIVE'&&this.liveExecutionReady()!==true){
          // Keep WATCHING and its complete durable, source-authenticated
          // qualification intact. The ordinary 2.5s scoped scan (or a new
          // real quote) will reconsider it once current LIVE readiness is
          // restored. Do NOT poll SQL every 250ms while disarmed.
          this.noteDecision('live_gate',this.engine.goldSaintLiveAdmission?.()?.reason||'runtime_not_ready',saved,stamped);
          this.engine.requestGoldSaintAccountRefresh?.();
          continue;
        }
        if(this.deferRegularClockCandidate(saved,stamped,scope))continue;
        if(this.queueExecution(saved,card,stamped,scope))
          this.noteDecision('entry_lane','queued_live_or_sim_execution',saved,stamped);
        else this.noteDecision('entry_lane','execution_lane_busy_or_stopped_retryable',saved,stamped);
      }
      // A successful WATCHING page has consumed each included quote revision.
      // Quotes that arrived while PostgreSQL was busy remain queued for the
      // immediate follow-up tick; old observations are never broker receipts.
      const touched=new Set([...watches.map(w=>w.ticker).filter(Boolean),...completedTickers]);
      // Consume a ticker's revisions only after every eligible watch has
      // persisted the same revision boundary. In 500-row scopes/tickers,
      // the cursor must exhaust before releasing any history.
      for(const ticker of touched){
        const pageComplete=quoteDriven?completedTickers.has(ticker):completeScopePage;
        if(!pageComplete||this.quotePageFailed.has(ticker)||retryTickers.has(ticker))continue;
        this.quotePageBoundary.delete(ticker);
        const samples=this.quoteSamples.get(ticker);
        if(!samples?.length)continue;
        const cursor=Number(tickQuoteSnapshot.get(ticker)||0);
        if(!cursor)continue;
        const remaining=samples.filter(x=>Number(x.quoteObservation?.revision||0)>cursor);
        if(remaining.length){this.quoteSamples.set(ticker,remaining);this.pendingQuoteTickers.add(ticker);}
        else this.quoteSamples.delete(ticker);
        const gap=this.quoteTapeGap.get(ticker);
        if(gap&&gap.through<=cursor)this.quoteTapeGap.delete(ticker);
        this.quotePageFailed.delete(ticker);
      }
      for(const ticker of retryTickers){
        this.quotePageCursor.delete(ticker);
        this.quotePageBoundary.delete(ticker);
        this.pendingQuoteTickers.add(ticker);
      }
      this.pruneConsumedQuoteState();
      this.stats.sweeps++;
    }catch(error){
      if(generation===this.executionGeneration&&validScope(scope,this.scope()))
        this.sweepRetryAtMs=Date.now()+R17_FEED_POLICY.quoteDrivenPageMinimumIntervalMs;
      this.stats.lastError=String(error?.message||error).slice(0,200);
      this.stats.denied++;void this.audit('sweep_failure',{reason:this.stats.lastError});
      for(const ticker of selectedTickerReads){
        if(generation!==this.executionGeneration||!validScope(scope,this.scope()))break;
        this.quotePageCursor.delete(ticker);
        this.quotePageBoundary.delete(ticker);
        this.quotePageFailed.add(ticker);
        this.pendingQuoteTickers.add(ticker);
        this.quotePageLastAtMs.set(ticker,Date.now());
      }
    }finally{
      this.busy=false;
      if(this.sweepRetryAtMs>Date.now()){
        this.tickAgain=false;
        this.requestQuotePageAfter(this.sweepRetryAtMs-Date.now());
      }else if(this.tickAgain||this.pendingQuoteTickers.size){
        this.tickAgain=false;
        const now=Date.now();
        const anyReady=[...this.pendingQuoteTickers].some(t=>
          now-Number(this.quotePageLastAtMs.get(t)||0)>=R17_FEED_POLICY.quoteDrivenPageMinimumIntervalMs);
        if(anyReady||this.forceFullPage||this.tickerCohortDirty)this.requestTick();
        else if(this.pendingQuoteTickers.size){
          const delay=Math.min(...[...this.pendingQuoteTickers].map(t=>
            Math.max(1,R17_FEED_POLICY.quoteDrivenPageMinimumIntervalMs-
              (now-Number(this.quotePageLastAtMs.get(t)||0)))));
          this.requestQuotePageAfter(delay);
        }
      }
    }
  }
  // Keep backward-compatible synthetic replay contracts, but use the
  // narrowly scoped, source-authoritative qualified-admission decision on
  // production SagittariusEngine instances.
  liveExecutionReady(){
    const ready=typeof this.engine.isGoldSaintLiveReady==='function'
      ?this.engine.isGoldSaintLiveReady():this.engine.isLiveReady()===true;
    if(ready!==true)this.lastObservedAdmissionReady=false;
    return ready===true;
  }
  async releaseUnseatedClaim(scope,claim){
    const result=await this.store.releaseClaimNoSend(scope,claim.authorizationId,claim.revision).catch(()=>null);
    const current=this.settings().goldenSaints?.[claim.saint];
    if(result?.ok&&current&&r17CardFingerprint(current)!==claim.cardFingerprint){
      this.cardRevalidationComplete=false;this.cardRevalidationCursor=null;
    }
    return result;
  }
  resumeEligibleClaim(claim,result,readReady,allowTimedWake=true){
    if(!result?.ok)return;
    const current=this.settings().goldenSaints?.[claim.saint];
    if(current&&r17CardFingerprint(current)!==claim.cardFingerprint){
      this.cardRevalidationComplete=false;this.cardRevalidationCursor=null;
    }
    if(!(Number(result.remainingEligible)>0))return;
    this.tickerCohortDirty=true;
    // A no-send burst owns one existing coalesced wake. A deferred seat waits
    // for meaningful new evidence in the repository, and admission loss uses
    // the existing readiness-restored callback instead of a SQL polling loop.
    if(allowTimedWake&&result.retryScheduled&&readReady()){
      this.pendingQuoteTickers.add(claim.ticker);
      this.requestQuotePageAfter(Math.max(250,Number(result.retryNotBeforeMs||0)-Date.now()));
    }
  }
  async prepareClaimedSeat(claim,card,{scope,seat,attemptNo=0,readReady}){
    const startedAtMs=Date.now();
    const retryDeadlineMs=startedAtMs+ENTRY_REQUALIFICATION_MAX_ELAPSED_MS;
    let originalLimit=null,originalQuoteAtMs=0,bookMs=0,clockMs=0,claimMs=0;
    let refusalPhase='before_async_preparation';
    const details=(quote,plan,subreason=null,requalificationFailure=null)=>({
      subreason,refusalPhase,requalificationFailure,originalQuoteAtMs,signalQuoteAtMs:quotedNow(quote),
      signalAgeMs:Date.now()-quotedNow(quote),bidCents:Number(quote?.yesBid),
      askCents:Number(quote?.yesAsk),spreadCents:Number(quote?.yesAsk)-Number(quote?.yesBid),
      maximumSpreadCents:Number(card.maxSpreadCents),
      bookReceiptAgeMs:plan?.verifiedBookAtMs?Date.now()-Number(plan.verifiedBookAtMs):null,
      preparationMs:Date.now()-startedAtMs,bookPreparationMs:bookMs,
      clockPreflightMs:clockMs,claimRefreshMs:claimMs,
      claimRevision:Number(claim?.revision||0),executionGeneration:this.executionGeneration,
      eventTicker:String(claim?.eventTicker||'').slice(0,160),seat,
    });
    const fail=(reason,quote=null,plan=null,subreason=null,requalificationFailure=null)=>
      ({ok:false,reason,claim,quote,details:details(quote,plan,subreason,requalificationFailure)});
    // The only second pass is before reservation and before any broker send.
    // A new authentic observation must requalify through the same card oracle;
    // the first pass's price limit can only stay fixed or become stricter.
    for(let attempt=0;attempt<2;attempt++){
      refusalPhase=attempt?'authentic_requalification':'before_async_preparation';
      if(!readReady())return fail('r17_current_scope_or_actual_live_authority_changed');
      if(attempt&&Date.now()>retryDeadlineMs)return fail('r17_preparation_retry_deadline_exceeded',null,null,null,'deadline_exceeded');
      const currentCard=this.settings().goldenSaints?.[claim.saint];
      if(currentCard&&r17CardFingerprint(currentCard)!==claim.cardFingerprint)
        return fail('r17_watch_or_card_invalid');
      let latest=this.engine.market.getQuote?.(claim.ticker);
      if(!latest||String(latest.eventTicker||latest.ticker)!==claim.eventTicker)
        return fail('r17_current_market_identity_unavailable');
      // R49.1: resolve sporting evidence before obtaining the executable book.
      // A delayed clock lookup must not consume a previously obtained book's
      // five-second lifetime. Preserve the ORIGINAL price ceiling across the
      // wait and use only a genuine, current market observation afterward.
      if(originalLimit===null){
        originalLimit=Math.min(Number(claim.lastAskCents),Number(latest.yesAsk));originalQuoteAtMs=Number(claim.lastQuoteAtMs);
        if(!Number.isFinite(originalLimit)||originalLimit<=0||originalLimit>=100)
          return fail('r17_card_or_market_signal_no_longer_qualified',latest,null,'invalid_bid_ask');
      }
      if(claim.role==='REGULAR'){
        const at=Date.now(),clock=await this.regularClockPreflight({...latest});clockMs+=Date.now()-at;
        if(!readReady())return fail('r17_current_scope_or_actual_live_authority_changed');
        if(clock.decision.action!=='ALLOW')return fail('r17_'+clock.decision.reason,latest);
        latest=this.engine.market.getQuote?.(claim.ticker);
        if(!latest||String(latest.eventTicker||latest.ticker)!==claim.eventTicker)
          return fail('r17_current_market_identity_unavailable');
      }
      const quote=stampLiveEpoch({...latest},String(this.engine.market.quoteEpoch||''));
      if(Number(quote.yesAsk)>originalLimit+1e-9)
        return fail('r17_requalification_original_price_limit_exceeded',quote,null,null,'original_price_limit_exceeded');
      const evaluation=r17RequalifyClaimedObservation({watch:claim,quote,card,now:Date.now(),liveEpoch:this.engine.market.quoteEpoch||''});
      if(!evaluation.ok||!evaluation.signal?.qualified)
        return fail('r17_card_or_market_signal_no_longer_qualified',quote,null,
          goldenSaintQuoteRefusal(quote,card,Date.now())?.subreason||null,evaluation.reason||null);
      // The immutable qualified signal cannot pass the final constructor
      // with impossible prices/spread. A later book response cannot repair
      // that signal. Time checks stay at the original final boundary: time
      // can advance here, and authentic expiry requalification must survive.
      const earlyRefusal=goldenSaintQuoteRefusal(quote,card,Date.now());
      if(earlyRefusal&&['invalid_bid_ask','actual_spread_exceeds_card'].includes(earlyRefusal.subreason))
        return fail('r17_card_economics_'+earlyRefusal.reason,quote,null,earlyRefusal.subreason);
      const requested=Math.max(1,Math.floor(card.stakeCents/Math.max(1,Number(quote.yesAsk))));
      let at=Date.now();
      let plan=await this.engine.strategy.prepareEntryExecution(quote,requested).catch(()=>null);
      bookMs+=Date.now()-at;
      refusalPhase='after_async_preparation';
      if(!readReady())return fail('r17_current_scope_or_actual_live_authority_changed',quote,plan);
      if(!plan||Number(plan.count)<=0||Number(plan.count)>requested)
        return fail('r17_authentic_executable_book_unavailable',quote,plan);
      if(scope.mode==='SIMULATION'){
        try{
          const obs=simLiquidityObservation({book:plan.executionEvidence.book,side:'BUY',limitCents:Number(quote.yesAsk),
            requestedCount:Number(plan.count),observedAtMs:plan.verifiedBookAtMs});
          const depth=await this.store.previewSimLiquidity(scope,claim.ticker,obs,{wholeContracts:true});
          if(!depth.ok||!(depth.exec.filled>0))return fail('r17_sim_depth_exhausted',quote,plan,depth.reason||'sim_depth_exhausted');
          const x=depth.exec;
          plan={...plan,count:x.filled,averagePriceCents:x.avgCents,bestAskCents:x.bestCents,
            executionEvidence:{...plan.executionEvidence,consumedLevels:x.consumedLevels}};
        }catch(error){return fail('r17_sim_depth_unavailable',quote,plan);}
        if(!readReady())return fail('r17_current_scope_or_actual_live_authority_changed',quote,plan);
      }
      if(!plan.freshMarket||String(plan.freshMarket.status||'').toLowerCase()!=='active'
        ||plan.freshMarket.result||plan.freshMarket.bookInvalid===true
        ||Number(plan.freshMarket.yesAsk)>Number(quote.yesAsk)+1e-9
        ||String(plan.freshMarket.ticker)!==claim.ticker)
        return fail('r17_executable_book_market_or_price_invalid',quote,plan);
      if(claim.role==='REGULAR'){
        // No provider wait while holding a prepared market book. The latest
        // same-event evidence is checked synchronously; a denied claim returns
        // to the existing clock-only lane after its native release.
        const {decision,quote:authority}=this.regularClockAssessment(quote);
        if(decision.action!=='ALLOW')return fail('r17_'+decision.reason,quote,plan);
        // Copy only the authority fields actually evaluated, never the price
        // tape, quote revision or the provider's observation timestamps.
        quote.gameClockState=authority.gameClockState;
        quote.gameStartTimeMs=authority.gameStartTimeMs;
      }
      const obs=quote.quoteObservation||{};
      const advanced=quotedNow(quote)!==Number(claim.lastQuoteAtMs)
        ||Number(quote.yesBid)!==Number(claim.lastBidCents)
        ||Number(quote.yesAsk)!==Number(claim.lastAskCents)
        ||Number(obs.revision)!==Number(claim.lastQuoteRevision)
        ||Number(obs.receivedAtMs)!==Number(claim.lastQuoteReceivedAtMs)
        ||String(obs.epoch)!==String(claim.lastQuoteEpoch);
      if(advanced){
        if(!(Number(obs.revision)>0)||!(Number(obs.receivedAtMs)>0)||!obs.epoch)
          return fail('r17_observation_timestamp_drift',quote,plan);
        const changed={...evaluation.signal};
        if(typeof this.store.refreshClaimedObservation!=='function')
          return fail('r17_observation_timestamp_drift',quote,plan);
        at=Date.now();
        try{
          const refreshed=await this.store.refreshClaimedObservation(changed,claim.revision,{quote});
          if(!refreshed||refreshed.authorizationId!==claim.authorizationId
            ||Number(refreshed.revision)!==Number(claim.revision)+1)
            return fail('r17_observation_timestamp_drift',quote,plan);
          claim=refreshed;
        }catch{return fail('r17_observation_timestamp_drift',quote,plan);}
        claimMs+=Date.now()-at;
        if(!readReady())return fail('r17_current_scope_or_actual_live_authority_changed',quote,plan);
      }
      const eid=r17ScopedId('ENTRY',scope,claim.parentEntryId,claim.saint,seat,attemptNo);
      const clientOrderId=scope.mode==='LIVE'?this.engine.kalshi.buildClientOrderId(scope.ownerId,eid,'entry'):null;
      if(attempt&&Date.now()>retryDeadlineMs)
        return fail('r17_preparation_retry_deadline_exceeded',quote,plan,null,'deadline_exceeded');
      const candidate=createGoldenSaintCapitalEntry({watch:claim,card,settings:this.settings(),
        quote,execution:plan,seat,attemptNo,clientOrderId,feeEvidence:this.engine.kalshi?.capitalFeeEvidence?.(quote)||null});
      if(candidate.ok){
        if(attempt)this.noteDecision('execution_retry','r40_preparation_quote_requalified',claim,quote,details(quote,plan));
        return {ok:true,claim,quote,plan,candidate};
      }
      if(attempt===0&&candidate.subreason==='signal_quote_age_exceeded'){
        const fresh=this.engine.market.getQuote?.(claim.ticker),freshObs=fresh?.quoteObservation||{};
        const next=stampLiveEpoch(fresh?{...fresh}:null,String(this.engine.market.quoteEpoch||''));
        const newObservation=String(freshObs.epoch||'')===String(obs.epoch||'')
          &&Number(freshObs.revision)>Number(obs.revision||0)
          &&quotedNow(next)>=quotedNow(quote);
        const failure=!next?'quote_unavailable':
          String(freshObs.epoch||'')!==String(obs.epoch||'')?'stream_epoch_changed':
          !newObservation?'new_observation_required':
          !(Number(next.yesAsk)<=originalLimit+1e-9)?'original_price_limit_exceeded':
          goldenSaintQuoteRefusal(next,card,Date.now())?'fresh_quote_invalid':
          r17RequalifyClaimedObservation({watch:claim,quote:next,card,now:Date.now(),liveEpoch:this.engine.market.quoteEpoch||''}).signal?.qualified!==true?'same_card_signal_unqualified':
          !readReady()?'authority_changed':Date.now()>retryDeadlineMs?'deadline_exceeded':null;
        if(!failure){
          this.stats.quotePreparationRetries++;
          this.noteDecision('execution_retry','r40_preparation_quote_expired_before_reservation',
            claim,quote,details(quote,plan,candidate.subreason));
          continue;
        }
        return fail('r17_card_economics_'+candidate.reason,quote,plan,candidate.subreason,failure);
      }
      return fail('r17_card_economics_'+candidate.reason,quote,plan,candidate.subreason||null,
        attempt&&candidate.subreason==='signal_quote_age_exceeded'?'second_preparation_expired':null);
    }
    return fail('r17_preparation_retry_exhausted');
  }
  // A clock-only refusal can arise AFTER a durable claim or transaction
  // wait, not just in queueExecution. Repark the unconsumed watch once the
  // native claim is released, without creating a second capital intent or
  // polling terminal/foreign events. No new sporting permission is minted.
  resumeClockRefusal(watch,quote,scope,reason,readReady){
    if(watch?.role!=='REGULAR'||!['r17_live_start_unknown',
      'r17_sporting_evidence_stale_or_unverified','r17_minimum_game_time_wait',
      'r17_maximum_game_time_exceeded'].includes(reason)||!readReady()||!this.started)return;
    const current=this.engine.market.getQuote?.(watch.ticker)||quote;
    if(!current||String(current.eventTicker||current.ticker)!==watch.eventTicker)return;
    if(!this.deferRegularClockCandidate(watch,current,scope)){
      // Authority may have recovered while the claim was being released.
      // Reconsider through the normal durable reader, never direct dispatch.
      this.pendingQuoteTickers.add(watch.ticker);this.requestQuotePageAfter(Math.max(250,Number(watch.retryNotBeforeMs||0)-Date.now()));
    }
  }
  async executeWatch(watch,card,q,scope,generation=null){
    generation=generation??this.executionGeneration;
    if(!validScope(scope,this.scope())||this.settings().engineActive!==true
      ||(generation!==null&&generation!==this.executionGeneration))return deny('r17_scope_changed');
    // Strategy eligibility is identical in SIM and LIVE. Only the existing
    // owner-authorized LIVE readiness and authenticated broker admission
    // differ; no independently configured R17 release switch is consulted.
    const live=scope.mode==='LIVE',readReady=()=>
      generation===this.executionGeneration&&validScope(scope,this.scope())
      &&this.engine.running===true&&!this.engine.shuttingDown&&this.settings().engineActive===true
      &&(!live||this.liveExecutionReady()===true);
    if(!readReady())return deny('r17_live_not_ready');
    if(watch.role==='REGULAR'){
      const clock=await this.regularClockPreflight(q);
      if(clock.decision.action!=='ALLOW'){
        this.noteDecision('clock_preclaim',clock.decision.reason,watch,q);
        this.resumeClockRefusal(watch,q,scope,'r17_'+clock.decision.reason,readReady);
        return deny('r17_'+clock.decision.reason);
      }
    }
    if(!readReady())return deny('r17_current_scope_or_actual_live_authority_changed');
    // This snapshot is a strategy observation, not an order book or entry
    // authority. The executable price and depth are obtained below.
    let claim;
    try{claim=await this.store.claim(watch,watch.revision,card,
      this.lastAdmissionEvidenceAtMs>0?{admissionEvidence:{
        generation:this.lastAdmissionEvidenceAtMs,kind:'LIVE_ADMISSION_RESTORED'}}:undefined);}catch(error){
      return deny('r17_watch_claim_failed:'+String(error?.message||error));}
    if(claim?.status!=='EXECUTING')return {ok:false,created:0,committed:0,
      consumed:claim?.status==='CONSUMED',remainingEligible:claim?.remainingEligible??0,
      reason:claim?.status==='CONSUMED'?'r44_authorization_fully_occupied':'r44_authorization_not_claimed'};
    let created=0,committed=0,firstRefusal=null,completion=null,claimReleased=false;
    const refused=(reason,quote=q,details=null)=>{
      firstRefusal??=reason;
      this.noteDecision('execution_preflight',reason,watch,quote,details);
    };
    try{for(const {seat,attemptNo} of claim.r44SeatPlan){
      if(!validScope(scope,this.scope())||!readReady()){
        refused('r17_current_scope_or_actual_live_authority_changed');break;
      }
      const prepared=await this.prepareClaimedSeat(claim,card,{scope,seat,attemptNo,readReady});
      claim=prepared.claim||claim;
      if(!prepared.ok){
        refused(prepared.reason,prepared.quote||q,prepared.details);
        if(prepared.reason.startsWith('r17_card_economics_'))await this.audit('candidate_denied',{
          reason:prepared.reason.slice('r17_card_economics_'.length),
          subreason:prepared.details?.subreason||null,saint:claim.saint,seat,
          preflight:prepared.details});
        break;
      }
      const {quote,plan,candidate}=prepared;
      const entry=candidate.entry;
      let exchangeIndex=null;
      if(live){
        if(typeof this.engine.kalshi.ensureExchangeBalance!=='function'){refused('r17_broker_funding_contract_unavailable');break;}
        const funding=await this.engine.kalshi.ensureExchangeBalance({ticker:entry.ticker,
          exchangeIndex:Number.isInteger(Number(quote.exchangeIndex))?Number(quote.exchangeIndex):null,
          requiredCents:candidate.requiredCents}).catch(()=>null);
        if(!funding?.ok||!Number.isInteger(Number(funding.exchangeIndex))){refused('r17_broker_shard_funding_not_verified');break;}
        exchangeIndex=Number(funding.exchangeIndex);
        entry.entryConfig.brokerRouting={exchangeIndex};
        if(!readReady()){refused('r17_live_admission_changed_after_funding');break;}
      }
      // Balance preflight is asynchronous. A window that closed during funding
      // cannot create a new seat; a no-seat claim remains safely retryable.
      if(claim.role==='REGULAR'){
        const clock=this.regularClockDecision(quote);
        if(clock.action!=='ALLOW'){refused('r17_'+clock.reason,quote);break;}
      }
      let reserved;
      try{reserved=await this.store.reserveSeat({scope,watch:claim,expectedRevision:claim.revision,
        seat,attemptNo,entry,requiredCents:candidate.requiredCents,simulatedExecution:live?null:plan,
        confirmReservation:({settings})=>{
          if(!readReady()||!validScope(scope,scopedSettings(settings))||settings.engineActive!==true)
            return deny('r17_execution_generation_or_scope_changed');
          // Recovery bypasses the regular sporting window, never the common
          // admission generation. Stop/reset during SQL waits must roll back.
          if(claim.role!=='REGULAR')return {ok:true};
          const decision=this.regularClockDecision(quote,settings,Date.now());
          return decision.action==='ALLOW'?{ok:true}:deny('r17_'+decision.reason);
        }});}
      catch(error){
        await this.audit('seat_denied',{reason:String(error?.message||error),saint:claim.saint,seat});
        const code=String(error?.message||'');
        // First-refusal telemetry may retain canonical native guard codes,
        // never free-form SQL, broker payloads or identifiers from errors.
        refused(/^r17_[a-z0-9_]{1,96}$/.test(code)?code:'r17_native_seat_reservation_denied');
        break;
      }
      if(!reserved?.ok){refused('r17_native_seat_reservation_not_committed');break;}
      committed++;
      const reservedAtMs=Date.now();
      this.stats.actualReservations++;
      if(attemptNo>0)this.stats.retriedReservations++;
      this.continuityMetric(claim.saint,scope.mode,'quoteToReservation',{
        milliseconds:reservedAtMs-quotedNow(quote)});
      if(scope.mode==='LIVE'&&this.lastAdmissionEvidenceAtMs>this.lastAdmissionMeasuredAtMs){
        this.continuityMetric(claim.saint,scope.mode,'readinessRestoredToReservation',{
          milliseconds:reservedAtMs-this.lastAdmissionEvidenceAtMs});
        this.lastAdmissionMeasuredAtMs=this.lastAdmissionEvidenceAtMs;
      }
      if(live){
        const outcome=await this.dispatchLive({entry,scope,plan,quote,watch:claim,exchangeIndex,generation,reservedAtMs});
        if(outcome.pending)this.stats.pending++;
        if(!outcome.ok)await this.audit('broker_pending_or_denied',{reason:outcome.reason,entryId:entry.id});
        if(outcome.provenNoSend){
          firstRefusal??=outcome.completion?.noSendReason||outcome.reason;
          if(outcome.retryScheduled)this.stats.noSendRetriesScheduled++;
          // The exact-attempt no-send transaction also derives the parent
          // aggregate. Never close or continue a claim that it already fenced.
          completion=outcome.completion;claimReleased=true;break;
        }else created++; // possible submission; never retry an uncertain intent
      }else{
        created++;
        this.stats.opened++;
        this.recordFunnel({candidateId:entry.id,parentEntryId:claim.parentEntryId,
          eventTicker:entry.eventTicker,ticker:entry.ticker,stage:'sim_order_opened',
          status:'progress',reason:'native_seat_committed'});
      }
    }}catch(error){
      firstRefusal??='r44_execution_interrupted';
      await this.audit('claim_execution_interrupted',{watch:claim.authorizationId,
        reason:String(error?.code||error?.message||'execution_failed').slice(0,160)});
    }finally{
      if(!claimReleased){
        try{
          completion=committed
            ?await this.store.closeWatch(scope,claim.authorizationId,claim.revision)
            :await this.store.releaseClaimNoSend(scope,claim.authorizationId,claim.revision);
        }catch(error){
          firstRefusal??='r44_claim_finalization_uncertain';
          await this.audit('claim_finalization_pending',{watch:claim.authorizationId,
            reason:String(error?.code||'native_commit_unavailable').slice(0,80)});
        }
      }
      this.resumeEligibleClaim(claim,completion,readReady,claimReleased||!firstRefusal);
      if(completion?.ok&&Number(completion.remainingEligible)>0)
        this.resumeClockRefusal(completion.watch||claim,q,scope,firstRefusal,readReady);
    }
    if(completion?.consumed===true)await this.audit('watch_consumed',{
      saint:claim.saint,watch:claim.authorizationId,created,committed,
      remainingEligible:Number(completion.remainingEligible||0)});
    else if(completion?.ok)await this.audit('watch_authority_retained',{
      saint:claim.saint,watch:claim.authorizationId,created,committed,
      remainingEligible:Number(completion.remainingEligible||0)});
    if(firstRefusal)this.continuityMetric(claim.saint,scope.mode,'firstRefusal',{reason:firstRefusal});
    return {ok:created>0,created,committed,consumed:completion?.consumed===true,
      remainingEligible:completion?.remainingEligible??null,
      retryScheduled:completion?.retryScheduled===true,finalizationPending:completion?.ok!==true,
      reason:created>0?null:firstRefusal||'r17_no_funded_seat_reserved'};
  }
  /** LIVE-only transport; no receipt is a fill. Durable intent created before
   * any POST, and NO restart path sends an existing entry again.
   */
  dispatchStrategyConfirmation(entry,watch,signalQuote){
    const stamp=entry.entryConfig?.goldenSaintR17;
    const card=this.settings().goldenSaints?.[stamp?.saint];
    if(!watch||watch.authorizationId!==stamp?.watchAuthorizationId
      ||watch.r44ClaimRevision!==stamp?.claimRevision||!card||card.enabled!==true
      ||r17CardFingerprint(card)!==stamp.cardFingerprint||watch.cardFingerprint!==stamp.cardFingerprint)
      return deny('r44_dispatch_card_or_watch_changed');
    // A fresh book cannot renew the immutable signal's timestamp. These are
    // the same original-card and five-second observation fences as native
    // reservation, reapplied after every asynchronous dispatch boundary.
    const original=r17QualifiedObservationEvidence({watch,card,quote:signalQuote,now:Date.now()});
    if(!original.ok||JSON.stringify(original.evidence)!==JSON.stringify(stamp.signalEligibility))
      return deny('r44_dispatch_reserved_signal_expired_or_changed');
    const raw=this.engine.market.getQuote?.(entry.ticker);
    if(!raw)return deny('r44_dispatch_current_quote_unavailable');
    const current=stampLiveEpoch({...raw},String(this.engine.market.quoteEpoch||''));
    if(String(current.quoteObservation?.epoch||'')!==String(watch.lastQuoteEpoch||''))
      return deny('r44_dispatch_current_observation_epoch_changed');
    const refusal=goldenSaintQuoteRefusal(current,card,Date.now());
    if(refusal)return deny('r44_dispatch_'+refusal.subreason);
    // The original signal and order limit stay sealed. A new LINK quote is
    // checked independently, never substituted as the reservation witness.
    if(card.linkEnabled===true&&Number(current.yesAsk)>Number(entry.entryPriceCents)+1e-9)
      return deny('r44_dispatch_current_strategy_no_longer_qualified');
    const qualified=card.linkEnabled===true
      ?r17RequalifyLinkedObservation({watch,card,quote:current,now:Date.now(),liveEpoch:String(this.engine.market.quoteEpoch||'')})
      :r17SignalUsingOriginalStarlight({watch,card,quote:current,
        now:Date.now(),advance:false,liveEpoch:String(this.engine.market.quoteEpoch||'')});
    if(!qualified.ok||qualified.signal?.qualified!==true)
      return deny('r44_dispatch_current_strategy_no_longer_qualified');
    return {ok:true};
  }
  async dispatchLive({entry,scope,plan,quote,watch=null,exchangeIndex,generation=null,reservedAtMs=null}){
    if(scope.mode!=='LIVE')return deny('r17_broker_route_invalid');
    const attemptIdentity=r44AttemptIdentity(entry);
    if(!attemptIdentity)return {ok:false,pending:true,reason:'r44_attempt_identity_missing'};
    const localNoSend=reason=>this.commitLocalNoSend({entry,scope,
      receipt:r44LocalNoSendReceipt(attemptIdentity,reason)});
    if(!Number.isSafeInteger(exchangeIndex)||exchangeIndex<0)return localNoSend('r17_broker_route_invalid');
    const e=this.engine,originalSafety=Number(e.runtimeSettingsSafetyRevision||0);
    const current=()=>e.running===true&&!e.shuttingDown&&this.liveExecutionReady()===true
      &&(generation===null||generation===this.executionGeneration)
      &&validScope(scope,this.scope())&&this.settings().engineActive===true
      &&Number(e.runtimeSettingsSafetyRevision||0)===originalSafety;
    const collateral=liveRecoveryCollateralRequirement(entry);
    if(!collateral.ok)return localNoSend('r17_live_collateral_invalid');
    if(!current())return localNoSend('r17_live_preflight_expired');
    const role=String(entry.entryConfig?.goldenSaintR17?.role||'');
    if(!['REGULAR','RECOVERY_1','RECOVERY_2'].includes(role))return localNoSend('r17_durable_entry_role_invalid');
    const isRegular=role==='REGULAR';
    const dispatchClockQuote=()=>{
      const currentQuote=e.market?.getQuote?.(entry.ticker);
      // No snapshot from another event may be substituted at the final gate.
      if(currentQuote&&String(currentQuote.eventTicker||currentQuote.ticker)!==entry.eventTicker)
        return {ticker:entry.ticker,eventTicker:entry.eventTicker,gameClockState:{phase:'CONFLICT'}};
      return {...quote,...currentQuote,
        gameClockState:currentQuote?.gameClockState||quote?.gameClockState,
        eventTicker:entry.eventTicker,ticker:entry.ticker};
    };
    let dispatchClaimed=false,latestProof=null,latestExecution=null;
    const beforeDispatch=async()=>{
      const uncertain=reason=>({ok:false,ambiguous:true,notSubmitted:false,reason});
      if(dispatchClaimed){this.stats.duplicateDispatchAttemptsPrevented++;return uncertain('r44_dispatch_callback_repeated');}
      if(!current())return deny('r17_live_runtime_changed');
      const strategy=this.dispatchStrategyConfirmation(entry,watch,quote);
      if(!strategy.ok)return strategy;
      const proof=await this.store.verifyLiveIntent(scope,entry.id).catch(()=>null);
      if(proof?.dispatchIntentRecorded)this.stats.duplicateDispatchAttemptsPrevented++;
      if(!proof?.ok||proof.dispatchIntentRecorded)
        return uncertain(proof?.reason||'r44_live_intent_unavailable_or_already_started');
      const balance=await e.kalshi.preflightExchangeBalance({ticker:entry.ticker,exchangeIndex,
        requiredCents:collateral.requiredCents}).catch(()=>null);
      if(!balance?.ok||Number(balance.exchangeIndex)!==exchangeIndex)return deny('r17_live_cash_not_verified');
      if(isRegular){
        const checked=await this.regularClockPreflight(dispatchClockQuote());
        if(checked.decision.action!=='ALLOW')return deny('r17_'+checked.decision.reason);
      }
      const refreshed=await e.strategy.prepareEntryExecution({...quote,yesAsk:entry.entryPriceCents},entry.count).catch(()=>null);
      latestExecution=refreshed;
      latestProof=liveEntryDispatchBookConfirmation({execution:refreshed,market:e.market,
        ticker:entry.ticker,eventTicker:entry.eventTicker,count:entry.count,
        limitCents:entry.entryPriceCents,maximumBookAgeMs:Math.min(5000,Number(this.settings().infinityBreakMaximumBookAgeMs||5000))});
      if(!latestProof.ok)return latestProof;
      if(!current())return deny('r17_live_intent_or_runtime_changed');
      const refreshedStrategy=this.dispatchStrategyConfirmation(entry,watch,quote);
      if(!refreshedStrategy.ok)return refreshedStrategy;
      if(isRegular){
        const clock=this.regularClockDecision(dispatchClockQuote());
        if(clock.action!=='ALLOW')return deny('r17_'+clock.reason);
      }
      // This commit precedes every possible POST. An unknown commit outcome
      // is uncertain, even though this invocation has not called transport.
      let intent;
      try{intent=await this.store.beginDispatch(scope,entry.id,attemptIdentity.claimRevision);}
      catch{return uncertain('r44_dispatch_intent_commit_uncertain');}
      if(intent?.dispatchIntentRecorded&&!intent.ok)this.stats.duplicateDispatchAttemptsPrevented++;
      if(!intent?.ok)return uncertain(intent?.reason||'r44_dispatch_intent_not_owned');
      this.stats.dispatchIntents++;
      if(reservedAtMs!=null)this.continuityMetric(entry.entryConfig.goldenSaintR17.saint,
        scope.mode,'reservationToDispatchIntent',{milliseconds:Date.now()-reservedAtMs});
      dispatchClaimed=true;return {ok:true,dispatchToken:intent.dispatchToken};
    };
    const confirmDispatch=()=>{
      if(!dispatchClaimed||!current()||!latestProof?.ok||!latestExecution)
        return deny('r17_final_dispatch_drift');
      const strategy=this.dispatchStrategyConfirmation(entry,watch,quote);
      if(!strategy.ok)return strategy;
      // Final synchronous book/sequence check immediately before POST. If a
      // new quote invalidated the REST preflight, do not send or retry.
      if(isRegular){
        // Synchronous final no-send check. No network or fresh local timestamp
        // can be manufactured between broker validation and the actual POST.
        const clock=this.regularClockDecision(dispatchClockQuote(),this.settings(),Date.now());
        if(clock.action!=='ALLOW')return deny('r17_'+clock.reason);
      }
      return liveEntryDispatchBookConfirmation({execution:latestExecution,market:e.market,
        ticker:entry.ticker,eventTicker:entry.eventTicker,count:entry.count,
        limitCents:entry.entryPriceCents,
        maximumBookAgeMs:Math.min(5000,Number(this.settings().infinityBreakMaximumBookAgeMs||5000))});
    };
    let receipt;
    try{receipt=await e.kalshi.placeOrder({ticker:entry.ticker,action:'buy',count:entry.count,
      priceCents:entry.entryPriceCents,clientOrderId:entry.entryClientOrderId,
      exchangeIndex,timeInForce:'immediate_or_cancel'}, {beforeDispatch,confirmDispatch,attemptIdentity});}
    catch{
      this.stats.ambiguousTransportOutcomes++;
      this.recordFunnel({candidateId:entry.id,parentEntryId:entry.sourceTradeId,
        eventTicker:entry.eventTicker,ticker:entry.ticker,stage:'live_reconciliation_pending',
        status:'wait',reason:'r17_broker_transport_uncertain'});
      return {ok:false,pending:true,reason:'r17_broker_transport_uncertain'};
    }
    if(r44PositiveNoSend(receipt,attemptIdentity))return this.commitLocalNoSend({entry,scope,receipt});
    const submissions=Number(receipt?.priorAttemptsSubmitted);
    if(Number.isSafeInteger(submissions)&&submissions>0)this.stats.recordedBrokerSubmissions+=submissions;
    if(receipt?.ambiguous===true||!receipt?.orderId)this.stats.ambiguousTransportOutcomes++;
    if(reservedAtMs!=null&&Number(receipt?.transportStartedAtMs)>0)
      this.continuityMetric(entry.entryConfig.goldenSaintR17.saint,scope.mode,'reservationToTransport',{
        milliseconds:Number(receipt.transportStartedAtMs)-reservedAtMs});
    try{await this.store.recordTransportDisposition(scope,entry.id,receipt);}
    catch{
      // The committed dispatch intent already occupies this seat. Failed
      // telemetry cannot grant a replacement or suppress broker readback.
      await this.audit('transport_disposition_persistence_pending',{entryId:entry.id});
    }
    // A positive HTTP response is not a fill. ProfitGuard performs the exact
    // authenticated broker-order readback, partial-fill and fee reconciliation.
    if(receipt?.orderId){
      this.recordFunnel({candidateId:entry.id,parentEntryId:entry.sourceTradeId,
        eventTicker:entry.eventTicker,ticker:entry.ticker,stage:'live_order_submitted',
        status:'progress',reason:'broker_order_receipt_fill_unconfirmed'});
      try{await e.db.updateEntry(entry.id,{entryOrderId:receipt.orderId,status:'entry_pending',
        updatedAtMs:Date.now()},null,entry);}catch{
        return {ok:false,pending:true,reason:'r17_receipt_persistence_uncertain'};
      }
    }
    this.recordFunnel({candidateId:entry.id,parentEntryId:entry.sourceTradeId,
      eventTicker:entry.eventTicker,ticker:entry.ticker,stage:'live_reconciliation_pending',
      status:'wait',reason:'broker_fill_readback_required'});
    return {ok:false,pending:true,reason:'r17_live_order_pending_reconciliation'};
  }
  async commitLocalNoSend({entry,scope,receipt}){
    try{
      const done=await this.store.finalizeProvenNoSend(scope,entry.id,receipt);
      if(done?.ok){
        this.stats.provenLocalNoSends++;
        this.continuityMetric(entry.entryConfig?.goldenSaintR17?.saint,scope.mode,'localNoSend',{
          reason:receipt.localRejectionReason});
        this.recordFunnel({candidateId:entry.id,parentEntryId:entry.sourceTradeId,
          eventTicker:entry.eventTicker,ticker:entry.ticker,stage:'live_proven_no_send',
          status:done.retryScheduled?'wait':'refused',reason:receipt.localRejectionReason||'native_no_send_finalized'});
        return {ok:false,pending:false,provenNoSend:true,retryScheduled:done.retryScheduled,
          retryNotBeforeMs:done.retryNotBeforeMs,reason:done.reason,completion:done};
      }
    }catch(error){await this.audit('local_no_send_terminal_commit_failed',
      {entryId:entry.id,reason:String(error?.message||error)});}
    // Failure to durably commit the no-send proof is not authority to retry.
    return {ok:false,pending:true,reason:'r17_local_no_send_terminal_commit_uncertain'};
  }
  snapshot(){return {version:R17_VERSION,stats:{...this.stats},activeTickers:this.activeTickers.size,
    executionQueue:this.executionQueue.size,executionRunning:this.executionRunning,
    clockWaitEvents:this.clockWaits.size,clockRefreshRunning:this.clockRefreshRunning,
    tickerCohortAgeMs:this.tickerCohortAtMs?Math.max(0,Date.now()-this.tickerCohortAtMs):null,
    quoteTapeTickers:this.quoteSamples.size,quotePageCursors:this.quotePageCursor.size,
    continuityMetrics:{version:'R44-RUNTIME-METRICS-1',sinceProcessStart:true,
      latencyBoundsMs:[...CONTINUITY_LATENCY_BOUNDS_MS],lastBucket:'greater_than_last_bound',
      bySaintMode:structuredClone(this.continuityMetrics),
      countingRule:'committed reservations and completed claim first refusals; unique historical seats and authorizations come from native diagnostics',
      submissionsAreRecordedLowerBound:true},
    mode:this.scope().mode,liveDispatchRequiresExistingOwnerAuthorization:true,
    additionalLiveReleaseGate:false,
    releaseGate:'NORMAL_OWNER_AND_BROKER_GATES_ONLY'};}
}
