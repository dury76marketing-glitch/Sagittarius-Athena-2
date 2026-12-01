import {inspectAthenaCapitalLoss} from './athenaCapital.mjs';
import {isAthenaCapitalEntry} from './doctrine.mjs';
import {randomUUID} from 'node:crypto';
import {R44_NATIVE_SCHEMA_SQL,r44StoredExitIdentityOwnership} from './r44NativeSchema.mjs';
import {R44_CONTINUITY_VERSION,R44_MAX_ATTEMPT_NO,R44_RETRY_BURST,r44NoSendReason,r44RetryableNoSend,r44RetryDelay,r44PositiveNoSend,r44LocalNoSendReceipt,r44AttemptIdentity} from './r44CapitalContinuity.mjs';
import {capitalPolicyForEntry,capitalAdmissionFee,capitalOrderFee,capitalAurora} from './capitalEconomicContinuity.mjs';
import {SIM_LIQUIDITY_SCHEMA_SQL,simLiquidityObservation,previewSimDepth,consumeSimDepth,observeSimDepth} from './simulatedLiquidity.mjs';
import {authorityHash} from './authority.mjs';
import {normalizeGoldenSaintCards} from './goldenSaintCards.mjs';
import {maximumSettlementNetAdmission} from './executionEconomics.mjs';
/** R17 durable Golden Saints watches. Intentionally no broker transport here.
 * Each authorization is a scoped, uniquely identified loss lineage. These
 * APIs MUST be called by an owned Database instance using its own pg pool.
 */
import { validateAthenaStop, fanoutAthenaLoss, verifyR17CapitalNetLoss,
  authorizeNextRecovery, r17CardFingerprint, r17ScopedId, validateR17Scope,
  r17PersistedObservationQuote,r17QualifiedObservationEvidence,r17RequalifyLinkedObservation,
  revalidateR17WatchCard,strictSameScope,
  R17_VERSION, saintRole, ALL_SAINTS, r17InternalConcept } from './goldenSaintDomain.mjs';

export const GOLDEN_SAINT_SCHEMA_SQL = SIM_LIQUIDITY_SCHEMA_SQL+`
create table if not exists sag_r17_golden_watches (
  authorization_id text primary key,
  system_name text not null,
  owner_id text not null,
  mode text not null check(mode in ('SIMULATION','LIVE')),
  reset_epoch bigint not null,
  saint text not null check(saint in ('Aries','Taurus','Gemini','Cancer','Leo','Virgo',
      'Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces')),
  parent_entry_id text not null,
  ticker text not null,
  card_fingerprint text not null,
  status text not null check(status in ('WATCHING','EXECUTING','CONSUMED','BLOCKED','EXPIRED')),
  revision integer not null default 1 check(revision >= 1),
  watch jsonb not null,
  updated_at_ms bigint not null,
  unique(system_name,owner_id,mode,reset_epoch,saint,parent_entry_id)
);
create index if not exists sag_r17_golden_watch_scope on sag_r17_golden_watches
  (system_name,owner_id,mode,reset_epoch,status,ticker);
-- Active quote-admission reader: cursor pagination indexed by auth ID.
-- Retired/fingerprint-mismatched watches remain durable but leave the hot path.
create index if not exists sag_r17_golden_active_reader_megawave_v1
  on sag_r17_golden_watches (system_name,owner_id,mode,reset_epoch,status,authorization_id)
  include (saint,card_fingerprint,ticker);
-- Stale claim recovery is scoped, bounded and index-backed. Only remaining
-- logical seats reopen; submitted and uncertain attempt identities stay occupied.
create index if not exists sag_r17_golden_unseated_claims_v1 on sag_r17_golden_watches
  (system_name,owner_id,mode,reset_epoch,updated_at_ms,authorization_id)
  where status='EXECUTING';
create table if not exists sag_r17_golden_seats (
  authorization_id text not null references sag_r17_golden_watches(authorization_id),
  seat integer not null check(seat between 1 and 20),
  entry_id text not null unique,
  client_order_id text,
  state text not null check(state in ('RESERVED','PENDING_BROKER','FUNDED','DENIED_NO_SEND','UNCERTAIN')),
  updated_at_ms bigint not null,
  primary key(authorization_id,seat)
);
create unique index if not exists sag_r17_golden_client_order_unique
  on sag_r17_golden_seats(client_order_id) where client_order_id is not null;
-- Bounded crash replay must never scan all trades during market activity.
create index if not exists sag_r17_closed_loss_outbox_v1 on sag_entries
  (system_name,owner_id,mode,shadow_epoch,id)
  where execution_class='CAPITAL' and status='closed'
    and remaining_count=0 and pnl_cents<0 and archived=false
    and concept_name like 'R17:%';
-- R47: the Athena branch of bounded loss replay now includes all net losses.
create index if not exists sag_r47_athena_closed_loss_outbox_v1 on sag_entries
  (system_name,owner_id,mode,shadow_epoch,id)
  where execution_class='CAPITAL' and concept_name='Athena Exclamation'
    and status='closed' and remaining_count=0 and pnl_cents<0 and archived=false;
`+R44_NATIVE_SCHEMA_SQL;
const safeInt=(v,min=0)=>Number.isSafeInteger(Number(v))&&Number(v)>=min;
const scopeFromSettings=s=>({systemName:s?.systemName,ownerId:s?.ownerId,
  mode:s?.mode,resetEpoch:Number(s?.resetTimestampMs||0)});
function assertScope(scope){if(!validateR17Scope(scope).ok)throw new Error('r17_durable_scope_invalid');}
function idString(v){return typeof v==='string'&&v.length>0&&v.length<=256;}
const NATIVE_VERSION='R44-NATIVE-LOGICAL-SEATS-V1';
const eligibleLogicalStates=new Set(['UNATTEMPTED','READY','DEFERRED']);
const originalCeiling=x=>Number.isSafeInteger(x)&&x>=1&&x<=20;
function observationToken(watch){return {epoch:String(watch?.lastQuoteEpoch||''),
  revision:Number(watch?.lastQuoteRevision||0),atMs:Number(watch?.lastQuoteAtMs||0),
  cardFingerprint:String(watch?.cardFingerprint||''),admission:watch?.r44AdmissionEvidence||null};}
function meaningfulEvidence(watch,prior,admission=watch?.r44AdmissionEvidence){
  if(!prior)return true;
  const next=observationToken(watch);
  return next.cardFingerprint!==prior.cardFingerprint
    ||next.atMs>Number(prior.atMs||0)
    ||next.atMs>=Number(prior.atMs||0)&&(next.epoch!==prior.epoch||next.revision>Number(prior.revision||0))
    ||admission?.kind==='LIVE_ADMISSION_RESTORED'&&Number.isSafeInteger(admission?.generation)
      &&admission.generation>Number(prior.admission?.generation||0);
}
function attemptIdentity(row){return {authorizationId:row.authorization_id,seat:Number(row.seat),
  attemptNo:Number(row.attempt_no),claimRevision:Number(row.claim_revision),
  entryId:row.entry_id,clientOrderId:row.client_order_id};}
