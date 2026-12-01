// Bounded exception provenance only. Never use this evidence as order authority.
const STAGES=new Set(['database_availability','broker_portfolio_snapshot','owned_inventory_read',
  'funded_orphan_read','active_settlement_reconciliation','post_settlement_inventory_read',
  'owned_inventory_comparison','ownership_shortfall_recovery','post_settlement_account_read',
  'final_ownership_and_account_proof','historical_economics_discovery','historical_economics_attribution']);
const ENDPOINTS=new Set(['balance','positions','orders','fills','settlements','account_limits','account_other']);
const BROKER_REASONS=new Set(['broker_request_backpressure','broker_request_queue_expired','broker_request_deadline_exceeded',
  'broker_balance_pacing_deadline_exceeded','broker_shared_balance_pacing_deadline_exceeded','broker_shared_balance_pacing_unavailable',
  'broker_balance_authority_invalidated','broker_shared_balance_pacing_reservation_revoked','broker_shared_balance_pacing_slot_expired',
  'broker_shared_pacing_configuration_conflict','broker_response_size_limit','timeout','request_failed',
  'broker_rate_limited','broker_authentication_refused','broker_http_error','broker_transport_failed']);
const LOCAL=new Set(['broker_balance_incomplete_or_invalid','resting_orders_invalid_or_duplicate_record','resting_orders_malformed',
  'positions_malformed_position_record','postgres_recovery_probe_unavailable','legacy_funded_orphan_reader_unavailable',
  'live_funded_orphan_limit_exceeded','invalid_live_funded_orphan_scope','invalid_closed_broker_flat_scope',
  'historical_broker_flat_reader_invalid','historical_broker_flat_reader_unavailable','broker_ownership_recovery_authority_unavailable',
  'broker_ownership_recovery_scope_changed','broker_ownership_recovery_credentials_changed','broker_ownership_recovery_authority_invalid',
  'broker_ownership_recovery_owned_invalid','broker_ownership_recovery_lock_unavailable','broker_reconciliation_credentials_changed']);
for(const label of ['positions','resting_orders'])for(const reason of ['collection_deadline','malformed_page','oversized_page','invalid_cursor','repeated_cursor','page_limit_exceeded'])LOCAL.add(`${label}_${reason}`);
const safeStatus=n=>Number.isInteger(n)&&n>=0&&n<=599?n:null;
export function reconciliationFailureEvidence(error,stage){
  // Exact allowlists; raw messages, broker bodies, IDs, URLs, and credentials
  // never reach the operational log. Only one last failure per lane is retained.
  const b=error?.brokerFailure;
  const brokerReason=BROKER_REASONS.has(b?.reason)?b.reason:null;
  const code=typeof error?.code==='string'&&/^[0-9A-Z]{5}$/.test(error.code)?error.code:null;
  return {atMs:Date.now(),stage:STAGES.has(stage)?stage:'unknown',
    reason:brokerReason||(LOCAL.has(error?.message)?error.message:code?'postgres_or_sqlstate_error':'unclassified_exception'),
    endpoint:ENDPOINTS.has(b?.endpoint)?b.endpoint:null,httpStatus:safeStatus(b?.status),
    originatingHttpStatus:safeStatus(b?.originatingHttpStatus),sqlstate:code};
}
