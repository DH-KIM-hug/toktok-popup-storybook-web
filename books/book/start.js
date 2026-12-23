;(async function(){
  const {books,reader,lines,library}=window.shelfData
  const key=new URLSearchParams(location.search).get('book')
  const book=books.find(b=>b.id===key)
  // The shelf and the reader use the same chapter number for resume links.
  // The old name and number together identify a bookmark made before
  // the new leaf was inserted. A later visit cannot move it a second time.
  const divisions={
    patjuk:[9,'마당과 바다',5,'마당에서 돌돌돌','밤바다에 풍덩!',['팥죽 잔치']],
    snow_white:[9,'사과 할머니',5,'왕비의 변장','사과 할머니',['유리관','깨어나요']],
    hansel:[11,'우리 집',6,'숲길에서 만난 아빠','포근한 우리 집',[]],
    rapunzel:[8,'싹둑!',6,'싹둑!','먼 들판의 오두막',['빈 탑','다시 들린 노래']]
  }
  for(const [id,[ch,old,firstCount,first,second,later]] of Object.entries(divisions))try{
    if(key&&key!==id)continue
    const storage='popup-reader-'+id,mark=JSON.parse(localStorage.getItem(storage))
    if(!mark)continue
    if(mark.ch===ch&&mark.name===old){
      if(mark.line>=firstCount){
        // In Patjuk the last recording on the first page also supplies
        // the first phrase on the second one.
        mark.line+=Number(id==='patjuk')-firstCount
        mark.ch++
        mark.name=second
      }else{
        if(first===old)continue
        mark.name=first
        if(id==='patjuk'&&mark.line===4)delete mark.text
      }
    }else if(mark.ch>ch&&mark.name&&mark.name===later[mark.ch-ch-1])mark.ch++
    else continue
    localStorage.setItem(storage,JSON.stringify(mark))
  }catch{}
  function load(path){
    const script=document.createElement('script')
    return new Promise((resolve,reject)=>{
      script.src='book/'+path
      script.onload=resolve
      script.onerror=reject
      document.head.append(script)
    })
  }
  if(book){
    document.querySelector('#reader').hidden=false
    const readerURL='reader.min.js?v='+reader
    const preload=document.createElement('link')
    preload.rel='preload';preload.as='script';preload.href='book/'+readerURL
    document.head.append(preload)
    window.readings={}
    if(window.shelfData.originals.includes(key)){
      const files=[load('voice/lines.js?v='+lines)]
      if(location.protocol==='file:')files.push(load('offline/'+key+'.js'))
      await Promise.all(files)
    }
    else await load('volumes/'+key+'.js?v='+reader+book.version)
    await load(readerURL)
  }else{
    document.body.classList.add('atHome')
    document.querySelector('meta[name="theme-color"]').content='#fff5df'
    document.querySelector('#shelf').hidden=false
    await load('library.js?v='+library)
  }
})().catch(error=>{
  console.error(error)
  const panel=document.querySelector('main:not([hidden])')
  panel.innerHTML='<a id="loading" href="?">책을 불러오지 못했어요. 책장으로 돌아가기</a>'
})
