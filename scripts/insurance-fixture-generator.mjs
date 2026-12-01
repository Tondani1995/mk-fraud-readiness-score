export function generateInsuranceExtension(base,defs){
 const tables={},labels={};const periods=["2026-06","2026-07","2026-08","2026-09","2026-10","2026-11"];
 const add=(token,name,type)=>{if(!base.labels[token])labels[token]={name,type};return token;};
 const prefixes={repair:"REP",coverage:"COV",payout:"PAY",commission:"COM",duplicate:"DUP",credentials:"CRE"};
 for(const [key,d] of Object.entries(defs)){
  tables[d.actual]=[];tables[d.baseline]=[];tables[d.external]=[];
  for(let i=1;i<=72;i++){
   const period=periods[(i-1)%6],day=String(3+(i%20)).padStart(2,"0"),eventDate=period+"-"+day,id="AST-"+prefixes[key]+"-"+String(i).padStart(3,"0"),flag=i<=6,normalBoundary=i===7;
   const claim=base.tables.claims[(i-1)%base.tables.claims.length],party=claim.claimant,repairer=flag?"REPAIR-X":claim.repairer;
   const broker=add("AST-BROKER-"+(flag?"01":String(2+i%9).padStart(2,"0")),flag?"Harbour Intermediaries":"Intermediary "+(2+i%9),"Organisation");
   const branch=add("AST-BRANCH-"+(1+i%5),"Claims branch "+(1+i%5),"Site");
   const policy=add("AST-POL-"+String((i-1)%33+1).padStart(3,"0"),"Policy "+String((i-1)%33+1).padStart(3,"0"),"Policy");
   const provider=key==="commission"?broker:repairer;
   const account=flag?"ACCT-X":add("AST-ACCT-"+String(i%19+1).padStart(2,"0"),"Settlement account "+(i%19+1),"Payout account");
   const verified=flag?add("AST-VERIFIED-"+String(i).padStart(2,"0"),"Verified account "+i,"Payout account"):account;
   const amount=22000+i*1370,excess=flag?[12000,18500,26000,33500,47000,62000][i-1]:normalBoundary?d.threshold:0;
   const common={period,event_date:eventDate,claimant:party,policy,repairer:provider,intermediary:broker,branch,claim_reference:claim.id};
   let a={id,...common},b={id:id+"-BASE",event:id},x={id:id+"-CHECK",event:id};
   if(d.mode==="amount"){
    const expected=key==="commission"?4500+i*220:amount;
    const difference=key==="commission"?Math.round(excess*.55):excess;
    a[d.field]=expected+difference;b[d.expected]=expected;x[d.check]=a[d.field]+(i===2?250:0);
   }else if(d.mode==="coverage"){
    a.claimed_amount=amount;a.loss_date=eventDate;b.cover_start=flag?period+"-28":"2026-01-01";b.cover_end="2026-12-31";x.cover_start=i===2?"2026-01-01":b.cover_start;x.cover_end=b.cover_end;
   }else if(d.mode==="identity"){
    a.paid_amount=amount;a.destination=account;b.authorised_account=verified;x.received_account=i===2?verified:account;x.received_amount=amount;
   }else if(d.mode==="aggregate"){
    a.invoice=id;a.payment_amount=amount+excess;b.invoice_entitlement=amount;x.settled_amount=a.payment_amount;
    // Each invoice is one review group, made of distinct settlement records, never row counts alone.
    const p1={...a,id:id+"-P1",group:id,payment_amount:Math.floor(a.payment_amount*.55)},p2={...a,id:id+"-P2",group:id,payment_amount:a.payment_amount-p1.payment_amount};
    tables[d.actual].push(p1,p2);
    if(i!==3&&i!==70){tables[d.external].push({id:p1.id+"-BANK",payment:p1.id,settled_amount:p1.payment_amount},{id:p2.id+"-BANK",payment:p2.id,settled_amount:p2.payment_amount+(i===2?250:0)});}
   }else if(d.mode==="credential"){
    a.paid_amount=amount;a.service_date=eventDate;b.approved_from="2026-01-01";b.approved_until=flag?period+"-01":"2026-12-31";x.approved_from=b.approved_from;x.approved_until=i===2?"2026-12-31":b.approved_until;
   }
   if(d.mode!=="aggregate"){tables[d.actual].push(a);if(i!==3&&i!==70)tables[d.external].push(x);}
   if(i!==72&&i!==71)tables[d.baseline].push(b);
  }
 }
 return {name:"Asterline Assurance",provenance:"Deterministic fictional source-record extension; six reporting cohorts, not historical fraud labels. References to original claim entities are explicit fixture links, not external evidence. No production activity.",tables,labels};
}
export const definitions={
  "repair": {
    "title": "Repair invoice integrity",
    "measure": "Invoice value above assessed repair cost",
    "unit": "ZAR",
    "threshold": 5000,
    "max": 80000,
    "step": 2500,
    "actual": "repair_invoices",
    "baseline": "assessor_estimates",
    "external": "repair_completion_records",
    "field": "invoiced_amount",
    "expected": "assessed_amount",
    "check": "recorded_invoice",
    "mode": "amount",
    "reference": "INS-005",
    "owner": "Claims cost control",
    "next": "Obtain the itemised repair assessment and completion record; reconcile approved supplements before recovery."
  },
  "coverage": {
    "title": "Policy coverage integrity",
    "measure": "Claimed value with coverage not in force",
    "unit": "ZAR",
    "threshold": 0,
    "max": 1,
    "step": 1,
    "actual": "coverage_claims",
    "baseline": "policy_periods",
    "external": "policy_admin_extracts",
    "mode": "coverage",
    "owner": "Policy administration",
    "next": "Confirm inception, cancellation, reinstatement and grace periods before any coverage decision."
  },
  "payout": {
    "title": "Payout destination integrity",
    "measure": "Payments to a different beneficiary account",
    "unit": "ZAR",
    "threshold": 0,
    "max": 1,
    "step": 1,
    "actual": "payout_instructions",
    "baseline": "verified_beneficiaries",
    "external": "payout_bank_receipts",
    "mode": "identity",
    "owner": "Claims finance",
    "next": "Verify authorised beneficiary changes and bank receipt; do not reverse or freeze a payment on this signal alone."
  },
  "commission": {
    "title": "Intermediary commission integrity",
    "measure": "Commission above contractual entitlement",
    "unit": "ZAR",
    "threshold": 2500,
    "max": 50000,
    "step": 500,
    "actual": "commission_entries",
    "baseline": "commission_entitlements",
    "external": "commission_settlements",
    "field": "paid_commission",
    "expected": "entitled_commission",
    "check": "settled_commission",
    "mode": "amount",
    "owner": "Intermediary oversight",
    "next": "Reconcile premium basis, commission agreements, clawbacks and approved adjustments."
  },
  "duplicate": {
    "title": "Duplicate provider settlement",
    "measure": "Aggregate settlement above invoice entitlement",
    "unit": "ZAR",
    "threshold": 3000,
    "max": 90000,
    "step": 3000,
    "actual": "provider_payments",
    "baseline": "provider_invoice_register",
    "external": "provider_bank_settlements",
    "mode": "aggregate",
    "owner": "Accounts payable",
    "next": "Review payment references, reversals, legitimate instalments and duplicate invoice references."
  },
  "credentials": {
    "title": "Provider authorisation integrity",
    "measure": "Paid value with an expired provider approval",
    "unit": "ZAR",
    "threshold": 0,
    "max": 1,
    "step": 1,
    "actual": "provider_services",
    "baseline": "provider_approvals",
    "external": "provider_register_extracts",
    "mode": "credential",
    "owner": "Provider network governance",
    "next": "Confirm service date, provider approval status, extensions and register currency before intervention."
  }
};
