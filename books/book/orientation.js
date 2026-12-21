// Keep one coordinate space for the shelf, the range control and the 3D stage.
// Browser orientation locks are optional, e.g. in a standalone web app.
;(() => {
  const body=document.body
  const screenAxis=screen.orientation
  function lock(){
    if(!matchMedia('(pointer:coarse)').matches||!screenAxis?.lock)return
    try{screenAxis.lock('landscape').catch(()=>{})}catch{}
  }
  let turn=1
  try{if(sessionStorage.getItem('popup-turn')==='-1')turn=-1}catch{}
  function direction(){
    if(innerWidth>innerHeight){
      const angle=screenAxis?.angle??window.orientation
      if(angle===90||angle===-90||angle===270){
        turn=angle===90?1:-1
        try{sessionStorage.setItem('popup-turn',String(turn))}catch{}
      }
    }
    body.dataset.turn=turn===1?'right':'left'
  }
  direction()
  addEventListener('resize',direction)
  screenAxis?.addEventListener?.('change',direction)
  document.addEventListener('fullscreenchange',lock)
  lock()

  // Client coordinates are in glass space. Position inside a rotated element
  // is measured from its logical top left, even outside a captured pointer.
  window.bookPoint=(e,element)=>{
    const r=element.getBoundingClientRect()
    if(getComputedStyle(body).getPropertyValue('--turned').trim()!=='1')
      return {x:e.clientX-r.left,y:e.clientY-r.top}
    return turn===1?{x:e.clientY-r.top,y:r.right-e.clientX}:{x:r.bottom-e.clientY,y:e.clientX-r.left}
  }
})()
