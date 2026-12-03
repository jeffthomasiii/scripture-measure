import './mobile.css'
import {Capacitor} from '@capacitor/core'
import {App as NativeApp} from '@capacitor/app'
import {Keyboard} from '@capacitor/keyboard'
import {ArrowLeft} from 'lucide-react'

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
 const title=view==='detail'?current.detail.name: view==='settings'?'Settings':nav.find(n=>n[0]===view)?.[1]||'Scripture Measure'
 return <div className={'native-shell'+(keyboard?' keyboard-open':'')} data-appearance={appearance}>
 <header className="native-toolbar">{stack.length>1&&<button aria-label="Go back" onClick={back}><ArrowLeft size={24}/></button>}<h1>{title}</h1></header>
 <main className="native-content" key={view+ (current.detail?.id||current.reference||'')}>
 {view==='converter'&&<Converter unitSystem={unitSystem} setUnitSystem={setUnitSystem} onOpen={open}/>}
 {view==='measures'&&<Measures onOpen={open} saved={saved} onSave={toggle}/>}
 {view==='detail'&&<Detail m={current.detail} onBack={back} onSave={toggle} saved={saved.includes(current.detail.id)} onReference={openReference}/>}
 {view==='scripture'&&<Scripture translation={translation} onOpenMeasure={open} initialReference={current.reference||'Genesis 6:15'}/>}
 {view==='saved'&&<Saved saved={saved} history={history} onOpen={open} onSave={toggle}/>}
 {view==='settings'&&<Settings unitSystem={unitSystem} setUnitSystem={setUnitSystem} translation={translation} setTranslation={setTranslation}/>}
 </main>
 <nav className="native-tabs" aria-label="Main navigation">{nav.map(([id,label,Icon])=><button key={id} className={stack[0].view===id?'active':''} aria-current={stack[0].view===id?'page':undefined} onClick={()=>navigate(id)}><span className="tab-icon"><Icon size={22}/></span><span>{label}</span></button>)}</nav>
 </div>
}
createRoot(document.getElementById('root')).render(<MobileApp/>)