function nativePlan(rows,watch,maximum,{now=Date.now(),admissionEvidence=watch?.r44AdmissionEvidence}={}){
  return rows.filter(x=>Number(x.seat)<=maximum&&eligibleLogicalStates.has(x.state)
    &&!x.receipt_conflict&&Number(x.retry_not_before_ms||0)<=now
    &&meaningfulEvidence(watch,x.deferred_evidence,admissionEvidence)).map(x=>
      ({seat:Number(x.seat),attemptNo:x.current_attempt_no===null?0:Number(x.current_attempt_no)+1}));
}
function normalizedRecord(row){
  if(!row)return null;
  return {...row.watch,status:row.status,revision:Number(row.revision),
    authorizationId:row.authorization_id,saint:row.saint,parentEntryId:row.parent_entry_id,
    r44MaximumSeats:row.r44_maximum_seats===null||row.r44_maximum_seats===undefined?null:Number(row.r44_maximum_seats)};
}
export class GoldenSaintRepository {
  constructor({pool,shadowStore,entryMapper,entryWriter,simCashCalculator}={}){
    if(!pool||!shadowStore||typeof entryMapper!=='function'||typeof entryWriter!=='function')throw new Error('r17_db_dependencies_required');
    this.pool=pool;this.shadowStore=shadowStore;this.entryMapper=entryMapper;
    this.simCashCalculator=simCashCalculator;this.entryWriter=entryWriter;
  }
  async bootstrap(){return this.transaction(async c=>{await c.query(GOLDEN_SAINT_SCHEMA_SQL);return {ok:true};});}
  async transaction(action){
    const c=await this.pool.connect();let started=false;
    try{await c.query('BEGIN');started=true;
      await c.query("set local lock_timeout='1500ms'");
      await c.query("set local statement_timeout='5000ms'");
      const result=await action(c);
      await c.query('COMMIT');started=false;return result;
    }catch(error){if(started)try{await c.query('ROLLBACK');}catch{}throw error;}
    finally{c.release();}
  }
  async lockedSettings(c,scope){
    const r=await c.query("select value from sag_settings where key='runtime' for update");
    const settings=r.rows?.[0]?.value;
    if(!settings||settings.systemName!==scope.systemName||settings.ownerId!==scope.ownerId
      ||settings.mode!==scope.mode||Number(settings.resetTimestampMs||0)!==scope.resetEpoch)
      throw new Error('r17_settings_scope_drift');
    // A pre-R17 PostgreSQL card has no goldenSaints field. Its absence means
    // all twelve NEW capital cards are DISABLED, not an implied permission to
    // inherit the old Starlight capital toggle. Never mutate saved card here.
    return {...settings,goldenSaints:normalizeGoldenSaintCards(settings,settings.goldenSaints)};
  }
  async lockWatch(c,scope,authorizationId){
    const r=await c.query(`select * from sag_r17_golden_watches where authorization_id=$1
      and system_name=$2 and owner_id=$3 and mode=$4 and reset_epoch=$5 for update`,
      [authorizationId,scope.systemName,scope.ownerId,scope.mode,scope.resetEpoch]);
    return r.rows?.[0]||null;
  }
  async blockRecoveryParentConflict(c,row,now=Date.now()){
    if(row.status!=='WATCHING')throw Error('r44_parent_quarantine_watch_not_idle');
    const reason='r17_recovery_parent_exit_identity_conflict';
    const retired=await c.query(`update sag_r44_logical_seats set state='TERMINALLY_INELIGIBLE',
      terminal_reason=$2,retry_not_before_ms=0,revision=revision+1,updated_at_ms=$3
      where authorization_id=$1 and state in ('UNATTEMPTED','READY','DEFERRED')`,[row.authorization_id,reason,now]);
    const next={...normalizedRecord(row),status:'BLOCKED',reason,revision:Number(row.revision)+1,
      r44SeatPlan:[],r44RemainingEligible:0,remainingEligible:0,retryNotBeforeMs:0,
      claimedAtMs:0,claimAtMs:0,r44ParentQuarantinedSeats:retired.rowCount,updatedAtMs:now};
    await c.query(`update sag_r17_golden_watches set status='BLOCKED',revision=$2,watch=$3::jsonb,
      updated_at_ms=$4 where authorization_id=$1`,[row.authorization_id,next.revision,JSON.stringify(next),now]);
    return next;
  }
  /** Initialize only from the original persisted authorization snapshot.
   * A revalidated legacy watch has lost that evidence and is never assigned
   * today's Multiply. Historical CONSUMED watches are never reopened. */
  async ensureLogicalSeats(c,row){
    if(!row||!['WATCHING','EXECUTING'].includes(row.status))throw Error('r44_watch_not_active');
    let maximum=row.r44_maximum_seats===null?null:Number(row.r44_maximum_seats);
    if(!originalCeiling(maximum)){
      const snapshot=row.watch?.cardSnapshot;
      if(row.watch?.cardRevalidation||!originalCeiling(snapshot?.multiply)
        ||r17CardFingerprint(snapshot)!==row.card_fingerprint)
        throw Error('r44_legacy_original_ceiling_unproven');
      maximum=snapshot.multiply;
      const watch={...row.watch,r44MaximumSeats:maximum,r44NativeVersion:NATIVE_VERSION};
      await c.query(`update sag_r17_golden_watches set r44_maximum_seats=$2,
        r44_continuity_version=$3,watch=$4::jsonb where authorization_id=$1`,
        [row.authorization_id,maximum,NATIVE_VERSION,JSON.stringify(watch)]);
      row={...row,r44_maximum_seats:maximum,r44_continuity_version:NATIVE_VERSION,watch};
    }
    const existing=await c.query(`select * from sag_r44_logical_seats where authorization_id=$1 order by seat`,[row.authorization_id]);
    if(existing.rows.length===maximum)return {row,rows:existing.rows};
    if(existing.rows.some(x=>Number(x.seat)>maximum))throw Error('r44_logical_ceiling_corrupt');
    // At most twenty index-backed latest-attempt lookups, even after years
    // of retries. No runtime scan of immutable historical attempt chains.
    const latest=await c.query(`select a.* from generate_series(1,$2::integer) n(seat)
      join lateral (select * from sag_r17_golden_seats a where a.authorization_id=$1
        and a.seat=n.seat order by a.attempt_no desc limit 1) a on true`,[row.authorization_id,maximum]);
    const bySeat=new Map(latest.rows.map(x=>[Number(x.seat),x]));
    for(let seat=1;seat<=maximum;seat++){
      if(existing.rows.some(x=>Number(x.seat)===seat))continue;
      const a=bySeat.get(seat);let state='UNATTEMPTED',reason=null,retryAt=0,gate=null;
      if(a){
        if(a.state==='FUNDED')state='FUNDED';
        else if(a.state==='BROKER_UNFILLED')state='BROKER_TERMINAL_UNFILLED';
        else if(a.state==='DENIED_NO_SEND'){
          if(a.retryable_no_send===true&&r44RetryableNoSend(a.no_send_reason,Number(a.attempt_no))
            &&r44PositiveNoSend(a.no_send_proof,attemptIdentity(a))){
            state='DEFERRED';retryAt=Number(a.updated_at_ms)+r44RetryDelay(Number(a.attempt_no));
            if(Number(a.attempt_no)%(R44_RETRY_BURST+1)===R44_RETRY_BURST)gate=observationToken(row.watch);
          }else {state='TERMINALLY_INELIGIBLE';reason='r44_legacy_no_send_proof_unproven';}
        }else if(a.state==='RESERVED'&&a.dispatch_intent_at_ms===null)state='ATTEMPT_ACTIVE';
        else state='POSSIBLY_SUBMITTED';
      }
      await c.query(`insert into sag_r44_logical_seats(authorization_id,seat,state,current_attempt_no,
        current_entry_id,retry_not_before_ms,deferred_evidence,terminal_reason,receipt_conflict,updated_at_ms)
        values($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10) on conflict(authorization_id,seat) do nothing`,
        [row.authorization_id,seat,state,a?Number(a.attempt_no):null,a?.entry_id||null,retryAt,
          gate?JSON.stringify(gate):null,reason,a?.receipt_conflict===true,Date.now()]);
    }
    const logical=await c.query(`select * from sag_r44_logical_seats where authorization_id=$1 order by seat`,[row.authorization_id]);
    return {row,rows:logical.rows};
  }
  async storeWatches(c,watches){
    const stored=[];
    for(const watch of watches){
      const s=watch.scope;assertScope(s);
      if(!idString(watch.parentEntryId)||!idString(watch.ticker)||!idString(watch.eventTicker)
        ||!ALL_SAINTS.includes(watch.saint)||watch.version!==R17_VERSION
        ||!originalCeiling(watch.cardSnapshot?.multiply))throw new Error('r17_persist_watch_invalid');
      const maximum=watch.cardSnapshot.multiply;
      const saved={...watch,status:'WATCHING',revision:1,r44MaximumSeats:maximum,r44NativeVersion:NATIVE_VERSION};
      const r=await c.query(`insert into sag_r17_golden_watches
        (authorization_id,system_name,owner_id,mode,reset_epoch,saint,parent_entry_id,ticker,
          card_fingerprint,status,revision,watch,updated_at_ms,r44_maximum_seats,r44_continuity_version)
        values($1,$2,$3,$4,$5,$6,$7,$8,$9,'WATCHING',1,$10::jsonb,$11,$12,$13)
        on conflict(system_name,owner_id,mode,reset_epoch,saint,parent_entry_id) do nothing returning *`,
        [watch.authorizationId,s.systemName,s.ownerId,s.mode,s.resetEpoch,watch.saint,
          watch.parentEntryId,watch.ticker,watch.cardFingerprint,JSON.stringify(saved),Date.now(),maximum,NATIVE_VERSION]);
      if(r.rowCount===1)await this.ensureLogicalSeats(c,r.rows[0]);
      stored.push({saint:watch.saint,authorizationId:watch.authorizationId,created:r.rowCount===1});
    }
    return stored;
  }
  async athenaLossAuthorization(parentEntryId,scope,c,{strictReason=false}={}){
    const shadow=await this.shadowStore.athenaLossAuthorization(parentEntryId,scope,c);
    if(shadow)return shadow;
    const p=await c.query(`select * from sag_entries where id=$1 and system_name=$2 and owner_id=$3 and mode=$4 and shadow_epoch=$5 and concept_name='Athena Exclamation' and execution_class='CAPITAL' and archived=false for update`,[parentEntryId,scope.systemName,scope.ownerId,scope.mode,scope.resetEpoch]);
    const parent=p.rows?.[0]?this.entryMapper(p.rows[0]):null;
    const inspection=inspectAthenaCapitalLoss(parent,scope);
    const auth=inspection.authorization;
    if(!auth){if(strictReason&&parent)throw Error(inspection.reason);return null;}
    if(parent.mode==='LIVE'){
      const owned=await r44StoredExitIdentityOwnership(c,parent.id);
      const receipts=parent.exitExecutionState?.r44OwnedExitReceipts??parent.exitExecutionState?.brokerSettlementProof?.r44OwnedExitReceipts??[];
      const minimum=Math.max(['sell','historical_exact_sell'].includes(inspection.exitKind)?2:0,Array.isArray(receipts)?2*receipts.length:0);
      if(!owned.ok||owned.checked<minimum){if(strictReason)throw Error('r46_athena_live_exit_identity_unverified');return null;}
    }
    return auth;
  }
  async armAthena(parentEntryId,settings){
    const scope=scopeFromSettings(settings);assertScope(scope);
    if(!idString(parentEntryId))throw new Error('r17_athena_parent_id_invalid');
    return this.transaction(async c=>{
      const current=await this.lockedSettings(c,scope);
      const auth=await this.athenaLossAuthorization(parentEntryId,scope,c,{strictReason:true});
      const valid=validateAthenaStop({authorization:auth,scope});
      if(!valid.ok)throw new Error(valid.reason);
      const fanout=fanoutAthenaLoss({verifiedStop:valid,cards:current.goldenSaints});
      if(!fanout.ok)throw new Error(fanout.reason);
      const result=await this.storeWatches(c,fanout.watches);
      // Preserve the exact historical virtual close proof and atomically
      // materialize its missing outbox. A normal close already owns this row.
      if(auth.parent.executionClass==='SHADOW_SAINT')await c.query(`insert into sag_shadow_stops_v3
        (parent_entry_id,system_name,owner_id,mode,reset_epoch,proof_hash,proof,closed_at_ms,delivery_status)
        values($1,$2,$3,$4,$5,$6,$7,$8,'PENDING') on conflict(parent_entry_id) do nothing`,
        [parentEntryId,scope.systemName,scope.ownerId,scope.mode,scope.resetEpoch,auth.proofHash,JSON.stringify(auth.proof),valid.closedAtMs]);
      return {ok:true,parentEntryId,parentExecutionClass:auth.parent.executionClass,parentCloseReason:auth.parent.closeReason,proofHash:valid.proofHash,ticker:valid.ticker,
        eventTicker:valid.eventTicker,closedAtMs:valid.closedAtMs,
        eligible:result.length,created:result.filter(x=>x.created).length,watches:result};
    });
  }
  async armCapitalLoss(parentEntryId,settings){
    const scope=scopeFromSettings(settings);assertScope(scope);
    if(!idString(parentEntryId))throw new Error('r17_loss_parent_id_invalid');
    return this.transaction(async c=>{
      const current=await this.lockedSettings(c,scope);
      const p=await c.query(`select * from sag_entries where id=$1 and system_name=$2 and owner_id=$3
        and mode=$4 and archived=false for update`,
        [parentEntryId,scope.systemName,scope.ownerId,scope.mode]);
      const raw=p.rows?.[0];if(!raw)throw new Error('r17_loss_parent_missing');
      const parent=this.entryMapper(raw),role=saintRole(parent.conceptName)?.role;
      if(isAthenaCapitalEntry(parent)){
        const auth=await this.athenaLossAuthorization(parentEntryId,scope,c,{strictReason:true});
        const valid=validateAthenaStop({authorization:auth,scope});if(!valid.ok)throw Error(valid.reason);
        const fanout=fanoutAthenaLoss({verifiedStop:valid,cards:current.goldenSaints});if(!fanout.ok)throw Error(fanout.reason);
        const result=await this.storeWatches(c,fanout.watches);
        return {ok:true,parentEntryId,parentExecutionClass:auth.parent.executionClass,parentCloseReason:auth.parent.closeReason,proofHash:valid.proofHash,ticker:valid.ticker,eventTicker:valid.eventTicker,closedAtMs:valid.closedAtMs,eligible:result.length,created:result.filter(x=>x.created).length,watches:result};
      }
      if(!['REGULAR','RECOVERY_1'].includes(role))throw new Error('r17_loss_stage_invalid');
      const verified=verifyR17CapitalNetLoss({entry:parent,scope,expectedRole:role});
      if(!verified.ok)throw new Error(verified.reason);
      if(parent.mode==='LIVE'&&!(await r44StoredExitIdentityOwnership(c,parent.id)).ok)
        throw new Error('r17_recovery_parent_exit_identity_conflict');
      const next=role==='REGULAR'?'Aquarius':'Pisces';
      const authorized=authorizeNextRecovery({verifiedLoss:verified,card:current.goldenSaints?.[next]});
      if(!authorized.ok)throw new Error(authorized.reason);
      const result=await this.storeWatches(c,[authorized.watch]);
      return {ok:true,parentEntryId,nextSaint:next,created:result[0].created,
        ticker:verified.ticker,eventTicker:verified.eventTicker,closedAtMs:verified.closedAtMs,
        realizedNetCents:verified.realizedNetCents,parentSaint:verified.parentSaint,
        regularRootId:verified.regularRootId,
        authorizationId:result[0].authorizationId};
    });
  }
  /** Crash-safe recovery of a capital loss whose close committed before
   * the in-memory callback could arm its child. Read only; the subsequent
   * armCapitalLoss still re-locks and revalidates the ORIGINAL broker/ledger
   * proof transactionally. Idempotency is the child's unique parent key.
   */
  async pendingRecoverableLosses(scope,{after=null,limit=80}={}){
    assertScope(scope);
    const possible=[...ALL_SAINTS.slice(0,11).map(r17InternalConcept),'Athena Exclamation'];
    const r=await this.pool.query(`select e.id from sag_entries e
      where e.system_name=$1 and e.owner_id=$2 and e.mode=$3
        and e.shadow_epoch=$4 and e.concept_name = any($5::text[])
        and (e.concept_name like 'R17:%' or (e.concept_name='Athena Exclamation' and e.entry_config#>>'{athenaCapital,version}'='R45-ATHENA-CAPITAL-V1')) and e.execution_class='CAPITAL' and e.status='closed'
        and e.remaining_count=0 and e.pnl_cents<0 and e.archived=false
        and (e.mode<>'LIVE' or not exists(select 1 from sag_r44_live_exit_identity_values(e) x
          left join sag_r44_live_exit_identities m using(identity_kind,identity_value)
          where m.entry_id is distinct from e.id))
        and ($6::text is null or e.id > $6)
        and not exists (select 1 from sag_r17_golden_watches w
          where w.system_name=e.system_name and w.owner_id=e.owner_id
            and w.mode=e.mode and w.reset_epoch=e.shadow_epoch
            and w.parent_entry_id=e.id
            and (e.concept_name='Athena Exclamation' or w.saint=case when e.concept_name='R17:Aquarius' then 'Pisces' else 'Aquarius' end))
      order by e.id limit $7`,
      [scope.systemName,scope.ownerId,scope.mode,scope.resetEpoch,
        possible,after,Math.max(1,Math.min(80,limit))]);
    return (r.rows||[]).map(row=>String(row.id));
  }

