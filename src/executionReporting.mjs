import {capitalStoredEntryFee,capitalExitFee} from './capitalEconomicContinuity.mjs';
import {R17_GOLDEN_CAPITAL_CONCEPTS} from './doctrine.mjs';
/** V3 financial READ model. Never used for entry, exit, sizing or stop authority. */
import {PORTFOLIO_CONCEPTS,isShadowSaintEntry,kalshiGeneralTakerFeeEstimateCents} from './doctrine.mjs';
export const EXECUTION_REPORT_VERSION='EXECUTION-REPORT-V3';
// Separate performance attribution from actual account/exposure accounting.
export const LIGHTNING_REPORT_VERSION='APS2-LIGHTNING-REPORT-V1';
export const GREAT_HORN_CONCEPT='Great Horn Recovery';
export const CRYSTAL_WALL_RECOVERY_CONCEPT='Crystal Wall Recovery';
export const crystalWallRecoveryCapital=(e)=>e?.conceptName===CRYSTAL_WALL_RECOVERY_CONCEPT&&!isShadowSaintEntry(e);
export const greatHornCapital=(e)=>e?.conceptName===GREAT_HORN_CONCEPT&&!isShadowSaintEntry(e);
export const lightningCapital=(e)=>e?.conceptName==='Lightning Plasma'&&!isShadowSaintEntry(e);
export const EXECUTION_ATTACKS=Object.freeze(['Athena Exclamation',...R17_GOLDEN_CAPITAL_CONCEPTS,'Crash Recovery Hunter','Lightning Plasma','Great Horn Recovery','Crystal Wall Recovery','Sagittarius Arrow Recovery','Scarlet Needle Recovery','Pegasus Ryu Sei Ken Recovery']);
export const EXPOSURE_STATUSES=Object.freeze(['open','exit_pending','entry_pending','pending_recovery']);
const finite=(v)=>v!==null&&v!==undefined&&Number.isFinite(Number(v));
const n=(v)=>finite(v)?Number(v):0;
export const executionCapital=(e)=>EXECUTION_ATTACKS.includes(e?.conceptName)&&!isShadowSaintEntry(e);
// LIVE entry_pending may store the PLANNED count before any BUY. A positive
// reservation is not a fill. Only authoritative receipt metadata makes those
// partial positions eligible for capital display; trading reservations stay intact.
export const hasConfirmedEntryFill=(e)=>e?.status!=='entry_pending'||e?.mode!=='LIVE'||(
  e?.entryConfig?.entryFillProof?.authoritative===true&&Number(e.entryConfig.entryFillProof.filledCount)>0
  && Number(e.entryConfig.entryFillProof.filledCount)===Number(e.count));
// Broker-flat proves exposure has gone, not its exit proceeds. A local closure
// must retain that distinction after SQL projection, restart and pagination.
// Reporting only: this never grants entry/exit/recovery authority.
export const FINANCIAL_CLOSURE_REVISION='R15-BROKER-FLAT-ECONOMIC-TRUTH';
export const unresolvedFundedCapital=(e)=>executionCapital(e)&&e?.mode==='LIVE'
  &&Number(e.count)>0&&!!e.entryOrderId&&e.entryConfig?.entryFillProof?.authoritative===true
  &&(e.status==='reconciliation_orphaned'||(e.status==='closed'
    &&(e.closeReason==='broker_zero_inventory_closed'||e.postExitState?.brokerZeroInventoryClose!=null)
    &&e.postExitState?.brokerZeroInventoryClose?.economicClosure!==true));
