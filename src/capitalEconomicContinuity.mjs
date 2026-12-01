/** R43: common prospective capital economics. R42 shadow virtual policy and
 * historical capital receipts are outside this contract. A modeled fee is
 * never broker truth. Freeze schedule/precision at order creation. */
import {calculateAuroraSnapshot,kalshiGeneralTakerFeeEstimateCents,isAthenaCapitalEntry} from './doctrine.mjs';
import {GOLDEN_SAINTS} from './goldenSaintCards.mjs';
export const CAPITAL_ECONOMIC_VERSION='R43-CAPITAL-ECONOMICS-V1';
const names=new Set(GOLDEN_SAINTS.map(n=>'R17:'+n));
const present=v=>v!==null&&v!==undefined&&typeof v!=='boolean'&&String(v).trim()!==''&&Number.isFinite(Number(v));
const finite=v=>typeof v==='number'&&Number.isFinite(v);
const quantity=q=>finite(q)&&q>0&&Number.isSafeInteger(Math.round(q*100))&&Math.abs(q*100-Math.round(q*100))<1e-6;
const px=p=>finite(p)&&p>0&&p<100;
const eq=(a,b,tol=1e-7)=>finite(a)&&finite(b)&&Math.abs(a-b)<=tol;
const up=(n,d)=>(n+d-1n)/d;
const floor=(n,d)=>n>=0n?n/d:-up(-n,d);
const min=(a,b)=>a<b?a:b;
const supportedType=t=>['quadratic','quadratic_with_maker_fees'].includes(t);
// Account precision is not inferred from a rounded balance. An explicit
// deployment setting can describe a verified FCM account. In its absence the
// direct-member model is clearly marked an assumption, not an attestation.
export function makeCapitalFeePolicy({settings={},feeEvidence=null}={}){
  const configured=process.env.SAGITTARIUS_CAPITAL_BALANCE_PRECISION;
  const precision=configured==='CENT'?10000:100;
  if(configured&&!['CENT','CENTICENT'].includes(configured))throw Error('r43_capital_balance_precision_invalid');
  if(feeEvidence?.source==='BROKER_UNSUPPORTED')throw Error('r43_broker_fee_schedule_unsupported');
  const hasEvidence=feeEvidence?.source==='BROKER_EVENT_SERIES'&&present(feeEvidence.multiplier)&&supportedType(feeEvidence.feeType);
  // Retain legacy conservative reserve at creation, never read it again for
  // this capital position. It is a risk allowance, not the charged fee.
  const reserve=Number(settings.simFeeCents??0);
  if(!finite(reserve)||reserve<0)throw Error('r43_capital_reserve_invalid');
  const multiplier=hasEvidence?Number(feeEvidence.multiplier):1;
  const p={version:CAPITAL_ECONOMIC_VERSION,feeType:hasEvidence?feeEvidence.feeType:'quadratic',multiplier,
    precisionMicros:precision,feeSource:hasEvidence?'BROKER_EVENT_SERIES':'STANDARD_SCHEDULE_ASSUMPTION',
    accountPrecisionSource:configured?'DEPLOYMENT_CONFIGURATION':'DIRECT_MEMBER_ASSUMPTION',
    seriesTicker:hasEvidence?String(feeEvidence.seriesTicker||''):null,eventTicker:hasEvidence?String(feeEvidence.eventTicker||''):null,
    feeObservedAtMs:hasEvidence?Number(feeEvidence.observedAtMs)||0:null,
    auroraReservePerContractCents:reserve,modelOnly:true};
  if(!validCapitalFeePolicy(p))throw Error('r43_capital_fee_policy_invalid');
  return p;
}
export function validCapitalFeePolicy(p){return p?.version===CAPITAL_ECONOMIC_VERSION&&supportedType(p.feeType)
  &&finite(p.multiplier)&&p.multiplier>=0&&p.multiplier<=100&&Math.abs(p.multiplier*1e6-Math.round(p.multiplier*1e6))<1e-5
  &&[100,10000].includes(p.precisionMicros)&&finite(p.auroraReservePerContractCents)&&p.auroraReservePerContractCents>=0
  &&p.modelOnly===true&&['BROKER_EVENT_SERIES','STANDARD_SCHEDULE_ASSUMPTION'].includes(p.feeSource)
  &&['DEPLOYMENT_CONFIGURATION','DIRECT_MEMBER_ASSUMPTION'].includes(p.accountPrecisionSource);}
