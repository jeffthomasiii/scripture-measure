// Public, no-key spot quotes; dated USGS estimates provide a first-launch offline fallback.
export const MARKET_SOURCE='https://gold-api.com/docs'
export const WAGE_SOURCE='https://www.bls.gov/news.release/archives/wkyeng_10212026.htm'
export const WAGE_BENCHMARK={weekly:1232,daysPerWeek:5,period:'Q3 2026',source:'U.S. Bureau of Labor Statistics'}
export const DAILY_WAGE=WAGE_BENCHMARK.weekly/WAGE_BENCHMARK.daysPerWeek
export const FALLBACK_QUOTES={
 Silver:{price:38,period:'2025 estimated annual average',source:'USGS Mineral Commodity Summaries 2026',url:'https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-silver.pdf',kind:'benchmark'},
 Gold:{price:3300,period:'2025 estimated annual average',source:'USGS Mineral Commodity Summaries 2026',url:'https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-gold.pdf',kind:'benchmark'}
}
const SYMBOLS={Silver:'XAG',Gold:'XAU'}
const key=metal=>'sm.market.v1.'+metal
export function readQuote(metal,storage=globalThis.localStorage){
 try{const q=JSON.parse(storage?.getItem(key(metal))||'null');if(q&&Number.isFinite(q.price)&&q.price>0&&Number.isFinite(Date.parse(q.updatedAt))&&Number.isFinite(q.fetchedAt))return {...q,kind:'cached'}}catch{}
 return FALLBACK_QUOTES[metal]
}
export function needsRefresh(q,now=Date.now()){return q.kind==='benchmark'||!Number.isFinite(q.fetchedAt)||now-q.fetchedAt>=15*60*1000}
export async function refreshQuote(metal,{fetcher=globalThis.fetch,storage=globalThis.localStorage,signal,now=Date.now()}={}){
 const symbol=SYMBOLS[metal]
 if(!symbol)throw new Error('Unknown metal')
 const r=await fetcher('https://api.gold-api.com/price/'+symbol+'/USD',{signal,cache:'no-store'})
 if(!r.ok)throw new Error('Market data unavailable')
 const d=await r.json(),updated=Date.parse(d.updatedAt)
 if(d.symbol!==symbol||d.currency!=='USD'||typeof d.price!=='number'||!Number.isFinite(d.price)||d.price<=0||!Number.isFinite(updated)||updated>now+300000)throw new Error('Invalid quote')
 const q={price:d.price,updatedAt:d.updatedAt,fetchedAt:now,source:'Gold API',url:MARKET_SOURCE,kind:'live'}
 const previous=readQuote(metal,storage)
 if(previous.updatedAt&&Date.parse(previous.updatedAt)>updated)return previous
 try{storage?.setItem(key(metal),JSON.stringify(q))}catch{}
 return q
}
export function quoteLabel(q,now=Date.now()){
 if(q.kind==='benchmark')return q.period+' · offline reference (not current)'
 const date=new Date(q.updatedAt)
 const age=now-date.getTime()
 return (q.kind==='cached'||age>24*3600000?'Last available quote':'Latest retrieved quote')+' · '+date.toLocaleString()
}
