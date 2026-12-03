import {ClockPriority,inheritClockPriority,joinClockWork} from './clockPriority.mjs';
// R33: Kalshi GET /markets can omit series_ticker even when an exact
// event_ticker is present. This strict decomposition of the event identity
// is ONLY a discovery/enrichment key, never official sporting-time proof,
// never a market rewrite and never an order/account permission.
export function researchSeriesForMarket(q){
  const explicit=String(q?.seriesTicker||'').trim();
  if(explicit)return explicit;
  const event=String(q?.eventTicker||'').trim().toUpperCase();
  const match=/^(KX[A-Z0-9]{3,48})-[A-Z0-9][A-Z0-9-]*$/.exec(event);
  return match&&/(GAME|MATCH)/.test(match[1])?match[1]:'';
}


export const GAME_CLOCK_AUTHORITY = Object.freeze({
  version: 'GCA2-R5',
  legacyVersions: Object.freeze(['GCA1','GCA2','GCA2-R4']),
  milestoneCacheMs: 30 * 60 * 1000,
  ambiguousMilestoneCacheMs: 30 * 1000,
  missingMilestoneCacheMs: 5 * 60 * 1000,
  seriesMilestoneCacheMs: 60 * 1000,
  milestoneForceRefreshMinIntervalMs: 30 * 1000,
  milestoneFailureBackoffMs: 30 * 1000,
  policyRevision: 'GCA2-R5-R48-SEPARATE-SPORTING-MARKET-AUTHORITY',
  scheduleReferenceMaximumAgeMs: 6 * 60 * 60 * 1000,
  boundedStartMaximumSpanMs: 12 * 60 * 1000,
  boundedProviderRequestMaximumMs: 2500,
  observedActivityMaxGapMs: 10 * 60 * 1000,
  observedActivityMinimumObservations: 2,
  liveDataCacheMs: 20 * 1000,
  gameStatsCacheMs: 30 * 1000,
  // A15: authorization age matches the live-data cache. A still-valid
  // cached observation authorizes until the cache expires. The prior 10s
  // window expired while the 20s cache still served the same evidence.
  entryAuthorizationMaxAgeMs: 20 * 1000,
  // A non-authorizing slow/delayed response is not a positive cache hit.
  // Recover once promptly, then back off to the normal entry refresh cadence.
  liveRecoveryInitialDelayMs: 2 * 1000,
  liveRecoveryMaximumDelayMs: 10 * 1000,
  maxConcurrency: 12,
  maximumCacheEntries: 2048,
});

const POSITIVE_STATUS = new Set([
  'live', 'inprogress', 'inplay', 'started', 'ongoing', 'playing',
  'halftime', 'intermission', 'overtime', 'extratime',
]);
const NEGATIVE_STATUS = new Set([
  'scheduled', 'pregame', 'prestart', 'notstarted', 'upcoming',
  'delayed', 'postponed', 'pending', 'warmup', 'paused', 'suspended',
]);
// Only unambiguously pre-kickoff statuses may serve as the lower bound.
// 'paused', 'suspended', 'intermission' and 'delayed' are not proof that
// sporting play has NEVER commenced, even when classified non-live.
const PRESTART_BOUND_STATUS = new Set([
  'scheduled','pregame','prestart','notstarted','upcoming','warmup',
]);
const FINAL_STATUS = new Set([
  'final', 'finished', 'complete', 'completed', 'ended', 'settled',
  'canceled', 'cancelled', 'abandoned', 'closed',
]);
const STATUS_KEYS = new Set([
  'status', 'state', 'phase', 'livestatus', 'gamestatus', 'matchstatus',
  'eventstatus', 'fixturestatus', 'gamestate', 'matchstate', 'eventstate',
]);
const LIVE_BOOLEAN_KEYS = new Set([
  'islive', 'inprogress', 'started', 'hasstarted', 'isstarted',
]);
// Flexible live-data JSON is intentionally constrained. Period/clock/player/team
// subtrees are NOT authoritative for whole-game lifecycle because a completed
// period or a live player state must never finalize/start the entire event.
const SAFE_CONTAINER_KEYS = new Set([
  'game', 'match', 'event', 'fixture', 'scoreboard', 'details',
]);


// Provider epochs may be Unix seconds or milliseconds. Never let Date.parse
// reinterpret numeric strings as years, dates or relative sporting clock values.
function ms(value) {
  if (value == null || value === '' || typeof value === 'boolean') return 0;
  if (typeof value === 'number' || /^[+-]?\d+(?:\.\d+)?$/.test(String(value).trim())) {
    const n=Number(value);
    if(!Number.isFinite(n))return 0;
    if(n>=946684800000&&n<=7258118400000)return Math.round(n);
    if(n>=946684800&&n<=7258118400)return Math.round(n*1000);
    return 0;
  }
  const parsed=Date.parse(String(value));
  return Number.isFinite(parsed)&&parsed>=946684800000&&parsed<=7258118400000?parsed:0;
}

function token(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
}

function cleanString(value, max = 160) {
  const s = String(value ?? '');
  return s.length > max ? s.slice(0, max) : s;
}

function stateBase(eventTicker, now) {
  return {
    version: GAME_CLOCK_AUTHORITY.version,
    policyRevision: GAME_CLOCK_AUTHORITY.policyRevision,
    eventTicker: String(eventTicker || ''),
    phase: 'UNKNOWN',
    confirmed: false,
    startTimeMs: null,
    source: null,
    sourceStrength: null,
    observedAtMs: null,
    // Proven start time is restart-safe provenance. Entry authorization is a
    // separate, short-lived permission and is never carried through an outage.
    entryAuthorized: false,
    evidenceObservedAtMs: null,
    authorizationReason: null,
    authorizationSource: null,
    sourceObservationAtMs: null,
    sportingStatus: null,
    lastCheckedAtMs: Number(now),
    milestoneId: null,
    milestoneType: null,
    milestoneStartMs: null,
    occurrenceTimeMs: null,
    occurrenceConflict: false,
    observedActivityStartMs: null,
    observedActivityLastEvidenceMs: null,
    observedActivityEvidenceCount: 0,
    // R29: these are observed-status bounds, NEVER an asserted kickoff.
    pregameObservedAtMs: null,
    pregameMilestoneId: null,
    pregameObservationAccepted: false,
    pregameProofObservedAtMs: null,
    boundedStartLowerMs: null,
    boundedStartUpperMs: null,
    boundedStartEvidenceSource: null,
    boundedProofObservedAtMs: null,
    // Reference for strategy's estimated scheduled-time window only. This is
    // never a verified actual kickoff or a mathematically bounded start.
    scheduleReferenceMilestoneId: null,
    reason: 'no_authoritative_evidence',
    evidence: {},
  };
}


const LEGACY_ESTIMATED_SOURCES = new Set([
  'kalshi_live_data','kalshi_game_stats','observed_market_activity',
  'occurrence_passed','simulation_observed_activity',
]);

/** Demote every legacy estimated start. Provenance is kept. Nothing is promoted. */

/** Read actual provider fields only; a published record timestamp is NOT the
 * time play began. Whole-game starts must be identified explicitly and, for
 * PBP events, anchored in the opening sporting period. No scheduled start,
 * first score, generic period `start`, or trading activity can prove kickoff.
 */
function openingSportingPeriod(period,index){
  const ordinal=period?.number ?? period?.period_number ?? period?.periodNumber
    ?? period?.sequence ?? period?.quarter ?? period?.half;
  if(ordinal!=null&&ordinal!==''){
    const n=Number(ordinal);
    if(Number.isFinite(n))return n===1;
    const t=token(ordinal);
    if(['first','firsthalf','firstquarter','periodone','period1','quarter1','q1','h1','half1','1st'].includes(t))return true;
    if(t&&/^(?:[2-9]|q[2-9]|h[2-9]|period[2-9]|quarter[2-9]|half[2-9]|second|third|fourth|overtime)/.test(t))return false;
    return false;
  }
  const label=token(period?.type || period?.name || period?.label || '');
  if(label){
    if(['first','firsthalf','firstquarter','period1','quarter1','q1','h1','half1','1st'].includes(label))return true;
    if(/^(?:[2-9]|q[2-9]|h[2-9]|period[2-9]|quarter[2-9]|half[2-9]|second|third|fourth|overtime)/.test(label))return false;
    return false;
  }
  // Unlabeled first PBP period is the only permissible positional fallback.
  return index===0;
}

function directWholeGameStatus(liveData) {
  const details=(liveData?.live_data||liveData)?.details;
  if(!details||typeof details!=='object'||Array.isArray(details))return null;
  // Child period/player/scoreboard statuses cannot bracket the whole game.
  const raw=details.status ?? details.game_status ?? details.match_status ?? details.event_status;
  const t=token(raw);
  if(POSITIVE_STATUS.has(t))return 'live';
  if(PRESTART_BOUND_STATUS.has(t))return 'pregame';
  if(FINAL_STATUS.has(t))return 'final';
  return null;
}

function boundedObservation(liveRecord,liveClass,kind,now) {
  if(!liveRecord||liveRecord.error||liveClass?.delayed===true||liveClass?.classification!==kind
    ||directWholeGameStatus(liveRecord.value)!==kind)return 0;
  // Use the start of the actual provider request for pregame's lower bound,
  // and the end of the request for LIVE's upper bound. Cache hits NEVER
  // mint a new provider observation time. Network latency is bounded.
  const requested=Number(liveRecord.requestedAtMs||0);
  const received=Number(liveRecord.observedAtMs||0);
  const age=Number(now)-received;
  if(!Number.isSafeInteger(requested)||!Number.isSafeInteger(received)
    ||requested<=0||received<requested
    ||received-requested>GAME_CLOCK_AUTHORITY.boundedProviderRequestMaximumMs
    ||age< -2000||age>GAME_CLOCK_AUTHORITY.entryAuthorizationMaxAgeMs)return 0;
  return kind==='pregame'?requested:received;
}

function unusableScanLive(record,id){
  if(!record||record.entryQuality===true)return false;
  if(record.error||!record.value)return true;
  const requested=Number(record.requestedAtMs||0),received=Number(record.observedAtMs||0);
  const raw=record.value?.live_data||record.value,details=raw?.details;
  const slow=!Number.isSafeInteger(requested)||!Number.isSafeInteger(received)||requested<=0||received<requested||received-requested>GAME_CLOCK_AUTHORITY.boundedProviderRequestMaximumMs;
  const delayed=details?.live_data_delayed===true||String(details?.live_data_delayed).toLowerCase()==='true';
  if(!slow&&!delayed)return false;
  const cls=classifyLiveData(raw);
  if(cls.classification==='final'||cls.classification==='conflict'||(cls.milestoneId&&cls.milestoneId!==String(id)))return false;
  return true;
}

function liveRecoveryReason(record,id){
  if(!record||record.error||!record.value)return null;
  const requested=Number(record.requestedAtMs),received=Number(record.observedAtMs);
  if(!Number.isSafeInteger(requested)||!Number.isSafeInteger(received)
    ||requested<=0||received<requested)return null;
  const cls=classifyLiveData(record.value?.live_data||record.value);
  // Recovery changes pacing only. Do not retry away a genuine lifecycle or
  // identity denial, and do not turn activity/partial payloads into authority.
  if(cls.milestoneId!==String(id)||cls.classification!=='live'
    ||directWholeGameStatus(record.value)!=='live')return null;
  if(cls.delayed)return 'provider_live_data_delayed';
  return received-requested>GAME_CLOCK_AUTHORITY.boundedProviderRequestMaximumMs
    ?'provider_response_duration_exceeded':null;
}

function explicitActualStart(value){
  if(!value||typeof value!=='object')return null;
  // These names assert *actual* start. Do not accept start_date,
  // scheduled_start, generic started_at, created_at or updated_at.
  for(const key of ['actual_start_time','actual_start_at','actual_started_at',
    'actual_kickoff_time','actual_tipoff_time','actual_start_timestamp']){
    const t=ms(value[key]);if(t>0)return {atMs:t,source:`explicit_${key}`};
  }
  return null;
}

export function extractOfficialSportingEvidence(liveData, gameStats, milestone){
  const rawLive=liveData?.live_data || liveData;
  const details=rawLive?.details && typeof rawLive.details==='object' ? rawLive.details : {};
  const scheduled=ms(milestone?.start_date)||null;
  const periods=gameStats?.pbp?.periods || gameStats?.game_stats?.pbp?.periods || [];
  let firstActionAtMs=null,actualStartMs=null,actualSource=null;
  let periodCount=0,eventCount=0,remainingMs=null,clockLabel=null;
  const direct=explicitActualStart(details) || explicitActualStart(gameStats);
  if(direct){actualStartMs=direct.atMs;actualSource=direct.source;}
  const WHOLE_START_TYPES=new Set(['gamestart','matchstart','openingkickoff','openingtipoff']);
  if(Array.isArray(periods)){
    periodCount=periods.length;
    for(const [index,period] of periods.slice(0,64).entries()){
      const events=Array.isArray(period?.events)?period.events:[];
      const opening=openingSportingPeriod(period,index);
      for(const e of events){
        if(!e||typeof e!=='object')continue;
        eventCount++;
        // A game-clock value like "12:00", publication `created_at`, or a
        // period-relative `time` is not a wall-clock action timestamp.
        const at=ms(e.event_timestamp ?? e.occurred_at ?? e.timestamp);
        if(at&&(firstActionAtMs==null||at<firstActionAtMs))firstActionAtMs=at;
        const type=token(e.type || e.event_type || e.play_type || '');
        if(!actualStartMs&&opening&&at&&WHOLE_START_TYPES.has(type)){
          actualStartMs=at;actualSource='pbp_explicit_opening_game_start';
        }
      }
    }
  }
  const remaining=Number(details.remaining_ms ?? details.time_remaining_ms ?? details.clock_remaining_ms);
  if((details.remaining_ms!=null || details.time_remaining_ms!=null || details.clock_remaining_ms!=null)
    &&Number.isFinite(remaining)&&remaining>=0)remainingMs=remaining;
  if(typeof details.clock==='string')clockLabel=details.clock;
  return {scheduledStartMs:scheduled,actualStartMs,actualStartEvidenceSource:actualSource,
    actualStartConfidence:actualStartMs?'proven':'unknown',firstActionAtMs,
    liveStatus:cleanString(details.status||''),periodCount,pbpEventCount:eventCount,
    remainingMs,clockLabel,
    lateGame:remainingMs===0||(typeof clockLabel==='string'&&/^(0:00|00:00)$/.test(clockLabel))};
}

export function migrateLegacyClockState(raw){
  if(!raw||typeof raw!=='object')return raw;
  const version=String(raw.version||'');
  if(version===GAME_CLOCK_AUTHORITY.version)return raw;
  if(!GAME_CLOCK_AUTHORITY.legacyVersions.includes(version))return null;
  if(version==='GCA2-R4'){
    // R26 admitted a generic second-period `start` as a proven match start.
    // Its unvalidated PBP proof cannot be trusted after this correction.
    const oldPbp=raw.actualStartConfidence==='proven'
      && raw.actualStartEvidenceSource==='pbp_explicit_start_event';
    return {...raw,version:GAME_CLOCK_AUTHORITY.version,
      ...(oldPbp?{
        legacyObservedStartMs:Number(raw.actualStartMs||raw.startTimeMs||0)||null,
        legacyObservedSource:'r26_unverified_pbp_start',
        phase:raw.phase==='FINAL'?'FINAL':raw.phase==='CONFLICT'?'CONFLICT':'LIVE_START_UNKNOWN',
        confirmed:false,startTimeMs:null,actualStartMs:null,
        actualStartEvidenceSource:null,actualStartConfidence:'unknown',
        actualStartLastVerifiedMs:null,reason:'r26_unverified_start_demoted',
      }:{}),
      entryAuthorized:false,evidenceObservedAtMs:null,
      authorizationReason:null,authorizationSource:null};
  }
  const source=String(raw.source||'');
  const estimated=LEGACY_ESTIMATED_SOURCES.has(source)||source==='simulation_observed_activity';
  if(!estimated)return {...raw,version:GAME_CLOCK_AUTHORITY.version};
  return {
    ...raw,
    version:GAME_CLOCK_AUTHORITY.version,
    phase:raw.phase==='FINAL'?'FINAL':raw.phase==='CONFLICT'?'CONFLICT':'LIVE_START_UNKNOWN',
    confirmed:false,
    actualStartMs:null,
    actualStartEvidenceSource:null,
    actualStartConfidence:'unknown',
    scheduledStartMs:Number(raw.milestoneStartMs||raw.occurrenceTimeMs||0)||null,
    legacyObservedStartMs:Number(raw.startTimeMs||0)||null,
    legacyObservedSource:source||null,
    startTimeMs:null,
    entryAuthorized:false,
    authorizationReason:null,
    authorizationSource:null,
    reason:'legacy_estimated_start_demoted',
  };
}

// The provider observation is the causal version. A poll/retry/check timestamp
// says when local work finished; it cannot make an older sporting fact newer.
export function clockSourceObservationMs(raw){
  const checked=Number(raw?.lastCheckedAtMs||0);
  const valid=n=>Number.isSafeInteger(n)&&n>=946684800000
    &&(!checked||n<=checked+2000);
  const explicit=Number(raw?.sourceObservationAtMs);
  if(raw?.sourceObservationAtMs!=null&&(explicit===0||valid(explicit)))return explicit;
  const pregame=raw?.pregameObservationAccepted===true
    ||raw?.evidence?.pregameProviderObservationAccepted===true;
  const candidates=[
    ['live','pregame','final','conflict'].includes(raw?.liveStatus)?raw?.liveStatusObservedAtMs:0,
    ['CONFIRMED','BOUNDED','SCHEDULE_LIVE','FINAL','CONFLICT'].includes(raw?.phase)?raw?.evidenceObservedAtMs:0,
    raw?.actualStartConfidence==='proven'?raw?.actualStartLastVerifiedMs:0,
    raw?.phase==='BOUNDED'?raw?.boundedProofObservedAtMs:0,
    pregame?raw?.pregameProofObservedAtMs:0,pregame?raw?.pregameObservedAtMs:0,
  ];
  return Math.max(0,...candidates.map(value=>valid(Number(value))?Number(value):0));
}