export function capitalPolicyForEntry(e){
  const p=e?.entryConfig?.capitalEconomicPolicy;
  if(!p)return null;
  if(e?.executionClass!=='CAPITAL'||e?.entryConfig?.executionClass!=='CAPITAL'||(!names.has(e?.conceptName)&&!isAthenaCapitalEntry(e))||!validCapitalFeePolicy(p))throw Error('r43_capital_policy_invalid');
  return p;
}
// Kalshi fee rounding (microdollars), with per-order rounding accumulator.
// Book levels model fills; the actual exchange can split a level further.
// A single VWAP estimate without levels is explicitly an approximation.
// For subpenny ticks and hundredth-contract quantities, signed revenue is
// integral in microdollars, so use integer arithmetic, including negative floor.
export function capitalOrderFee(p,{side,count,priceCents,levels=null}={}){
  if(!validCapitalFeePolicy(p)||!['BUY','SELL'].includes(side)||!quantity(count)||!px(priceCents))throw Error('r43_fee_inputs_invalid');
  const rows=Array.isArray(levels)&&levels.length?levels:[{count,priceCents}];
  const grid=BigInt(p.precisionMicros),mult=BigInt(Math.round(p.multiplier*1e6));
  let acc=0n,total=0n,totalQty=0,totalNotional=0;
  for(const l of rows){
    const q=Number(l?.count),price=Number(l?.priceCents);
    if(!quantity(q)||!px(price))throw Error('r43_fee_level_invalid');
    const units=BigInt(Math.round(q*100)),ticks=Math.round(price*100);
    let tradeFee,revenue;
    if(Math.abs(price*100-ticks)<1e-6){
      const t=BigInt(ticks);
      tradeFee=up(7n*units*t*(10000n-t)*mult,1000000000000n);
      revenue=units*t;
    }else{
      if(rows.length!==1||Array.isArray(levels)&&levels.length)throw Error('r43_fee_level_off_grid');
      tradeFee=BigInt(Math.max(0,Math.ceil(p.multiplier*.07*q*(price/100)*(1-price/100)*1e6-1e-9)));
      revenue=BigInt(Math.round(price*q*10000));
    }
    if(side==='BUY')revenue=-revenue;
    const change=revenue-tradeFee,rounding=change-floor(change,grid)*grid;
    acc+=rounding;
    const rebate=min(acc/grid,(tradeFee+rounding)/grid)*grid;
    acc-=rebate;total+=tradeFee+rounding-rebate;
    totalQty+=q;totalNotional+=q*price;
  }
  if(!eq(totalQty,count)||!eq(totalNotional,count*priceCents,1e-5))throw Error('r43_fee_level_totals_mismatch');
  return Number(total)/10000;
}
// Preserve the existing conservative LIVE funding floor at the IOC limit.
// The charged modeled fee uses the precise policy above, not this allowance.
export function capitalAdmissionFee(p,{count,limitCents,fillPriceCents,levels}){
  if(!px(limitCents)||!px(fillPriceCents)||fillPriceCents>limitCents+1e-9||!Array.isArray(levels)||!levels.length||levels.some(l=>!px(Number(l.priceCents))||Number(l.priceCents)>limitCents+1e-9))throw Error('r43_capital_limit_evidence_invalid');
  const planned=capitalOrderFee(p,{side:'BUY',count,priceCents:fillPriceCents,levels});
  const conservative=kalshiGeneralTakerFeeEstimateCents({count,priceCents:limitCents,multiplier:p.multiplier});
  const limitFee=capitalOrderFee(p,{side:'BUY',count,priceCents:limitCents});
  return Math.max(conservative,limitFee,planned-(limitCents-fillPriceCents)*count);
}
export function capitalAurora(p,{entryPriceCents,count,entryFeeCents,damageControlPercent,calculatedAtMs,mode}){
  if(!validCapitalFeePolicy(p)||!px(entryPriceCents)||!quantity(count)||!finite(entryFeeCents)||entryFeeCents<0)return {ok:false,reason:'r43_aurora_economics_invalid'};
  // Solve the same frozen damage envelope in both modes. Keep the preexisting
  // conservative risk reserve and cent-rounded taker estimate; never loosen
  // protection based on a mutable setting or a favorable rounding assumption.
  const base=p.auroraReservePerContractCents*count;
  let fee=base;
  for(let i=0;i<100;i++){
    const a=calculateAuroraSnapshot({entryPriceCents,count,entryFeeCents,expectedExitFeeCents:fee,mode,
      damageControlPercent,calculatedAtMs,feeEstimator:CAPITAL_ECONOMIC_VERSION});
    if(!a.ok)return a;
    const next=Math.max(base,fee,kalshiGeneralTakerFeeEstimateCents({count,priceCents:a.dangerPriceCents,multiplier:p.multiplier}),
      capitalOrderFee(p,{side:'SELL',count,priceCents:a.dangerPriceCents}));
    if(next<=fee+1e-9)return {...a,feeSchedule:CAPITAL_ECONOMIC_VERSION,capitalEconomicPolicyVersion:p.version};
    fee=next;
  }
  return {ok:false,reason:'r43_aurora_fee_fixed_point_unresolved'};
}
export function legacyR17SimFeePerContract(e){
  // Historical R17 SIM rows carry their original fixed fee in the frozen
  // Aurora snapshot. Preserve that economics instead of silently repricing.
  const a=e?.entryConfig?.aurora;
  if(e?.mode!=='SIMULATION'||e?.executionClass!=='CAPITAL'||!names.has(e?.conceptName)||!a?.frozen
    ||!finite(e.entryFeeCents)||e.entryFeeCents<0||!finite(e.count)||e.count<=0
    ||a.originalContractCount!==e.count||a.entryFeeCents!==e.entryFeeCents)return null;
  return e.entryFeeCents/e.count;
}
export function capitalStoredEntryFee(e){
  if(!capitalPolicyForEntry(e))return legacyR17SimFeePerContract(e)!==null?e.entryFeeCents:null;
  if(!finite(e.entryFeeCents)||e.entryFeeCents<0)throw Error('r43_capital_entry_fee_unverified');
  return e.entryFeeCents;
}
export function capitalExitFee(e,count,price,levels=null){
  const p=capitalPolicyForEntry(e);if(!p){
    const fixed=legacyR17SimFeePerContract(e);return fixed===null?null:fixed*count;
  }
  if(count===0||price===0||price===100)return 0;
  return capitalOrderFee(p,{side:'SELL',count,priceCents:price,levels});
}
export function capitalTargetPrice(e,count,target){
  if(!capitalPolicyForEntry(e))return null;
  if(!(count>0)||!(e.count>0))return 100;
  const fee=capitalStoredEntryFee(e)*count/e.count;
  // Preserve existing whole-cent profit floor semantics. Actual executable
  // book revalidation still uses exact fractional-cent fill prices/fees.
  const start=Math.max(1,Math.ceil(e.entryPriceCents+(target-Number(e.pnlCents||0)+fee)/count-1e-9));
  for(let p=start;p<100;p++)if(Number(e.pnlCents||0)+(p-e.entryPriceCents)*count-fee-capitalExitFee(e,count,p)+1e-9>=target)return p;
  return 100;
}
export function capitalEconomicsKey(e){
  const p=e?.entryConfig?.capitalEconomicPolicy;
  if(validCapitalFeePolicy(p))return [p.version,p.feeType,p.multiplier,p.precisionMicros].join(':');
  return 'LEGACY_UNSEPARATED';
}
