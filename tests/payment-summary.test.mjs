import assert from 'node:assert/strict'
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {createServer} from 'vite'
const vite=await createServer({server:{middlewareMode:true},appType:'custom'})
try {
 const {ModernPaymentSummary}=await vite.ssrLoadModule('/src/payment-summary.jsx')
 const props={valid:true,result:{metalValue:5571.08,grams:4560,troyOunces:146.607,wageValue:null},standard:{grams:11.4,name:'Hebrew shekel'},metal:'Silver',quote:{kind:'benchmark',price:38,source:'USGS',url:'https://example.com'},quoteDescription:'2025 benchmark · not current',dailyWage:246.4,wagePeriod:'Q3 2026',wageSource:'https://example.com',study:{context:'Abraham purchased burial property.',significance:'Permanent family burial property.'},reference:'Genesis 23:16',comparison:{value:'4.56 water bottles',assumption:'1 L water ≈ 1 kg'}}
 const markup=renderToStaticMarkup(React.createElement(ModernPaymentSummary,props))
 assert.match(markup,/\$5,571/)
 assert(markup.indexOf('Modern value')<markup.indexOf('What it meant then'))
 assert(markup.indexOf('What it meant then')<markup.indexOf('Physical equivalent'))
 assert.match(markup,/Historical market benchmark · not live/)
 assert.match(markup,/no reliable direct modern dollar equivalent/)
 assert.doesNotMatch(markup,/<input|Use my own estimate|Advanced assumptions|Refresh market price/)
 const wage=renderToStaticMarkup(React.createElement(ModernPaymentSummary,{...props,standard:{wageDays:1},result:{wageValue:246.4,days:1},comparison:null}))
 assert.match(wage,/Modern wage comparison/)
 assert.match(wage,/Historical labor equivalent/)
 assert.match(wage,/\$246/)
 assert.doesNotMatch(wage,/<input/)
 console.log('Value-first payment UI render tests passed')
} finally {await vite.close()}
