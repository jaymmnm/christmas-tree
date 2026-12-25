// A track, and optionally a synchronized LRC file, live only in this tab.
const song=$('song'),musicButton=$('music'),lyricPanel=$('lyrics');
let audioEngine,meter,bins,rows=[],activeRow=-1,trackChange=0;
function showMusicState(){
 const playing=!song.paused,loaded=!!song.src;
 caption('music',loaded?'换音乐':'选择音乐');
 musicButton.setAttribute('aria-label',loaded?'更换本机音乐或歌词':'选择本机音乐');
 icon(musicButton,playing?'equalizer':'note');
 const label=playing?'暂停音乐':song.currentTime>0?'继续音乐':'播放音乐';
 $('hold').hidden=!loaded;
 icon($('hold'),playing?'pause':'play');
 caption('hold',label);
 $('hold').title=label+' (P)';$('hold').setAttribute('aria-label',label)
}
async function playSong(){
 if(!song.src)return;
 try{
   if(!audioEngine&&window.AudioContext){
     audioEngine=new AudioContext();
     const node=audioEngine.createMediaElementSource(song);
     node.connect(audioEngine.destination);
     meter=audioEngine.createAnalyser();meter.fftSize=512;
     bins=new Uint8Array(meter.frequencyBinCount);node.connect(meter)
   }
   audioEngine?.resume().catch(()=>{})
 }catch{meter=null}
 try{await song.play()}catch(error){
   if(error.name!=='AbortError')notify('无法播放这首歌，请重试或选择浏览器支持的音乐文件')
 }
 showMusicState()
}
function toggleSong(){
 if(!song.src){$('track').click();return}
 if(song.paused)playSong();else song.pause()
}
song.addEventListener('playing',showMusicState);
song.addEventListener('pause',showMusicState);
musicButton.onclick=()=>$('track').click();
$('hold').onclick=toggleSong;
$('track').onchange=async e=>{
 const files=Array.from(e.target.files);e.target.value='';
 const track=files.find(f=>f.type.startsWith('audio/')||/\.(mp3|m4a|wav|aac|flac|opus|ogg)$/i.test(f.name));
 const lrc=files.find(f=>/\.lrc$/i.test(f.name));
 if(!track&&(!song.src||!lrc)){notify('请选择音乐，可同时选择一份 LRC 歌词');return}
 const id=++trackChange;
 if(track){
   const previous=song.src;
   song.src=URL.createObjectURL(track);
   if(previous)URL.revokeObjectURL(previous);
   prepareLyrics();showMusicState();playSong()
 }
 if(lrc){
   try{
     if(lrc.size>1024*1024)throw Error();
     const text=await lrc.text();
     if(id!==trackChange)return;
     prepareLyrics(text);
     if(!rows.length)notify('未找到带时间标记的歌词')
   }catch{notify('歌词未能载入，仍可听歌')}
 }
};
function prepareLyrics(text=''){
 const cues=[];
 const offset=Number(text.match(/\[offset:([+-]?\d+)\]/i)?.[1]||0)/1000;
 for(const line of text.split(/\r?\n/)){
   const words=line.replace(/\[\d+:\d+(?:[.:]\d+)?\]/g,'').trim().slice(0,200);
   for(const t of line.matchAll(/\[(\d+):(\d+)(?:[.:](\d+))?\]/g)){
     cues.push({time:Number(t[1])*60+Number(t[2])+Number('0.'+(t[3]||0))-offset,words});
     if(cues.length>=2000)break
   }
   if(cues.length>=2000)break
 }
 rows=cues.sort((a,b)=>a.time-b.time);
 for(const row of rows){
   row.el=document.createElement('div');row.el.className='lyric-line';
   row.span=document.createElement('span');row.span.textContent=row.words;
   row.el.append(row.span)
 }
 lyricPanel.replaceChildren();activeRow=-10;syncLyrics(song.currentTime||0,true)
}
function syncLyrics(time,jump=false){
 if(!rows.length)return;
 let i=activeRow;
 if(jump||i<0||time<rows[i].time)i=-1;
 while(i+1<rows.length&&rows[i+1].time<=time)i++;
 if(activeRow!==i){
   activeRow=i;
   const visible=rows.slice(max(0,i-3),i+4);
   for(const node of [...lyricPanel.children])if(!visible.some(row=>row.el===node))node.remove();
   for(const [j,row] of visible.entries()){
     const delta=j+max(0,i-3)-i;
     if(!row.el.isConnected)lyricPanel.append(row.el);
     row.el.style.setProperty('--pos',delta);
     row.el.dataset.distance=abs(delta)
   }
 }
 if(i>=0){
   const duration=max(.01,(rows[i+1]?.time??rows[i].time+3)-rows[i].time);
   rows[i].span.style.setProperty('--fill',Math.round(100*sat((time-rows[i].time)/duration))+'%')
 }
}
