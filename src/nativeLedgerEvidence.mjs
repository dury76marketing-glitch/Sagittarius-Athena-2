// Read-only attribution. These counts never grant or deny trading authority.
import {CAPITAL_SQL,SHADOW_SQL} from './shadowProtocol.mjs';
import {ACTUAL_OPEN_SQL,UNVALUED_LIVE_PENDING_SQL,UNRESOLVED_FUNDED_SQL} from './executionReporting.mjs';

const ATHENA_CAPITAL_SQL="execution_class='CAPITAL' and entry_config->>'executionClass'='CAPITAL' and entry_config#>>'{athenaCapital,version}'='R45-ATHENA-CAPITAL-V1'";
export const NATIVE_LEDGER_EVIDENCE_SQL=`WITH capital_counts AS (SELECT
  count(*) FILTER (WHERE owner_id=$2 AND mode=$3 AND shadow_epoch=$4 AND archived=false
    AND concept_name LIKE 'R17:%')::int AS current_scope_saint_capital_rows,
  count(*) FILTER (WHERE owner_id=$2 AND mode=$3 AND shadow_epoch=$4 AND archived=false
    AND concept_name LIKE 'R17:%' AND ${ACTUAL_OPEN_SQL})::int AS current_scope_saint_actual_open_rows,
  count(*) FILTER (WHERE owner_id=$2 AND mode=$3 AND shadow_epoch=$4 AND archived=false
    AND concept_name LIKE 'R17:%' AND status='closed' AND count>0)::int AS current_scope_saint_closed_rows,
  count(*) FILTER (WHERE owner_id=$2 AND mode='LIVE' AND $3='LIVE' AND shadow_epoch=$4 AND archived=false
    AND concept_name LIKE 'R17:%' AND count>0 AND entry_order_id IS NOT NULL
    AND entry_config#>>'{entryFillProof,authoritative}'='true'
    AND entry_config#>>'{entryFillProof,orderId}'=entry_order_id)::int AS current_scope_saint_reported_live_fill_rows,
  CASE WHEN $5::bigint IS NULL THEN NULL ELSE count(*) FILTER (WHERE owner_id=$2 AND mode=$3 AND shadow_epoch=$4 AND archived=false
    AND concept_name LIKE 'R17:%' AND opened_at_ms>=$5)::int END AS current_scope_saint_entries_since_process_start,
  CASE WHEN $5::bigint IS NULL THEN NULL ELSE count(*) FILTER (WHERE owner_id=$2 AND mode='SIMULATION' AND concept_name LIKE 'R17:%'
    AND opened_at_ms>=$5)::int END AS owner_sim_saint_entries_since_process_start_including_archived,
  count(*) FILTER (WHERE owner_id=$2 AND mode='SIMULATION' AND archived=true)::int AS owner_archived_sim_capital_rows,
  count(*) FILTER (WHERE owner_id=$2 AND mode='SIMULATION' AND shadow_epoch<>$4
    AND archived=false)::int AS owner_other_epoch_unarchived_sim_capital_rows,
  count(*) FILTER (WHERE owner_id=$2 AND mode='SIMULATION' AND shadow_epoch<$4
    AND archived=false AND status IN ('open','entry_pending','exit_pending','pending_recovery')
    AND remaining_count>0)::int AS owner_old_epoch_active_sim_capital_rows_requiring_attribution,
  count(*) FILTER (WHERE owner_id=$2 AND mode='LIVE' AND archived=false
    AND ${ACTUAL_OPEN_SQL})::int AS retained_live_actual_open_capital_rows_all_epochs,
  count(*) FILTER (WHERE owner_id=$2 AND mode='LIVE' AND archived=false
    AND ${UNVALUED_LIVE_PENDING_SQL})::int AS retained_live_unverified_intent_rows_all_epochs,
  count(*) FILTER (WHERE owner_id=$2 AND ${UNRESOLVED_FUNDED_SQL})::int AS retained_live_financial_reconciliation_rows_all_epochs,
  count(*) FILTER (WHERE owner_id IS NULL OR mode IS NULL)::int AS legacy_null_scope_capital_rows
  FROM sag_entries WHERE system_name=$1 AND ${CAPITAL_SQL}), athena_counts AS (
  SELECT
    count(*) FILTER (WHERE ${ATHENA_CAPITAL_SQL})::int AS current_scope_athena_capital_rows,
    count(*) FILTER (WHERE ${ATHENA_CAPITAL_SQL} AND ${ACTUAL_OPEN_SQL})::int AS current_scope_athena_capital_actual_open_rows,
    count(*) FILTER (WHERE ${ATHENA_CAPITAL_SQL} AND status='closed')::int AS current_scope_athena_capital_closed_rows,
    count(*) FILTER (WHERE ${ATHENA_CAPITAL_SQL} AND status='closed' AND pnl_cents>0)::int AS current_scope_athena_capital_recorded_positive_closes,
    count(*) FILTER (WHERE ${ATHENA_CAPITAL_SQL} AND status='closed' AND pnl_cents<0 AND close_reason IS DISTINCT FROM 'hard_stop_loss')::int AS current_scope_athena_capital_recorded_other_net_loss_rows,
    count(*) FILTER (WHERE ${ATHENA_CAPITAL_SQL} AND status='closed' AND remaining_count=0 AND pnl_cents<0)::int AS current_scope_athena_capital_net_loss_candidates,
    count(*) FILTER (WHERE ${ATHENA_CAPITAL_SQL} AND status='closed' AND remaining_count=0 AND pnl_cents<0 AND close_reason='hard_stop_loss')::int AS current_scope_athena_capital_recorded_hard_stop_candidates,
    count(*) FILTER (WHERE ${ATHENA_CAPITAL_SQL} AND ${UNVALUED_LIVE_PENDING_SQL})::int AS current_scope_athena_capital_unverified_pending_rows,
    count(*) FILTER (WHERE ${ATHENA_CAPITAL_SQL} AND ${UNRESOLVED_FUNDED_SQL})::int AS current_scope_athena_capital_unresolved_rows,
    CASE WHEN $5::bigint IS NULL THEN NULL ELSE count(*) FILTER (WHERE ${ATHENA_CAPITAL_SQL} AND opened_at_ms>=$5)::int END AS current_scope_athena_capital_entries_since_process_start,
    count(*) FILTER (WHERE ${SHADOW_SQL})::int AS current_scope_athena_shadow_rows,
    count(*) FILTER (WHERE ${SHADOW_SQL} AND status='open')::int AS current_scope_athena_shadow_open_rows,
    count(*) FILTER (WHERE ${SHADOW_SQL} AND status='closed')::int AS current_scope_athena_shadow_closed_rows,
    CASE WHEN $5::bigint IS NULL THEN NULL ELSE count(*) FILTER (WHERE ${SHADOW_SQL} AND opened_at_ms>=$5)::int END AS current_scope_athena_shadow_entries_since_process_start
  FROM sag_entries WHERE system_name=$1 AND owner_id=$2 AND mode=$3 AND shadow_epoch=$4 AND archived=false AND concept_name='Athena Exclamation')
  , watch_counts AS (SELECT
    count(*) FILTER (WHERE saint NOT IN ('Aquarius','Pisces'))::int AS current_scope_regular_watch_rows,
    count(DISTINCT parent_entry_id) FILTER (WHERE saint NOT IN ('Aquarius','Pisces'))::int AS current_scope_athena_parent_ids_with_regular_watches,
    count(*) FILTER (WHERE saint='Aquarius')::int AS current_scope_aquarius_watch_rows,
    count(*) FILTER (WHERE saint='Pisces')::int AS current_scope_pisces_watch_rows
    FROM sag_r17_golden_watches WHERE system_name=$1 AND owner_id=$2 AND mode=$3 AND reset_epoch=$4)
  SELECT capital_counts.*,athena_counts.*,watch_counts.* FROM capital_counts CROSS JOIN athena_counts CROSS JOIN watch_counts`;

