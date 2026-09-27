import {measures} from './measures'

const explicit = {
  'Genesis 6:15': [
    {measureId:'length.cubit.standard',quantity:300,usage:'length',label:'300 cubits'},
    {measureId:'length.cubit.standard',quantity:50,usage:'width',label:'50 cubits'},
    {measureId:'length.cubit.standard',quantity:30,usage:'height',label:'30 cubits'},
  ],
  'Exodus 16:36': [
    {measureId:'dry.omer',quantity:1,usage:'definition',label:'1 omer',note:'One omer is one-tenth of an ephah.'},
  ],
  'Acts 27:28': [
    {measureId:'length.fathom',quantity:20,usage:'depth',label:'20 fathoms'},
    {measureId:'length.fathom',quantity:15,usage:'depth',label:'15 fathoms'},
  ],
  'John 2:6': [
    {measureId:'liquid.metretes',quantity:null,usage:'capacity',label:'Metretes',note:'The jars are described using metretes as their capacity measure.'},
  ],
  'Matthew 5:41': [
    {measureId:'distance.roman-mile',quantity:1,usage:'distance',label:'1 Roman mile'},
  ],
  'Genesis 21:16': [
    {measureId:'context.bowshot',quantity:null,usage:'contextual',label:'Bowshot'},
  ],
  'Luke 22:41': [
    {measureId:'context.stones-throw',quantity:null,usage:'contextual',label:"Stone's throw"},
  ],
  '2 Samuel 6:13': [
    {measureId:'context.pace',quantity:6,usage:'contextual',label:'6 paces'},
  ],
  'Isaiah 5:10': [
    {measureId:'area.yoke',quantity:10,usage:'area',label:'10 yokes of land'},
  ],
}

const normalize=value=>value.trim().replace(/\s+/g,' ').toLowerCase()

const generated = new Map()
for(const measure of measures){
  for(const reference of measure.references||[]){
    const key=normalize(reference)
    if(!generated.has(key)) generated.set(key,{reference,items:[]})
    const row=generated.get(key)
    if(!(explicit[reference]||[]).some(item=>item.measureId===measure.id)){
      row.items.push({measureId:measure.id,quantity:1,usage:'measurement',label:measure.name})
    }
  }
}

for(const [reference,items] of Object.entries(explicit)){
  const key=normalize(reference)
  const row=generated.get(key)||{reference,items:[]}
  row.items=[...items,...row.items.filter(item=>!items.some(x=>x.measureId===item.measureId))]
  generated.set(key,row)
}

export const occurrences=[...generated.values()]
  .map(row=>({...row,id:normalize(row.reference).replace(/[^a-z0-9]+/g,'.')}))
  .sort((a,b)=>a.reference.localeCompare(b.reference,undefined,{numeric:true}))

export function findOccurrence(reference){
  return generated.get(normalize(reference))||null
}

export function searchOccurrences(query){
  const q=normalize(query)
  if(!q) return []
  return occurrences.filter(row=>normalize(row.reference).includes(q)).slice(0,12)
}
