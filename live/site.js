{
const forms=[...document.querySelectorAll('.trip')],d=new Date();
const today=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const pick=k=>forms.forEach(f=>{f.elements.kind.value=k});
const call='call us on 07932 387760';
for(const f of forms){
  f.elements.date.min=today;
  const v=n=>f.elements[n].value.trim(),err=f.querySelector('.err'),msg=f.querySelector('.msg'),btn=f.querySelector('.send');
  const fail=(t,n)=>{err.textContent=t;err.hidden=false;if(n)f.elements[n].focus()};
  for(const t of ['input','change'])f.addEventListener(t,()=>{err.hidden=true;msg.textContent=''});
  f.addEventListener('submit',async e=>{
    e.preventDefault();
    if(btn.disabled)return;
    err.hidden=true;msg.textContent='';
    const miss=[['name','your name'],['phone','a mobile number'],['from','a pick-up'],['to','a destination'],['date','a date'],['time','a time']].filter(x=>!v(x[0]));
    if(miss.length)return fail('Please add '+miss.map(x=>x[1]).join(', ').replace(/, ([^,]*)$/,' and $1')+'.',miss[0][0]);
    if(v('phone').replace(/\D/g,'').length<10)return fail('Please check your mobile number.','phone');
    if(!f.elements.email.checkValidity())return fail('Please check your email address.','email');
    if(!f.elements.date.checkValidity())return fail('Please choose a date from today onwards.','date');
    if(!v('people')||!f.elements.people.checkValidity())return fail('Please enter between 1 and 8 passengers.','people');
    if(!v('access_key'))return fail(`Online booking isn’t switched on yet, so please ${call}.`);
    const day=new Date(v('date')+'T12:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
    const data={access_key:v('access_key'),subject:`Booking request: ${v('kind')}, ${day} at ${v('time')}`,botcheck:f.elements.botcheck.checked,
      Name:v('name'),Phone:v('phone'),...(v('email')&&{email:v('email')}),Journey:v('kind'),'Pick-up':v('from'),'Going to':v('to'),Date:day,Time:v('time'),Passengers:v('people'),Notes:v('notes')||'None'};
    btn.disabled=true;btn.textContent='Sending…';
    try{
      const r=await fetch(f.action,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data)});
      if(!r.ok||!(await r.json()).success)throw 0;
      f.reset();
      msg.textContent='Thank you, your request has been sent. Your booking is agreed once you’ve heard back from us.';
    }catch{fail(`Sorry, that didn’t send. Please try again, or ${call}.`)}
    btn.disabled=false;btn.textContent='Send booking request';
  });
}
const menu=document.querySelector('.menu');
document.addEventListener('click',e=>{
  const a=e.target.closest('a');
  if(a?.dataset.kind){pick(a.dataset.kind);try{sessionStorage.setItem('msf-kind',a.dataset.kind)}catch{}}
  if(a||!e.target.closest('.menu'))menu.open=false;
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu.open=false});
try{const k=sessionStorage.getItem('msf-kind');if(k)pick(k)}catch{}
const views=[...document.querySelectorAll('[data-page]')];
if(views.length){
  const show=()=>{
    const id=location.hash.slice(1),v=views.find(x=>x.dataset.page===id)||views[0];
    for(const x of views)x.hidden=x!==v;
    document.querySelectorAll('header a').forEach(a=>a.getAttribute('href')==='#'+v.dataset.page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
    scrollTo(0,0);
  };
  addEventListener('hashchange',show);show();
}
}