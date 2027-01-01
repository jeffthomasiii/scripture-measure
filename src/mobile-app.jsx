import './mobile.css'
import {Capacitor} from '@capacitor/core'
import {App as NativeApp} from '@capacitor/app'
import {Keyboard} from '@capacitor/keyboard'
import {ArrowLeft, Leaf, SlidersHorizontal, Coins, ChevronDown} from 'lucide-react'
import {paymentUnits, usageOptions, paymentEstimate, examplesFor, validNumber, sources as paymentSources} from './lib/payment'
import {readQuote,needsRefresh,refreshQuote,quoteLabel,DAILY_WAGE,WAGE_BENCHMARK,WAGE_SOURCE} from './lib/market'
import {practicalComparison,categoryContext} from './lib/context'
import {ModernPaymentSummary} from './payment-summary'
import {WelcomeNotice,GuidedAppTour,PolicyPage,FeedbackPage,ReleaseNotes} from './native-guide'
import {APP_VERSION,NOTICE_VERSION,GUIDE_VERSION,GUIDE_STEPS,startupStage} from './lib/onboarding'
import {MessageSquare,ShieldCheck,FileText,PlayCircle} from 'lucide-react'

const fmt=(n,d=2)=>Number.isFinite(n)?n.toLocaleString(undefined,{maximumFractionDigits:d}):'—'
const usd=n=>Number.isFinite(n)?n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:n<10?2:0}):'—'
function NativeSelect({children,...props}){return <span className="native-select-wrap"><select {...props}>{children}</select><ChevronDown className="native-select-chevron" size={19} aria-hidden="true"/></span>}
function NativeConverter({unitSystem,setUnitSystem,onOpen,onReference,initial}){
 const units=measures.filter(m=>paymentUnits[m.id]?.paymentOnly||(!['contextual','disputed'].includes(m.treatment)&&(m.value!=null||m.min!=null)))
 const [id,setId]=useState(initial?.measureId||'weight.shekel')
 const [qty,setQty]=useState(String(initial?.quantity??400))
 const [usage,setUsage]=useState(initial ? (initial.usage==='payment'?'Payment':'Weight') : 'Payment')
 const [metal,setMetal]=useState(initial?.metal||'Silver')
 const [standardIndex,setStandardIndex]=useState(initial?.era==='Greek'?1:0)
 const [quotes,setQuotes]=useState(()=>({Silver:readQuote('Silver'),Gold:readQuote('Gold')}))
 const [quoteStatus,setQuoteStatus]=useState('')
 const m=units.find(x=>x.id===id)||units[0],p=paymentUnits[m.id],isPayment=!!p&&(p.paymentOnly||usage==='Payment')
 const standard=p?.standards[standardIndex]||p?.standards[0]
 const q=quotes[metal]
 const result=paymentEstimate(standard,qty,q.price,DAILY_WAGE)
 useEffect(()=>{
  if(!isPayment||standard?.grams==null)return
  let alive=true,controller
  const update=()=>{
   const cached=readQuote(metal)
   if(!needsRefresh(cached)){setQuotes(old=>({...old,[metal]:cached}));setQuoteStatus('');return}
   if(!navigator.onLine){setQuoteStatus('Offline · using available reference');return}
   if(controller)return
   controller=new AbortController();const c=controller
   const timer=setTimeout(()=>c.abort(),8000)
   setQuoteStatus('Checking latest available price…')
   refreshQuote(metal,{signal:c.signal}).then(value=>{if(alive){setQuotes(old=>({...old,[metal]:value}));setQuoteStatus('')}}).catch(()=>{if(alive)setQuoteStatus('Live price unavailable · showing reference value')}).finally(()=>{clearTimeout(timer);controller=undefined})
  }
  const visibility=()=>{if(document.visibilityState==='visible')update()}
  update();window.addEventListener('online',update);document.addEventListener('visibilitychange',visibility)
  const timer=setInterval(update,15*60*1000)
  return()=>{alive=false;controller?.abort();clearInterval(timer);window.removeEventListener('online',update);document.removeEventListener('visibilitychange',visibility)}
 },[isPayment,standard?.grams,metal])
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
   <label className="modern-field"><span>Unit</span><NativeSelect value={id} onChange={e=>changeUnit(e.target.value)}>{units.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</NativeSelect></label>
   {p&&!p.paymentOnly&&<div className="modern-field"><span>Usage</span><div className="modern-segment" aria-label="Usage">{usageOptions(m).map(x=><button key={x} aria-pressed={usage===x} className={usage===x?'active':''} onClick={()=>setUsage(x)}>{x}</button>)}</div></div>}
   {isPayment&&p.standards.length>1&&<label className="modern-field"><span>Standard</span><NativeSelect value={standardIndex} onChange={e=>setStandardIndex(Number(e.target.value))}>{p.standards.map((x,i)=><option key={x.name} value={i}>{x.name}</option>)}</NativeSelect></label>}
   {isPayment&&standard.grams!=null&&<label className="modern-field"><span>Metal</span><NativeSelect value={metal} onChange={e=>setMetal(e.target.value)}><option>Silver</option><option>Gold</option></NativeSelect></label>}
   {!isPayment&&<div className="modern-field"><span>Display</span><div className="modern-segment">{['US','Metric'].map(x=><button key={x} aria-pressed={unitSystem===x} className={unitSystem===x?'active':''} onClick={()=>setUnitSystem(x)}>{x}</button>)}</div></div>}
  </div>
  {isPayment?<><ModernPaymentSummary valid={valid} result={result} standard={standard} metal={metal} quote={q} quoteDescription={quoteLabel(q)} quoteStatus={quoteStatus} dailyWage={DAILY_WAGE} wagePeriod={WAGE_BENCHMARK.period} wageSource={WAGE_SOURCE} study={study} reference={reference} onReference={onReference} comparison={comparison}/>
   {reference==='Matthew 18:24'&&<p className="payment-extra">The two debts in the parable differ by about 600,000 to one, using 6,000 denarii per talent.</p>}
   {examples.some(x=>x.reference!==reference)&&<details className="modern-method"><summary>Related biblical examples</summary>{examples.filter(x=>x.reference!==reference).map(x=><button key={x.reference} className="modern-reference" onClick={()=>onReference(x.reference)}><BookOpen size={20}/><div><strong>{x.reference} · {fmt(x.quantity)} {m.name.toLowerCase()}</strong><span>{x.description}</span></div><ChevronRight size={18}/></button>)}</details>}
  </>:<>
   <div className="modern-result" aria-live="polite"><span>Modern equivalent</span><strong>{valid?convertMeasure(m,Number(qty),unitSystem).text:'—'}</strong><small>{m.caveat||'Approximate historical standard.'}</small></div>
   {valid&&comparison&&<section className="modern-section understanding-card"><h2>Visualize the scale</h2><strong className="context-value">{comparison.value}</strong><p>{comparison.assumption}</p></section>}
   <section className="modern-section understanding-card"><h2>{selectedReference?'Historical context':study?'Related biblical example':'Historical context'}</h2>
   {study?<><button className="modern-reference" onClick={()=>onReference(reference)}><BookOpen size={22}/><div><strong>{reference}</strong><span>{study.context}</span></div><ChevronRight size={18}/></button><h3>Why it matters</h3><p>{study.significance}</p></>:<><p>{m.summary}</p><p>{categoryContext[m.category]}</p></>}
   <button className="modern-reference" onClick={()=>onOpen(m)}><MeasureGlyph m={m}/><div><strong>{m.name}</strong><span>Explore related Scripture and historical standards</span></div><ChevronRight size={18}/></button>
   </section>
  </>}
  {isPayment&&<details className="modern-method"><summary>Sources &amp; assumptions</summary><p>Hebrew weights: <a href={paymentSources.weights} target="_blank" rel="noreferrer">American Bible Society</a>. Greek mina: <a href={paymentSources.mina} target="_blank" rel="noreferrer">Luke 19:13 NET note</a>. Talent: <a href={paymentSources.talent} target="_blank" rel="noreferrer">Matthew 18:24 NET note</a>. Lepton: <a href={paymentSources.lepton} target="_blank" rel="noreferrer">Mark 12:42 NET note</a>. One troy ounce = 31.1034768 grams. Purchasing power varies with era, place and goods. Where the evidence is insufficient, the app does not invent a modern equivalent.</p></details>}

 </section>
}
function NativeMore({unitSystem,setUnitSystem,translation,setTranslation,appearance,setAppearance,onPage}){
 const [section,setSection]=useState('')
 const row=(id,label,Icon,children)=><div className="more-item"><button className="modern-reference more-row" aria-expanded={section===id} onClick={()=>setSection(section===id?'':id)}><Icon size={22}/><strong>{label}</strong><ChevronRight size={18}/></button>{section===id&&<div className="more-panel">{children}</div>}</div>
 const link=(id,label,Icon)=><button className="modern-reference more-row" onClick={()=>onPage(id)}><Icon size={22}/><strong>{label}</strong><ChevronRight size={18}/></button>
 return <section className="modern-page" data-tour-anchor="more-settings"><h1 className="modern-heading">More</h1><p className="build-version">Android v{APP_VERSION}</p>
 {link('guide','Getting started',PlayCircle)}
 {row('appearance','Preferences',SlidersHorizontal,<label>Appearance<NativeSelect value={appearance} onChange={e=>setAppearance(e.target.value)}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></NativeSelect></label>)}
 {row('units','Measurement defaults',Ruler,<label>Display units<NativeSelect value={unitSystem} onChange={e=>setUnitSystem(e.target.value)}><option value="US">US Imperial</option><option value="Metric">Metric</option></NativeSelect></label>)}
 {row('translation','Bible translation',BookOpen,<label>Translation<NativeSelect value={translation} onChange={e=>setTranslation(e.target.value)}>{['BSB','WEB','KJV','ASV'].map(t=><option key={t}>{t}</option>)}</NativeSelect></label>)}
 {row('sources','Sources & methodology',Info,<><p>Measurements are historical estimates. Payment uses period-specific standards; modern metal or wage estimates are not ancient purchasing power.</p><a href={paymentSources.weights} target="_blank" rel="noreferrer">American Bible Society — weights and measures</a></>)}
 {link('feedback','Report an issue or correction',MessageSquare)}
 {link('notice-policy','About our estimates',Info)}
 {link('privacy','Privacy policy',ShieldCheck)}
 {link('terms','Testing terms of use',FileText)}
 {link('release-notes','Release notes',FileText)}
 {row('about','About Scripture Measure',Info,<p>Ancient measures. Modern understanding. Android testing edition {APP_VERSION}. Created by Just a Thought.</p>)}
 <div className="parent-brand"><div className="parent-identity"><Leaf size={30}/><span>Just a Thought</span></div><small>A project by Just a Thought</small><a className="modern-reference" href="https://justathoughtblog.org/" target="_blank" rel="noreferrer"><div><strong>Visit Just a Thought</strong><span>justathoughtblog.org</span></div><ExternalLink size={20}/></a></div>
 </section>
}
function MobileApp(){
 const [stack,setStack]=useState([{view:'converter'}])
 const current=stack[stack.length-1],view=current.view
 const [unitSystem,setUnitSystem]=useStored('sm.units','US'),[translation,setTranslation]=useStored('sm.translation','BSB')
 const [savedRaw,setSavedRaw]=useStored('sm.saved','[]'),[historyRaw,setHistoryRaw]=useStored('sm.history','[]')
 const [keyboard,setKeyboard]=useState(false)
 const [appearance,setAppearance]=useStored('sm.appearance','system')
 const [notice,setNotice]=useStored('sm.noticeVersion',''),[guide,setGuide]=useStored('sm.guideVersion','')
 const [tourStep,setTourStep]=useState(0),[replayTour,setReplayTour]=useState(false)
 const gate=startupStage(notice,guide)
 const tourActive=gate==='intro'||replayTour
 let saved=[],history=[];try{saved=JSON.parse(savedRaw)}catch{};try{history=JSON.parse(historyRaw)}catch{}
 const scroll=()=>document.querySelector('.native-content')?.scrollTo(0,0)
 const showTourStep=i=>{
  const next=Math.max(0,Math.min(GUIDE_STEPS.length-1,i))
  setTourStep(next)
  setStack([GUIDE_STEPS[next].target])
  requestAnimationFrame(scroll)
 }
 const acceptNotice=()=>{setNotice(NOTICE_VERSION);requestAnimationFrame(()=>showTourStep(0))}
 const finishGuide=()=>{
  setGuide(GUIDE_VERSION)
  setReplayTour(false)
  setTourStep(0)
  setStack([{view:'converter'}])
  requestAnimationFrame(scroll)
 }
 const startReplay=()=>{setReplayTour(true);showTourStep(0)}
 const openPage=view=>{if(view==='guide'){startReplay();return}setStack(s=>[...s,{view}]);scroll()}
 const back=()=>{setStack(s=>s.length>1?s.slice(0,-1):s[0].view==='converter'?s:[{view:'converter'}]);scroll()}
 const navigate=v=>{setStack([{view:v}]);scroll()}
 const open=m=>{setHistoryRaw(JSON.stringify([m.id,...history.filter(id=>id!==m.id)].slice(0,20)));setStack(s=>[...s,{view:'detail',detail:m}]);scroll()}
 const openReference=reference=>{setStack(s=>[...s,{view:'scripture',reference}]);scroll()}
 const toggle=id=>setSavedRaw(JSON.stringify(saved.includes(id)?saved.filter(x=>x!==id):[...saved,id]))
 useEffect(()=>{if(gate==='intro')showTourStep(0)},[gate])
 useEffect(()=>{
  const media=window.matchMedia('(prefers-color-scheme: dark)')
  const apply=()=>{document.documentElement.dataset.theme=appearance==='system'?(media.matches?'dark':'light'):appearance}
  apply();media.addEventListener('change',apply)
  return()=>media.removeEventListener('change',apply)
 },[appearance])
 useEffect(()=>{
  if(!Capacitor.isNativePlatform())return
  let disposed=false;const handles=[]
  const add=p=>p.then(h=>disposed?h.remove():handles.push(h)).catch(console.warn)
  add(NativeApp.addListener('backButton',()=>{if(gate==='notice')NativeApp.exitApp();else if(tourActive)finishGuide();else if(stack.length>1||view!=='converter')back();else NativeApp.exitApp()}))
  add(Keyboard.addListener('keyboardDidShow',()=>{setKeyboard(true);requestAnimationFrame(()=>document.activeElement?.scrollIntoView({block:'center'}))}))
  add(Keyboard.addListener('keyboardDidHide',()=>setKeyboard(false)))
  return()=>{disposed=true;handles.forEach(h=>h.remove())}
 },[stack,gate])
 const openConversion=(m,item,reference)=>{setStack(s=>[...s,{view:'converter',conversion:{...item,measureId:m.id,reference}}]);scroll()}
 return <div className={'native-shell'+(keyboard?' keyboard-open':'')+(tourActive?' tour-active':'')} data-appearance={appearance}>
 <header className="native-toolbar">{!gate&&stack.length>1&&<button aria-label="Go back" onClick={back}><ArrowLeft size={24}/></button>}<img className="native-brand-logo" src={scriptureMeasureLogo} alt="Scripture Measure — Ancient measures. Modern understanding."/></header>
 <main className={'native-content'+(gate==='notice'?' startup-content':'')} key={(gate==='notice'?'notice':view)+ (current.detail?.id||current.reference||'')}>
 {gate==='notice'?<WelcomeNotice onAccept={acceptNotice}/>:<>
 {view==='converter'&&<NativeConverter unitSystem={unitSystem} setUnitSystem={setUnitSystem} onOpen={open} onReference={openReference} key={current.conversion?current.conversion.measureId+'-'+current.conversion.quantity:'default'} initial={current.conversion}/>}
 {view==='measures'&&<Measures onOpen={open} saved={saved} onSave={toggle}/>}
 {view==='detail'&&<Detail m={current.detail} onBack={back} onSave={toggle} saved={saved.includes(current.detail.id)} onReference={openReference} onConvert={openConversion}/>}
 {view==='scripture'&&<Scripture translation={translation} onOpenMeasure={open} onConvert={openConversion} initialReference={current.reference||'Genesis 6:15'}/>}
 {view==='saved'&&<Saved saved={saved} history={history} onOpen={open} onSave={toggle}/>}
 {view==='settings'&&<NativeMore unitSystem={unitSystem} setUnitSystem={setUnitSystem} translation={translation} setTranslation={setTranslation} appearance={appearance} setAppearance={setAppearance} onPage={openPage}/>}
 {view==='feedback'&&<FeedbackPage/>}
 {['privacy','terms','notice-policy'].includes(view)&&<PolicyPage kind={view}/>}
 {view==='release-notes'&&<ReleaseNotes/>}
 </>}
 </main>
 {gate!=='notice'&&<nav className="native-tabs" aria-label="Main navigation">{nav.map(([id,label,Icon])=><button key={id} className={stack[0].view===id?'active':''} aria-current={stack[0].view===id?'page':undefined} onClick={()=>navigate(id)}><span className="tab-icon"><Icon size={22}/></span><span>{label}</span></button>)}</nav>}
 {tourActive&&<GuidedAppTour step={tourStep} onStep={showTourStep} onFinish={finishGuide} replay={replayTour}/>}
 </div>
}
createRoot(document.getElementById('root')).render(<MobileApp/>)

