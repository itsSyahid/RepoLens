import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'msedge'})
try{
const p=await browser.newPage()
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.setDefaultTimeout(9000)
const home=process.env.URL||'http://127.0.0.1:8174/'
async function check(label){
await p.waitForTimeout(340)
const extra=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
if(extra>1)errors.push(label+' overflow '+extra)
}
for(const width of [1440,390]){
await p.setViewportSize({width,height:900})
await p.goto(home)
await p.waitForSelector('.hero')
await check('home')
await p.screenshot({path:'test-'+width+'.png'})
await p.locator('.demo').click()
for(let i=1;i<=10;i++){
if(width===390)await p.locator('.mobile').click()
await p.locator('aside button').nth(i).click()
await check('page '+i+' @'+width)
if(i===2){await p.locator('.listing button').filter({hasText:'README.md'}).click();await p.waitForSelector('pre')}
}
}
await p.goto(home)
await p.locator('form input').fill('octocat/Hello-World')
await p.locator('form button').click()
await p.waitForSelector('article, [role=alert]',{timeout:120000})
console.log(await p.locator('body').innerText().then(x=>x.slice(0,440)),errors)
assert.ok(await p.locator('article').count())
assert.deepEqual(errors,[])
}finally{await browser.close()}