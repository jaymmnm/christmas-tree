// Only ship the four hand-tracking assets and the compiled app. No credentials, local
// albums, screenshots, or files from the parent workspace enter the site.
const fs=require('node:fs'),crypto=require('node:crypto'),vm=require('node:vm');
process.chdir(__dirname);
const read=name=>fs.readFileSync('src/'+name,'utf8');
const files=['hand.task','vision_bundle.mjs','vision_wasm_internal.js','vision_wasm_internal.wasm'];
const hash=crypto.createHash('sha256');
const code=['stage','flight','winter','aurora','wish-art','wishes','postcards','player','wish-hands','online','control']
  .map(name=>read(name+'.js')).join('\n');
new vm.Script(code);
let html=read('source.html').replace('%%CODE%%',()=>code)
   .replace('%%ONLINE_CSS%%',()=>read('online.css')).replace('%%LICENSE%%',()=>read('apache.txt'));
if(!html.includes('id="custom">[]</script>'))throw Error('Only the empty personal album can be distributed');
hash.update(html);
fs.mkdirSync('dist/assets',{recursive:true});
for(const file of files){
  const data=fs.readFileSync('assets/'+file);
  hash.update(data);
  fs.writeFileSync('dist/assets/'+file,data);
}
const version=hash.digest('hex').slice(0,16);
html=html.replaceAll('%%VERSION%%',version);
if(/%%[A-Z_]+%%/.test(html))throw Error('Incomplete template');
if(/data:(audio|image)\/[\w+.-]+;base64,/i.test(html))throw Error('Unexpected embedded media');
const allow=new Set(['index.html','version.json','assets',...files.map(f=>'assets/'+f)]);
for(const f of fs.readdirSync('dist',{recursive:true})){
  if(!allow.has(f.split(require('node:path').sep).join('/')))throw Error('Unexpected file in build output.');
}
fs.writeFileSync('dist/index.html',html);
fs.writeFileSync('dist/version.json',JSON.stringify({version}));
console.log('Christmas Tree',version,Buffer.byteLength(html),'bytes of HTML');
