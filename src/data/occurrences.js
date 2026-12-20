import {measures} from './measures'

const explicit = {
  'Matthew 20:2': [{measureId:'money.denarius',quantity:1,usage:'payment',era:'Roman',label:'1 denarius',note:'Agreed daily wage'}],
  'Matthew 18:28': [{measureId:'money.denarius',quantity:100,usage:'payment',era:'Roman',label:'100 denarii',note:'Debt of a fellow servant'}],
  'Mark 12:42': [{measureId:'money.lepton',quantity:2,usage:'payment',era:'Roman',label:'2 lepta',note:'Widow’s offering'}],
  'Exodus 16:16': [{measureId:'dry.omer',quantity:1,usage:'capacity',label:'1 omer per person'}],
  'Exodus 30:13': [{measureId:'weight.gerah',quantity:10,usage:'payment',metal:'Silver',label:'10 gerahs (half a shekel)'},{measureId:'weight.shekel',quantity:0.5,usage:'payment',metal:'Silver',label:'Half a shekel'}],
  '1 Samuel 17:5': [{measureId:'weight.shekel',quantity:5000,usage:'weight',label:'5,000 shekels of bronze',note:'Weight of Goliath’s armor'}],
  'Genesis 23:16': [{measureId:'weight.shekel',quantity:400,usage:'payment',metal:'Silver',label:'400 shekels of silver',note:'Purchase of burial property'}],
  'Jeremiah 32:9': [{measureId:'weight.shekel',quantity:17,usage:'payment',metal:'Silver',label:'17 shekels of silver',note:'Purchase of a field'}],
  '2 Samuel 24:24': [{measureId:'weight.shekel',quantity:50,usage:'payment',metal:'Silver',label:'50 shekels of silver',note:'Threshing floor and oxen'}],
  'Exodus 38:26': [{measureId:'weight.beka',quantity:1,usage:'payment',metal:'Silver',label:'1 beka',note:'Census contribution'}],
  '1 Samuel 13:21': [{measureId:'weight.pim',quantity:1,usage:'payment',metal:'Silver',label:'1 pim',note:'Charge for sharpening implements; translations vary'}],
  '1 Kings 10:10': [{measureId:'weight.talent',quantity:120,usage:'payment',era:'Hebrew',metal:'Gold',label:'120 talents of gold',note:'Gift from the queen of Sheba'}],
  'Luke 19:13': [{measureId:'weight.mina',quantity:1,usage:'payment',era:'Greek',label:'1 mina per servant',note:'Parable of the minas'}],
  'Matthew 25:15': [{measureId:'weight.talent',quantity:5,usage:'payment',era:'Greek',label:'5 talents',note:'Parable of the talents'}],
  'Matthew 18:24': [{measureId:'weight.talent',quantity:10000,usage:'payment',era:'Greek',label:'10,000 talents',note:'Parable of the unforgiving servant'}],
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
    {measureId:'liquid.metretes',quantity:12,usage:'capacity',label:'Six jars: lower estimate (12 metretes)'},{measureId:'liquid.metretes',quantity:18,usage:'capacity',label:'Six jars: upper estimate (18 metretes)'},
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
      row.items.push({measureId:measure.id,quantity:null,usage:'measurement',label:measure.name})
    }
  }
}

for(const [reference,items] of Object.entries(explicit)){
  const key=normalize(reference)
  const row=generated.get(key)||{reference,items:[]}
  row.items=[...items]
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