  // One bounded page in the independent recovery-evidence lane. Existing
  // watches are included: pre-R46 loss proof may have been accepted before
  // every SELL receipt was preserved. No network work inside a transaction.
  async closedSaintEvidencePage(scope,{after=null,limit=24}={}){
    assertScope(scope);if(scope.mode!=='LIVE')return [];
    const r=await this.pool.query(`select * from sag_entries where system_name=$1 and owner_id=$2
      and mode='LIVE' and shadow_epoch=$3 and concept_name=any($4::text[])
      and execution_class='CAPITAL' and status='closed' and remaining_count=0 and pnl_cents<0 and archived=false
      and (concept_name<>'Athena Exclamation' or entry_config#>>'{athenaCapital,version}'='R45-ATHENA-CAPITAL-V1')
      and ($5::text is null or id>$5) order by id limit $6`,[scope.systemName,scope.ownerId,scope.resetEpoch,
        [...ALL_SAINTS.map(r17InternalConcept),'Athena Exclamation'],after,Math.max(1,Math.min(24,Number(limit)||24))]);
    return (r.rows||[]).map(this.entryMapper);
  }

  /** Bounded partial-claim recovery fences the abandoned owner, proves only
   * native RESERVED/no-intent attempts unsent, and retains all unattempted
   * siblings. Legacy pending orders and any durable dispatch intent stay
   * occupied and continue through independent broker reconciliation. */
  async reclaimAbandonedNoSeatClaims(scope,{minAgeMs=45000,limit=16,now=Date.now()}={}){
    assertScope(scope);
    if(!safeInt(minAgeMs,10000)||minAgeMs>300000||!safeInt(limit,1)||limit>32
      ||!safeInt(now,scope.resetEpoch))throw Error('r17_claim_recovery_bounds_invalid');
    return this.transaction(async c=>{
      await this.lockedSettings(c,scope);
      const selected=await c.query(`select w.* from sag_r17_golden_watches w
        where w.system_name=$1 and w.owner_id=$2 and w.mode=$3 and w.reset_epoch=$4
          and w.status='EXECUTING' and w.updated_at_ms<=$5
        order by w.updated_at_ms,w.authorization_id limit $6 for update of w skip locked`,
        [scope.systemName,scope.ownerId,scope.mode,scope.resetEpoch,now-minAgeMs,limit]);
      let recovered=0,consumed=0,provenNoSends=0;const reasons={};
      for(let row of selected.rows){
        try{({row}=await this.ensureLogicalSeats(c,row));}
        catch(error){if(error.message!=='r44_legacy_original_ceiling_unproven')throw error;
          reasons[error.message]=(reasons[error.message]||0)+1;continue;}
        provenNoSends+=await this.recoverUnsentReservations(c,row,scope,now);
        // A recorded dispatch intent is never converted to a local no-send,
        // even when the process died before it could retain an HTTP result.
        const finished=await this.finishClaimLocked(c,row,{now,minimumDelayMs:1500});
        if(finished.consumed)consumed++;else recovered++;
      }
      return {ok:true,recovered,consumed,provenNoSends,examined:selected.rows.length,reasons,
        reason:'r44_native_partial_claim_recovery'};
    });
  }

  /** Card edits may rebind the remaining seats of a WATCHING authorization.
   * Funded and possibly-submitted attempts retain their frozen economics. The same settings -> watch -> parent lock order as capital
   * admission fences a concurrent claim or owner edit. This bounded repair is
   * called in the background lifecycle lane, never before every quote read.
   */
  async revalidateUnseatedWatches(scope,{after=null,limit=40,now=Date.now()}={}){
    assertScope(scope);
    if((after!==null&&!idString(after))||!safeInt(limit,1)||limit>40
      ||!safeInt(now,scope.resetEpoch))throw new Error('r17_card_revalidation_bounds_invalid');
    return this.transaction(async c=>{
      const current=await this.lockedSettings(c,scope);
      const enabled=ALL_SAINTS.filter(saint=>current.goldenSaints[saint]?.enabled===true);
      if(!enabled.length)return {ok:true,examined:0,revalidated:0,skipped:0,reasons:{},
        nextCursor:null,morePossible:false,authorizationIds:[]};
      const fingerprints=Object.fromEntries(enabled.map(saint=>
        [saint,r17CardFingerprint(current.goldenSaints[saint])]));
      const candidates=await c.query(`select w.authorization_id from sag_r17_golden_watches w
        where w.system_name=$1 and w.owner_id=$2 and w.mode=$3 and w.reset_epoch=$4
          and w.status='WATCHING' and ($5::text is null or w.authorization_id>$5)
          and w.saint=any($6::text[])
          and w.card_fingerprint is distinct from ($7::jsonb->>w.saint)
        order by w.authorization_id limit $8`,
        [scope.systemName,scope.ownerId,scope.mode,scope.resetEpoch,after,enabled,
          JSON.stringify(fingerprints),limit]);
      // Keep skip-locked work visible to the cursor: a concurrent quote write
      // must not make a mismatched watch disappear for this card revision.
      // The preview and lock are both bounded; locked candidates are revisited
      // by the next ordinary background pass without holding up capital work.
      const rows=candidates.rows.length?await c.query(`select w.* from sag_r17_golden_watches w
        where w.authorization_id=any($1::text[]) and w.status='WATCHING'
        order by w.authorization_id for update of w skip locked`,
        [candidates.rows.map(row=>row.authorization_id)]):{rows:[]};
      const retryRequired=rows.rows.length<candidates.rows.length;
      const authorizationIds=[],reasons={},parentWatches=new Map();
      const skip=reason=>{reasons[reason]=Number(reasons[reason]||0)+1;};
      for(let row of rows.rows||[]){
        try{({row}=await this.ensureLogicalSeats(c,row));}
        catch(error){if(error.message!=='r44_legacy_original_ceiling_unproven')throw error;skip(error.message);continue;}
        const watch=normalizedRecord(row);
        if(!row.watch||!idString(row.authorization_id)||!idString(row.parent_entry_id)
          ||!ALL_SAINTS.includes(row.saint)||row.watch.version!==R17_VERSION
          ||row.watch.status!=='WATCHING'||Number(row.watch.revision)!==Number(row.revision)
          ||!validateR17Scope(row.watch.scope).ok||row.watch.authorizationId!==row.authorization_id
          ||row.watch.saint!==row.saint||row.watch.parentEntryId!==row.parent_entry_id
          ||row.watch.ticker!==row.ticker||row.watch.cardFingerprint!==row.card_fingerprint
          ||!strictSameScope(row.watch.scope,scope)||!safeInt(row.revision,1)
          ||row.authorization_id!==r17ScopedId('WATCH',scope,row.parent_entry_id,row.saint)){
          skip('r17_card_revalidation_watch_corrupt');continue;
        }
        const role=saintRole(watch.saint)?.role,card=current.goldenSaints[watch.saint];
        let authorizedWatch=null;
        if(role==='REGULAR'){
          if(!parentWatches.has(watch.parentEntryId)){
            // Both entry and proof are locked before reading authenticated
            // lineage; no financial field or proof is modified here.
            await c.query(`select e.id from sag_entries e join sag_shadow_stops_v3 p
              on p.parent_entry_id=e.id and p.system_name=e.system_name
                and p.owner_id=e.owner_id and p.mode=e.mode and p.reset_epoch=e.shadow_epoch
              where e.id=$1 and e.system_name=$2 and e.owner_id=$3 and e.mode=$4
                and e.shadow_epoch=$5 and e.archived=false for update of e,p`,
              [watch.parentEntryId,scope.systemName,scope.ownerId,scope.mode,scope.resetEpoch]);
            const auth=await this.athenaLossAuthorization(watch.parentEntryId,scope,c);
            const valid=validateAthenaStop({authorization:auth,scope,now});
            const fanout=valid.ok?fanoutAthenaLoss({verifiedStop:valid,cards:current.goldenSaints,now}):valid;
            parentWatches.set(watch.parentEntryId,fanout);
          }
          const result=parentWatches.get(watch.parentEntryId);
          if(!result.ok){skip(result.reason);continue;}
          authorizedWatch=result.watches.find(w=>w.saint===watch.saint);
        }else{
          const p=await c.query(`select * from sag_entries where id=$1 and system_name=$2
            and owner_id=$3 and mode=$4 and shadow_epoch=$5 and archived=false for update`,
            [watch.parentEntryId,scope.systemName,scope.ownerId,scope.mode,scope.resetEpoch]);
          const parent=p.rows?.[0]?this.entryMapper(p.rows[0]):null;
          const verified=verifyR17CapitalNetLoss({entry:parent,scope,now,
            expectedRole:role==='RECOVERY_1'?'REGULAR':'RECOVERY_1'});
          if(verified.ok&&parent.mode==='LIVE'&&!(await r44StoredExitIdentityOwnership(c,parent.id)).ok){
            await this.blockRecoveryParentConflict(c,row,now);
            skip('r17_recovery_parent_exit_identity_conflict');continue;
          }
          const result=verified.ok?authorizeNextRecovery({verifiedLoss:verified,card,now}):verified;
          if(!result.ok){skip(result.reason);continue;}
          authorizedWatch=result.watch;
        }
        const rebound=revalidateR17WatchCard({watch,authorizedWatch,card,now});
        if(!rebound.ok){skip(rebound.reason);continue;}
        const next={...rebound.watch,status:'WATCHING',revision:Number(row.revision)+1};
        const updated=await c.query(`update sag_r17_golden_watches w
          set card_fingerprint=$2,revision=$3,watch=$4::jsonb,updated_at_ms=$5
          where w.authorization_id=$1 and w.status='WATCHING' and w.revision=$6
            returning w.authorization_id`,[row.authorization_id,next.cardFingerprint,next.revision,
            JSON.stringify(next),now,Number(row.revision)]);
        if(updated.rowCount===1)authorizationIds.push(row.authorization_id);
        else skip('r17_card_revalidation_raced');
      }
      const examined=rows.rows?.length||0,morePossible=retryRequired||candidates.rows.length===limit;
      return {ok:true,examined,revalidated:authorizationIds.length,
        skipped:examined-authorizationIds.length,reasons,authorizationIds,morePossible,retryRequired,
        nextCursor:retryRequired?after:(morePossible?candidates.rows.at(-1).authorization_id:null)};
    });
  }

