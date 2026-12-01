/** R44 native state, never a broker transport or an economic authority.
 * Lock order: runtime settings -> watch -> parent entry/proof -> current/history
 * entry rows (ID order) -> attempt rows (ordinal/attempt order) -> logical rows.
 * Receipt UPDATE already owns the entry and only descends to attempt/logical.
 * Receipt triggers deliberately never lock or update the watch. Aggregate
 * completion is committed by the watch owner after the receipt transaction.
 */
/** A read-only early check. The entry trigger remains the atomic authority:
 * an unclaimed new ORDER ID can race this read and must still be claimed in
 * the receipt UPDATE. Recovery from a closed parent requires existing claims.
 */
export async function r44ExitIdentityOwnership(queryClient,entryId,{clientOrderIds=[],orderIds=[],requireClaim=false}={}){
  if(typeof entryId!=='string'||!entryId)return {ok:false,reason:'sag_exit_identity_invalid',conflicts:[],unclaimed:[]};
  const ids=[];
  for(const [kind,values] of [['CLIENT',clientOrderIds],['ORDER',orderIds]]){
    if(!Array.isArray(values))return {ok:false,reason:'sag_exit_identity_invalid',conflicts:[],unclaimed:[]};
    for(const value of values){
      if(value===null||value===undefined||value==='')continue;
      if(typeof value!=='string')return {ok:false,reason:'sag_exit_identity_invalid',conflicts:[],unclaimed:[]};
      if(!ids.some(x=>x.kind===kind&&x.value===value))ids.push({kind,value});
    }
  }
  if(!ids.length)return {ok:true,reason:null,conflicts:[],unclaimed:[],checked:0};
  const rows=await queryClient.query(`select identity_kind,identity_value,entry_id,conflicting_entry_ids
    from sag_r44_live_exit_identities where (identity_kind,identity_value) in
      (select * from unnest($1::text[],$2::text[]))`,[ids.map(x=>x.kind),ids.map(x=>x.value)]);
  const conflicts=rows.rows.filter(x=>x.entry_id!==entryId);
  const unclaimed=ids.filter(x=>!rows.rows.some(y=>y.identity_kind===x.kind&&y.identity_value===x.value));
  return {ok:conflicts.length===0&&(!requireClaim||unclaimed.length===0),
    reason:conflicts.length?'sag_exit_identity_conflict':requireClaim&&unclaimed.length?'sag_exit_identity_unclaimed':null,
    conflicts,unclaimed,checked:ids.length};
}

export async function r44StoredExitIdentityOwnership(queryClient,entryId){
  const result=await queryClient.query(`select e.id,count(x.identity_value)::int as checked,
      coalesce(jsonb_agg(jsonb_build_object('identityKind',x.identity_kind,'identityValue',x.identity_value,
        'ownerEntryId',m.entry_id,'conflictingEntryIds',m.conflicting_entry_ids))
        filter(where x.identity_value is not null and m.entry_id is distinct from e.id),'[]'::jsonb) as conflicts
    from sag_entries e left join lateral sag_r44_live_exit_identity_values(e) x on true
      left join sag_r44_live_exit_identities m using(identity_kind,identity_value)
    where e.id=$1 group by e.id`,[entryId]);
  const row=result.rows[0];
  return {ok:Boolean(row)&&row.conflicts.length===0,reason:!row?'sag_exit_identity_entry_missing':row.conflicts.length?'sag_exit_identity_conflict':null,
    checked:Number(row?.checked||0),conflicts:row?.conflicts||[]};
}

