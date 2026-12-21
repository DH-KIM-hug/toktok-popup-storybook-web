;(async function(){
  const {books,reader,lines,library}=window.shelfData
  const key=new URLSearchParams(location.search).get('book')
  const book=books.find(b=>b.id===key)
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