  async page(scope,{ticker=null,limit=100,after=null,enabledFingerprints=null}={}){
    assertScope(scope);
    // Optional per-card filtering happens in PostgreSQL, saving 10^5 reads of
    // disabled/fingerprint-mismatched historical WATCHING rows. No rows are
    // deleted; bounded remaining-seat revalidation repairs eligible mismatches
    // without weakening this reader's exact current-fingerprint fence.
    // Use strict parameterized text pairs rather than JSONB parameter coercion:
    // Node pg and alternative native drivers differ in JSON string encoding.
    if(enabledFingerprints!==null&&(typeof enabledFingerprints!=='object'
      ||Array.isArray(enabledFingerprints)))throw new Error('r17_page_fingerprint_map_invalid');
    const clauses=ALL_SAINTS.map((_,i)=>
      `(saint=$${9+2*i}::text and card_fingerprint=$${10+2*i}::text)`).join(' or ');
    const allowed=ALL_SAINTS.flatMap(saint=>[saint,enabledFingerprints?.[saint]||null]);
    const r=await this.pool.query(`select * from sag_r17_golden_watches
      where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
        and status='WATCHING' and ($5::text is null or ticker=$5)
        and ($6::text is null or authorization_id > $6)
        and ($8::boolean=false or (${clauses}))
      order by authorization_id limit $7`,
      [scope.systemName,scope.ownerId,scope.mode,scope.resetEpoch,ticker,after,
        Math.max(1,Math.min(500,limit)),enabledFingerprints!==null,...allowed]);
    return r.rows.map(normalizedRecord);
  }
  async tickerPage(scope,{after=null,limit=48,enabledFingerprints=null}={}){
    assertScope(scope);
    if(after!==null&&!idString(after))throw new Error('r17_ticker_cursor_invalid');
    if(enabledFingerprints!==null&&(typeof enabledFingerprints!=='object'
      ||Array.isArray(enabledFingerprints)))throw new Error('r17_page_fingerprint_map_invalid');
    const cap=Math.max(1,Math.min(48,Math.floor(Number(limit)||1)));
    const clauses=ALL_SAINTS.map((_,i)=>
      `(saint=$${8+2*i}::text and card_fingerprint=$${9+2*i}::text)`).join(' or ');
    const allowed=ALL_SAINTS.flatMap(saint=>[saint,enabledFingerprints?.[saint]||null]);
    // A loose index cursor skips every duplicate ticker rather than scanning
    // all watch rows for SELECT DISTINCT. Each step seeks the next ticker in
    // the existing scoped (status,ticker) index; at most cap+1 seeks execute.
    // The lookahead and recursion depth are bounded even with millions of
    // watches. Scope and current card fingerprints apply at every step.
    const r=await this.pool.query(`with recursive ticker_cohort(ticker,depth) as (
      (select ticker,1 from sag_r17_golden_watches
        where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
          and status='WATCHING' and ($5::text is null or ticker > $5)
          and ($7::boolean=false or (${clauses}))
        order by ticker limit 1)
      union all
      select next_ticker.ticker,prior.depth+1 from ticker_cohort prior
        cross join lateral (
          select ticker from sag_r17_golden_watches
          where system_name=$1 and owner_id=$2 and mode=$3 and reset_epoch=$4
            and status='WATCHING' and ticker > prior.ticker
            and ($7::boolean=false or (${clauses}))
          order by ticker limit 1
        ) next_ticker
      where prior.depth < $6
    ) select ticker from ticker_cohort order by ticker limit $6`,
      [scope.systemName,scope.ownerId,scope.mode,scope.resetEpoch,after,
        cap+1,enabledFingerprints!==null,...allowed]);
    const tickers=r.rows.slice(0,cap).map(row=>row.ticker);
    return {tickers,hasMore:r.rows.length>cap,
      nextCursor:r.rows.length>cap?tickers.at(-1):null};
  }
  async get(scope,authorizationId){
    assertScope(scope);
    const r=await this.pool.query(`select * from sag_r17_golden_watches
      where authorization_id=$1 and system_name=$2 and owner_id=$3 and mode=$4 and reset_epoch=$5`,
      [authorizationId,scope.systemName,scope.ownerId,scope.mode,scope.resetEpoch]);
    return normalizedRecord(r.rows?.[0]);
  }
  async persistObserved(watch,expectedRevision){
    const s=watch?.scope;assertScope(s);
    if(!idString(watch.authorizationId)||!safeInt(expectedRevision,1))throw new Error('r17_observation_revision_invalid');
    const next={...watch,revision:Number(expectedRevision)+1};
    const r=await this.pool.query(`update sag_r17_golden_watches set watch=$8::jsonb,
      revision=revision+1,updated_at_ms=$9 where authorization_id=$1
      and system_name=$2 and owner_id=$3 and mode=$4 and reset_epoch=$5
      and saint=$6 and parent_entry_id=$7 and revision=$10 and status='WATCHING'
      returning *`,[watch.authorizationId,s.systemName,s.ownerId,s.mode,s.resetEpoch,
        watch.saint,watch.parentEntryId,JSON.stringify(next),Date.now(),expectedRevision]);
    return normalizedRecord(r.rows?.[0]);
  }
  async claim(watch,expectedRevision,card,{admissionEvidence=null}={}){
    const s=watch?.scope;assertScope(s);
    if(!idString(watch.authorizationId)||!safeInt(expectedRevision,1)
      ||r17CardFingerprint(card)!==watch.cardFingerprint||card.enabled!==true)throw Error('r17_claim_invalid');
    if(admissionEvidence!==null&&(admissionEvidence.kind!=='LIVE_ADMISSION_RESTORED'
      ||!safeInt(admissionEvidence.generation,1)))throw Error('r44_admission_evidence_invalid');
    return this.transaction(async c=>{
      const current=await this.lockedSettings(c,s);
      if(r17CardFingerprint(current.goldenSaints?.[watch.saint])!==watch.cardFingerprint
        ||current.goldenSaints[watch.saint].enabled!==true||current.engineActive!==true
        ||s.mode==='LIVE'&&(current.liveArmed!==true||current.liveOwnerAuthorized!==true))throw Error('r17_card_changed');
      let saved=await this.lockWatch(c,s,watch.authorizationId);
      if(!saved||saved.status!=='WATCHING'||Number(saved.revision)!==Number(expectedRevision)
        ||saved.saint!==watch.saint||saved.parent_entry_id!==watch.parentEntryId
        ||saved.card_fingerprint!==watch.cardFingerprint||saved.ticker!==watch.ticker)throw Error('r17_watch_claim_changed');
      if(Number(saved.watch?.retryNotBeforeMs||0)>Date.now())throw Error('r44_retry_not_due');
      const logical=await this.ensureLogicalSeats(c,saved);saved=logical.row;
      const storedWatch=normalizedRecord(saved);
      if(s.mode==='LIVE'&&['RECOVERY_1','RECOVERY_2'].includes(saintRole(saved.saint)?.role)){
        const parent=await c.query(`select id from sag_entries where id=$1 and system_name=$2
          and owner_id=$3 and mode=$4 for update`,[saved.parent_entry_id,s.systemName,s.ownerId,s.mode]);
        if(parent.rowCount&&!(await r44StoredExitIdentityOwnership(c,saved.parent_entry_id)).ok)
          return this.blockRecoveryParentConflict(c,saved);
      }
      const maximum=Math.min(Number(saved.r44_maximum_seats),Number(current.goldenSaints[watch.saint].multiply));
      const plan=nativePlan(logical.rows,storedWatch,maximum,{admissionEvidence});
      if(!plan.length){
        if(!logical.rows.some(x=>eligibleLogicalStates.has(x.state)||x.state==='ATTEMPT_ACTIVE'))
          return (await this.finishClaimLocked(c,saved)).watch;
        throw Error('r44_no_available_logical_seat');
      }
      const revision=Number(saved.revision)+1;
      const next={...storedWatch,status:'EXECUTING',revision,r44ClaimRevision:revision,
        r44SeatPlan:plan,claimedAtMs:Date.now(),r44AdmissionEvidence:admissionEvidence||storedWatch.r44AdmissionEvidence||null};
      await c.query(`update sag_r17_golden_watches set status='EXECUTING',revision=$2,
        watch=$3::jsonb,updated_at_ms=$4 where authorization_id=$1`,
        [watch.authorizationId,revision,JSON.stringify(next),Date.now()]);
      return next;
    });
  }

  /** A single atomic admission. No WATCH or SQL client may create a capital
   * entry by inserting sag_entries directly. Both parent and settings are
   * re-locked in the same PostgreSQL transaction that reserves a seat.
   * The external broker never runs while holding a database transaction.
   */

  // Compare-and-swap a claimed watch onto a newer authenticated quote that
  // has already requalified. Status stays EXECUTING. Revision advances once.
  // Never invents a timestamp, revision, bid or ask.
  async refreshClaimedObservation(watch,expectedRevision,{quote=null}={}){
    const s=watch?.scope;assertScope(s);
    if(!idString(watch.authorizationId)||!safeInt(expectedRevision,1))throw new Error('r17_observation_revision_invalid');
    return this.transaction(async c=>{
      const current=await this.lockedSettings(c,s);
      const card=current.goldenSaints?.[watch.saint];
      if(card?.enabled!==true||r17CardFingerprint(card)!==watch.cardFingerprint||current.engineActive!==true
        ||(s.mode==='LIVE'&&(current.liveArmed!==true||current.liveOwnerAuthorized!==true)))
        throw Error('r17_card_changed');
      const row=await c.query(`select * from sag_r17_golden_watches
        where authorization_id=$1 and system_name=$2 and owner_id=$3 and mode=$4
        and reset_epoch=$5 for update`,
        [watch.authorizationId,s.systemName,s.ownerId,s.mode,s.resetEpoch]);
      const saved=row.rows?.[0];
      if(!saved||saved.status!=='EXECUTING'||Number(saved.revision)!==Number(expectedRevision)
        ||saved.saint!==watch.saint||saved.ticker!==watch.ticker
        ||saved.card_fingerprint!==watch.cardFingerprint||saved.parent_entry_id!==watch.parentEntryId
        ||saved.watch?.r44ClaimRevision!==watch.r44ClaimRevision)
        throw new Error('r17_watch_claim_changed');
      // R47.1: independently derive LINK observation state from the LOCKED
      // previous claim and exact source quote, not the caller's proposed trend.
      let observation=watch;
      if(card.linkEnabled===true){
        const locked=normalizedRecord(saved);
        const evaluated=r17RequalifyLinkedObservation({watch:locked,quote,card,
          now:Date.now(),liveEpoch:String(quote?.quoteObservation?.liveEpoch||'')});
        if(!evaluated.ok||!evaluated.changed||Number(evaluated.signal.lastQuoteAtMs)!==Number(watch.lastQuoteAtMs)
          ||Number(evaluated.signal.lastQuoteReceivedAtMs)!==Number(watch.lastQuoteReceivedAtMs)
          ||Number(evaluated.signal.lastQuoteRevision)!==Number(watch.lastQuoteRevision)
          ||evaluated.signal.lastQuoteEpoch!==watch.lastQuoteEpoch
          ||Number(evaluated.signal.lastBidCents)!==Number(watch.lastBidCents)
          ||Number(evaluated.signal.lastAskCents)!==Number(watch.lastAskCents))
          throw Error('r17_link_claim_observation_unverified');
        observation=evaluated.signal;
      }
      const next={...observation,status:'EXECUTING',revision:Number(expectedRevision)+1,
        r44ClaimRevision:saved.watch.r44ClaimRevision,r44SeatPlan:saved.watch.r44SeatPlan,
        r44LastNoSend:saved.watch.r44LastNoSend,r44MaximumSeats:Number(saved.r44_maximum_seats),
        r44NativeVersion:saved.watch.r44NativeVersion,r44AdmissionEvidence:saved.watch.r44AdmissionEvidence};
      await c.query(`update sag_r17_golden_watches set revision=$2,watch=$3::jsonb,
        updated_at_ms=$4 where authorization_id=$1`,
        [watch.authorizationId,next.revision,JSON.stringify(next),Date.now()]);
      return next;
    });
  }

