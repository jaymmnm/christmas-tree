const version=document.querySelector('meta[name="app-version"]').content;
const standalone=location.protocol==='file:';
const visionFiles=['vision_bundle.mjs','vision_wasm_internal.js','vision_wasm_internal.wasm','hand.task'];
let loadingVision;

// All four resources use the same origin. The existing offline
// runtime can then be reused without uploading camera frames or photo data.
async function assetData(file){
  const response=await fetch('./assets/'+file,{mode:'same-origin',redirect:'error'});
  if(!response.ok||response.headers.get('content-type')?.includes('text/html'))throw Error('Resource unavailable');
  const blob=await response.blob();
  return new Promise((ok,fail)=>{
    const reader=new FileReader();
    reader.onload=()=>ok(reader.result);
    reader.onerror=()=>fail(reader.error);
    reader.readAsDataURL(blob)
  })
}
function prepareVision(){
  if($('runtime').textContent.length)return Promise.resolve();
  if(!loadingVision)loadingVision=Promise.all(visionFiles.map(assetData)).then(items=>{
    $('runtime').textContent=JSON.stringify(items.map(item=>item.split(',')[1]))
  }).finally(()=>loadingVision=null);
  return loadingVision
}

function enter(useCamera){
  if($('welcome').hidden)return;
  $('welcome').hidden=true;document.body.classList.remove('arriving');
  resetScene();resize();
  playSong();
  if(useCamera)beginHands();
  else advance()
}
$('watch').onclick=()=>enter(false);
$('interact').onclick=()=>enter(true);

// Never interrupt a performance or discard an unsaved local album.
let dismissed=false;
async function checkForUpdate(){
  if(standalone||document.hidden||dismissed||!$('upgrade').hidden||!$('welcome').hidden)return;
  try{
    const res=await fetch('./version.json',{cache:'no-store',mode:'same-origin',redirect:'error'});
    if(!res.ok)return;
    const next=(await res.json()).version;
    if(/^[a-f0-9]{16}$/.test(next)&&next!==version)$('upgrade').hidden=false
  }catch{}
}
$('later').onclick=()=>{dismissed=true;$('upgrade').hidden=true};
$('refresh').onclick=()=>{
  if((custom.length||song.src)&&!confirm('刷新会清空本次选择的照片和音乐，确定刷新吗？'))return;
  location.reload()
};
if(!standalone){
  setInterval(checkForUpdate,300000);
  document.addEventListener('visibilitychange',checkForUpdate)
}
