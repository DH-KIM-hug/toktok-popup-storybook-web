// Start the shelf and the title independently. Reading a direct link,
// opening a proof or returning from a book never waits for the intro.
;(()=>{
  const query=new URLSearchParams(location.search)
  const code=query.get('intro')
  const brand=document.querySelector('#brand img')
  const selected=brand.getAttribute('src').split('/').pop().split('.')[0]
  const names=['cottage','butterfly','whale']
  // Keep older links playable. A preview applies to this visit only.
  const legacy=['a','b','c'].indexOf(code)
  const mark=code==='book'?selected:names.includes(code)?code:names[legacy]
  const preview=!!mark
  let seen=false
  try{
    seen=!!sessionStorage.getItem('popup-opening')
    sessionStorage.setItem('popup-opening','seen')
  }catch{seen=!!document.referrer}
  if(query.has('book')||query.has('capture')||query.has('shelf')||seen&&!preview)return
  const opening=document.querySelector('#opening'),shelf=document.querySelector('#shelf')
  const studio=document.querySelector('#studio img'),art=document.querySelector('#identity img')
  if(preview&&mark!==selected){
    for(const icon of document.querySelectorAll('link[rel=icon]')){
      icon.href=icon.href.replace('/'+selected+'-tab','/'+mark+'-tab')
    }
    brand.src='book/brand/'+mark+'.webp'
  }
  art.src=brand.src
  studio.src='book/brand/ddoystory.png'
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const controller=new AbortController(),events={signal:controller.signal}
  let timer
  function finish(){
    clearTimeout(timer)
    controller.abort()
    opening.hidden=true
    shelf.inert=false
    if(document.activeElement===opening)opening.blur()
  }
  function title(){
    if(controller.signal.aborted||opening.dataset.show!=='studio')return
    clearTimeout(timer)
    opening.dataset.show='app'
    timer=setTimeout(()=>{
      opening.dataset.show='shelf'
      timer=setTimeout(finish,reduced?0:230)
    },reduced?850:1600)
  }
  opening.addEventListener('click',finish,events)
  window.addEventListener('keydown',e=>{
    if(['Enter','Escape',' '].includes(e.key)){e.preventDefault();finish()}
  },events)
  window.addEventListener('pagehide',finish,events)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finish()},events)
  shelf.inert=true
  opening.dataset.show='studio'
  opening.hidden=false
  // Leave time to read each mark on a cold connection, with a bounded
  // wait even when a logo fails to load. The whole screen skips on tap.
  timer=setTimeout(title,2100)
  const studioTime=studio.decode().catch(()=>{}).then(()=>new Promise(resolve=>setTimeout(resolve,reduced?650:1130)))
  Promise.all([studioTime,art.decode().catch(()=>{})]).then(title)
})()