  async previewSimLiquidity(scope,ticker,observation,opts={}){
    const out=await previewSimDepth(this.pool,scope,ticker,observation,opts);
    if(!out.ok||out.exec.filled>0)return out;
    // Observe an actual size change even when no modeled fill is possible.
    // A later size increase can then replenish the conservative overlay.
    return this.transaction(c=>observeSimDepth(c,scope,ticker,observation,opts));
  }
  async reserveSeat({scope,watch,expectedRevision,seat,attemptNo=0,entry,requiredCents,confirmReservation=null,simulatedExecution=null}={}){
    assertScope(scope);
    if(!watch||!entry||!safeInt(expectedRevision,1)||!safeInt(seat,1)||seat>20
      ||!safeInt(attemptNo)||attemptNo>R44_MAX_ATTEMPT_NO||(scope.mode==='SIMULATION'&&attemptNo!==0)
      ||!safeInt(watch.r44ClaimRevision,1)||!idString(watch.authorizationId)||!idString(entry.id)||!idString(entry.sourceTradeId)
      ||entry.conceptName!==r17InternalConcept(watch.saint)||entry.executionClass!=='CAPITAL'
      ||entry.entryConfig?.goldenSaintR17?.version!==R17_VERSION
      ||entry.entryConfig?.goldenSaintR17?.watchAuthorizationId!==watch.authorizationId
      ||entry.entryConfig?.goldenSaintR17?.parentEntryId!==watch.parentEntryId
      ||Number(entry.entryConfig?.goldenSaintR17?.seat)!==Number(seat)
      ||Number(entry.shadowEpoch)!==Number(scope.resetEpoch)
      ||entry.entryConfig?.goldenSaintR17?.continuityVersion!==R44_CONTINUITY_VERSION
      ||entry.entryConfig?.goldenSaintR17?.attemptNo!==attemptNo
      ||entry.entryConfig?.goldenSaintR17?.claimRevision!==watch.r44ClaimRevision
      ||entry.id!==r17ScopedId('ENTRY',scope,watch.parentEntryId,watch.saint,seat,attemptNo)
      ||entry.systemName!==scope.systemName||entry.ownerId!==scope.ownerId
      ||entry.mode!==scope.mode||entry.sourceTradeId!==watch.parentEntryId
      ||entry.ticker!==watch.ticker||entry.eventTicker!==watch.eventTicker
      ||entry.status!==(scope.mode==='LIVE'?'entry_pending':'open')
      ||Number(entry.count)<1||!Number.isSafeInteger(Number(entry.count))
      ||Number(entry.remainingCount)!==Number(entry.count)||Number(entry.entryPriceCents)<=0
      ||Number(entry.entryPriceCents)>=100||!Number.isFinite(requiredCents)||requiredCents<=0)
      throw new Error('r17_seat_insert_input_invalid');
    if(saintRole(watch.saint)?.role==='REGULAR'&&typeof confirmReservation!=='function')
      throw new Error('r17_regular_reservation_clock_confirmation_required');
    if(scope.mode==='SIMULATION'&&(entry.entryOrderId||entry.entryClientOrderId))throw new Error('r17_sim_has_broker_identity');
    if(scope.mode==='LIVE'&&(!idString(entry.entryClientOrderId)||entry.entryOrderId||Number(entry.entryFeeCents||0)!==0))
      throw new Error('r17_live_intent_identity_invalid');
    const target=Number(entry.entryConfig?.economicTarget?.netPerOriginalContractCents);
    const policy=capitalPolicyForEntry(entry),admission=policy?.admission;
    if(!policy||!admission||admission.count!==entry.count||!Array.isArray(admission.consumedLevels)
      ||admission.limitCents!==Number(watch.lastAskCents)||admission.plannedVwapCents!==entry.entryConfig?.finalEntryConfirmation?.averagePriceCents)
      throw new Error('r17_entry_economics_invalid');
    const count=Number(entry.count),limit=admission.limitCents,avg=admission.plannedVwapCents,levels=admission.consumedLevels;
    const fee=capitalAdmissionFee(policy,{count,limitCents:limit,fillPriceCents:avg,levels});
    const modelFee=capitalOrderFee(policy,{side:'BUY',count,priceCents:avg,levels});
    const max=maximumSettlementNetAdmission({entryPriceCents:limit,count,entryFeeCents:fee,minimumNetPerOriginalContractCents:target});
    if(!max.ok||Math.abs(requiredCents-(limit*count+fee))>1e-7||Math.abs(admission.feeCents-fee)>1e-7
      ||Math.abs(admission.requiredCents-requiredCents)>1e-7||Math.abs(admission.plannedFeeCents-modelFee)>1e-7
      ||(scope.mode==='SIMULATION'&&(entry.entryPriceCents!==avg||Math.abs(entry.entryFeeCents-modelFee)>1e-7))
      ||(scope.mode==='LIVE'&&(entry.entryPriceCents!==limit||Math.abs(Number(entry.entryConfig?.auroraPending?.preflight?.entryFeeCents)-fee)>1e-7)))
      throw new Error('r17_entry_economics_invalid');
    if(scope.mode==='SIMULATION'&&(!simulatedExecution?.executionEvidence||authorityHash(simulatedExecution.executionEvidence)!==entry.entryConfig.goldenSaintR17.finalBookHash))
      throw new Error('r17_sim_fill_evidence_invalid');
    return this.transaction(async c=>{
      const current=await this.lockedSettings(c,scope);
      const card=current.goldenSaints?.[watch.saint];
      if(!card||card.enabled!==true||r17CardFingerprint(card)!==watch.cardFingerprint
        ||current.engineActive!==true||(scope.mode==='LIVE'&&(current.liveArmed!==true||current.liveOwnerAuthorized!==true)))
        throw new Error('r17_current_card_or_mode_invalid');
      if(seat>Math.min(Number(card.multiply),Number(watch.r44MaximumSeats))
        ||Number(entry.entryConfig?.goldenSaintR17?.maximumSeats)!==Number(watch.r44MaximumSeats))
        throw new Error('r17_multiply_seat_changed');
      if(target!==card.minProfitNetPerOriginalContractCents||entry.entryConfig.auroraDamageControlPercent!==card.auroraDamageControlPercent)
        throw new Error('r17_entry_economics_invalid');
      const a=capitalAurora(policy,{entryPriceCents:scope.mode==='LIVE'?limit:avg,count,entryFeeCents:scope.mode==='LIVE'?fee:modelFee,
        damageControlPercent:card.auroraDamageControlPercent,calculatedAtMs:entry.entryConfig.aurora.calculatedAtMs,mode:scope.mode});
      if(!a.ok||authorityHash(a)!==authorityHash(entry.entryConfig.aurora))throw new Error('r17_aurora_economics_invalid');
      const wr=await c.query(`select * from sag_r17_golden_watches where authorization_id=$1
        and system_name=$2 and owner_id=$3 and mode=$4 and reset_epoch=$5 for update`,
        [watch.authorizationId,scope.systemName,scope.ownerId,scope.mode,scope.resetEpoch]);
      const stored=wr.rows?.[0];
      if(!stored||stored.status!=='EXECUTING'||Number(stored.revision)!==Number(expectedRevision)
        ||stored.saint!==watch.saint||stored.parent_entry_id!==watch.parentEntryId
        ||stored.card_fingerprint!==watch.cardFingerprint||stored.ticker!==entry.ticker
        ||Number(stored.watch?.lastQuoteAtMs)!==Number(watch.lastQuoteAtMs)
        ||stored.watch?.parentProofHash!==watch.parentProofHash
        ||stored.watch?.r44ClaimRevision!==watch.r44ClaimRevision
        ||Number(stored.r44_maximum_seats)!==Number(watch.r44MaximumSeats))
        throw new Error('r17_watch_changed_since_claim');
      // The SQL admission fence must independently prove strategy qualification
      // from the LOCKED persisted observation. It cannot trust a caller's
      // claim that an earlier loop applied the rebound or LINK rules.
      const storedWatch={...stored.watch,status:'EXECUTING',revision:Number(stored.revision),
        authorizationId:stored.authorization_id,saint:stored.saint};
      const lastObservedQuote=r17PersistedObservationQuote(storedWatch);
      const eligible=r17QualifiedObservationEvidence({watch:storedWatch,card,
        quote:lastObservedQuote,now:Date.now()});
      const stamped=entry.entryConfig?.goldenSaintR17?.signalEligibility;
      if(!eligible.ok||JSON.stringify(eligible.evidence)!==JSON.stringify(stamped)
        ||Number(entry.entryConfig?.finalEntryConfirmation?.quoteAtMs)!==Number(storedWatch.lastQuoteAtMs)
        ||Number(entry.entryConfig?.finalEntryConfirmation?.bidCents)!==Number(storedWatch.lastBidCents)
        ||Number(entry.entryConfig?.finalEntryConfirmation?.askCents)!==Number(storedWatch.lastAskCents))
        throw new Error('r17_native_signal_qualification_unverified');
      const role=saintRole(watch.saint)?.role;
      if(role==='REGULAR'){
        const auth=await this.athenaLossAuthorization(watch.parentEntryId,scope,c);
        const valid=validateAthenaStop({authorization:auth,scope});
        if(!valid.ok||valid.proofHash!==watch.parentProofHash
          ||valid.ticker!==entry.ticker||valid.eventTicker!==entry.eventTicker)
          throw new Error('r17_athena_parent_changed');
      }else{
        const p=await c.query(`select * from sag_entries where id=$1 and system_name=$2
          and owner_id=$3 and mode=$4 and archived=false for update`,
          [watch.parentEntryId,scope.systemName,scope.ownerId,scope.mode]);
        const parent=p.rows?.[0]?this.entryMapper(p.rows[0]):null;
        const verified=verifyR17CapitalNetLoss({entry:parent,scope,
          expectedRole:role==='RECOVERY_1'?'REGULAR':'RECOVERY_1'});
        if(!verified.ok)throw new Error(verified.reason);
        const authorized=authorizeNextRecovery({verifiedLoss:verified,card});
        if(!authorized.ok||authorized.watch.authorizationId!==watch.authorizationId
          ||authorized.watch.parentProofHash!==watch.parentProofHash
          ||authorized.watch.parentOriginalEntryPriceCents!==Number(storedWatch.parentOriginalEntryPriceCents)
          ||verified.ticker!==entry.ticker||verified.eventTicker!==entry.eventTicker
          ||verified.regularRootId!==entry.entryConfig?.goldenSaintR17?.regularRootId
          ||verified.regularRootId!==storedWatch.regularRootId)
          throw new Error('r17_recovery_parent_changed');
        if(parent.mode==='LIVE'&&!(await r44StoredExitIdentityOwnership(c,parent.id)).ok)
          throw new Error('r17_recovery_parent_exit_identity_conflict');
      }
      // Receipt writers already own entry rows. Lock the current predecessor
      // before attempt/logical locks to avoid entry→attempt trigger inversion.
      await c.query(`select e.id from sag_entries e join sag_r44_logical_seats l
        on l.current_entry_id=e.id where l.authorization_id=$1 and l.seat=$2 order by e.id for update of e`,
        [watch.authorizationId,seat]);
      const prior=await c.query(`select a.* from sag_r17_golden_seats a
        where a.authorization_id=$1 and a.seat=$2 order by a.attempt_no desc limit 1 for update`,
        [watch.authorizationId,seat]);
      const logical=await c.query(`select * from sag_r44_logical_seats
        where authorization_id=$1 and seat=$2 for update`,[watch.authorizationId,seat]);
      const logicalSeat=logical.rows[0],last=prior.rows[0];
      const allowed=nativePlan(logical.rows,storedWatch,Math.min(Number(card.multiply),Number(stored.r44_maximum_seats)));
      if(!allowed.some(x=>x.seat===seat&&x.attemptNo===attemptNo)
        ||!stored.watch.r44SeatPlan?.some(x=>x.seat===seat&&x.attemptNo===attemptNo)
        ||(last&&(Number(last.attempt_no)!==attemptNo-1||last.state!=='DENIED_NO_SEND'
          ||last.retryable_no_send!==true||!r44PositiveNoSend(last.no_send_proof,attemptIdentity(last))))
        ||(!last&&attemptNo!==0)||logicalSeat?.receipt_conflict)throw Error('r17_seat_already_reserved');
      const activeCount=await c.query(`select count(*)::int as active from sag_entries
        where system_name=$1 and owner_id=$2 and mode=$3 and archived=false
          and execution_class='CAPITAL'
          and status in ('open','entry_pending','exit_pending','pending_recovery')`,
        [scope.systemName,scope.ownerId,scope.mode]);
      if(Number(activeCount.rows?.[0]?.active||0)>=Number(current.maxPositions))
        throw new Error('r17_max_positions_reached');
      if(scope.mode==='SIMULATION'){
        const cash=await this.simCashCalculator(scope.systemName,{
          simFeeCents:Number(current.simFeeCents||0),ownerId:scope.ownerId,
          realizedSinceMs:Number(current.resetTimestampMs||0)},c);
        const available=Number(current.startingCapitalCents)+Number(cash.realizedCents)-Number(cash.reservedCents);
        if(!Number.isFinite(available)||available+1e-7<requiredCents)
          throw new Error('r17_sim_available_cash_insufficient');
      }
      const confirm=phase=>{
        // Parent/capacity/cash checks and both writes await native SQL after
        // the first eligibility proof. Apply the SAME five-second quote and
        // executable-book limits again at each final transaction boundary,
        // for every Saint. A still-fresh ten-second sporting clock cannot
        // turn an expired five-second market observation into a SIM fill.
        const now=Date.now();
        const currentSignal=r17QualifiedObservationEvidence({watch:storedWatch,card,
          quote:lastObservedQuote,now});
        if(!currentSignal.ok||JSON.stringify(currentSignal.evidence)!==JSON.stringify(stamped))
          throw new Error('r17_native_signal_qualification_expired');
        const bookAt=Number(entry.entryConfig?.finalEntryConfirmation?.verifiedBookAtMs);
        if(!Number.isSafeInteger(bookAt)||bookAt<=0||bookAt>now+2000||now-bookAt>5000
          ||bookAt!==Number(entry.entryConfig?.goldenSaintR17?.finalBookObservedAtMs))
          throw new Error('r17_native_executable_book_expired');
        if(confirmReservation===null)return;
        if(typeof confirmReservation!=='function')throw new Error('r17_reservation_confirmation_invalid');
        const decision=confirmReservation({settings:current,phase});
        if(decision&&typeof decision.then==='function')throw new Error('r17_reservation_confirmation_must_be_synchronous');
        if(decision?.ok!==true)throw new Error(String(decision?.reason||'r17_reservation_confirmation_denied'));
      };
      // Recheck with the LOCKED owner card after lock/cash/proof waits, then
      // after the awaited writes so a closing window rolls back the entire
      // transaction before COMMIT is requested. No network work in this hook.
      confirm('before_write');
      if(scope.mode==='SIMULATION'){
        const observation=simLiquidityObservation({book:simulatedExecution.executionEvidence.book,side:'BUY',
          limitCents:limit,requestedCount:count,observedAtMs:simulatedExecution.verifiedBookAtMs});
        const expected={filled:count,avgCents:avg,consumedLevels:levels};
        await consumeSimDepth(c,scope,entry.ticker,observation,expected,{wholeContracts:true});
      }
      await this.entryWriter(entry,c);
      await c.query(`insert into sag_r17_golden_seats
        (authorization_id,seat,entry_id,client_order_id,state,updated_at_ms,attempt_no,claim_revision)
        values($1,$2,$3,$4,$5,$6,$7,$8)`,[watch.authorizationId,seat,entry.id,
        entry.entryClientOrderId||null,scope.mode==='LIVE'?'RESERVED':'FUNDED',Date.now(),attemptNo,watch.r44ClaimRevision]);
      await c.query(`update sag_r44_logical_seats set state=$3,current_attempt_no=$4,current_entry_id=$5,
        revision=revision+1,retry_not_before_ms=0,deferred_evidence=null,terminal_reason=null,updated_at_ms=$6
        where authorization_id=$1 and seat=$2`,[watch.authorizationId,seat,scope.mode==='LIVE'?'ATTEMPT_ACTIVE':'FUNDED',
          attemptNo,entry.id,Date.now()]);
      confirm('before_commit');
      return {ok:true,entryId:entry.id,watchAuthorizationId:watch.authorizationId,seat,attemptNo};
    });
  }

