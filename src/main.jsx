import React, {useEffect, useMemo, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {measures, categories, treatmentLabels} from './data/measures'
import {ArrowLeftRight, BookOpen, Bookmark, MoreHorizontal, Ruler, Route, Wheat, Droplets, Weight, ScanLine, SquareDashed, Grid2X2, List, Search, Moon, ExternalLink, Info, ChevronRight, Star} from 'lucide-react'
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
  const [qty,setQty]=useState('1')
  const m=measures.find(x=>x.id===id)
  const n=Math.max(0,Number(qty)||0)
  const result=()=>{
    if(m.treatment==='contextual'||m.treatment==='disputed') return unitSystem==='US'?m.imperial:m.metric
    if(m.min!=null&&m.max!=null) {
      if(m.base==='m') return unitSystem==='US'? `≈ ${(m.min*n/1609.344).toFixed(1)}–${(m.max*n/1609.344).toFixed(1)} mi` : `≈ ${(m.min*n/1000).toFixed(1)}–${(m.max*n/1000).toFixed(1)} km`
      if(m.base==='L') return unitSystem==='US'? `≈ ${(m.min*n*1.05669).toFixed(1)}–${(m.max*n*1.05669).toFixed(1)} qt` : `≈ ${(m.min*n).toFixed(1)}–${(m.max*n).toFixed(1)} L`
      if(m.base==='g') return unitSystem==='US'? `≈ ${(m.min*n/28.3495).toFixed(1)}–${(m.max*n/28.3495).toFixed(1)} oz` : `≈ ${(m.min*n).toFixed(0)}–${(m.max*n).toFixed(0)} g`
      if(m.base==='acre') return unitSystem==='US'? `≈ ${(m.min*n).toFixed(1)}–${(m.max*n).toFixed(1)} acres` : `≈ ${(m.min*n*0.404686).toFixed(1)}–${(m.max*n*0.404686).toFixed(1)} ha`
    }
    if(m.value==null) return unitSystem==='US'?m.imperial:m.metric
    if(m.base==='m') return unitSystem==='US' ? (m.value*n<0.3048?`≈ ${(m.value*n*39.3701).toFixed(1)} in`:`≈ ${(m.value*n*3.28084).toFixed(1)} ft`) : (m.value*n<1?`≈ ${(m.value*n*100).toFixed(1)} cm`:`≈ ${(m.value*n).toFixed(2)} m`)
    if(m.base==='L') return unitSystem==='US'?`≈ ${(m.value*n*1.05669).toFixed(1)} qt`:`≈ ${(m.value*n).toFixed(1)} L`
    if(m.base==='g') return unitSystem==='US'?`≈ ${(m.value*n/28.3495).toFixed(2)} oz`:`≈ ${(m.value*n).toFixed(1)} g`
    return unitSystem==='US'?m.imperial:m.metric
  }
  return <section className="convert-page">
    <header className="compact-page-title convert-hero"><p className="eyebrow">Scripture Measure</p><h1>Ancient measures,<br/>made understandable.</h1><p>Convert biblical measurements while preserving the context and uncertainty behind them.</p></header>
    <div className="converter-grid">
      <div className="panel converter-panel">
        <div className="converter-top"><label className="amount-field">Amount<input inputMode="decimal" value={qty} onChange={e=>setQty(e.target.value)}/></label><label className="measure-field">Biblical measure<select value={id} onChange={e=>setId(e.target.value)}>{measures.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label></div>
        <div className="result"><div className="result-heading"><span>{qty||0} {m.name}</span><Badge type={m.treatment}/></div><strong>{result()}</strong><small>{m.summary}</small></div>
        <div className="converter-actions"><div className="unit-switch"><button className={unitSystem==='US'?'active':''} onClick={()=>setUnitSystem('US')}>U.S.</button><button className={unitSystem==='Metric'?'active':''} onClick={()=>setUnitSystem('Metric')}>Metric</button></div><button className="text-button" onClick={()=>onOpen(m)}>Details <ChevronRight size={16}/></button></div>
      </div>
      <div className="panel featured"><Placeholder name={m.name}/><p className="eyebrow">{m.category}</p><h2>{m.name}</h2><p>{m.summary}</p><div className="term">{m.term} <em>{m.transliteration}</em></div></div>
    </div>
  </section>
}
function Measures({onOpen,saved,onSave}) {
 const [cat,setCat]=useState('All'),[q,setQ]=useState(''),[layout,setLayout]=useStored('sm.measureLayout','list')
 const filtered=useMemo(()=>measures.filter(m=>(cat==='All'||m.category===cat)&&([m.name,m.term,m.transliteration,...(m.aliases||[])].join(' ').toLowerCase().includes(q.toLowerCase()))),[cat,q])
 return <section><header className="compact-page-title"><p className="eyebrow">Reference library</p><div className="title-with-action"><div><h1>Measures</h1><p>{filtered.length} biblical measures</p></div><ViewToggle view={layout} setView={setLayout}/></div></header>
 <div className="mobile-search"><Search size={17}/><input placeholder="Search measures…" value={q} onChange={e=>setQ(e.target.value)}/></div>
 <div className="category-filters">{categories.map(category=><CategoryControl key={category} category={category} active={cat===category} onClick={()=>setCat(category)}/>)}</div>
 <div className={'measure-grid '+layout}>{filtered.map(m=><MeasureCard key={m.id} m={m} onOpen={onOpen} onSave={onSave} saved={saved.includes(m.id)}/>)}</div></section>
}
function Detail({m,onBack,onSave,saved}) {
 return <section className="detail"><button className="back" onClick={onBack}>← Back to measures</button><div className="detail-grid"><div><p className="eyebrow">{m.category}</p><div className="title-row"><h1>{m.name}</h1><button className={'save '+(saved?'active':'')} onClick={()=>onSave(m.id)}>{saved?'★':'☆'}</button></div><p className="pronunciation">{m.pronunciation}</p><Badge type={m.treatment}/><p className="lede">{m.summary}</p><div className="term large"><span>{m.term}</span><em>{m.transliteration}</em></div><h2>Modern equivalent</h2><div className="equivalent-large"><div><small>U.S. Imperial</small><strong>{m.imperial}</strong></div><div><small>Metric</small><strong>{m.metric}</strong></div></div><h2>Found in Scripture</h2><div className="references">{m.references.map(r=><span key={r}>{r}</span>)}</div></div><Placeholder name={m.name}/></div></section>
}

function Scripture({translation}) {
 const [layout,setLayout]=useStored('sm.scriptureLayout','list')
 const examples=[
  {ref:'Genesis 6:15',label:'Measurement',text:'The ark is described using three cubit measurements.',items:[['300 cubits','≈ 450 ft / 137 m'],['50 cubits','≈ 75 ft / 22.9 m'],['30 cubits','≈ 45 ft / 13.7 m']]},
  {ref:'Exodus 16:36',label:'Definition',text:'This passage explicitly relates the omer and ephah.',items:[['1 omer','1/10 ephah']]},
  {ref:'Acts 27:28',label:'Measurement',text:'Two soundings are reported in fathoms.',items:[['20 fathoms','≈ 120 ft / 36.6 m'],['15 fathoms','≈ 90 ft / 27.4 m']]},
  {ref:'Genesis 21:16',label:'Contextual',text:'A bowshot communicates distance without defining a fixed unit.',items:[['Bowshot','No fixed conversion']]},
 ]
 return <section><header className="compact-page-title"><p className="eyebrow">Scripture explorer · {translation}</p><div className="title-with-action"><div><h1>Scripture</h1><p>Measurements indexed by their underlying Hebrew and Greek concepts.</p></div><ViewToggle view={layout} setView={setLayout}/></div></header><div className={'scripture-list '+layout}>{examples.map(x=><article className="scripture-card" key={x.ref}><div><span className="mini-label">{x.label}</span><h2>{x.ref}</h2><p>{x.text}</p></div><div>{x.items.map(i=><div className="scripture-measure" key={i[0]}><strong>{i[0]}</strong><span>{i[1]}</span></div>)}</div></article>)}</div></section>
}
function Saved({saved,onOpen,onSave}) {
 const [layout,setLayout]=useStored('sm.savedLayout','list')
 const items=measures.filter(m=>saved.includes(m.id))
 return <section><header className="compact-page-title"><p className="eyebrow">Your library</p><div className="title-with-action"><div><h1>Saved</h1><p>{items.length ? `${items.length} saved measure${items.length===1?'':'s'}` : 'Your saved measures appear here.'}</p></div><ViewToggle view={layout} setView={setLayout}/></div></header>{items.length?<div className={'measure-grid '+layout}>{items.map(m=><MeasureCard key={m.id} m={m} onOpen={onOpen} onSave={onSave} saved/>)}</div>:<div className="empty compact"><Bookmark size={26}/><h2>Nothing saved yet</h2><p>Bookmark a measure to keep it here.</p></div>}</section>
}
function Settings({unitSystem,setUnitSystem,translation,setTranslation}) {
 const [dark,setDark]=useStored('sm.dark','off')
 const translations={
  BSB:{name:'Berean Standard Bible',note:'A modern, readable translation that balances word-for-word and thought-for-thought translation. It is the default in Scripture Measure.'},
  WEB:{name:'World English Bible',note:'A modern public-domain translation with a relatively literal approach, useful for comparison and measurement study.'},
  KJV:{name:'King James Version',note:'The historic 1611 English Bible tradition, preserving older biblical measurement vocabulary such as furlong and firkin.'},
  ASV:{name:'American Standard Version',note:'A highly literal 1901 translation with older English, useful as a close-reference translation.'},
 }
 const selected=translations[translation]
 useEffect(()=>document.documentElement.dataset.theme=dark==='on'?'dark':'light',[dark])
 return <section className="settings-page"><header className="compact-page-title"><p className="eyebrow">Preferences & information</p><h1>More</h1></header>
 <div className="settings-list">
  <div className="settings-section"><h2>Display</h2>
   <div className="setting-row"><div><strong>Measurement system</strong><span>Choose the modern units shown first.</span></div><div className="inline-toggle"><button className={unitSystem==='US'?'active':''} onClick={()=>setUnitSystem('US')}>U.S.</button><button className={unitSystem==='Metric'?'active':''} onClick={()=>setUnitSystem('Metric')}>Metric</button></div></div>
   <div className="setting-row"><div className="setting-icon"><Moon size={19}/><div><strong>Dark mode</strong><span>Use a darker interface.</span></div></div><button className={'theme-switch '+(dark==='on'?'on':'')} onClick={()=>setDark(dark==='on'?'off':'on')} aria-label="Toggle dark mode" aria-pressed={dark==='on'}><span/></button></div>
  </div>
  <div className="settings-section"><h2>Scripture</h2>
   <div className="translation-setting"><div><strong>Preferred translation</strong><span>Used when Scripture text is displayed.</span></div><select value={translation} onChange={e=>setTranslation(e.target.value)}>{Object.entries(translations).map(([abbr,item])=><option key={abbr} value={abbr}>{abbr} — {item.name}</option>)}</select><div className="translation-description"><strong>{selected.name} ({translation})</strong><p>{selected.note}</p></div></div>
   <p className="settings-explainer">These translations can be distributed with Scripture Measure without a commercial Bible-text license. Additional translations may be added when licensing permits.</p>
  </div>
  <div className="settings-section"><h2>About</h2>
   <button className="link-row"><div className="setting-icon"><Info size={19}/><div><strong>About Scripture Measure</strong><span>How conversions, uncertainty, and original-language concepts are handled.</span></div></div><ChevronRight size={18}/></button>
   <a className="link-row" href="https://justathoughtblog.org/" target="_blank" rel="noreferrer"><div className="setting-icon"><ExternalLink size={19}/><div><strong>Just a Thought</strong><span>Return to Just a Thought resources.</span></div></div><ChevronRight size={18}/></a>
  </div>
 </div></section>
}
function App(){
 const [view,setView]=useState('converter'),[detail,setDetail]=useState(null)
 const [unitSystem,setUnitSystem]=useStored('sm.units','US'),[translation,setTranslation]=useStored('sm.translation','BSB')
 const [savedRaw,setSavedRaw]=useStored('sm.saved','[]')
 let saved=[]; try{saved=JSON.parse(savedRaw)}catch{}
 const toggle=id=>setSavedRaw(JSON.stringify(saved.includes(id)?saved.filter(x=>x!==id):[...saved,id]))
 const open=m=>{setDetail(m);setView('detail');window.scrollTo(0,0)}
 const navigate=v=>{setDetail(null);setView(v);window.scrollTo(0,0)}
 return <div className="app"><header className="site-header"><button className="brand" onClick={()=>navigate('converter')}><span className="mark">SM</span><span><strong>Scripture Measure</strong><small>Just a Thought resource</small></span></button><nav className="desktop-nav">{nav.map(([id,label,Icon])=><button key={id} className={view===id?'active':''} onClick={()=>navigate(id)}><Icon size={17}/>{label}</button>)}</nav></header><main>{view==='converter'&&<Converter unitSystem={unitSystem} setUnitSystem={setUnitSystem} onOpen={open}/>} {view==='measures'&&<Measures onOpen={open} saved={saved} onSave={toggle}/>} {view==='detail'&&detail&&<Detail m={detail} onBack={()=>navigate('measures')} onSave={toggle} saved={saved.includes(detail.id)}/>} {view==='scripture'&&<Scripture translation={translation}/>} {view==='saved'&&<Saved saved={saved} onOpen={open} onSave={toggle}/>} {view==='settings'&&<Settings unitSystem={unitSystem} setUnitSystem={setUnitSystem} translation={translation} setTranslation={setTranslation}/>}</main><nav className="mobile-nav">{nav.map(([id,label,Icon])=><button key={id} className={view===id?'active':''} onClick={()=>navigate(id)}><Icon size={21}/><span>{label}</span></button>)}</nav></div>
}
createRoot(document.getElementById('root')).render(<App/>)


if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js'))
}
