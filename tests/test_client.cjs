const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const elements = new Map();
function element(id) {
  if (!elements.has(id)) elements.set(id, {id,value:'',dataset:{},innerHTML:'',textContent:'',checked:false,
    classList:{add(){},remove(){},toggle(){},contains(){return false;}},setAttribute(k,v){this[k]=v;},querySelectorAll(){return [];}});
  return elements.get(id);
}
const storage = new Map();
const theme = {matches:false, addEventListener(name,callback){this.callback=callback;}};
const sandbox = {
  console,URLSearchParams,Headers,File,Blob,URL,Intl,Date,Number,crypto:require('node:crypto').webcrypto,
  localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
  document:{getElementById:element,querySelectorAll:()=>[],querySelector:selector=>selector.includes('publishMode')?{value:'datetime'}:null,addEventListener(){},documentElement:{dataset:{},classList:{add(){},remove(){}}},body:{style:{}}},
  window:{location:{search:'',protocol:'http:'},addEventListener(){},matchMedia:()=>theme},
  performance:{now:()=>0},setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},
};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../app.js'),'utf8'),sandbox);
const run=code=>vm.runInContext(code,sandbox);
let checks=0;
function check(name,fn){fn();checks++;console.log('PASS',name);}
check('SC5: extraction formats required EXIF values and retains zero GPS',()=>{
 const p=run(`parseExif({Make:'Alpha',Model:'One',FNumber:2.8,ExposureTime:0.01,ISO:400,FocalLength:50,DateTimeOriginal:'2026-12-11T10:30:00Z',latitude:0,longitude:0})`);
 assert.equal(p.camera,'Alpha One');assert.equal(p.aperture,'f/2.8');assert.equal(p.shutter,'1/100s');assert.equal(p.iso,'400');assert.equal(p.focal,'50mm');assert.ok(p.date);assert.equal(p.latitude,0);assert.equal(p.longitude,0);
 assert.equal(run(`parseExif({DateTimeOriginal:'invalid'}).date`),'');
});
const dataset=[
 {id:'P1',title:'Blue hour',category:'Landscape',uploader:'A',locationName:'Shanghai',exif:{camera:'Alpha',iso:'100',aperture:'f/2.8',shutter:'1/100s'}},
 {id:'P2',title:'Blue water',category:'Landscape',uploader:'B',locationName:'Shanghai',exif:{camera:'Beta',iso:'400',aperture:'f/4',shutter:'1/200s'}},
 {id:'P3',title:'Night bridge',category:'City',uploader:'A',locationName:'London',exif:{camera:'Alpha',iso:'400',aperture:'f/4',shutter:'1/100s'}},
 {id:'P4',title:'Forest path',category:'Nature',uploader:'B',locationName:'London',exif:{camera:'Beta',iso:'800',aperture:'f/8',shutter:'1/200s'}},
];
run(`allPhotos=${JSON.stringify(dataset)}; renderGallery=photos=>{filteredPhotos=photos;};`);
const ids=()=>JSON.parse(run(`JSON.stringify(filteredPhotos.map(p=>p.id))`));
check('SC8: partial case-insensitive keyword AND search and exact dropdowns',()=>{
 element('search-input').value=' BLU SHANG ';run('applyFilters()');assert.deepEqual(ids(),['P1','P2']);
 element('filter-iso').value='400';run('applyFilters()');assert.deepEqual(ids(),['P2']);
 for(const key of ['iso','aperture','shutter','camera']){
  for(const x of ['iso','aperture','shutter','camera'])element('filter-'+x).value='';
  element('filter-'+key).value=dataset[1].exif[key];run('applyFilters()');assert.deepEqual(ids(),['P2']);
 }
 element('filter-camera').value='';element('search-input').value='not-present';run('applyFilters()');assert.deepEqual(ids(),[]);
 for(const key of ['iso','aperture','shutter','camera'])element('filter-'+key).value='';
 element('search-input').value='';run('applyFilters()');assert.deepEqual(ids(),['P1','P2','P3','P4']);
});
check('SC9/SC6: card summary renders N/A and opens the correct photo',()=>{
 const card=run(`createPhotoCard({id:'missing',title:'No metadata',uploader:'A',exif:{}})`);
 assert.match(card,/openPhotoModal\('missing'\)/);assert.ok((card.match(/N\/A/g)||[]).length>=4);
});
check('SC11: only published photos contribute to known counts and charts',()=>{
 run(`currentUser={role:'admin',username:'admin'};makeChart=()=>{};renderStats();`);
 assert.equal(element('st-total').textContent,4);assert.equal(element('st-cameras').textContent,2);
 assert.equal(element('st-common-iso').textContent,'400');assert.equal(element('st-common-aperture').textContent,'f/4');
 run(`allPhotos.push({id:'P5',status:'scheduled',exif:{camera:'Gamma',iso:'400',aperture:'f/4'}});
      makeChart=(id,data)=>{if(id==='chart-cameras')globalThis.cameraChart=data;};renderStats();`);
 assert.equal(element('st-total').textContent,4);assert.equal(element('st-cameras').textContent,2);
 assert.equal(sandbox.cameraChart.Gamma,undefined);
 run(`allPhotos[4].status='published';renderStats();`);
 assert.equal(element('st-total').textContent,5);assert.equal(element('st-cameras').textContent,3);
 assert.equal(sandbox.cameraChart.Gamma,1);
 run('allPhotos=[];renderStats();');assert.equal(element('st-total').textContent,0);assert.equal(element('st-common-iso').textContent,'—');
});
check('SC3/SC4/SC8/SC10: queues, permissions, search and map use the right scope',()=>{
 run(`currentUser={role:'admin',username:'A'}; currentGalleryTab='published';
      allPhotos=[{id:'published',title:'Blue',status:'published',uploader:'B',latitude:0,longitude:0},
        {id:'owner-pending',title:'Blue',status:'scheduled',uploader:'A',latitude:0,longitude:0},
        {id:'other-pending',title:'Blue',status:'scheduled',uploader:'B',latitude:20,longitude:45},
        {id:'invalid',title:'Invalid',status:'published',uploader:'B',latitude:91,longitude:0}];`);
 element('search-input').value='Blue';run('applyFilters()');assert.deepEqual(ids(),['published']);
 assert.match(element('search-result-count').textContent, /1/);
 run(`currentGalleryTab='scheduled';applyFilters();`);assert.deepEqual(ids(),['owner-pending']);
 assert.equal(run('canManagePhoto(allPhotos[2])'),false);
 assert.equal(run('canManagePhoto(allPhotos[0])'),true);
 assert.equal(run('canManagePhoto(allPhotos[1])'),true);
 assert.equal(run('publishedPhotosWithGps().map(p=>p.id).join()'),'published');
});
check('SC12: language and theme persist; system appearance follows OS',()=>{
 run(`applyLanguage('en');applyTheme('light');`);assert.equal(storage.get('pv_lang'),'en');assert.equal(storage.get('pv_theme'),'light');
 run(`applyLanguage('zh');applyTheme('dark');`);assert.equal(storage.get('pv_lang'),'zh');assert.equal(sandbox.document.documentElement.dataset.theme,'dark');
 run(`applyTheme('system')`);theme.matches=true;theme.callback();assert.equal(sandbox.document.documentElement.dataset.theme,'light');assert.equal(storage.get('pv_theme'),'system');
});
(async()=>{
 run(`currentFile={name:'photo.png'};currentExif={};currentUser={username:'A'};readFileAsDataURL=async()=> 'data:image/png;base64,abc';API.savePhoto=async p=>{globalThis.saved=p;return p;};loadPhotos=async()=>{};resetUploadForm=()=>{};showPage=()=>{};showToast=()=>{};`);
 element('upload-title').value='Future';element('upload-category').value='Landscape';
 element('ov-focal').value='50mm';element('ov-date').value='2026-12-11';element('ov-iso').value='400';
 const target=new Date(Date.now()+3600000);const local=new Date(target.getTime()-target.getTimezoneOffset()*60000).toISOString().slice(0,19);
 element('publish-datetime').value=local;
 await run(`handleUpload({preventDefault(){}})`);
 assert.equal(sandbox.saved.status,'scheduled');assert.equal(sandbox.saved.publishAt,new Date(local).getTime());
 assert.equal(sandbox.saved.exif.focal,'50mm');assert.equal(sandbox.saved.exif.date,'2026-12-11');
 const before=sandbox.saved;element('publish-datetime').value='2020-01-01T00:00';await run(`handleUpload({preventDefault(){}})`);assert.equal(sandbox.saved,before);
 checks++;console.log('PASS SC7/SC6: selected local date/time and manual fields are submitted; past target is rejected');
 console.log(`${checks} client acceptance groups passed`);
})().catch(e=>{console.error(e);process.exitCode=1;});
