import React,{useEffect,useRef,useState} from 'react'
import {Browser} from '@capacitor/browser'
import {Clipboard} from '@capacitor/clipboard'
import {ArrowLeft,ArrowRight,BookOpen,Bookmark,Coins,Ruler,ExternalLink,Copy,Info,Check} from 'lucide-react'
import {APP_VERSION,NOTICE,PRIVACY,TERMS,GUIDE_STEPS,REPORT_TYPES,CONTACT_URL,RELEASES_URL,makeReport} from './lib/onboarding'

export async function openContact(){await Browser.open({url:CONTACT_URL})}
const guideIcons={length:Ruler,payment:Coins,scripture:BookOpen,saved:Bookmark}
function PolicySections({sections}){return <div className="guide-policy">{sections.map(([heading,body])=><section key={heading}><h2>{heading}</h2><p>{body}</p></section>)}</div>}
export function WelcomeNotice({onAccept}){
 const [expanded,setExpanded]=useState('')
 return <section className="modern-page guide-page welcome-notice">
  <h1 className="modern-heading">Welcome to Scripture Measure</h1>
  <p className="guide-lede">Ancient measures. Modern understanding.</p>
  <div className="guide-card"><div className="guide-title-row"><Info size={24}/><h2>About our estimates</h2></div>{NOTICE.map(p=><p key={p}>{p}</p>)}</div>
  <div className="guide-policy-links">
   {[[ 'privacy','Privacy policy',PRIVACY],['terms','Testing terms of use',TERMS]].map(([id,label,sections])=><div key={id}><button className="guide-disclosure" aria-expanded={expanded===id} onClick={()=>setExpanded(expanded===id?'':id)}>{label}<span aria-hidden="true">{expanded===id?'−':'+'}</span></button>{expanded===id&&<PolicySections sections={sections}/>}</div>)}
  </div>
  <button className="guide-primary" onClick={onAccept}>I understand · Continue <ArrowRight size={20}/></button>
  <p className="guide-note">The notice and policies remain available in More.</p>
 </section>
}
export function GuideTour({onFinish,onExample,replay=false}){
 const [step,setStep]=useState(0)
 const heading=useRef(null)
 const slide=GUIDE_STEPS[step],Icon=guideIcons[slide.id],last=step===GUIDE_STEPS.length-1
 const go=i=>{setStep(i);document.querySelector('.native-content')?.scrollTo(0,0)}
 useEffect(()=>{heading.current?.focus({preventScroll:true})},[step])
 return <section className="modern-page guide-page guide-tour">
  <div className="guide-progress"><span>Getting started</span><button className="guide-text" onClick={onFinish}>{replay?'Close':'Skip tour'}</button></div>
  <div className="guide-progress-bars" aria-label={'Step '+(step+1)+' of '+GUIDE_STEPS.length}>{GUIDE_STEPS.map((s,i)=><span aria-hidden="true" className={i<=step?'filled':''} key={s.id}/>)}</div>
  <h1 className="modern-heading" ref={heading} tabIndex={-1}>{slide.title}</h1>
  <div className="guide-example"><Icon size={34} aria-hidden="true"/><span>{slide.reference}</span><strong>{slide.amount}</strong><div className="guide-example-value">{slide.value}</div></div>
  <p className="guide-lede">{slide.description}</p>
  <button className="guide-secondary" onClick={()=>onExample(slide.target)}>Try this in the app <ArrowRight size={18}/></button>
  <p className="guide-note">Opening an example ends the tour. You can replay it anytime from More.</p>
  <div className="guide-tour-actions"><button className="guide-secondary" disabled={step===0} onClick={()=>go(step-1)}><ArrowLeft size={18}/> Back</button><button className="guide-primary" onClick={last?onFinish:()=>go(step+1)}>{last?'Finish':'Next'} {last?<Check size={20}/>:<ArrowRight size={20}/>}</button></div>
 </section>
}
export function GuidedAppTour({step,onStep,onFinish,replay=false}) {
 const [box,setBox]=useState(null)
 const slide=GUIDE_STEPS[step]
 const last=step===GUIDE_STEPS.length-1
 useEffect(()=>{
  let frame,observer
  const locate=()=>{
   const el=document.querySelector(slide.selector)
   if(!el){setBox(null);return}
   el.scrollIntoView({block:'center',behavior:'smooth'})
   frame=requestAnimationFrame(()=>{
    const r=el.getBoundingClientRect()
    setBox({top:Math.max(6,r.top-6),left:Math.max(6,r.left-6),width:Math.min(window.innerWidth-12,r.width+12),height:r.height+12,placement:r.top>window.innerHeight*.48?'top':'bottom'})
   })
   observer=new ResizeObserver(()=>requestAnimationFrame(()=>{
    const n=el.getBoundingClientRect()
    setBox({top:Math.max(6,n.top-6),left:Math.max(6,n.left-6),width:Math.min(window.innerWidth-12,n.width+12),height:n.height+12,placement:n.top>window.innerHeight*.48?'top':'bottom'})
   }))
   observer.observe(el)
  }
  const timer=setTimeout(locate,90)
  window.addEventListener('resize',locate)
  return()=>{clearTimeout(timer);cancelAnimationFrame(frame);observer?.disconnect();window.removeEventListener('resize',locate)}
 },[step,slide.selector])
 return <div className="guided-tour" role="dialog" aria-modal="true" aria-label="Scripture Measure tour">
  {box&&<div className="guided-tour-spotlight" aria-hidden="true" style={{top:box.top,left:box.left,width:box.width,height:box.height}}/>}
  <section className={'guided-tour-card '+(box?.placement==='top'?'tour-card-top':'tour-card-bottom')}>
   <div className="guided-tour-head"><span>{slide.kicker} · {step+1} of {GUIDE_STEPS.length}</span><button onClick={onFinish}>{replay?'Close':'Skip'}</button></div>
   <div className="guide-progress-bars" aria-hidden="true">{GUIDE_STEPS.map((s,i)=><span className={i<=step?'filled':''} key={s.id}/>)}</div>
   <h2>{slide.title}</h2>
   <p>{slide.description}</p>
   <div className="guided-tour-actions">
    <button className="guide-secondary" disabled={step===0} onClick={()=>onStep(step-1)}><ArrowLeft size={18}/> Back</button>
    <button className="guide-primary" onClick={last?onFinish:()=>onStep(step+1)}>{last?'Finish':'Next'} {last?<Check size={19}/>:<ArrowRight size={19}/>}</button>
   </div>
  </section>
 </div>
}