export const R44_NATIVE_SCHEMA_SQL=`
select pg_advisory_xact_lock(hashtextextended('sagittarius-r44-native-schema',0));
create table if not exists sag_r44_schema_migrations(version text primary key,applied_at_ms bigint not null);
do $r44_migrate$ begin
  if not exists(select 1 from sag_r44_schema_migrations where version='R44-NATIVE-LOGICAL-SEATS-V1') then
    execute $r44_sql$
alter table sag_r17_golden_watches add column if not exists r44_maximum_seats integer check(r44_maximum_seats between 1 and 20);
alter table sag_r17_golden_watches add column if not exists r44_continuity_version text;
alter table sag_r17_golden_seats add column if not exists attempt_no integer not null default 0;
alter table sag_r17_golden_seats add column if not exists claim_revision integer check(claim_revision>=1);
alter table sag_r17_golden_seats add column if not exists retryable_no_send boolean not null default false;
alter table sag_r17_golden_seats add column if not exists no_send_reason text;
alter table sag_r17_golden_seats add column if not exists no_send_proof jsonb;
alter table sag_r17_golden_seats add column if not exists dispatch_intent_at_ms bigint;
alter table sag_r17_golden_seats add column if not exists dispatch_token text;
alter table sag_r17_golden_seats add column if not exists submission_count integer not null default 0 check(submission_count>=0);
alter table sag_r17_golden_seats add column if not exists receipt_conflict boolean not null default false;
alter table sag_r17_golden_seats add constraint sag_r44_dispatch_identity_pair check(
  (dispatch_intent_at_ms is null)=(dispatch_token is null) and (state<>'RESERVED' or dispatch_intent_at_ms is null));
alter table sag_r17_golden_seats add constraint sag_r44_claim_revision_positive check(claim_revision is null or claim_revision>=1);
alter table sag_r17_golden_seats drop constraint if exists sag_r17_golden_seats_attempt_no_check;
alter table sag_r17_golden_seats add constraint sag_r17_golden_seats_attempt_no_check check(attempt_no between 0 and 2147483646);
alter table sag_r17_golden_seats drop constraint if exists sag_r17_golden_seats_state_check;
alter table sag_r17_golden_seats add constraint sag_r17_golden_seats_state_check check(state in ('RESERVED','PENDING_BROKER','FUNDED','DENIED_NO_SEND','UNCERTAIN','BROKER_UNFILLED','RECEIPT_CONFLICT'));
do $r44$ begin
  if (select array_length(conkey,1)=2 from pg_constraint where conrelid='sag_r17_golden_seats'::regclass and contype='p') then
    alter table sag_r17_golden_seats drop constraint sag_r17_golden_seats_pkey;
    alter table sag_r17_golden_seats add primary key(authorization_id,seat,attempt_no);
  end if;
end; $r44$;
-- The rejected candidate never wrote the complete zero-submission provenance.
-- Those old markers are retained for audit, but cannot authorize a replacement.
alter table sag_r17_golden_seats drop constraint if exists sag_r44_no_send_retry_evidence_check;
update sag_r17_golden_seats set retryable_no_send=false
  where retryable_no_send=true and no_send_proof is null;
alter table sag_r17_golden_seats add constraint sag_r44_no_send_retry_evidence_check check(not retryable_no_send or
  ((state='DENIED_NO_SEND' and claim_revision>=1 and no_send_reason ~ '^[a-z][a-z0-9_]{1,119}$' and no_send_proof is not null
   and submission_count=0 and not receipt_conflict
   and no_send_proof#>'{notSubmitted}'='true'::jsonb and no_send_proof#>'{ambiguous}'='false'::jsonb
   and no_send_proof#>'{orderId}'='null'::jsonb and no_send_proof#>'{fillCount}'='0'::jsonb
   and coalesce(no_send_proof#>'{httpStatus}','0'::jsonb)='0'::jsonb
   and coalesce(no_send_proof#>'{authoritative}','false'::jsonb)<>'true'::jsonb
   and coalesce(no_send_proof#>'{order}','null'::jsonb)='null'::jsonb
   and coalesce(no_send_proof#>'{raw,order}','null'::jsonb)='null'::jsonb
   and coalesce(no_send_proof#>'{raw,order_id}','null'::jsonb)='null'::jsonb
   and coalesce(no_send_proof#>'{raw,fill_count_fp}','null'::jsonb)='null'::jsonb
   and coalesce(no_send_proof#>'{raw,fill_count}','null'::jsonb)='null'::jsonb
   and no_send_proof#>>'{clientOrderId}'=client_order_id
   and no_send_proof#>'{priorAttemptsSubmitted}'='0'::jsonb
   and no_send_proof#>>'{localRejectionReason}'=no_send_reason
   and no_send_proof#>>'{transportEvidence,reason}'=no_send_reason
   and no_send_proof#>>'{transportEvidence,version}'='R44-TRANSPORT-DISPOSITION-V2'
   and ((no_send_proof#>>'{transportEvidence,source}'='GOLDEN_SAINT_EXECUTION' and no_send_proof#>>'{transportEvidence,phase}'='LOCAL_PREFLIGHT')
     or (no_send_proof#>>'{transportEvidence,source}'='KALSHI_ORDER_BUILD' and no_send_proof#>>'{transportEvidence,phase}'='ORDER_BUILD')
     or (no_send_proof#>>'{transportEvidence,source}'='KALSHI_CLONE_ADMISSION' and no_send_proof#>>'{transportEvidence,phase}'='CLONE_ADMISSION')
     or (no_send_proof#>>'{transportEvidence,source}'='REQUEST_LANE' and no_send_proof#>>'{transportEvidence,phase}' in ('QUEUE_ADMISSION','QUEUE_WAIT','QUEUE_START_DEADLINE'))
     or (no_send_proof#>>'{transportEvidence,source}'='KALSHI_DISPATCH_GUARD' and no_send_proof#>>'{transportEvidence,phase}' in ('BEFORE_DISPATCH','FINAL_CONFIRMATION','DEADLINE'))
     or (no_send_proof#>>'{transportEvidence,source}'='NATIVE_DISPATCH_RECOVERY' and no_send_proof#>>'{transportEvidence,phase}'='DURABLE_INTENT_ABSENT'))
   and no_send_proof#>'{transportEvidence,submissions}'='0'::jsonb
   and no_send_proof#>'{transportEvidence,transportStarted}'='false'::jsonb
   and no_send_proof#>>'{transportEvidence,identity,entryId}'=entry_id
   and no_send_proof#>>'{transportEvidence,identity,clientOrderId}'=client_order_id
   and no_send_proof#>>'{transportEvidence,identity,authorizationId}'=authorization_id
   and no_send_proof#>'{transportEvidence,identity,seat}'=to_jsonb(seat)
   and no_send_proof#>'{transportEvidence,identity,attemptNo}'=to_jsonb(attempt_no)
   and no_send_proof#>'{transportEvidence,identity,claimRevision}'=to_jsonb(claim_revision)
   and ((dispatch_intent_at_ms is null and coalesce(no_send_proof#>'{transportEvidence,dispatchToken}','null'::jsonb)='null'::jsonb)
     or (dispatch_intent_at_ms is not null and no_send_proof#>>'{transportEvidence,dispatchToken}'=dispatch_token
       and no_send_proof#>>'{transportEvidence,source}'='KALSHI_DISPATCH_GUARD'
       and no_send_proof#>>'{transportEvidence,phase}' in ('FINAL_CONFIRMATION','DEADLINE')))) is true));
create unique index if not exists sag_r44_dispatch_token_unique on sag_r17_golden_seats(dispatch_token) where dispatch_token is not null;
drop index if exists sag_r44_one_possible_send_per_seat;
create unique index sag_r44_one_possible_send_per_seat on sag_r17_golden_seats(authorization_id,seat)
  where state not in ('DENIED_NO_SEND','RECEIPT_CONFLICT');
create table if not exists sag_r44_logical_seats (
  authorization_id text not null references sag_r17_golden_watches(authorization_id),
  seat integer not null check(seat between 1 and 20),
  state text not null check(state in ('UNATTEMPTED','READY','DEFERRED','ATTEMPT_ACTIVE','POSSIBLY_SUBMITTED','FUNDED','BROKER_TERMINAL_UNFILLED','TERMINALLY_INELIGIBLE')),
  current_attempt_no integer check(current_attempt_no between 0 and 2147483646),
  current_entry_id text,
  revision bigint not null default 1 check(revision>0),
  retry_not_before_ms bigint not null default 0,
  deferred_until_observation_ms bigint,
  deferred_evidence jsonb,
  terminal_reason text,
  receipt_conflict boolean not null default false,
  updated_at_ms bigint not null,
  primary key(authorization_id,seat),
  check((current_attempt_no is null)=(current_entry_id is null))
);
create index if not exists sag_r44_logical_state on sag_r44_logical_seats(authorization_id,state,seat);
create or replace function sag_r44_fence_watch_identity() returns trigger language plpgsql as $r44$
begin
  if old.r44_maximum_seats is not null and (new.r44_maximum_seats is distinct from old.r44_maximum_seats
    or new.authorization_id<>old.authorization_id or new.system_name<>old.system_name or new.owner_id<>old.owner_id
    or new.mode<>old.mode or new.reset_epoch<>old.reset_epoch or new.saint<>old.saint or new.parent_entry_id<>old.parent_entry_id
    or new.ticker<>old.ticker or new.watch->'parentProofHash' is distinct from old.watch->'parentProofHash'
    or new.watch->'armedAtMs' is distinct from old.watch->'armedAtMs' or new.watch->'eventTicker' is distinct from old.watch->'eventTicker'
    or new.watch->'scope' is distinct from old.watch->'scope' or new.watch->'authorizationId' is distinct from old.watch->'authorizationId'
    or new.watch->'parentEntryId' is distinct from old.watch->'parentEntryId' or new.watch->'saint' is distinct from old.watch->'saint'
    or new.watch->'ticker' is distinct from old.watch->'ticker' or new.watch->'role' is distinct from old.watch->'role'
    or new.watch->'version' is distinct from old.watch->'version' or new.watch->'regularRootId' is distinct from old.watch->'regularRootId'
    or new.watch->'stopPriceCents' is distinct from old.watch->'stopPriceCents'
    or new.watch->'parentOriginalEntryPriceCents' is distinct from old.watch->'parentOriginalEntryPriceCents') then
    raise exception 'r44_authorization_identity_immutable';
  end if;
  if new.r44_maximum_seats is not null and new.watch->'r44MaximumSeats' is distinct from to_jsonb(new.r44_maximum_seats)
    then raise exception 'r44_watch_ceiling_json_mismatch'; end if;
  if old.status<>'EXECUTING' and new.status='EXECUTING' and
    new.watch->'r44ClaimRevision' is distinct from to_jsonb(new.revision) then raise exception 'r44_claim_fence_mismatch'; end if;
  if old.watch->>'r44ClaimRevision' is not null and new.watch->>'r44ClaimRevision' is not null
    and (new.watch->>'r44ClaimRevision')::bigint<(old.watch->>'r44ClaimRevision')::bigint
    then raise exception 'r44_claim_fence_regression'; end if;
  if new.revision<old.revision then raise exception 'r44_watch_revision_regression'; end if;
  return new;
end; $r44$;
drop trigger if exists sag_r44_watch_identity on sag_r17_golden_watches;
create trigger sag_r44_watch_identity before update on sag_r17_golden_watches for each row execute function sag_r44_fence_watch_identity();
create or replace function sag_r44_fence_attempt_identity() returns trigger language plpgsql as $r44$
begin
  if new.authorization_id<>old.authorization_id or new.seat<>old.seat or new.attempt_no<>old.attempt_no
    or new.entry_id<>old.entry_id or new.client_order_id is distinct from old.client_order_id
    or new.claim_revision is distinct from old.claim_revision then raise exception 'r44_attempt_identity_immutable'; end if;
  if old.receipt_conflict and not new.receipt_conflict then raise exception 'r44_receipt_conflict_immutable'; end if;
  if new.submission_count<old.submission_count then raise exception 'r44_submission_count_regression'; end if;
  if old.dispatch_intent_at_ms is not null and (new.dispatch_intent_at_ms is distinct from old.dispatch_intent_at_ms
    or new.dispatch_token is distinct from old.dispatch_token) then raise exception 'r44_dispatch_intent_immutable'; end if;
  if old.no_send_proof is not null and new.no_send_proof is distinct from old.no_send_proof then raise exception 'r44_no_send_proof_immutable'; end if;
  return new;
end; $r44$;
drop trigger if exists sag_r44_attempt_identity on sag_r17_golden_seats;
create trigger sag_r44_attempt_identity before update on sag_r17_golden_seats for each row execute function sag_r44_fence_attempt_identity();
create or replace function sag_r44_check_attempt_insert() returns trigger language plpgsql as $r44$
declare w record; l record;
begin
  select * into w from sag_r17_golden_watches where authorization_id=new.authorization_id;
  select * into l from sag_r44_logical_seats where authorization_id=new.authorization_id and seat=new.seat;
  if w.r44_maximum_seats is null or new.seat>w.r44_maximum_seats or w.status<>'EXECUTING'
    or w.watch->'r44ClaimRevision' is distinct from to_jsonb(new.claim_revision)
    or l.authorization_id is null or l.receipt_conflict or l.state not in ('UNATTEMPTED','READY','DEFERRED')
    or new.attempt_no<>coalesce(l.current_attempt_no+1,0)
    or (w.mode='LIVE' and new.state<>'RESERVED') or (w.mode='SIMULATION' and new.state<>'FUNDED')
    then raise exception 'r44_attempt_insert_fenced'; end if;
  if new.attempt_no>0 and not exists(select 1 from sag_r17_golden_seats a
    where a.authorization_id=new.authorization_id and a.seat=new.seat and a.attempt_no=new.attempt_no-1
      and a.state='DENIED_NO_SEND' and a.retryable_no_send and a.no_send_proof is not null
      and a.submission_count=0 and not a.receipt_conflict) then raise exception 'r44_replacement_proof_missing'; end if;
  if not exists(select 1 from sag_entries e where e.id=new.entry_id and e.system_name=w.system_name
    and e.owner_id=w.owner_id and e.mode=w.mode and e.shadow_epoch=w.reset_epoch
    and e.concept_name='R17:'||w.saint and e.execution_class='CAPITAL'
    and e.entry_client_order_id is not distinct from new.client_order_id
    and e.entry_config#>>'{goldenSaintR17,watchAuthorizationId}'=w.authorization_id
    and e.entry_config#>'{goldenSaintR17,seat}'=to_jsonb(new.seat)
    and e.entry_config#>'{goldenSaintR17,attemptNo}'=to_jsonb(new.attempt_no)
    and e.entry_config#>'{goldenSaintR17,claimRevision}'=to_jsonb(new.claim_revision)
    and e.entry_config#>'{goldenSaintR17,maximumSeats}'=to_jsonb(w.r44_maximum_seats))
    then raise exception 'r44_attempt_entry_identity_mismatch'; end if;
  return new;
end; $r44$;
drop trigger if exists sag_r44_attempt_insert on sag_r17_golden_seats;
create trigger sag_r44_attempt_insert before insert on sag_r17_golden_seats for each row execute function sag_r44_check_attempt_insert();
create or replace function sag_r44_fence_logical_identity() returns trigger language plpgsql as $r44$
begin
  if new.authorization_id<>old.authorization_id or new.seat<>old.seat or new.revision<=old.revision
    or (old.current_attempt_no is not null and (new.current_attempt_no is null or new.current_attempt_no<old.current_attempt_no))
    or (new.current_entry_id is distinct from old.current_entry_id and new.current_attempt_no<>coalesce(old.current_attempt_no+1,0))
    or (old.receipt_conflict and not new.receipt_conflict)
    or (old.state in ('FUNDED','BROKER_TERMINAL_UNFILLED','TERMINALLY_INELIGIBLE')
      and new.state in ('UNATTEMPTED','READY','DEFERRED','ATTEMPT_ACTIVE')) then raise exception 'r44_logical_identity_or_state_regression'; end if;
  if old.current_attempt_no is not null and new.state in ('UNATTEMPTED','READY','DEFERRED') and
    not exists(select 1 from sag_r17_golden_seats a where a.authorization_id=new.authorization_id and a.seat=new.seat
      and a.attempt_no=new.current_attempt_no and a.entry_id=new.current_entry_id and a.state='DENIED_NO_SEND'
      and a.retryable_no_send and a.submission_count=0 and not a.receipt_conflict)
    then raise exception 'r44_logical_retry_proof_missing'; end if;
  return new;
end; $r44$;
drop trigger if exists sag_r44_logical_identity on sag_r44_logical_seats;
create trigger sag_r44_logical_identity before update on sag_r44_logical_seats for each row execute function sag_r44_fence_logical_identity();
create table if not exists sag_r44_receipt_repairs(
  repair_id bigint generated always as identity primary key,
  authorization_id text not null references sag_r17_golden_watches(authorization_id),
  entry_id text not null,previous_state text not null,result_state text not null,
  applied_at_ms bigint not null,receipt_evidence jsonb not null
);
create index if not exists sag_r44_attempt_receipt_repair on sag_r17_golden_seats(authorization_id,entry_id)
  where state in ('RESERVED','PENDING_BROKER','UNCERTAIN','DENIED_NO_SEND');
create or replace function sag_r44_apply_authenticated_receipt(e sag_entries) returns boolean language plpgsql as $r44$
declare target_state text; x record; conflicting boolean;
begin
  if e.mode<>'LIVE' or e.execution_class<>'CAPITAL' or e.concept_name not like 'R17:%' then return false; end if;
  if e.entry_config#>>'{entryFillProof,version}'='ENTRY-FILL-REPORT-V1'
    and e.entry_config#>'{entryFillProof,authoritative}'='true'::jsonb and e.count>0
    and e.entry_order_id is not null and e.entry_client_order_id is not null
    and e.entry_price_cents>0 and e.entry_price_cents<100 and e.entry_fee_cents>=0
    and e.entry_config#>>'{entryFillProof,orderId}'=e.entry_order_id
    and e.entry_config#>>'{entryFillProof,clientOrderId}'=e.entry_client_order_id
    and e.entry_config#>'{entryFillProof,filledCount}'=to_jsonb(e.count)
    and e.entry_config#>'{entryFillProof,averageFillPriceCents}'=to_jsonb(e.entry_price_cents)
    and e.entry_config#>'{entryFillProof,feePaidCents}'=to_jsonb(e.entry_fee_cents) then target_state='FUNDED';
  elsif e.status='rejected' and e.remaining_count=0 and e.entry_order_id is not null
    and e.entry_config#>>'{r44BrokerTerminalNoFill,version}'='R44-BROKER-TERMINAL-NO-FILL-V1'
    and e.entry_config#>'{r44BrokerTerminalNoFill,authoritative}'='true'::jsonb
    and e.entry_config#>>'{r44BrokerTerminalNoFill,orderId}'=e.entry_order_id
    and e.entry_config#>>'{r44BrokerTerminalNoFill,clientOrderId}'=e.entry_client_order_id
    and e.entry_config#>'{r44BrokerTerminalNoFill,filledCount}'='0'::jsonb
    and coalesce(e.entry_config#>'{entryFillProof,authoritative}','false'::jsonb)<>'true'::jsonb then target_state='BROKER_UNFILLED';
  else return false; end if;
  select a.* into x from sag_r17_golden_seats a join sag_r17_golden_watches w using(authorization_id)
    where a.entry_id=e.id and a.client_order_id=e.entry_client_order_id
      and w.mode='LIVE' and w.system_name=e.system_name and w.owner_id=e.owner_id and w.reset_epoch=e.shadow_epoch
      and e.concept_name='R17:'||w.saint and e.entry_config#>>'{goldenSaintR17,watchAuthorizationId}'=w.authorization_id
      and e.entry_config#>'{goldenSaintR17,seat}'=to_jsonb(a.seat)
      and coalesce(e.entry_config#>'{goldenSaintR17,attemptNo}','0'::jsonb)=to_jsonb(a.attempt_no)
      and (a.claim_revision is null or e.entry_config#>'{goldenSaintR17,claimRevision}'=to_jsonb(a.claim_revision))
    for update of a;
  if not found then return false; end if;
  conflicting=x.state in ('DENIED_NO_SEND','RECEIPT_CONFLICT') or (x.state='FUNDED' and target_state<>'FUNDED') or (x.state='BROKER_UNFILLED' and target_state='FUNDED');
  -- Preserve a late real receipt even when it contradicts a claimed no-send.
  -- Do not let the partial uniqueness guard roll back funded ledger truth.
  if conflicting then
    update sag_r17_golden_seats set state=case when state='FUNDED' then 'FUNDED' else 'RECEIPT_CONFLICT' end,
      receipt_conflict=true,retryable_no_send=false,submission_count=greatest(submission_count,1),updated_at_ms=e.updated_at_ms
      where entry_id=e.id;
    update sag_r44_logical_seats set state=case when target_state='FUNDED' or state='FUNDED' then 'FUNDED' else 'POSSIBLY_SUBMITTED' end,
      receipt_conflict=true,revision=revision+1,updated_at_ms=e.updated_at_ms
      where authorization_id=x.authorization_id and seat=x.seat;
  else
    update sag_r17_golden_seats set state=target_state,retryable_no_send=false,
      submission_count=greatest(submission_count,1),updated_at_ms=e.updated_at_ms where entry_id=e.id;
    update sag_r44_logical_seats set state=case when target_state='FUNDED' then 'FUNDED' else 'BROKER_TERMINAL_UNFILLED' end,
      revision=revision+1,updated_at_ms=e.updated_at_ms where authorization_id=x.authorization_id and seat=x.seat
      and current_entry_id=e.id and not receipt_conflict;
  end if;
  return true;
end; $r44$;
create or replace function sag_r44_sync_broker_seat() returns trigger language plpgsql as $r44$
begin
  perform sag_r44_apply_authenticated_receipt(new);
  return new;
end; $r44$;
drop trigger if exists sag_r44_broker_seat_receipt on sag_entries;
create trigger sag_r44_broker_seat_receipt after update of status,entry_config,entry_order_id,count,entry_price_cents,entry_fee_cents on sag_entries
  for each row when(new.mode='LIVE' and new.concept_name like 'R17:%' and
    (old.entry_config->'entryFillProof' is distinct from new.entry_config->'entryFillProof'
      or old.entry_config->'r44BrokerTerminalNoFill' is distinct from new.entry_config->'r44BrokerTerminalNoFill'
      or old.entry_order_id is distinct from new.entry_order_id or old.count is distinct from new.count
      or old.entry_price_cents is distinct from new.entry_price_cents or old.entry_fee_cents is distinct from new.entry_fee_cents))
  execute function sag_r44_sync_broker_seat();
    $r44_sql$;
    insert into sag_r44_schema_migrations(version,applied_at_ms)
      values('R44-NATIVE-LOGICAL-SEATS-V1',(extract(epoch from clock_timestamp())*1000)::bigint);
  end if;
end; $r44_migrate$;

-- This additive migration also runs when the logical-seat migration above is
-- already present. Historical financial rows are never rewritten to make an
-- identity unique: an existing conflict is quarantined in the ownership map.
do $r44_exit_migrate$ begin
  if not exists(select 1 from sag_r44_schema_migrations where version='R44-LIVE-EXIT-IDENTITY-V1') then
    execute $r44_exit_sql$
lock table sag_entries in share row exclusive mode;
create function sag_r44_live_exit_identity_values(e sag_entries)
  returns table(identity_kind text,identity_value text) language sql immutable as $r44_exit$
  select distinct x.identity_kind,x.identity_value from (
    select * from (values
      ('CLIENT',(e).exit_client_order_id),('ORDER',(e).exit_order_id),
      ('CLIENT',(e).exit_execution_state->>'clientOrderId'),('ORDER',(e).exit_execution_state->>'orderId'),
      ('CLIENT',(e).exit_execution_state->>'priorUnfilledExitClientOrderId'),
      ('ORDER',(e).exit_execution_state->>'priorUnfilledExitOrderId'),
      ('CLIENT',case when (e).exit_execution_state#>>'{brokerFlatFinancialReconciliation,type}'='exact_sell'
        then (e).exit_execution_state#>>'{brokerFlatFinancialReconciliation,provenance,clientOrderId}' end),
      ('ORDER',case when (e).exit_execution_state#>>'{brokerFlatFinancialReconciliation,type}'='exact_sell'
        then (e).exit_execution_state#>>'{brokerFlatFinancialReconciliation,provenance,orderId}' end),
      ('CLIENT',case when (e).post_exit_state#>>'{brokerZeroInventoryClose,brokerProof,version}'='LIVE-EXACT-SELL-FILL-RECOVERY-V1'
        then (e).post_exit_state#>>'{brokerZeroInventoryClose,brokerProof,clientOrderId}' end),
      ('ORDER',case when (e).post_exit_state#>>'{brokerZeroInventoryClose,brokerProof,version}'='LIVE-EXACT-SELL-FILL-RECOVERY-V1'
        then (e).post_exit_state#>>'{brokerZeroInventoryClose,brokerProof,orderId}' end)
    ) direct(identity_kind,identity_value)
    union all
    select p.identity_kind,p.identity_value
      from (values ((e).exit_execution_state->'r44OwnedExitReceipts'),
        ((e).exit_execution_state#>'{brokerSettlementProof,r44OwnedExitReceipts}'),
        ((e).exit_execution_state#>'{brokerFlatFinancialReconciliation,provenance,r44OwnedExitReceipts}'),
        ((e).post_exit_state#>'{brokerZeroInventoryClose,brokerProof,r44OwnedExitReceipts}')) arrays(receipts)
      cross join lateral jsonb_array_elements(case when jsonb_typeof(arrays.receipts)='array'
        then arrays.receipts else '[]'::jsonb end) receipt
      cross join lateral (values ('CLIENT',receipt->>'clientOrderId'),('ORDER',receipt->>'orderId')) p(identity_kind,identity_value)
  ) x where x.identity_value is not null and length(x.identity_value)>0;
$r44_exit$;
create table sag_r44_live_exit_identities (
  identity_kind text not null check(identity_kind in ('CLIENT','ORDER')),
  identity_value text not null check(length(identity_value)>0),
  entry_id text references sag_entries(id) deferrable initially deferred,
  conflicting_entry_ids text[] not null default '{}',
  created_at_ms bigint not null,
  primary key(identity_kind,identity_value),
  check((entry_id is not null and cardinality(conflicting_entry_ids)=0)
    or (entry_id is null and cardinality(conflicting_entry_ids)>=2))
);
create index sag_r44_live_exit_identity_entry on sag_r44_live_exit_identities(entry_id)
  where entry_id is not null;
create index sag_r44_live_exit_identity_conflicts on sag_r44_live_exit_identities(identity_kind,identity_value)
  where entry_id is null;
with known as (
  select e.id as entry_id,x.identity_kind,x.identity_value
  from sag_entries e cross join lateral sag_r44_live_exit_identity_values(e) x
  where e.mode='LIVE' and coalesce(e.execution_class,'CAPITAL')<>'SHADOW_SAINT'
    and coalesce(e.entry_config->>'executionClass','CAPITAL')<>'SHADOW_SAINT'
    and x.identity_value is not null and length(x.identity_value)>0
), grouped as (
  select identity_kind,identity_value,array_agg(distinct entry_id order by entry_id) as owners
  from known group by identity_kind,identity_value
)
insert into sag_r44_live_exit_identities(identity_kind,identity_value,entry_id,conflicting_entry_ids,created_at_ms)
  select identity_kind,identity_value,case when cardinality(owners)=1 then owners[1] end,
    case when cardinality(owners)>1 then owners else array[]::text[] end,
    (extract(epoch from clock_timestamp())*1000)::bigint from grouped;

create function sag_r44_keep_exit_identity_owner() returns trigger language plpgsql as $r44_exit$
begin
  if tg_op='DELETE' then raise exception 'sag_exit_identity_owner_immutable'; end if;
  if new is distinct from old then raise exception 'sag_exit_identity_owner_immutable'; end if;
  -- A logically identical ON CONFLICT update is the atomic ownership read.
  -- It returns the winner even when its insert committed after our statement
  -- snapshot; no historical or concurrent owner can be overwritten.
  return new;
end; $r44_exit$;
create trigger sag_r44_exit_identity_immutable before update or delete on sag_r44_live_exit_identities
  for each row execute function sag_r44_keep_exit_identity_owner();

create function sag_r44_claim_live_exit_identity() returns trigger language plpgsql as $r44_exit$
declare prior sag_entries; identity record; claimed record; receipts jsonb; receipt jsonb;
begin
  if new.mode<>'LIVE' or coalesce(new.execution_class,'CAPITAL')='SHADOW_SAINT'
    or coalesce(new.entry_config->>'executionClass','CAPITAL')='SHADOW_SAINT' then return new; end if;
  if tg_op='UPDATE' then prior:=old; end if;
  for receipts in select value from (values (new.exit_execution_state->'r44OwnedExitReceipts'),
    (new.exit_execution_state#>'{brokerSettlementProof,r44OwnedExitReceipts}'),
    (new.exit_execution_state#>'{brokerFlatFinancialReconciliation,provenance,r44OwnedExitReceipts}'),
    (new.post_exit_state#>'{brokerZeroInventoryClose,brokerProof,r44OwnedExitReceipts}')) arrays(value)
  loop
    if receipts is null then continue; end if;
    if jsonb_typeof(receipts)<>'array' then raise exception using errcode='P4401',message='sag_exit_identity_conflict',detail='invalid_owned_exit_receipts'; end if;
    for receipt in select value from jsonb_array_elements(receipts) loop
      if jsonb_typeof(receipt)<>'object' or jsonb_typeof(receipt->'clientOrderId') is distinct from 'string'
        or jsonb_typeof(receipt->'orderId') is distinct from 'string'
        or length(receipt->>'clientOrderId')=0 or length(receipt->>'orderId')=0
        then raise exception using errcode='P4401',message='sag_exit_identity_conflict',detail='invalid_owned_exit_receipt_identity'; end if;
    end loop;
  end loop;
  -- The invoking entry INSERT/UPDATE owns its own row first. Only identity-map
  -- rows are subsequently locked, in one deterministic order. No other entry,
  -- authorization watch, attempt, or logical seat is locked by this trigger.
  for identity in
    select x.identity_kind,x.identity_value from sag_r44_live_exit_identity_values(new) x
    union select x.identity_kind,x.identity_value from sag_r44_live_exit_identity_values(prior) x
    order by identity_kind,identity_value
  loop
    insert into sag_r44_live_exit_identities(identity_kind,identity_value,entry_id,created_at_ms)
      values(identity.identity_kind,identity.identity_value,new.id,(extract(epoch from clock_timestamp())*1000)::bigint)
      on conflict(identity_kind,identity_value) do update
        set identity_value=excluded.identity_value
      returning entry_id,conflicting_entry_ids into claimed;
    if claimed.entry_id is distinct from new.id then
      raise exception using errcode='P4401',message='sag_exit_identity_conflict',
        detail=jsonb_build_object('identityKind',identity.identity_kind,'identityValue',identity.identity_value,
          'attemptedEntryId',new.id,'ownerEntryId',claimed.entry_id,'conflictingEntryIds',claimed.conflicting_entry_ids)::text;
    end if;
  end loop;
  return new;
end; $r44_exit$;
create trigger sag_r44_live_exit_identity before insert or update of
  exit_client_order_id,exit_order_id,exit_execution_state,status,remaining_count,
  exit_filled_count,exit_notional_cents,exit_fee_cents,pnl_cents,closed_at_ms,post_exit_state
  on sag_entries for each row execute function sag_r44_claim_live_exit_identity();
    $r44_exit_sql$;
    insert into sag_r44_schema_migrations(version,applied_at_ms)
      values('R44-LIVE-EXIT-IDENTITY-V1',(extract(epoch from clock_timestamp())*1000)::bigint);
  end if;
end; $r44_exit_migrate$;
`;
