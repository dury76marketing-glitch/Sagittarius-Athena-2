// R5 verified ledger-download transport. This is dashboard-only and never
// modifies trading state, broker orders, settings, account credentials or DB.
// The backend owns the frozen financial cutoff and resumable cursor.
export async function fetchVerifiedLedger(fetcher, url, {
  maxAttempts=24, pause=ms=>new Promise(resolve=>setTimeout(resolve,ms)),
  onProgress=()=>{},
}={}){
  let exportId=null;
  for(let attempt=0;attempt<maxAttempts;attempt++){
    const response=await fetcher(url,{cache:'no-store'});
    if(response.status===202){
      const result=await response.json();
      if(result?.status!=='collecting'||result?.collectionComplete!==false
        ||result?.financialTotalsComplete!==false||typeof result.exportId!=='string')
        throw new Error('Unverified diagnostic collection response; no archive downloaded.');
      if(exportId!==null&&result.exportId!==exportId)
        throw new Error('Financial export context changed during download; restart the request.');
      exportId=result.exportId;
      const collected=Number(result.collectedRows),expected=Number(result.expectedRows);
      onProgress({collected:Number.isSafeInteger(collected)?collected:null,
        expected:Number.isSafeInteger(expected)?expected:null});
      await pause(Math.max(250,Math.min(2000,Number(result.retryAfterMs)||1000)));
      continue;
    }
    if(!response.ok)throw new Error(`Diagnostic download refused (HTTP ${response.status}); retry without changing trading settings.`);
    if(response.headers?.get('x-financial-collection-complete')!=='true'
      ||!String(response.headers?.get('content-type')||'').includes('application/zip'))
      throw new Error('Incomplete or unidentified export; refusing to download misleading financial totals.');
    const archive=await response.blob();
    if(!archive||archive.size<=0)throw new Error('Diagnostic archive is empty.');
    const disposition=String(response.headers.get('content-disposition')||'');
    const match=/filename="([^"\\/]+\.zip)"/.exec(disposition);
    return {archive,fileName:match?.[1]||'sagittarius-ledger.zip',
      rawEvidenceOmitted:response.headers.get('x-raw-evidence-omitted')==='true',
      exportId,attempts:attempt+1};
  }
  throw new Error('Ledger is still collecting. No partial archive was downloaded. Click again to resume the export.');
}

// Ordinary browser links stay accessible if JavaScript fails; the server
// still responds HTTP 202 rather than issuing an incomplete downloadable ZIP.
if(typeof document!=='undefined')for(const link of document.querySelectorAll('a[data-ledger-download]')){
  link.addEventListener('click',async(event)=>{
    event.preventDefault();
    if(link.dataset.collecting==='true')return;
    link.dataset.collecting='true';
    const original=link.textContent;
    link.setAttribute('aria-busy','true');
    try{
      const result=await fetchVerifiedLedger((url,options)=>fetch(url,options),link.getAttribute('href'),{
        onProgress:({collected,expected})=>{
          link.textContent=`Collecting ledger ${collected??'?'} / ${expected??'?'}...`;
        },
      });
      const blobUrl=URL.createObjectURL(result.archive);
      try{
        const download=document.createElement('a');
        download.href=blobUrl;download.download=result.fileName;
        document.body.appendChild(download);download.click();download.remove();
      }finally{setTimeout(()=>URL.revokeObjectURL(blobUrl),30000);}
      link.textContent=result.rawEvidenceOmitted?'Downloaded (raw history compacted)':'Downloaded';
    }catch(error){
      link.textContent='Retry diagnostics export';
      // Never expose broker bodies/credentials: helper emits bounded local errors.
      const status=document.getElementById('actionMessage');
      if(status){status.textContent=String(error?.message||'Diagnostic export unavailable');status.className='message negative';}
    }finally{
      link.dataset.collecting='false';link.removeAttribute('aria-busy');
      setTimeout(()=>{link.textContent=original;},6000);
    }
  });
}