// One SQL rendering of the same read contract. The optional identifier is
// internal-only; validate it so callers cannot supply arbitrary SQL fragments.
export function unresolvedFundedSql(alias=''){
  if(alias&&!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(alias))throw Error('invalid_financial_sql_alias');
  const p=alias?alias+'.':'';
  return `(${p}concept_name in (${EXECUTION_ATTACKS.map(x=>"'"+x+"'").join(',')})
    and coalesce(${p}execution_class,'CAPITAL')<>'SHADOW_SAINT'
    and coalesce(${p}entry_config->>'executionClass','CAPITAL')<>'SHADOW_SAINT'
    and ${p}mode='LIVE' and ${p}count>0 and coalesce(${p}entry_order_id,'')<>''
    and coalesce(${p}entry_config#>'{entryFillProof,authoritative}','false'::jsonb)='true'::jsonb
    and (${p}status='reconciliation_orphaned' or (${p}status='closed'
      and (coalesce(${p}close_reason,'')='broker_zero_inventory_closed'
        or coalesce(${p}post_exit_state->'brokerZeroInventoryClose','null'::jsonb)<>'null'::jsonb)
      and coalesce(${p}post_exit_state#>'{brokerZeroInventoryClose,economicClosure}','false'::jsonb)<>'true'::jsonb)))`;
}
export const UNRESOLVED_FUNDED_SQL=unresolvedFundedSql();
export function financialHistoryState(e){
  const unresolved=unresolvedFundedCapital(e);
  return {financialClosureRevision:FINANCIAL_CLOSURE_REVISION,
    financialReconciliationRequired:unresolved,economicStateComplete:!unresolved,
    recordedPnlCents:finite(e?.pnlCents)?Number(e.pnlCents):null,
    confirmedPnlCents:unresolved?null:finite(e?.pnlCents)?Number(e.pnlCents):null};
}
export const actualOpenExposure=(e)=>EXPOSURE_STATUSES.includes(String(e?.status))&&Number(e?.remainingCount)>0&&hasConfirmedEntryFill(e);
// An unconfirmed LIVE BUY may have reached Kalshi; do not report a complete
// account-wide open-position valuation before its status/quantity is proven.
// This is READ-ONLY reporting. It does not reserve, retry or authorize orders.
export const hasUnvaluedLivePendingExposure=(e)=>e?.status==='entry_pending'&&e?.mode==='LIVE'
  &&Number(e?.remainingCount)>0&&!actualOpenExposure(e);
