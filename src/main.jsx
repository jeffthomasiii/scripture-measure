import React, {useEffect, useMemo, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {measures, categories, treatmentLabels} from './data/measures'
import {convertMeasure, conversionExplanation, displayPair} from './lib/conversion'
import {findOccurrence, searchOccurrences, occurrences} from './data/occurrences'
import {passageFor} from './lib/context'
import scriptureMeasureLogo from './assets/scripture-measure-logo.png'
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
  Payment: Calculator,
  Contextual: ScanLine,
  Area: SquareDashed,
}

function CategoryControl({category,active,onClick}) {
  const Icon=categoryIcons[category] || Grid2X2
  return <button className={'category-control '+(active?'active':'')} onClick={onClick} title={category} aria-label={category} aria-pressed={active}><Icon size={18}/><span>{category}</span></button>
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


function PageHero({eyebrow='Scripture Measure',title,description,support}) {
  return <header className="page-hero"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p>{support&&<p className="hero-support">{support}</p>}</header>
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
  const converterMeasures=measures.filter(x=>x.treatment!=='contextual'&&x.treatment!=='disputed'&&(x.value!=null||x.min!=null))
  const m=converterMeasures.find(x=>x.id===id)||converterMeasures[0]
  const n=Math.max(0,Number(qty)||0)
  const us=convertMeasure(m,n,'US').text, metric=convertMeasure(m,n,'Metric').text
  const why=conversionExplanation(m)
  return <section className="convert-page mockup-page">
    <PageHero title={<>Ancient measures,<br/>made understandable.</>} description="Convert biblical measurements while preserving the context and uncertainty behind them." support="Choose a biblical measure, enter a quantity, and see a responsible modern equivalent with uncertainty explained."/>
    <header className="mockup-heading">
      <h1>Measurement Converter</h1>
      <p>Convert biblical measurements to modern equivalents, with historical context.</p>
    </header>

    <div className="converter-card">
      <div className="converter-fields">
        <label>Amount<input inputMode="decimal" value={qty} onChange={e=>setQty(e.target.value)}/></label>
        <label>Biblical Unit<select value={id} onChange={e=>setId(e.target.value)}>{converterMeasures.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
      </div>

      <div className="display-pref">
        <span>Display Results In</span>
        <div className="radio-row">
          <button className={unitSystem==='US'?'active':''} onClick={()=>setUnitSystem('US')}><Circle size={15} fill={unitSystem==='US'?'currentColor':'none'}/> US Imperial (ft, in, lb)</button>
          <button className={unitSystem==='Metric'?'active':''} onClick={()=>setUnitSystem('Metric')}><Circle size={15} fill={unitSystem==='Metric'?'currentColor':'none'}/> Metric (m, cm, kg)</button>
        </div>
      </div>

      <div className="single-result">
        <span>{unitSystem==='US'?'US Imperial':'Metric'}</span>
        <strong>{(unitSystem==='US'?us:metric).replace(/^≈\s*/, '')}</strong>
      </div>
      <div className="result-notes"><Badge type={m.treatment}/><button className="why-approx" onClick={()=>setShowWhy(!showWhy)}><HelpCircle size={15}/> {m.treatment==='range'?'Why a range?':m.treatment==='contextual'?'Why no fixed value?':m.treatment==='disputed'?'Why uncertain?':m.treatment==='defined'?'How is this defined?':'Why approximate?'}</button></div>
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
 const [cat,setCat]=useState('All'),[q,setQ]=useState(''),[layout,setLayout]=useStored('sm.measureLayout','list'),[expanded,setExpanded]=useState(false)
 const filtered=useMemo(()=>measures.filter(m=>(cat==='All'||m.category===cat)&&([m.name,m.term,m.transliteration,...(m.aliases||[])].join(' ').toLowerCase().includes(q.toLowerCase()))),[cat,q])
 const limited=cat==='All'&&!q.trim()&&!expanded
 const visible=limited?filtered.slice(0,layout==='list'?5:6):filtered
 return <section className="mockup-page measures-page">
   <PageHero title="Biblical measures, clearly explained." description="Explore ancient biblical units with modern equivalents, pronunciation, context, and Scripture references." support="Browse by category, search by name or original-language term, and open any measure for deeper detail."/>
   <header className="mockup-heading with-action"><div><h1>Biblical Measures</h1><p>{cat==='All'&&!q.trim()?('Showing '+visible.length+' of '+filtered.length+'. Choose a category to browse more.'):'Explore all biblical units, grouped by category.'}</p></div><ViewToggle view={layout} setView={setLayout}/></header>
   <div className="app-search"><Search size={18}/><input placeholder="Search measures…" value={q} onChange={e=>setQ(e.target.value)}/></div>
   <div className="category-filters">{categories.map(category=><CategoryControl key={category} category={category} active={cat===category} onClick={()=>{setCat(category);setExpanded(false)}}/>)}</div>
   {cat==='All'&&!q.trim()&&<div className="show-all-row"><button onClick={()=>setExpanded(!expanded)}>{expanded?'Show fewer measures':'Show all '+filtered.length+' measures'}</button></div>}
   <div className={'mock-measure-list '+layout}>{visible.map(m=><article className="mock-measure-row" key={m.id} onClick={()=>onOpen(m)}>
      <MeasureGlyph m={m}/>
      <div className="measure-row-name"><strong>{m.name}</strong><span>{m.category}</span><small>Say: {m.pronunciation}</small></div>
      <div className="measure-row-values"><strong>{displayPair(m).US}</strong>{displayPair(m).US!==displayPair(m).Metric&&<span>{displayPair(m).Metric}</span>}</div>
      <button className={'row-save '+(saved.includes(m.id)?'active':'')} onClick={e=>{e.stopPropagation();onSave(m.id)}} aria-label="Save"><Bookmark size={16} fill={saved.includes(m.id)?'currentColor':'none'}/></button>
      <ChevronRight className="row-chevron" size={17}/>
   </article>)}</div>
 </section>
}
function Detail({m,onBack,onSave,saved,onReference,onConvert}) {
 return <section className="detail mock-detail">
   <button className="back compact-back" onClick={onBack}>← Back</button>
   <div className="detail-title-row"><div><h1>{m.name}</h1><span>{m.category}</span></div><button className={'save '+(saved?'active':'')} onClick={()=>onSave(m.id)} aria-label="Save"><Bookmark size={20} fill={saved?'currentColor':'none'}/></button></div>
   <div className="detail-visual"><Placeholder name={m.name}/></div>
   <p className="detail-summary">{m.summary}</p>
   <p className="pronunciation detail-pronunciation">Say: {m.pronunciation} · {m.term} <em>{m.transliteration}</em></p>
   <Badge type={m.treatment}/>
   {onConvert&&(m.category==='Payment'||!['contextual','disputed'].includes(m.treatment))&&<button className="modern-reference" onClick={()=>onConvert(m,{quantity:1,usage:m.category==='Payment'?'payment':'weight'})}><Calculator size={20}/><strong>Convert and understand this unit</strong><ChevronRight size={18}/></button>}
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
   </section>}
   <section className="detail-section">
     <div className="detail-section-head"><h2>Scripture References</h2><span>View All</span></div>
     <div className="reference-list">{m.references.map(r=><button className="reference-row" key={r} onClick={()=>onReference(r)}><BookOpen size={18}/><div><strong>{r}</strong><span>{m.name} measurement</span></div><ChevronRight size={16}/></button>)}</div>
   </section>
 </section>
}
function Scripture({translation,onOpenMeasure,onConvert,initialReference}) {
 const start=initialReference||'Genesis 6:15'
 const [query,setQuery]=useState(start)
 const [submitted,setSubmitted]=useState(start)
 useEffect(()=>{if(initialReference){setQuery(initialReference);setSubmitted(initialReference)}},[initialReference])
 const match=findOccurrence(submitted)
 const study=passageFor(match?.reference)
 const suggestions=query.trim() && query!==submitted ? searchOccurrences(query) : []
 const verseText=submitted==='Genesis 6:15'
   ? (translation==='KJV'
      ? 'The length of the ark shall be three hundred cubits, the breadth of it fifty cubits, and the height of it thirty cubits.'
      : 'The ark is described as three hundred cubits long, fifty cubits wide, and thirty cubits high.')
   : null
 const runSearch=()=>{if(query.trim())setSubmitted(query.trim())}
 return <section className="mockup-page scripture-explorer">
   <PageHero title={<>Find measurements<br/>in Scripture.</>} description="Search a passage and see the measurements connected to it, with modern equivalents and context." support="Each indexed occurrence links back to the underlying biblical measure instead of relying only on an English rendering."/>
   <header className="mockup-heading"><h1>Scripture Search</h1><p>Search a passage to see the biblical measurements indexed to that reference.</p></header>
   <div className="app-search scripture-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')runSearch()}} placeholder="Genesis 6:15" aria-label="Search Scripture"/><button className="search-submit" onClick={runSearch}>Search</button></div>
   {suggestions.length>0&&<div className="scripture-suggestions">{suggestions.map(row=><button key={row.id} onClick={()=>{setQuery(row.reference);setSubmitted(row.reference)}}>{row.reference}<span>{row.items.length} measurement{row.items.length===1?'':'s'}</span></button>)}</div>}
   {match ? <>
     <article className="passage-card"><h2>{match.reference}</h2>{study?<><p>{study.context}</p><h3>Why it matters</h3><p>{study.significance}</p><small>Study summary · not a verbatim Bible translation</small></>:<p>This reference is indexed to {match.items.length} biblical measurement{match.items.length===1?'':'s'}. Full {translation} verse text is not yet available.</p>}</article>
     <section className="passage-measures"><h2>Measurements in this Passage ({match.items.length})</h2>{match.items.map((item,index)=>{const m=measures.find(x=>x.id===item.measureId); if(!m)return null; const pair=item.quantity==null?displayPair(m):{US:convertMeasure(m,item.quantity,'US').text,Metric:convertMeasure(m,item.quantity,'Metric').text}; return <button className="passage-measure-row" key={item.measureId+'-'+index} onClick={()=>onConvert&&item.quantity!=null&&(item.usage==='payment'||!['contextual','disputed'].includes(m.treatment))?onConvert(m,item,match.reference):onOpenMeasure(m)}><MeasureGlyph m={m}/><div><strong>{item.label||m.name}</strong><span>{item.usage||m.category}</span></div><em>{item.note||`${pair.US} · ${pair.Metric}`}</em><ChevronRight size={17}/></button>})}</section>
     <div className="scripture-visual"><Placeholder name={match.reference}/></div>
   </> : <div className="empty compact scripture-empty"><BookOpen size={26}/><h2>No indexed measurement found</h2><p>Try a reference such as Genesis 6:15, Exodus 16:36, Acts 27:28, Matthew 5:41, John 2:6, or Mark 12:42.</p></div>}
 </section>
}
function Saved({saved,history,onOpen,onSave}) {
 const [tab,setTab]=useState('favorites'),[layout,setLayout]=useStored('sm.savedLayout','list')
 const items=measures.filter(m=>saved.includes(m.id))
 return <section className="mockup-page saved-page">
   <PageHero title="Your study references, kept close." description="Return to saved measurements and recently viewed references without having to find them again." support="Favorites keep important measures handy, while History helps you retrace what you recently explored."/>
   <header className="mockup-heading with-action"><div><h1>Saved Items</h1><p>Keep useful measurements close at hand.</p></div><ViewToggle view={layout} setView={setLayout}/></header>
   <div className="saved-tabs"><button className={tab==='favorites'?'active':''} onClick={()=>setTab('favorites')}>Favorites</button><button className={tab==='history'?'active':''} onClick={()=>setTab('history')}>History</button></div>
   {tab==='favorites' ? (items.length
     ? <div className={'saved-list '+layout}>{items.map(m=><article className="saved-row" key={m.id} onClick={()=>onOpen(m)}><MeasureGlyph m={m}/><div><strong>{m.name}</strong><span>{m.category}</span></div><div className="saved-value"><strong>{displayPair(m).US}</strong>{displayPair(m).US!==displayPair(m).Metric&&<span>{displayPair(m).Metric}</span>}</div><button onClick={e=>{e.stopPropagation();onSave(m.id)}} aria-label="Remove saved item"><Bookmark size={17} fill="currentColor"/></button><ChevronRight size={16}/></article>)}</div>
     : <div className="empty compact"><Bookmark size={26}/><h2>Nothing saved yet</h2><p>Bookmark a measure to keep it here.</p></div>)
     : (history.length
       ? <div className="saved-list list">{history.map(id=>{const m=measures.find(x=>x.id===id); if(!m)return null; return <article className="saved-row" key={id} onClick={()=>onOpen(m)}><MeasureGlyph m={m}/><div><strong>{m.name}</strong><span>{m.category}</span></div><div className="saved-value"><strong>{displayPair(m).US}</strong>{displayPair(m).US!==displayPair(m).Metric&&<span>{displayPair(m).Metric}</span>}</div><ChevronRight size={16}/></article>})}</div>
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
 const [view,setView]=useState('converter'),[detail,setDetail]=useState(null),[scriptureReference,setScriptureReference]=useState('Genesis 6:15')
 const [unitSystem,setUnitSystem]=useStored('sm.units','US'),[translation,setTranslation]=useStored('sm.translation','BSB')
 const [savedRaw,setSavedRaw]=useStored('sm.saved','[]')
 const [historyRaw,setHistoryRaw]=useStored('sm.history','[]')
 let saved=[]; try{saved=JSON.parse(savedRaw)}catch{}
 let history=[]; try{history=JSON.parse(historyRaw)}catch{}
 const toggle=id=>setSavedRaw(JSON.stringify(saved.includes(id)?saved.filter(x=>x!==id):[...saved,id]))
 const open=m=>{setHistoryRaw(JSON.stringify([m.id,...history.filter(id=>id!==m.id)].slice(0,20)));setDetail(m);setView('detail');window.scrollTo(0,0)}
 const navigate=v=>{setDetail(null);setView(v);window.scrollTo(0,0)}
 const openReference=reference=>{setScriptureReference(reference);setDetail(null);setView('scripture');window.scrollTo(0,0)}
 return <div className="app"><header className="site-header"><button className="brand" onClick={()=>navigate('converter')} aria-label="Scripture Measure home"><img className="brand-logo" src={scriptureMeasureLogo} alt="Scripture Measure — Ancient measures. Modern understanding."/></button><nav className="desktop-nav">{nav.map(([id,label,Icon])=><button key={id} className={view===id?'active':''} onClick={()=>navigate(id)}><Icon size={17}/>{label}</button>)}</nav></header><main>{view==='converter'&&<Converter unitSystem={unitSystem} setUnitSystem={setUnitSystem} onOpen={open}/>} {view==='measures'&&<Measures onOpen={open} saved={saved} onSave={toggle}/>} {view==='detail'&&detail&&<Detail m={detail} onBack={()=>navigate('measures')} onSave={toggle} saved={saved.includes(detail.id)} onReference={openReference}/>} {view==='scripture'&&<Scripture translation={translation} onOpenMeasure={open} initialReference={scriptureReference}/>} {view==='saved'&&<Saved saved={saved} history={history} onOpen={open} onSave={toggle}/>} {view==='settings'&&<Settings unitSystem={unitSystem} setUnitSystem={setUnitSystem} translation={translation} setTranslation={setTranslation}/>}</main><nav className="mobile-nav">{nav.map(([id,label,Icon])=><button key={id} className={view===id?'active':''} onClick={()=>navigate(id)}><Icon size={21}/><span>{label}</span></button>)}</nav></div>
}
createRoot(document.getElementById('root')).render(<App/>)


if ('serviceWorker' in navigator) {
  if (import.meta.env.PROD) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js'))
  } else {
    navigator.serviceWorker.getRegistrations().then(registrations=>registrations.forEach(registration=>registration.unregister()))
  }
}
