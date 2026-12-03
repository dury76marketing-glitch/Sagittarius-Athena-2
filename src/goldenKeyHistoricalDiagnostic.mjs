/** A9: read-only historical research; no execution or learning authority.
 * Single bounded native read transaction per request, no retained row cache.
 * Pagination freezes the opening-time membership boundary, not mutable rows.
 */
import {createHash,createHmac,randomBytes,timingSafeEqual} from 'node:crypto';
import {PORTFOLIO_CONCEPTS} from './doctrine.mjs';
import {EXECUTION_ATTACKS,UNRESOLVED_FUNDED_SQL} from './executionReporting.mjs';

export const GOLDEN_KEY_VERSION='GK-HISTORICAL-1';
export const GOLDEN_KEY_PAGE_MAX_BYTES=1_000_000;
export const GOLDEN_KEY_SUMMARY_MAX_BYTES=250_000;
export const GOLDEN_KEY_PATH='/api/diagnostics/golden-key/download';
const MAX_ROWS=200,DEFAULT_ROWS=150,MAX_ID=512,MAX_MS=8_640_000_000_000_000;
const modes=new Set(['SIMULATION','LIVE']);
const histories=new Set(['all','current','archived','unarchived']);
const targets=[25,35,45,50];
const cursorKey=randomBytes(32),active=new WeakSet();
const sha=s=>createHash('sha256').update(s).digest('hex');
const mac=s=>createHmac('sha256',cursorKey).update(s).digest();
const size=x=>Buffer.byteLength(JSON.stringify(x),'utf8');
const num=x=>x==null||typeof x==='boolean'||(typeof x==='string'&&!x.trim())||!['number','string'].includes(typeof x)||!Number.isFinite(Number(x))?null:Number(x);
const near=(a,b)=>a!=null&&b!=null&&Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-6;
const moneyNear=(a,b)=>near(a,b)||(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-10*Math.max(1,Math.abs(a),Math.abs(b)));
const integer=x=>Number.isSafeInteger(num(x))&&num(x)>=0&&num(x)<=MAX_MS?num(x):null;
const text=(x,max=256)=>typeof x==='string'&&x.length>0&&x.length<=max?x:null;
const bool=x=>x===true||x==='true'?true:x===false||x==='false'?false:null;
const price=x=>num(x)!=null&&num(x)>=0&&num(x)<=100?num(x):null;
const nonnegative=x=>num(x)!=null&&num(x)>=0?num(x):null;
const pct=(n,d)=>d>0?100*n/d:null;
const fail=(code,status=400)=>Object.assign(new Error(code),{code,status});
const sqlLiteral=x=>"'"+String(x).replaceAll("'","''")+"'";
const executionSql=EXECUTION_ATTACKS.map(sqlLiteral).join(',');
const earlyExits=['athena_x1_exit','infinity_break','atomic_thunder_cashout','hard_stop_loss','manual_cashout','ultimate_profit_guard','apex_profit_guard','protected_runner_intelligence','golden_eye_cashout','golden_eye_exit'];
const knownReasons=['settlement_win','settlement_loss',...earlyExits];

export const GOLDEN_KEY_LIMITATIONS=Object.freeze([
  'Historical rows are recorded local ledger evidence, not fresh broker verification.',
  'SIMULATION and LIVE are separate report books. Shadow and unattributed Athena are not capital.',
  'Archived open/pending rows remain unfinished, not settlement losses or zero-return closed trades.',
  'Close reason describes the final recorded exit; earlier partial exits may exist.',
  'Net P&L is stored whole-position cents after recorded fees; fees are not subtracted again.',
  'Peak quote/mark is not evidence that the whole position could have been sold at that price.',
  'Post-exit executable maxima/minima are observed modeled counterfactuals, not an ordered replay or guaranteed fills.',
  'A research window marked complete does not imply a known final market outcome.',
  'Higher target reachability on historical entries does not simulate changed admission, exit ordering, stops, fees or capacity.',
  'Separate pages are separate read-only snapshots. The opening-time cutoff bounds membership, not later row updates. Completion is a cursor traversal with initial/final count agreement, not proof of an identical multi-page snapshot.',
  'Only the current system and owner, and one explicitly attributed mode, are selected. Rows with unknown owner/mode and other owners are not inferred.',
  'No backfill, historical quote reconstruction or cross-owner inference is performed.'
]);

