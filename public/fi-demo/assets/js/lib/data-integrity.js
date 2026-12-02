// Shared input contract. Invalid or ambiguous records never become a clean comparison.
export const nonempty = x => typeof x === "string" && x.trim().length > 0;
export const numeric = x => typeof x === "number" && Number.isFinite(x) && x >= 0;
export const minor = x => numeric(x) && Number.isSafeInteger(Math.round(x * 100)) ? Math.round((x + Number.EPSILON) * 100) : null;
export const amountEqual = (a,b,unit="ZAR") => unit === "ZAR" ? minor(a)!==null && minor(a)===minor(b) : numeric(a)&&numeric(b)&&a===b;
export function excess(actual,expected,unit="ZAR",reverse=false){
 const a=unit==="ZAR"?minor(actual):numeric(actual)?actual:null,b=unit==="ZAR"?minor(expected):numeric(expected)?expected:null;
 return a===null||b===null?null:Math.max(0,reverse?b-a:a-b)/(unit==="ZAR"?100:1);
}
const canonical=x=>JSON.stringify(x,(_,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
export function uniqueRecords(rows){return [...new Map((rows||[]).map(r=>[canonical(r),r])).values()];}
export function indexBy(rows,key){
 const map=new Map(),conflicts=new Set();
 for(const row of rows||[]){const id=row?.[key];if(!nonempty(id))continue;
  if(map.has(id)&&canonical(map.get(id))!==canonical(row)){conflicts.add(id);map.set(id,null);}
  else if(!conflicts.has(id))map.set(id,row);
 }
 map.conflicts=conflicts;return map;
}
export function validDate(value){
 if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const parsed=new Date(value+"T12:00:00Z");return Number.isFinite(+parsed)&&parsed.toISOString().slice(0,10)===value;
}
export const validPeriod=x=>typeof x==="string"&&/^\d{4}-(0[1-9]|1[0-2])$/.test(x);
export function assessment(key,threshold,rows){
 const usable=r=>Number.isFinite(r.delta)&&!(r.qualityIssues||[]).length;
 return {key,threshold,rows,candidates:rows.filter(r=>usable(r)&&r.delta>threshold),missing:rows.filter(r=>!usable(r)),coverage:{total:rows.length,assessed:rows.filter(usable).length,unassessed:rows.filter(r=>!usable(r)).length}};
}
export function issuesFor(index,key,label){return index.conflicts?.has(key)?["Conflicting "+label+" records for business key "+key]:index.get(key)?[]:["Missing "+label+" record"];
}
export function monetarySum(values){let sum=0;for(const value of values){const v=minor(value);if(v===null||!Number.isSafeInteger(sum+v))return null;sum+=v;}return sum/100;}
