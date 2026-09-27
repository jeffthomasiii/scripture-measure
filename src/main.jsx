import React, {useEffect, useMemo, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {measures, categories, treatmentLabels} from './data/measures'
import './styles.css'

const nav = [
  ['converter','Convert'],['measures','Measures'],['scripture','Scripture'],['saved','Saved'],['settings','Settings']
]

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
    <div className="measure-card-top"><div><p className="eyebrow">{m.category}</p><h3>{m.name}</h3><p className="pronunciation">{m.pronunciation}</p></div><button className={'save '+(saved?'active':'')} onClick={e=>{e.stopPropagation();onSave(m.id)}} aria-label="Save measure">{saved?'★':'☆'}</button></div>
    <p>{m.summary}</p>
    <div className="equivalents"><span>{m.imperial}</span><span>{m.metric}</span></div>
    <Badge type={m.treatment}/>
  </article>
}

function Converter({unitSystem,setUnitSystem,onOpen}) {
  const [id,setId]=useState('length.cubit.standard')
  const [qty,setQty]=useState('1')
  const m=measures.find(x=>x.id===id)
  const n=Math.max(0,Number(qty)||0)
  const result=()=>{
    if(m.treatment==='contextual'||m.treatment==='disputed') return m.imperial
    if(m.min!=null&&m.max!=null) {
      if(m.base==='m') return unitSystem==='US'? `≈ ${(m.min*n/1609.344).toFixed(1)}–${(m.max*n/1609.344).toFixed(1)} mi` : `≈ ${(m.min*n/1000).toFixed(1)}–${(m.max*n/1000).toFixed(1)} km`
      if(m.base==='L') return unitSystem==='US'? `≈ ${(m.min*n*1.05669).toFixed(1)}–${(m.max*n*1.05669).toFixed(1)} qt` : `≈ ${(m.min*n).toFixed(1)}–${(m.max*n).toFixed(1)} L`
      if(m.base==='g') return unitSystem==='US'? `≈ ${(m.min*n/28.3495).toFixed(1)}–${(m.max*n/28.3495).toFixed(1)} oz` : `≈ ${(m.min*n).toFixed(0)}–${(m.max*n).toFixed(0)} g`\n      if(m.base==='acre') return unitSystem==='US'? `≈ ${(m.min*n).toFixed(1)}–${(m.max*n).toFixed(1)} acres` : `≈ ${(m.min*n*0.404686).toFixed(1)}–${(m.max*n*0.404686).toFixed(1)} ha`
    }
    if(m.value==null) return unitSystem==='US'?m.imperial:m.metric
    if(m.base==='m') return unitSystem==='US' ? (m.value*n<0.3048?`≈ ${(m.value*n*39.3701).toFixed(1)} in`:`≈ ${(m.value*n*3.28084).toFixed(1)} ft`) : (m.value*n<1?`≈ ${(m.value*n*100).toFixed(1)} cm`:`≈ ${(m.value*n).toFixed(2)} m`)
    if(m.base==='L') return unitSystem==='US'?`≈ ${(m.value*n*1.05669).toFixed(1)} qt`:`≈ ${(m.value*n).toFixed(1)} L`
    if(m.base==='g') return unitSystem==='US'?`≈ ${(m.value*n/28.3495).toFixed(2)} oz`:`≈ ${(m.value*n).toFixed(1)} g`
    return unitSystem==='US'?m.imperial:m.metric
  }
  return <section>
    <div className="hero"><p className="eyebrow">Ancient measures. Modern understanding.</p><h1>Make sense of measurements in Scripture.</h1><p>Explore the ancient units behind the text, see responsible modern equivalents, and understand where certainty ends.</p></div>
    <div className="converter-grid">
      <div className="panel converter-panel">
        <div className="section-heading"><div><p className="eyebrow">Measurement converter</p><h2>Convert a biblical measure</h2></div><div className="segmented"><button className={unitSystem==='US'?'active':''} onClick={()=>setUnitSystem('US')}>U.S.</button><button className={unitSystem==='Metric'?'active':''} onClick={()=>setUnitSystem('Metric')}>Metric</button></div></div>
        <div className="form-row"><label>Amount<input inputMode="decimal" value={qty} onChange={e=>setQty(e.target.value)}/></label><label>Biblical measure<select value={id} onChange={e=>setId(e.target.value)}>{measures.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label></div>
        <div className="result"><p>{qty||0} {m.name}</p><strong>{result()}</strong><Badge type={m.treatment}/></div>
        <button className="text-button" onClick={()=>onOpen(m)}>Understand this measure →</button>
      </div>
      <div className="panel featured"><Placeholder name={m.name}/><p className="eyebrow">{m.category}</p><h2>{m.name}</h2><p>{m.summary}</p><div className="term">{m.term} <em>{m.transliteration}</em></div></div>
    </div>
    <div className="section-heading browse-heading"><div><p className="eyebrow">Browse</p><h2>Explore biblical measures</h2></div></div>
    <div className="category-strip">{categories.filter(x=>x!=='All').map(c=><button key={c}>{c}</button>)}</div>
  </section>
}

function Measures({onOpen,saved,onSave}) {
 const [cat,setCat]=useState('All'),[q,setQ]=useState('')
 const filtered=useMemo(()=>measures.filter(m=>(cat==='All'||m.category===cat)&&([m.name,m.term,m.transliteration,...(m.aliases||[])].join(' ').toLowerCase().includes(q.toLowerCase()))),[cat,q])
 return <section><header className="page-header"><p className="eyebrow">Reference library</p><h1>Biblical Measures</h1><p>Browse the complete MVP catalog by category, ancient term, or familiar English name.</p></header>
 <div className="toolbar"><input className="search" placeholder="Search measures, terms, aliases…" value={q} onChange={e=>setQ(e.target.value)}/><div className="chips">{categories.map(c=><button key={c} className={cat===c?'active':''} onClick={()=>setCat(c)}>{c}</button>)}</div></div>
 <div className="measure-grid">{filtered.map(m=><MeasureCard key={m.id} m={m} onOpen={onOpen} onSave={onSave} saved={saved.includes(m.id)}/>)}</div></section>
}

function Detail({m,onBack,onSave,saved}) {
 return <section className="detail"><button className="back" onClick={onBack}>← Back to measures</button><div className="detail-grid"><div><p className="eyebrow">{m.category}</p><div className="title-row"><h1>{m.name}</h1><button className={'save '+(saved?'active':'')} onClick={()=>onSave(m.id)}>{saved?'★':'☆'}</button></div><p className="pronunciation">{m.pronunciation}</p><Badge type={m.treatment}/><p className="lede">{m.summary}</p><div className="term large"><span>{m.term}</span><em>{m.transliteration}</em></div><h2>Modern equivalent</h2><div className="equivalent-large"><div><small>U.S. Imperial</small><strong>{m.imperial}</strong></div><div><small>Metric</small><strong>{m.metric}</strong></div></div><h2>Found in Scripture</h2><div className="references">{m.references.map(r=><span key={r}>{r}</span>)}</div></div><Placeholder name={m.name}/></div></section>
}

function Scripture({translation}) {
 const examples=[
  {ref:'Genesis 6:15',label:'Measurement',text:'The ark is described using three cubit measurements.',items:[['300 cubits','≈ 450 ft / 137 m'],['50 cubits','≈ 75 ft / 22.9 m'],['30 cubits','≈ 45 ft / 13.7 m']]},
  {ref:'Exodus 16:36',label:'Definition',text:'This passage explicitly relates the omer and ephah.',items:[['1 omer','1/10 ephah']]},
  {ref:'Acts 27:28',label:'Measurement',text:'Two soundings are reported in fathoms.',items:[['20 fathoms','≈ 120 ft / 36.6 m'],['15 fathoms','≈ 90 ft / 27.4 m']]},
  {ref:'Genesis 21:16',label:'Contextual',text:'A bowshot communicates distance without defining a fixed unit.',items:[['Bowshot','No fixed conversion']]},
 ]
 return <section><header className="page-header"><p className="eyebrow">Scripture explorer · {translation}</p><h1>Find measurements in Scripture</h1><p>The measurement index follows the underlying Hebrew and Greek concepts, not whichever English word a translation chooses.</p></header><div className="scripture-list">{examples.map(x=><article className="scripture-card" key={x.ref}><div><span className="mini-label">{x.label}</span><h2>{x.ref}</h2><p>{x.text}</p></div><div>{x.items.map(i=><div className="scripture-measure" key={i[0]}><strong>{i[0]}</strong><span>{i[1]}</span></div>)}</div></article>)}</div></section>
}

function Saved({saved,onOpen,onSave}) {
 const items=measures.filter(m=>saved.includes(m.id))
 return <section><header className="page-header"><p className="eyebrow">Your library</p><h1>Saved Measures</h1><p>Keep the measurements you return to most often close at hand.</p></header>{items.length?<div className="measure-grid">{items.map(m=><MeasureCard key={m.id} m={m} onOpen={onOpen} onSave={onSave} saved/>)}</div>:<div className="empty"><h2>Nothing saved yet</h2><p>Use the star on any measure to add it here.</p></div>}</section>
}

function Settings({unitSystem,setUnitSystem,translation,setTranslation}) {
 return <section><header className="page-header"><p className="eyebrow">Preferences</p><h1>Settings</h1><p>Choose how Scripture Measure presents translations and modern equivalents.</p></header><div className="settings-grid"><div className="panel"><h2>Default units</h2><p>Conversions will favor this system throughout the app.</p><div className="choice-list">{['US','Metric'].map(x=><button key={x} className={unitSystem===x?'selected':''} onClick={()=>setUnitSystem(x)}><strong>{x==='US'?'U.S. Imperial':'Metric'}</strong><span>{x==='US'?'in · ft · mi · qt · gal · oz · lb':'cm · m · km · L · g · kg'}</span></button>)}</div></div><div className="panel"><h2>Bible translation</h2><p>The measurement record remains tied to the original-language concept regardless of display translation.</p><select value={translation} onChange={e=>setTranslation(e.target.value)}>{['BSB','WEB','KJV','ASV'].map(x=><option key={x}>{x}</option>)}</select><p className="note">BSB is the default reading translation. WEB, KJV and ASV provide public-domain comparison options.</p></div></div></section>
}

function App(){
 const [view,setView]=useState('converter'),[detail,setDetail]=useState(null)
 const [unitSystem,setUnitSystem]=useStored('sm.units','US'),[translation,setTranslation]=useStored('sm.translation','BSB')
 const [savedRaw,setSavedRaw]=useStored('sm.saved','[]')
 let saved=[]; try{saved=JSON.parse(savedRaw)}catch{}
 const toggle=id=>setSavedRaw(JSON.stringify(saved.includes(id)?saved.filter(x=>x!==id):[...saved,id]))
 const open=m=>{setDetail(m);setView('detail');window.scrollTo(0,0)}
 const navigate=v=>{setDetail(null);setView(v);window.scrollTo(0,0)}
 return <div className="app"><header className="site-header"><button className="brand" onClick={()=>navigate('converter')}><span className="mark">SM</span><span><strong>Scripture Measure</strong><small>Just a Thought resource</small></span></button><nav className="desktop-nav">{nav.map(([id,label])=><button key={id} className={view===id?'active':''} onClick={()=>navigate(id)}>{label}</button>)}</nav></header><main>{view==='converter'&&<Converter unitSystem={unitSystem} setUnitSystem={setUnitSystem} onOpen={open}/>} {view==='measures'&&<Measures onOpen={open} saved={saved} onSave={toggle}/>} {view==='detail'&&detail&&<Detail m={detail} onBack={()=>navigate('measures')} onSave={toggle} saved={saved.includes(detail.id)}/>} {view==='scripture'&&<Scripture translation={translation}/>} {view==='saved'&&<Saved saved={saved} onOpen={open} onSave={toggle}/>} {view==='settings'&&<Settings unitSystem={unitSystem} setUnitSystem={setUnitSystem} translation={translation} setTranslation={setTranslation}/>}</main><nav className="mobile-nav">{nav.map(([id,label])=><button key={id} className={view===id?'active':''} onClick={()=>navigate(id)}><span>{id==='converter'?'↔':id==='measures'?'▤':id==='scripture'?'⌕':id==='saved'?'☆':'⚙'}</span>{label}</button>)}</nav></div>
}
createRoot(document.getElementById('root')).render(<App/>)


if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js'))
}