function scopeFrom(settings,selectedMode,history){
  const systemName=text(settings?.systemName,256),ownerId=text(settings?.ownerId,512),runtimeMode=settings?.mode;
  const resetEpoch=integer(settings?.resetTimestampMs??0);
  const dashboardStartMs=integer((selectedMode==='LIVE'?settings?.liveDashboardStartMs:settings?.simulationDashboardStartMs)??0);
  if(!systemName||!ownerId||!modes.has(runtimeMode)||!modes.has(selectedMode)||resetEpoch===null||dashboardStartMs===null)throw fail('golden_key_scope_unavailable',503);
  return {systemName,ownerId,mode:selectedMode,runtimeMode,resetEpoch,dashboardStartMs,
    reportingStartMs:history==='current'?Math.max(resetEpoch,dashboardStartMs):0};
}
function one(params,key){const all=params.getAll(key);if(all.length>1)throw fail('golden_key_duplicate_parameter');return all[0]??null;}
function intParam(params,key,defaultValue,max=MAX_MS){const raw=one(params,key);if(raw===null)return defaultValue;if(!/^(0|[1-9]\d{0,15})$/.test(raw)||integer(raw)===null||Number(raw)>max)throw fail('golden_key_invalid_'+key);return Number(raw);}
function encodeCursor(value){const body=Buffer.from(JSON.stringify(value)).toString('base64url');return body+'.'+mac(body).toString('base64url');}
function decodeCursor(token){
  if(typeof token!=='string'||token.length>4096||!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token))throw fail('golden_key_invalid_cursor');
  const [body,sig]=token.split('.');const supplied=Buffer.from(sig,'base64url'),expected=mac(body);
  if(supplied.length!==expected.length||!timingSafeEqual(supplied,expected))throw fail('golden_key_cursor_expired_or_invalid',409);
  let value;try{value=JSON.parse(Buffer.from(body,'base64url').toString('utf8'));}catch{throw fail('golden_key_invalid_cursor');}
  if(!value||value.version!==GOLDEN_KEY_VERSION||!text(value.scopeHash,64)||integer(value.cutoffMs)===null||integer(value.afterMs)===null||!text(value.afterId,MAX_ID)||!Number.isSafeInteger(value.page)||value.page<2||!Number.isSafeInteger(value.scanned)||value.scanned<1||!Number.isSafeInteger(value.expected)||value.expected<0)throw fail('golden_key_invalid_cursor');
  return value;
}
export function parseGoldenKeyRequest(settings,params=new URLSearchParams(),now=Date.now()){
  const allowed=new Set(['mode','history','fromMs','toMs','epoch','limit','cursor']);
  for(const key of params.keys())if(!allowed.has(key))throw fail('golden_key_unknown_parameter');
  const mode=one(params,'mode')??settings?.mode,history=one(params,'history')??'all';
  if(!modes.has(mode)||!histories.has(history))throw fail('golden_key_invalid_book');
  const scope=scopeFrom(settings,mode,history),fromMs=intParam(params,'fromMs',0),toMs=intParam(params,'toMs',null),epoch=intParam(params,'epoch',null),limit=intParam(params,'limit',DEFAULT_ROWS,MAX_ROWS);
  if(limit<1||fromMs>now||(toMs!==null&&toMs<fromMs))throw fail('golden_key_invalid_window');
  const filter={history,fromMs,toMs,epoch,limit};
  const scopeHash=sha(JSON.stringify({scope,filter}));
  const rawCursor=one(params,'cursor'),cursor=rawCursor===null?null:decodeCursor(rawCursor);
  if(cursor&&(cursor.scopeHash!==scopeHash||cursor.cutoffMs>now||cursor.afterMs>cursor.cutoffMs))throw fail('golden_key_scope_changed_start_new_export',409);
  const cutoffMs=cursor?.cutoffMs??now;
  return {scope,filter,scopeHash,cutoffMs,afterMs:cursor?.afterMs??null,afterId:cursor?.afterId??null,
    page:cursor?.page??1,scanned:cursor?.scanned??0,expected:cursor?.expected??null};
}
export function goldenKeyScopeUnchanged(settings,request){
  try{return sha(JSON.stringify({scope:scopeFrom(settings,request.scope.mode,request.filter.history),filter:request.filter}))===request.scopeHash;}catch{return false;}
}
function sqlParameters(request){const {scope:s,filter:f}=request;return [s.systemName,s.ownerId,s.mode,f.history,s.reportingStartMs,f.fromMs,Math.min(f.toMs??request.cutoffMs,request.cutoffMs),f.epoch==null?null:String(f.epoch),[...PORTFOLIO_CONCEPTS]];}
// All runtime-supplied values are parameters. No unbounded raw JSON or secrets
// are returned. The existing financial closure exclusion is reused verbatim.
const targetExpr=`coalesce(entry_config#>>'{economicTarget,netPerOriginalContractCents}',entry_config#>>'{minProfitNetPerOriginalContractCents}',entry_config#>>'{infinityBreak,minimumNetPerOriginalContractCents}',entry_config#>>'{athenaExit,minimumProfitNetPerOriginalContractCents}')`;
const knownPostFinal=`post_exit_state->'finalized'='true'::jsonb AND ((post_exit_state->>'finalResult'='yes' AND post_exit_state->'finalPayoutCents'='100'::jsonb) OR (post_exit_state->>'finalResult'='no' AND post_exit_state->'finalPayoutCents'='0'::jsonb)) AND upper(coalesce(entry_config->>'side',entry_config#>>'{goldenSaintR17,instrument}','YES'))='YES'`;
const earlySql=earlyExits.map(sqlLiteral).join(',');
const baseSql=`WITH scoped AS (
  SELECT * FROM sag_entries
  WHERE system_name=$1 AND owner_id=$2 AND mode=$3 AND concept_name=ANY($9::text[])
    AND ($4::text='all' OR ($4='archived' AND archived) OR ($4='unarchived' AND NOT archived) OR ($4='current' AND NOT archived AND opened_at_ms >= $5::bigint))
    AND opened_at_ms >= $6::bigint AND opened_at_ms <= $7::bigint
    AND ($8::text IS NULL OR coalesce(entry_config->>'resetTimestampMs',entry_config#>>'{goldenSaintR17,resetEpoch}',entry_config#>>'{athenaCapital,resetEpoch}',shadow_epoch::text)=$8)
), classified AS (
 SELECT scoped.*,
   CASE WHEN execution_class='SHADOW_SAINT' OR entry_config->>'executionClass'='SHADOW_SAINT' THEN CASE WHEN concept_name='Athena Exclamation' THEN 'ATHENA_SHADOW' ELSE 'OTHER_SHADOW' END
    WHEN concept_name='Athena Exclamation' AND NOT (coalesce(execution_class,'')='CAPITAL' AND coalesce(entry_config->>'executionClass','')='CAPITAL' AND coalesce(entry_config#>>'{athenaCapital,version}','')='R45-ATHENA-CAPITAL-V1') THEN 'ATHENA_UNATTRIBUTED'
    WHEN concept_name IN (${executionSql}) THEN 'CAPITAL' ELSE 'LEGACY_CAPITAL' END AS book,
   CASE WHEN close_reason IN (${knownReasons.map(sqlLiteral).join(',')}) THEN close_reason WHEN coalesce(close_reason,'')='' THEN 'unknown' ELSE 'other_recorded_reason' END AS exit_category,
   CASE WHEN entry_price_cents>=0 AND entry_price_cents<100 THEN (floor(entry_price_cents/5)*5)::integer::text||'-'||((floor(entry_price_cents/5)*5+5)::integer)::text
        WHEN entry_price_cents=100 THEN '100' ELSE 'unknown' END AS price_band,
   CASE WHEN ${targetExpr} IN ('25','35','45','50') THEN ${targetExpr} WHEN ${targetExpr} IS NULL THEN 'unknown' ELSE 'other' END AS target_bucket,
   ((${UNRESOLVED_FUNDED_SQL}) OR (mode='LIVE' AND ((close_reason='broker_zero_inventory_closed' OR coalesce(post_exit_state->'brokerZeroInventoryClose','null'::jsonb)<>'null'::jsonb) AND post_exit_state#>'{brokerZeroInventoryClose,economicClosure}' IS DISTINCT FROM 'true'::jsonb OR (coalesce(post_exit_state->'brokerOwnershipQuarantine','null'::jsonb)<>'null'::jsonb AND post_exit_state#>'{brokerOwnershipQuarantine,economicClosure}' IS DISTINCT FROM 'true'::jsonb)))) AS unresolved_economics
 FROM scoped
), research AS (
 SELECT classified.*,
   (status='closed' AND count>0 AND count<'Infinity'::double precision AND remaining_count>=0 AND remaining_count<=0.000001 AND pnl_cents>'-Infinity'::double precision AND pnl_cents<'Infinity'::double precision AND NOT coalesce(unresolved_economics,false)) AS eligible_close,
   coalesce((${knownPostFinal}),false) AS stored_post_final,
   coalesce(jsonb_typeof(post_exit_state->'bestExecutableNetCents')='number',false) AS stored_post_best,
   coalesce(post_exit_state->'researchComplete'='true'::jsonb,false) AS stored_post_complete
 FROM classified
)`;
// Exact group counts in this transaction; finite grouping cardinality. The
// detailed post-exit validation and counterfactual arithmetic are in page rows.
export const GOLDEN_KEY_SUMMARY_SQL=baseSql+`
 SELECT book, CASE WHEN grouping(exit_category)=0 THEN 'exitReason' WHEN grouping(price_band)=0 THEN 'entryPriceBand' WHEN grouping(concept_name)=0 THEN 'attack' WHEN grouping(target_bucket)=0 THEN 'targetBucket' ELSE 'total' END AS dimension,
   CASE WHEN grouping(exit_category)=0 THEN exit_category WHEN grouping(price_band)=0 THEN price_band WHEN grouping(concept_name)=0 THEN concept_name WHEN grouping(target_bucket)=0 THEN target_bucket ELSE 'all' END AS bucket,
   count(*)::bigint AS records,count(*) FILTER(WHERE archived)::bigint AS archived_records,
   count(*) FILTER(WHERE status='closed')::bigint AS closed_rows,
   count(*) FILTER(WHERE eligible_close)::bigint AS closed,
   count(*) FILTER(WHERE eligible_close AND pnl_cents>0)::bigint AS wins,
   count(*) FILTER(WHERE eligible_close AND pnl_cents<0)::bigint AS losses,
   count(*) FILTER(WHERE eligible_close AND pnl_cents=0)::bigint AS scratches,
   count(*) FILTER(WHERE status='closed' AND NOT eligible_close)::bigint AS excluded_closed,
   count(*) FILTER(WHERE status='closed' AND coalesce(unresolved_economics,false))::bigint AS unresolved_closed,
   count(*) FILTER(WHERE archived AND status IN ('open','entry_pending','exit_pending','pending_recovery'))::bigint AS archived_unfinished,
   count(*) FILTER(WHERE NOT archived AND status IN ('open','entry_pending','exit_pending','pending_recovery'))::bigint AS unarchived_unfinished,
   coalesce(sum(pnl_cents) FILTER(WHERE eligible_close),0) AS realized_net_cents,
   coalesce(sum(pnl_cents) FILTER(WHERE eligible_close AND pnl_cents>0),0) AS winning_net_cents,
   coalesce(sum(pnl_cents) FILTER(WHERE eligible_close AND pnl_cents<0),0) AS losing_net_cents,
   coalesce(sum(entry_fee_cents+exit_fee_cents) FILTER(WHERE eligible_close AND entry_fee_cents>=0 AND entry_fee_cents<'Infinity'::double precision AND exit_fee_cents>=0 AND exit_fee_cents<'Infinity'::double precision),0) AS recorded_fees_cents,
   count(*) FILTER(WHERE eligible_close AND entry_fee_cents>=0 AND entry_fee_cents<'Infinity'::double precision AND exit_fee_cents>=0 AND exit_fee_cents<'Infinity'::double precision)::bigint AS fee_rows,
   count(*) FILTER(WHERE eligible_close AND stored_post_final)::bigint AS stored_post_final_rows,
   count(*) FILTER(WHERE eligible_close AND pnl_cents>0 AND exit_category IN (${earlySql}) AND stored_post_final)::bigint AS winning_early_stored_final_rows,
   count(*) FILTER(WHERE eligible_close AND pnl_cents>0 AND exit_category IN (${earlySql}) AND stored_post_final AND post_exit_state->>'finalResult'='yes')::bigint AS winning_early_stored_final_yes_rows,
   count(*) FILTER(WHERE eligible_close AND pnl_cents>0 AND exit_category IN (${earlySql}) AND stored_post_final AND post_exit_state->>'finalResult'='no')::bigint AS winning_early_stored_final_no_rows,
   count(*) FILTER(WHERE eligible_close AND stored_post_best)::bigint AS stored_post_best_rows,
   count(*) FILTER(WHERE eligible_close AND stored_post_complete)::bigint AS stored_post_complete_rows,
   count(*) FILTER(WHERE eligible_close AND closed_at_ms IS NULL)::bigint AS missing_close_time_rows,
   count(DISTINCT nullif(event_ticker,'')) FILTER(WHERE eligible_close)::bigint AS distinct_known_events,
   count(*) FILTER(WHERE eligible_close AND coalesce(event_ticker,'')='')::bigint AS missing_event_rows
 FROM research GROUP BY GROUPING SETS ((book),(book,exit_category),(book,price_band),(book,concept_name),(book,target_bucket))
 ORDER BY book,dimension,bucket`;