// RC5.3: conflicts are durable requirements, not an absorbing lifecycle state.
// A catalogue ambiguity needs new exact identity evidence; a response/status/
// start disagreement needs new matched sporting proof. Keeping these causes
// separate prevents both permanent blockade and recovery by a historical hint.
function conflictKind(reason){
  if(reason==='event_metadata_identity_conflict')return 'event_metadata_identity_conflict';
  if(reason==='ambiguous_atomic_milestone')return 'exact_identity_ambiguity';
  if(reason==='provider_milestone_changed')return 'provider_identity_changed';
  if(['official_live_data_milestone_mismatch','official_game_stats_milestone_mismatch'].includes(reason))return 'provider_milestone_mismatch';
  if(['conflicting_official_actual_starts','actual_start_conflicts_with_status_bounds'].includes(reason))return 'actual_start_conflict';
  if(['sibling_occurrence_mismatch','fallback_occurrence_moved_future'].includes(reason))return 'event_occurrence_conflict';
  if(['official_live_data_conflict','official_pregame_after_confirmed_start'].includes(reason))return 'sporting_status_conflict';
  return null;
}
const IDENTITY_CONFLICT_KINDS=new Set(['exact_identity_ambiguity','provider_identity_changed','event_occurrence_conflict','event_metadata_identity_conflict']);
const CONFLICT_KINDS=new Set([...IDENTITY_CONFLICT_KINDS,'provider_milestone_mismatch','actual_start_conflict','sporting_status_conflict']);
function clockConflict(raw){
  if(raw?.phase!=='CONFLICT'&&raw?.identityConflictUnresolved!==true)return null;
  const known=conflictKind(String(raw?.conflictReason||raw?.reason||''));
  const kinds=[...new Set([...(Array.isArray(raw?.clockConflict?.kinds)?raw.clockConflict.kinds:[]),known]
    .filter(k=>CONFLICT_KINDS.has(k)))].sort();
  // RC5.2 wrongly stamped identityConflictUnresolved onto every old conflict.
  // Its original conflictReason identifies ordinary provider/status conflicts.
  if(!kinds.length)kinds.push(raw?.identityConflictUnresolved===true?'exact_identity_ambiguity':'sporting_status_conflict');
  const ids=[...new Set([...(Array.isArray(raw?.clockConflict?.milestoneIds)?raw.clockConflict.milestoneIds:[]),
    raw?.milestoneId,raw?.evidence?.expectedMilestoneId,raw?.evidence?.receivedMilestoneId,
    raw?.expectedMilestoneId,raw?.statsIdentity].filter(Boolean).map(String))].sort().slice(0,16);
  const source=clockSourceObservationMs(raw),storedAt=Number(raw?.clockConflict?.evidenceAtMs||0);
  const validAt=n=>Number.isSafeInteger(n)&&n>=946684800000&&n<=Number(raw?.lastCheckedAtMs||0)+2000;
  const evidenceAtMs=Math.max(source,validAt(storedAt)?storedAt:0);
  const requested=Number(raw?.clockConflict?.requestedAtMs||0);
  return {version:1,kinds,requiresExactIdentity:kinds.some(k=>IDENTITY_CONFLICT_KINDS.has(k)),
    evidenceAtMs,requestedAtMs:validAt(requested)&&requested<=evidenceAtMs
      &&(!storedAt||storedAt===source)?requested:null,milestoneIds:ids,
    metadataTickers:[...new Set((Array.isArray(raw?.clockConflict?.metadataTickers)
      ?raw.clockConflict.metadataTickers:[]).filter(Boolean).map(String))].sort()};
}
function requestAfter(record,fence){
  const requested=Number(record?.requestedAtMs||0),observed=Number(record?.observedAtMs||0);
  return Number.isSafeInteger(requested)&&Number.isSafeInteger(observed)
    &&requested>Number(fence||0)&&observed>=requested;
}
function currentIdentityProof(selection,event,id,fence,now){
  const proof=selection?.identityProof;
  return Boolean(selection?.milestone&&!selection.identityHint&&proof?.complete===true
    &&proof.unique===true&&proof.eventTicker===String(event)&&proof.milestoneId===String(id)
    &&requestAfter(proof,fence)&&Number(now)>=proof.observedAtMs
    &&Number(now)-proof.observedAtMs<=GAME_CLOCK_AUTHORITY.seriesMilestoneCacheMs);
}
function currentMarketIdentityProofs(conflict,quotes,event,fence,now){
  if(!conflict?.kinds.includes('event_metadata_identity_conflict'))return [];
  if(!conflict.metadataTickers?.length)return null;
  const proofs=[];
  for(const ticker of conflict.metadataTickers){
    const proof=quotes.find(q=>String(q?.ticker||'')===ticker)?.discoveryIdentityResolution;
    if(!proof||proof.ticker!==ticker||proof.eventTicker!==String(event)||proof.complete!==true
      ||!Array.isArray(proof.sources)||!proof.sources.includes('open_markets')
      ||(!proof.sources.includes('live_sports')&&!proof.sources.includes('exact_event'))
      ||!requestAfter(proof,fence)
      ||Number(now)<Number(proof.observedAtMs)
      ||Number(now)-Number(proof.observedAtMs)>GAME_CLOCK_AUTHORITY.seriesMilestoneCacheMs)return null;
    proofs.push(proof);
  }
  return proofs;
}
function bindingReceiptWinner(receipts,ticker,fence){
  const valid=(receipts||[]).filter(p=>p?.ticker===ticker&&typeof p.eventTicker==='string'&&p.eventTicker
    &&p.complete===true&&Array.isArray(p.sources)&&p.sources.includes('open_markets')
    &&(p.sources.includes('live_sports')||p.sources.includes('exact_event'))&&requestAfter(p,fence));
  if(!valid.length)return null;
  const generation=Math.max(...valid.map(p=>Number(p.requestedAtMs)));
  const current=valid.filter(p=>Number(p.requestedAtMs)===generation);
  if(new Set(current.map(p=>p.eventTicker)).size!==1)return null;
  return current.sort((a,b)=>Number(b.observedAtMs)-Number(a.observedAtMs))[0];
}
export const metadataBindingForTicker=bindingReceiptWinner;
export function metadataBindingReceipts(state){
  return [...(Array.isArray(state?.metadataIdentityResolutions)?state.metadataIdentityResolutions:[]),
    ...(Array.isArray(state?.conflictResolution?.marketIdentity)?state.conflictResolution.marketIdentity:[])];
}
function metadataRetirementResolves(state,conflicted){
  const conflict=clockConflict(conflicted);
  if(!conflict||conflict.kinds.some(k=>k!=='event_metadata_identity_conflict')||!conflict.metadataTickers.length)return false;
  const receipts=metadataBindingReceipts(state);
  return conflict.metadataTickers.every(t=>Boolean(bindingReceiptWinner(receipts,t,conflict.evidenceAtMs)))
    &&clockSourceObservationMs(state)>=Math.max(...conflict.metadataTickers.map(t=>bindingReceiptWinner(receipts,t,conflict.evidenceAtMs).observedAtMs));
}
// Binding reassignment is a receipt about one ticker, not another event's
// sporting clock. It can retire that metadata-only denial under the old event,
// yielding neutral knowledge that still needs its own fresh sporting evidence.
export function applyMetadataBindingResolutions(raw,event,receipts=[]){
  const state=normalizeGameClockState(raw,event),conflict=clockConflict(state);
  if(!state||!conflict?.kinds.includes('event_metadata_identity_conflict'))return state;
  const accepted=conflict.metadataTickers.map(t=>bindingReceiptWinner(receipts,t,conflict.evidenceAtMs)).filter(Boolean);
  if(!accepted.length)return state;
  const pending=conflict.metadataTickers.filter(t=>!accepted.some(p=>p.ticker===t));
  const kinds=pending.length?conflict.kinds:conflict.kinds.filter(k=>k!=='event_metadata_identity_conflict');
  const all=[...metadataBindingReceipts(state),...accepted];
  const metadataIdentityResolutions=[...new Set(all.map(p=>p.ticker))].sort().map(t=>bindingReceiptWinner(all,t,0)).filter(Boolean);
  const observed=Math.max(clockSourceObservationMs(state),...accepted.map(p=>p.observedAtMs));
  if(kinds.length)return {...state,conflictReason:'remaining_sporting_conflict',reason:'metadata_binding_resolved_other_conflict_retained',
    clockConflict:{...conflict,kinds,metadataTickers:pending},metadataIdentityResolutions,
    identityConflictUnresolved:kinds.some(k=>IDENTITY_CONFLICT_KINDS.has(k)),entryAuthorized:false,
    evidenceObservedAtMs:null,authorizationReason:null,authorizationSource:null};
  return normalizeGameClockState({...stateBase(event,Math.max(Number(state.lastCheckedAtMs||0),observed)),
    ...(state.persistenceKind?{persistenceKind:state.persistenceKind}:{}),
    phase:'LIVE_START_UNKNOWN',sourceObservationAtMs:observed,metadataIdentityResolutions,
    actualStartMs:null,actualStartConfidence:'unknown',actualStartLastVerifiedMs:null,
    conflictResolution:null,clockConflict:null,identityConflictUnresolved:false,
    reason:'metadata_binding_resolved_fresh_sporting_proof_required'},event);
}
export function metadataClockConflictForEvent(event,raw,ticker,now=Date.now()){
  const conflict=clockConflict(raw);
  if(!conflict?.kinds.includes('event_metadata_identity_conflict')||!conflict.metadataTickers.includes(String(ticker)))return null;
  return makeConflict(event,now,null,'event_metadata_identity_conflict',{
    sourceObservationAtMs:conflict.evidenceAtMs,evidenceRequestedAtMs:conflict.requestedAtMs,
    metadataConflictTickers:[String(ticker)],evidence:{metadataConflictOriginalEvent:String(raw.eventTicker||'')}});
}
function recordCurrentBindingReceipts(state,quotes,event,now){
  if(!state)return state;
  const current=(quotes||[]).filter(q=>!q?.discoveryIdentityConflict).map(q=>{
    const proof=metadataBindingForTicker([q?.discoveryIdentityResolution],String(q?.ticker||''),0);
    return proof?.eventTicker===event&&now>=proof.observedAtMs
      &&now-proof.observedAtMs<=GAME_CLOCK_AUTHORITY.seriesMilestoneCacheMs?proof:null;
  }).filter(Boolean);
  if(!current.length)return state;
  const all=[...metadataBindingReceipts(state),...current];
  const receipts=[...new Set(all.map(p=>p.ticker))].sort().map(t=>metadataBindingForTicker(all,t,0)).filter(Boolean);
  // Exact market binding is independent of whether the event is pregame,
  // unavailable, LIVE or FINAL. It retires only that identity cause; it never
  // manufactures sporting time, status, or entry permission.
  return applyMetadataBindingResolutions({...state,metadataIdentityResolutions:receipts},event,receipts);
}
function conflictResolution(prior,event,milestone,selection,liveRecord,liveClass,actualRecord=null,actualStartMs=null,marketIdentity=[]){
  if(prior?.phase!=='CONFLICT')return null;
  const conflict=clockConflict(prior),fence=conflict.evidenceAtMs;
  return {version:1,eventTicker:String(event),milestoneId:String(milestone.id),
    conflictSourceAtMs:fence,kinds:conflict.kinds,
    identity:conflict.requiresExactIdentity?selection?.identityProof||null:null,
    marketIdentity,
    status:{milestoneId:String(milestone.id),classification:liveClass.classification,
      requestedAtMs:Number(liveRecord.requestedAtMs),observedAtMs:Number(liveRecord.observedAtMs),wholeGame:true},
    actualStart:actualRecord?{milestoneId:String(milestone.id),actualStartMs:Number(actualStartMs),
      requestedAtMs:Number(actualRecord.requestedAtMs),observedAtMs:Number(actualRecord.observedAtMs)}:null};
}
function explicitProofResolvesConflict(state,conflicted){
  const conflict=clockConflict(conflicted),receiptFence=Math.max(clockSourceObservationMs(conflicted),conflict?.evidenceAtMs||0);
  const fence=Number(conflict?.requestedAtMs||receiptFence);
  if(state?.phase!=='CONFIRMED'||state.confirmed!==true||state.actualStartConfidence!=='proven'
    ||clockSourceObservationMs(state)<=fence||Number(state.actualStartLastVerifiedMs||0)<=fence)return false;
  const liveRequested=Number(state.liveStatusRequestedAtMs||0),actualRequested=Number(state.actualStartRequestedAtMs||0);
  if(state.liveStatusRequestedAtMs!=null||state.actualStartRequestedAtMs!=null){
    if(!Number.isSafeInteger(liveRequested)||!Number.isSafeInteger(actualRequested)
      ||liveRequested<=fence||actualRequested<=fence
      ||liveRequested>Number(state.liveStatusObservedAtMs||0)
      ||actualRequested>Number(state.actualStartLastVerifiedMs||0))return false;
  }else if(clockSourceObservationMs(state)<=receiptFence
    ||Number(state.actualStartLastVerifiedMs||0)<=receiptFence)return false;
  // Legacy non-identity conflicts retain the inherited explicit-proof contract.
  // Identity ambiguity additionally needs the actual resolution certificate.
  if(!conflict?.requiresExactIdentity)return true;
  const proof=state.conflictResolution,id=String(state.milestoneId||'');
  if(!proof||proof.version!==1||proof.eventTicker!==state.eventTicker||proof.milestoneId!==id
    ||Number(proof.conflictSourceAtMs)<fence||!requestAfter(proof.status,fence)
    ||proof.status?.milestoneId!==id||proof.status?.classification!=='live'||proof.status?.wholeGame!==true
    ||proof.status.observedAtMs-proof.status.requestedAtMs>GAME_CLOCK_AUTHORITY.boundedProviderRequestMaximumMs
    ||!requestAfter(proof.actualStart,fence)||proof.actualStart?.milestoneId!==id
    ||Number(proof.actualStart.actualStartMs)!==Number(state.actualStartMs))return false;
  if(conflict.kinds.includes('event_metadata_identity_conflict')
    &&!currentMarketIdentityProofs(conflict,(proof.marketIdentity||[]).map(p=>({ticker:p.ticker,discoveryIdentityResolution:p})),
      state.eventTicker,fence,proof.status.observedAtMs))return false;
  return currentIdentityProof({milestone:{id},identityProof:proof.identity},state.eventTicker,id,fence,proof.status.observedAtMs);
}
function certificateSupersedesPositive(state,older,reason){
  const certificate=state?.conflictResolution;
  if(!certificate||certificate.milestoneId!==String(state.milestoneId||'')
    ||certificate.actualStart?.actualStartMs!==Number(state.actualStartMs))return false;
  // A later LIVE refresh of an old kickoff does not make that kickoff new.
  // Compare the actual contradictory proof's acquisition/receipt generation.
  const evidenceAtMs=Number(older.actualStartLastVerifiedMs||clockSourceObservationMs(older));
  const conflict={...older,phase:'CONFLICT',confirmed:false,conflictReason:reason,
    sourceObservationAtMs:evidenceAtMs,clockConflict:{version:1,kinds:[conflictKind(reason)],
      evidenceAtMs,requestedAtMs:Number(older.actualStartRequestedAtMs||0)||null,
      milestoneIds:[String(older.milestoneId||'')]}};
  return explicitProofResolvesConflict(state,conflict);
}

// Old releases persisted individual contract closure as event-wide FINAL.
// Only explicit provenance from that path, or an exclusively provisional
// schedule conflict, is eligible for recovery. Never turn a repaired row into
// entry permission; retain causal ordering and require a new provider read.
function recoverLegacyClockKnowledge(raw){
  if(!raw||typeof raw!=='object')return raw;
  const reason=String(raw.reason||''),terminal=String(raw.terminalReason||reason),conflict=String(raw.conflictReason||reason);
  const marketOnly=raw.phase==='FINAL'&&terminal==='market_terminal';
  const provisional=raw.phase==='CONFLICT'
    &&['official_schedule_reference_changed','official_pregame_after_confirmed_start'].includes(conflict)
    &&[conflict,'persisted_conflict_requires_proven_start','persisted_conflict_retained'].includes(reason)
    &&raw.actualStartConfidence==='scheduled_estimate'
    &&raw.source==='kalshi_milestone_schedule_fresh_live_reference'
    &&Boolean(raw.milestoneId)&&!Number(raw.actualStartMs||0)&&!Number(raw.startTimeMs||0)
    &&!Number(raw.boundedStartLowerMs||0)&&!Number(raw.boundedStartUpperMs||0)
    &&!raw.evidence?.expectedMilestoneId&&!raw.evidence?.receivedMilestoneId
    &&!raw.evidence?.statsIdentity&&!raw.evidence?.occurrenceTimes;
  if(!marketOnly&&!provisional)return raw;
  const sourceObservationAtMs=clockSourceObservationMs(raw);
  // A previously proven kickoff is historical knowledge, not permission.
  const retainedActual=marketOnly&&raw.actualStartConfidence==='proven'
    &&Number(raw.actualStartMs)>0&&Number(raw.actualStartLastVerifiedMs)>0
    &&Number(raw.actualStartLastVerifiedMs)<=Number(raw.lastCheckedAtMs)+2000
    &&Boolean(raw.actualStartEvidenceSource)&&Boolean(raw.milestoneId);
  const {terminalReason,conflictReason,...rest}=raw;
  return {...rest,phase:retainedActual?'CONFIRMED':'LIVE_START_UNKNOWN',confirmed:Boolean(retainedActual),
    actualStartMs:retainedActual?Number(raw.actualStartMs):null,
    actualStartConfidence:retainedActual?'proven':'unknown',
    actualStartEvidenceSource:retainedActual?raw.actualStartEvidenceSource:null,
    actualStartLastVerifiedMs:retainedActual?raw.actualStartLastVerifiedMs:null,
    startTimeMs:retainedActual?Number(raw.actualStartMs):null,
    boundedStartLowerMs:null,boundedStartUpperMs:null,boundedStartEvidenceSource:null,boundedProofObservedAtMs:null,
    scheduleReferenceMilestoneId:null,pregameObservationAccepted:false,pregameObservedAtMs:null,pregameMilestoneId:null,pregameProofObservedAtMs:null,
    sportingStatus:null,liveStatus:null,entryAuthorized:false,evidenceObservedAtMs:null,
    authorizationReason:null,authorizationSource:null,sourceObservationAtMs,
    r48RecoveryPending:{cause:marketOnly?'legacy_market_terminal':conflict,sourceObservationAtMs,milestoneId:raw.milestoneId||null,
      pregameCorrectionAtMs:provisional&&conflict==='official_pregame_after_confirmed_start'?sourceObservationAtMs:null},
    reason:'r48_historical_clock_recovery_requires_fresh_provider'};
}
export function normalizeGameClockState(raw, eventTicker = '') {
  raw = recoverLegacyClockKnowledge(migrateLegacyClockState(raw));
  const version = String(raw?.version || '');
  if (!raw || typeof raw !== 'object' || (version !== GAME_CLOCK_AUTHORITY.version && !GAME_CLOCK_AUTHORITY.legacyVersions.includes(version))) return null;
  const phase = ['UNKNOWN', 'CONFIRMED', 'BOUNDED', 'SCHEDULE_LIVE', 'FINAL', 'CONFLICT', 'LIVE_START_UNKNOWN'].includes(String(raw.phase)) ? String(raw.phase) : 'UNKNOWN';
  const start = Number(raw.startTimeMs || 0);
  const actual = Number(raw.actualStartMs || 0);
  const proven = raw.actualStartConfidence === 'proven' && Number.isFinite(actual) && actual > 0;
  const confirmed = phase === 'CONFIRMED' && raw.confirmed === true && proven;
  const lower=Number(raw.boundedStartLowerMs||0),upper=Number(raw.boundedStartUpperMs||0);
  const boundedProof=Number(raw.boundedProofObservedAtMs||raw.evidenceObservedAtMs||0);
  const bounded=phase==='BOUNDED' && raw.confirmed===false
    &&raw.actualStartConfidence==='bounded'&&raw.source==='kalshi_live_data_status_transition'
    &&raw.boundedStartEvidenceSource==='matched_milestone_pregame_to_live'
    &&String(raw.pregameMilestoneId||'')!==''
    &&String(raw.pregameMilestoneId)===String(raw.milestoneId||'')
    &&Number.isSafeInteger(lower)&&Number.isSafeInteger(upper)
    &&lower>=946684800000&&upper>lower
    &&Number(raw.pregameObservedAtMs)===lower
    &&upper-lower<=GAME_CLOCK_AUTHORITY.boundedStartMaximumSpanMs
    &&Number(raw.actualStartMs||0)===0&&Number(raw.startTimeMs||0)===0
    &&Number.isSafeInteger(boundedProof)&&boundedProof>=upper
    &&boundedProof<=Number(raw.lastCheckedAtMs)+2000
    &&Number(raw.lastCheckedAtMs)>=upper;
  const pregameAt=Number(raw.pregameObservedAtMs||0);
  const pregameId=String(raw.pregameMilestoneId||'');
  // Legacy timestamps are provenance only when the old observation was
  // explicitly accepted, or belongs to a structurally valid status bracket.
  // A naked timestamp/identity pair must never become a kickoff lower bound.
  const acceptedPregame=(bounded||raw.pregameObservationAccepted===true
      ||raw.evidence?.pregameProviderObservationAccepted===true)
    &&Number.isSafeInteger(pregameAt)&&pregameAt>=946684800000&&pregameId!==''
    &&pregameAt<=Number(raw.lastCheckedAtMs||0)+2000
    &&(!raw.milestoneId||pregameId===String(raw.milestoneId));
  const pregameProof=Number(raw.pregameProofObservedAtMs||pregameAt);
  const pregameValid=acceptedPregame&&Number.isSafeInteger(pregameProof)
    &&pregameProof>=pregameAt&&pregameProof<=Number(raw.lastCheckedAtMs||0)+2000;
  const officialSchedule=Number(raw.scheduledStartMs||0);
  const scheduleLive=phase==='SCHEDULE_LIVE'&&raw.confirmed===false
    &&raw.actualStartConfidence==='scheduled_estimate'
    &&raw.source==='kalshi_milestone_schedule_fresh_live_reference'
    &&String(raw.scheduleReferenceMilestoneId||'')!==''
    &&String(raw.scheduleReferenceMilestoneId)===String(raw.milestoneId||'')
    &&Number.isSafeInteger(officialSchedule)&&officialSchedule>=946684800000
    &&officialSchedule===Number(raw.milestoneStartMs||0)
    &&Number(raw.actualStartMs||0)===0&&Number(raw.startTimeMs||0)===0
    &&Number(raw.boundedStartLowerMs||0)===0&&Number(raw.boundedStartUpperMs||0)===0;
  const durable=raw.persistenceKind==='durable_clock_proof';
  const evidenceObservedAtMs = durable?null:(Number(raw.evidenceObservedAtMs || 0) || null);
  const conflict=clockConflict(raw);
  return {
    ...stateBase(raw.eventTicker || eventTicker, Number(raw.lastCheckedAtMs || Date.now())),
    ...raw,
    policyRevision: GAME_CLOCK_AUTHORITY.policyRevision,
    version: GAME_CLOCK_AUTHORITY.version,
    eventTicker: String(raw.eventTicker || eventTicker || ''),
    phase: (phase==='BOUNDED'&&!bounded)||(phase==='SCHEDULE_LIVE'&&!scheduleLive)?'LIVE_START_UNKNOWN':phase,
    confirmed,
    clockConflict:phase==='CONFLICT'?conflict:null,
    identityConflictUnresolved:phase==='CONFLICT'&&conflict?.requiresExactIdentity===true,
    startTimeMs: Number.isFinite(start) && start > 0 && confirmed ? start : null,
    boundedStartLowerMs: bounded ? lower : null,
    boundedStartUpperMs: bounded ? upper : null,
    boundedStartEvidenceSource: bounded ? 'matched_milestone_pregame_to_live' : null,
    boundedProofObservedAtMs: bounded ? boundedProof : null,
    scheduledStartMs: scheduleLive?officialSchedule:(Number(raw.scheduledStartMs||0)||null),
    scheduleReferenceMilestoneId: scheduleLive?String(raw.scheduleReferenceMilestoneId):null,
    pregameObservedAtMs: pregameValid?pregameAt:null,
    pregameMilestoneId: pregameValid?pregameId:null,
    pregameObservationAccepted: Boolean(pregameValid),
    pregameProofObservedAtMs: pregameValid?pregameProof:null,
    sourceObservationAtMs: clockSourceObservationMs({...raw,
      pregameObservedAtMs:pregameValid?pregameAt:null,
      pregameProofObservedAtMs:pregameValid?pregameProof:null,
      pregameObservationAccepted:Boolean(pregameValid),
      boundedProofObservedAtMs:bounded?boundedProof:null}),
    observedAtMs: Number(raw.observedAtMs || 0) || null,
    source: String(raw.source || '') === 'simulation_observed_activity' ? 'observed_market_activity' : (raw.source || null),
    sourceStrength: String(raw.source || '') === 'simulation_observed_activity' ? 'bounded_observed_activity' : (raw.sourceStrength || null),
    observedActivityStartMs: Number(raw.observedActivityStartMs || raw.simulationActivityStartMs || 0) || null,
    observedActivityLastEvidenceMs: Number(raw.observedActivityLastEvidenceMs || raw.simulationActivityLastEvidenceMs || 0) || null,
    observedActivityEvidenceCount: Math.max(0, Number(raw.observedActivityEvidenceCount || raw.simulationActivityEvidenceCount || 0) || 0),
    entryAuthorized: Boolean(!durable && (confirmed||bounded||scheduleLive) && raw.entryAuthorized === true && evidenceObservedAtMs),
    evidenceObservedAtMs,
    authorizationReason: raw.authorizationReason ? cleanString(raw.authorizationReason) : null,
    authorizationSource: raw.authorizationSource ? cleanString(raw.authorizationSource) : null,
    lastCheckedAtMs: Number(raw.lastCheckedAtMs || 0) || null,
    milestoneStartMs: Number(raw.milestoneStartMs || 0) || null,
    occurrenceTimeMs: Number(raw.occurrenceTimeMs || 0) || null,
    occurrenceConflict: Boolean(raw.occurrenceConflict),
    evidence: raw.evidence && typeof raw.evidence === 'object' ? raw.evidence : {},
  };
}

