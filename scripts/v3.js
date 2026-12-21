(() => {
 const $=s=>document.querySelector(s), menu=$('.menu'), nav=$('#nav')
 function toggle(open){
   menu.setAttribute('aria-expanded',open)
   menu.textContent=open?'Close ×':'☰  Menu'
   nav.classList.toggle('open',open)
 }
 menu.onclick=()=>toggle(!nav.classList.contains('open'))
 document.addEventListener('click',e=>{if(e.target!==menu)toggle(false)})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}})
 window.addEventListener("scroll",()=>{if(scrollY<60&&innerWidth>1000)toggle(false)},{passive:true})
 const modal=$('#player')
 if(modal){
   const video=modal.querySelector('video')
   $('[data-reel]').onclick=()=>{
     modal.showModal()
     video.src=SITE.showreel
     video.play().catch(()=>{})
   }
   modal.onclick=e=>{if(e.target!==video)modal.close()}
   modal.onclose=()=>{video.pause();video.removeAttribute('src');video.load()}
 }
 const filters=document.querySelectorAll('.filters button')
 filters.forEach(btn=>btn.onclick=()=>{
   filters.forEach(b=>b.setAttribute('aria-pressed',btn===b))
   document.querySelectorAll('.film').forEach(a=>a.hidden=btn.textContent!=='All'&&a.dataset.type!==btn.textContent)
 })
 const form=$('form')
 if(!form)return
 const q=new URLSearchParams(location.search)
 const f=[...WORK.reels,...WORK.longs].find(x=>x.id===q.get('film'))
 if(f)form.elements.Brief.value='I’m interested in a film like “'+f.t+'”. '
 const service=$('select')
 service.selectedIndex=q.has('sample')?7:q.has('service')&&/^[0-6]$/.test(q.get('service'))?Number(q.get('service')):f?(f.d?6:2):8
 const brief=()=>Array.from(new FormData(form),([k,v])=>k+': '+v).join('\n')
 const status=$('[role=status]')
 form.onsubmit=e=>{
   e.preventDefault()
   status.textContent='Press Send in your email app to finish. If it didn’t open, copy your brief and email '+SITE.email+'.'
   location.href='mailto:'+SITE.email+'?subject='+encodeURIComponent('Voitz enquiry — '+service.value)+'&body='+encodeURIComponent(brief())
 }
 $('#copy').onclick=async()=>{
   try{await navigator.clipboard.writeText(brief());status.textContent='Brief copied. Email it to '+SITE.email}
   catch{status.textContent=brief()}
 }
})()
