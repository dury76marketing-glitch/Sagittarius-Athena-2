import {createHash} from 'node:crypto';

// Compact membership in the exact, duplicate-free owner set used by a
// complete account settlement. This is evidence, never dispatch authority.
// Per-seat receipts retain O(log N) hashes instead of N duplicated IDs.
const VERSION='R50-SETTLEMENT-OWNER-SET-1';
const hash=value=>createHash('sha256').update(value).digest('hex');
const leaf=id=>hash(JSON.stringify(['R50-SETTLEMENT-SEAT',String(id)]));
const pair=(left,right)=>hash(JSON.stringify(['R50-SETTLEMENT-PAIR',left,right]));
const rootHash=(count,root)=>hash(JSON.stringify([VERSION,count,root]));
const validHash=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);

export function settlementOwnerMembership(ids){
  if(!Array.isArray(ids)||!ids.length)throw Error('settlement_owner_set_empty');
  const sorted=ids.map(String).sort();
  if(sorted.some((id,i)=>!id||(i>0&&id===sorted[i-1])))throw Error('settlement_owner_set_duplicate');
  const levels=[sorted.map(leaf)];
  while(levels.at(-1).length>1){
    const previous=levels.at(-1),next=[];
    for(let i=0;i<previous.length;i+=2)next.push(pair(previous[i],previous[i+1]??previous[i]));
    levels.push(next);
  }
  const count=sorted.length,root=rootHash(count,levels.at(-1)[0]),indexById=new Map(sorted.map((id,i)=>[id,i]));
  return id=>{
    const index=indexById.get(String(id));
    if(index==null)throw Error('settlement_owner_not_in_set');
    let at=index;const siblings=[];
    for(let level=0;level<levels.length-1;level++){
      const row=levels[level],other=at%2===0?at+1:at-1;
      siblings.push(row[other]??row[at]);at=Math.floor(at/2);
    }
    return {version:VERSION,count,root,index,siblings};
  };
}

export function verifySettlementOwnerMembership(id,proof){
  if(typeof id!=='string'||!id||proof?.version!==VERSION||!validHash(proof.root)
    ||!Number.isSafeInteger(proof.count)||proof.count<1
    ||!Number.isSafeInteger(proof.index)||proof.index<0||proof.index>=proof.count
    ||!Array.isArray(proof.siblings)||proof.siblings.length>53)return false;
  let at=proof.index,width=proof.count,digest=leaf(id),level=0;
  while(width>1){
    const sibling=proof.siblings[level++];
    if(!validHash(sibling))return false;
    // The odd last node is duplicated by the canonical tree, never supplied
    // as an arbitrary phantom owner by a receipt.
    if(at%2===0&&at+1>=width&&sibling!==digest)return false;
    digest=at%2===0?pair(digest,sibling):pair(sibling,digest);
    at=Math.floor(at/2);width=Math.ceil(width/2);
  }
  return level===proof.siblings.length&&rootHash(proof.count,digest)===proof.root;
}
