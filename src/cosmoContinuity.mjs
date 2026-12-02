// A8: observation/reporting continuity. No broker or financial authority.
export const COSMO_CONTINUITY_VERSION='A8-COSMO-RESET-CONTINUITY-V1';
export const COSMO_REFRESH_MS=12_000;
export const COSMO_FRESH_MS=24_000;
export function cosmoBookKey(s={}){
  return JSON.stringify([String(s.systemName||''),String(s.ownerId||''),String(s.mode||''),Number(s.resetTimestampMs||0)]);
}
// SIM reset archives only the owning SIM book. LIVE rows must neither veto
// fresh SIM observations nor become SIM sources. Keep the LIVE book intact.
// A pre-reset LIVE row can remain active when returning to LIVE.
export function inCosmoBook(e,s){
  if(!e||!s||e.archived===true||!s.systemName||!s.ownerId||!['SIMULATION','LIVE'].includes(s.mode))return false;
  if(String(e.systemName||'')!==String(s.systemName)||String(e.ownerId||'')!==String(s.ownerId)||e.mode!==s.mode)return false;
  return s.mode!=='SIMULATION'||Number(e.openedAtMs||0)>=Number(s.resetTimestampMs||0);
}
export function validCosmoAggregate(value){
  return !!value&&typeof value==='object'&&['portfolio','signals','linked'].every(key=>Array.isArray(value[key]));
}
export function operatorViewKey(s={},revision=0,resetPending=false){
  return JSON.stringify([cosmoBookKey(s),Number(s.liveDashboardStartMs||0),Number(s.simulationDashboardStartMs||0),s.engineActive===true,s.liveArmed===true,Number(revision||0),!!resetPending]);
}
// One actual query globally across scopes. The worker never waits inside the
// operator state's financial response, never polls at quote frequency, never
// fills a new scope with old values, and never pretends a failed read is zero.
// The caller supplies a server-time-bounded read and a DB-headroom check.
export class CosmoAggregateRead {
  constructor({now=Date.now,refreshMs=COSMO_REFRESH_MS,freshMs=COSMO_FRESH_MS}={}){
    this.now=now;this.refreshMs=refreshMs;this.freshMs=freshMs;
    this.key=null;this.generation=0;this.nextAt=0;this.last=null;this.failure=null;this.inflight=null;
    this.started=0;this.completed=0;this.failed=0;this.discarded=0;
  }
  useScope(key){
    if(this.key===key)return;
    this.key=key;this.generation+=1;this.nextAt=0;this.last=null;this.failure=null;
  }
  poll({key,read,canRead=()=>true,isCurrent=()=>true}){
    this.useScope(key);
    const now=this.now(),generation=this.generation;
    if(!this.inflight&&now>=this.nextAt){
      this.nextAt=now+this.refreshMs;
      if(!canRead()){this.failure='DB_HEADROOM';}
      else{
        this.started+=1;
        let task;
        const current=()=>this.key===key&&this.generation===generation&&isCurrent();
        task=Promise.resolve().then(()=>{
          if(!current())return null;
          return read();
        }).then(value=>{
          if(!current()){this.discarded+=1;return;}
          if(!validCosmoAggregate(value))throw new Error('COSMO_AGGREGATE_INVALID');
          this.last={value,atMs:this.now()};this.failure=null;this.completed+=1;
        }).catch(error=>{
          if(!current()){this.discarded+=1;return;}
          const code=String(error?.code||error?.message||'COSMO_READ_FAILED');
          this.failure=/^[a-zA-Z0-9_-]{1,64}$/.test(code)?code:'COSMO_READ_FAILED';
          this.failed+=1;
        }).finally(()=>{if(this.inflight===task)this.inflight=null;});
        this.inflight=task;
      }
    }
    return this.view(key);
  }
  view(key){
    const same=this.key===key,last=same?this.last:null;
    const age=last?Math.max(0,this.now()-last.atMs):null;
    const current=!!last&&age<=this.freshMs&&!this.failure;
    return {aggregate:last?.value??null,complete:current,hasValue:!!last,
      status:current?'AVAILABLE':last?'STALE':this.failure&&same?'RETRYING':'PENDING',
      asOfMs:last?.atMs??null,ageMs:age,reason:same?this.failure:null,
      inFlight:!!this.inflight,version:COSMO_CONTINUITY_VERSION,
      started:this.started,completed:this.completed,failed:this.failed,discarded:this.discarded};
  }
}