  /** Native completion and no-send transition helpers; no broker runs here. */
  async applyNoSendLocked(c,row,entry,attempt,receipt,now=Date.now()){
    const stamp=entry?.entry_config?.goldenSaintR17,identity=attemptIdentity(attempt);
    if(!r44PositiveNoSend(receipt,identity)||!entry||entry.status!=='entry_pending'
      ||entry.entry_order_id||entry.entry_client_order_id!==attempt.client_order_id
      ||entry.entry_config?.entryFillProof?.authoritative===true||Number(attempt.submission_count)!==0
      ||attempt.receipt_conflict||!['RESERVED','PENDING_BROKER'].includes(attempt.state)
      ||(attempt.dispatch_intent_at_ms!==null&&receipt?.transportEvidence?.dispatchToken!==attempt.dispatch_token)
      ||(attempt.dispatch_intent_at_ms===null&&receipt?.transportEvidence?.dispatchToken!=null)
      ||entry.execution_class!=='CAPITAL'||entry.concept_name!==r17InternalConcept(row.saint)
      ||stamp?.version!==R17_VERSION||stamp?.continuityVersion!==R44_CONTINUITY_VERSION
      ||stamp?.watchAuthorizationId!==row.authorization_id||stamp?.seat!==Number(attempt.seat)
      ||stamp?.attemptNo!==Number(attempt.attempt_no)||stamp?.claimRevision!==Number(attempt.claim_revision))
      throw Error('r17_local_no_send_intent_changed');
    const logicalState=await c.query(`select * from sag_r44_logical_seats
      where authorization_id=$1 and seat=$2 for update`,[row.authorization_id,Number(attempt.seat)]);
    const logicalSeat=logicalState.rows[0];
    if(!logicalSeat||logicalSeat.current_entry_id!==entry.id)throw Error('r44_logical_attempt_changed');
    const reason=r44NoSendReason(receipt.localRejectionReason),attemptNo=Number(attempt.attempt_no);
    const retired=['BLOCKED','EXPIRED'].includes(row.status);
    const retry=r44RetryableNoSend(reason,attemptNo)&&!logicalSeat.receipt_conflict&&!retired,retryAt=retry?now+r44RetryDelay(attemptNo):0;
    const gate=retry&&attemptNo%(R44_RETRY_BURST+1)===R44_RETRY_BURST?observationToken(row.watch):null;
    const evidence={version:R44_CONTINUITY_VERSION,...identity,reason,observedAtMs:now,retryable:retry,receipt};
    const updated=await c.query(`update sag_entries set status='rejected',remaining_count=0,
      close_reason='live_entry_not_dispatched',updated_at_ms=$2,
      entry_config=entry_config||jsonb_build_object('r44ProvenNoSend',$3::jsonb)
      where id=$1 and status='entry_pending' and entry_order_id is null returning id`,
      [entry.id,now,JSON.stringify(evidence)]);
    if(updated.rowCount!==1)throw Error('r17_no_send_entry_commit_changed');
    await c.query(`update sag_r17_golden_seats set state='DENIED_NO_SEND',updated_at_ms=$2,
      retryable_no_send=$3,no_send_reason=$4,no_send_proof=$5::jsonb where entry_id=$1`,
      [entry.id,now,retry,reason,JSON.stringify(receipt)]);
    const logical=await c.query(`update sag_r44_logical_seats set state=$3,revision=revision+1,
      retry_not_before_ms=$4,deferred_evidence=$5::jsonb,terminal_reason=$6,updated_at_ms=$7
      where authorization_id=$1 and seat=$2 and current_entry_id=$8 returning seat`,
      [row.authorization_id,Number(attempt.seat),logicalSeat.receipt_conflict?logicalSeat.state:retry?'DEFERRED':'TERMINALLY_INELIGIBLE',retryAt,
        gate?JSON.stringify(gate):null,logicalSeat.receipt_conflict?'r44_receipt_conflict':retired?'r44_authorization_terminal':retry?null:'r44_attempt_identity_space_exhausted',now,entry.id]);
    if(logical.rowCount!==1)throw Error('r44_logical_attempt_changed');
    return {retry,reason,retryNotBeforeMs:retryAt||null};
  }
  async recoverUnsentReservations(c,row,scope,now=Date.now()){
    // Only the new RESERVED phase proves the native pre-dispatch fence was
    // never crossed. Legacy PENDING_BROKER rows are deliberately excluded.
    const records=await c.query(`select e.* from sag_entries e join sag_r17_golden_seats a on a.entry_id=e.id
      where a.authorization_id=$1 and a.state='RESERVED' and a.dispatch_intent_at_ms is null
        and a.claim_revision=$2 and a.submission_count=0 and not a.receipt_conflict
        and e.system_name=$3 and e.owner_id=$4 and e.mode='LIVE' and e.shadow_epoch=$5
      order by e.id for update of e`,[row.authorization_id,row.watch?.r44ClaimRevision??null,
        scope.systemName,scope.ownerId,scope.resetEpoch]);
    let released=0;
    for(const entry of records.rows){
      const locked=await c.query(`select * from sag_r17_golden_seats where entry_id=$1 for update`,[entry.id]);
      const attempt=locked.rows[0];
      if(attempt.state!=='RESERVED'||attempt.dispatch_intent_at_ms!==null)continue;
      const receipt=r44LocalNoSendReceipt(attemptIdentity(attempt),'r44_native_dispatch_intent_absent',
        {source:'NATIVE_DISPATCH_RECOVERY',phase:'DURABLE_INTENT_ABSENT'});
      await this.applyNoSendLocked(c,row,entry,attempt,receipt,now);released++;
    }
    return released;
  }
  async finishClaimLocked(c,row,{now=Date.now(),minimumDelayMs=0}={}){
    const logical=await c.query(`select * from sag_r44_logical_seats
      where authorization_id=$1 order by seat for update`,[row.authorization_id]);
    const maximum=Number(row.r44_maximum_seats);
    if(!originalCeiling(maximum)||logical.rows.length!==maximum)throw Error('r44_logical_completion_unproven');
    const remaining=logical.rows.filter(x=>eligibleLogicalStates.has(x.state)&&!x.receipt_conflict);
    // An unresolved RESERVED phase is not a completed authorization. The
    // owner/reclaimer normally proves it unsent before reaching this helper.
    const reserved=logical.rows.filter(x=>x.state==='ATTEMPT_ACTIVE');
    const consumed=remaining.length===0&&reserved.length===0;
    const effective=Math.min(maximum,Number(row.watch?.cardSnapshot?.multiply||maximum));
    const wakeable=remaining.filter(x=>Number(x.seat)<=effective&&meaningfulEvidence(row.watch,x.deferred_evidence));
    const due=wakeable.length?Math.max(now+minimumDelayMs,Math.min(...wakeable.map(x=>Number(x.retry_not_before_ms||0)))):null;
    const revision=Number(row.revision)+1,status=consumed?'CONSUMED':'WATCHING';
    const next={...normalizedRecord(row),status,revision,claimedAtMs:0,r44SeatPlan:[],
      retryNotBeforeMs:due||0,r44RemainingEligible:remaining.length,r44UnresolvedReserved:reserved.length};
    await c.query(`update sag_r17_golden_watches set status=$2,revision=$3,watch=$4::jsonb,
      updated_at_ms=$5 where authorization_id=$1`,[row.authorization_id,status,revision,JSON.stringify(next),now]);
    return {ok:true,consumed,remainingEligible:remaining.length,unresolvedReserved:reserved.length,
      retryScheduled:!consumed&&due!==null,retryNotBeforeMs:due,watch:next,
      reason:consumed?'r44_all_logical_seats_occupied_or_terminal':'r44_remaining_logical_seats_retained'};
  }
  async releaseClaimNoSend(scope,authorizationId,revision){
    return this.closeWatch(scope,authorizationId,revision);
  }
  async readLiveIntent(scope,entryId,c=this.pool){
    const q=await c.query(`select e.*,w.watch,w.status as watch_status,w.revision as watch_revision,
      w.r44_maximum_seats,x.state as seat_state,x.seat as claimed_seat,x.attempt_no,x.claim_revision,
      x.dispatch_intent_at_ms,x.dispatch_token,x.submission_count,x.receipt_conflict,
      x.client_order_id as reserved_client,l.current_entry_id,l.state as logical_state,
      l.receipt_conflict as logical_conflict,s.value as settings
      from sag_entries e join sag_r17_golden_seats x on x.entry_id=e.id
      join sag_r17_golden_watches w on w.authorization_id=x.authorization_id
      join sag_r44_logical_seats l on l.authorization_id=x.authorization_id and l.seat=x.seat
      join sag_settings s on s.key='runtime'
      where e.id=$1 and e.system_name=$2 and e.owner_id=$3 and e.mode='LIVE'
        and w.system_name=$2 and w.owner_id=$3 and w.mode='LIVE' and w.reset_epoch=$4`,
      [entryId,scope.systemName,scope.ownerId,scope.resetEpoch]);
    const raw=q.rows[0];if(!raw)return {ok:false,reason:'r17_live_intent_missing'};
    const settings=raw.settings||{},cfg=raw.entry_config?.goldenSaintR17;
    const card=normalizeGoldenSaintCards(settings,settings.goldenSaints)[raw.watch?.saint];
    if(settings.mode!=='LIVE'||settings.liveArmed!==true||settings.liveOwnerAuthorized!==true
      ||settings.engineActive!==true||Number(settings.resetTimestampMs)!==scope.resetEpoch
      ||settings.ownerId!==scope.ownerId||settings.systemName!==scope.systemName
      ||!card||card.enabled!==true||r17CardFingerprint(card)!==raw.watch?.cardFingerprint
      ||raw.watch_status!=='EXECUTING'||!['RESERVED','PENDING_BROKER'].includes(raw.seat_state)
      ||!['ATTEMPT_ACTIVE','POSSIBLY_SUBMITTED'].includes(raw.logical_state)
      ||raw.current_entry_id!==entryId||raw.receipt_conflict||raw.logical_conflict
      ||Number(raw.claimed_seat)!==Number(cfg?.seat)||raw.status!=='entry_pending'
      ||cfg?.maximumSeats!==Number(raw.r44_maximum_seats)||Number(cfg?.seat)>Math.min(card.multiply,Number(raw.r44_maximum_seats))
      ||cfg?.continuityVersion!==R44_CONTINUITY_VERSION||cfg?.attemptNo!==Number(raw.attempt_no)
      ||cfg?.claimRevision!==Number(raw.claim_revision)||cfg?.claimRevision!==raw.watch?.r44ClaimRevision
      ||Number(raw.shadow_epoch)!==scope.resetEpoch||raw.archived===true
      ||raw.entry_order_id||!idString(raw.entry_client_order_id)||raw.entry_client_order_id!==raw.reserved_client
      ||raw.entry_config?.entryFillProof?.authoritative===true||raw.execution_class!=='CAPITAL'
      ||raw.concept_name!==r17InternalConcept(raw.watch?.saint)||cfg?.version!==R17_VERSION
      ||cfg?.watchAuthorizationId!==raw.watch?.authorizationId||cfg?.parentEntryId!==raw.watch?.parentEntryId
      ||entryId!==r17ScopedId('ENTRY',scope,raw.watch.parentEntryId,raw.watch.saint,Number(raw.claimed_seat),Number(raw.attempt_no))
      ||!Number.isSafeInteger(Number(raw.entry_config?.brokerRouting?.exchangeIndex))
      ||Number(raw.entry_config.brokerRouting.exchangeIndex)<0)return {ok:false,reason:'r17_live_intent_drift'};
    return {ok:true,reason:'r17_live_intent_current',entryId,claimRevision:Number(raw.claim_revision),
      dispatchIntentRecorded:raw.dispatch_intent_at_ms!==null,dispatchToken:raw.dispatch_token||null};
  }
  async verifyLiveIntent(scope,entryId){
    assertScope(scope);
    if(scope.mode!=='LIVE'||!idString(entryId))return {ok:false,reason:'r17_live_scope_or_id_invalid'};
    return this.readLiveIntent(scope,entryId);
  }
  async lockAttemptContext(c,scope,entryId,{allReservedEntries=false}={}){
    const located=await c.query(`select a.authorization_id from sag_r17_golden_seats a
      join sag_r17_golden_watches w using(authorization_id) where a.entry_id=$1
      and w.system_name=$2 and w.owner_id=$3 and w.mode=$4 and w.reset_epoch=$5`,
      [entryId,scope.systemName,scope.ownerId,scope.mode,scope.resetEpoch]);
    if(!located.rows[0])throw Error('r44_attempt_not_found');
    const row=await this.lockWatch(c,scope,located.rows[0].authorization_id);
    if(allReservedEntries)await c.query(`select e.id from sag_entries e join sag_r17_golden_seats a on a.entry_id=e.id
      where a.authorization_id=$1 and (a.entry_id=$2 or (a.state='RESERVED' and a.claim_revision=$3))
      order by e.id for update of e`,[row.authorization_id,entryId,row.watch?.r44ClaimRevision??null]);
    const e=await c.query(`select * from sag_entries where id=$1 and system_name=$2 and owner_id=$3
      and mode=$4 and shadow_epoch=$5 and archived=false for update`,
      [entryId,scope.systemName,scope.ownerId,scope.mode,scope.resetEpoch]);
    const a=await c.query(`select * from sag_r17_golden_seats where entry_id=$1 for update`,[entryId]);
    if(!row||!e.rows[0]||!a.rows[0])throw Error('r44_attempt_context_missing');
    return {row,entry:e.rows[0],attempt:a.rows[0]};
  }
  async beginDispatch(scope,entryId,claimRevision){
    assertScope(scope);
    if(scope.mode!=='LIVE'||!idString(entryId)||!safeInt(claimRevision,1))return {ok:false,reason:'r44_dispatch_identity_invalid'};
    return this.transaction(async c=>{
      await this.lockedSettings(c,scope);
      const {row,attempt}=await this.lockAttemptContext(c,scope,entryId);
      if(attempt.dispatch_intent_at_ms!==null)return {ok:false,dispatchIntentRecorded:true,reason:'r44_dispatch_intent_already_recorded'};
      if(row.status!=='EXECUTING'||row.watch?.r44ClaimRevision!==Number(claimRevision)
        ||Number(attempt.claim_revision)!==Number(claimRevision)||attempt.state!=='RESERVED')
        return {ok:false,reason:'r44_dispatch_claim_fenced'};
      const current=await this.readLiveIntent(scope,entryId,c);if(!current.ok)return current;
      const dispatchToken=randomUUID(),at=Date.now();
      const updated=await c.query(`update sag_r17_golden_seats set state='PENDING_BROKER',
        dispatch_intent_at_ms=$2,dispatch_token=$3,updated_at_ms=$2 where entry_id=$1
        and state='RESERVED' and dispatch_intent_at_ms is null returning entry_id`,[entryId,at,dispatchToken]);
      if(updated.rowCount!==1)throw Error('r44_dispatch_intent_raced');
      const logical=await c.query(`update sag_r44_logical_seats set state='POSSIBLY_SUBMITTED',
        revision=revision+1,updated_at_ms=$3 where authorization_id=$1 and seat=$2
        and current_entry_id=$4 and state='ATTEMPT_ACTIVE' and not receipt_conflict returning seat`,
        [row.authorization_id,Number(attempt.seat),at,entryId]);
      if(logical.rowCount!==1)throw Error('r44_dispatch_logical_fenced');
      return {ok:true,dispatchToken,dispatchIntentRecorded:true,reason:'r44_dispatch_intent_committed'};
    });
  }
  async recordTransportDisposition(scope,entryId,receipt){
    assertScope(scope);
    if(scope.mode!=='LIVE'||!idString(entryId))throw Error('r44_transport_scope_invalid');
    return this.transaction(async c=>{
      const {row,entry,attempt}=await this.lockAttemptContext(c,scope,entryId);
      if(r44PositiveNoSend(receipt,attemptIdentity(attempt)))return {ok:false,reason:'r44_local_no_send_requires_atomic_finalization'};
      if(['FUNDED','BROKER_UNFILLED','RECEIPT_CONFLICT','DENIED_NO_SEND'].includes(attempt.state))
        return {ok:true,changed:false,reason:'r44_transport_terminal_state_preserved'};
      const prior=receipt?.priorAttemptsSubmitted;
      // An ambiguous guard verdict is not proof that a native dispatch
      // fence was crossed. Preserve the RESERVED phase only when this exact
      // invocation explicitly reports zero submissions, PostgreSQL still
      // proves no intent, and no receipt contradicts that fact. The ordinary
      // owner/reclaimer can then produce its native no-intent proof atomically.
      const noBrokerReceipt=!entry.entry_order_id&&!entry.entry_config?.entryFillProof?.authoritative
        &&!receipt?.orderId&&!receipt?.order&&receipt?.authoritative!==true
        &&!receipt?.raw?.order&&!receipt?.raw?.order_id&&!receipt?.raw?.fill_count_fp
        &&!receipt?.raw?.fill_count&&Number(receipt?.fillCount||0)===0&&Number(receipt?.httpStatus||0)===0;
      if(row.r44_continuity_version===NATIVE_VERSION&&attempt.state==='RESERVED'
        &&attempt.dispatch_intent_at_ms===null&&Number(attempt.submission_count)===0
        &&!attempt.receipt_conflict&&prior===0&&noBrokerReceipt)
        return {ok:true,changed:false,nativeUnsent:true,submissionsRecorded:0,reason:'r44_native_no_dispatch_intent_preserved'};
      const submitted=Number.isSafeInteger(prior)&&prior>0?Math.min(prior,2147483647):
        receipt?.clientOrderId===attempt.client_order_id&&idString(receipt?.orderId)?1:0;
      await c.query(`update sag_r17_golden_seats set state='UNCERTAIN',submission_count=greatest(submission_count,$2),
        updated_at_ms=$3 where entry_id=$1`,[entryId,submitted,Date.now()]);
      await c.query(`update sag_r44_logical_seats set state='POSSIBLY_SUBMITTED',revision=revision+1,
        updated_at_ms=$3 where authorization_id=$1 and seat=$2 and current_entry_id=$4 and not receipt_conflict`,
        [row.authorization_id,Number(attempt.seat),Date.now(),entry.id]);
      return {ok:true,changed:true,submissionsRecorded:Math.max(Number(attempt.submission_count),submitted),
        reason:'r44_transport_attempt_occupied'};
    });
  }
  async finalizeProvenNoSend(scope,entryId,receipt){
    assertScope(scope);
    if(scope.mode!=='LIVE'||!idString(entryId))throw Error('r17_no_send_scope_invalid');
    return this.transaction(async c=>{
      const {row,entry,attempt}=await this.lockAttemptContext(c,scope,entryId,{allReservedEntries:true});
      if(row.r44_continuity_version!==NATIVE_VERSION)throw Error('r44_no_send_native_provenance_missing');
      const finalized=await this.applyNoSendLocked(c,row,entry,attempt,receipt);
      // A late valid disposition releases only its own financial reservation.
      // It cannot release or replace a newer execution owner's fencing token.
      if(row.status==='EXECUTING'&&row.watch?.r44ClaimRevision!==Number(attempt.claim_revision)
        ||['BLOCKED','EXPIRED'].includes(row.status))
        return {ok:true,...finalized,consumed:false,remainingEligible:null,
          retryScheduled:false,staleClaim:true,reason:'r44_no_send_recorded_newer_claim_or_terminal_watch_preserved'};
      if(row.status==='EXECUTING')await this.recoverUnsentReservations(c,row,scope);
      // A late exact invocation receipt may disprove an R44-native occupied
      // completion after lease recovery. This is never applied to legacy
      // CONSUMED rows, which lack the native protocol/ceiling provenance.
      return {...await this.finishClaimLocked(c,row),noSendReason:finalized.reason,
        reopenedNativeCompletion:row.status==='CONSUMED'};
    });
  }
  async closeWatch(scope,authorizationId,revision){
    assertScope(scope);
    if(!idString(authorizationId)||!safeInt(revision,1))throw Error('r44_watch_close_revision_invalid');
    return this.transaction(async c=>{
      let row=await this.lockWatch(c,scope,authorizationId);
      if(!row||row.status!=='EXECUTING'||Number(row.revision)!==Number(revision))
        return {ok:false,consumed:row?.status==='CONSUMED',reason:'r44_finish_claim_fenced'};
      ({row}=await this.ensureLogicalSeats(c,row));
      await this.recoverUnsentReservations(c,row,scope);
      return this.finishClaimLocked(c,row,{minimumDelayMs:1500});
    });
  }