if(typeof document!=='undefined'){
  const full=document.getElementById('fullTradingDiagnosticBtn');
  if(full)full.addEventListener('click',async(event)=>{
    event.preventDefault();
    if(full.dataset.collecting==='true')return;
    full.dataset.collecting='true';
    const original=full.textContent;
    full.textContent='Collecting full diagnostic...';
    try{
      const response=await fetch(full.getAttribute('href'),{cache:'no-store'});
      if(!response.ok)throw new Error('Full trading diagnostic unavailable');
      const blob=await response.blob();
      if(blob.size>3000000)throw new Error('Full trading diagnostic exceeded 3 MB');
      const url=URL.createObjectURL(blob);
      const a=document.createElement('a');
      a.href=url;a.download=`sagittarius-full-trading-diagnostic-${new Date().toISOString().replace(/[:.]/g,'-')}.zip`;
      document.body.appendChild(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
      full.textContent='Downloaded';
    }catch(error){
      full.textContent='Retry full diagnostic';
      const status=document.getElementById('actionMessage');
      if(status){status.textContent=String(error?.message||error).slice(0,180);status.className='message negative';}
    }finally{
      full.dataset.collecting='false';
      setTimeout(()=>{full.textContent=original;},6000);
    }
  });
}

// A9 read-only historical research. One user-initiated download per page,
// no automatic bulk browser downloads, no accumulated client row cache.
export async function fetchGoldenKeyPage(fetcher,params,{expectedPage=1,expectedScanned=0,expectedTotal=null}={}){
  const response=await fetcher('/api/diagnostics/golden-key/download?'+params.toString(),{cache:'no-store'});
  if(!response.ok){
    let code='golden_key_report_unavailable';try{const result=await response.json();if(typeof result.error==='string'&&/^golden_key_[a-z0-9_]{1,90}$/.test(result.error))code=result.error;}catch{}
    const error=new Error(code);error.status=response.status;throw error;
  }
  if(response.headers.get('x-golden-key-version')!=='GK-HISTORICAL-1'||!String(response.headers.get('content-type')||'').includes('application/zip'))throw new Error('Unidentified historical report.');
  const headerInt=name=>{const v=response.headers.get(name);if(v===null||!/^(0|[1-9]\d{0,15})$/.test(v)||!Number.isSafeInteger(Number(v)))throw new Error('Invalid historical report receipt.');return Number(v);};
  const page=headerInt('x-golden-key-page'),scanned=headerInt('x-golden-key-scanned'),expected=headerInt('x-golden-key-expected');
  const nextCursor=response.headers.get('x-golden-key-next-cursor')||null,completion=response.headers.get('x-golden-key-traversal-complete');
  if(page!==expectedPage||scanned<expectedScanned||(expectedTotal!==null&&expected!==expectedTotal)||!['true','false'].includes(completion)||nextCursor&&(nextCursor.length>4096||!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(nextCursor))||completion==='true'&&(nextCursor!==null||scanned!==expected)||nextCursor&&scanned===expectedScanned)throw new Error('Historical page receipt mismatch. Start a new export.');
  const archive=await response.blob();if(archive.size<22||archive.size>1_000_000)throw new Error('Historical ZIP size is invalid.');
  const disposition=response.headers.get('content-disposition')||'';
  const name=/filename="(sagittarius-golden-key-(?:simulation|live)-\d+-page-\d+\.zip)"/.exec(disposition)?.[1];
  if(!name)throw new Error('Historical archive filename is invalid.');
  return {archive,name,page,scanned,expected,nextCursor,complete:completion==='true'};
}
if(typeof document!=='undefined'){
  const start=document.getElementById('gkStart'),next=document.getElementById('gkNext'),status=document.getElementById('gkStatus');
  if(start&&next&&status){
    const inputs=['gkMode','gkHistory','gkFrom','gkTo'].map(id=>document.getElementById(id));
    let state=null,busy=false;
    function setBusy(value){busy=value;start.disabled=value;next.disabled=value||!state?.cursor;for(const el of inputs)el.disabled=value;}
    function getParams(){
      const [mode,history,from,to]=inputs.map(el=>el.value);const p=new URLSearchParams({mode,history});
      if(from){const t=Date.parse(from+'T00:00:00.000Z');if(!Number.isFinite(t))throw Error('Invalid starting date.');p.set('fromMs',String(t));}
      if(to){const t=Date.parse(to+'T00:00:00.000Z');if(!Number.isFinite(t))throw Error('Invalid ending date.');p.set('toMs',String(t+86_400_000-1));}
      if(from&&to&&from>to)throw Error('Starting date must precede ending date.');return p;
    }
    async function download(newExport){
      if(busy)return;
      try{
        if(newExport)state={params:getParams(),cursor:null,page:0,scanned:0,expected:null};
        if(!state||(!newExport&&!state.cursor))return;
        setBusy(true);status.textContent=`Collecting research page ${state.page+1}...`;
        const p=new URLSearchParams(state.params);if(state.cursor)p.set('cursor',state.cursor);
        const result=await fetchGoldenKeyPage(fetch,p,{expectedPage:state.page+1,expectedScanned:state.scanned,expectedTotal:state.expected});
        const url=URL.createObjectURL(result.archive);
        try{const a=document.createElement('a');a.href=url;a.download=result.name;document.body.appendChild(a);a.click();a.remove();}finally{setTimeout(()=>URL.revokeObjectURL(url),30_000);}
        state={...state,cursor:result.nextCursor,page:result.page,scanned:result.scanned,expected:result.expected};
        status.textContent=result.nextCursor?`Downloaded page ${result.page}: ${result.scanned} / ${result.expected} initial records. Use Download next page.`:result.complete?`Traversal complete: ${result.scanned} records in ${result.page} page(s). Keep every ZIP. Separate page snapshots, not one atomic historical snapshot.`:`Traversal ended with a membership count mismatch (${result.scanned} collected / ${result.expected} initial). Do not treat it as complete; start a new export.`;
      }catch(error){
        if(error.status===409){state=null;status.textContent='Historical scope or cursor changed. Start a new export; no settings were changed.';}
        else status.textContent=String(error?.message||'Historical report unavailable').slice(0,160)+'. Retry when reporting capacity is available. No trading state changed.';
      }finally{setBusy(false);}
    }
    for(const input of inputs)input.addEventListener('change',()=>{state=null;next.disabled=true;status.textContent='Research filters changed. Start a new export.';});
    start.addEventListener('click',()=>download(true));next.addEventListener('click',()=>download(false));
  }
}
