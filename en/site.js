/* АРИО — общий скрипт сайта */
(function(){
  var CFG={
    whatsapp:'77057084813',            // номер для «Написать нам» и запасной отправки заявок
    kaspiPayUrl:''                     // ссылка Kaspi Pay; пока пусто — оплату подтверждает сотрудник
  };
  var root=document.documentElement; root.classList.add('js');
  var PAL={light:['#5350b1','#4f5daa','#8bcbe7','#2e3d8c','#6f8fd6'],dark:['#8f8cf0','#7d8ee0','#8bcbe7','#a9b6ff','#6f8fd6']};
  function COLORS(){return PAL[document.documentElement.getAttribute('data-theme')==='light'?'light':'dark']}
  (function(){var btns=document.querySelectorAll('[data-theme-toggle]');function sync(){var d=document.documentElement.getAttribute('data-theme')!=='light';btns.forEach(function(b){b.setAttribute('aria-pressed',d?'true':'false')})}
    btns.forEach(function(b){b.addEventListener('click',function(){var n=document.documentElement.getAttribute('data-theme')==='light'?'dark':'light';document.documentElement.setAttribute('data-theme',n);try{localStorage.setItem('ario-theme',n)}catch(e){}var m=document.querySelector('meta[name=theme-color]');if(m)m.setAttribute('content',n==='dark'?'#0c1a30':'#ffffff');sync();try{window.dispatchEvent(new Event('ariotheme'))}catch(e){}})});sync()})();
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};

  /* toast */
  var toastEl=$('#toast'),tt;
  function toast(t){if(!toastEl)return;toastEl.textContent=t;toastEl.classList.add('is-on');clearTimeout(tt);tt=setTimeout(function(){toastEl.classList.remove('is-on')},2600)}

  /* mobile menu */
  var burger=$('#burger'),mnav=$('#mnav');
  if(burger&&mnav){
    var close=function(){mnav.hidden=true;burger.setAttribute('aria-expanded','false');document.body.style.overflow='';burger.focus()};
    burger.addEventListener('click',function(){mnav.hidden=false;burger.setAttribute('aria-expanded','true');document.body.style.overflow='hidden';var f=$('a,button',mnav);f&&f.focus()});
    $('#mnavClose').addEventListener('click',close);
    mnav.addEventListener('click',function(e){if(e.target.closest('a'))close()});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!mnav.hidden)close()});
  }

  /* gentle reveal: blocks already in view stay visible */
  var rv=$$('[data-r]');
  var inView=function(el){var r=el.getBoundingClientRect();return r.top<innerHeight*0.95&&r.bottom>0};
  rv.forEach(function(el){if(inView(el))el.classList.add('is-in')});
  if('IntersectionObserver' in window&&!reduce.matches){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target)}})},{threshold:.12});
    rv.forEach(function(el){if(!el.classList.contains('is-in'))io.observe(el)});
  } else rv.forEach(function(el){el.classList.add('is-in')});

  /* FAQ */
  $$('.faq').forEach(function(list){list.addEventListener('click',function(e){var q=e.target.closest('.faq__q');if(!q)return;var it=q.closest('.faq__it'),open=it.dataset.open==='true';
    $$('.faq__it',list).forEach(function(x){x.dataset.open='false';$('.faq__q',x).setAttribute('aria-expanded','false')});
    if(!open){it.dataset.open='true';q.setAttribute('aria-expanded','true')}})});

  /* events: hide past ones, show empty state, archive tab */
  var today=new Date();today.setHours(0,0,0,0);
  var isPast=function(el){var d=new Date(el.getAttribute('data-date')+'T23:59:59');return d<today};
  $$('[data-events]').forEach(function(box){
    var mode=box.getAttribute('data-events'); // upcoming | archive
    var cards=$$('[data-date]',box),shown=0;
    cards.forEach(function(c){var past=isPast(c),keep=mode==='archive'?past:!past;c.hidden=!keep;if(keep)shown++});
    var empty=$('[data-empty]',box.parentNode)||$('[data-empty]',box);
    if(empty)empty.hidden=shown>0;
  });
  $$('[data-tabs]').forEach(function(tabs){var btns=$$('button',tabs);btns.forEach(function(b){b.addEventListener('click',function(){btns.forEach(function(x){x.setAttribute('aria-selected',String(x===b));var p=document.getElementById(x.getAttribute('aria-controls'));if(p)p.hidden=x!==b})})})});

  /* event page: past event → registration closed */
  var evPage=$('[data-event-page]');
  if(evPage&&isPast(evPage)){$$('[data-register]').forEach(function(b){b.setAttribute('aria-disabled','true');b.textContent='This event has ended'});var st=$('[data-status]');if(st)st.textContent='This event has ended'}

  /* carousel arrows */
  $$('[data-carousel]').forEach(function(wrap){var track=$('.carousel',wrap);$$('[data-dir]',wrap).forEach(function(b){b.addEventListener('click',function(){var card=$('.carousel > :not([hidden])',track);var step=card?card.getBoundingClientRect().width+18:300;track.scrollBy({left:step*(+b.dataset.dir),behavior:reduce.matches?'auto':'smooth'})})})});

  /* copy buttons */
  $$('[data-copy]').forEach(function(b){b.addEventListener('click',function(){var v=b.dataset.copy;try{navigator.clipboard.writeText(v).then(function(){toast('Copied: '+v)},function(){toast(v)})}catch(e){toast(v)}})});

  /* phone mask +7 (___) ___-__-__ */
  $$('input[type="tel"]').forEach(function(inp){inp.addEventListener('input',function(){var v=inp.value,d=v.replace(/\D/g,'');
    if(/^\s*\+7/.test(v))d=d.slice(1);else if(d.length===11&&/^[78]/.test(d))d=d.slice(1);
    d=d.slice(0,10);var o='+7';if(d.length)o+=' ('+d.slice(0,3);if(d.length>=3)o+=')';if(d.length>3)o+=' '+d.slice(3,6);if(d.length>6)o+='-'+d.slice(6,8);if(d.length>8)o+='-'+d.slice(8,10);inp.value=d.length?o:''})});

  /* consent gates the submit button */
  $$('form[data-form]').forEach(function(f){var gate=$$('input[data-gate]',f),btn=$('[type="submit"]',f);if(!gate.length||!btn)return;var upd=function(){btn.disabled=!gate.every(function(g){return g.checked})};gate.forEach(function(g){g.addEventListener('change',upd)});upd()});

  /* forms: validate, send (Netlify Forms when hosted there), else offer WhatsApp */
  function validate(f){var ok=true;$$('.err',f).forEach(function(e){e.remove()});
    $$('[required]',f).forEach(function(inp){var bad=false;
      if(inp.type==='checkbox')bad=!inp.checked;
      else if(inp.type==='tel')bad=inp.value.replace(/\D/g,'').length<11;
      else if(inp.type==='email')bad=!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(inp.value.trim());
      else if(inp.type==='file')bad=!inp.files.length;
      else bad=!inp.value.trim();
      inp.setAttribute('aria-invalid',bad?'true':'false');
      if(bad){ok=false;var m=document.createElement('p');m.className='err';m.textContent=inp.type==='tel'?'Enter the full number':inp.type==='email'?'Check the email address':inp.type==='file'?'Please attach a file':inp.type==='checkbox'?'Your consent is required':'Please fill in this field';(inp.closest('.field')||inp.closest('label')||inp).insertAdjacentElement('afterend',m)}});
    $$('[data-group-required]',f).forEach(function(g){if(!$$('input:checked',g).length){ok=false;var m=document.createElement('p');m.className='err';m.textContent='Choose at least one option';g.insertAdjacentElement('afterend',m)}});
    $$('input[type="file"]',f).forEach(function(inp){[].forEach.call(inp.files,function(file){if(file.size>10*1024*1024){ok=false;var m=document.createElement('p');m.className='err';m.textContent='File “'+file.name+'” is larger than 10 MB';inp.insertAdjacentElement('afterend',m)}})});
    if(!ok){var first=$('[aria-invalid="true"], .err',f);first&&first.scrollIntoView({block:'center',behavior:'auto'});var fi=$('[aria-invalid="true"]',f);fi&&fi.focus({preventScroll:true})}
    return ok}
  function summary(f){var lines=[f.dataset.title||'Application from the ARIO website'];var seen={};
    $$('input,select,textarea',f).forEach(function(i){if(!i.name||i.type==='hidden'||i.type==='file'||i.dataset.gate!==undefined)return;var lbl=i.dataset.label||i.name;
      if(i.type==='checkbox'||i.type==='radio'){if(!i.checked)return;seen[lbl]=(seen[lbl]?seen[lbl]+', ':'')+i.value;return}
      if(i.value.trim())lines.push(lbl+': '+i.value.trim())});
    Object.keys(seen).forEach(function(k){lines.push(k+': '+seen[k])});return lines.join('\n')}
  function showResult(f,ok){var okBox=$('[data-ok]',f.parentNode),alt=$('[data-alt]',f.parentNode);
    f.hidden=true;
    if(ok){okBox.hidden=false;okBox.focus()}
    else{alt.hidden=false;var a=$('[data-wa]',alt);if(a)a.href='https://wa.me/'+CFG.whatsapp+'?text='+encodeURIComponent(summary(f));alt.focus()}}
  $$('form[data-form]').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();if(!validate(f))return;
    var btn=$('[type="submit"]',f);btn.disabled=true;var old=btn.innerHTML;btn.textContent='Sending…';
    var hasFiles=$$('input[type="file"]',f).some(function(i){return i.files.length});
    var body=new FormData(f),opts={method:'POST',body:body};
    if(!hasFiles){opts.body=new URLSearchParams(body).toString();opts.headers={'Content-Type':'application/x-www-form-urlencoded'}}
    fetch(location.pathname,opts).then(function(r){showResult(f,r.ok)}).catch(function(){showResult(f,false)}).finally(function(){btn.innerHTML=old;btn.disabled=false})})});

  /* event registration modal */
  var modal=$('#regModal');
  if(modal){var lastBtn=null;
    var open=function(b){lastBtn=b;modal.hidden=false;document.body.style.overflow='hidden';var i=$('input',modal);i&&i.focus()};
    var shut=function(){modal.hidden=true;document.body.style.overflow='';lastBtn&&lastBtn.focus()};
    $$('[data-register]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();if(b.getAttribute('aria-disabled')==='true')return;open(b)})});
    $$('[data-close]',modal).forEach(function(b){b.addEventListener('click',shut)});
    modal.addEventListener('click',function(e){if(e.target===modal)shut()});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!modal.hidden)shut()});
    var pay=$('[data-pay]',modal); if(pay&&CFG.kaspiPayUrl){pay.hidden=false;pay.href=CFG.kaspiPayUrl}
    /* button label follows the chosen format */
    var f=$('form',modal),sb=$('[type="submit"]',f);
    $$('input[name="format"]',f).forEach(function(r){r.addEventListener('change',function(){$('span',sb).textContent=r.dataset.paid==='1'?'Continue to payment':'Register'})});
  }

  /* hero globe: brand dots assemble into a slowly rotating sphere */
  var cv=document.getElementById('globe');
  if(cv){var ctx=cv.getContext('2d'),N=460,pts=[],W=0,H=0,t0=performance.now(),raf=null,visible=true;
    for(var i=0;i<N;i++){var y=1-(i/(N-1))*2,rad=Math.sqrt(1-y*y),th=i*2.39996323;pts.push({x:Math.cos(th)*rad,y:y,z:Math.sin(th)*rad,k:i%5,sx:(Math.random()*2-1)*1.8,sy:(Math.random()*2-1)*1.8,d:Math.random()*0.35,s:0.6+Math.random()*0.9})}
    window.addEventListener('ariotheme',function(){try{draw(performance.now())}catch(e){}});
    var size=function(){var r=cv.getBoundingClientRect(),D=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*D;cv.height=H*D;ctx.setTransform(D,0,0,D,0,0)};
    var draw=function(now){var CL=COLORS(),off=reduce.matches,el=(now-t0)/1000,R=Math.min(W,H)*0.4,cx=W/2,cy=H/2,rot=off?0.6:0.6+el*0.12,tilt=-0.38;ctx.clearRect(0,0,W,H);
      var cr=Math.cos(rot),sr=Math.sin(rot),ct=Math.cos(tilt),st=Math.sin(tilt),L=[];
      for(var i=0;i<N;i++){var p=pts[i],x=p.x*cr+p.z*sr,z=-p.x*sr+p.z*cr,yy=p.y*ct-z*st;z=p.y*st+z*ct;var a=off?1:Math.min(1,Math.max(0,(el-p.d)/1.3));a=1-Math.pow(1-a,3);L.push([z,cx+x*R*a+p.sx*R*(1-a),cy+yy*R*a+p.sy*R*(1-a),p])}
      L.sort(function(a,b){return a[0]-b[0]});
      for(var j=0;j<L.length;j++){var q=L[j],dp=(q[0]+1)/2;ctx.globalAlpha=0.25+dp*0.75;ctx.fillStyle=CL[q[3].k];ctx.beginPath();ctx.arc(q[1],q[2],(1.4+dp*2.6)*q[3].s*(R/180),0,Math.PI*2);ctx.fill()}
      ctx.globalAlpha=1;raf=(!off&&visible)?requestAnimationFrame(draw):null};
    var kick=function(){if(!raf)raf=requestAnimationFrame(draw)};
    size();kick();addEventListener('resize',function(){size();kick()});
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){visible=es[0].isIntersecting;if(visible)kick()}).observe(cv);
  }
})();