export function latestSameEventClockState(event,...values){
  const key=String(event||'');let selected=null;
  for(const raw of values){
    let state=normalizeGameClockState(raw,key);
    if(!state||state.eventTicker!==key)continue;
    if(!selected){selected=state;continue;}
    const bindingReceipts=[...metadataBindingReceipts(selected),...metadataBindingReceipts(state)];
    if(bindingReceipts.length){
      selected=applyMetadataBindingResolutions(selected,key,bindingReceipts);
      state=applyMetadataBindingResolutions(state,key,bindingReceipts);
    }
    if(selected.phase==='FINAL'&&state.phase!=='FINAL')continue;
    if(state.phase==='FINAL'&&selected.phase!=='FINAL'){selected=state;continue;}
    if(selected.confirmed&&state.confirmed
      &&(String(selected.milestoneId||'')!==String(state.milestoneId||'')
        ||Math.abs(Number(selected.actualStartMs)-Number(state.actualStartMs))>1000)){
      const reason=String(selected.milestoneId||'')!==String(state.milestoneId||'')
        ?'provider_milestone_changed':'conflicting_official_actual_starts';
      if(certificateSupersedesPositive(selected,state,reason))continue;
      if(certificateSupersedesPositive(state,selected,reason)){selected=state;continue;}
      // Serial resolution already denies these contradictions. Concurrent
      // workers and SQL arbitration must apply the identical contract.
      const order=s=>[Number(s.actualStartRequestedAtMs||s.actualStartLastVerifiedMs||0),
        Number(s.actualStartLastVerifiedMs||0),String(s.milestoneId||''),Number(s.actualStartMs||0)];
      const a=order(selected),b=order(state);let newer=false;
      for(let i=0;i<a.length;i++){if(a[i]!==b[i]){newer=b[i]>a[i];break;}}
      const recent=newer?state:selected,older=newer?selected:state;
      selected=makeConflict(key,Math.max(Number(state.lastCheckedAtMs||0),Number(selected.lastCheckedAtMs||0)),older,reason,{
        milestoneId:recent.milestoneId,milestoneType:recent.milestoneType,
        milestoneStartMs:recent.milestoneStartMs,milestoneDiscoverySource:recent.milestoneDiscoverySource,
        sourceObservationAtMs:Math.max(Number(state.actualStartLastVerifiedMs||0),Number(selected.actualStartLastVerifiedMs||0)),
        evidenceRequestedAtMs:Math.max(Number(state.actualStartRequestedAtMs||state.actualStartLastVerifiedMs||0),
          Number(selected.actualStartRequestedAtMs||selected.actualStartLastVerifiedMs||0)),
        evidence:{expectedMilestoneId:older.milestoneId,receivedMilestoneId:recent.milestoneId,
          conflictingActualStarts:[Number(older.actualStartMs),Number(recent.actualStartMs)]}});
      continue;
    }
    const selectedSource=clockSourceObservationMs(selected),nextSource=clockSourceObservationMs(state);
    if(selected.phase==='CONFLICT'&&state.phase==='CONFLICT'){
      // Independent workers can discover different unresolved causes. Selecting
      // only the newer row must not erase a still-unresolved identity ambiguity.
      const a=clockConflict(selected),b=clockConflict(state);
      const chosen=(Number(b.requestedAtMs||nextSource)>Number(a.requestedAtMs||selectedSource)
        ||(Number(b.requestedAtMs||nextSource)===Number(a.requestedAtMs||selectedSource)
          &&Number(state.lastCheckedAtMs||0)>=Number(selected.lastCheckedAtMs||0)))?state:selected;
      const kinds=[...new Set([...a.kinds,...b.kinds])].sort(),sourceObservationAtMs=Math.max(selectedSource,nextSource);
      selected={...chosen,sourceObservationAtMs,lastCheckedAtMs:Math.max(Number(selected.lastCheckedAtMs||0),Number(state.lastCheckedAtMs||0)),
        entryAuthorized:false,evidenceObservedAtMs:null,authorizationReason:null,authorizationSource:null,
        identityConflictUnresolved:kinds.some(k=>IDENTITY_CONFLICT_KINDS.has(k)),
        clockConflict:{version:1,kinds,requiresExactIdentity:kinds.some(k=>IDENTITY_CONFLICT_KINDS.has(k)),
          evidenceAtMs:sourceObservationAtMs,requestedAtMs:Math.max(Number(a.requestedAtMs||selectedSource),Number(b.requestedAtMs||nextSource)),
          milestoneIds:[...new Set([...a.milestoneIds,...b.milestoneIds])].sort().slice(0,16),
          metadataTickers:[...new Set([...a.metadataTickers,...b.metadataTickers])].sort()}};
      continue;
    }
    if(state.phase==='CONFLICT'&&selected.phase!=='CONFLICT'){
      const cleared=metadataRetirementResolves(selected,state)||explicitProofResolvesConflict(selected,state);
      if(!cleared)selected=state;
      continue;
    }
    if(selected.phase==='CONFLICT'&&state.phase!=='CONFLICT'){
      if(metadataRetirementResolves(state,selected)||explicitProofResolvesConflict(state,selected))selected=state;
      continue;
    }
    if(nextSource<selectedSource)continue;
    // A cached positive from before a historical repair may not reauthorize
    // the event at the same source timestamp. Likewise a late legacy poison
    // cannot replace a newer genuine official FINAL or CONFLICT.
    if(selected.r48RecoveryPending&&!state.r48RecoveryPending&&state.phase!=='CONFLICT'&&nextSource<=selectedSource)continue;
    if(state.r48RecoveryPending&&!selected.r48RecoveryPending&&nextSource===selectedSource&&selected.phase!=='CONFLICT'){selected=state;continue;}
    if(nextSource===selectedSource){
      if(state.reason==='metadata_binding_resolved_fresh_sporting_proof_required'
        &&['CONFIRMED','BOUNDED','SCHEDULE_LIVE'].includes(selected.phase))continue;
      if(selected.sportingStatus==='pregame'&&state.sportingStatus==='live')continue;
      if(state.sportingStatus==='pregame'&&selected.sportingStatus==='live'){selected=state;continue;}
    }
    if(nextSource===selectedSource){
      if(state.phase==='CONFLICT'&&selected.phase!=='CONFLICT'){selected=state;continue;}
      if(Number(state.lastCheckedAtMs||0)<Number(selected.lastCheckedAtMs||0))continue;
      // A persistent knowledge projection must not overwrite the permission
      // obtained from the same in-memory observation.
      if(state.persistenceKind==='durable_clock_proof'
        &&selected.persistenceKind!=='durable_clock_proof')continue;
    }
    selected=state;
  }
  return selected;
}

export function expireGameClockAuthorization(raw,eventTicker='',now=Date.now(),
  maxAgeMs=GAME_CLOCK_AUTHORITY.entryAuthorizationMaxAgeMs){
  const state=normalizeGameClockState(raw,eventTicker);
  if(!state||state.entryAuthorized!==true
    ||entryAuthorizedNormalized(state,eventTicker,now,maxAgeMs))return state;
  return {...state,entryAuthorized:false,evidenceObservedAtMs:null,
    authorizationReason:null,authorizationSource:null};
}

function confirmedNormalized(s,expectedEventTicker=''){
  if (!(s?.confirmed && s.phase === 'CONFIRMED' && s.startTimeMs > 0)) return false;
  const expected = String(expectedEventTicker || '');
  return !expected || s.eventTicker === expected;
}

export function isConfirmedGameClockState(raw, expectedEventTicker = '') {
  return confirmedNormalized(normalizeGameClockState(raw,expectedEventTicker),expectedEventTicker);
}

export function isEntryAuthorizedGameClockState(
  raw,
  expectedEventTicker = '',
  now = Date.now(),
  maxAgeMs = GAME_CLOCK_AUTHORITY.entryAuthorizationMaxAgeMs,
) {
  const s = normalizeGameClockState(raw, expectedEventTicker);
  return entryAuthorizedNormalized(s,expectedEventTicker,now,maxAgeMs);
}

// These helpers are private: callers at public boundaries still validate the
// raw state once. Rechecking an immutable local normalized value need not
// allocate and validate the same sporting proof again. Permission is evaluated
// against the supplied current time on every call, never cached across time.
function entryAuthorizedNormalized(s,expectedEventTicker,now,maxAgeMs){
  const approved=s&&(confirmedNormalized(s,expectedEventTicker)
    ||(s.phase==='BOUNDED'&&s.confirmed===false
      &&Number(s.boundedStartLowerMs)>0&&Number(s.boundedStartUpperMs)>Number(s.boundedStartLowerMs)
      &&String(s.milestoneId||'')!==''&&s.milestoneId===s.pregameMilestoneId
      &&(!expectedEventTicker||s.eventTicker===String(expectedEventTicker)))
    ||(s.phase==='SCHEDULE_LIVE'&&s.actualStartConfidence==='scheduled_estimate'
      &&s.scheduleReferenceMilestoneId===s.milestoneId
      &&Number(s.scheduledStartMs)>0
      &&(!expectedEventTicker||s.eventTicker===String(expectedEventTicker))));
  if (!approved || s.entryAuthorized !== true || s.liveStatus !== 'live'
    || s.liveDataDelayed === true || s.occurrenceConflict===true) return false;
  const observed = Number(s.evidenceObservedAtMs || 0);
  const t = Number(now);
  const maxAge = Math.max(0, Number(maxAgeMs) || 0);
  if (!Number.isFinite(observed) || observed <= 0 || !Number.isFinite(t) || t <= 0) return false;
  if(s.phase==='SCHEDULE_LIVE'){
    const referenceAge=t-Number(s.scheduledStartMs);
    if(referenceAge<0||referenceAge>GAME_CLOCK_AUTHORITY.scheduleReferenceMaximumAgeMs)return false;
  }
  const age = t - observed;
  return age >= -2000 && age <= maxAge;
}

export function authoritativeClockSnapshot(raw, expectedEventTicker = '') {
  const s = normalizeGameClockState(raw, expectedEventTicker);
  if (!confirmedNormalized(s, expectedEventTicker)) return null;
  return {
    version: s.version,
    eventTicker: s.eventTicker,
    phase: 'CONFIRMED',
    confirmed: true,
    startTimeMs: s.startTimeMs,
    source: s.source,
    sourceStrength: s.sourceStrength,
    observedAtMs: s.observedAtMs,
    evidenceObservedAtMs: s.evidenceObservedAtMs,
    entryAuthorizedAtEntry: Boolean(s.entryAuthorized),
    authorizationSourceAtEntry: s.authorizationSource || null,
    milestoneId: s.milestoneId,
    milestoneType: s.milestoneType,
  };
}

function collectLiveSignals(value, out, path = 'details', depth = 0) {
  if (value == null || depth > 4 || out.length >= 32) return;
  if (Array.isArray(value)) {
    for (const item of value.slice(0, 12)) collectLiveSignals(item, out, path, depth + 1);
    return;
  }
  if (typeof value !== 'object') return;
  for (const [rawKey, child] of Object.entries(value)) {
    if (out.length >= 32) break;
    const key = token(rawKey);
    const childPath = `${path}.${cleanString(rawKey, 40)}`;
    if (LIVE_BOOLEAN_KEYS.has(key) && typeof child === 'boolean') {
      out.push({ kind: child ? 'positive' : 'negative', path: childPath, value: child });
      continue;
    }
    if (STATUS_KEYS.has(key) && (typeof child === 'string' || typeof child === 'number')) {
      const t = token(child);
      if (FINAL_STATUS.has(t)) out.push({ kind: 'final', path: childPath, value: cleanString(child) });
      else if (POSITIVE_STATUS.has(t)) out.push({ kind: 'positive', path: childPath, value: cleanString(child) });
      else if (NEGATIVE_STATUS.has(t)) out.push({ kind: 'negative', path: childPath, value: cleanString(child) });
      continue;
    }
    if (child && typeof child === 'object' && SAFE_CONTAINER_KEYS.has(key)) {
      collectLiveSignals(child, out, childPath, depth + 1);
    }
  }
}

export function classifyLiveData(liveData) {
  const details = liveData?.details && typeof liveData.details === 'object' && !Array.isArray(liveData.details)
    ? liveData.details
    : {};
  const signals = [];
  collectLiveSignals(details, signals);
  const kinds = new Set(signals.map((x) => x.kind));
  let classification = 'unknown';
  // Contradictory whole-event lifecycle evidence must never be collapsed into
  // FINAL merely because one subtree says "complete". FINAL is sticky, so a
  // mixed final/live or final/pregame payload is a conflict and fails closed.
  if (kinds.has('final') && (kinds.has('positive') || kinds.has('negative'))) classification = 'conflict';
  else if (kinds.has('final')) classification = 'final';
  else if (kinds.has('positive') && kinds.has('negative')) classification = 'conflict';
  else if (kinds.has('positive')) classification = 'live';
  else if (kinds.has('negative')) classification = 'pregame';
  return {
    classification,
    type: cleanString(liveData?.type || ''),
    milestoneId: cleanString(liveData?.milestone_id || ''),
    delayed: details.live_data_delayed === true || String(details.live_data_delayed).toLowerCase()==='true',
    signals: signals.slice(0, 12),
  };
}

export function countPbpEvents(gameStats) {
  const periods = gameStats?.pbp?.periods || gameStats?.game_stats?.pbp?.periods;
  if (!Array.isArray(periods)) return 0;
  let count = 0;
  for (const period of periods.slice(0, 64)) {
    if (!Array.isArray(period?.events)) continue;
    count += period.events.filter((e) => e && typeof e === 'object' && Object.keys(e).length > 0).length;
    if (count > 0) return count;
  }
  return count;
}

function atomicMilestoneType(type) {
  const t = token(type);
  if (!t) return false;
  if (t.includes('tournament') || t.includes('season') || t.includes('multileg') || t.includes('series')) return false;
  return t.includes('game') || t.includes('match');
}

// A7: Provider types are schema labels, not a declaration of event scope.
// Named aliases are accepted ONLY for the provider's sole outcome event and
// exact related membership. Multi-leg soccer / hockey tournament labels need
// an additional unique external fixture URN; a tournament, league, tie or
// series identity alone is never sufficient. No substring alias matching.
const PROVIDER_MATCH_ALIASES=Object.freeze({
  tennis_tournament_singles:{series:/^KX(?:ITFW?|ATP(?:CHALLENGER)?|WTA(?:CHALLENGER)?)MATCH$/,singleFixtureRequired:false,liveTypes:['tennis_tournament_singles','tennis_match','tennis_singles_match']},
  soccer_tournament_multi_leg:{series:/^KX[A-Z0-9]{2,44}GAME$/,singleFixtureRequired:true,liveTypes:['soccer_tournament_multi_leg','soccer_game','soccer_match']},
  hockey_tournament:{series:/^KX[A-Z0-9]{2,44}GAME$/,singleFixtureRequired:true,liveTypes:['hockey_tournament','hockey_game','hockey_match']},
});
function providerFixtureEvidence(m){
  const ids=m?.source_ids;
  const malformed=Boolean((ids!=null&&(typeof ids!=='object'||Array.isArray(ids)||Object.values(ids).some(v=>typeof v!=='string')))
    ||(m?.source_id!=null&&typeof m.source_id!=='string'));
  const values=[...(typeof m?.source_id==='string'?[m.source_id]:[]),
    ...(ids&&typeof ids==='object'&&!Array.isArray(ids)?Object.values(ids).filter(v=>typeof v==='string'):[])];
  const eventIds=[...new Set(values.filter(v=>/^sr:sport_event:[0-9]+$/.test(v)))].sort();
  const aggregate=values.some(v=>/^sr:(?:tournament|season|stage|competition|tie|series):/i.test(v));
  return {eventIds,malformed,aggregate};
}
function providerMatchScope(m,event){
  const alias=String(m?.type||'').trim().toLowerCase();
  const rule=Object.hasOwn(PROVIDER_MATCH_ALIASES,alias)?PROVIDER_MATCH_ALIASES[alias]:null;
  if(!rule)return {alias:null,accepted:atomicMilestoneType(m?.type),reason:atomicMilestoneType(m?.type)?'native_atomic_type':'unsupported_type'};
  const p=m.primary_event_tickers||[],r=m.related_event_tickers||[];
  const shape=/^(KX[A-Z0-9]{3,48})-[0-9]{2}[A-Z]{3}[0-9]{2}[A-Z0-9]+$/.exec(event);
  const f=providerFixtureEvidence(m);
  let reason='provider_atomic_match_alias';
  if(token(m.category)!=='sports')reason='alias_wrong_category';
  else if(!shape||!rule.series.test(shape[1]))reason='alias_event_family_unverified';
  else if(p.length!==1||p[0]!==event||!r.includes(event))reason='alias_exact_sole_primary_required';
  else if(f.malformed||f.aggregate||f.eventIds.length>1)reason='alias_fixture_identity_conflict';
  else if(rule.singleFixtureRequired&&f.eventIds.length!==1)reason='alias_single_fixture_id_required';
  return {alias,accepted:reason==='provider_atomic_match_alias',reason,fixtureCount:f.eventIds.length};
}
function aliasLiveTypeAccepted(m,liveType){
  const alias=String(m?.type||'').trim().toLowerCase();
  return !Object.hasOwn(PROVIDER_MATCH_ALIASES,alias)||PROVIDER_MATCH_ALIASES[alias].liveTypes.includes(String(liveType||'').trim().toLowerCase());
}

