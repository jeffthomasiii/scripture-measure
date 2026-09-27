import React, {useEffect, useMemo, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {measures, categories, treatmentLabels} from './data/measures'
import {convertMeasure, conversionExplanation, displayPair} from './lib/conversion'
import {ArrowLeftRight, BookOpen, Bookmark, MoreHorizontal, Ruler, Route, Wheat, Droplets, Weight, ScanLine, SquareDashed, Grid2X2, List, Search, Moon, ExternalLink, Info, ChevronRight, HelpCircle, Calculator, Circle} from 'lucide-react'
import './styles.css'

const nav = [
  ['converter','Convert',ArrowLeftRight],
  ['measures','Measures',Ruler],
  ['scripture','Scripture',BookOpen],
  ['saved','Saved',Bookmark],
  ['settings','More',MoreHorizontal],
]

const categoryIcons = {
  All: Grid2X2,
  Length: Ruler,
  Distance: Route,
  'Dry Capacity': Wheat,
  'Liquid Capacity': Droplets,
  Weight,
  Contextual: ScanLine,
  Area: SquareDashed,
}

function CategoryControl({category,active,onClick}) {
  const Icon=categoryIcons[category] || Grid2X2
  return <button className={'category-control '+(active?'active':'')} onClick={onClick} title={category} aria-label={category}><Icon size={18}/><span>{category}</span></button>
}

function ViewToggle({view,setView}) {
  return <div className="view-toggle" aria-label="Layout">
    <button className={view==='list'?'active':''} onClick={()=>setView('list')} title="List view"><List size={18}/></button>
    <button className={view==='grid'?'active':''} onClick={()=>setView('grid')} title="Grid view"><Grid2X2 size={18}/></button>
  </div>
}


function MeasureGlyph({m,size=22}) {
  const Icon=categoryIcons[m.category] || Ruler
  return <span className="measure-glyph"><Icon size={size}/></span>
}


function useStored(key, initial) {
  const [value,setValue]=useState(()=>localStorage.getItem(key) ?? initial)
  useEffect(()=>localStorage.setItem(key,value),[key,value])
  return [value,setValue]
}

function Badge({type}) { return <span className={'badge '+type}>{treatmentLabels[type]}</span> }

function Placeholder({name}) {
  return <div className="visual-placeholder"><span>Visual placeholder</span><strong>{name}</strong></div>
}

function MeasureCard({m,onOpen,onSave,saved}) {
  return <article className="measure-card" onClick={()=>onOpen(m)}>
    <div className="measure-card-top"><div><p className="eyebrow">{m.category}</p><h3>{m.name}</h3><p className="pronunciation">Say: {m.pronunciation}</p></div><button className={'save '+(saved?'active':'')} onClick={e=>{e.stopPropagation();onSave(m.id)}} aria-label="Save measure"><Bookmark size={19} fill={saved?'currentColor':'none'}/></button></div>
    <p className="card-summary">{m.summary}</p>
    <div className="compact-meta"><strong>{m.imperial}</strong><span>{m.metric}</span><Badge type={m.treatment}/></div>
  </article>
}

function Converter({unitSystem,setUnitSystem,onOpen}) {
  const [id,setId]=useState('length.cubit.standard')
  const [qty,setQty]=useState('6')
  const [showWhy,setShowWhy]=useState(false)
  const m=measures.find(x=>x.id===id)
  const n=Math.max(0,Number(qty)||0)
  const us=convertMeasure(m,n,'US').text, metric=convertMeasure(m,n,'Metric').text
  const why=conversionExplanation(m)
  return <section className="convert-page mockup-page">
    <header className="desktop-convert-hero"><p className="eyebrow">Scripture Measure</p><h1>Ancient measures,<br/>made understandable.</h1><p>Convert biblical measurements while preserving the context and uncertainty behind them.</p></header>
    <header className="mockup-heading">
      <h1>Measurement Converter</h1>
      <p>Convert biblical measurements to modern equivalents, with historical context.</p>
    </header>

    <div className="converter-card">
      <div className="converter-fields">
        <label>Amount<input inputMode="decimal" value={qty} onChange={e=>setQty(e.target.value)}/></label>
        <label>Biblical Unit<select value={id} onChange={e=>setId(e.target.value)}>{measures.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
      </div>

      <div className="display-pref">
        <span>Display Results In</span>
        <div className="radio-row">
          <button className={unitSystem==='US'?'active':''} onClick={()=>setUnitSystem('US')}><Circle size={15} fill={unitSystem==='US'?'currentColor':'none'}/> US Imperial (ft, in, lb)</button>
          <button className={unitSystem==='Metric'?'active':''} onClick={()=>setUnitSystem('Metric')}><Circle size={15} fill={unitSystem==='Metric'?'currentColor':'none'}/> Metric (m, cm, kg)</button>
        </div>
      </div>

      <div className="dual-result">
        <div><span>US Imperial</span><strong>{us.replace(/^≈\s*/, '')}</strong></div>
        <div><span>Metric</span><strong>{metric.replace(/^≈\s*/, '')}</strong></div>
      </div>
      <div className="result-notes"><Badge type={m.treatment}/><button className="why-approx" onClick={()=>setShowWhy(!showWhy)}><HelpCircle size={15}/> {m.treatment==='range'?'Why a range?':m.treatment==='contextual'?'Why no fixed value?':m.treatment==='disputed'?'Why uncertain?':'Why approximate?'}</button></div>
      {showWhy&&<div className="conversion-explanation"><strong>{why.title}</strong><p>{why.body}</p></div>}
    </div>

    <button className="converter-feature" onClick={()=>onOpen(m)}>
      <div className="feature-visual"><MeasureGlyph m={m} size={40}/></div>
      <div><h2>{m.name}</h2><p>{m.summary}</p><small>{m.imperial} · {m.metric}</small></div>
      <ChevronRight size={18}/>
    </button>
  </section>
}
function Measures({onOpen,saved,onSave}) {
 const [cat,setCat]=useState('All'),[q,setQ]=useState(''),[layout,setLayout]=useStored('sm.measureLayout','list')
 const filtered=useMemo(()=>measures.filter(m=>(cat==='All'||m.category===cat)&&([m.name,m.term,m.transliteration,...(m.aliases||[])].join(' ').toLowerCase().includes(q.toLowerCase()))),[cat,q])
 return <section className="mockup-page measures-page">
   <header className="mockup-heading with-action"><div><h1>Biblical Measures</h1><p>Explore all biblical units, grouped by category.</p></div><ViewToggle view={layout} setView={setLayout}/></header>
   <div className="mobile-search compact-search"><Search size={17}/><input placeholder="Search measures…" value={q} onChange={e=>setQ(e.target.value)}/></div>
   <div className="category-filters">{categories.map(category=><CategoryControl key={category} category={category} active={cat===category} onClick={()=>setCat(category)}/>)}</div>
   <div className={'mock-measure-list '+layout}>{filtered.map(m=><article className="mock-measure-row" key={m.id} onClick={()=>onOpen(m)}>
      <MeasureGlyph m={m}/>
      <div className="measure-row-name"><strong>{m.name}</strong><span>{m.category}</span><small>Say: {m.pronunciation}</small></div>
      <div className="measure-row-values"><strong>{displayPair(m).US}</strong><span>{displayPair(m).Metric}</span></div>
      <button className={'row-save '+(saved.includes(m.id)?'active':'')} onClick={e=>{e.stopPropagation();onSave(m.id)}} aria-label="Save"><Bookmark size={16} fill={saved.includes(m.id)?'currentColor':'none'}/></button>
      <ChevronRight className="row-chevron" size={17}/>
   </article>)}</div>
 </section>
}
function Detail({m,onBack,onSave,saved}) {
 return <section className="detail mock-detail">
   <button className="back compact-back" onClick={onBack}>← Back</button>
   <div className="detail-title-row"><div><h1>{m.name}</h1><span>{m.category}</span></div><button className={'save '+(saved?'active':'')} onClick={()=>onSave(m.id)} aria-label="Save"><Bookmark size={20} fill={saved?'currentColor':'none'}/></button></div>
   <div className="detail-visual"><Placeholder name={m.name}/></div>
   <p className="detail-summary">{m.summary}</p>
   <p className="pronunciation detail-pronunciation">Say: {m.pronunciation} · {m.term} <em>{m.transliteration}</em></p>
   <Badge type={m.treatment}/>
   <section className="detail-section">
     <h2>Modern Equivalent</h2>
     <div className="equivalent-table">
       <div><span>U.S. Imperial</span><strong>{displayPair(m).US}</strong></div>
       <div><span>Metric</span><strong>{displayPair(m).Metric}</strong></div>
     </div>
     {m.caveat&&<p className="detail-caveat">{m.caveat}</p>}
   </section>
   {m.relationships?.length>0&&<section className="detail-section">
     <h2>Biblical & Historical Relationships</h2>
     <div className="relationship-list">{m.relationships.map(r=><div key={r}>{r}</div>)}</div>
   </section>
   <section className="detail-section">
     <div className="detail-section-head"><h2>Scripture References</h2><span>View All</span></div>
     <div className="reference-list">{m.references.map(r=><div className="reference-row" key={r}><BookOpen size={18}/><div><strong>{r}</strong><span>{m.name} measurement</span></div><ChevronRight size={16}/></div>)}</div>
   </section>
 </section>
}
function Scripture({translation}) {
 const [query,setQuery]=useState('Genesis 6:15')
 const passage=translation==='KJV'
   ? 'The length of the ark shall be three hundred cubits, the breadth of it fifty cubits, and the height of it thirty cubits.'
   : 'The ark is to be three hundred cubits long, fifty cubits wide, and thirty cubits high.'
 const items=[
  {qty:'300 cubits',label:'Length',value:'≈ 450 ft (137 m)'},
  {qty:'50 cubits',label:'Length',value:'≈ 75 ft (22.9 m)'},
  {qty:'30 cubits',label:'Length',value:'≈ 45 ft (13.7 m)'},
 ]
 return <section className="mockup-page scripture-explorer">
   <header className="mockup-heading"><h1>Find Measurements<br/>in Scripture</h1><p>Search a passage to see all measurements and their modern equivalents.</p></header>
   <div className="scripture-search"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} aria-label="Search Scripture"/></div>
   <article className="passage-card"><h2>Genesis 6:15 <span>({translation})</span></h2><p>“{passage}”</p></article>
   <section className="passage-measures"><h2>Measurements in this Passage (3)</h2>{items.map(item=><div className="passage-measure-row" key={item.qty}><MeasureGlyph m={measures.find(x=>x.id==='length.cubit.standard')}/><div><strong>{item.qty}</strong><span>{item.label}</span></div><em>{item.value}</em><ChevronRight size={17}/></div>)}</section>
   <div className="scripture-visual"><Placeholder name="Genesis 6:15"/></div>
 </section>
}
function Saved({saved,history,onOpen,onSave}) {
 const [tab,setTab]=useState('favorites'),[layout,setLayout]=useStored('sm.savedLayout','list')
 const items=measures.filter(m=>saved.includes(m.id))
 return <section className="mockup-page saved-page">
   <header className="mockup-heading with-action"><div><h1>Saved Items</h1><p>Keep useful measurements close at hand.</p></div><ViewToggle view={layout} setView={setLayout}/></header>
   <div className="saved-tabs"><button className={tab==='favorites'?'active':''} onClick={()=>setTab('favorites')}>Favorites</button><button className={tab==='history'?'active':''} onClick={()=>setTab('history')}>History</button></div>
   {tab==='favorites' ? (items.length
     ? <div className={'saved-list '+layout}>{items.map(m=><article className="saved-row" key={m.id} onClick={()=>onOpen(m)}><MeasureGlyph m={m}/><div><strong>{m.name}</strong><span>{m.category}</span></div><div className="saved-value"><strong>{displayPair(m).US}</strong><span>{displayPair(m).Metric}</span></div><button onClick={e=>{e.stopPropagation();onSave(m.id)}} aria-label="Remove saved item"><Bookmark size={17} fill="currentColor"/></button><ChevronRight size={16}/></article>)}</div>
     : <div className="empty compact"><Bookmark size={26}/><h2>Nothing saved yet</h2><p>Bookmark a measure to keep it here.</p></div>)
     : (history.length
       ? <div className="saved-list list">{history.map(id=>{const m=measures.find(x=>x.id===id); if(!m)return null; return <article className="saved-row" key={id} onClick={()=>onOpen(m)}><MeasureGlyph m={m}/><div><strong>{m.name}</strong><span>{m.category}</span></div><div className="saved-value"><strong>{m.imperial}</strong><span>{m.metric}</span></div><ChevronRight size={16}/></article>})}</div>
       : <div className="empty compact"><List size={26}/><h2>No recent history</h2><p>Recently viewed measurements will appear here.</p></div>)}
 </section>
}
function Settings({unitSystem,setUnitSystem,translation,setTranslation}) {
 const [appearance,setAppearance]=useStored('sm.appearance','light')
 const translations={
  BSB:{name:'Berean Standard Bible',note:'Modern and readable, balancing formal and dynamic translation. It is the default in Scripture Measure.'},
  WEB:{name:'World English Bible',note:'A modern public-domain translation with a relatively literal approach, useful for close comparison.'},
  KJV:{name:'King James Version',note:'The historic English Bible tradition, preserving older measurement words such as furlong and firkin.'},
  ASV:{name:'American Standard Version',note:'A highly literal 1901 translation with older English, useful as a close-reference translation.'},
 }
 const selected=translations[translation]
 useEffect(()=>{
   const media=window.matchMedia('(prefers-color-scheme: dark)')
   const apply=()=>document.documentElement.dataset.theme=(appearance==='system'?(media.matches?'dark':'light'):appearance)
   apply()
   media.addEventListener?.('change',apply)
   return ()=>media.removeEventListener?.('change',apply)
 },[appearance])
 return <section className="settings-page mockup-settings">
   <header className="mockup-heading"><h1>Settings</h1></header>

   <section className="settings-block">
     <label className="settings-label">Default Display Units</label>
     <div className="settings-radio-list">
       <button className={unitSystem==='US'?'active':''} onClick={()=>setUnitSystem('US')}><Circle size={15} fill={unitSystem==='US'?'currentColor':'none'}/> US Imperial (ft, in, lb)</button>
       <button className={unitSystem==='Metric'?'active':''} onClick={()=>setUnitSystem('Metric')}><Circle size={15} fill={unitSystem==='Metric'?'currentColor':'none'}/> Metric (m, cm, kg)</button>
     </div>
   </section>

   <section className="settings-block">
     <label className="settings-label">Bible Translation</label>
     <select className="settings-select" value={translation} onChange={e=>setTranslation(e.target.value)}>{Object.entries(translations).map(([abbr,item])=><option key={abbr} value={abbr}>{abbr} ({item.name})</option>)}</select>
     <div className="translation-description"><strong>{selected.name}</strong><p>{selected.note}</p></div>
     <p className="settings-explainer">These translations can be distributed with Scripture Measure without a commercial Bible-text license. Additional translations may be added when licensing permits.</p>
   </section>

   <section className="settings-block">
     <label className="settings-label">Appearance</label>
     <div className="appearance-options">{[['light','Light'],['dark','Dark'],['system','System']].map(([value,label])=><button key={value} className={appearance===value?'active':''} onClick={()=>setAppearance(value)}><Circle size={15} fill={appearance===value?'currentColor':'none'}/>{label}</button>)}</div>
   </section>

   <section className="settings-block about-settings">
     <label className="settings-label">About</label>
     <button className="settings-link"><span><strong>Methodology</strong><small>How conversions, uncertainty, and original-language concepts are handled.</small></span><ChevronRight size={17}/></button>
     <a className="settings-link" href="https://justathoughtblog.org/" target="_blank" rel="noreferrer"><span><strong>Just a Thought</strong><small>Return to Just a Thought resources.</small></span><ExternalLink size={16}/></a>
     <div className="settings-link static"><span><strong>Version</strong><small>0.1.0 · PWA proof of concept</small></span></div>
   </section>
 </section>
}
function App(){
 const [view,setView]=useState('converter'),[detail,setDetail]=useState(null)
 const [unitSystem,setUnitSystem]=useStored('sm.units','US'),[translation,setTranslation]=useStored('sm.translation','BSB')
 const [savedRaw,setSavedRaw]=useStored('sm.saved','[]')
 const [historyRaw,setHistoryRaw]=useStored('sm.history','[]')
 let saved=[]; try{saved=JSON.parse(savedRaw)}catch{}
 let history=[]; try{history=JSON.parse(historyRaw)}catch{}
 const toggle=id=>setSavedRaw(JSON.stringify(saved.includes(id)?saved.filter(x=>x!==id):[...saved,id]))
 const open=m=>{setHistoryRaw(JSON.stringify([m.id,...history.filter(id=>id!==m.id)].slice(0,20)));setDetail(m);setView('detail');window.scrollTo(0,0)}
 const navigate=v=>{setDetail(null);setView(v);window.scrollTo(0,0)}
 return <div className="app"><header className="site-header"><button className="brand" onClick={()=>navigate('converter')}><span className="mark">SM</span><span><strong>Scripture Measure</strong><small>Just a Thought resource</small></span></button><nav className="desktop-nav">{nav.map(([id,label,Icon])=><button key={id} className={view===id?'active':''} onClick={()=>navigate(id)}><Icon size={17}/>{label}</button>)}</nav></header><main>{view==='converter'&&<Converter unitSystem={unitSystem} setUnitSystem={setUnitSystem} onOpen={open}/>} {view==='measures'&&<Measures onOpen={open} saved={saved} onSave={toggle}/>} {view==='detail'&&detail&&<Detail m={detail} onBack={()=>navigate('measures')} onSave={toggle} saved={saved.includes(detail.id)}/>} {view==='scripture'&&<Scripture translation={translation}/>} {view==='saved'&&<Saved saved={saved} history={history} onOpen={open} onSave={toggle}/>} {view==='settings'&&<Settings unitSystem={unitSystem} setUnitSystem={setUnitSystem} translation={translation} setTranslation={setTranslation}/>}</main><nav className="mobile-nav">{nav.map(([id,label,Icon])=><button key={id} className={view===id?'active':''} onClick={()=>navigate(id)}><Icon size={21}/><span>{label}</span></button>)}</nav></div>
}
createRoot(document.getElementById('root')).render(<App/>)


if ('serviceWorker' in navigator) {
  if (import.meta.env.PROD) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js'))
  } else {
    navigator.serviceWorker.getRegistrations().then(registrations=>registrations.forEach(registration=>registration.unregister()))
  }
}
