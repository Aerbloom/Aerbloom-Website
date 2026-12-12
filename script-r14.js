(function () {
  'use strict';
  const config = window.AERBLOOM_COMMERCE || {};
  const email = config.email || 'jeremiah@aerbloom.com';
  const safeUrl = value => {try {const u=new URL(value);return u.protocol==='https:'?u.href:'';}catch{return '';}};
  const year=document.querySelector('#year'); if(year) year.textContent=new Date().getFullYear();
  let ready=0;
  document.querySelectorAll('[data-checkout]').forEach(link=>{
    const url=safeUrl(config.retail?.[link.dataset.checkout]);
    if(url){link.href=url;link.textContent='Shop now';const note=link.parentElement.querySelector('.product-note');if(note)note.textContent='View available packs and pricing at checkout.';ready++;}
    else link.href='mailto:'+email+'?subject='+encodeURIComponent('Aerbloom '+link.dataset.checkout+' availability');
  });
  const status=document.querySelector('#retail-status');if(status&&ready)status.textContent=ready===2?'Shop the collection.':'Select products are available to order.';
  const wholesale=document.querySelector('[data-wholesale-link]');const wholesaleUrl=safeUrl(config.wholesaleUrl);
  if(wholesale&&wholesaleUrl){wholesale.href=wholesaleUrl;wholesale.hidden=false;}
  const fields={business:'Business',name:'Name',email:'Email',type:'Business type',flavors:'Flavors',location:'Location',street:'Business street address',suite:'Suite / unit',city:'City',state:'State',zip:'ZIP code',county:'County',ein_last4:'EIN (last four digits)',sample_review:'Sample eligibility status',notes:'Notes / order details'};
  document.querySelectorAll('form[data-inquiry]').forEach(form=>{
    const kind=form.dataset.inquiry; const endpoint=safeUrl(config.forms?.[kind]);
    const note=form.querySelector('[data-form-note]');const btn=form.querySelector('button');const result=form.querySelector('.form-result');
    // Pilot sample program: client-side screening only, never an approval or IRS match.
    const sample = kind === 'samples';
    const ein = sample ? form.querySelector('#s-ein') : null;
    const county = sample ? form.querySelector('#s-county') : null;
    const zip = sample ? form.querySelector('#s-zip') : null;
    const street = sample ? form.querySelector('#s-address') : null;
    const city = sample ? form.querySelector('#s-city') : null;
    const business = sample ? form.querySelector('#s-business') : null;
    // IRS published EIN prefixes: https://www.irs.gov/businesses/small-businesses-self-employed/valid-eins
    const prefixes = new Set('10 12 60 67 50 53 01 02 03 04 05 06 11 13 14 16 21 22 23 25 34 51 52 54 55 56 57 58 59 65 30 32 35 36 37 38 61 15 24 40 44 94 95 80 90 33 39 41 42 43 46 48 62 63 64 66 68 71 72 73 74 75 76 77 85 86 87 88 91 92 93 98 99 20 26 27 45 47 81 82 83 84 31'.split(' '));
    const counties = new Set(['Los Angeles','Ventura','Orange','San Bernardino','Riverside']);
    const validateSample = () => {
      const raw = ein.value.trim();
      const digits = raw.replace('-', '');
      const einOk = /^[0-9]{2}-?[0-9]{7}$/.test(raw) && prefixes.has(digits.slice(0,2)) && !/^(\d)\1{8}$/.test(digits) && digits.slice(2)!=='0000000';
      ein.setCustomValidity(raw && !einOk ? 'Enter a nine-digit EIN with an IRS-issued prefix. Do not enter an SSN or ITIN.' : '');
      county.setCustomValidity(county.value && !counties.has(county.value) ? 'Our pilot sample program is limited to Los Angeles County and select nearby communities.' : '');
      zip.setCustomValidity(zip.value && (!/^[0-9]{5}$/.test(zip.value) || Number(zip.value)<90000 || Number(zip.value)>93599) ? 'Enter a five-digit ZIP code in the greater Southern California pilot region.' : '');
      const addr=street.value.trim();
      street.setCustomValidity(street.value && (!addr || !/\d/.test(addr) || /\b(?:p\s*\.?\s*o\s*\.?\s*box|post\s*office\s*box)\b/i.test(addr)) ? 'Enter the physical business street address, not a P.O. box.' : '');
      for(const field of [city,business]) field.setCustomValidity(field.value && !field.value.trim() ? 'Please enter a value.' : '');
      const area = form.querySelector('#s-area-help');
      area.textContent = county.value==='Los Angeles' ? 'Los Angeles County is our primary delivery area. Address and EIN verification required.' : counties.has(county.value) ? 'Nearby addresses are reviewed individually based on delivery distance and availability.' : county.value==='outside' ? 'This address is outside our initial sample program.' : 'Los Angeles County is our priority. Nearby locations in the listed counties are considered case by case.';
      return digits;
    };
    if(sample){
      [ein,county,zip,street,city,business].forEach(field=>{field.addEventListener('input',validateSample);field.addEventListener('change',validateSample);});
      form.addEventListener('reset',()=>{[ein,county,zip,street,city,business].forEach(field=>field.setCustomValidity(''));form.querySelector('#s-area-help').textContent='Los Angeles County is our priority. Nearby locations in the listed counties are considered case by case.';});
      btn.disabled=false;
    }
    if(endpoint){note.textContent=sample?'Your request will be sent for review. Samples require EIN verification, address review and availability. Only the last four EIN digits are included.':'Your inquiry will be sent to Aerbloom. No order is placed.';btn.textContent=kind==='samples'?'Send sample request':'Send wholesale inquiry';}
    form.addEventListener('submit',async event=>{
      event.preventDefault(); const digits=sample?validateSample():''; if(!form.reportValidity())return;
      const data=new FormData(form);data.set('inquiry_type',kind);
      if(sample){data.set('ein_last4',digits.slice(-4));data.set('sample_review',county.value==='Los Angeles'?'LA County — pending EIN and address verification':'Nearby county — pending EIN, address and delivery-distance review');}
      // Full EIN is intentionally never transmitted, stored or added to a mailto URI.
      if(sample) ein.value='';
      if(endpoint){btn.disabled=true;result.textContent='Sending…';try{const response=await fetch(endpoint,{method:'POST',body:data,headers:{Accept:'application/json'}});if(!response.ok)throw Error('Request failed');result.textContent=sample?'Your sample request was sent for review. No sample is approved yet.':'Your inquiry was sent. Thank you.';form.reset();}catch{result.replaceChildren();result.append('Unable to send the inquiry. Please ');const a=document.createElement('a');const subject=kind==='samples'?'Aerbloom business sample request':'Aerbloom wholesale inquiry';const body=Array.from(data).filter(([key])=>fields[key]).map(([key,value])=>fields[key]+': '+value).join('\n');a.href='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);a.textContent='open an email draft';a.style.textDecoration='underline';result.append(a,' instead.');}finally{btn.disabled=false;}return;}
      const subject=kind==='samples'?'Aerbloom business sample request':'Aerbloom wholesale inquiry';
      const body=Array.from(data).filter(([key])=>fields[key]).map(([key,value])=>fields[key]+': '+value).join('\n');
      const href='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
      result.replaceChildren();result.append('Your email draft is ready. Send it from your mail app. If it did not open, ');const a=document.createElement('a');a.href=href;a.textContent='open the draft';a.style.textDecoration='underline';result.append(a,'.');window.location.href=href;
    });
  });
})();
