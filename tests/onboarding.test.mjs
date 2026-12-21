import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {APP_VERSION,NOTICE_VERSION,GUIDE_VERSION,GUIDE_STEPS,REPORT_TYPES,startupStage,makeReport,NOTICE,PRIVACY,TERMS,CONTACT_URL} from '../src/lib/onboarding.js'
import {measures} from '../src/data/measures.js'
import {paymentUnits} from '../src/lib/payment.js'
assert.equal(startupStage('',''),'notice')
assert.equal(startupStage('old',GUIDE_VERSION),'notice')
assert.equal(startupStage(NOTICE_VERSION,''),'intro')
assert.equal(startupStage(NOTICE_VERSION,GUIDE_VERSION),null)
assert.equal(startupStage(NOTICE_VERSION,'old'),'intro')
assert.equal(GUIDE_STEPS.length,4)
for(const step of GUIDE_STEPS){
 if(step.target.conversion) assert.ok(measures.find(m=>m.id===step.target.conversion.measureId))
}
const cubit=measures.find(m=>m.id===GUIDE_STEPS[0].target.conversion.measureId)
assert.equal(Math.round(cubit.value*300/0.3048),450)
assert.equal(paymentUnits[GUIDE_STEPS[1].target.conversion.measureId].standards[0].grams*400/1000,4.56)
assert.equal(CONTACT_URL,'https://justathoughtblog.org/contact')
const report=makeReport({type:REPORT_TYPES[0],reference:'  Genesis 23:16 ',details:' Check shekel weight ',source:' Example reference '})
assert.match(report,/Android v0\.6\.0/)
assert.match(report,/Category: Measurement or conversion/)
assert.match(report,/Genesis 23:16\nDetails: Check shekel weight\nReference or supporting source: Example reference$/)
assert.equal(APP_VERSION,'0.6.0')
assert.ok(NOTICE.length>=3&&PRIVACY.length>=4&&TERMS.length>=4)
const mobile=readFileSync('src/mobile-app.jsx','utf8'),guide=readFileSync('src/native-guide.jsx','utf8')
assert.match(mobile,/useStored\('sm.noticeVersion',''\)/)
assert.match(mobile,/useStored\('sm.guideVersion',''\)/)
assert.match(mobile,/gate==='notice'\?<WelcomeNotice/)
assert.match(mobile,/gate==='intro'\?<GuideTour/)
assert.match(mobile,/view==='guide'&&<GuideTour replay/)
assert.match(mobile,/view==='feedback'&&<FeedbackPage/)
assert.match(guide,/Clipboard.write\(\{string:report\}\)/)
assert.match(guide,/Browser.open\(\{url:CONTACT_URL\}\)/)
assert.match(guide,/onExample\(slide.target\)/)
assert.doesNotMatch(guide,/fetch\(/,'Report should not be sent automatically')
console.log('Onboarding state, demo estimates, report and policy wiring checks passed.')
