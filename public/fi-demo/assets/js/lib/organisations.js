// Demonstration context, not a production multi-tenant authorisation boundary.
export const ORGANISATIONS = Object.freeze({
  northvale: Object.freeze({id:"northvale",name:"Northvale Industrial Group",sector:"Industrial operations",mode:"Enterprise workspace",labs:[],defaultScenario:"PRC-002"}),
  meridian: Object.freeze({id:"meridian",name:"Meridian Consumer Group",sector:"Retail and consumer commerce",mode:"Enterprise workspace",labs:["refunds","loyalty"],defaultScenario:"RTL-001"}),
  asterline: Object.freeze({id:"asterline",name:"Asterline Assurance",sector:"Insurance",mode:"Guided investigation environment",labs:["claims","indemnity"],defaultScenario:"INS-001"})
});
export function organisation(id){return Object.hasOwn(ORGANISATIONS,id)?ORGANISATIONS[id]:ORGANISATIONS.northvale;}
export function labOrganisation(lab){return Object.values(ORGANISATIONS).find(o=>o.labs.includes(lab))?.id||null;}
export function resolveOrganisation(explicit,route,lab){return organisation(explicit||(route==="industry"?(labOrganisation(lab)||"meridian"):"northvale"));}
export function workspaceHref(id,route="overview",lab=null){const org=organisation(id);return "/fi-demo/workspace.html?org="+org.id+"#/"+route+(lab?"?lab="+encodeURIComponent(lab):"");}
export function availableRoute(org,route){return org.id==="northvale"?["overview","alerts","investigate","cases","strategy","library"].includes(route):org.id==="meridian"?["overview","alerts","investigate","cases","strategy","industry","library"].includes(route):["overview","industry","library"].includes(route);}
export function datasetAllowed(org,path){
  if(/^library\/[A-Za-z0-9_-]+\.json$/.test(path))return true;
  if(org.id==="northvale")return /^org\/(alerts|cases|graph|history)\.json$/.test(path);
  return org.id==="meridian"?["industry/retail.json","industry/retail-enterprise.json"].includes(path):path==="industry/insurance.json";
}
export function sessionKey(org,kind){if(!["role","audit","overrides"].includes(kind))throw Error("Invalid session field");return org.id==="northvale"?"mkfi."+kind:"mkri."+org.id+"."+kind;}
export function validLab(org,lab){return org.labs.includes(lab)?lab:org.labs[0]||null;}
