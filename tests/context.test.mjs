import assert from 'node:assert/strict'
import {paymentUnits,paymentEstimate,usageOptions,validNumber} from '../src/lib/payment.js'
import {measures} from '../src/data/measures.js'
import {practicalComparison,passageFor} from '../src/lib/context.js'
import {DAILY_WAGE,readQuote,refreshQuote,needsRefresh,quoteLabel} from '../src/lib/market.js'
const storage={values:new Map(),getItem(k){return this.values.get(k)||null},setItem(k,v){this.values.set(k,v)}}
const now=Date.parse('2026-12-20T22:00:00Z')
assert.equal(readQuote('Silver',storage).price,38)
assert.match(quoteLabel(readQuote('Gold',storage)),/not current/)
assert.equal(needsRefresh(readQuote('Silver',storage),now),true)
const live=await refreshQuote('Silver',{storage,now,fetcher:async url=>{assert.match(url,/XAG\/USD$/);return {ok:true,json:async()=>({symbol:'XAG',currency:'USD',price:42.5,updatedAt:'2026-12-20T21:59:00Z'})}}})
assert.equal(live.price,42.5)
assert.equal(readQuote('Silver',storage).kind,'cached')
assert.equal(needsRefresh(readQuote('Silver',storage),now),false)
assert.match(quoteLabel(readQuote('Silver',storage),now),/Last available quote/)
await assert.rejects(refreshQuote('Silver',{storage,now,fetcher:async()=>({ok:true,json:async()=>({symbol:'XAU',currency:'USD',price:42,updatedAt:'2026-12-20T21:59:00Z'})})}))
await assert.rejects(refreshQuote('Silver',{storage,now,fetcher:async()=>{throw Error('offline')}}))
assert.equal(readQuote('Silver',storage).price,42.5)
assert.equal(DAILY_WAGE,246.4)
for(const id of Object.keys(paymentUnits))assert(measures.find(m=>m.id===id))
const unit=id=>measures.find(m=>m.id===id)
assert.deepEqual(usageOptions(unit('money.lepton')),['Payment'])
assert.deepEqual(usageOptions(unit('weight.shekel')),['Weight','Payment'])
assert.equal(paymentEstimate(paymentUnits['weight.shekel'].standards[0],400,38,DAILY_WAGE).grams,4560)
assert.equal(paymentEstimate(paymentUnits['money.denarius'].standards[0],100,null,DAILY_WAGE).wageValue,24640)
assert.equal(paymentEstimate(paymentUnits['money.lepton'].standards[0],2,null,DAILY_WAGE).wageValue,3.85)
assert.equal(validNumber(null),false)
assert.match(practicalComparison(unit('length.cubit.standard'),300).value,/1.5 football-field/)
assert.match(practicalComparison(unit('liquid.metretes'),12).value,/drums/)
assert.match(practicalComparison(unit('distance.roman-mile'),1).value,/minutes walking/)
assert.equal(practicalComparison(unit('context.bowshot'),1),null)
assert.match(passageFor('Mark 12:42').significance,/everything/)
console.log('Context, payment, wage, cache, and quote validation tests passed.')
