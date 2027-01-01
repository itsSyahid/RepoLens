import test from 'node:test'
import assert from 'node:assert/strict'
import {normalize,review} from './model.ts'
test('public repository syntax',()=>{
assert.equal(normalize('https://github.com/owner/project.git'),'owner/project')
for(const x of ['https://example.com/a/b','../x','owner/..','a/b/issues','a/b?x'])assert.throws(()=>normalize(x))
})
test('partial evidence and archive credit',()=>{
const a=review({readme:{exists:true,text:null},partial:true,paths:['src/index.ts'],archived:true})
assert.equal(a.docs[2][1],null)
assert.equal(a.docs[6][1],null)
assert.equal(a.scores[2][1],20)
assert.ok(a.score>=0&&a.score<=100)
})