// A6/A7: only fields used to establish sporting identity and schedule participate
// in duplicate comparison. Descriptions/unused provider details confer no authority.
export function validMilestoneRow(m){
  const list=v=>Array.isArray(v)&&v.every(x=>typeof x==='string'&&x.trim()!=='');
  const date=v=>v==null||(typeof v==='string'&&v.trim()!==''&&Number.isFinite(Date.parse(v)));
  return Boolean(m&&typeof m==='object'&&!Array.isArray(m)
    &&typeof m.id==='string'&&m.id.trim()!==''
    &&typeof m.category==='string'&&m.category.trim()!==''
    &&typeof m.type==='string'&&m.type.trim()!==''
    &&(m.primary_event_tickers!=null||m.related_event_tickers!=null)
    &&(m.primary_event_tickers==null||list(m.primary_event_tickers))
    &&(m.related_event_tickers==null||list(m.related_event_tickers))
    &&date(m.start_date)&&date(m.end_date));
}
function milestoneBindingKey(m){
  const list=v=>[...new Set(v||[])].sort();
  const alias=String(m.type||'').trim().toLowerCase();
  const fixture=Object.hasOwn(PROVIDER_MATCH_ALIASES,alias)?{...providerFixtureEvidence(m),primaryCount:(m.primary_event_tickers||[]).length}:null;
  return JSON.stringify([m.id,token(m.category),token(m.type),list(m.primary_event_tickers),
    list(m.related_event_tickers),ms(m.start_date)||null,ms(m.end_date)||null,fixture]);
}
export function deduplicateMilestoneRows(rows){
  const seen=new Set(),out=[];
  for(const row of rows){
    // Keep malformed rows and contradictory revisions for the resolver to
    // classify. A last-wins Map must not make uncertainty disappear.
    if(!validMilestoneRow(row)){out.push(row);continue;}
    const key=milestoneBindingKey(row);if(seen.has(key))continue;
    seen.add(key);out.push(row);
  }
  return out;
}
function milestoneCatalogueEvidence(rows,event){
  const records=Array.isArray(rows)?deduplicateMilestoneRows(rows):[];
  const valid=records.filter(validMilestoneRow),malformed=records.length-valid.length;
  const association=m=>(m.primary_event_tickers||[]).includes(event)||(m.related_event_tickers||[]).includes(event);
  const groups=new Map();
  for(const m of valid){const group=groups.get(m.id)||[];group.push(m);groups.set(m.id,group);}
  const conflicts=[...groups].filter(([,group])=>group.length>1&&group.some(association)).map(([id])=>id).sort();
  const complete=Array.isArray(rows)&&!malformed&&rows.complete!==false&&rows.truncated!==true
    &&rows.httpFailure!==true&&rows.malformed!==true&&rows.repeatedCursor!==true;
  const counts={rows:Array.isArray(rows)?rows.length:0,malformed,duplicateConflicts:conflicts.length,
    wrongAssociation:valid.filter(m=>!association(m)).length,
    unsupported:valid.filter(m=>association(m)&&(!['sports','esports'].includes(token(m.category))||!providerMatchScope(m,event).accepted)).length};
  const details=valid.filter(m=>association(m)||conflicts.includes(m.id)).slice(0,8).map(m=>({
    id:cleanString(m.id,100),category:cleanString(m.category,40),type:cleanString(m.type,80),
    primary:(m.primary_event_tickers||[]).includes(event),related:(m.related_event_tickers||[]).includes(event),
    primaryCount:(m.primary_event_tickers||[]).length,relatedCount:(m.related_event_tickers||[]).length,
    scope:providerMatchScope(m,event),startMs:ms(m.start_date)||null,endMs:ms(m.end_date)||null}));
  return {valid,conflicts,summary:{complete,...counts,details,transport:rows?.discoveryReceipt||null}};
}
// Restored historical identity is a lookup hint only. Never infer identity
// from trade activity, scheduled occurrence, a raw ID or a naked pregame time.
function verifiedMilestoneHint(prior){
  if(!prior||prior.phase==='FINAL'||prior.phase==='CONFLICT'||prior.identityConflictUnresolved===true)return '';
  const id=String(prior.milestoneId||'');
  if(id&&clockSourceObservationMs(prior)>0&&(prior.confirmed===true
    ||prior.phase==='BOUNDED'||prior.phase==='SCHEDULE_LIVE'))return id;
  if(prior.pregameObservationAccepted===true&&prior.pregameMilestoneId
    &&(!id||id===String(prior.pregameMilestoneId)))return String(prior.pregameMilestoneId);
  return '';
}

export function selectEventMilestone(milestones, eventTicker) {
  const event = String(eventTicker || '');
  if (!event) return { milestone: null, reason: 'missing_event_ticker', candidates: 0 };
  const {valid,conflicts,summary:catalogue}=milestoneCatalogueEvidence(milestones,event);
  if(conflicts.length)return {milestone:null,reason:'ambiguous_atomic_milestone',
    candidates:conflicts.length,candidateIds:conflicts.slice(0,8),catalogue};
  const incomplete=()=>({milestone:null,reason:'milestone_lookup_failed',candidates:0,
    error:catalogue.malformed?'malformed_milestone_rows':'incomplete_milestone_catalogue',catalogue});
  const scored = [];
  for (const m of valid) {
    const category = token(m.category);
    if (category !== 'sports' && category !== 'esports') continue;
    const scope=providerMatchScope(m,event);
    if (!scope.accepted) continue;
    const primary = Array.isArray(m.primary_event_tickers) ? m.primary_event_tickers.map(String) : [];
    const related = Array.isArray(m.related_event_tickers) ? m.related_event_tickers.map(String) : [];
    const inPrimary = primary.includes(event);
    const inRelated = related.includes(event);
    if (!inPrimary && !inRelated) continue;
    let score = inPrimary ? 300 : 200;
    const t = token(m.type);
    if (t.includes('match') || scope.alias) score += 20;
    if (t.includes('game')) score += 20;
    if (primary.length === 1 && inPrimary) score += 10;
    scored.push({ milestone: m, score });
  }
  scored.sort((a, b) => b.score - a.score || String(a.milestone.id).localeCompare(String(b.milestone.id)));
  if (!scored.length) return catalogue.complete?{ milestone: null, reason: 'no_atomic_event_milestone', candidates: 0, catalogue }:incomplete();
  const best = scored[0];
  const tied = scored.filter((x) => x.score === best.score);
  if (tied.length > 1) {
    return {
      milestone: null,
      reason: 'ambiguous_atomic_milestone',
      candidates: tied.length,
      candidateIds: tied.map((x) => String(x.milestone.id)).slice(0, 8), catalogue,
    };
  }
  if(!catalogue.complete)return incomplete();
  return { milestone: best.milestone, reason: 'selected', candidates: scored.length, catalogue };
}

function broadLive(quotes = []) {
  return quotes.some((q) => String(q?.liveStatus || '').toLowerCase() === 'live');
}

// The R14 occurrence fallback may establish conservative start provenance from
// the broad discovery classifier, but new exposure needs stronger CURRENT
// evidence. Only a freshly queried exact-market recent-trade observation can
// authorize the fallback at execution time. This prevents stale scan activity
// from being relabeled as fresh just because the clock resolver ran now.
function freshTradeActivity(quotes = [], now = Date.now(), maxAgeMs = GAME_CLOCK_AUTHORITY.entryAuthorizationMaxAgeMs) {
  const t = Number(now);
  return quotes.some((q) => {
    if (String(q?.liveStatus || '').toLowerCase() !== 'live') return false;
    if (Number(q?.recentTrades || 0) < 3) return false;
    const observed = Number(q?.recentTradesObservedAtMs || 0);
    if (!Number.isFinite(observed) || observed <= 0 || !Number.isFinite(t)) return false;
    const age = t - observed;
    return age >= -2000 && age <= Math.max(0, Number(maxAgeMs) || 0);
  });
}

function coherentOccurrence(quotes = []) {
  const values = [...new Set(quotes.map((q) => Number(q?.occurrenceTimeMs || 0)).filter((x) => Number.isFinite(x) && x > 0))];
  if (!values.length) return { value: 0, coherent: true, values: [] };
  const min = Math.min(...values);
  const max = Math.max(...values);
  return { value: min, coherent: max - min <= 5 * 60 * 1000, values };
}

function makeUnknown(eventTicker, now, reason, extra = {}) {
  return {
    ...stateBase(eventTicker, now),
    reason,
    ...extra,
    phase: 'UNKNOWN',
    confirmed: false,
    startTimeMs: null,
    entryAuthorized: false,
  };
}


function makeLiveUnknown(eventTicker, now, reason, extra = {}) {
  return {
    ...stateBase(eventTicker, now),
    ...extra,
    phase: 'LIVE_START_UNKNOWN',
    confirmed: false,
    startTimeMs: null,
    actualStartMs: null,
    actualStartConfidence: 'unknown',
    scheduledStartMs: Number(extra.milestoneStartMs || extra.occurrenceTimeMs || 0) || null,
    entryAuthorized: false,
    authorizationReason: null,
    authorizationSource: null,
    reason,
  };
}

// R36 owner-authorized strategy policy: a *scheduled reference* is not an
// actual kickoff. Keep its provenance explicit and separate from the true
// pregame->LIVE BOUNDED and actual-start CONFIRMED authorities.
function makeScheduledLiveReference(eventTicker,now,scheduledAt,milestoneId,extra={}){
  return {...stateBase(eventTicker,now),...extra,
    phase:'SCHEDULE_LIVE',confirmed:false,startTimeMs:null,actualStartMs:null,
    actualStartConfidence:'scheduled_estimate',actualStartEvidenceSource:null,
    source:'kalshi_milestone_schedule_fresh_live_reference',
    sourceStrength:'official_schedule_plus_matched_fresh_live_not_kickoff_proof',
    scheduledStartMs:Number(scheduledAt),scheduleReferenceMilestoneId:String(milestoneId),
    boundedStartLowerMs:null,boundedStartUpperMs:null,boundedStartEvidenceSource:null,
    entryAuthorized:extra.entryAuthorized===true,
    reason:extra.reason||'scheduled_reference_fresh_live_kickoff_unproven',
    lastCheckedAtMs:Number(now)};
}

function makeBounded(eventTicker,now,lower,upper,milestoneId,extra={}){
  return {...stateBase(eventTicker,now),...extra,
    phase:'BOUNDED',confirmed:false,startTimeMs:null,actualStartMs:null,
    actualStartConfidence:'bounded',actualStartEvidenceSource:null,
    source:'kalshi_live_data_status_transition',sourceStrength:'bounded_observed_live_status',
    boundedStartLowerMs:Number(lower),boundedStartUpperMs:Number(upper),
    boundedStartEvidenceSource:'matched_milestone_pregame_to_live',
    boundedProofObservedAtMs:Number(upper),
    pregameObservedAtMs:Number(lower),pregameMilestoneId:String(milestoneId),
    pregameObservationAccepted:true,
    pregameProofObservedAtMs:Number(extra.pregameProofObservedAtMs||lower),
    entryAuthorized:extra.entryAuthorized===true,
    reason:extra.reason||'bounded_start_from_matching_provider_status_transition',
    lastCheckedAtMs:Number(now)};
}

function makeConfirmed(eventTicker, now, startTimeMs, source, extra = {}) {
  const evidenceObservedAtMs = Number(extra.evidenceObservedAtMs || 0);
  return {
    ...stateBase(eventTicker, now),
    ...extra,
    phase: 'CONFIRMED',
    confirmed: true,
    startTimeMs: Number(startTimeMs),
    source,
    sourceStrength: source === 'occurrence_passed'
      ? 'fallback'
      : source === 'observed_market_activity'
        ? 'bounded_observed_activity'
        : 'strong',
    observedAtMs: Number(extra.observedAtMs || 0) || null,
    entryAuthorized: extra.entryAuthorized === true,
    evidenceObservedAtMs: Number.isFinite(evidenceObservedAtMs) && evidenceObservedAtMs > 0 ? evidenceObservedAtMs : null,
    authorizationReason: extra.entryAuthorized !== true ? null : (extra.authorizationReason || `fresh_${source}`),
    authorizationSource: extra.entryAuthorized !== true ? null : (extra.authorizationSource || source),
    lastCheckedAtMs: Number(now),
    reason: extra.reason || source,
  };
}

function makeTerminal(eventTicker, now, prior, reason, extra = {}) {
  return {
    ...stateBase(eventTicker, now),
    ...extra,
    phase: 'FINAL',
    terminalReason:prior?.phase==='FINAL'?(prior.terminalReason||prior.reason):reason,
    sportingStatus:'final',
    sourceObservationAtMs:Math.max(clockSourceObservationMs(prior),
      clockSourceObservationMs({...extra,phase:'FINAL',lastCheckedAtMs:Number(now)}),reason==='market_terminal'?Number(now):0),
    milestoneId:extra.milestoneId||prior?.milestoneId||null,
    confirmed: false,
    startTimeMs: Number(prior?.startTimeMs || 0) || null,
    actualStartMs: Number(prior?.actualStartMs || 0) || null,
    actualStartConfidence: prior?.actualStartConfidence || 'unknown',
    actualStartEvidenceSource: prior?.actualStartEvidenceSource || null,
    actualStartLastVerifiedMs: Number(prior?.actualStartLastVerifiedMs || 0) || null,
    boundedStartLowerMs: Number(prior?.boundedStartLowerMs||0)||null,
    boundedStartUpperMs: Number(prior?.boundedStartUpperMs||0)||null,
    boundedStartEvidenceSource: prior?.boundedStartEvidenceSource||null,
    pregameObservedAtMs: Number(prior?.pregameObservedAtMs||0)||null,
    pregameMilestoneId: prior?.pregameMilestoneId||null,
    pregameObservationAccepted:prior?.pregameObservationAccepted===true,
    pregameProofObservedAtMs:prior?.pregameProofObservedAtMs||null,
    scheduledStartMs: Number(prior?.scheduledStartMs || extra.milestoneStartMs || 0) || null,
    source: prior?.source || extra.source || null,
    sourceStrength: prior?.sourceStrength || extra.sourceStrength || null,
    observedAtMs: prior?.observedAtMs || null,
    entryAuthorized: false,
    evidenceObservedAtMs: Number(extra.evidenceObservedAtMs || 0) || null,
    authorizationReason: null,
    authorizationSource: null,
    reason,
  };
}

function makeConflict(eventTicker, now, prior, reason, extra = {}) {
  const previous=clockConflict(prior),kind=conflictKind(reason);
  const state={
    ...stateBase(eventTicker, now),
    ...extra,
    phase: 'CONFLICT',
    conflictResolution:null,
    clockConflict:{version:1,kinds:[...(previous?.kinds||[]),...(kind?[kind]:[])],
      requestedAtMs:Math.max(Number(previous?.requestedAtMs||0),Number(extra.evidenceRequestedAtMs||0))||null,
      milestoneIds:[...(previous?.milestoneIds||[]),...(extra.conflictMilestoneIds||[])],
      metadataTickers:[...(previous?.metadataTickers||[]),...(extra.metadataConflictTickers||[])]},
    conflictReason:prior?.phase==='CONFLICT'?(prior.conflictReason||prior.reason):reason,
    sportingStatus:'conflict',
    sourceObservationAtMs:Math.max(clockSourceObservationMs(prior),
      clockSourceObservationMs({...extra,phase:'CONFLICT',lastCheckedAtMs:Number(now)})),
    milestoneId:extra.milestoneId||prior?.milestoneId||null,
    confirmed: false,
    startTimeMs: Number(prior?.startTimeMs || 0) || null,
    actualStartMs: Number(prior?.actualStartMs || 0) || null,
    actualStartConfidence: prior?.actualStartConfidence || 'unknown',
    actualStartEvidenceSource: prior?.actualStartEvidenceSource || null,
    actualStartLastVerifiedMs: Number(prior?.actualStartLastVerifiedMs || 0) || null,
    boundedStartLowerMs: Number(prior?.boundedStartLowerMs||0)||null,
    boundedStartUpperMs: Number(prior?.boundedStartUpperMs||0)||null,
    boundedStartEvidenceSource: prior?.boundedStartEvidenceSource||null,
    pregameObservedAtMs: Number(prior?.pregameObservedAtMs||0)||null,
    pregameMilestoneId: prior?.pregameMilestoneId||null,
    pregameObservationAccepted:prior?.pregameObservationAccepted===true,
    pregameProofObservedAtMs:prior?.pregameProofObservedAtMs||null,
    scheduledStartMs: Number(prior?.scheduledStartMs || extra.milestoneStartMs || 0) || null,
    source: prior?.source || extra.source || null,
    sourceStrength: prior?.sourceStrength || extra.sourceStrength || null,
    observedAtMs: prior?.observedAtMs || null,
    entryAuthorized: false,
    evidenceObservedAtMs: Number(extra.evidenceObservedAtMs || 0) || null,
    authorizationReason: null,
    authorizationSource: null,
    reason,
  };
  const conflict=clockConflict(state);
  return {...state,clockConflict:conflict,identityConflictUnresolved:conflict.requiresExactIdentity};
}

async function concurrentMap(items, limit, fn) {
  const out = new Array(items.length);
  let cursor = 0;
  const worker = async () => {
    while (true) {
      const i = cursor;
      cursor += 1;
      if (i >= items.length) return;
      out[i] = await fn(items[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length || 1) }, () => worker()));
  return out;
}

export class GameClockAuthority {
  constructor({ kalshi, audit = async () => {}, now = () => Date.now(), maximumCacheEntries = GAME_CLOCK_AUTHORITY.maximumCacheEntries } = {}) {
    this.kalshi = kalshi;
    this.audit = audit;
    this.now = now;
    this.maximumCacheEntries = Math.max(32, Math.floor(Number(maximumCacheEntries) || GAME_CLOCK_AUTHORITY.maximumCacheEntries));
    this.milestoneCache = new Map();
    this.seriesMilestoneCache = new Map();
    this.milestonePromises = new Map();
    this.seriesMilestonePromises = new Map();
    this.exactMilestoneCache = new Map();
    this.exactMilestonePromises = new Map();
    this.discoveryReceipts = new Map();
    this.entryDiscoveryReceipts = new Map();
    this.discoveryReceiptCount=0;
    this.liveCache = new Map();
    this.statsCache = new Map();
    this.livePromises = new Map();
    this.statsPromises = new Map();
    this.liveRecoveryStats={requests:0,nonAuthorizingResponses:0,recoveredResponses:0};
  }