// Scalar-only allowlist. Text extracted from JSON is parsed conservatively in
// JS, preserving null/false/zero. Truncated strings are never used as identity.
const j=(column,path)=>{const p=`'{${path.split('.').join(',')}}'`,v=`(${column}#>${p})`,t=`(${column}#>>${p})`;return `CASE WHEN jsonb_typeof(${v}) IN ('number','boolean','string') AND octet_length(${t})<=2048 AND char_length(${t})<=512 THEN ${v} ELSE NULL END`;};
const object=(column,fields)=>{const list=Object.entries(fields),chunks=[];for(let i=0;i<list.length;i+=30)chunks.push(`jsonb_build_object(${list.slice(i,i+30).map(([k,p])=>`${sqlLiteral(k)},${j(column,p)}`).join(',')})`);return '('+chunks.join(' || ')+')';};
const cfgFields={release:'release',sourceRelease:'sourceRelease',build:'executionBuild.id',sourceSha256:'executionBuild.sourceSha256',executionClass:'executionClass',resetTimestampMs:'resetTimestampMs',saintEpoch:'goldenSaintR17.resetEpoch',athenaEpoch:'athenaCapital.resetEpoch',side:'side',instrument:'goldenSaintR17.instrument',stake:'stakeCents',modelStake:'model.stakeCents',configuredStake:'configuredStakeCents',multiply:'multiply',maximumSeats:'goldenSaintR17.maximumSeats',minEntry:'minEntryCents',maxEntry:'maxEntryCents',operatorMin:'operatorMinEntryCents',operatorMax:'operatorMaxEntryCents',modelMin:'model.minEntryCents',modelMax:'model.maxEntryCents',minRebound:'minReboundCents',modelRebound:'model.minReboundCents',minCrash:'minCrashCents',modelCrash:'model.minCrashCents',minTicks:'minUpwardTicks',modelTicks:'model.minUpwardTicks',maxSpread:'maxSpreadCents',modelSpread:'model.maxSpreadCents',parentRise:'parentEntryRiseCents',signalMinParentRise:'goldenSaintR17.signalEligibility.minimumParentRiseCents',signalParentPrice:'goldenSaintR17.signalEligibility.parentOriginalEntryCents',signalRebound:'goldenSaintR17.signalEligibility.reboundCents',signalCrash:'goldenSaintR17.signalEligibility.crashDepthCents',signalTicks:'goldenSaintR17.signalEligibility.upwardTicks',signalMinRebound:'goldenSaintR17.signalEligibility.minimumReboundCents',signalMinCrash:'goldenSaintR17.signalEligibility.minimumCrashCents',signalMinTicks:'goldenSaintR17.signalEligibility.minimumUpwardTicks',signalBid:'goldenSaintR17.signalEligibility.bidCents',signalAsk:'goldenSaintR17.signalEligibility.askCents',link:'goldenSaintR17.signalEligibility.linkEnabled',aurora:'auroraDamageControlPercent',auroraFrozen:'aurora.damageControlPercent',economicTarget:'economicTarget.netPerOriginalContractCents',profitTarget:'minProfitNetPerOriginalContractCents',infinityTarget:'infinityBreak.minimumNetPerOriginalContractCents',athenaTarget:'athenaExit.minimumProfitNetPerOriginalContractCents',profitAuthority:'profitAuthority',cardFingerprint:'goldenSaintR17.cardFingerprint',parentEntryId:'goldenSaintR17.parentEntryId',regularRootId:'goldenSaintR17.regularRootId',watchAuthorizationId:'goldenSaintR17.watchAuthorizationId',crashEpisodeId:'crashEpisodeId',clockKind:'sportingTimeAdmission.kind',clockExactStart:'sportingTimeAdmission.exactStartMs',clockSchedule:'sportingTimeAdmission.scheduleReferenceMs',clockLower:'sportingTimeAdmission.startLowerMs',clockUpper:'sportingTimeAdmission.startUpperMs',feePolicy:'capitalEconomicPolicy.version',modeledEntryFee:'modeledEntryFill.feeCents',entryFillAuthoritative:'entryFillProof.authoritative',entryFillCount:'entryFillProof.filledCount',entryFillFee:'entryFillProof.feePaidCents',virtualFeePolicy:'shadowSaint.feeModel.policyVersion',virtualFee:'shadowSaint.feeModel.simFeeCents'};
const postNumFields=['exitPriceCents','actualRealizedPnlCents','researchWindowHours','latestObservedAtMs','latestMarketPriceCents','deltaFromExitCents','latestExecutableBidCents','latestExecutableNetCents','latestExecutableAtMs','bestExecutableNetCents','bestExecutableBidCents','bestObservedAtMs','bestDeltaFromExitCents','worstExecutableNetCents','worstExecutableBidCents','worstObservedAtMs','worstDeltaFromExitCents','missedUpsideNetCents','lossAvoidedNetCents','finalPayoutCents','completedAtMs','lastPersistedAtMs'];
const postFields=Object.fromEntries([...postNumFields,'version','policyRevision','economicBasis','researchComplete','completionReason','finalized','finalResult'].map(k=>[k,k]));
const exitFields={settlementConfirmed:'settlementConfirmed',settlementPrice:'settlementPriceCents',brokerResult:'brokerSettlementProof.marketResult',brokerProofVersion:'brokerSettlementProof.version',modeledKind:'r50ModeledExitProof.last.kind',modeledResult:'r50ModeledExitProof.last.observation.result',modeledPayout:'r50ModeledExitProof.last.price',modeledProofVersion:'r50ModeledExitProof.version',modeledProofIncomplete:'r50ModeledExitProofIncomplete.reason',terminal:'terminal'};
export const GOLDEN_KEY_PAGE_SQL=baseSql+`
 SELECT CASE WHEN char_length(id)<=512 AND octet_length(id)<=2048 THEN id ELSE NULL END AS id,system_name,owner_id,concept_name,left(execution_class,64) AS execution_class,shadow_epoch,mode,archived,left(status,64) AS status,
  CASE WHEN char_length(ticker)<=512 THEN ticker ELSE NULL END AS ticker,CASE WHEN char_length(event_ticker)<=512 THEN event_ticker ELSE NULL END AS event_ticker,CASE WHEN char_length(source_trade_id)<=512 THEN source_trade_id ELSE NULL END AS source_trade_id,opened_at_ms,updated_at_ms,closed_at_ms,game_start_time_ms,
  entry_price_cents,exit_price_cents,peak_price_cents,lowest_price_after_entry_cents,mae_cents,spread_at_entry_cents,
  count,remaining_count,pnl_cents,entry_fee_cents,exit_fee_cents,exit_filled_count,exit_notional_cents,CASE WHEN char_length(close_reason)<=512 THEN close_reason ELSE NULL END AS close_reason,research_tracking_complete,
  book,exit_category,price_band,target_bucket,eligible_close,coalesce(unresolved_economics,false) AS unresolved_economics,
  ${object('entry_config',cfgFields)} AS frozen_fields,
  ${object('post_exit_state',postFields)} AS research_fields,
  ${object('exit_execution_state',exitFields)} AS exit_fields,
  (coalesce(entry_order_id,'')<>'') AS has_entry_order
 FROM research WHERE ($10::bigint IS NULL OR (opened_at_ms,id)>($10::bigint,$11::text))
 ORDER BY research.opened_at_ms,research.id LIMIT $12::integer`;