export const ACTUAL_OPEN_SQL="status in ('open','exit_pending','entry_pending','pending_recovery') and remaining_count>0 and (status<>'entry_pending' or mode<>'LIVE' or (coalesce(entry_config#>>'{entryFillProof,authoritative}','false')='true' and coalesce((entry_config#>>'{entryFillProof,filledCount}')::numeric,0)>0 and (entry_config#>>'{entryFillProof,filledCount}')::numeric=count))";
export const UNVALUED_LIVE_PENDING_SQL="status='entry_pending' and mode='LIVE' and remaining_count>0 and not ("+ACTUAL_OPEN_SQL+")";
export function dashboardReportingStartMs(s){
  const period=s?.mode==='LIVE'?s?.liveDashboardStartMs:s?.mode==='SIMULATION'?s?.simulationDashboardStartMs:null;
  const start=Number(period||0),epoch=Number(s?.resetTimestampMs||0);
  return Math.max(0,Number.isSafeInteger(epoch)?epoch:0,Number.isSafeInteger(start)?start:0);
}
export function executionScopeMatches(e,s,{ignoreReset=false}={}){
  return !!e&&!e.archived&&['systemName','ownerId','mode'].every(k=>String(e[k]??'')===String(s[k]??''))
    // Open exposure is authoritative across dashboard sessions and restarts;
    // the epoch restricts only historic/closed session performance. This
    // predicate is reporting-only and never grants entry/exit authority.
    &&(ignoreReset||actualOpenExposure(e)||hasUnvaluedLivePendingExposure(e)||Number(e.openedAtMs)>=dashboardReportingStartMs(s));
}
/** Mark at a verified current best bid. This is NOT a full-depth liquidation claim. */
export function executionValuation(e,quote,settings={},now=Date.now()){
  const remaining=Math.max(0,n(e?.remainingCount)),count=Math.max(0,n(e?.count));
  if(!actualOpenExposure(e))return {complete:true,unrealizedCents:0,remainingMarketValueCents:0,priceCents:null,atMs:null,source:'no_open_exposure'};
  if(!(count>0)||remaining>count||!finite(e?.entryPriceCents))return {complete:false,unrealizedCents:null,remainingMarketValueCents:null,priceCents:null,reason:'invalid_position_quantity_or_basis'};
  const status=String(quote?.status||'').toLowerCase(),result=String(quote?.result||'').toLowerCase();
  const settled=['finalized','settled'].includes(status)&&['yes','no'].includes(result);
  const determinedUnsettled=['determined','closed'].includes(status)&&['yes','no'].includes(result);
  const observedAt=n(quote?.quoteAtMs||quote?.updatedAtMs);
  const fresh=quote?.ticker===e.ticker&&observedAt>0&&observedAt<=now&&now-observedAt<=15000&&!quote?.bookInvalid;
  let price=null,source=null;
  if((determinedUnsettled||(settled&&e.mode==='LIVE'))&&quote?.ticker===e.ticker&&observedAt>0&&observedAt<=now){
    // Outcome-known is not a paid broker settlement or a realized SELL. Do
    // not label its prospective payout as a complete capital valuation. Even
    // a finalized public market result does not prove this account's fills,
    // remaining inventory or payout. LIVE becomes complete only after the
    // broker reconciliation durably closes the position.
    return {complete:false,priceCents:result==='yes'?100:0,atMs:observedAt,
      source:'outcome_known_settlement_unverified',unrealizedCents:null,
      remainingMarketValueCents:null,reason:'broker_settlement_not_reconciled'};
  }
  if(settled&&quote?.ticker===e.ticker&&observedAt>0&&observedAt<=now){price=result==='yes'?100:0;source='verified_terminal_payout';}
  else if(fresh&&status==='active'&&finite(quote.yesBid)&&Number(quote.yesBid)>0&&Number(quote.yesBid)<=100){price=Number(quote.yesBid);source='fresh_best_bid_mark_not_full_depth';}
  if(price===null)return {complete:false,unrealizedCents:null,remainingMarketValueCents:null,priceCents:null,atMs:observedAt||null,reason:'current_executable_mark_unavailable'};
  const entryFee=capitalStoredEntryFee(e)??(finite(e.entryFeeCents)?Number(e.entryFeeCents):n(settings.simFeeCents)*count);
  const entryFeeRemaining=entryFee*remaining/count;
  const exitFee=settled?0:capitalExitFee(e,remaining,price)??(e.mode==='LIVE'
    ?kalshiGeneralTakerFeeEstimateCents({count:remaining,priceCents:price})
    :n(settings.simFeeCents)*remaining);
  return {complete:true,priceCents:price,atMs:observedAt,source,entryFeeRemainingCents:entryFeeRemaining,
    estimatedExitFeeCents:exitFee,unrealizedCents:(price-n(e.entryPriceCents))*remaining-entryFeeRemaining-exitFee,
    remainingMarketValueCents:price*remaining-exitFee};
}
export function emptyExecutionStats(name){return {name,open:0,closed:0,unresolvedClosed:0,closedHistory:0,pending:0,unverifiedBuyIntents:0,wins:0,losses:0,scratches:0,total:0,winRate:0,
  unreconciled:0,financialComplete:true,realizedCents:0,knownRealizedCents:0,knownFeesCents:0,feesComplete:true,closedRealizedCents:0,partialRealizedCents:0,unrealizedCents:0,knownUnrealizedCents:0,
  valuationComplete:true,missingValuations:0,avgEntryCents:0,dayRealizedCents:0,weekRealizedCents:0,monthRealizedCents:0,yearRealizedCents:0,
  periodsComplete:{day:true,week:true,month:true,year:true}};}