  /** Broker-proven terminal market has no executable new-entry path.
   * This is a durable WATCHING -> BLOCKED transition only. It never modifies
   * any funded/possibly-sent seat and never removes recovery loss evidence.
   * The caller must supply fresh, same-ticker final/settled broker evidence.
   */
  async retireTerminalWatches(scope,{ticker,proof,limit=40}={}){
    assertScope(scope);
    if(!idString(ticker)||proof?.ticker!==ticker
      ||!['settled','finalized'].includes(proof?.status)
      ||!['yes','no'].includes(String(proof?.result||'').toLowerCase())
      ||!['REST','BROKER_REST','WS','WS_TICKER','WS_BOOK','LIFECYCLE'].includes(proof?.source)
      ||!safeInt(proof?.observedAtMs,1)||Number(proof.observedAtMs)>Date.now()+3000)
      throw new Error('r17_terminal_market_proof_invalid');
    const cap=Math.min(40,Math.max(1,Math.trunc(Number(limit)||40)));
    return this.transaction(async c=>{
      const selected=await c.query(`select w.authorization_id,w.revision,w.watch
        from sag_r17_golden_watches w
        where w.system_name=$1 and w.owner_id=$2 and w.mode=$3
          and w.reset_epoch=$4 and w.ticker=$5 and w.status='WATCHING'
        order by w.authorization_id limit $6 for update of w skip locked`,
        [scope.systemName,scope.ownerId,scope.mode,scope.resetEpoch,ticker,cap]);
      let retired=0;
      for(const row of selected.rows||[]){
        if(row.watch?.ticker!==ticker||row.watch?.authorizationId!==row.authorization_id
          ||!safeInt(row.revision,1))throw new Error('r17_terminal_watch_corrupt');
        await c.query(`update sag_r44_logical_seats set state='TERMINALLY_INELIGIBLE',terminal_reason='broker_terminal_market',
          revision=revision+1,updated_at_ms=$2 where authorization_id=$1 and state in ('UNATTEMPTED','READY','DEFERRED')`,
          [row.authorization_id,Date.now()]);
        const watch={...row.watch,status:'BLOCKED',revision:Number(row.revision)+1,
          terminalMarketProof:{...proof},updatedAtMs:Date.now()};
        const updated=await c.query(`update sag_r17_golden_watches w
          set status='BLOCKED',revision=$2,watch=$3::jsonb,updated_at_ms=$4
          where w.authorization_id=$1 and w.revision=$5 and w.status='WATCHING'
          returning w.authorization_id`,[row.authorization_id,watch.revision,
            JSON.stringify(watch),watch.updatedAtMs,Number(row.revision)]);
        retired+=Number(updated.rowCount||0);
      }
      return {ok:true,retired,examined:selected.rows?.length||0,
        morePossible:(selected.rows?.length||0)===cap,reason:'r17_broker_terminal_watch_retired'};
    });
  }