export const GOLDEN_KEY_COUNT_SQL=baseSql+` SELECT count(*)::bigint AS records FROM scoped`;

function presentNumber(...values){for(const x of values){const v=num(x);if(v!==null)return v;}return null;}
function frozenFields(row){
  const c=row.frozen_fields||{},epochValues=[integer(c.resetTimestampMs),integer(c.saintEpoch),integer(c.athenaEpoch),integer(row.shadow_epoch)].filter(v=>v!==null);
  const entryEpoch=epochValues[0]??null;
  return {entryEpoch,epochConflict:new Set(epochValues).size>1,release:text(c.build)||text(c.release)||text(c.sourceRelease),sourceSha256:text(c.sourceSha256,64),
    side:text(c.side,8)||text(c.instrument,8),stakeCents:presentNumber(c.stake,c.modelStake,c.configuredStake),multiply:num(c.multiply),maximumSeats:num(c.maximumSeats),
    minEntryCents:presentNumber(c.operatorMin,c.minEntry,c.modelMin),maxEntryCents:presentNumber(c.operatorMax,c.maxEntry,c.modelMax),
    maxSpreadCents:presentNumber(c.maxSpread,c.modelSpread),parentRiseCents:presentNumber(c.signalMinParentRise,c.parentRise),minimumReboundCents:presentNumber(c.signalMinRebound,c.minRebound,c.modelRebound),minimumCrashCents:presentNumber(c.signalMinCrash,c.minCrash,c.modelCrash),minimumUpwardTicks:presentNumber(c.signalMinTicks,c.minTicks,c.modelTicks),
    linkEnabled:bool(c.link),auroraPercent:presentNumber(c.aurora,c.auroraFrozen),profitTargetNetCentsPerOriginalContract:presentNumber(c.economicTarget,c.profitTarget,c.infinityTarget,c.athenaTarget),profitAuthority:text(c.profitAuthority),
    cardFingerprint:text(c.cardFingerprint),parentEntryId:text(c.parentEntryId,MAX_ID),regularRootId:text(c.regularRootId,MAX_ID),watchAuthorizationId:text(c.watchAuthorizationId,MAX_ID),crashEpisodeId:text(c.crashEpisodeId,MAX_ID),
    actualReboundCents:num(c.signalRebound),actualCrashCents:num(c.signalCrash),actualUpwardTicks:num(c.signalTicks),parentOriginalEntryCents:price(c.signalParentPrice),signalBidCents:price(c.signalBid),signalAskCents:price(c.signalAsk),
    actualParentRiseCents:price(c.signalBid)!=null&&price(c.signalParentPrice)!=null?price(c.signalBid)-price(c.signalParentPrice):null,
    clockKind:text(c.clockKind),clockExactStartMs:integer(c.clockExactStart),clockScheduleReferenceMs:integer(c.clockSchedule),clockStartLowerMs:integer(c.clockLower),clockStartUpperMs:integer(c.clockUpper),
    feePolicy:text(c.feePolicy),virtualFeePolicy:text(c.virtualFeePolicy),virtualFeePerContract:num(c.virtualFee),
    entryFillAuthoritative:bool(c.entryFillAuthoritative),entryFillCount:num(c.entryFillCount),entryFillFeeCents:num(c.entryFillFee),modeledEntryFeeCents:num(c.modeledEntryFee)};
}
function postResearch(row){const s=row.research_fields||{};return {...Object.fromEntries(postNumFields.map(k=>[k,num(s[k])])),version:text(s.version),policyRevision:text(s.policyRevision),economicBasis:text(s.economicBasis),researchComplete:typeof s.researchComplete==='boolean'?s.researchComplete:null,completionReason:text(s.completionReason),finalized:typeof s.finalized==='boolean'?s.finalized:null,finalResult:text(s.finalResult,16)};}
function validBinaryPayout(p){return p===0||p===100;}
export function projectGoldenKeyRecord(row){
  if(!text(row.id,MAX_ID)||integer(row.opened_at_ms)===null)throw fail('golden_key_invalid_stored_row_identity',503);
  const frozen=frozenFields(row),post=postResearch(row),exit=row.exit_fields||{};
  const pnl=num(row.pnl_cents),qty=nonnegative(row.count),entry=price(row.entry_price_cents),exitPrice=price(row.exit_price_cents),entryFee=nonnegative(row.entry_fee_cents),exitFee=nonnegative(row.exit_fee_cents),closedAt=integer(row.closed_at_ms);
  const eligible=row.eligible_close===true&&row.status==='closed'&&pnl!==null&&qty>0&&nonnegative(row.remaining_count)!==null&&Number(row.remaining_count)<=1e-6&&row.unresolved_economics!==true;
  const finalLeg=row.exit_category==='settlement_win'||row.exit_category==='settlement_loss';
  const knownEarly=earlyExits.includes(row.exit_category);
  const closedOutcome=!eligible?null:pnl>0?'WIN':pnl<0?'LOSS':'SCRATCH';
  if(row.eligible_close===true&&!eligible)throw fail('golden_key_projected_economics_mismatch',503);
  const rawRecordedCloseReason=text(row.close_reason,512);
  const gaps=[];if(row.status==='closed'&&!eligible)gaps.push('closed_economics_excluded');
  if(row.book==='ATHENA_UNATTRIBUTED')gaps.push('athena_capital_shadow_identity_unattributed');
  if(frozen.entryEpoch===null)gaps.push('entry_epoch_missing');if(frozen.epochConflict)gaps.push('entry_epoch_conflicting');
  for(const [key,val] of Object.entries({profitTarget:frozen.profitTargetNetCentsPerOriginalContract,priceBandMin:frozen.minEntryCents,priceBandMax:frozen.maxEntryCents,rebound:frozen.minimumReboundCents,parentRise:frozen.parentRiseCents,maxSpread:frozen.maxSpreadCents}))if(val===null)gaps.push('frozen_'+key+'_missing');
  if(eligible&&!rawRecordedCloseReason)gaps.push('close_reason_missing');if(eligible&&closedAt===null)gaps.push('close_time_missing');
  // Post-exit final observations in the A8 engine are YES payout observations.
  // Do not repurpose them for an explicit non-YES instrument.
  const finalCandidates=[];
  if(eligible&&finalLeg)finalCandidates.push({payout:row.exit_category==='settlement_win'?100:0,source:'stored_final_close_reason'});
  if(eligible&&bool(exit.settlementConfirmed)===true&&validBinaryPayout(num(exit.settlementPrice)))finalCandidates.push({payout:num(exit.settlementPrice),source:'stored_settlement_receipt'});
  if(eligible&&exit.modeledKind==='SETTLEMENT'&&exit.modeledProofVersion==='R50-MODELED-EXIT-V1'&&!exit.modeledProofIncomplete&&['yes','no'].includes(exit.modeledResult)&&num(exit.modeledPayout)===(exit.modeledResult==='yes'?100:0))finalCandidates.push({payout:num(exit.modeledPayout),source:'stored_native_modeled_settlement_observation'});
  const yesInstrument=frozen.side===null||frozen.side.toUpperCase()==='YES';
  if(eligible&&yesInstrument&&post.finalized===true&&['yes','no'].includes(post.finalResult)&&post.finalPayoutCents===(post.finalResult==='yes'?100:0))finalCandidates.push({payout:post.finalPayoutCents,source:'stored_post_exit_yes_final_observation'});
  const conflict=new Set(finalCandidates.map(c=>c.payout)).size>1;
  const payout=conflict?null:finalCandidates[0]?.payout??null;
  if(conflict)gaps.push('final_payout_evidence_conflict');else if(eligible&&payout===null)gaps.push('final_payout_not_recorded');
  const liveReceipt=row.mode==='LIVE'&&row.has_entry_order===true&&frozen.entryFillAuthoritative===true&&near(qty,frozen.entryFillCount)&&near(entryFee,frozen.entryFillFeeCents);
  // Stored zero is not necessarily a known historical fee. Accept a frozen
  // policy/fill witness; otherwise expose the fee without counterfactual claims.
  const feeKnown=entryFee!==null&&(entryFee>0||liveReceipt||(row.mode==='SIMULATION'&&(frozen.feePolicy==='R43-CAPITAL-ECONOMICS-V1'||near(entryFee,frozen.modeledEntryFeeCents)||(frozen.virtualFeePolicy==='ATHENA_VIRTUAL_ECONOMICS_R42_V1'&&near(entryFee,(frozen.virtualFeePerContract??NaN)*qty)))));
  const holdNet=eligible&&payout!==null&&entry!==null&&qty>0&&feeKnown?(payout-entry)*qty-entryFee:null;
  if(eligible&&!feeKnown)gaps.push('hold_counterfactual_entry_fee_unverified');
  // Reuse post-exit economic witnesses only when tied to the same recorded
  // closed economics and time. Stored but invalid/legacy fields remain visible.
  const updatedAt=integer(row.updated_at_ms);
  const postMatch=eligible&&post.economicBasis==='full_position_executable_after_exit'&&near(post.actualRealizedPnlCents,pnl)&&near(post.exitPriceCents,exitPrice)&&closedAt!==null&&yesInstrument;
  const best=postMatch&&post.bestExecutableNetCents!==null&&price(post.bestExecutableBidCents)!==null&&integer(post.bestObservedAtMs)!==null&&post.bestObservedAtMs>=closedAt&&(updatedAt===null||post.bestObservedAtMs<=updatedAt+5000)?post.bestExecutableNetCents:null;
  const worst=postMatch&&post.worstExecutableNetCents!==null&&price(post.worstExecutableBidCents)!==null&&integer(post.worstObservedAtMs)!==null&&post.worstObservedAtMs>=closedAt&&(updatedAt===null||post.worstObservedAtMs<=updatedAt+5000)?post.worstExecutableNetCents:null;
  const inconsistentExtremes=best!==null&&worst!==null&&best<worst;
  const validBest=inconsistentExtremes?null:best,validWorst=inconsistentExtremes?null:worst;
  if(inconsistentExtremes)gaps.push('post_exit_extrema_conflicting');if(eligible&&validBest===null)gaps.push('validated_post_exit_best_missing');
  if(eligible&&post.researchComplete!==true)gaps.push('post_exit_research_not_complete');
  if(eligible&&post.bestExecutableNetCents!==null&&!postMatch)gaps.push('post_exit_economic_basis_or_close_mismatch');
  const reach=targets.map(target=>({targetNetCentsPerOriginalContract:target,
    actualNetReached:eligible?pnl/qty>=target-1e-9:null,
    observedPostExitNetReached:validBest!==null?validBest/qty>=target-1e-9:null,
    holdSettlementNetReached:holdNet!==null?holdNet/qty>=target-1e-9:null,
    upperEntryFeasibleBeforeExitFees:eligible&&entry!==null&&feeKnown?((100-entry)*qty-entryFee)/qty>=target-1e-9:null}));
  return {id:row.id,systemName:row.system_name,ownerId:row.owner_id,mode:row.mode,book:row.book,conceptName:row.concept_name,executionClass:row.execution_class??null,archived:row.archived===true,status:row.status,ticker:row.ticker,eventTicker:row.event_ticker||null,sourceTradeId:row.source_trade_id||null,
    openedAtMs:integer(row.opened_at_ms),closedAtMs:closedAt,updatedAtMs:integer(row.updated_at_ms),gameStartTimeMs:integer(row.game_start_time_ms),holdDurationMs:closedAt!==null&&closedAt>=Number(row.opened_at_ms)?closedAt-Number(row.opened_at_ms):null,
    entryPriceCents:entry,exitPriceCents:exitPrice,peakRecordedPriceCents:price(row.peak_price_cents),lowestRecordedPriceCents:price(row.lowest_price_after_entry_cents),maeCents:num(row.mae_cents),spreadAtEntryCents:num(row.spread_at_entry_cents),entryPriceBand:row.price_band,
    originalCount:qty,remainingCount:nonnegative(row.remaining_count),exitFilledCount:nonnegative(row.exit_filled_count),exitNotionalCents:nonnegative(row.exit_notional_cents),entryFeeCents:entryFee,exitFeeCents:exitFee,recordedPnlCents:pnl,eligibleClosedEconomics:eligible,realizedNetCents:eligible?pnl:null,netPerOriginalContractCents:eligible?pnl/qty:null,
    unresolvedEconomics:row.unresolved_economics===true,liveEntryReceiptMatches:row.mode==='LIVE'?liveReceipt:null,closeReason:rawRecordedCloseReason,exitCategory:row.exit_category,closedOutcome,settlementFinalLeg:eligible?finalLeg:null,knownEarlyExitReason:eligible?knownEarly:null,settlementPriceCents:payout,settlementEvidence:finalCandidates,settlementEvidenceConflict:conflict,
    frozenEntrySettings:frozen,postExitResearch:post,exitEvidence:{settlementConfirmed:bool(exit.settlementConfirmed),brokerProofVersion:text(exit.brokerProofVersion),brokerResult:text(exit.brokerResult,16),modeledProofVersion:text(exit.modeledProofVersion),modeledKind:text(exit.modeledKind),modeledProofIncomplete:text(exit.modeledProofIncomplete),terminal:bool(exit.terminal)},
    counterfactual:{basis:'recorded_entry_cost_and_fee_no_settlement_exit_fee; observed_full_position_post_exit_model',holdSettlementNetCents:holdNet,holdMinusActualNetCents:holdNet!==null?holdNet-pnl:null,validatedBestObservedPostExitNetCents:validBest,validatedWorstObservedPostExitNetCents:validWorst,observedMissedUpsideNetCents:validBest!==null?Math.max(0,validBest-pnl):null,observedLossAvoidedNetCents:validWorst!==null?Math.max(0,pnl-validWorst):null,targetReachability:reach},gaps};
}
function normalizedGroup(row){
  const counters=['records','archived_records','closed_rows','closed','wins','losses','scratches','excluded_closed','unresolved_closed','archived_unfinished','unarchived_unfinished','fee_rows','stored_post_final_rows','winning_early_stored_final_rows','winning_early_stored_final_yes_rows','winning_early_stored_final_no_rows','stored_post_best_rows','stored_post_complete_rows','missing_close_time_rows','distinct_known_events','missing_event_rows'];
  const money=['realized_net_cents','winning_net_cents','losing_net_cents','recorded_fees_cents'];
  const g={book:row.book,dimension:row.dimension,bucket:row.bucket,...Object.fromEntries(counters.map(k=>[k,integer(row[k])])),...Object.fromEntries(money.map(k=>[k,num(row[k])]))};
  if(counters.some(k=>g[k]===null)||money.some(k=>g[k]===null)||g.closed!==g.wins+g.losses+g.scratches||g.closed_rows!==g.closed+g.excluded_closed||g.closed_rows>g.records||!moneyNear(g.realized_net_cents,g.winning_net_cents+g.losing_net_cents)||g.winning_early_stored_final_rows!==g.winning_early_stored_final_yes_rows+g.winning_early_stored_final_no_rows)throw fail('golden_key_group_reconciliation_failed',503);
  g.winRatePercent=pct(g.wins,g.closed);g.meanNetCentsPerClose=g.closed?g.realized_net_cents/g.closed:null;g.profitFactor=g.losing_net_cents<0?g.winning_net_cents/(-g.losing_net_cents):null;return g;
}
export function summarizeGoldenKeyGroups(rawGroups,request,observedAtMs){
  const groups=rawGroups.map(normalizedGroup),books=groups.filter(g=>g.dimension==='total');
  const expectedRecords=books.reduce((n,g)=>n+g.records,0);
  const exitAnalysis=books.map(b=>{
    const exits=groups.filter(g=>g.book===b.book&&g.dimension==='exitReason');
    for(const dimension of ['exitReason','entryPriceBand','attack','targetBucket']){
      const split=groups.filter(g=>g.book===b.book&&g.dimension===dimension);
      if(split.reduce((n,g)=>n+g.records,0)!==b.records||split.reduce((n,g)=>n+g.wins,0)!==b.wins||split.reduce((n,g)=>n+g.closed,0)!==b.closed||!moneyNear(split.reduce((n,g)=>n+g.realized_net_cents,0),b.realized_net_cents))throw fail('golden_key_group_partition_mismatch',503);
    }
    const sumWins=keys=>exits.filter(g=>keys.includes(g.bucket)).reduce((n,g)=>n+g.wins,0);
    const settlement=sumWins(['settlement_win','settlement_loss']),athena=sumWins(['athena_x1_exit']),infinity=sumWins(['infinity_break']),otherEarly=sumWins(earlyExits.filter(x=>!['athena_x1_exit','infinity_break'].includes(x))),unclassified=b.wins-settlement-athena-infinity-otherEarly;
    return {book:b.book,totalWins:b.wins,settlementFinalLegWins:settlement,winningSettlementReasonWins:sumWins(['settlement_win']),positiveNetWithSettlementLossReason:sumWins(['settlement_loss']),athenaX1Wins:athena,infinityBreakWins:infinity,otherKnownEarlyExitWins:otherEarly,unclassifiedWinningExitReasonWins:unclassified,
      settlementFinalLegWinSharePercent:pct(settlement,b.wins),winningSettlementReasonSharePercent:pct(sumWins(['settlement_win']),b.wins),knownEarlyWinningPositions:athena+infinity+otherEarly,winningEarlyStoredFinalRows:b.winning_early_stored_final_rows,winningEarlyStoredFinalYesRows:b.winning_early_stored_final_yes_rows,winningEarlyStoredFinalNoRows:b.winning_early_stored_final_no_rows,winningEarlyStoredFinalCoveragePercent:pct(b.winning_early_stored_final_rows,athena+infinity+otherEarly),winningEarlyStoredFinalYesSharePercent:pct(b.winning_early_stored_final_yes_rows,b.winning_early_stored_final_rows),athenaX1WinSharePercent:pct(athena,b.wins),infinityBreakWinSharePercent:pct(infinity,b.wins),otherKnownEarlyExitWinSharePercent:pct(otherEarly,b.wins),unclassifiedWinSharePercent:pct(unclassified,b.wins)};
  });
  return {version:GOLDEN_KEY_VERSION,status:'AVAILABLE',scope:request.scope,filter:request.filter,membershipCutoffMs:request.cutoffMs,observedAtMs,expectedRecords,wholeScopeSummary:true,bookTotals:books,winningExitAnalysis:exitAnalysis,groups,groupingNotes:{entryPriceBand:'half-open 5-cent bands, e.g. 30-35 means >=30 and <35; 100 is separate',targetBucket:'25/35/45/50 cents per original contract; other and unknown retained',postExitCoverage:'stored-field presence counts only; validated post-exit economics are in individual pages',currentScope:'unarchived rows opened since max(reset, dashboard reporting start); older open/partial positions are outside this closed-cohort summary'},limitations:GOLDEN_KEY_LIMITATIONS};
}
function assertCapacity(engine){
  if(!engine?.db?.pool?.connect)throw fail('golden_key_database_unavailable',503);
  if(engine.shuttingDown===true||engine.simulationResetPromise||engine.simulationResetPending||engine.simulationMutationGate?.blocked)throw fail('golden_key_reset_or_shutdown_in_progress',503);
  if(engine.resourceResearchDeferred===true||engine.ledgerExportInFlight||active.has(engine))throw fail('golden_key_research_busy_retry',503);
  const pool=engine.db.pool;
  if(Number(pool.waitingCount||0)>0||Number(pool.totalCount||0)-Number(pool.idleCount||0)>=6)throw fail('golden_key_database_capacity_reserved',503);
}
async function readOnly(engine,request,fn){
  assertCapacity(engine);active.add(engine);let client,begun=false;
  try{
    client=await engine.db.pool.connect();
    if(!goldenKeyScopeUnchanged(engine.settings,request))throw fail('golden_key_scope_changed_start_new_export',409);
    await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');begun=true;
    await client.query("SET LOCAL statement_timeout='3500ms'");await client.query("SET LOCAL lock_timeout='500ms'");
    const durable=(await client.query(`SELECT value->>'systemName' AS "systemName",value->>'ownerId' AS "ownerId",value->>'mode' AS mode,value->>'resetTimestampMs' AS "resetTimestampMs",value->>'simulationDashboardStartMs' AS "simulationDashboardStartMs",value->>'liveDashboardStartMs' AS "liveDashboardStartMs" FROM sag_settings WHERE key='runtime'`)).rows[0];
    if(!durable||!goldenKeyScopeUnchanged(durable,request))throw fail('golden_key_durable_scope_changed_start_new_export',409);
    const result=await fn(client);
    await client.query('COMMIT');begun=false;
    if(engine.simulationResetPromise||engine.simulationResetPending||engine.simulationMutationGate?.blocked||!goldenKeyScopeUnchanged(engine.settings,request))throw fail('golden_key_scope_changed_start_new_export',409);
    return result;
  }catch(error){if(client&&begun){try{await client.query('ROLLBACK');begun=false;}catch{client.release(true);client=null;}}if(error?.status)throw error;throw fail('golden_key_native_read_unavailable',503);}
  finally{try{client?.release();}finally{active.delete(engine);}}
}
export async function collectGoldenKeyCurrentSummary(engine){
  try{
    const req=parseGoldenKeyRequest(engine.settings,new URLSearchParams({history:'current'}));
    return await readOnly(engine,req,async c=>{
      const result=summarizeGoldenKeyGroups((await c.query(GOLDEN_KEY_SUMMARY_SQL,sqlParameters(req))).rows,req,Date.now());
      if(size(result)>GOLDEN_KEY_SUMMARY_MAX_BYTES)throw fail('golden_key_summary_size_limit',503);
      return result;
    });
  }catch(e){return {version:GOLDEN_KEY_VERSION,status:'UNAVAILABLE',reason:e?.status?e.code:'golden_key_native_read_unavailable',scopeSummary:null,historyPath:GOLDEN_KEY_PATH,limitations:GOLDEN_KEY_LIMITATIONS};}
}
export async function collectGoldenKeyPage(engine,request){
  return readOnly(engine,request,async c=>{
    const params=sqlParameters(request),observedAtMs=Date.now();
    let summary=null,expected=request.expected;
    if(request.page===1){summary=summarizeGoldenKeyGroups((await c.query(GOLDEN_KEY_SUMMARY_SQL,params)).rows,request,observedAtMs);expected=summary.expectedRecords;if(size(summary)>GOLDEN_KEY_SUMMARY_MAX_BYTES)throw fail('golden_key_summary_size_limit',503);}
    const raw=(await c.query(GOLDEN_KEY_PAGE_SQL,[...params,request.afterMs,request.afterId,request.filter.limit+1])).rows;
    const unique=new Set();let lastOpened=request.afterMs;
    for(const row of raw){
      const at=integer(row.opened_at_ms),h=request.filter.history;
      if(row.system_name!==request.scope.systemName||row.owner_id!==request.scope.ownerId||row.mode!==request.scope.mode||!text(row.id,MAX_ID)||unique.has(row.id)||at===null||at<request.filter.fromMs||at>Math.min(request.cutoffMs,request.filter.toMs??request.cutoffMs)||(lastOpened!==null&&at<lastOpened)||(at===request.afterMs&&row.id===request.afterId)||h==='archived'&&row.archived!==true||['current','unarchived'].includes(h)&&row.archived!==false||h==='current'&&at<request.scope.reportingStartMs)throw fail('golden_key_page_scope_or_identity_mismatch',503);
      unique.add(row.id);lastOpened=at;
    }
    const hasMore=raw.length>request.filter.limit,records=raw.slice(0,request.filter.limit).map(projectGoldenKeyRecord);
    // Last page count is a membership check, not an atomic multi-page snapshot.
    const finalCount=hasMore?null:integer((await c.query(GOLDEN_KEY_COUNT_SQL,params)).rows[0]?.records);
    if(!hasMore&&finalCount===null)throw fail('golden_key_count_unavailable',503);
    return {records,hasMore,summary,expected,finalCount,observedAtMs};
  });
}
export function summarizeGoldenKeyPage(records){
  const books=new Map();
  for(const r of records){
    let b=books.get(r.book);if(!b){b={book:r.book,records:0,closed:0,wins:0,losses:0,scratches:0,realizedNetCents:0,knownFinal:0,winningEarlyKnownFinal:0,winningEarlyFinalWin:0,winningEarlyFinalLoss:0,holdComparable:0,holdActualNetCentsOnComparable:0,holdNetCents:0,holdMinusActualNetCents:0,validatedPostBestRows:0,validatedPostWorstRows:0,observedMissedUpsideNetCents:0,observedLossAvoidedNetCents:0,targets:targets.map(target=>({targetNetCentsPerOriginalContract:target,actualKnown:0,actualReached:0,postExitKnown:0,postExitReached:0,holdKnown:0,holdReached:0}))};books.set(r.book,b);}
    b.records++;if(!r.eligibleClosedEconomics)continue;b.closed++;b.realizedNetCents+=r.realizedNetCents;if(r.closedOutcome==='WIN')b.wins++;else if(r.closedOutcome==='LOSS')b.losses++;else b.scratches++;
    if(r.settlementPriceCents!==null){b.knownFinal++;if(r.closedOutcome==='WIN'&&r.knownEarlyExitReason){b.winningEarlyKnownFinal++;if(r.settlementPriceCents===100)b.winningEarlyFinalWin++;else b.winningEarlyFinalLoss++;}}
    const c=r.counterfactual;if(c.holdSettlementNetCents!==null){b.holdComparable++;b.holdActualNetCentsOnComparable+=r.realizedNetCents;b.holdNetCents+=c.holdSettlementNetCents;b.holdMinusActualNetCents+=c.holdMinusActualNetCents;}
    if(c.observedMissedUpsideNetCents!==null){b.validatedPostBestRows++;b.observedMissedUpsideNetCents+=c.observedMissedUpsideNetCents;}if(c.observedLossAvoidedNetCents!==null){b.validatedPostWorstRows++;b.observedLossAvoidedNetCents+=c.observedLossAvoidedNetCents;}
    for(let i=0;i<targets.length;i++){const t=c.targetReachability[i],a=b.targets[i];for(const [field,prefix] of [['actualNetReached','actual'],['observedPostExitNetReached','postExit'],['holdSettlementNetReached','hold']]){if(t[field]!==null)a[prefix+'Known']++;if(t[field]===true)a[prefix+'Reached']++;}}
  }
  return {scope:'only_records_in_this_page_not_whole_history',books:[...books.values()]};
}
export function buildGoldenKeyPageArchive(request,result,zipStore,build){
  const all=result.records;let take=all.length;
  for(;;){
    const records=all.slice(0,take),scanned=request.scanned+records.length,hasMore=result.hasMore||take<all.length,last=records.at(-1);
    if(hasMore&&!last)throw fail('golden_key_page_empty_with_continuation',503);
    const nextCursor=hasMore?encodeCursor({version:GOLDEN_KEY_VERSION,scopeHash:request.scopeHash,cutoffMs:request.cutoffMs,afterMs:last.openedAtMs,afterId:last.id,page:request.page+1,scanned,expected:result.expected}):null;
    const summary=summarizeGoldenKeyPage(records);
    const payload=[{name:'golden-key-trades.json',data:JSON.stringify(records)},{name:'golden-key-page-analysis.json',data:JSON.stringify(summary)}];
    if(result.summary)payload.push({name:'golden-key-scope-summary.json',data:JSON.stringify(result.summary)});
    const manifest={version:GOLDEN_KEY_VERSION,kind:'GOLDEN-KEY-HISTORICAL-PAGE',readOnly:true,build,scope:request.scope,filter:request.filter,scopeHash:request.scopeHash,membershipCutoffMs:request.cutoffMs,observedAtMs:result.observedAtMs,page:request.page,pageRecords:records.length,scannedBefore:request.scanned,scannedThrough:scanned,expectedRecordsAtFirstPage:result.expected,finalObservedMembershipCount:hasMore?null:result.finalCount,hasMore,nextCursor,traversalComplete:!hasMore&&scanned===result.expected&&result.finalCount===result.expected,completionBasis:'keyset_traversal_with_initial_and_final_membership_counts',atomicAcrossPages:false,firstId:records[0]?.id??null,lastId:last?.id??null,limitations:GOLDEN_KEY_LIMITATIONS,files:payload.map(f=>({name:f.name,bytes:Buffer.byteLength(f.data),sha256:sha(f.data)}))};
    const zip=zipStore([{name:'golden-key-manifest.json',data:JSON.stringify(manifest)},...payload]);
    if(zip.length<=GOLDEN_KEY_PAGE_MAX_BYTES)return {zip,manifest};
    if(take<=1)throw fail('golden_key_page_size_limit',503);
    take=Math.floor(take/2);
  }
}