export function combineExecutionStats(byAttack){
  const out=emptyExecutionStats('Lightning Plasma + genuine legacy capital');
  for(const a of Object.values(byAttack)){
    for(const k of ['open','closed','unresolvedClosed','closedHistory','pending','unverifiedBuyIntents','unreconciled','wins','losses','scratches','total','knownRealizedCents','knownFeesCents','closedRealizedCents','partialRealizedCents','knownUnrealizedCents','missingValuations'])out[k]+=n(a[k]);
    out.feesComplete&&=a.feesComplete!==false;
    for(const p of ['day','week','month','year']){
      out.periodsComplete[p]&&=a.periodsComplete?.[p]!==false;
      const knownKey=`known${p[0].toUpperCase()}${p.slice(1)}RealizedCents`;
      out[`${p}RealizedCents`]+=n(a[knownKey]??a[`${p}RealizedCents`]);
    }
  }
  out.financialComplete=out.unreconciled===0;
  out.realizedCents=out.financialComplete?out.knownRealizedCents:null;
  out.winRate=out.closed?out.wins/out.closed:0;
  // Open-position marks are independent from unresolved historical realized
  // economics. A missing/unauthenticated CURRENT mark still fails closed.
  out.valuationComplete=out.missingValuations===0;
  out.unrealizedCents=out.valuationComplete?out.knownUnrealizedCents:null;
  for(const p of ['day','week','month','year']){
    out[`known${p[0].toUpperCase()}${p.slice(1)}RealizedCents`]=out[`${p}RealizedCents`];
    if(!out.periodsComplete[p])out[`${p}RealizedCents`]=null;
  }
  return out;
}
const localFormatter=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'});
const localDate=(ms)=>{const p=Object.fromEntries(localFormatter.formatToParts(new Date(ms)).map(x=>[x.type,x.value]));return {year:p.year,month:p.year+'-'+p.month,day:Date.UTC(+p.year,+p.month-1,+p.day)};};
function eventInPeriod(ms,period,now){const t=localDate(ms),d=localDate(now),week=d.day-((new Date(d.day).getUTCDay()+6)%7)*86400000;
  return period==='day'?t.day===d.day:period==='week'?t.day>=week&&t.day<=d.day:period==='month'?t.month===d.month:t.year===d.year;}
