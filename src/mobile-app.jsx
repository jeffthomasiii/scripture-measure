import './mobile.css'
import {Capacitor} from '@capacitor/core'
import {App as NativeApp} from '@capacitor/app'
import {Keyboard} from '@capacitor/keyboard'
import {ArrowLeft, Leaf, SlidersHorizontal, Coins} from 'lucide-react'
import {paymentUnits, usageOptions, paymentEstimate, examplesFor, validNumber, sources as paymentSources} from './lib/payment'
import {readQuote,needsRefresh,refreshQuote,quoteLabel,DAILY_WAGE,WAGE_BENCHMARK,WAGE_SOURCE} from './lib/market'
import {practicalComparison,categoryContext} from './lib/context'

const fmt=(n,d=2)=>Number.isFinite(n)?n.toLocaleString(undefined,{maximumFractionDigits:d}):'—'
const usd=n=>Number.isFinite(n)?n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:n<10?2:0}):'—'
function NativeConverter({unitSystem,setUnitSystem,onOpen,onReference,initial}){
 const units=measures.filter(m=>paymentUnits[m.id]?.paymentOnly||(!['contextual','disputed'].includes(m.treatment)&&(m.value!=null||m.min!=null)))
 const [id,setId]=useState(initial?.measureId||'weight.shekel')
 const [qty,setQty]=useState(String(initial?.quantity??400))
 const [usage,setUsage]=useState(initial ? (initial.usage==='payment'?'Payment':'Weight') : 'Payment')
 const [metal,setMetal]=useState(initial?.metal||'Silver')
 const [standardIndex,setStandardIndex]=useState(initial?.era==='Greek'?1:0)
 const [silver,setSilver]=useStored('sm.payment.silverUsd','')
 const [gold,setGold]=useStored('sm.payment.goldUsd','')
 const [wage,setWage]=useStored('sm.payment.dailyWageUsd','')
 const [override,setOverride]=useState(false)
 const [quotes,setQuotes]=useState(()=>({Silver:readQuote('Silver'),Gold:readQuote('Gold')}))
 const [quoteStatus,setQuoteStatus]=useState('')
 const [refreshCount,setRefreshCount]=useState(0)
 const m=units.find(x=>x.id===id)||units[0],p=paymentUnits[m.id],isPayment=!!p&&(p.paymentOnly||usage==='Payment')
 const standard=p?.standards[standardIndex]||p?.standards[0]
 const manualPrice=metal==='Silver'?silver:gold,setPrice=metal==='Silver'?setSilver:setGold
 const q=quotes[metal],usingManual=override&&validNumber(manualPrice)&&Number(manualPrice)>0
 const price=usingManual?Number(manualPrice):q.price
 const wageOverride=override&&validNumber(wage)&&Number(wage)>0
 const result=paymentEstimate(standard,qty,price,wageOverride?Number(wage):DAILY_WAGE)
 useEffect(()=>{if(!isPayment||standard?.grams==null)return;let alive=true;let controller; const update=()=>{const cached=readQuote(metal);if(!needsRefresh(cached)&&refreshCount===0){setQuotes(old=>({...old,[metal]:cached}));return}if(!navigator.onLine){setQuoteStatus('Offline · using available reference');return}controller?.abort();controller=new AbortController();const c=controller;const timer=setTimeout(()=>c.abort(),8000);setQuoteStatus('Checking for latest quote…');refreshQuote(metal,{signal:c.signal}).then(value=>{if(alive){setQuotes(old=>({...old,[metal]:value}));setQuoteStatus('')}}).catch(()=>{if(alive)setQuoteStatus('Live quote unavailable · using available reference')}).finally(()=>clearTimeout(timer))};update();window.addEventListener('online',update);return()=>{alive=false;controller?.abort();window.removeEventListener('online',update)}},[isPayment,standard?.grams,metal,refreshCount])
 const examples=examplesFor(p,standard,metal)
 const example=examples.find(x=>x.quantity===Number(qty))
 const selectedReference=initial?.measureId===id&&Number(initial.quantity)===Number(qty)&&((initial.usage==='payment')===isPayment)&&(!isPayment||(!initial.metal||initial.metal===metal)&&(!initial.era||initial.era===standard.era))?initial.reference:null
 const related=!isPayment&&validNumber(qty)&&occurrences.find(row=>passageFor(row.reference)&&row.items.some(item=>item.measureId===id&&item.usage!=='payment'&&item.quantity===Number(qty)))
 const reference=selectedReference||example?.reference||related?.reference
 const study=passageFor(reference)
 const comparison=practicalComparison(m,qty,isPayment&&standard.grams!=null?result.grams:null)
 const valid=validNumber(qty)
 const changeUnit=value=>{setId(value);setStandardIndex(0);if(paymentUnits[value]?.paymentOnly)setUsage('Payment');else if(!paymentUnits[value])setUsage('Weight')}
 return <section className="modern-page native-converter">
  <h1 className="modern-heading">Convert</h1>
  <div className="modern-fields">
   <label className="modern-field"><span>Amount</span><input type="number" min="0" step="any" inputMode="decimal" value={qty} onChange={e=>setQty(e.target.value)}/></label>
   <label className="modern-field"><span>Unit</span><select value={id} onChange={e=>changeUnit(e.target.value)}>{units.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
   {p&&!p.paymentOnly&&<div className="modern-field"><span>Usage</span><div className="modern-segment" aria-label="Usage">{usageOptions(m).map(x=><button key={x} aria-pressed={usage===x} className={usage===x?'active':''} onClick={()=>setUsage(x)}>{x}</button>)}</div></div>}
   {isPayment&&p.standards.length>1&&<label className="modern-field"><span>Standard</span><select value={standardIndex} onChange={e=>setStandardIndex(Number(e.target.value))}>{p.standards.map((x,i)=><option key={x.name} value={i}>{x.name}</option>)}</select></label>}
   {isPayment&&standard.grams!=null&&<label className="modern-field"><span>Metal</span><select value={metal} onChange={e=>setMetal(e.target.value)}><option>Silver</option><option>Gold</option></select></label>}
   {!isPayment&&<div className="modern-field"><span>Display</span><div className="modern-segment">{['US','Metric'].map(x=><button key={x} aria-pressed={unitSystem===x} className={unitSystem===x?'active':''} onClick={()=>setUnitSystem(x)}>{x}</button>)}</div></div>}
  </div>
  <div className="modern-result" aria-live="polite">
   <span>{isPayment?(standard.grams!=null?metal+' mass':'Historical wage equivalent'):'Modern equivalent'}</span>
   <strong>{!valid?'—':isPayment?(standard.grams!=null?'≈ '+fmt(result.grams>=1000?result.grams/1000:result.grams,3)+(result.grams>=1000?' kg':' g'):'≈ '+fmt(result.days,result.days<1?4:0)+' workdays'):convertMeasure(m,Number(qty),unitSystem).text}</strong>
   {isPayment&&standard.grams!=null&&valid&&<small>{fmt(result.troyOunces,3)} troy oz · {standard.name}</small>}
   <small>{isPayment?'Historical estimates vary by era and standard.':m.caveat||'Approximate historical standard.'}</small>
  </div>
  {valid&&comparison&&<section className="modern-section understanding-card"><h2>Visualize the scale</h2><strong className="context-value">{comparison.value}</strong><p>{comparison.assumption}</p></section>}
  {isPayment&&<section className="modern-section understanding-card"><h2>Modern monetary equivalent</h2>
   {standard.grams!=null?<><div className="modern-money"><span>Estimated {metal.toLowerCase()} value (USD)</span><strong>{usd(result.metalValue)}</strong><small>{price.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2})} per troy oz · {usingManual?'manual override':q.source}</small><small>{usingManual?'User-entered price':quoteLabel(q)}</small></div>
    {quoteStatus&&<p role="status">{quoteStatus}</p>}
    <button className="market-refresh" onClick={()=>setRefreshCount(x=>x+1)} disabled={quoteStatus==='Checking for latest quote…'}>Refresh market price</button>
    <p>Value of the metal itself, assuming pure metal. A reliable modern purchasing-power equivalent is not available for this payment standard.</p>
    <a className="modern-source" href={usingManual?paymentSources.prices:q.url} target="_blank" rel="noreferrer">Price source <ExternalLink size={16}/></a>
   </>:<><div className="modern-money"><span>Illustrative U.S. wage equivalent</span><strong>{usd(result.wageValue)}</strong><small>{(wageOverride?Number(wage):DAILY_WAGE).toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2})} per workday · {wageOverride?'manual override':'BLS '+WAGE_BENCHMARK.period}</small></div><p>{wageOverride?'Uses your optional daily-pay assumption.':'Uses U.S. full-time median weekly earnings of $1,232 divided by five workdays.'} The ancient wage analogy is based on Matthew 20:2; not a direct currency exchange or inflation adjustment.</p><a className="modern-source" href={WAGE_SOURCE} target="_blank" rel="noreferrer">Wage source (BLS) <ExternalLink size={16}/></a></>}
   <details className="advanced-assumptions"><summary>Advanced assumptions</summary><label className="override-toggle"><input type="checkbox" checked={override} onChange={e=>setOverride(e.target.checked)}/> Use my own estimate</label>
   {override&&<label className="modern-field"><span>{standard.grams!=null?'USD / troy oz':'USD / workday'}</span><input type="number" min="0" step="any" inputMode="decimal" placeholder="Enter optional value" value={standard.grams!=null?manualPrice:wage} onChange={e=>(standard.grams!=null?setPrice:setWage)(e.target.value)}/></label>}</details>
  </section>}
  <section className="modern-section understanding-card"><h2>{selectedReference?'Historical context':study?'Related biblical example':'Historical context'}</h2>
    {study?<><button className="modern-reference" onClick={()=>onReference(reference)}><BookOpen size={22}/><div><strong>{reference}</strong><span>{study.context}</span></div><ChevronRight size={18}/></button><h3>Why it matters</h3><p>{study.significance}</p>{isPayment&&reference==='Matthew 18:24'&&<p>The two debts in the parable differ by about 600,000 to one, using 6,000 denarii per talent.</p>}</>:<><p>{m.summary}</p><p>{categoryContext[m.category]}</p>{isPayment&&<p>No verified passage at this exact amount is indexed. The examples below illustrate historical uses, not equivalent prices.</p>}</>}
    {isPayment&&examples.filter(x=>x.reference!==reference).map(x=><button key={x.reference} className="modern-reference" onClick={()=>onReference(x.reference)}><BookOpen size={20}/><div><strong>{x.reference} · {fmt(x.quantity)} {m.name.toLowerCase()}</strong><span>{x.description}</span></div><ChevronRight size={18}/></button>)}
    {!isPayment&&<button className="modern-reference" onClick={()=>onOpen(m)}><MeasureGlyph m={m}/><div><strong>{m.name}</strong><span>Explore related Scripture and historical standards</span></div><ChevronRight size={18}/></button>}
  </section>
  {isPayment&&<details className="modern-method"><summary>Sources &amp; assumptions</summary><p>Hebrew weights: <a href={paymentSources.weights} target="_blank" rel="noreferrer">American Bible Society</a>. Greek mina: <a href={paymentSources.mina} target="_blank" rel="noreferrer">Luke 19:13 NET note</a>. Talent: <a href={paymentSources.talent} target="_blank" rel="noreferrer">Matthew 18:24 NET note</a>. Lepton: <a href={paymentSources.lepton} target="_blank" rel="noreferrer">Mark 12:42 NET note</a>. One troy ounce = 31.1034768 grams. Purchasing power varies with era, place and goods. Where the evidence is insufficient, the app does not invent a modern equivalent.</p></details>}

 </section>
}
function NativeMore({unitSystem,setUnitSystem,translation,setTranslation}){
 const [appearance,setAppearance]=useStored('sm.appearance','system')
 const [section,setSection]=useState('')
 useEffect(()=>{const media=window.matchMedia('(prefers-color-scheme: dark)');const apply=()=>document.documentElement.dataset.theme=appearance==='system'?(media.matches?'dark':'light'):appearance;apply();media.addEventListener('change',apply);return()=>media.removeEventListener('change',apply)},[appearance])
 const row=(id,label,Icon,children)=><div className="more-item"><button className="modern-reference more-row" aria-expanded={section===id} onClick={()=>setSection(section===id?'':id)}><Icon size={22}/><strong>{label}</strong><ChevronRight size={18}/></button>{section===id&&<div className="more-panel">{children}</div>}</div>
 return <section className="modern-page"><h1 className="modern-heading">More</h1>
 {row('appearance','Preferences',SlidersHorizontal,<label>Appearance<select value={appearance} onChange={e=>setAppearance(e.target.value)}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label>)}
 {row('units','Measurement defaults',Ruler,<label>Display units<select value={unitSystem} onChange={e=>setUnitSystem(e.target.value)}><option value="US">US Imperial</option><option value="Metric">Metric</option></select></label>)}
 {row('translation','Bible translation',BookOpen,<label>Translation<select value={translation} onChange={e=>setTranslation(e.target.value)}>{['BSB','WEB','KJV','ASV'].map(t=><option key={t}>{t}</option>)}</select></label>)}
 {row('sources','Sources & methodology',Info,<><p>Measurements are historical estimates. Payment uses period-specific standards; modern metal or wage estimates are not ancient purchasing power.</p><a href={paymentSources.weights} target="_blank" rel="noreferrer">American Bible Society — weights and measures</a></>)}
 {row('about','About Scripture Measure',Info,<p>Ancient measures. Modern understanding. Android testing edition 0.4.0.</p>)}
 <div className="parent-brand"><div className="parent-identity"><Leaf size={30}/><span>Just a Thought</span></div><small>A project by Just a Thought</small><a className="modern-reference" href="https://justathoughtblog.org/" target="_blank" rel="noreferrer"><div><strong>Visit Just a Thought</strong><span>justathoughtblog.org</span></div><ExternalLink size={20}/></a></div>
 </section>
}
function MobileApp(){
 const [stack,setStack]=useState([{view:'converter'}])
 const current=stack[stack.length-1],view=current.view
 const [unitSystem,setUnitSystem]=useStored('sm.units','US'),[translation,setTranslation]=useStored('sm.translation','BSB')
 const [savedRaw,setSavedRaw]=useStored('sm.saved','[]'),[historyRaw,setHistoryRaw]=useStored('sm.history','[]')
 const [keyboard,setKeyboard]=useState(false)
 const [appearance,setAppearance]=useState(()=>localStorage.getItem('sm.appearance')||'system')
 let saved=[],history=[];try{saved=JSON.parse(savedRaw)}catch{};try{history=JSON.parse(historyRaw)}catch{}
 const scroll=()=>document.querySelector('.native-content')?.scrollTo(0,0)
 const back=()=>{setStack(s=>s.length>1?s.slice(0,-1):s[0].view==='converter'?s:[{view:'converter'}]);scroll()}
 const navigate=v=>{setStack([{view:v}]);scroll()}
 const open=m=>{setHistoryRaw(JSON.stringify([m.id,...history.filter(id=>id!==m.id)].slice(0,20)));setStack(s=>[...s,{view:'detail',detail:m}]);scroll()}
 const openReference=reference=>{setStack(s=>[...s,{view:'scripture',reference}]);scroll()}
 const toggle=id=>setSavedRaw(JSON.stringify(saved.includes(id)?saved.filter(x=>x!==id):[...saved,id]))
 useEffect(()=>{
  const media=window.matchMedia('(prefers-color-scheme: dark)')
  const apply=()=>{const a=localStorage.getItem('sm.appearance')||'system';setAppearance(a);document.documentElement.dataset.theme=a==='system'?(media.matches?'dark':'light'):a}
  apply();media.addEventListener('change',apply)
  const observer=new MutationObserver(()=>{const a=localStorage.getItem('sm.appearance')||'system';setAppearance(a)})
  observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
  return()=>{media.removeEventListener('change',apply);observer.disconnect()}
 },[])
 useEffect(()=>{
  if(!Capacitor.isNativePlatform())return
  let disposed=false;const handles=[]
  const add=p=>p.then(h=>disposed?h.remove():handles.push(h)).catch(console.warn)
  add(NativeApp.addListener('backButton',()=>{if(stack.length>1||view!=='converter')back();else NativeApp.exitApp()}))
  add(Keyboard.addListener('keyboardDidShow',()=>{setKeyboard(true);requestAnimationFrame(()=>document.activeElement?.scrollIntoView({block:'center'}))}))
  add(Keyboard.addListener('keyboardDidHide',()=>setKeyboard(false)))
  return()=>{disposed=true;handles.forEach(h=>h.remove())}
 },[stack])
 const openConversion=(m,item,reference)=>{setStack(s=>[...s,{view:'converter',conversion:{...item,measureId:m.id,reference}}]);scroll()}
 return <div className={'native-shell'+(keyboard?' keyboard-open':'')} data-appearance={appearance}>
 <header className="native-toolbar">{stack.length>1&&<button aria-label="Go back" onClick={back}><ArrowLeft size={24}/></button>}<img className="native-brand-logo" src={scriptureMeasureLogo} alt="Scripture Measure — Ancient measures. Modern understanding."/></header>
 <main className="native-content" key={view+ (current.detail?.id||current.reference||'')}>
 {view==='converter'&&<NativeConverter unitSystem={unitSystem} setUnitSystem={setUnitSystem} onOpen={open} onReference={openReference} key={current.conversion?current.conversion.measureId+'-'+current.conversion.quantity:'default'} initial={current.conversion}/>}
 {view==='measures'&&<Measures onOpen={open} saved={saved} onSave={toggle}/>}
 {view==='detail'&&<Detail m={current.detail} onBack={back} onSave={toggle} saved={saved.includes(current.detail.id)} onReference={openReference} onConvert={openConversion}/>}
 {view==='scripture'&&<Scripture translation={translation} onOpenMeasure={open} onConvert={openConversion} initialReference={current.reference||'Genesis 6:15'}/>}
 {view==='saved'&&<Saved saved={saved} history={history} onOpen={open} onSave={toggle}/>}
 {view==='settings'&&<NativeMore unitSystem={unitSystem} setUnitSystem={setUnitSystem} translation={translation} setTranslation={setTranslation}/>}
 </main>
 <nav className="native-tabs" aria-label="Main navigation">{nav.map(([id,label,Icon])=><button key={id} className={stack[0].view===id?'active':''} aria-current={stack[0].view===id?'page':undefined} onClick={()=>navigate(id)}><span className="tab-icon"><Icon size={22}/></span><span>{label}</span></button>)}</nav>
 </div>
}
createRoot(document.getElementById('root')).render(<MobileApp/>)