  setBoundedCache(cache, key, record) {
    // RC5.1-05: an older asynchronous negative or ambiguous result must not
    // overwrite a newer verified positive. The returned record is the accepted
    // value; callers must return that, never the rejected input.
    const prior=cache.get(key);
    const generation=value=>Number(value?.value?.identityProof?.requestedAtMs
      ??value?.requestedAtMs??value?.atMs??value?.observedAtMs??0);
    // Completion order is not provider acquisition order. Preserve the request
    // generation through every cache; a slow old result cannot replace a new
    // conflict or resolution merely because it finished later.
    if(prior&&generation(record)<generation(prior))return prior;
    if (cache === this.milestoneCache) {
      const priorPositive = Boolean(prior?.value?.milestone);
      const nextPositive = Boolean(record?.value?.milestone);
      const priorAt = generation(prior);
      const nextAt = generation(record);
      if (prior && priorPositive && !nextPositive && nextAt <= priorAt
        &&record.value?.reason!=='ambiguous_atomic_milestone') return prior;
      if(prior?.value?.reason==='ambiguous_atomic_milestone'&&nextPositive&&nextAt<=priorAt)return prior;
    }
    if (cache.has(key)) cache.delete(key);
    cache.set(key, record);
    while (cache.size > this.maximumCacheEntries) cache.delete(cache.keys().next().value);
    return record;
  }

  pruneCaches() {
    for (const cache of [this.milestoneCache,this.seriesMilestoneCache,this.exactMilestoneCache,this.liveCache,this.statsCache]) {
      while (cache.size > this.maximumCacheEntries) cache.delete(cache.keys().next().value);
    }
  }

  resourceSnapshot() {
    return {
      milestones:this.milestoneCache.size,
      milestoneSeries:this.seriesMilestoneCache.size,
      milestoneLookupsInFlight:this.milestonePromises.size + this.seriesMilestonePromises.size + this.exactMilestonePromises.size,
      exactMilestones:this.exactMilestoneCache.size,
      live:this.liveCache.size,
      stats:this.statsCache.size,
      liveLookupsInFlight:this.livePromises.size,
      statsLookupsInFlight:this.statsPromises.size,
      maximumEntriesPerCache:this.maximumCacheEntries,
      liveRecovery:{...this.liveRecoveryStats,
        initialDelayMs:GAME_CLOCK_AUTHORITY.liveRecoveryInitialDelayMs,
        maximumDelayMs:GAME_CLOCK_AUTHORITY.liveRecoveryMaximumDelayMs},
      bounded:true,
    };
  }

  async cached(cache, key, ttlMs, fn, { forceFresh = false, inFlight = null, forceRefreshMinAgeMs = ttlMs, clockPriority=null, retryUnusable=null, annotateRecord=null } = {}) {
    const checkAtMs = Number(this.now());
    const hit = cache.get(key);
    if (hit && checkAtMs - hit.observedAtMs >= -2000 && checkAtMs - hit.observedAtMs <= ttlMs
      && (!forceFresh || checkAtMs - hit.observedAtMs <= forceRefreshMinAgeMs)
      && !(forceFresh&&retryUnusable?.(hit,key))) {
      return { ...hit, fromCache: true };
    }
    if (inFlight?.has(key)) {
      const shared=await joinClockWork(inFlight.get(key),clockPriority,forceFresh);
      if(forceFresh&&retryUnusable?.(shared,key))return this.cached(cache,key,ttlMs,fn,{forceFresh,inFlight,forceRefreshMinAgeMs,clockPriority,retryUnusable,annotateRecord});
      return shared;
    }
    const signal=new ClockPriority(forceFresh),detach=inheritClockPriority(clockPriority,signal);
    const promise = (async () => {
      let value = null;
      let error = null;
      try { value = await fn(signal); } catch (e) { error = cleanString(e?.message || e, 240); }
      const observedAtMs = Number(this.now());
      const record = { value, error, requestedAtMs:checkAtMs, observedAtMs, fromCache: false,entryQuality:forceFresh===true };
      annotateRecord?.(record,hit,key);
      return this.setBoundedCache(cache, key, record);
    })().finally(() => {detach();inFlight?.delete(key);});
    promise.clockPriority=signal;
    if (inFlight) inFlight.set(key, promise);
    return promise;
  }

  async seriesMilestonesForSeries(seriesTicker, { forceFresh = false, entryIntent = forceFresh, clockPriority=null } = {}) {
    const series = String(seriesTicker || '');
    if (!series || typeof this.kalshi?.getMilestonesForSeries !== 'function') return { rows: [], error: null, observedAtMs: Number(this.now()) };
    const now = Number(this.now());
    const hit = this.seriesMilestoneCache.get(series);
    const forceAllowed = !hit || now - Number(hit.observedAtMs || 0) >= GAME_CLOCK_AUTHORITY.milestoneForceRefreshMinIntervalMs;
    const deferred=Number(hit?.deferredUntilMs||0);
    const cacheUsable=deferred>0?now<deferred:(!forceFresh||!forceAllowed)&&now-Number(hit?.observedAtMs||0)<=GAME_CLOCK_AUTHORITY.seriesMilestoneCacheMs;
    if(hit&&cacheUsable)return hit;
    if (this.seriesMilestonePromises.has(series)) return joinClockWork(this.seriesMilestonePromises.get(series),clockPriority,entryIntent);
    const signal=new ClockPriority(entryIntent),detach=inheritClockPriority(clockPriority,signal);
    const promise = (async () => {
      let rows = [];
      let error = null,deferredUntilMs=null;
      try { rows = await this.kalshi.getMilestonesForSeries(series,200,{entryIntent,clockPriority:signal});
        if(!Array.isArray(rows))throw Error('invalid_series_catalogue'); } 
      catch (e) { rows=Array.isArray(e?.partialMilestones)?e.partialMilestones:[];error = cleanString(e?.message || e, 240);deferredUntilMs=Number(e?.deferredUntilMs)||null; }
      const record = { rows, error, requestedAtMs:now, observedAtMs: Number(this.now()),deferredUntilMs };
      return this.setBoundedCache(this.seriesMilestoneCache, series, record);
    })().finally(() => {detach();this.seriesMilestonePromises.delete(series);});
    promise.clockPriority=signal;
    this.seriesMilestonePromises.set(series, promise);
    return promise;
  }

  // Scheduling evidence only: never a start proof or entry permission. Match
  // the resolver's exact event/series key and decline reuse on every uncertain
  // path, including a scan-only miss that can escalate immediately for entry.
  nextMilestoneDiscoveryAtMs(eventTicker,{quotes=[],now=this.now()}={}){
    const event=String(eventTicker||'');
    if(!event||typeof this.kalshi?.getMilestonesForEvent!=='function')return 0;
    if(quotes.some(q=>String(q?.eventTicker||q?.ticker||'')!==event))return 0;
    if(typeof this.kalshi?.getMilestoneById==='function'&&quotes.some(q=>
      verifiedMilestoneHint(normalizeGameClockState(q?.gameClockState,event))))return 0;
    const seriesValues=[...new Set(quotes.map(researchSeriesForMarket).filter(Boolean))];
    const series=seriesValues.length===1?seriesValues[0]:'';
    const key=`${event}|${series}`,record=this.milestoneCache.get(key),value=record?.value;
    const at=Number(record?.atMs),checkAt=Number(now),age=checkAt-at;
    if(!Number.isFinite(checkAt)||!Number.isFinite(at)||at<=0||age<0
      ||age>=GAME_CLOCK_AUTHORITY.milestoneForceRefreshMinIntervalMs
      ||this.milestonePromises.has(key)||value?.milestone
      ||value?.reason!=='no_atomic_event_milestone'
      ||value?.directReason!=='no_atomic_event_milestone'
      ||value?.discoverySource!=='related_event_ticker'
      ||value?.error||value?.directError||value?.seriesError||value?.identityProof?.complete!==true)return 0;
    if(series&&typeof this.kalshi?.getMilestonesForSeries==='function'){
      const seriesRecord=this.seriesMilestoneCache.get(series);
      const seriesAge=checkAt-Number(seriesRecord?.observedAtMs);
      if(!seriesRecord||seriesRecord.error||!Number.isFinite(seriesAge)||seriesAge<0
        ||seriesAge>GAME_CLOCK_AUTHORITY.seriesMilestoneCacheMs
        ||this.seriesMilestonePromises.has(series))return 0;
      // Newly cached positive or ambiguous series evidence needs normal
      // resolution rather than inheriting an older event-negative deadline.
      if(selectEventMilestone(seriesRecord.rows||[],event).reason!=='no_atomic_event_milestone')return 0;
    }
    return at+GAME_CLOCK_AUTHORITY.milestoneForceRefreshMinIntervalMs;
  }

  async milestoneForEvent(eventTicker, { seriesTicker = '', forceFresh = false, refreshSchedule=false, directOnSeriesMiss = false, clockPriority=null, afterObservationMs=0 } = {}) {
    const event = String(eventTicker || '');
    const series = String(seriesTicker || '');
    const cacheKey = `${event}|${series}`;
    const now = Number(this.now());
    const complete=rows=>Array.isArray(rows)&&rows.complete!==false&&rows.truncated!==true
      &&rows.httpFailure!==true&&rows.malformed!==true&&rows.repeatedCursor!==true;
    const identitySelection=(selection,record,source,rows)=>({...selection,
      identityProof:{eventTicker:event,milestoneId:selection.milestone?String(selection.milestone.id):null,
        source,requestedAtMs:Number(record?.requestedAtMs||0),observedAtMs:Number(record?.observedAtMs||0),
        complete:!record?.error&&complete(rows)&&selection.catalogue?.complete===true,unique:Boolean(selection.milestone&&selection.reason==='selected')}});
    const scanOnlyMiss=value=>Boolean(value&&!value.milestone
      &&value.discoverySource==='series_events_with_milestones'
      &&value.directReason==null&&['no_atomic_event_milestone','milestone_lookup_failed'].includes(value.reason));
    const hit = this.milestoneCache.get(cacheKey);
    const entryEscalation=forceFresh&&scanOnlyMiss(hit?.value);
    // RC5-01: a newer verified exact positive series match supersedes an older
    // negative event cache immediately. Do not wait for the negative TTL.
    if (hit && series) {
      const seriesRecord = this.seriesMilestoneCache.get(series);
      const seriesAge = now - Number(seriesRecord?.observedAtMs || 0);
      if (seriesRecord && Number.isFinite(seriesAge)
        && seriesAge >= 0 && seriesAge <= GAME_CLOCK_AUTHORITY.seriesMilestoneCacheMs
        && Number(seriesRecord.requestedAtMs||seriesRecord.observedAtMs) > Number(hit.value?.identityProof?.requestedAtMs||hit.atMs||0)) {
        const seriesSelection = selectEventMilestone(seriesRecord.rows || [], event);
        const priorId=hit.value?.milestone?.id;
        const changedBinding=priorId&&(seriesRecord.rows||[]).some(m=>validMilestoneRow(m)&&m.id===priorId
          &&!selectEventMilestone([m],event).milestone);
        if (seriesSelection.reason==='ambiguous_atomic_milestone'||changedBinding
          ||(!seriesRecord.error&&seriesSelection.milestone&&(!hit.value?.milestone
            ||String(hit.value.milestone.id)!==String(seriesSelection.milestone.id)))) {
          this.milestoneCache.delete(cacheKey);
        }
      }
    }
    const hitAfterSupersede = this.milestoneCache.get(cacheKey);
    if (hitAfterSupersede) {
      const hit = hitAfterSupersede;
      let ttl = GAME_CLOCK_AUTHORITY.missingMilestoneCacheMs;
      if (hit.value?.milestone) ttl = GAME_CLOCK_AUTHORITY.milestoneCacheMs;
      else if (hit.value?.reason === 'ambiguous_atomic_milestone') ttl = GAME_CLOCK_AUTHORITY.ambiguousMilestoneCacheMs;
      else if (hit.value?.reason === 'milestone_lookup_failed') ttl = GAME_CLOCK_AUTHORITY.milestoneFailureBackoffMs;
      const age = now - Number(hit.atMs || 0);
      const identityRenewal=afterObservationMs>0
        &&!currentIdentityProof(hit.value,event,hit.value?.milestone?.id,afterObservationMs,now)
        &&age>=GAME_CLOCK_AUTHORITY.milestoneForceRefreshMinIntervalMs;
      // Entry-boundary freshness applies to live status and exact trades, not to
      // immutable milestone identity metadata. A force-fresh entry may retry a
      // negative selection after a short bounded interval, but it may never
      // hammer the provider once per candidate/attack.
      // R35: a negative SERIES-ONLY cache belongs to the old observation role.
      // When an exact-event pregame scout is later selected, a 5-minute
      // negative cache must not suppress the single fallback to official
      // related-event evidence. A 30-second minimum prevents retry storms.
      const eligibleScoutEscalation=Boolean(directOnSeriesMiss
        &&!hit.value?.milestone
        &&hit.value?.discoverySource==='series_events_with_milestones'
        &&hit.value?.directReason==null
        &&hit.value?.reason!=='ambiguous_atomic_milestone'
        &&age>=GAME_CLOCK_AUTHORITY.milestoneForceRefreshMinIntervalMs);
      const transportRetryReady=Number(hit.value?.deferredUntilMs||0)>0&&now>=Number(hit.value.deferredUntilMs);
      if (age <= ttl && !transportRetryReady && !eligibleScoutEscalation && !entryEscalation && !identityRenewal
        &&(!forceFresh || (hit.value?.milestone&&!refreshSchedule) || age < GAME_CLOCK_AUTHORITY.milestoneForceRefreshMinIntervalMs))
        return hit.value;
      this.milestoneCache.delete(cacheKey);
    }
    if (this.milestonePromises.has(cacheKey)) {
      const shared=await joinClockWork(this.milestonePromises.get(cacheKey),clockPriority,forceFresh);
      // A scan-only result did not perform the exact-event lookup. Promote
      // once after joining that weaker request, never bypass an ambiguity.
      if(forceFresh&&scanOnlyMiss(shared))return this.milestoneForEvent(event,{seriesTicker:series,forceFresh,refreshSchedule,directOnSeriesMiss,clockPriority,afterObservationMs});
      return shared;
    }

    const signal=new ClockPriority(forceFresh),detach=inheritClockPriority(clockPriority,signal);
    const promise = (async () => {
      let seriesRows = [];
      let seriesError = null;
      let seriesRecord = null;
      if (series && typeof this.kalshi?.getMilestonesForSeries === 'function') {
        seriesRecord = await this.seriesMilestonesForSeries(series, { forceFresh:(forceFresh&&!entryEscalation)||afterObservationMs>0, entryIntent:forceFresh,clockPriority:signal });
        seriesRows = seriesRecord.rows || [];
        seriesError = seriesRecord.error || null;
        const seriesSelection = identitySelection(selectEventMilestone(seriesRows, event),seriesRecord,'series_events_with_milestones',seriesRows);
        // A multi-milestone identity is a real safety conflict. A narrower
        // second provider query must not silently pick a winner or overwrite
        // the ambiguous evidence, even under a force-fresh entry request.
        if(seriesSelection.reason==='ambiguous_atomic_milestone'){
          const value={...seriesSelection,discoverySource:'series_events_with_milestones',
            directReason:null,directError:null,seriesError};
          const stored=this.setBoundedCache(this.milestoneCache,cacheKey,{atMs:Number(this.now()),value});
          return stored?.value??value;
        }
        if (seriesSelection.milestone) {
          const value = { ...seriesSelection, discoverySource:'series_events_with_milestones', directReason:null, directError:null, seriesError };
          const stored=this.setBoundedCache(this.milestoneCache, cacheKey, { atMs:Number(this.now()), value });
          return stored?.value??value;
        }
        // Ordinary scans reuse the shared series result, including failures.
        // Never fan a single failed series request out into N direct requests.
        // Entry, bounded scouts and conflict renewal still get the direct path.
        if (!forceFresh && !directOnSeriesMiss && !afterObservationMs) {
          const value = { ...seriesSelection, discoverySource:'series_events_with_milestones', directReason:null, directError:null, seriesError,
            ...(seriesError?{milestone:null,reason:'milestone_lookup_failed',error:seriesError,deferredUntilMs:seriesRecord?.deferredUntilMs||null}: {}) };
          const stored=this.setBoundedCache(this.milestoneCache, cacheKey, { atMs:Number(this.now()), value });
          return stored?.value??value;
        }
      }

      let direct = [];
      let directError = null;
      const directRequestedAtMs=Number(this.now());
      try { if(typeof this.kalshi?.getMilestonesForEvent!=='function')throw Error('exact_event_lookup_unavailable');
        direct = await this.kalshi.getMilestonesForEvent(event,500,{entryIntent:forceFresh,clockPriority:signal});
        if(!Array.isArray(direct))throw Error('invalid_exact_event_catalogue'); }
      catch (e) { direct=Array.isArray(e?.partialMilestones)?e.partialMilestones:[];directError = cleanString(e?.message || e, 240); }
      const directRecord={requestedAtMs:directRequestedAtMs,observedAtMs:Number(this.now()),error:directError};
      const directSelection = identitySelection(selectEventMilestone(direct, event),directRecord,'related_event_ticker',direct);
      const rejectedBindings=[...new Set((Array.isArray(direct)?direct:[]).filter(validMilestoneRow)
        .filter(m=>!selectEventMilestone([m],event).milestone).map(m=>m.id))];
      const directRejected={ids:rejectedBindings.slice(0,64),truncated:rejectedBindings.length>64};
      // If the series also mentioned this ID, contradictory membership or
      // schedule revisions must not disappear behind the successful exact query.
      const combinedRows=deduplicateMilestoneRows([...(Array.isArray(direct)?direct:[]),...(Array.isArray(seriesRows)?seriesRows:[])]);
      const combinedIdentity=selectEventMilestone(combinedRows,event);
      if(directSelection.milestone&&directSelection.identityProof.complete
        &&combinedIdentity.reason!=='ambiguous_atomic_milestone'){
        const value={...directSelection,discoverySource:'related_event_ticker',directError,seriesError,directRejected,
          seriesCatalogue:seriesRecord?milestoneCatalogueEvidence(seriesRows,event).summary:null};
        const stored=this.setBoundedCache(this.milestoneCache,cacheKey,{atMs:Number(this.now()),value});
        return stored?.value??value;
      }

      // Backward-compatible fallback for mocked/older clients that do not expose
      // the new reusable series primitive.
      let viaSeries = seriesRows;
      if (!viaSeries.length && typeof this.kalshi?.getMilestonesForSeries !== 'function' && typeof this.kalshi?.getMilestonesForSeriesEvent === 'function') {
        const requestedAtMs=Number(this.now());
        try { viaSeries = await this.kalshi.getMilestonesForSeriesEvent(event, series);
          if(!Array.isArray(viaSeries))throw Error('invalid_series_event_catalogue'); }
        catch (e) { viaSeries=Array.isArray(e?.partialMilestones)?e.partialMilestones:[];seriesError = cleanString(e?.message || e, 240); }
        seriesRecord={requestedAtMs,observedAtMs:Number(this.now()),error:seriesError};
      }
      const combined=selectEventMilestone(deduplicateMilestoneRows([...(Array.isArray(direct)?direct:[]),...(Array.isArray(viaSeries)?viaSeries:[])]),event);
      const fromSeries=Boolean(combined.milestone&&viaSeries.some(m=>String(m?.id||'')===String(combined.milestone.id)));
      const combinedSelection = identitySelection(combined,fromSeries?seriesRecord:directRecord,
        fromSeries?'series_events_with_milestones':'related_event_ticker',fromSeries?viaSeries:direct);
      let value = {
        ...combinedSelection,
        discoverySource: combinedSelection.milestone && viaSeries.some((m) => String(m?.id || '') === String(combinedSelection.milestone.id))
          ? 'series_events_with_milestones'
          : 'related_event_ticker',
        directReason: directSelection.reason,
        directError,
        seriesError,
      };
      value.directCatalogue=directSelection.catalogue||null;
      value.directRejected=directRejected;
      value.seriesCatalogue=seriesRecord?milestoneCatalogueEvidence(viaSeries,event).summary:null;
      // A transport error/incomplete response is never a clean negative and
      // must not be used to mint uniqueness. Explicit ambiguity wins over error.
      if(value.reason!=='ambiguous_atomic_milestone'&&!(value.milestone&&value.identityProof.complete&&directError==='exact_event_lookup_unavailable'&&!seriesError)
        &&(directError||seriesError
        ||directSelection.reason==='milestone_lookup_failed'||combined.reason==='milestone_lookup_failed'
        ||(value.seriesCatalogue&&value.seriesCatalogue.complete!==true)
        ||(value.milestone&&!value.identityProof.complete))){
        value={...value,milestone:null,reason:'milestone_lookup_failed',
          error:directError||seriesError||directSelection.error||combined.error||'incomplete_milestone_catalogue',
          identityProof:{...value.identityProof,complete:false,unique:false,milestoneId:null}};
      }
      const stored=this.setBoundedCache(this.milestoneCache, cacheKey, { atMs:Number(this.now()), value });
      return stored?.value??value;
    })().finally(() => {detach();this.milestonePromises.delete(cacheKey);});
    promise.clockPriority=signal;
    this.milestonePromises.set(cacheKey, promise);
    return promise;
  }