  /** Bounded audit repair of seat metadata from the exact authenticated
   * ledger receipt. Financial fields, order identities, and authorization
   * status are untouched, including historical CONSUMED authorizations. */
  async repairAuthenticatedReceiptSeats(scope,{after=null,limit=40}={}){
    assertScope(scope);
    if(!safeInt(limit,1)||limit>40||after!==null&&(!idString(after.authorizationId)||!idString(after.entryId)))
      throw Error('r44_receipt_repair_cursor_invalid');
    return this.transaction(async c=>{
      const candidates=await c.query(`select a.authorization_id,a.entry_id from sag_r17_golden_seats a
        join sag_r17_golden_watches w using(authorization_id)
        where w.system_name=$1 and w.owner_id=$2 and w.mode=$3 and w.reset_epoch=$4
          and a.state in ('RESERVED','PENDING_BROKER','UNCERTAIN','DENIED_NO_SEND')
          and ($5::text is null or (a.authorization_id,a.entry_id)>($5::text,$6::text))
        order by a.authorization_id,a.entry_id limit $7`,
        [scope.systemName,scope.ownerId,scope.mode,scope.resetEpoch,after?.authorizationId||null,after?.entryId||null,limit]);
      let examined=0,repaired=0,conflicts=0,skippedLocked=0;
      for(const candidate of candidates.rows){
        const entry=await c.query(`select * from sag_entries where id=$1 and system_name=$2 and owner_id=$3
          and mode=$4 and shadow_epoch=$5 for update skip locked`,
          [candidate.entry_id,scope.systemName,scope.ownerId,scope.mode,scope.resetEpoch]);
        if(!entry.rows[0]){skippedLocked++;continue;}examined++;
        const prior=await c.query(`select state from sag_r17_golden_seats where entry_id=$1 for update`,[candidate.entry_id]);
        const result=await c.query(`select sag_r44_apply_authenticated_receipt(e) as changed
          from sag_entries e where e.id=$1`,[candidate.entry_id]);
        if(result.rows[0]?.changed!==true)continue;
        const current=await c.query(`select state,receipt_conflict from sag_r17_golden_seats where entry_id=$1`,[candidate.entry_id]);
        const state=current.rows[0];
        if(state.state===prior.rows[0].state&&!state.receipt_conflict)continue;
        await c.query(`insert into sag_r44_receipt_repairs(authorization_id,entry_id,previous_state,result_state,applied_at_ms,receipt_evidence)
          values($1,$2,$3,$4,$5,$6::jsonb)`,[candidate.authorization_id,candidate.entry_id,prior.rows[0].state,
            state.state,Date.now(),JSON.stringify({entryFillProof:entry.rows[0].entry_config?.entryFillProof||null,
              brokerTerminalNoFill:entry.rows[0].entry_config?.r44BrokerTerminalNoFill||null})]);
        repaired++;if(state.receipt_conflict)conflicts++;
      }
      const last=candidates.rows.at(-1),morePossible=skippedLocked>0||candidates.rows.length===limit;
      return {ok:true,examined,repaired,conflicts,skippedLocked,morePossible,
        nextCursor:skippedLocked?after:(morePossible&&last?{authorizationId:last.authorization_id,entryId:last.entry_id}:null)};
    });
  }
  async logicalSeats(scope,authorizationId){
    assertScope(scope);
    const r=await this.pool.query(`select l.* from sag_r44_logical_seats l join sag_r17_golden_watches w using(authorization_id)
      where w.authorization_id=$1 and w.system_name=$2 and w.owner_id=$3 and w.mode=$4 and w.reset_epoch=$5 order by l.seat`,
      [authorizationId,scope.systemName,scope.ownerId,scope.mode,scope.resetEpoch]);
    return r.rows;
  }
  async seats(scope,authorizationId){
    assertScope(scope);
    const r=await this.pool.query(`select s.* from sag_r17_golden_seats s
      join sag_r17_golden_watches w using(authorization_id)
      where w.authorization_id=$1 and w.system_name=$2 and w.owner_id=$3
        and w.mode=$4 and w.reset_epoch=$5 order by s.seat,s.attempt_no`,
      [authorizationId,scope.systemName,scope.ownerId,scope.mode,scope.resetEpoch]);
    return r.rows;
  }
}
