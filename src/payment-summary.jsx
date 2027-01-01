import React from 'react'

const usd=n=>Number.isFinite(n)?n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:n<10?2:0}):'—'
const num=n=>Number.isFinite(n)?n.toLocaleString('en-US',{maximumFractionDigits:4}):'—'
const usdRate=n=>Number.isFinite(n)?n.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2}):'—'
export function ModernPaymentSummary({valid,result,standard,metal,quote,quoteDescription,quoteStatus,dailyWage,wagePeriod,wageSource,study,reference,onReference,comparison}){
 const bullion=standard.grams!=null
 const monetary=bullion?result.metalValue:result.wageValue
 const headline=bullion?(quote.kind==='benchmark'?'Reference metal value':'Estimated market metal value'):'Modern wage comparison'
 return <section className="payment-summary" aria-label="Modern value and historical significance">
  <div className="payment-headline" aria-live="polite">
   <div className="payment-caption">Modern value</div>
   <strong className="payment-amount">{valid?usd(monetary):'—'}</strong>
   <span className="payment-kind">{headline} · USD</span>
   <p>{bullion?'Value of the equivalent precious metal, not the cost of the ancient purchase.':'Illustrative value of equivalent workdays at current-reference U.S. earnings, not a direct exchange rate.'}</p>
   {bullion&&<span className="payment-data-status">{quote.kind==='benchmark'?'Historical market benchmark · not live':quoteDescription}</span>}
   {bullion&&quoteStatus&&<span className="payment-data-status" role="status">{quoteStatus}</span>}
   {!bullion&&<span className="payment-data-status">BLS median earnings · {wagePeriod}</span>}
  </div>
  <section className="payment-impact">
   <h2>What it meant then</h2>
   {study?<><button className="payment-passage" onClick={()=>onReference(reference)}>{reference} <span aria-hidden="true">›</span></button><p>{study.context}</p><h3>Why it matters</h3><p>{study.significance}</p></>:<p>{bullion?'No specific historical transaction is established for this amount. The examples below offer context, not an exchange rate.':'This is a wage-based comparison, not a documented payment for this exact amount. See the related biblical examples below.'}</p>}
   {bullion&&<p className="payment-uncertainty">Historical purchasing power: no reliable direct modern dollar equivalent established.</p>}
  </section>
  <section className="payment-scale">
   <h2>{bullion?'Physical equivalent':'Historical labor equivalent'}</h2>
   <strong>{!valid?'—':bullion?num(result.grams>=1000?result.grams/1000:result.grams)+(result.grams>=1000?' kg':' g')+' of '+metal.toLowerCase():num(result.days)+' workdays'}</strong>
   {bullion&&valid&&<span>{num(result.troyOunces)} troy oz · {num(result.grams/453.59237)} lb</span>}
   {comparison&&valid&&<p>About {comparison.value}. {comparison.assumption}</p>}
  </section>
  <details className="payment-source"><summary>How this estimate was calculated</summary>
   {bullion?<><p>{standard.name} · {usdRate(quote.price)} per troy ounce. {quote.source}. {quoteDescription}.</p><p>Assumes the equivalent mass of pure metal. One troy ounce = 31.1034768 grams. Your app automatically retrieves and caches quotes; the dated offline benchmark is used only if no live quote has been obtained.</p><a href={quote.url} target="_blank" rel="noreferrer">View price data source</a></>:<><p>{usdRate(dailyWage)} per workday, based on BLS U.S. median full-time weekly earnings divided by five workdays ({wagePeriod}). Ancient wage estimates use the denarius comparison in Matthew 20:2.</p><a href={wageSource} target="_blank" rel="noreferrer">View wage benchmark</a></>}
  </details>
 </section>
}