  // Scheduling evidence only. Re-read the exact cached response so an evicted,
  // replaced or invalid record cannot leave a detached retry deadline behind.
  nextLiveRecoveryAtMs(id){
    const record=this.liveCache.get(String(id));
    const at=Number(record?.liveRecoveryAtMs||0);
    if(!Number.isSafeInteger(at)||at<=Number(record?.observedAtMs||0)
      ||at-Number(record.observedAtMs)>GAME_CLOCK_AUTHORITY.liveRecoveryMaximumDelayMs)return 0;
    return liveRecoveryReason(record,id)?at:0;
  }

  async liveForMilestone(id, { forceFresh = false,clockPriority=null,afterObservationMs=0 } = {}) {
    const key=String(id),prior=this.liveCache.get(key);
    const recoveryAt=this.nextLiveRecoveryAtMs(key);
    return this.cached(
      this.liveCache,
      key,
      GAME_CLOCK_AUTHORITY.liveDataCacheMs,
      async signal => {
        if(forceFresh&&recoveryAt)this.liveRecoveryStats.requests++;
        return this.kalshi?.getLiveData?.(id,{entryIntent:forceFresh,clockPriority:signal});
      },
      { forceFresh, inFlight: this.livePromises,clockPriority,retryUnusable:unusableScanLive,
        // cached() uses an inclusive freshness age. Subtract one millisecond
        // so the recovery deadline itself is eligible, with no polling race.
        forceRefreshMinAgeMs:afterObservationMs>0&&Number(prior?.requestedAtMs||0)<afterObservationMs
          ?-1:recoveryAt?recoveryAt-Number(prior.observedAtMs)-1
          :GAME_CLOCK_AUTHORITY.entryAuthorizationMaxAgeMs,
        annotateRecord:(record,previous)=>{
          const reason=liveRecoveryReason(record,key);
          if(reason){
            const attempts=liveRecoveryReason(previous,key)
              ?Math.min(4,Math.max(0,Number(previous.liveRecoveryAttempts)||0)+1):1;
            const delay=Math.min(GAME_CLOCK_AUTHORITY.liveRecoveryMaximumDelayMs,
              GAME_CLOCK_AUTHORITY.liveRecoveryInitialDelayMs*2**(attempts-1));
            const previousNormal=Number(previous?.liveRecoveryNormalRefreshAtMs||0);
            // An early failed retry must not move the pre-existing normal
            // refresh deadline later. If a single in-flight request crosses
            // it, retry once on completion; never run a parallel provider read.
            const normalAt=liveRecoveryReason(previous,key)
              &&Number.isSafeInteger(previousNormal)&&previousNormal>record.requestedAtMs
              ?previousNormal:record.observedAtMs+GAME_CLOCK_AUTHORITY.entryAuthorizationMaxAgeMs;
            record.liveRecoveryAttempts=attempts;
            record.liveRecoveryNormalRefreshAtMs=normalAt;
            record.liveRecoveryAtMs=Math.max(record.observedAtMs+1,
              Math.min(record.observedAtMs+delay,normalAt));
            record.liveRecoveryReason=reason;
            this.liveRecoveryStats.nonAuthorizingResponses++;
          }else if(liveRecoveryReason(previous,key)
            &&boundedObservation(record,classifyLiveData(record.value?.live_data||record.value),'live',record.observedAtMs)){
            this.liveRecoveryStats.recoveredResponses++;
          }
        } },
    );
  }

  async statsForMilestone(id, { forceFresh = false,clockPriority=null,afterObservationMs=0 } = {}) {
    const cached=this.statsCache.get(String(id));
    const predatesConflict=forceFresh&&afterObservationMs>0&&Number(cached?.observedAtMs||0)<=afterObservationMs;
    return this.cached(
      this.statsCache,
      String(id),
      GAME_CLOCK_AUTHORITY.gameStatsCacheMs,
      async signal => this.kalshi?.getGameStats?.(id,{entryIntent:forceFresh,clockPriority:signal}),
      { forceFresh, inFlight: this.statsPromises,clockPriority,
        forceRefreshMinAgeMs:predatesConflict?GAME_CLOCK_AUTHORITY.liveRecoveryInitialDelayMs:GAME_CLOCK_AUTHORITY.gameStatsCacheMs },
    );
  }

  async exactMilestoneForEvent(event,id,{forceFresh=false,clockPriority=null}={}){
    const key=JSON.stringify([event,id]);
    return this.cached(this.exactMilestoneCache,key,GAME_CLOCK_AUTHORITY.milestoneFailureBackoffMs,
      signal=>this.kalshi.getMilestoneById(id,{entryIntent:forceFresh,clockPriority:signal}),
      {forceFresh,inFlight:this.exactMilestonePromises,clockPriority,
        forceRefreshMinAgeMs:GAME_CLOCK_AUTHORITY.milestoneFailureBackoffMs-1});
  }

  // Bounded, read-only diagnostics. IDs are public market identities; no raw
  // HTTP body, headers, account fields or provider-supplied error text.
  recordDiscoveryReceipt(event,receipt){
    this.discoveryReceiptCount++;
    const map=receipt.entryIntent?this.entryDiscoveryReceipts:this.discoveryReceipts;
    const previous=map.get(event);
    if(previous&&Number(previous.requestedAtMs)>Number(receipt.requestedAtMs))return;
    map.delete(event);map.set(event,receipt);
    while(map.size>128)map.delete(map.keys().next().value);
  }
  discoveryReceiptSnapshot(){
    const entry=[...this.entryDiscoveryReceipts.values()],scan=[...this.discoveryReceipts.values()];
    const selected=entry.slice(-32);const remaining=48-selected.length;
    selected.push(...scan.slice(-remaining));
    const retained=entry.length+scan.length;
    return {version:'A7-SPORTING-DISCOVERY-2',totalResolutions:this.discoveryReceiptCount,
      retainedReceipts:retained,maximumRetainedReceipts:256,exportedReceipts:selected.length,
      truncated:this.discoveryReceiptCount>retained||retained>selected.length,
      rule:'Latest per event and intent class; up to 32 entry-intent receipts, then recent scans, maximum 48. Counts are resolutions not distinct trades.',
      receipts:selected.sort((a,b)=>a.completedAtMs-b.completedAtMs)};
  }

  async resolveEvent(options={}){
    let optionalStatsExpiredLive=false;
    const trace={requestedAtMs:Number(this.now()),entryIntent:options.forceFresh===true};
    let state=await this.resolveEventEvidence({...options,discoveryTrace:trace,
      onOptionalStatsExpiry:()=>{optionalStatsExpiredLive=true;}});
    const event=String(options.eventTicker||options.quotes?.[0]?.eventTicker
      ||options.quotes?.[0]?.ticker||'');
    let now=Math.max(Number(options.now)||0,Number(this.now())||0);
    // Optional stats may consume a previously accepted LIVE observation's
    // complete freshness budget. One entry-intent re-resolution is allowed,
    // using the cached stats and genuinely new LIVE evidence; no restamping.
    if(options.forceFresh===true&&optionalStatsExpiredLive
      &&!['FINAL','CONFLICT'].includes(state.phase)
      &&!isEntryAuthorizedGameClockState(state,event,now)){
      state=await this.resolveEventEvidence({...options,now,discoveryTrace:trace,
        priorState:latestSameEventClockState(event,options.priorState,state)});
      now=Math.max(now,Number(this.now())||0);
    }
    // Optional stats, lookup queues and later work may consume the original
    // freshness budget. Resolve permissions at completion, not request start.
    state=recordCurrentBindingReceipts(state?{...state,lastCheckedAtMs:now}:state,options.quotes,event,now);
    state=expireGameClockAuthorization(state,event,now);
    this.recordDiscoveryReceipt(event,{...trace,eventTicker:cleanString(event,160),completedAtMs:now,
      phase:state?.phase||null,reason:cleanString(state?.reason||'',100),
      authorized:isEntryAuthorizedGameClockState(state,event,now),
      matchedMilestoneId:cleanString(state?.milestoneId||'',100)||null,
      liveRequestedAtMs:state?.liveStatusRequestedAtMs||null,liveObservedAtMs:state?.liveStatusObservedAtMs||null,
      conflictKinds:state?.clockConflict?.kinds||[],
      nextDiscoveryAtMs:this.nextMilestoneDiscoveryAtMs(event,{quotes:options.quotes||[],now})||null});
    return state;
  }