function unresolvedPeriodCompleteness(a,e,now){
  // The unknown closure belongs somewhere between entry and the confirmed
  // local flat observation; never insert a made-up realization timestamp.
  const latest=Math.min(now,n(e.closedAtMs)||now),earliest=n(e.openedAtMs);
  for(const p of ['day','week','month','year'])if((latest>0&&eventInPeriod(latest,p,now))
    ||(earliest>0&&eventInPeriod(earliest,p,now)))a.periodsComplete[p]=false;
}
function finalizeExecutionStats(a){
  a.closedHistory=a.closed+a.unresolvedClosed;
  a.knownRealizedCents=a.realizedCents;
  a.realizedCents=a.financialComplete?a.knownRealizedCents:null;
  a.avgEntryCents=a.total?a.avgEntryCents/a.total:0;a.winRate=a.closed?a.wins/a.closed:0;
  a.valuationComplete=a.missingValuations===0;a.unrealizedCents=a.valuationComplete?a.knownUnrealizedCents:null;
  for(const p of ['day','week','month','year']){
    a[`known${p[0].toUpperCase()}${p.slice(1)}RealizedCents`]=a[`${p}RealizedCents`];
    if(!a.periodsComplete[p])a[`${p}RealizedCents`]=null;
  }
}
/** Bounded legacy/offline reader: time-uncertain historic partials are NOT fabricated. */
export function statisticsFromRows(rows,settings,{getQuote=()=>null,now=Date.now()}={}){
  const byAttack=Object.fromEntries(EXECUTION_ATTACKS.map(x=>[x,emptyExecutionStats(x)]));
  for(const e of rows){
    if(!executionCapital(e)||!executionScopeMatches(e,settings,{ignoreReset:true}))continue;
    const a=byAttack[e.conceptName];
    if(unresolvedFundedCapital(e)){
      // Pre-reset broker-orphaned funded exposure remains an UNKNOWN CURRENT
      // mark even though its historical realized amounts belong outside this
      // dashboard session. Do not import old P/L or erase its exposure risk.
      if(!executionScopeMatches(e,settings)){
        if(e.status==='reconciliation_orphaned'&&Number(e.remainingCount)>0)a.missingValuations++;
        continue;
      }
      a.unreconciled++;a.financialComplete=false;a.feesComplete=false;
      if(e.status==='reconciliation_orphaned')a.missingValuations++;
      if(e.status==='closed'&&executionScopeMatches(e,settings))a.unresolvedClosed++;
      a.realizedCents+=n(e.pnlCents);a.partialRealizedCents+=n(e.pnlCents);
      a.knownFeesCents+=n(e.entryFeeCents)+n(e.exitFeeCents);
      unresolvedPeriodCompleteness(a,e,now);continue;
    }
    if(!executionScopeMatches(e,settings))continue;
    const closed=e.status==='closed'&&Number(e.count)>0,open=actualOpenExposure(e);
    if(!closed&&!open){if(e.status==='entry_pending'){a.pending++;if(e.mode==='LIVE'&&!e.entryOrderId&&e.entryConfig?.entryFillProof?.authoritative!==true)a.unverifiedBuyIntents++;if(hasUnvaluedLivePendingExposure(e))a.missingValuations++;}continue;}
    a.total++;a.avgEntryCents+=n(e.entryPriceCents);
    a.knownFeesCents+=n(e.entryFeeCents)+n(e.exitFeeCents);
    a.realizedCents+=n(e.pnlCents);
    if(closed){a.closed++;a.closedRealizedCents+=n(e.pnlCents);if(n(e.pnlCents)>0)a.wins++;else if(n(e.pnlCents)<0)a.losses++;else a.scratches++;}
    else {a.open++;a.partialRealizedCents+=n(e.pnlCents);const v=executionValuation(e,getQuote(e.ticker),settings,now);if(v.complete)a.knownUnrealizedCents+=v.unrealizedCents;else a.missingValuations++;
      if(v.reason==='broker_settlement_not_reconciled'&&e.mode==='LIVE'){a.unreconciled++;a.financialComplete=false;a.feesComplete=false;unresolvedPeriodCompleteness(a,e,now);}}
    if(n(e.pnlCents)!==0){
      const earliest=n(e.openedAtMs),latest=closed?n(e.closedAtMs):now;
      for(const p of ['day','week','month','year']){
        if(earliest>0&&latest>0&&eventInPeriod(earliest,p,now)&&eventInPeriod(latest,p,now))a[`${p}RealizedCents`]+=n(e.pnlCents);
        else if(latest>0&&eventInPeriod(latest,p,now))a.periodsComplete[p]=false;
      }
    }
  }
  for(const a of Object.values(byAttack))finalizeExecutionStats(a);
  return {byAttack,combined:combineExecutionStats(byAttack)};
}
export function statisticsFromSnapshot(snapshot,settings,{getQuote=()=>null,now=Date.now()}={}){
  const byAttack=Object.fromEntries(EXECUTION_ATTACKS.map(x=>[x,emptyExecutionStats(x)]));
  for(const r of snapshot.aggregates||[]){
    const a=byAttack[r.concept_name];if(!a)continue;
    for(const k of ['open','closed','pending','wins','losses','scratches','total'])a[k]=n(r[k]);
    a.unresolvedClosed=n(r.unresolved_closed);a.unverifiedBuyIntents=n(r.unverified_buy_intents);
    a.closedRealizedCents=n(r.closed_realized_cents);a.partialRealizedCents=n(r.partial_realized_cents);
    a.realizedCents=a.closedRealizedCents+a.partialRealizedCents;a.avgEntryCents=n(r.avg_entry_cents);
    a.knownFeesCents=n(r.known_fees_cents);
    a.missingValuations+=n(r.unvalued_live_pending);
  }
  for(const r of snapshot.periods||[]){const a=byAttack[r.concept_name];if(!a)continue;for(const p of ['day','week','month','year']){a.periodsComplete[p]=Number(r[`${p}_unknown`]||0)===0;a[`${p}RealizedCents`]=n(r[`${p}_realized_cents`]);}}
  for(const r of snapshot.unresolvedAggregates||[]){
    const a=byAttack[r.concept_name];if(!a)continue;
    a.unreconciled+=n(r.unreconciled);a.financialComplete=a.unreconciled===0;a.feesComplete=a.financialComplete;
    a.missingValuations+=n(r.unvalued_reconciliation_orphans);
    a.realizedCents+=n(r.known_realized_cents);a.partialRealizedCents+=n(r.known_realized_cents);a.knownFeesCents+=n(r.known_fees_cents);
    for(const p of ['day','week','month','year'])if(Number(r[`${p}_unknown`]||0)>0)a.periodsComplete[p]=false;
  }
  for(const e of snapshot.unresolvedAggregates?[]:(snapshot.unresolvedRows||[])){
    if(!unresolvedFundedCapital(e)||!executionScopeMatches(e,settings,{ignoreReset:true}))continue;
    const a=byAttack[e.conceptName];a.unreconciled++;a.financialComplete=false;a.feesComplete=false;
    if(e.status==='reconciliation_orphaned')a.missingValuations++;
    a.realizedCents+=n(e.pnlCents);a.partialRealizedCents+=n(e.pnlCents);a.knownFeesCents+=n(e.entryFeeCents)+n(e.exitFeeCents);
    unresolvedPeriodCompleteness(a,e,now);
  }
  const observedCounts=Object.fromEntries(EXECUTION_ATTACKS.map(x=>[x,0]));
  for(const e of snapshot.openRows||[]){
    if(!executionCapital(e)||!executionScopeMatches(e,settings)||!actualOpenExposure(e))continue;
    const a=byAttack[e.conceptName];observedCounts[e.conceptName]++;
    const v=executionValuation(e,getQuote(e.ticker),settings,now);if(v.complete)a.knownUnrealizedCents+=v.unrealizedCents;else a.missingValuations++;
    if(v.reason==='broker_settlement_not_reconciled'&&e.mode==='LIVE'){a.unreconciled++;a.financialComplete=false;a.feesComplete=false;unresolvedPeriodCompleteness(a,e,now);}
  }
  for(const a of Object.values(byAttack)){
    if(observedCounts[a.name]!==a.open)throw Error('execution_reporting_snapshot_count_mismatch');
    // SQL already returned the arithmetic average, whereas the row reader
    // accumulates an entry-price sum before this common finalization.
    a.avgEntryCents*=a.total;finalizeExecutionStats(a);
  }
  return {byAttack,combined:combineExecutionStats(byAttack)};
}
export function simulationAccountValue(openRows,cashCents,settings,{getQuote=()=>null,now=Date.now()}={}){
  if(!finite(cashCents))return null;
  let equity=Number(cashCents);
  for(const e of openRows){
    if(!PORTFOLIO_CONCEPTS.has(e.conceptName)||isShadowSaintEntry(e)||!executionScopeMatches(e,settings,{ignoreReset:true})||!actualOpenExposure(e))continue;
    const v=executionValuation(e,getQuote(e.ticker),settings,now);if(!v.complete)return null;equity+=v.remainingMarketValueCents;
  }
  return equity;
}
/** The journal records cumulative-PNL DELTAS, in the same transaction as sag_entries.
 * Replay with unchanged economic columns posts zero events. Legacy ranges preserve
 * totals but cannot invent the dates of historic partial fills.
 */
