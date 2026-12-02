/** R50: identity and admission contracts shared by the entry pipeline.
 * These are pure observations, not broker authority. The native transaction
 * and final order-dispatch fences still own financial authorization.
 */
import {authorityHash} from './authority.mjs';
import {shadowScope,sameShadowScope,executionSettingsHash} from './shadowProtocol.mjs';
import {INFINITY_BREAK,ATHENA_EXIT_INTELLIGENCE} from './doctrine.mjs';
import {athenaAttemptDisposition} from './athenaAttemptDisposition.mjs';

// The LP-V5 parent-funded scale-in route is independent of the legacy
// commander / CI1 / Galactic initial-entry lanes. An enabled card is not
// permission to schedule a route that createHunter must always reject.
export function directAttackRouteRefusal(concept){
  return String(concept||'')==='Lightning Plasma'?'lightning_parent_scale_in_required':null;
}

export const R50_EXECUTION_CONTRACT='R50-EXECUTION-CONTRACT-V2';
const LEGACY_R50_EXECUTION_CONTRACT='R50-EXECUTION-CONTRACT-V1';
export function captureExecutionAuthority(settings,revision=0,concept='Athena Exclamation'){
  const scope=Object.freeze(shadowScope(settings));
  const control=Object.freeze({engineActive:settings.engineActive===true,liveArmed:settings.liveArmed===true,
    liveOwnerAuthorized:settings.liveOwnerAuthorized===true,athenaCapital:settings.athenaExclamationRealTradeEnabled===true,
    cardHash:executionSettingsHash(settings,concept),revision:Number(revision||0)});
  // The R13 card already contains the attack's parent-chain and global risk
  // controls. A different attack's card must not erase this observation or
  // revoke its command. Scope, stop/restart revision and money switch remain
  // independent immutable dispatch fences.
  return Object.freeze({version:R50_EXECUTION_CONTRACT,concept,scope,control,hash:authorityHash({concept,scope,control})});
}
export function executionAuthorityCurrent(authority,settings,revision=0){
  try{
    if(authority?.version===R50_EXECUTION_CONTRACT)
      return typeof authority.concept==='string'&&authority.concept.length>0&&captureExecutionAuthority(settings,revision,authority.concept).hash===authority.hash;
    if(authority?.version===LEGACY_R50_EXECUTION_CONTRACT){
      // Do not reinterpret a historical full-card hash as a scoped claim.
      // Restore unchanged legacy records once, then capture a new V2 command.
      const current=captureExecutionAuthority(settings,revision,null);
      return authorityHash({scope:current.scope,control:current.control})===authority.hash;
    }
    return false;
  }catch{return false;}
}
// Crash episodes are exact-ticker YES-side episodes by construction. The
// shadow-to-capital toggle intentionally does not create a second entitlement
// to the same consumed crash in the same owner/mode/reset scope.
export function scopedCi1EpisodeKey(concept,episodeId,settings){
  const scope=shadowScope(settings);
  if(!concept||!episodeId)throw Error('r50_ci1_episode_identity_missing');
  return JSON.stringify([scope.systemName,scope.ownerId,scope.mode,scope.resetEpoch,'YES',String(concept),String(episodeId)]);
}
export function ci1EntryScope(entry){
  const epochs=[entry?.entryConfig?.athenaCapital?.resetEpoch,entry?.entryConfig?.shadowSaint?.resetEpoch,entry?.shadowEpoch].filter(v=>v!=null);
  const canonical=v=>typeof v==='number'?Number.isSafeInteger(v)&&v>=0:typeof v==='string'&&/^(0|[1-9][0-9]*)$/.test(v)&&Number.isSafeInteger(Number(v));
  const epoch=epochs.length&&epochs.every(v=>canonical(v)&&Number(v)===Number(epochs[0]))?Number(epochs[0]):-1;
  return {...entry,resetEpoch:epoch};
}
export function scopedCi1EntryConsumes(entry,scope,concept=null,episodeId=null){
  if(!entry||!sameShadowScope(ci1EntryScope(entry),scope))return false;
  if(concept!==null&&entry.conceptName!==concept)return false;
  if(episodeId!==null&&entry.sourceTradeId!==episodeId)return false;
  const disposition=athenaAttemptDisposition(entry,scope);
  if(disposition)return disposition.consumes;
  // Archival hides ordinary historical rows from this reader, but cannot
  // release an Athena financial attempt in the same owner/mode/reset epoch.
  if(entry.archived===true)return false;
  return !['rejected','entry_ioc_unfilled'].includes(String(entry.status||''))&&Boolean(entry.status);
}
// The same three scope stamps must agree before the newest row is selected.
// Compare JSON text with the canonical bigint parameter: malformed historical
// metadata cannot cast-fail the entire market lookup or hide a valid row.
export function ci1EpochSql(parameter){
  const e=["entry_config#>>'{athenaCapital,resetEpoch}'","entry_config#>>'{shadowSaint,resetEpoch}'","shadow_epoch::text"];
  return `(${e.map(x=>`(${x} is null or ${x}=${parameter}::bigint::text)`).join(' and ')} and (${e.map(x=>`${x}=${parameter}::bigint::text`).join(' or ')}))`;
}
export function ci1StableConsumption(entry){
  // Pending admission may later be positively rejected without transport.
  // Only irreversible owned/funded states may enter the hot-path cache.
  const disposition=athenaAttemptDisposition(entry,ci1EntryScope(entry));
  if(disposition)return disposition.stable;
  return ['open','closed','exit_pending'].includes(String(entry?.status||''));
}
export function ci1ScopeSelectors(settings){return {...shadowScope(settings),consumedOnly:true};}
// Do not permit a configured but inactive target to veto the selected exit.
// This is the existing attackMinProfitNetPerOriginal Athena contract, shared
// by ATB, FIRE validation, CI1 and capital conversion.
export function selectedAthenaTarget(settings={}){
  if(settings.athenaExclamationAthenaX1Enabled===true){
    const value=Number(settings.athenaExclamationMinProfitNetPerOriginalContractCents);
    return Number.isFinite(value)&&value>0?Math.max(.01,Math.min(99,value)):
      Math.max(.01,Number(ATHENA_EXIT_INTELLIGENCE.minimumPeakNetPerOriginalContractCents??2));
  }
  return Math.max(.01,Number(settings.infinityBreakMinNetPerOriginalContractCents??INFINITY_BREAK.defaultMinimumNetPerOriginalContractCents??1));
}
// Classification NEVER proves a broker order was not sent. An owned pending
// position remains with the existing reconciliation worker, not a new order.
export function classifyEntryRetry(reason,{now=Date.now(),expiresAtMs=null,owned=false,attempt=0,nextEligibleAtMs=null}={}){
  reason=String(reason||'execution_refusal_unspecified');
  const expires=Number(expiresAtMs||0);
  const delay=Math.min(15000,Math.max(1000,1000*2**Math.min(4,Math.max(0,Number(attempt)||0))));
  const due=at=>expires>0?Math.min(expires,at):at;
  // Reconciliation is a read of durable ownership, not new order authority.
  if(owned||/owned_order_pending|ambiguous|unresolved|dispatch_unknown|intent_unconfirmed|commit_uncertain/i.test(reason))
    return {status:'RECONCILING',reason,retryNotBeforeMs:due(now+Math.max(3000,delay)),trigger:'owned_order_reconciliation'};
  if(expires>0&&now>=expires)return {status:'EXPIRED',reason:'authorization_expired',retryNotBeforeMs:null,trigger:null};
  if(/(?:^|_)expired$|authorization_expired|bolt_expired/i.test(reason))
    return {status:'EXPIRED',reason,retryNotBeforeMs:null,trigger:null};
  if(/one_entry_per_crash_episode|shadow_source_already_consumed|model_disabled|source_identity_missing|ticker_mismatch|^lightning_parent_scale_in_required$|(?:^|_)(?:market_final|game_final|game_market_terminal|market_terminal)$/i.test(reason))
    return {status:'TERMINAL',reason,retryNotBeforeMs:null,trigger:null};
  if(/execution_authority_changed|execution_settings_changed|runtime_scope_changed|runtime_fence_changed/i.test(reason))
    return {status:'REQUALIFY',reason,retryNotBeforeMs:now,trigger:'fresh_authority'};
  const clock=/clock|actual_start|sporting|game_window|game_start|live_start_unknown|(?:minimum|maximum)_game_time|elapsed_unknown|entry_authority_not_fresh/i.test(reason);
  const eligible=Number(nextEligibleAtMs||0);
  const notBefore=clock&&Number.isSafeInteger(eligible)&&eligible>now?eligible:now+delay;
  return {status:'WATCHING',reason,retryNotBeforeMs:due(notBefore),
    trigger:clock?'sporting_authority':/quote|book|depth|observation|market|no_executable_ask/i.test(reason)?'fresh_market_evidence':/cash|fund|balance|capacity|cap|limit|not_ready/i.test(reason)?'execution_capacity':'bounded_requalification',
    ...(clock&&eligible>now?{nextEligibleAtMs:eligible}:{})};
}