  async resolveEventEvidence({
    eventTicker,
    quotes = [],
    priorState = null,
    now = this.now(),
    allowGameStats = true,
    forceFresh = false,
    allowObservedActivityClock = false,
    minimumElapsedMs = 0,
    onOptionalStatsExpiry = null,
    clockPriority=null,
    discoveryTrace={},
  } = {}) {
    const event = String(eventTicker || quotes[0]?.eventTicker || quotes[0]?.ticker || '');
    // Market payloads often omit series_ticker. Recover a strictly shaped
    // research series from the SAME event identity, without rewriting a quote
    // or treating the inferred series as sporting start evidence. The official
    // milestone must independently name the exact event to be accepted.
    const candidateSeries=[...new Set(quotes.map(researchSeriesForMarket).filter(Boolean))];
    const seriesTicker=candidateSeries.length===1?candidateSeries[0]:'';
    // If the bulk series endpoint excludes a scout event, its EXACT related-
    // event endpoint gets one cached fallback. The six-scout cap bounds this
    // lookup and protects broker/protection REST from unbounded fanout.
    const directOnSeriesMiss=quotes.some(q=>q?.clockProbeOnly===true);
    const normalizedPrior = normalizeGameClockState(priorState, event);
    const prior=normalizedPrior?.eventTicker===event?normalizedPrior:null;
    const priorConflict=clockConflict(prior);
    discoveryTrace.priorPhase=prior?.phase||null;
    discoveryTrace.priorMilestoneId=cleanString(prior?.milestoneId||prior?.pregameMilestoneId||'',100)||null;
    const conflictFence=priorConflict?.evidenceAtMs||0;
    const occurrence = coherentOccurrence(quotes);
    const occurrenceTimeMs = occurrence.value || null;
    const decisionNow = () => Math.max(Number(now) || 0, Number(this.now()) || 0);

    // A contract ending is not proof that the sporting event ended. All
    // individual market lifecycle gates remain mandatory at admission and
    // dispatch. Sporting FINAL must originate in matched provider evidence.
    // FINAL is terminal for new-exposure authority. A transient downstream API
    // recovery can never reopen a real-world event that we already proved ended.
    if (prior?.phase === 'FINAL') {
      return {
        ...prior,
        entryAuthorized: false,
        evidenceObservedAtMs: null,
        authorizationReason: null,
        authorizationSource: null,
        lastCheckedAtMs: decisionNow(),
        occurrenceTimeMs: occurrenceTimeMs || prior.occurrenceTimeMs || null,
        reason: 'persisted_final_retained',
      };
    }

    const metadataConflicts=quotes.map(q=>({q,conflict:q?.discoveryIdentityConflict}))
      .filter(({q,conflict})=>conflict?.kind==='event_metadata_identity_conflict'
        &&String(conflict.ticker||'')===String(q?.ticker||''));
    if(metadataConflicts.length){
      const observed=Math.max(0,...metadataConflicts.map(({conflict})=>Number(conflict.observedAtMs)||0));
      return makeConflict(event,decisionNow(),prior,'event_metadata_identity_conflict',{
        sourceObservationAtMs:observed<=decisionNow()+2000?observed:0,
        evidenceRequestedAtMs:Math.max(0,...metadataConflicts.map(({conflict})=>Number(conflict.requestedAtMs)||0)),
        metadataConflictTickers:metadataConflicts.map(({q})=>String(q.ticker)),
        evidence:{marketIdentityConflicts:metadataConflicts.map(({conflict})=>conflict)}});
    }
    const marketIdentity=currentMarketIdentityProofs(priorConflict,quotes,event,conflictFence,decisionNow());
    if(marketIdentity===null)return {...prior,entryAuthorized:false,evidenceObservedAtMs:null,
      authorizationReason:null,authorizationSource:null,lastCheckedAtMs:decisionNow(),
      reason:'persisted_market_identity_conflict_retained'};

    let milestoneSelection = null;
    let milestone = null;
    let liveClass = null;
    let liveError = null;
    let liveIdentityProblem = null;
    let pbpCount = 0;
    let statsError = null;
    try {
      milestoneSelection = await this.milestoneForEvent(event, { seriesTicker, forceFresh, refreshSchedule:!prior?.confirmed&&prior?.phase!=='BOUNDED', directOnSeriesMiss,clockPriority,
        afterObservationMs:priorConflict?.requiresExactIdentity?conflictFence:0 });
      milestone = milestoneSelection?.milestone || null;
    } catch {
      milestoneSelection = { milestone: null, reason: 'milestone_lookup_failed', candidates: 0 };
    }
    const selectionReason = String(milestoneSelection?.reason || '');
    const errorReceipt=error=>!error?null:{kind:/sporting_provider_backoff/i.test(error)?'local_provider_backoff':/pagination/i.test(error)?'pagination':/invalid|malformed|incomplete/i.test(error)?'malformed_or_incomplete':'request_failure',
      httpStatus:Number(/(?:^|\s)([1-5][0-9]{2})(?=[:\s]|$)/.exec(String(error))?.[1])||null};
    Object.assign(discoveryTrace,{discoveryReason:selectionReason,source:milestoneSelection?.discoverySource||null,
      proof:milestoneSelection?.identityProof||null,catalogue:milestoneSelection?.catalogue||null,
      directCatalogue:milestoneSelection?.directCatalogue||null,seriesCatalogue:milestoneSelection?.seriesCatalogue||null,
      directError:errorReceipt(milestoneSelection?.directError),seriesError:errorReceipt(milestoneSelection?.seriesError),
      error:errorReceipt(milestoneSelection?.error)});
    if (selectionReason === 'ambiguous_atomic_milestone') {
      return makeConflict(event, decisionNow(), prior, 'ambiguous_atomic_milestone', {
        milestoneCandidates: Number(milestoneSelection?.candidates || 0),
        conflictMilestoneIds:milestoneSelection?.candidateIds||[],
        evidenceRequestedAtMs:Number(milestoneSelection?.identityProof?.requestedAtMs||0),
        sourceObservationAtMs:Number(milestoneSelection?.identityProof?.observedAtMs||0),
      });
    }
    // Missing or historical identity cannot choose a winner. A new complete
    // unique exact-event catalogue can reopen proof acquisition, but cannot
    // itself authorize a trade or erase the conflict.
    if(priorConflict?.requiresExactIdentity
      &&!currentIdentityProof(milestoneSelection,event,milestone?.id,conflictFence,decisionNow())){
      return {...prior,entryAuthorized:false,evidenceObservedAtMs:null,
        authorizationReason:null,authorizationSource:null,lastCheckedAtMs:decisionNow(),
        reason:'persisted_identity_conflict_retained'};
    }
    // RC5.1-01: historical identity is a lookup hint ONLY for temporary
    // discovery unavailability. Explicit ambiguity, identity conflict, or a
    // changed membership must never be overridden by prior state.
    const temporaryUnavailable = !milestone && (
      selectionReason === '' || selectionReason === 'no_atomic_event_milestone' || selectionReason === 'milestone_lookup_failed'
    ) && selectionReason !== 'ambiguous_atomic_milestone' && selectionReason !== 'provider_milestone_changed';
    const priorHint=verifiedMilestoneHint(prior);
    let exactReceipt=null;
    const currentSeries=this.seriesMilestoneCache.get(seriesTicker);
    const seriesCurrent=currentSeries&&decisionNow()>=Number(currentSeries.observedAtMs)
      &&decisionNow()-Number(currentSeries.observedAtMs)<=GAME_CLOCK_AUTHORITY.seriesMilestoneCacheMs;
    const explicitWrongBinding=priorHint&&!milestone&&(milestoneSelection?.directRejected?.ids?.includes(priorHint)
      ||(seriesCurrent&&Array.isArray(currentSeries.rows)&&currentSeries.rows.some(m=>validMilestoneRow(m)
        &&m.id===priorHint&&!selectEventMilestone([m],event).milestone)));
    if(explicitWrongBinding){
      const proof=milestoneSelection?.identityProof;
      const observed=Math.max(Number(proof?.observedAtMs||0),seriesCurrent?Number(currentSeries.observedAtMs||0):0);
      discoveryTrace.exact={id:cleanString(priorHint,100),reason:'catalogue_binding_changed'};
      return makeConflict(event,decisionNow(),prior,'provider_milestone_changed',{
        sourceObservationAtMs:observed,evidenceRequestedAtMs:Number(proof?.requestedAtMs||0),
        conflictMilestoneIds:[priorHint],evidence:{expectedMilestoneId:priorHint,exactIdReason:'catalogue_binding_changed'}});
    }
    if(temporaryUnavailable&&priorHint&&!milestoneSelection?.directRejected?.truncated&&typeof this.kalshi?.getMilestoneById==='function'){
      const record=await this.exactMilestoneForEvent(event,priorHint,{forceFresh,clockPriority});
      const row=record.value,at=decisionNow(),age=at-Number(record.observedAtMs||0);
      const observed=Number(record.observedAtMs||0),requested=Number(record.requestedAtMs||0);
      const timely=Number.isSafeInteger(requested)&&Number.isSafeInteger(observed)&&requested>0
        &&observed>=requested&&age>=0&&age<=GAME_CLOCK_AUTHORITY.milestoneFailureBackoffMs;
      const selected=selectEventMilestone(row?[row]:[],event);
      exactReceipt={id:cleanString(priorHint,100),requestedAtMs:requested,observedAtMs:observed,error:errorReceipt(record.error),
        reason:record.error?'exact_id_request_failed':!timely?'exact_id_stale':!row?'exact_id_missing':
          !validMilestoneRow(row)?'exact_id_malformed':String(row.id)!==priorHint?'exact_id_mismatch':
          !selected.milestone?'exact_id_binding_changed':'exact_id_verified',
        catalogue:selected.catalogue||null};
      if(!record.error&&timely&&validMilestoneRow(row)){
        if(String(row.id)!==priorHint||!selected.milestone){
          discoveryTrace.exact=exactReceipt;
          return makeConflict(event,at,prior,'provider_milestone_changed',{
            evidenceRequestedAtMs:requested,sourceObservationAtMs:observed,
            conflictMilestoneIds:[priorHint,String(row.id)],
            evidence:{expectedMilestoneId:priorHint,receivedMilestoneId:String(row.id),exactIdReason:exactReceipt.reason}});
        }
        milestone=row;
        milestoneSelection={...selected,reason:'selected',discoverySource:'verified_exact_milestone_id',
          reacquiredExactId:true,identityProof:{eventTicker:event,milestoneId:priorHint,
            source:'verified_exact_milestone_id',requestedAtMs:requested,observedAtMs:observed,
            complete:false,unique:false}};
      }
    }
    discoveryTrace.exact=exactReceipt;
    discoveryTrace.selectedSource=milestoneSelection?.discoverySource||null;
    discoveryTrace.selectedProof=milestoneSelection?.identityProof||null;

    const milestoneMeta = milestone ? {
      milestoneId: String(milestone.id),
      milestoneType: cleanString(milestone.type || ''),
      // Metadata only. Never a Hunter start-authority source.
      milestoneStartMs: ms(milestone.start_date) || null,
      milestoneEndMs: ms(milestone.end_date) || null,
      milestoneDiscoverySource: milestoneSelection?.discoverySource || null,
      metadataIdentityResolutions:prior?.metadataIdentityResolutions||[],
      conflictResolution:prior?.phase!=='CONFLICT'&&String(prior?.milestoneId||'')===String(milestone.id)
        ?prior?.conflictResolution||null:null,
    } : { milestoneDiscoverySource: milestoneSelection?.discoverySource || null,
      ...(priorHint?{milestoneId:priorHint,milestoneType:prior.milestoneType||null,
        milestoneStartMs:prior.milestoneStartMs||null,milestoneEndMs:prior.milestoneEndMs||null}: {}) };

    // Preserve a previously verified pregame bound through evidence gaps.
    // This is provenance only, never permission to enter.
    const priorPregameMs=Number(prior?.pregameObservedAtMs||0);
    const priorPregameId=String(prior?.pregameMilestoneId||'');
    const retainedPregame=prior?.pregameObservationAccepted===true&&prior?.eventTicker===event&&priorPregameId
      &&Number.isSafeInteger(priorPregameMs)&&priorPregameMs>0&&priorPregameMs<=decisionNow()
      &&(!milestone||String(milestone.id)===priorPregameId)
      ?{pregameObservedAtMs:priorPregameMs,pregameMilestoneId:priorPregameId,
        pregameObservationAccepted:true,pregameProofObservedAtMs:prior.pregameProofObservedAtMs,
        sourceObservationAtMs:clockSourceObservationMs(prior),sportingStatus:prior.sportingStatus}:{};

    if (milestone) {
      // Restart-safe event identity: an old proven or bounded game cannot
      // silently migrate to a different provider game milestone.
      const expectedPriorId=priorHint||(prior?.r48RecoveryPending?String(prior.milestoneId||''):'');
      if(expectedPriorId&&expectedPriorId!==String(milestone.id))
        return makeConflict(event,decisionNow(),prior,'provider_milestone_changed',{
          ...milestoneMeta,occurrenceTimeMs,entryAuthorized:false,
          evidenceRequestedAtMs:Number(milestoneSelection?.identityProof?.requestedAtMs||0),
          sourceObservationAtMs:Number(milestoneSelection?.identityProof?.observedAtMs||0),
          evidence:{expectedMilestoneId:expectedPriorId,receivedMilestoneId:String(milestone.id)}});
      const reacquiredAt=milestoneSelection?.reacquiredExactId?Number(milestoneSelection.identityProof.observedAtMs):0;
      const liveRecord = await this.liveForMilestone(milestone.id, { forceFresh:forceFresh||reacquiredAt>0,clockPriority,afterObservationMs:reacquiredAt });
      if(reacquiredAt&&Number(liveRecord.requestedAtMs||0)<reacquiredAt){
        return {...prior,entryAuthorized:false,evidenceObservedAtMs:null,authorizationReason:null,
          authorizationSource:null,lastCheckedAtMs:decisionNow(),reason:'exact_identity_requires_current_live_receipt'};
      }
      liveError = liveRecord.error || null;
      const rawLive = liveRecord.value;
      const liveData = rawLive?.live_data || rawLive;
      liveClass = classifyLiveData(liveData);
      const liveObservedAtMs = Number(liveRecord.observedAtMs || 0);
      const expectedMilestoneId = String(milestone.id);
      if(!liveError&&liveObservedAtMs>0&&liveObservedAtMs<clockSourceObservationMs(prior)){
        // An old cached response or an out-of-order request cannot erase a
        // later sporting observation, even if this local check finished last.
        return expireGameClockAuthorization({...prior,lastCheckedAtMs:decisionNow()},event,decisionNow());
      }
      if(prior?.r48RecoveryPending&&liveObservedAtMs<=clockSourceObservationMs(prior))
        return expireGameClockAuthorization({...prior,lastCheckedAtMs:decisionNow()},event,decisionNow());
      if (liveClass.milestoneId && liveClass.milestoneId !== expectedMilestoneId) {
        return makeConflict(event, decisionNow(), prior, 'official_live_data_milestone_mismatch', {
          ...milestoneMeta,
          occurrenceTimeMs,
          evidenceRequestedAtMs:Number(liveRecord.requestedAtMs||0),
          evidenceObservedAtMs: liveObservedAtMs,
          evidence: {
            liveData: liveClass,
            expectedMilestoneId,
            receivedMilestoneId: liveClass.milestoneId,
          },
        });
      }
      if (liveClass.classification !== 'unknown' && !liveClass.milestoneId) {
        liveIdentityProblem = 'missing_milestone_id';
      }
      const liveIdentityValid = liveClass.milestoneId === expectedMilestoneId;
      // A new alias must also receive a compatible whole-fixture LIVE schema.
      // Do not turn a mismatched/absent schema into a sticky terminal fact,
      // or fall through to activity-only start inference. Retry fresh evidence.
      if(!aliasLiveTypeAccepted(milestone,liveClass.type)){
        discoveryTrace.liveType=liveClass.type||null;
        discoveryTrace.expectedMatchType=milestoneMeta.milestoneType;
        const retained=prior?.phase==='CONFLICT'||prior?.confirmed||prior?.phase==='BOUNDED'||prior?.phase==='SCHEDULE_LIVE';
        const denied={...milestoneMeta,...retainedPregame,occurrenceTimeMs,entryAuthorized:false,
          evidenceObservedAtMs:null,authorizationReason:null,authorizationSource:null,
          reason:'provider_match_live_schema_unverified',evidence:{liveData:liveClass,liveError}};
        return retained?{...prior,...denied,lastCheckedAtMs:decisionNow()}
          :makeLiveUnknown(event,decisionNow(),'provider_match_live_schema_unverified',denied);
      }

      if (liveIdentityValid && liveClass.classification === 'final') {
        if(priorConflict&&(!requestAfter(liveRecord,conflictFence)
          ||!boundedObservation(liveRecord,liveClass,'final',decisionNow())))
          return {...prior,entryAuthorized:false,evidenceObservedAtMs:null,
            authorizationReason:null,authorizationSource:null,lastCheckedAtMs:decisionNow(),
            reason:'persisted_conflict_requires_verified_terminal'};
        return makeTerminal(event, decisionNow(), prior, 'official_live_data_final', {
          ...milestoneMeta,
          conflictResolution:conflictResolution(prior,event,milestone,milestoneSelection,liveRecord,liveClass,null,null,marketIdentity),
          occurrenceTimeMs,
          evidenceRequestedAtMs:Number(liveRecord.requestedAtMs||0),
          evidenceObservedAtMs: liveObservedAtMs,
          evidence: { liveData: liveClass },
        });
      }
      if (liveIdentityValid && liveClass.classification === 'pregame') {
        const pregameAt=boundedObservation(liveRecord,liveClass,'pregame',decisionNow());
        if(prior?.phase==='CONFLICT')return makeConflict(event,decisionNow(),prior,
          'persisted_conflict_requires_proven_start',{
            ...milestoneMeta,occurrenceTimeMs,
            evidenceRequestedAtMs:pregameAt?Number(liveRecord.requestedAtMs||0):null,
            evidenceObservedAtMs:pregameAt?liveObservedAtMs:null,
            evidence:{liveData:liveClass}});
        if ((prior?.confirmed||prior?.phase==='BOUNDED')&&pregameAt) {
          return makeConflict(event, decisionNow(), prior, 'official_pregame_after_confirmed_start', {
            ...milestoneMeta,
            occurrenceTimeMs,
            evidenceRequestedAtMs:Number(liveRecord.requestedAtMs||0),
            evidenceObservedAtMs: liveObservedAtMs,
            evidence: { liveData: liveClass },
          });
        }
        if(prior?.confirmed||prior?.phase==='BOUNDED'||(prior?.phase==='SCHEDULE_LIVE'&&!pregameAt)){
          return {...prior,entryAuthorized:false,evidenceObservedAtMs:null,
            authorizationReason:null,authorizationSource:null,
            liveStatus:liveClass.classification,liveDataDelayed:Boolean(liveClass.delayed),
            lastCheckedAtMs:decisionNow(),reason:'unaccepted_pregame_refresh_required'};
        }
        const preceding=String(prior?.pregameMilestoneId||'')===expectedMilestoneId
          ?Number(prior?.pregameObservedAtMs||0):0;
        return makeUnknown(event,decisionNow(),'official_live_data_pregame',{
          ...milestoneMeta,occurrenceTimeMs,evidenceObservedAtMs:liveObservedAtMs,
          pregameObservedAtMs:Math.max(pregameAt,preceding)||null,
          pregameMilestoneId:pregameAt||preceding?expectedMilestoneId:null,
          pregameObservationAccepted:Boolean(pregameAt||preceding),
          pregameProofObservedAtMs:pregameAt>=preceding&&pregameAt?liveObservedAtMs:prior?.pregameProofObservedAtMs||null,
          sourceObservationAtMs:pregameAt?liveObservedAtMs:clockSourceObservationMs(prior),
          sportingStatus:pregameAt?'pregame':prior?.sportingStatus||null,
          evidence:{liveData:liveClass,pregameProviderObservationAccepted:Boolean(pregameAt)},
        });
      }
      if (liveIdentityValid && liveClass.classification === 'conflict') {
        return makeConflict(event, decisionNow(), prior, 'official_live_data_conflict', {
          ...milestoneMeta,
          occurrenceTimeMs,
          evidenceRequestedAtMs:Number(liveRecord.requestedAtMs||0),
          evidenceObservedAtMs: liveObservedAtMs,
          evidence: { liveData: liveClass },
        });
      }
      if (liveIdentityValid && liveClass.classification === 'live') {
        const decisionAtMs=decisionNow();
        const liveFresh=Boolean(boundedObservation(liveRecord,liveClass,'live',decisionAtMs));
        const recoveryLive=Boolean(liveFresh&&requestAfter(liveRecord,conflictFence));
        const liveInfo={liveStatus:'live',liveDataDelayed:Boolean(liveClass.delayed),
          liveStatusRequestedAtMs:Number(liveRecord.requestedAtMs||0),
          evidenceRequestedAtMs:Number(liveRecord.requestedAtMs||0),
          liveStatusObservedAtMs:liveObservedAtMs,observedAtMs:liveObservedAtMs,
          sourceObservationAtMs:liveObservedAtMs,sportingStatus:'live',
          evidenceObservedAtMs:liveObservedAtMs,entryAuthorized:liveFresh};
        const direct=extractOfficialSportingEvidence(liveRecord?.value,null,milestone);
        if (prior?.confirmed && Number(prior.actualStartMs)>0 && prior.actualStartConfidence==='proven') {
          // A new explicit contradicting start is not a silent correction.
          if(direct.actualStartMs && Math.abs(direct.actualStartMs-prior.actualStartMs)>1000)
            return makeConflict(event,decisionAtMs,prior,'conflicting_official_actual_starts',{
              ...milestoneMeta,occurrenceTimeMs,...liveInfo,entryAuthorized:false});
          return makeConfirmed(event,decisionAtMs,prior.actualStartMs,
            prior.source||'kalshi_game_stats',{
              ...milestoneMeta,occurrenceTimeMs,...liveInfo,
              actualStartMs:prior.actualStartMs,actualStartConfidence:'proven',
              actualStartEvidenceSource:prior.actualStartEvidenceSource,
              actualStartLastVerifiedMs:prior.actualStartLastVerifiedMs,
              actualStartRequestedAtMs:prior.actualStartRequestedAtMs??null,
              scheduledStartMs:direct.scheduledStartMs||prior.scheduledStartMs,
              reason:liveFresh?'persisted_proven_start_plus_fresh_live':'persisted_start_live_status_stale',
            });
        }
        if(direct.actualStartMs && direct.actualStartConfidence==='proven'
          && direct.actualStartMs<=decisionAtMs+2000
          &&(!priorConflict||recoveryLive)){
          if(prior?.phase==='BOUNDED'&&
            (direct.actualStartMs<Number(prior.boundedStartLowerMs)
              ||direct.actualStartMs>Number(prior.boundedStartUpperMs)))
            return makeConflict(event,decisionAtMs,prior,'actual_start_conflicts_with_status_bounds',{
              ...milestoneMeta,occurrenceTimeMs,...liveInfo,entryAuthorized:false});
          return makeConfirmed(event,decisionAtMs,direct.actualStartMs,direct.actualStartEvidenceSource,{
            ...milestoneMeta,occurrenceTimeMs,...liveInfo,
            conflictResolution:conflictResolution(prior,event,milestone,milestoneSelection,liveRecord,liveClass,liveRecord,direct.actualStartMs,marketIdentity)
              ||milestoneMeta.conflictResolution,
            actualStartMs:direct.actualStartMs,actualStartConfidence:'proven',
            actualStartEvidenceSource:direct.actualStartEvidenceSource,
            actualStartRequestedAtMs:Number(liveRecord.requestedAtMs||0),
            actualStartLastVerifiedMs:liveObservedAtMs,
            scheduledStartMs:direct.scheduledStartMs,firstActionAtMs:direct.firstActionAtMs,
            lateGame:direct.lateGame,remainingMs:direct.remainingMs,
          });
        }
        const statsRecord=(allowGameStats||prior?.phase==='CONFLICT')?await this.statsForMilestone(milestone.id,{forceFresh,clockPriority,afterObservationMs:prior?.phase==='CONFLICT'?clockSourceObservationMs(prior):0}):null;
        statsError=statsRecord?.error||null;
        if(statsRecord&&liveFresh
          &&decisionNow()-liveObservedAtMs>GAME_CLOCK_AUTHORITY.entryAuthorizationMaxAgeMs)
          onOptionalStatsExpiry?.();
        // A stale direct field cannot borrow the timestamp of a later stats
        // request. During recovery the stats endpoint must supply its own proof.
        const proof=extractOfficialSportingEvidence(priorConflict?null:liveRecord?.value,statsRecord?.value,milestone);
        const statsIdentity=String(statsRecord?.value?.milestone_id||statsRecord?.value?.game_stats?.milestone_id||'');
        if(statsIdentity && statsIdentity!==expectedMilestoneId)
          return makeConflict(event,decisionAtMs,prior,'official_game_stats_milestone_mismatch',{
            ...milestoneMeta,occurrenceTimeMs,expectedMilestoneId,statsIdentity,
            ...liveInfo,evidenceRequestedAtMs:Number(statsRecord?.requestedAtMs||0),
            sourceObservationAtMs:Math.max(liveObservedAtMs,Number(statsRecord?.observedAtMs||0)),entryAuthorized:false});
        if(!statsError && proof.actualStartMs && proof.actualStartConfidence==='proven'
          && proof.actualStartMs<=decisionAtMs+2000
          &&(!priorConflict||(recoveryLive&&statsIdentity===expectedMilestoneId
            &&requestAfter(statsRecord,conflictFence)))){
          if(prior?.phase==='BOUNDED'&&
            (proof.actualStartMs<Number(prior.boundedStartLowerMs)
              ||proof.actualStartMs>Number(prior.boundedStartUpperMs)))
            return makeConflict(event,decisionAtMs,prior,'actual_start_conflicts_with_status_bounds',{
              ...milestoneMeta,occurrenceTimeMs,...liveInfo,entryAuthorized:false});
          return makeConfirmed(event,decisionAtMs,proof.actualStartMs,proof.actualStartEvidenceSource,{
            ...milestoneMeta,occurrenceTimeMs,...liveInfo,
            conflictResolution:conflictResolution(prior,event,milestone,milestoneSelection,liveRecord,liveClass,statsRecord,proof.actualStartMs,marketIdentity)
              ||milestoneMeta.conflictResolution,
            actualStartMs:proof.actualStartMs,actualStartConfidence:'proven',
            actualStartEvidenceSource:proof.actualStartEvidenceSource,
            actualStartRequestedAtMs:Number(statsRecord.requestedAtMs||0),
            actualStartLastVerifiedMs:Number(statsRecord.observedAtMs||0)||null,
            sourceObservationAtMs:Math.max(liveObservedAtMs,Number(statsRecord.observedAtMs||0)),
            scheduledStartMs:proof.scheduledStartMs,firstActionAtMs:proof.firstActionAtMs,
            lateGame:proof.lateGame,remainingMs:proof.remainingMs,
          });
        }
        // A previous CONFLICT cannot be cleared by weaker status alone. A
        // later authenticated explicit actual start (above) may resolve it.
        if(prior?.phase==='CONFLICT')return {...prior,entryAuthorized:false,
          evidenceObservedAtMs:null,authorizationReason:null,authorizationSource:null,
          lastCheckedAtMs:decisionAtMs,reason:'persisted_conflict_requires_proven_start'};
        // Only a positive whole-game provider lifecycle transition for the SAME
        // identified milestone may bound an unknown kickoff. An already-LIVE
        // observation with no earlier verified pregame is NOT sufficient.
        const lower=String(prior?.pregameMilestoneId||'')===expectedMilestoneId
          ?Number(prior?.boundedStartLowerMs||prior?.pregameObservedAtMs||0):0;
        const upper=prior?.phase==='BOUNDED'&&String(prior?.milestoneId||'')===expectedMilestoneId
          ?Number(prior.boundedStartUpperMs||0)
          :boundedObservation(liveRecord,liveClass,'live',decisionAtMs);
        const interval=lower>0&&upper>lower
          &&upper-lower<=GAME_CLOCK_AUTHORITY.boundedStartMaximumSpanMs
          &&(!prior?.boundedStartUpperMs||prior.phase==='BOUNDED');
        if(interval){
          return makeBounded(event,decisionAtMs,lower,upper,expectedMilestoneId,{
            ...milestoneMeta,...retainedPregame,occurrenceTimeMs,...liveInfo,
            entryAuthorized:liveFresh,actualStartMs:null,actualStartConfidence:'bounded',
            evidence:{liveData:liveClass,statusIntervalMs:upper-lower,
              source:'two_whole_game_provider_lifecycle_observations',
              gameStatsError:statsError,forceFresh:Boolean(forceFresh)},
            reason:liveFresh?'bounded_start_plus_fresh_live':'bounded_start_live_status_stale'});
        }
        // R36: the existing 12-minute pregame-status bracket is preferred,
        // as is a PROVEN actual start above. The provider's start_date is a
        // *scheduled* reference and is NOT mathematically the first possible
        // kickoff; trading age here is an explicitly estimated policy window.
        // Exact-event milestone identity plus FRESH whole-game LIVE status are
        // mandatory. No trades, publication timestamps or generic period start
        // are accepted as current sporting-status evidence.
        const scheduledAt=Number(proof.scheduledStartMs||0);
        // Same latency/age standard as the verified pregame->LIVE bracket.
        // A delayed provider response must not mint a fresh schedule authority.
        const liveObservationAccepted=Boolean(boundedObservation(
          liveRecord,liveClass,'live',decisionAtMs));
        const officialWholeGameLive=directWholeGameStatus(liveRecord.value)==='live';
        const withinReferenceAge=Number.isSafeInteger(scheduledAt)
          &&scheduledAt>=946684800000&&scheduledAt<=decisionAtMs
          &&decisionAtMs-scheduledAt<=GAME_CLOCK_AUTHORITY.scheduleReferenceMaximumAgeMs;
        // Schedule estimates may be revised by the SAME identified milestone.
        // The checks below still require fresh whole-game LIVE and reject
        // contradictory verified pregame bounds. Proven starts never use this path.
        // R38 candidate: historical absence/untrusted observations are not
        // a contradictory sporting fact. Preserve an actually VERIFIED
        // same-milestone pregame that occurred AFTER the schedule reference.
        // A wide pregame interval BEFORE scheduled start is not a conflict.
        const verifiedPregameAfterReference=Math.max(lower,Number(prior?.r48RecoveryPending?.pregameCorrectionAtMs||0))>scheduledAt && scheduledAt>0;
        const referenceDecisionAtMs=decisionNow();
        const referenceStillFresh=Boolean(boundedObservation(liveRecord,liveClass,'live',referenceDecisionAtMs));
        if(liveFresh&&liveObservationAccepted&&referenceStillFresh&&officialWholeGameLive&&withinReferenceAge
          &&liveIdentityValid&&(!statsIdentity||statsIdentity===expectedMilestoneId)
          &&!verifiedPregameAfterReference
          &&prior?.phase!=='CONFLICT'){
          return makeScheduledLiveReference(event,decisionAtMs,scheduledAt,expectedMilestoneId,{
            ...milestoneMeta,...retainedPregame,occurrenceTimeMs,occurrenceConflict:false,...liveInfo,
            entryAuthorized:true,
            evidence:{liveData:liveClass,
              referenceTimeBasis:'official_milestone_start_date_not_actual_start',
              source:'matched_milestone_schedule_plus_fresh_whole_game_live',
              actualKickoffProven:false,gameStatsError:statsError},
            reason:'scheduled_reference_fresh_live_kickoff_unproven'});
        }
        if(prior?.phase==='SCHEDULE_LIVE'&&scheduledAt===Number(prior.scheduledStartMs)
          &&String(prior.milestoneId)===expectedMilestoneId&&!verifiedPregameAfterReference){
          return {...prior,...retainedPregame,...milestoneMeta,entryAuthorized:false,evidenceObservedAtMs:null,
            authorizationReason:null,authorizationSource:null,liveStatus:'live',
            liveDataDelayed:Boolean(liveClass.delayed),liveStatusObservedAtMs:liveObservedAtMs||null,
            lastCheckedAtMs:referenceDecisionAtMs,reason:'scheduled_reference_retained_live_refresh_required'};
        }
        if(prior?.r48RecoveryPending)return {...prior,entryAuthorized:false,evidenceObservedAtMs:null,
          authorizationReason:null,authorizationSource:null,lastCheckedAtMs:referenceDecisionAtMs,
          reason:'r48_historical_clock_recovery_requires_fresh_provider'};
        return makeLiveUnknown(event,referenceDecisionAtMs,'official_live_without_actual_start',{
          ...milestoneMeta,...retainedPregame,occurrenceTimeMs,...liveInfo,
          pregameObservedAtMs:lower||null,
          pregameMilestoneId:lower?expectedMilestoneId:null,
          entryAuthorized:false,actualStartMs:null,actualStartConfidence:'unknown',
          firstActionAtMs:proof.firstActionAtMs,statsError,
          occurrenceConflict:Boolean(!occurrence.coherent||(occurrenceTimeMs&&occurrenceTimeMs>decisionAtMs)),
          evidence:{liveData:liveClass,forceFresh:Boolean(forceFresh)},
        });
      }

      if(prior?.phase==='SCHEDULE_LIVE'){
        return {...prior,entryAuthorized:false,evidenceObservedAtMs:null,
          authorizationReason:null,authorizationSource:null,
          liveStatus:liveClass?.classification||'unknown',liveDataDelayed:Boolean(liveClass?.delayed),
          liveStatusObservedAtMs:liveObservedAtMs||null,lastCheckedAtMs:decisionNow(),
          reason:'scheduled_reference_retained_without_fresh_positive_live_status'};
      }
      if(prior?.phase==='BOUNDED'){
        return {...prior,entryAuthorized:false,evidenceObservedAtMs:null,
          authorizationReason:null,authorizationSource:null,
          liveStatus:liveClass?.classification||'unknown',liveDataDelayed:Boolean(liveClass?.delayed),
          liveStatusObservedAtMs:liveObservedAtMs||null,lastCheckedAtMs:decisionNow(),
          reason:'bounded_start_retained_without_fresh_positive_live_status'};
      }
      if(prior?.confirmed && prior.actualStartConfidence==='proven' && Number(prior.actualStartMs)>0){
        return {...prior,entryAuthorized:false,evidenceObservedAtMs:null,
          authorizationReason:null,authorizationSource:null,
          liveStatus:liveClass?.classification||'unknown',liveDataDelayed:Boolean(liveClass?.delayed),
          liveStatusObservedAtMs:liveObservedAtMs||null,lastCheckedAtMs:decisionNow(),
          reason:'proven_start_retained_without_fresh_positive_live_status'};
      }
      const statsRecord = allowGameStats
        ? await this.statsForMilestone(milestone.id, { forceFresh,clockPriority })
        : null;
      statsError = statsRecord?.error || null;
      pbpCount = countPbpEvents(statsRecord?.value);
      if (pbpCount > 0 && prior?.phase !== 'CONFLICT') {
        const observedNow=Number(statsRecord?.observedAtMs||0)||decisionNow();
        // PBP activity is evidence that play occurred, not its actual start or
        // current LIVE permission. Never describe trade activity as authority.
        return makeLiveUnknown(event,decisionNow(),'pbp_count_not_an_actual_start',{
          ...milestoneMeta,...retainedPregame,occurrenceTimeMs,observedAtMs:observedNow,
          evidenceObservedAtMs:null,
          evidence:{liveData:liveClass,pbpEventCount:pbpCount,forceFresh:Boolean(forceFresh),
            gameStatsObservedAtMs:observedNow,actualStartProven:false}});
      }
    }

    const currentNow = decisionNow();
    // The market occurrence field is known to be fallible. Disagreement
    // between sibling markets is therefore a conflict only when stronger
    // milestone evidence could not settle the question. Strong official live
    // data/PBP above is allowed to win, while the mismatch remains telemetry.
    if (!occurrence.coherent) {
      return makeConflict(event, currentNow, prior, 'sibling_occurrence_mismatch', {
        ...milestoneMeta,
        occurrenceTimeMs,
        evidence: {
          liveData: liveClass,
          liveError,
          liveIdentityProblem,
          pbpEventCount: pbpCount,
          statsError,
          milestoneReason: milestoneSelection?.reason || null,
          occurrenceTimes: occurrence.values.slice(0, 8),
        },
      });
    }

    // A CONFLICT cannot be cleared by the weaker occurrence/activity fallback
    // or by an API outage. Only explicit strong official evidence above may
    // resolve it; otherwise we keep failing closed across scans/restarts.
    if (prior?.phase === 'CONFLICT') {
      return {
        ...prior,
        entryAuthorized: false,
        evidenceObservedAtMs: null,
        authorizationReason: null,
        authorizationSource: null,
        lastCheckedAtMs: currentNow,
        occurrenceTimeMs: occurrenceTimeMs || prior.occurrenceTimeMs || null,
        milestoneId: milestoneMeta.milestoneId || prior.milestoneId || null,
        milestoneType: milestoneMeta.milestoneType || prior.milestoneType || null,
        milestoneStartMs: milestoneMeta.milestoneStartMs || prior.milestoneStartMs || null,
        evidence: {
          ...(prior.evidence || {}),
          currentLiveData: liveClass,
          liveError,
          liveIdentityProblem,
          statsError,
          milestoneReason: milestoneSelection?.reason || null,
          retainedConflictAcrossEvidenceGap: true,
        },
        reason: 'persisted_conflict_retained',
      };
    }

    if(prior?.r48RecoveryPending)return {...prior,entryAuthorized:false,evidenceObservedAtMs:null,
      authorizationReason:null,authorizationSource:null,lastCheckedAtMs:currentNow};
    if(prior?.phase==='SCHEDULE_LIVE'){
      // Retain schedule provenance across a missing milestone, but never its
      // old short-lived entry authorization. A future refresh must reprove it.
      return {...prior,entryAuthorized:false,evidenceObservedAtMs:null,
        authorizationReason:null,authorizationSource:null,lastCheckedAtMs:currentNow,
        reason:'scheduled_reference_retained_pending_live_refresh'};
    }
    if(prior?.phase==='BOUNDED'){
      // An unassociated provider outage cannot clear a valid historical
      // transition, but also cannot authorize fresh capital. FINAL and
      // CONFLICT were already handled above.
      return {...prior,entryAuthorized:false,evidenceObservedAtMs:null,
        authorizationReason:null,authorizationSource:null,lastCheckedAtMs:currentNow,
        reason:'bounded_start_evidence_retained_pending_live_refresh'};
    }
    if (prior?.confirmed) {
      if (prior.source === 'observed_market_activity') {
        const freshObservedActivity = Boolean(allowObservedActivityClock && broadLive(quotes) && freshTradeActivity(quotes, currentNow));
        const minimumAge = Math.max(0, Number(minimumElapsedMs) || 0);
        const age = currentNow - Number(prior.startTimeMs || 0);
        if (freshObservedActivity && age >= minimumAge) {
          return makeLiveUnknown(event, currentNow, 'observed_market_activity_not_a_start', {
            ...milestoneMeta,
            occurrenceTimeMs,
            occurrenceConflict: Boolean(!occurrence.coherent || (occurrenceTimeMs && occurrenceTimeMs > currentNow)),
            observedAtMs: prior.observedAtMs || prior.startTimeMs,
            evidenceObservedAtMs: currentNow,
            authorizationReason: 'observed_market_activity_aged_plus_fresh_exact_trade',
            authorizationSource: 'observed_market_activity_fresh_exact_trade',
            reason: 'observed_market_activity_reauthorized',
            observedActivityStartMs: Number(prior.observedActivityStartMs || prior.startTimeMs),
            observedActivityLastEvidenceMs: currentNow,
            observedActivityEvidenceCount: Math.max(GAME_CLOCK_AUTHORITY.observedActivityMinimumObservations, Number(prior.observedActivityEvidenceCount || 0) + 1),
            evidence: { ...(prior.evidence || {}), sharedLiveSimulationAuthority:true, freshTradeActivity:true, minimumElapsedMs:minimumAge, observedAgeMs:age },
          });
        }
        return {
          ...prior,
          entryAuthorized:false,
          evidenceObservedAtMs:null,
          authorizationReason:null,
          authorizationSource:null,
          lastCheckedAtMs:currentNow,
          reason:allowObservedActivityClock ? 'observed_market_activity_waiting_for_fresh_or_minimum_age' : 'observed_market_activity_not_enabled',
        };
      }
      if (prior.source === 'occurrence_passed' && occurrenceTimeMs && occurrenceTimeMs > currentNow) {
        return makeConflict(event, currentNow, prior, 'fallback_occurrence_moved_future', {
          ...milestoneMeta,
          occurrenceTimeMs,
          evidence: {
            liveData: liveClass,
            liveError,
            liveIdentityProblem,
            statsError,
            milestoneReason: milestoneSelection?.reason || null,
          },
        });
      }
      const freshFallback = Boolean(
        occurrenceTimeMs
        && occurrenceTimeMs <= currentNow
        && broadLive(quotes)
        && freshTradeActivity(quotes, currentNow),
      );
      if (freshFallback) {
        return makeConfirmed(event, currentNow, prior.startTimeMs, prior.source || 'occurrence_passed', {
          ...milestoneMeta,
          occurrenceTimeMs,
          occurrenceConflict: false,
          observedAtMs: prior.observedAtMs || prior.startTimeMs,
          evidenceObservedAtMs: currentNow,
          authorizationReason: 'fresh_occurrence_passed_plus_trade_activity',
          authorizationSource: 'occurrence_passed_fresh_trade_activity',
          reason: 'persisted_start_reauthorized_by_fresh_occurrence_activity',
          evidence: {
            ...(prior.evidence || {}),
            currentLiveData: liveClass,
            liveError,
            liveIdentityProblem,
            statsError,
            milestoneReason: milestoneSelection?.reason || null,
            freshTradeActivity: true,
          },
        });
      }
      // Persist the lower-bound start as provenance, but never persist permission
      // to create new exposure through an API/evidence gap. Pre-execution must
      // obtain fresh authorization again.
      return {
        ...prior,
        entryAuthorized: false,
        evidenceObservedAtMs: null,
        authorizationReason: null,
        authorizationSource: null,
        lastCheckedAtMs: currentNow,
        occurrenceTimeMs: occurrenceTimeMs || prior.occurrenceTimeMs || null,
        milestoneId: milestoneMeta.milestoneId || prior.milestoneId || null,
        milestoneType: milestoneMeta.milestoneType || prior.milestoneType || null,
        milestoneStartMs: milestoneMeta.milestoneStartMs || prior.milestoneStartMs || null,
        evidence: {
          ...(prior.evidence || {}),
          currentLiveData: liveClass,
          liveError,
          liveIdentityProblem,
          statsError,
          milestoneReason: milestoneSelection?.reason || null,
          retainedAcrossEvidenceGap: true,
        },
        reason: 'persisted_confirmed_start_retained',
      };
    }

    // GCA2-R3: provider milestone coverage is incomplete for several live
    // sports families. Preserve one conservative observed-activity lower bound
    // for BOTH LIVE and SIMULATION so the strategic entry-authority plane is
    // mode invariant. This is still fail-closed: repeated fresh exact-trade
    // observations must remain continuous, the lower bound must age through the
    // configured minimum-game-time window, and official pregame/conflict/final
    // evidence above always wins. Broker execution remains mode-specific later.
    if (allowObservedActivityClock && occurrence.coherent && (!occurrenceTimeMs || occurrenceTimeMs > currentNow) && broadLive(quotes)) {
      const freshActivity = freshTradeActivity(quotes, currentNow);
      const priorStart = Number(prior?.observedActivityStartMs || 0);
      const priorLast = Number(prior?.observedActivityLastEvidenceMs || 0);
      const gap = priorLast > 0 ? currentNow - priorLast : 0;
      const continuityBroken = priorLast > 0 && gap > GAME_CLOCK_AUTHORITY.observedActivityMaxGapMs;
      const start = freshActivity
        ? ((!priorStart || continuityBroken) ? currentNow : priorStart)
        : priorStart;
      const observations = freshActivity
        ? ((!priorStart || continuityBroken) ? 1 : Math.max(1, Number(prior?.observedActivityEvidenceCount || 0) + 1))
        : Math.max(0, Number(prior?.observedActivityEvidenceCount || 0));
      const lastEvidence = freshActivity ? currentNow : (priorLast || null);
      const minimumAge = Math.max(0, Number(minimumElapsedMs) || 0);
      const observedAge = start > 0 ? Math.max(0, currentNow - start) : 0;
      const aged = start > 0 && observedAge >= minimumAge && observations >= GAME_CLOCK_AUTHORITY.observedActivityMinimumObservations;
      if (freshActivity && aged) {
        return makeLiveUnknown(event, currentNow, 'observed_market_activity_not_a_start', {
          ...milestoneMeta,...retainedPregame,
          occurrenceTimeMs,
          occurrenceConflict:Boolean(occurrenceTimeMs && occurrenceTimeMs > currentNow),
          observedAtMs:start,
          evidenceObservedAtMs:currentNow,
          authorizationReason:'observed_market_activity_aged_plus_fresh_exact_trade',
          authorizationSource:'observed_market_activity_fresh_exact_trade',
          reason:'observed_market_activity_authorized',
          observedActivityStartMs:start,
          observedActivityLastEvidenceMs:lastEvidence,
          observedActivityEvidenceCount:observations,
          evidence:{liveData:liveClass,liveError,statsError,milestoneReason:milestoneSelection?.reason||null,milestoneError:milestoneSelection?.error||null,sharedLiveSimulationAuthority:true,freshTradeActivity:true,observedAgeMs:observedAge,minimumElapsedMs:minimumAge,continuityBroken},
        });
      }
      return makeUnknown(event, currentNow, freshActivity ? 'observed_market_activity_aging' : 'observed_market_activity_waiting_for_fresh_trade', {
        ...milestoneMeta,...retainedPregame,
        occurrenceTimeMs,
        observedActivityStartMs:start || null,
        observedActivityLastEvidenceMs:lastEvidence,
        observedActivityEvidenceCount:observations,
        evidence:{liveData:liveClass,liveError,statsError,milestoneReason:milestoneSelection?.reason||null,milestoneError:milestoneSelection?.error||null,sharedLiveSimulationAuthority:true,freshTradeActivity:freshActivity,observedAgeMs:observedAge,minimumElapsedMs:minimumAge,continuityBroken},
      });
    }

    if (occurrenceTimeMs && occurrenceTimeMs <= currentNow && broadLive(quotes)) {
      return makeLiveUnknown(event,currentNow,'occurrence_passed_not_a_start',{
        ...milestoneMeta,...retainedPregame,occurrenceTimeMs,evidenceObservedAtMs:null,
        evidence:{liveData:liveClass,liveError,liveIdentityProblem,statsError,
          milestoneReason:milestoneSelection?.reason||null,broadLive:true,
          actualStartProven:false,marketActivityAuthorizesEntry:false}});
    }

    let reason = !occurrenceTimeMs
      ? 'missing_occurrence_no_strong_live_evidence'
      : occurrenceTimeMs > currentNow && broadLive(quotes)
        ? 'activity_only_future_occurrence_blocked'
        : occurrenceTimeMs > currentNow
          ? 'future_occurrence_no_strong_live_evidence'
          : 'no_live_evidence_after_occurrence';
    if (liveIdentityProblem === 'missing_milestone_id') reason = 'live_data_identity_missing_no_other_authority';
    return makeUnknown(event, currentNow, reason, {
      ...milestoneMeta,...retainedPregame,
      occurrenceTimeMs,
      evidence: {
        liveData: liveClass,
        liveError,
        liveIdentityProblem,
        pbpEventCount: pbpCount,
        statsError,
        milestoneReason: milestoneSelection?.reason || null,
        milestoneError: milestoneSelection?.error || null,
        broadLive: broadLive(quotes),
      },
    });
  }

