import './mobile.css'
import {Capacitor} from '@capacitor/core'
import {App as NativeApp} from '@capacitor/app'
import {Keyboard} from '@capacitor/keyboard'
import {ArrowLeft, Leaf, SlidersHorizontal, Coins} from 'lucide-react'
import {paymentUnits, usageOptions, paymentEstimate, examplesFor, validNumber, sources as paymentSources} from './lib/payment'

const fmt=(n,d=2)=>Number.isFinite(n)?n.toLocaleString(undefined,{maximumFractionDigits:d}):'—'
const usd=n=>Number.isFinite(n)?n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}):'—'
function NativeConverter({unitSystem,setUnitSystem,onOpen,onReference,initial}){
 const units=measures.filter(m=>!['contextual','disputed'].includes(m.treatment)&&(m.value!=null||m.min!=null))
 const [id,setId]=useState(initial?.measureId||'weight.shekel')
 const [qty,setQty]=useState(String(initial?.quantity??400))
 const [usage,setUsage]=useState(initial ? (initial.usage==='payment'?'Payment':'Weight') : 'Payment')
 const [metal,setMetal]=useState(initial?.metal||'Silver')
 const [standardIndex,setStandardIndex]=useState(initial?.era==='Greek'?1:0)
 const [silver,setSilver]=useStored('sm.payment.silverUsd','')
 const [gold,setGold]=useStored('sm.payment.goldUsd','')
 const [wage,setWage]=useStored('sm.payment.dailyWageUsd','')
 const m=units.find(x=>x.id===id)||units[0],p=paymentUnits[m.id],isPayment=!!p&&usage==='Payment'
 const standard=p?.standards[standardIndex]||p?.standards[0]
 const price=metal==='Silver'?silver:gold,setPrice=metal==='Silver'?setSilver:setGold
 const result=paymentEstimate(standard,qty,price,wage)
 const examples=examplesFor(p,standard,metal)
 const example=examples.find(x=>x.quantity===Number(qty))
 const valid=validNumber(qty)
 const changeUnit=value=>{setId(value);setStandardIndex(0);if(!paymentUnits[value])setUsage('Weight')}
 return <section className="modern-page native-converter">
  <h1 className="modern-heading">Convert</h1>
  <div className="modern-fields">
   <label className="modern-field"><span>Amount</span><input type="number" min="0" step="any" inputMode="decimal" value={qty} onChange={e=>setQty(e.target.value)}/></label>
   <label className="modern-field"><span>Unit</span><select value={id} onChange={e=>changeUnit(e.target.value)}>{units.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
   {p&&<div className="modern-field"><span>Usage</span><div className="modern-segment" aria-label="Usage">{usageOptions(m).map(x=><button key={x} aria-pressed={usage===x} className={usage===x?'active':''} onClick={()=>setUsage(x)}>{x}</button>)}</div></div>}
   {isPayment&&p.standards.length>1&&<label className="modern-field"><span>Standard</span><select value={standardIndex} onChange={e=>setStandardIndex(Number(e.target.value))}>{p.standards.map((x,i)=><option key={x.name} value={i}>{x.name}</option>)}</select></label>}
   {isPayment&&standard.grams!=null&&<label className="modern-field"><span>Metal</span><select value={metal} onChange={e=>setMetal(e.target.value)}><option>Silver</option><option>Gold</option></select></label>}
   {!isPayment&&<div className="modern-field"><span>Display</span><div className="modern-segment">{['US','Metric'].map(x=><button key={x} aria-pressed={unitSystem===x} className={unitSystem===x?'active':''} onClick={()=>setUnitSystem(x)}>{x}</button>)}</div></div>}
  </div>
  <div className="modern-result" aria-live="polite">
   <span>{isPayment?(standard.grams!=null?metal+' mass':'Historical wage equivalent'):'Modern equivalent'}</span>
   <strong>{!valid?'—':isPayment?(standard.grams!=null?'≈ '+fmt(result.grams>=1000?result.grams/1000:result.grams,3)+(result.grams>=1000?' kg':' g'):'≈ '+fmt(result.days,0)+' workdays'):convertMeasure(m,Number(qty),unitSystem).text}</strong>
   {isPayment&&standard.grams!=null&&valid&&<small>{fmt(result.troyOunces,3)} troy oz · {standard.name}</small>}
   <small>{isPayment?'Historical estimates vary by era and standard.':m.caveat||'Approximate historical standard.'}</small>
  </div>
  {isPayment&&<>
   <section className="modern-section"><h2>Historical context</h2>{example?<button className="modern-reference" onClick={()=>onReference(example.reference)}><BookOpen size={22}/><div><strong>{example.reference}</strong><span>{example.description}</span></div><ChevronRight size={18}/></button>:<p>No verified purchase at this exact amount is indexed. {standard.wageDays?'The wage comparison is based on a monetary estimate.':'Purchasing power varied by place, period and goods.'}</p>}
   {examples.filter(x=>x!==example).map(x=><button key={x.reference} className="modern-reference" onClick={()=>onReference(x.reference)}><BookOpen size={20}/><div><strong>{x.reference} · {fmt(x.quantity)} {m.name.toLowerCase()}</strong><span>{x.description}</span></div><ChevronRight size={18}/></button>)}
   </section>
   <section className="modern-section"><h2>Modern value</h2>
   {standard.grams!=null?<><label className="modern-field quote-field"><span>{metal} price<br/><small>USD / troy oz</small></span><input type="number" min="0" step="any" inputMode="decimal" placeholder="Enter price" value={price} onChange={e=>setPrice(e.target.value)}/></label><div className="modern-money"><span>Estimated metal value</span><strong>{usd(result.metalValue)}</strong></div><p>Enter a current or dated bullion quote. Saved locally; not a live price. This is not the ancient purchase's present-day buying power.</p><a className="modern-source" href={paymentSources.prices} target="_blank" rel="noreferrer">Check bullion prices <ExternalLink size={16}/></a></>:<><label className="modern-field quote-field"><span>Today's daily pay<br/><small>USD / workday</small></span><input type="number" inputMode="decimal" min="0" step="any" placeholder="Enter wage" value={wage} onChange={e=>setWage(e.target.value)}/></label><div className="modern-money"><span>Illustrative wage equivalent</span><strong>{usd(result.wageValue)}</strong></div><p>Based on a user-entered daily wage and the historical denarius wage analogy (Matthew 20:2). Not a direct exchange rate.</p></>}
   </section>
   <details className="modern-method"><summary>Sources &amp; assumptions</summary><p>Hebrew weight estimates: <a href={paymentSources.weights} target="_blank" rel="noreferrer">American Bible Society</a>. Greek mina: <a href={paymentSources.mina} target="_blank" rel="noreferrer">NET note on Luke 19:13</a>. A Greek talent is conventionally reckoned as 60 minas. One troy ounce = 31.1034768 grams. Biblical examples are contextual, not universal exchange rates.</p></details>
  </>}
  {!isPayment&&<button className="modern-reference" onClick={()=>onOpen(m)}><MeasureGlyph m={m}/><div><strong>{m.name}</strong><span>{m.summary}</span></div><ChevronRight size={18}/></button>}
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
 {row('about','About Scripture Measure',Info,<p>Ancient measures. Modern understanding. Android testing edition 0.3.0.</p>)}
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
 const openConversion=(m,item)=>{setStack(s=>[...s,{view:'converter',conversion:{...item,measureId:m.id}}]);scroll()}
 return <div className={'native-shell'+(keyboard?' keyboard-open':'')} data-appearance={appearance}>
 <header className="native-toolbar">{stack.length>1&&<button aria-label="Go back" onClick={back}><ArrowLeft size={24}/></button>}<img className="native-brand-logo" src={scriptureMeasureLogo} alt="Scripture Measure — Ancient measures. Modern understanding."/></header>
 <main className="native-content" key={view+ (current.detail?.id||current.reference||'')}>
 {view==='converter'&&<NativeConverter unitSystem={unitSystem} setUnitSystem={setUnitSystem} onOpen={open} onReference={openReference} key={current.conversion?current.conversion.measureId+'-'+current.conversion.quantity:'default'} initial={current.conversion}/>}
 {view==='measures'&&<Measures onOpen={open} saved={saved} onSave={toggle}/>}
 {view==='detail'&&<Detail m={current.detail} onBack={back} onSave={toggle} saved={saved.includes(current.detail.id)} onReference={openReference}/>}
 {view==='scripture'&&<Scripture translation={translation} onOpenMeasure={open} onConvert={openConversion} initialReference={current.reference||'Genesis 6:15'}/>}
 {view==='saved'&&<Saved saved={saved} history={history} onOpen={open} onSave={toggle}/>}
 {view==='settings'&&<NativeMore unitSystem={unitSystem} setUnitSystem={setUnitSystem} translation={translation} setTranslation={setTranslation}/>}
 </main>
 <nav className="native-tabs" aria-label="Main navigation">{nav.map(([id,label,Icon])=><button key={id} className={stack[0].view===id?'active':''} aria-current={stack[0].view===id?'page':undefined} onClick={()=>navigate(id)}><span className="tab-icon"><Icon size={22}/></span><span>{label}</span></button>)}</nav>
 </div>
}
createRoot(document.getElementById('root')).render(<MobileApp/>)
