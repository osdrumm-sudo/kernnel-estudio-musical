const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'../study-comments.js'),'utf8');
const el={addEventListener(){},contains(){return false;}};const sandbox={document:{getElementById:()=>el,querySelector:()=>el,addEventListener(){}},window:{addEventListener(){}},matchMedia:()=>({matches:false})};
const next=vm.runInNewContext(code+'\nstudyComments.nextMeasure',sandbox);
test('one measure ahead, no song overflow, and loop wrap',()=>{assert.equal(next(6,12),7);assert.equal(next(12,12),null);assert.equal(next(8,12,4,8,true),4);assert.equal(next(8,12,4,8,false),null);assert.equal(next(4,12,4,4,true),null);assert.equal(next(0,12),null);});