export const nativeLedgerEvidenceParameters=(settings,processStartedAtMs=null)=>[
  String(settings?.systemName||''),String(settings?.ownerId||''),String(settings?.mode||''),
  Number(settings?.resetTimestampMs||0),Number.isSafeInteger(Number(processStartedAtMs))&&Number(processStartedAtMs)>0
    ?Number(processStartedAtMs):null,
];

// Scoped, bounded diagnostic counts only. Never authorize or block an entry.
export function athenaRuntimeEvidence(engine){
  try{
  const s=engine?.settings||{}, strategy=engine?.strategy;
  const code=v=>typeof v==='string'&&/^[a-zA-Z0-9_.:-]{1,100}$/.test(v)?v:'unclassified';
  const increment=(map,key)=>{map[key]=(map[key]||0)+1;};
  const rows=(strategy?.athenaEntryPipelineEvents||[]).filter(r=>{
    const d=r.decisionContext;
    return d?.systemName===String(s.systemName||'')&&d.ownerId===String(s.ownerId||'')&&d.mode===String(s.mode||'')&&d.resetEpoch===Number(s.resetTimestampMs||0);
  });
  const byStage=Object.create(null),blocked=Object.create(null),watchReasons=Object.create(null);
  for(const r of rows){increment(byStage,code(r.stage)+':'+code(r.status));if(r.status==='BLOCKED')increment(blocked,code(r.reason));}
  let watches=0,ready=0;
  for(const w of engine?.ci1CloneWatches?.values?.()||[]){if(w?.concept!=='Athena Exclamation')continue;watches++;if(w.status==='READY')ready++;increment(watchReasons,code(w.reason||w.status));}
  const q=engine?.ci1CloneQueue;
  const last=engine?.ci1CloneStats?.lastEvent;
  const gate=engine?.shadowEntryGate?.();
  return {version:'R45-ATHENA-ENTRY-EVIDENCE-1',enabled:s.athenaExclamationEnabled===true,realCapital:s.athenaExclamationRealTradeEnabled===true,
    settings:{minEntry:Number(s.athenaExclamationMinEntryCents),maxEntry:Number(s.athenaExclamationMaxEntryCents),stake:Number(s.athenaExclamationStakeCents),auroraPercent:Number(s.auroraDamageControlPercent),maxActiveEventEntries:Number(s.maxEntriesPerTrade)},
    referenceGate:{allowed:gate?.allowed===true,reason:code(gate?.reason)},watches,ready,watchReasons,
    ci1Queue:q?{active:q.activeCount,pending:q.pending?.size,started:q.totalStarted,completed:q.totalCompleted,failed:q.totalFailed,deferred:q.totalDeferred}:null,
    lastCi1Event:last?.concept==='Athena Exclamation'?{status:code(last.status),reason:code(last.reason),atMs:last.atMs}:null,
    retained:rows.length,byStage,blocked,recent:rows.slice(-8).map(r=>({stage:code(r.stage),status:code(r.status),reason:code(r.reason),atMs:r.atMs}))};
  }catch{return {version:'R45-ATHENA-ENTRY-EVIDENCE-1',status:'unavailable'};}
}
