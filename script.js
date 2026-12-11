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
  const fields={business:'Business',name:'Name',email:'Email',type:'Business type',flavors:'Flavors',location:'Location',notes:'Notes / order details'};
  document.querySelectorAll('form[data-inquiry]').forEach(form=>{
    const kind=form.dataset.inquiry; const endpoint=safeUrl(config.forms?.[kind]);
    const note=form.querySelector('[data-form-note]');const btn=form.querySelector('button');const result=form.querySelector('.form-result');
    if(endpoint){note.textContent='Your inquiry will be sent to Aerbloom. No order is placed.';btn.textContent=kind==='samples'?'Send sample request':'Send wholesale inquiry';}
    form.addEventListener('submit',async event=>{
      event.preventDefault(); if(!form.reportValidity())return;
      const data=new FormData(form);data.set('inquiry_type',kind);
      if(endpoint){btn.disabled=true;result.textContent='Sending…';try{const response=await fetch(endpoint,{method:'POST',body:data,headers:{Accept:'application/json'}});if(!response.ok)throw Error('Request failed');result.textContent='Your inquiry was sent. Thank you.';form.reset();}catch{result.replaceChildren();result.append('Unable to send the inquiry. Please ');const a=document.createElement('a');const subject=kind==='samples'?'Aerbloom business sample request':'Aerbloom wholesale inquiry';const body=Array.from(data).filter(([key])=>fields[key]).map(([key,value])=>fields[key]+': '+value).join('\n');a.href='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);a.textContent='open an email draft';a.style.textDecoration='underline';result.append(a,' instead.');}finally{btn.disabled=false;}return;}
      const subject=kind==='samples'?'Aerbloom business sample request':'Aerbloom wholesale inquiry';
      const body=Array.from(data).filter(([key])=>fields[key]).map(([key,value])=>fields[key]+': '+value).join('\n');
      const href='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
      result.replaceChildren();result.append('Your email draft is ready. Send it from your mail app. If it did not open, ');const a=document.createElement('a');a.href=href;a.textContent='open the draft';a.style.textDecoration='underline';result.append(a,'.');window.location.href=href;
    });
  });
})();
