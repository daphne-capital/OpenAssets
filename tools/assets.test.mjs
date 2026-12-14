// SPDX-License-Identifier: MIT
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,readdir,rm,writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {tmpdir} from 'node:os';
import {search} from './assets.mjs';
const root=new URL('../',import.meta.url);
const text=name=>readFile(new URL(name,root),'utf8');
const cli=fileURLToPath(new URL('./assets.mjs',import.meta.url));
function run(args,cwd,expected=0){
 const result=spawnSync(process.execPath,[cli,...args,'--json'],{cwd,encoding:'utf8',windowsHide:true});
 assert.equal(result.status,expected,result.stderr||result.stdout);
 return JSON.parse(expected?result.stderr:result.stdout);
}
test('asset selection respects file budgets and geometry constraints',()=>{
 const results=search('fox',{genre:'casual',type:'model','max-triangles':20000,'max-kb':250});
 assert.equal(results[0].id,'casual-models/fox');
 assert.ok(results.every(r=>r.bytes<=250000&&r.triangles<=20000));
 const plain=search('fox',{type:'model','no-draco':true});
 assert.ok(plain.length>0&&plain.every(r=>!r.extensions.includes('KHR_draco_mesh_compression')));
 assert.equal(search('fox',{type:'sound'}).length,0);
});
test('sprite, audio and background search uses technical metadata',()=>{
 assert.ok(search('stag',{type:'sprite',transparent:true}).some(x=>x.id==='fantasy-sprites/frost-stag'));
 assert.ok(search('',{genre:'sci-fi',type:'background','min-width':3840}).length>1);
 const sounds=search('',{type:'sound','max-seconds':1});
 assert.ok(sounds.length>0&&sounds.every(r=>r.seconds<=1));
});
test('each catalog entry belongs to one linked pack with a license and checksum',async()=>{
 const index=JSON.parse(await text('index.json'));
 const {assets:all,...metadata}=JSON.parse(await text('catalog.json'));
 const readme=await text('README.md'),instructions=await text('llms.txt');
 assert.deepEqual(index,metadata);
 const base='https://openassets.antgames.ai/';
 assert.equal(index.library,base);
 assert.equal(index.catalog,base+'catalog.json');
 assert.equal(index.instructions,base+'llms.txt');
 const pkg=JSON.parse(await text('package.json'));
 assert.equal(pkg.homepage,base);
 assert.equal(pkg.repository,index.repository+'.git');
 assert.equal(index.count,all.length);
 assert.equal(new Set(all.map(r=>r.id)).size,index.count);
 assert.equal(index.collections.reduce((n,p)=>n+p.count,0),index.count);
 assert.deepEqual((await readdir(new URL('packs/',root))).sort(),index.collections.map(p=>p.id+'.md').sort());
 assert.equal(index.repository,'https://github.com/open-era/OpenAssets');
 for(const doc of [readme,instructions])assert.ok(doc.includes('git clone '+pkg.repository));
 assert.ok((await text('CONTRIBUTING.md')).includes(']('+index.repository+')'));
 for(const [name,site] of Object.entries({OpenGames:'https://opengames.antgames.ai/',OpenVFX:'https://openvfx.ai/'})){
   assert.ok(readme.includes('['+name+']('+site+')'));
   for(const doc of [readme,instructions])assert.ok(doc.includes('https://github.com/open-era/'+name));
 }
 const license=await text('LICENSE.txt'),notice=await text('NOTICE.txt');
 assert.deepEqual(Object.keys(index.licenses),['cc0-1.0']);
 const terms=index.licenses['cc0-1.0'];
 assert.equal(terms.spdx,'CC0-1.0');
 assert.equal(terms.url,'https://creativecommons.org/publicdomain/zero/1.0/');
 assert.equal(terms.notice,index.repository+'/blob/main/NOTICE.txt');
 assert.equal(terms.attributionRequired,false);
 for(const right of ['personalUse','commercialUse','modification','standaloneRedistribution','standaloneResale'])assert.equal(terms[right],true);
 for(const doc of [license,notice,readme,instructions])assert.ok(doc.includes('CC0 1.0 Universal'));
 assert.ok(notice.includes(terms.legalcode));
 assert.ok(notice.includes(base+'license.txt'));
 assert.ok(readme.includes('](NOTICE.txt)')&&readme.includes('](tools/LICENSE)'));
 for(const pack of index.collections){
   assert.equal(pack.url,base+pack.id+'/');
   assert.equal(pack.manifest,pack.url+'index.json');
   const assets=all.filter(r=>r.id.startsWith(pack.id+'/'));
   assert.equal(assets.length,pack.count);
   const guide=await text('packs/'+pack.id+'.md');
   assert.deepEqual(pack.licenseIds,['cc0-1.0']);
   assert.ok(guide.includes('[CC0 1.0 Universal](../LICENSE.txt)'));
   assert.ok(readme.includes('](packs/'+pack.id+'.md)'));
   assert.ok(instructions.includes(pack.manifest));
   assert.ok(guide.includes(pack.manifest));
   for(const a of assets){
    assert.ok(guide.includes(']('+a.url+')'),a.id);
    assert.equal(a.url,base+'files/'+a.id+'.'+a.format);
    assert.equal(a.page,pack.url+'#'+a.id.split('/')[1]);
    if(a.preview&&a.preview!==a.url)assert.equal(a.preview,base+'previews/'+a.id+'.webp');
    assert.match(a.sha256,/^[a-f0-9]{64}$/);
    assert.equal(a.license,index.licenses[a.licenseId].url);
    assert.equal(a.licenseName,index.licenses[a.licenseId].name);
    assert.ok(pack.licenseIds.includes(a.licenseId));
   }
 }
});
test('pack listings show the file count and the public manifest for each pack',async()=>{
 const {collections}=JSON.parse(await text('index.json'));
 const result=spawnSync(process.execPath,[cli,'packs'],{encoding:'utf8',windowsHide:true});
 assert.equal(result.status,0,result.stderr);
 const lines=result.stdout.trim().split(/\r?\n/);
 assert.equal(lines.length,collections.length);
 for(const {id,count,manifest} of collections){
   const line=lines.find(s=>s.startsWith(id+' '));
   assert.deepEqual(line?.trim().split(/\s+/).slice(-3),[String(count),count===1?'file':'files',manifest],id);
 }
});
test('CLI uses its own catalog and resolves output relative to the caller',async t=>{
 const cwd=await mkdtemp(path.join(tmpdir(),'openassets-'));
 t.after(()=>rm(cwd,{recursive:true,force:true}));
 const [pack]=run(['packs','--genre','casual','--type','model'],cwd);
 assert.equal(pack.id,'casual-models');
 const [fox]=run(['search','fox','--type','model','--limit','1'],cwd);
 assert.equal(fox.id,'casual-models/fox');
 assert.deepEqual(run(['show',fox.id],cwd),fox);
 const file=path.join(cwd,'casual-models--fox.glb');
 await writeFile(file,'existing work');
 const err=run(['fetch',fox.id,'--out','.'],cwd,1);
 assert.ok(err.error.includes('Refusing to overwrite '+file));
 assert.equal(await readFile(file,'utf8'),'existing work');
 assert.match(run(['show','unknown/id'],cwd,1).error,/Unknown ID/);
 assert.match(run(['search','--limit','bad'],cwd,1).error,/Invalid number/);
 assert.match(run(['fetch',fox.id],cwd,1).error,/--out/);
});