export function PolicyPage({kind}){
 const [status,setStatus]=useState('')
 const contact=async()=>{try{await openContact()}catch{setStatus('Could not open the browser. Visit '+CONTACT_URL)}}
 return <section className="modern-page guide-page"><h1 className="modern-heading">{kind==='privacy'?'Privacy policy':kind==='terms'?'Testing terms of use':'About our estimates'}</h1>
  {kind==='notice'?<div className="guide-card">{NOTICE.map(p=><p key={p}>{p}</p>)}</div>:<PolicySections sections={kind==='privacy'?PRIVACY:TERMS}/>}
  <button className="guide-secondary" onClick={contact}>Contact Just a Thought <ExternalLink size={18}/></button><p className="guide-note" role="status">{status}</p>
 </section>
}
export function FeedbackPage(){
 const [type,setType]=useState(REPORT_TYPES[0]),[reference,setReference]=useState(''),[details,setDetails]=useState(''),[source,setSource]=useState(''),[status,setStatus]=useState('')
 const report=makeReport({type,reference,details,source})
 const ready=details.trim().length>0
 const preview=useRef(null)
 const copy=async()=>{try{await Clipboard.write({string:report});setStatus('Report copied. Open the contact form and paste it into your message.')}catch{if(preview.current){preview.current.closest('details').open=true;preview.current.focus();preview.current.select()};setStatus('Clipboard unavailable. Select and copy the report manually below.')}}
 const contact=async()=>{try{await openContact();setStatus('Paste your copied report in the contact form, then submit it when ready.')}catch{setStatus('Could not open the browser. Visit '+CONTACT_URL)}}
 return <section className="modern-page guide-page feedback-page"><h1 className="modern-heading">Report an issue or correction</h1>
 <p className="guide-lede">Help validate biblical measurements, historical context and the app experience. Supporting sources are especially useful.</p>
 <div className="guide-card guide-form">
  <fieldset><legend>Category</legend>{REPORT_TYPES.map(t=><label className="guide-radio" key={t}><input type="radio" name="report-type" checked={type===t} onChange={()=>{setType(t);setStatus('')}}/>{t}</label>)}</fieldset>
  <label>Measure, passage or screen<input value={reference} maxLength={150} onChange={e=>{setReference(e.target.value);setStatus('')}} placeholder="e.g. Genesis 23:16 — shekel"/></label>
  <label>What did you find?<textarea required value={details} maxLength={2000} onChange={e=>{setDetails(e.target.value);setStatus('')}} rows={4} placeholder="What appears incorrect? What should it say?"/></label>
  <label>Supporting reference (optional)<textarea value={source} maxLength={500} onChange={e=>{setSource(e.target.value);setStatus('')}} rows={2} placeholder="Book, edition, page, link or primary source"/></label>
 </div>
 <details className="guide-card"><summary>Preview report</summary><textarea ref={preview} className="guide-report-preview" readOnly value={report} rows={7} aria-label="Report preview"/></details>
 <p className="guide-note">Nothing is sent automatically. Copy the report, open the Just a Thought contact form and submit it there. Avoid personal or sensitive information.</p>
 <button className="guide-primary" disabled={!ready} onClick={copy}><Copy size={18}/> Copy report</button>
 <button className="guide-secondary" onClick={contact}>Open contact form <ExternalLink size={18}/></button>
 <p className="guide-note" role="status">{status}</p>
 </section>
}
export function ReleaseNotes(){
 const [status,setStatus]=useState('')
 const open=async()=>{try{await Browser.open({url:RELEASES_URL})}catch{setStatus('Could not open release history. Ask your tester coordinator for the current installer.')}}
 return <section className="modern-page guide-page"><h1 className="modern-heading">Release notes</h1><div className="guide-card"><h2>Android v{APP_VERSION}</h2><ul><li>First-launch information and acknowledgment</li><li>Interactive, replayable onboarding</li><li>Correction and bug-report editor</li><li>Privacy policy and testing terms</li><li>Retained light/dark theme and context-aware conversions</li></ul><p>Personal testing build. Offline behavior and persistence still need device-level validation.</p></div><button className="guide-secondary" onClick={open}>GitHub release history <ExternalLink size={18}/></button><p className="guide-note">Repository access may be required.</p><p className="guide-note" role="status">{status}</p></section>
}