  async resolveBatch(quotes = [], priorStates = new Map(), now = this.now(), { gameStatsEventTickers = new Set(), allowObservedActivityClock = false, minimumElapsedMs = 0 } = {}) {
    const groups = new Map();
    for (const q of quotes) {
      const event = String(q?.eventTicker || q?.ticker || '');
      if (!event) continue;
      if (!groups.has(event)) groups.set(event, []);
      groups.get(event).push(q);
    }
    const events = [...groups.entries()];
    const rows = await concurrentMap(events, GAME_CLOCK_AUTHORITY.maxConcurrency, async ([eventTicker, eventQuotes]) => {
      const prior = priorStates instanceof Map ? priorStates.get(eventTicker) : priorStates?.[eventTicker];
      const allowGameStats = gameStatsEventTickers instanceof Set && gameStatsEventTickers.has(eventTicker);
      const state = await this.resolveEvent({ eventTicker, quotes: eventQuotes, priorState: prior, now, allowGameStats, allowObservedActivityClock, minimumElapsedMs });
      await this.auditTransition(eventTicker, prior, state, eventQuotes).catch(() => {});
      return [eventTicker, state];
    });
    return new Map(rows);
  }

  async auditTransition(eventTicker, priorRaw, nextRaw, quotes = []) {
    const prior = normalizeGameClockState(priorRaw, eventTicker);
    const next = normalizeGameClockState(nextRaw, eventTicker) || nextRaw;
    const meaningful = !prior
      || prior.phase !== next.phase
      || prior.source !== next.source
      || prior.reason !== next.reason
      || Boolean(prior.entryAuthorized) !== Boolean(next.entryAuthorized)
      || Boolean(prior.occurrenceConflict) !== Boolean(next.occurrenceConflict);
    if (!meaningful) return;
    const data = {
      eventTicker,
      tickers: quotes.map((q) => q.ticker).slice(0, 8),
      phase: next.phase,
      source: next.source,
      reason: next.reason,
      startTimeMs: next.startTimeMs,
      boundedStartLowerMs:next.boundedStartLowerMs||null,
      boundedStartUpperMs:next.boundedStartUpperMs||null,
      entryAuthorized: Boolean(next.entryAuthorized),
      evidenceObservedAtMs: next.evidenceObservedAtMs || null,
      occurrenceTimeMs: next.occurrenceTimeMs,
      occurrenceConflict: Boolean(next.occurrenceConflict),
      milestoneId: next.milestoneId,
      milestoneType: next.milestoneType,
      milestoneDiscoverySource: next.milestoneDiscoverySource || null,
      milestoneStartMs: next.milestoneStartMs || null,
      milestoneEndMs: next.milestoneEndMs || null,
      authorizationReason: next.authorizationReason || null,
      authorizationSource: next.authorizationSource || null,
    };
    if(next.phase==='BOUNDED')await this.audit('game_clock_authority_bounded',data);
    else if (next.phase === 'CONFIRMED') await this.audit('game_clock_authority_confirmed', data);
    else if (next.phase === 'CONFLICT') await this.audit('game_clock_authority_conflict', data);
    else if (next.phase === 'FINAL') await this.audit('game_clock_authority_final', data);
    else if (next.reason === 'activity_only_future_occurrence_blocked') await this.audit('game_clock_activity_only_blocked', data);
    else await this.audit('game_clock_authority_waiting', data);
  }
}