export const EXECUTION_REPORT_MIGRATION_SQL=`
 create table if not exists sag_execution_realizations_v3(
   id bigserial primary key,entry_id text not null references sag_entries(id),event_key text,
   amount_cents double precision not null,earliest_ms bigint not null,latest_ms bigint not null,
   time_basis text not null,unique(entry_id,event_key)
 );
 create index if not exists sag_execution_realizations_v3_entry on sag_execution_realizations_v3(entry_id,latest_ms);
 create or replace function sag_execution_realization_v3() returns trigger language plpgsql as $$
 declare delta double precision;at_ms bigint;basis text;receipt_ms bigint;
 begin
   if NEW.concept_name not in (${EXECUTION_ATTACKS.map(name=>"'"+name+"'").join(',')}) or coalesce(NEW.execution_class,'CAPITAL')='SHADOW_SAINT'
     or coalesce(NEW.entry_config->>'executionClass','CAPITAL')='SHADOW_SAINT' then return NEW;end if;
   at_ms:=(extract(epoch from clock_timestamp())*1000)::bigint;
   basis:='ledger_posting';
   -- One original BOR1 broker-flat closure may be rehabilitated only after an
   -- authenticated receipt. Its historical economic booking belongs to the
   -- proven broker timestamp, never the day the audit happened to run.
   if TG_OP='UPDATE' and OLD.status='closed'
     and OLD.close_reason='broker_zero_inventory_closed'
     and OLD.post_exit_state#>>'{brokerZeroInventoryClose,economicClosure}'='false'
     and NEW.post_exit_state#>>'{brokerZeroInventoryClose,economicClosure}'='true'
     and coalesce(NEW.post_exit_state#>>'{brokerZeroInventoryClose,verifiedReceiptAtMs}','') ~ '^[0-9]{13}$'
     then
       receipt_ms:=(NEW.post_exit_state#>>'{brokerZeroInventoryClose,verifiedReceiptAtMs}')::bigint;
       if receipt_ms>=NEW.opened_at_ms and receipt_ms<=at_ms+30000 then
         at_ms:=receipt_ms;basis:='authenticated_broker_receipt';
       end if;
   end if;
   if TG_OP='INSERT' then
     insert into sag_execution_realizations_v3(entry_id,event_key,amount_cents,earliest_ms,latest_ms,time_basis)
       values(NEW.id,'initial',NEW.pnl_cents,at_ms,at_ms,'ledger_posting') on conflict do nothing;
   else
     delta:=NEW.pnl_cents-OLD.pnl_cents;
     if delta<>0 then insert into sag_execution_realizations_v3(entry_id,amount_cents,earliest_ms,latest_ms,time_basis)
       values(NEW.id,delta,at_ms,at_ms,basis);end if;
   end if;
   return NEW;
 end; $$;
 -- Snapshot existing cumulative economics exactly once. The possible booking
 -- interval is disclosed; no fictional per-fill historical timestamp is created.
 insert into sag_execution_realizations_v3(entry_id,event_key,amount_cents,earliest_ms,latest_ms,time_basis)
   select e.id,'initial',e.pnl_cents,e.opened_at_ms,
     greatest(e.opened_at_ms,coalesce(e.closed_at_ms,(extract(epoch from clock_timestamp())*1000)::bigint)),
     'legacy_time_interval'
   from sag_entries e where e.concept_name in (${EXECUTION_ATTACKS.map(name=>"'"+name+"'").join(',')})
   and coalesce(e.execution_class,'CAPITAL')<>'SHADOW_SAINT' and coalesce(e.entry_config->>'executionClass','CAPITAL')<>'SHADOW_SAINT'
   and not exists(select 1 from sag_execution_realizations_v3 j where j.entry_id=e.id) on conflict do nothing;
 drop trigger if exists sag_execution_realization_observer_v3 on sag_entries;
 create trigger sag_execution_realization_observer_v3 after insert or update of pnl_cents on sag_entries
   for each row execute function sag_execution_realization_v3();
 alter table sag_snapshots add column if not exists reporting_version text;
 alter table sag_snapshots add column if not exists reporting_scope jsonb;
 alter table sag_snapshots add column if not exists reporting_detail jsonb;
 alter table sag_snapshots alter column portfolio_value_cents drop not null;
 alter table sag_snapshots alter column realized_pnl_cents drop not null;
 alter table sag_snapshots alter column hunter_realized_pnl_cents drop not null;
 alter table sag_snapshots alter column unrealized_pnl_cents drop not null;
 alter table sag_snapshots alter column hunter_unrealized_pnl_cents drop not null;
`;
