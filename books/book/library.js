;(function(){
  const $=s=>document.querySelector(s)
  const {books,rows,originals}=window.shelfData
  const byId=new Map(books.map(b=>[b.id,b]))
  function saved(key,fallback={}){
    try{return JSON.parse(localStorage.getItem('popup-'+key))??fallback}catch{return fallback}
  }
  function save(key,value){
    try{localStorage.setItem('popup-'+key,JSON.stringify(value))}catch{}
  }
  const pins=new Set(saved('hearts',[]).filter(id=>byId.has(id)))
  const last=()=>{try{return localStorage.getItem('popup-recent')}catch{return ''}}
  const progress=id=>saved('reader-'+id)
  const order=['three_pigs','rapunzel','red_car',...originals,
    'little_mermaid','bremen','princess_pea','nutcracker','night_before','gingerbread','elves_shoemaker']
  const sortIds=[...new Set([...order,...byId.keys()])].filter(id=>byId.has(id))
  const illustrated=sortIds.filter(id=>originals.includes(id))
  const complete=illustrated.length===books.length
  const genres=[{icon:'all',title:'전체',ids:sortIds},...(complete?[]:[{icon:'crayon',title:'크레용',ids:illustrated}]),
    ...['korean','animal','princess','world','original','christmas'].map(x=>rows.find(row=>row.icon===x))]
  const url=(id,n=1)=>'?book='+id+'&ch='+n
  const label=str=>str.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
  const heart=$('.favorites svg').outerHTML
  const fork=$('#shelves'),shelf=$('#shelf')
  const savedView=()=>{
    try{
      const view=JSON.parse(sessionStorage.getItem('popup-shelf-state'))
      sessionStorage.removeItem('popup-shelf-state')
      return view||{}
    }catch{return {}}
  }
  const restored=savedView(),wanted=new URLSearchParams(location.search).get('shelf')
  const view=wanted&&wanted!==restored.genre?{genre:wanted}:restored
  let genre=genres.some(x=>x.icon===view.genre)?view.genre:'all'
  let mine=!!view.mine,searching=!!view.searching,featured=0
  const input=$('#keyword')
  input.value=view.word||''
  const normalize=s=>s.toLowerCase().replace(/[^가-힣a-z0-9]/g,'')
  function selection(){
    const list=genre==='crayon'?illustrated:sortIds
    return [...new Set([last(),...list])].filter(id=>list.includes(id)).slice(0,4)
  }
  function spotlight(i){
    const ids=selection()
    featured=(i+ids.length)%ids.length
    const id=ids[featured],b=byId.get(id),place=progress(id)
    const resume=id===last()&&place.ch&&place.name
    const link=url(id,resume?place.ch:1)
    const read=resume?'이어 읽기':'책 펼치기'
    const preview=resume?id+'-'+place.ch:id
    $('#feature').innerHTML='<a class="selection" draggable="false" href="'+link+'" aria-label="'+label(b.title)+' '+read+'">'+
      '<div class="about"><span class="eyebrow">'+(resume?'읽던 동화 · '+place.ch+'장':'오늘의 팝업북')+'</span>'+
      '<img class="logotype" src="'+b.lettering+'?v='+b.version+'" alt="'+label(b.title)+'">'+
      '<span class="openBook">'+read+'<svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></span></div>'+
      '<img class="unfold" fetchpriority="high" src="book/featured/'+preview+'.webp?v='+(b.previewVersion||window.shelfData.library)+'" alt=""></a>'
    $('#markers').innerHTML=ids.map((key,j)=>'<button data-spot="'+j+'" aria-pressed="'+(j===featured)+'" aria-label="'+label(byId.get(key).title)+'"></button>').join('')
  }
  function filterRow(){
    const current=genres.findIndex(x=>x.icon===genre)
    $('#genres').innerHTML=genres.map(({icon,title},i)=>'<button data-genre="'+icon+'" aria-pressed="'+(current===i)+'">'+title.replace('우리나라 옛이야기','전래동화').replace('세계 옛이야기','세계 명작')+'</button>').join('')
    if(complete){
      const link=document.createElement('a')
      link.href='book/review/details/index.html'
      link.className='detailLink'
      link.textContent='확대 장면'
      $('#genres').firstElementChild.after(link)
    }
  }
  function cover(id,i){
    const b=byId.get(id),place=progress(id),[x,y,w,h]=b.printBox||b.box
    const pinned=pins.has(id)
    const title=label(b.title)
    const style='left:'+x+'%;top:'+y+'%;max-width:'+w+'%;max-height:'+h+'%;'
    const lazy=i>7?'lazy':'eager'
    return '<article class="hardback"><a class="jacket" aria-label="'+title+(place.ch?' '+place.ch+'장 이어 읽기':' 펼치기')+'" href="'+url(id,place.ch)+'">'+
      '<img class="plate" loading="'+lazy+'" src="'+b.card+'?v='+b.version+'" alt=""><img class="letters'+(b.printBox?' cut':'')+'" loading="'+lazy+'" src="'+b.lettering+'?v='+b.version+'" style="'+style+'" alt="'+title+'">'+
      (place.ch?'<span class="ribbon">'+place.ch+'장</span>':'')+'</a>'+
      '<button class="pin" data-pin="'+id+'" aria-label="'+title+' 내 책장에 담기" aria-pressed="'+pinned+'">'+heart+'</button></article>'
  }
  function show(){
    if(location.protocol.startsWith('http')){
      const u=new URL(location.href)
      if(genre==='crayon')u.searchParams.set('shelf',genre)
      else u.searchParams.delete('shelf')
      if(u.href!==location.href)history.replaceState(history.state,'',u)
    }
    $('.favorites').setAttribute('aria-pressed',mine)
    $('#search').setAttribute('aria-expanded',searching)
    $('#finder').hidden=!searching
    $('#spotlight').hidden=mine||searching
    $('#genres').hidden=mine||searching
    const word=normalize(input.value)
    const ids=(mine||searching?sortIds:genres.find(g=>g.icon===genre).ids)
      .filter(id=>!mine||pins.has(id)).filter(id=>!searching||normalize(byId.get(id).title).includes(word))
    $('.catalog h1').textContent=searching?'검색 결과':mine?'내 책장':'동화 모음'
    $('#total').textContent=ids.length+'권'
    fork.innerHTML=ids.map(cover).join('')
    $('#empty').hidden=ids.length>0
    $('#empty').innerHTML=(searching?'이 제목으로는 동화를 찾지 못했어요.':'마음에 드는 책에 하트를 눌러 보세요.')+'<br><button>모든 동화 보기</button>'
    $('#up').hidden=ids.length<=8
  }
  function reset(){
    searching=false;mine=false;genre='all';input.value=''
    filterRow();show();spotlight(0);shelf.scrollTo(0,0)
  }
  $('#empty').onclick=reset
  $('#brand').onclick=e=>{e.preventDefault();reset()}
  $('#genres').onclick=e=>{
    const chip=e.target.closest('[data-genre]')
    if(!chip)return
    const previous=genre
    genre=chip.dataset.genre
    for(const c of $('#genres').querySelectorAll('button'))c.setAttribute('aria-pressed',c===chip)
    if(chip.offsetLeft<$('#genres').scrollLeft||chip.offsetLeft+chip.offsetWidth>$('#genres').clientWidth+$('#genres').scrollLeft)
      $('#genres').scrollLeft=chip.offsetLeft-14
    show()
    if(genre!==previous&&(genre==='crayon'||previous==='crayon'))spotlight(0)
  }
  $('.favorites').onclick=()=>{mine=!mine;searching=false;show()}
  fork.onclick=e=>{
    const toggle=e.target.closest('[data-pin]')
    if(!toggle)return
    const id=toggle.dataset.pin
    if(pins.has(id))pins.delete(id);else pins.add(id)
    save('hearts',[...pins]);toggle.setAttribute('aria-pressed',pins.has(id))
    if(mine)show()
  }
  $('#cancelSearch').onclick=()=>{searching=false;input.value='';show();$('#search').focus()}
  $('#search').onclick=()=>{
    if(searching)return $('#cancelSearch').click()
    searching=true;show();input.focus()
  }
  input.oninput=show
  input.onkeydown=e=>{if(e.key==='Escape')$('#cancelSearch').click()}
  $('#nextBook').onclick=()=>spotlight(featured+1)
  $('#previousBook').onclick=()=>spotlight(featured-1)
  $('#markers').onclick=e=>{if(e.target.dataset.spot)spotlight(+e.target.dataset.spot)}
  const axis=e=>window.bookPoint(e,$('#feature')).x
  let drag,swiped=false
  $('#feature').onpointerdown=e=>{drag=axis(e);swiped=false}
  $('#feature').onpointerup=e=>{
    if(drag!=null&&Math.abs(axis(e)-drag)>42){swiped=true;spotlight(featured+(axis(e)<drag?1:-1))}
    drag=null
  }
  $('#feature').onpointercancel=()=>{drag=null}
  $('#feature').onclick=e=>{if(swiped){e.preventDefault();swiped=false}}
  $('#up').onclick=()=>shelf.scrollTo(0,0)
  $('#shelf').addEventListener('click',e=>{
    if(!e.target.closest('a[href^="?book="]')||e.defaultPrevented)return
    try{sessionStorage.setItem('popup-shelf-state',JSON.stringify({genre,mine,searching,word:input.value,scroll:shelf.scrollTop,left:$('#genres').scrollLeft}))}catch{}
  })
  addEventListener('pageshow',e=>{if(e.persisted){savedView();show();spotlight(0)}})
  spotlight(0);filterRow();show()
  $('#genres').scrollLeft=view.left||0
  if(view.scroll)requestAnimationFrame(()=>shelf.scrollTo(0,view.scroll))
})()
