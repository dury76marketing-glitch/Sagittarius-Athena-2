// Private Golden Eye observation projection of already-valid PostgreSQL
// jsonb text. PostgreSQL validates syntax; this is not a general JSON parser.
// Native JSON.parse still decodes every retained value, including fee proof.
// No value or decision is cached; each call produces independent objects.
export function projectGoldenEyeConfig(parsed){
  const config=parsed&&typeof parsed==='object'?parsed:{};
  return{...(Object.hasOwn(config,'profitAuthority')?{profitAuthority:config.profitAuthority}:{}),
    ...(Object.hasOwn(config,'entryFillProof')?{entryFillProof:config.entryFillProof}:{})};
}
function nativeProjection(text){return projectGoldenEyeConfig(JSON.parse(text));}
function stringEnd(text,start){
  let end=text.indexOf('"',start+1);
  while(end>=0){
    let slash=end-1;while(slash>start&&text.charCodeAt(slash)===92)slash--;
    if(((end-1-slash)&1)===0)return end+1;
    end=text.indexOf('"',end+1);
  }
  throw new SyntaxError('Unterminated native JSON string');
}
function valueEndChars(text,start){
  const first=text.charCodeAt(start);
  if(first===34)return stringEnd(text,start);
  if(first!==123&&first!==91){let i=start;while(i<text.length&&text.charCodeAt(i)!==44&&text.charCodeAt(i)!==125)i++;return i;}
  let depth=1,i=start+1;
  while(i<text.length){
    const c=text.charCodeAt(i);
    if(c===34){i=stringEnd(text,i);continue;}
    if(c===123||c===91)depth++;
    else if(c===125||c===93){depth--;if(!depth)return i+1;}
    i++;
  }
  throw new SyntaxError('Unterminated native JSON container');
}
export function goldenEyeConfigFromNativeJson(text){
  if(typeof text!=='string')return projectGoldenEyeConfig(text);
  let i=0;while(text.charCodeAt(i)<=32)i++;
  if(text.charCodeAt(i)!==123)return{};
  i++;let hasProfit=false,hasProof=false,profit,proof;
  while(i<text.length){
    while(text.charCodeAt(i)<=32)i++;
    if(text.charCodeAt(i)===125)break;
    if(text.charCodeAt(i)!==34)return nativeProjection(text);
    const end=stringEnd(text,i),rawKey=text.slice(i+1,end-1);
    const key=rawKey.includes('\\')?JSON.parse(text.slice(i,end)):rawKey;
    i=end;while(text.charCodeAt(i)<=32)i++;
    if(text.charCodeAt(i)!==58)return nativeProjection(text);
    i++;while(text.charCodeAt(i)<=32)i++;
    const endValue=valueEndChars(text,i);
    if(key==='profitAuthority'){profit=JSON.parse(text.slice(i,endValue));hasProfit=true;}
    else if(key==='entryFillProof'){proof=JSON.parse(text.slice(i,endValue));hasProof=true;}
    i=endValue;while(text.charCodeAt(i)<=32)i++;
    if(text.charCodeAt(i)===125)break;
    if(text.charCodeAt(i)!==44)return nativeProjection(text);
    i++;
  }
  return{...(hasProfit?{profitAuthority:profit}:{}),...(hasProof?{entryFillProof:proof}:{})};
}
