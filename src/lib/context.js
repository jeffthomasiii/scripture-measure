// Comparisons are illustrative reference objects, not historical conversions.
const fmt=n=>Number(n.toPrecision(3)).toLocaleString('en-US',{maximumFractionDigits:4})
const count=(lo,hi,unit)=> (Math.abs(lo-hi)<1e-9?fmt(lo):fmt(lo)+'–'+fmt(hi))+' '+unit
export function practicalComparison(measure,quantity,overrideMass=null){
 if(quantity==null||String(quantity).trim()===''||!Number.isFinite(Number(quantity))||Number(quantity)<0)return null
 const n=Number(quantity)
 if(n===0)return null
 if(overrideMass==null&&['contextual','disputed'].includes(measure.treatment))return null
 const base=overrideMass==null?measure.base:'g'
 const lo=overrideMass??(measure.min??measure.value)*n,hi=overrideMass??(measure.max??measure.value)*n
 if(!Number.isFinite(lo)||!Number.isFinite(hi)||lo<=0)return null
 if(measure.category==='Distance'){
  const mins=lo/80,max=hi/80
  return {value:mins>=60?count(mins/60,max/60,'hours walking'):count(mins,max,'minutes walking'),assumption:'Modern walking pace of 4.8 km/h on level ground; not an estimate of ancient travel time.'}
 }
 if(base==='m'){
  if(lo>=30)return {value:count(lo/91.44,hi/91.44,'football-field lengths'),assumption:'100-yard American football playing field, excluding end zones.'}
  if(lo>=1)return {value:count(lo/2,hi/2,'doorway heights'),assumption:'Illustrative 2-meter doorway height.'}
  return {value:count(lo/.30,hi/.30,'30 cm rulers'),assumption:'A standard 30-centimeter ruler.'}
 }
 if(base==='L'){
  const size=lo>=100?200:lo>=10?20:1
  return {value:count(lo/size,hi/size,size===200?'200 L drums':size===20?'20 L buckets':'1 L containers'),assumption:'Comparison of volume only, not weight or servings.'}
 }
 if(base==='g'){
  const size=lo>=5000?5000:lo>=1000?1000:1
  return {value:count(lo/size,hi/size,size===5000?'5 kg bags':size===1000?'1 L bottles of water':'1 g paperclips'),assumption:size===5000?'Illustrative 5 kg bags.':size===1000?'One liter of water weighs about 1 kilogram.':'An illustrative paperclip weighing about 1 gram.'}
 }
 if(base==='acre')return {value:count(lo*4046.8564224/5351,hi*4046.8564224/5351,'football fields'),assumption:'Approximate area of a 120 × 53⅓ yard field including end zones.'}
 return null
}
export const categoryContext={
 Length:'Lengths describe the scale of objects, buildings and spaces; historical standards varied.',
 Distance:'Travel distances help explain effort and separation. Terrain, weather and travel method mattered.',
 'Dry Capacity':'Dry measures were used for grain, food distribution, trade and offerings; volume does not establish weight or number of meals without knowing the contents.',
 'Liquid Capacity':'Liquid measures were used for oil, wine, water and ritual offerings. Container size helps visualize the quantity.',
 Weight:'Weights described materials, goods, burdens and, in some contexts, weighed metal payments.',
 Area:'Agricultural area describes land, labor and potential harvest; yield depended on soil and season.',
 Contextual:'The expression conveys relative scale rather than a standardized measurement.',
 Payment:'Ancient money can be compared to documented labor or purchases; no single modern exchange rate captures historical purchasing power.'
}
// Interpretive notes are attached to indexed passages, not asserted for arbitrary quantities.
export const passageContext={
 '1 Samuel 17:5':{context:'Goliath wore armor weighing five thousand shekels of bronze.',significance:'The great weight of the armor conveys the striking physical burden and scale of the warrior described in the narrative.'},
 'Genesis 6:15':{context:'God instructs Noah to build an ark 300 cubits long, 50 wide and 30 high.',significance:'The dimensions convey the immense scale of the vessel and the construction undertaking. The text does not give a modern ship design.'},
 'Genesis 23:16':{context:'Abraham weighed out 400 shekels of silver for the field and cave at Machpelah.',significance:'The transaction secured a family burial property in Canaan; the payment was part of acquiring a lasting place of burial. Its fraction of Abraham’s wealth is not known.'},
 'Jeremiah 32:9':{context:'Jeremiah bought a field in Anathoth for 17 shekels of silver.',significance:'The purchase occurred during the Babylonian siege and served as a sign of future restoration (Jeremiah 32:15).'},
 '2 Samuel 24:24':{context:'David bought the threshing floor and oxen for 50 shekels of silver.',significance:'David refused to offer to God something that cost him nothing; the payment underscores personal sacrifice.'},
 'Exodus 38:26':{context:'A half-shekel was collected per counted person toward the sanctuary.',significance:'The contribution represents a shared obligation; Exodus 30:15 specifies the same amount for rich and poor.'},
 'Exodus 30:13':{context:'The census contribution was half a shekel, equivalent to ten gerahs.',significance:'The equal assessment highlights a common obligation regardless of wealth (Exodus 30:15).'},
 '1 Samuel 13:21':{context:'A pim is associated with a charge for sharpening agricultural tools; translations differ.',significance:'The surrounding account describes Israel’s dependence on Philistine metalworking, illustrating economic and practical dependence.'},
 '1 Kings 10:10':{context:'The queen of Sheba gave Solomon 120 talents of gold along with other gifts.',significance:'The extraordinary gift illustrates the scale of royal wealth and diplomacy, not a normal household transaction.'},
 'Luke 19:13':{context:'In the parable, each servant receives one mina to put to work.',significance:'The amount represents a meaningful responsibility entrusted to each servant; the story emphasizes stewardship.'},
 'Matthew 25:15':{context:'In the parable, servants receive five, two and one talents.',significance:'Even one talent was a substantial sum. The unequal allocations underscore entrusted responsibility and faithfulness.'},
 'Matthew 18:24':{context:'A servant in the parable owes ten thousand talents.',significance:'The immense debt, contrasted with 100 denarii in verse 28, illustrates an unpayable obligation and the magnitude of mercy.'},
 'Matthew 18:28':{context:'The forgiven servant demands repayment of 100 denarii from a fellow servant.',significance:'This debt is significant in ordinary wages, yet tiny beside the first servant’s debt. The contrast illuminates the teaching on forgiveness.'},
 'Matthew 20:2':{context:'The landowner in the parable agrees to pay laborers one denarius for the day.',significance:'The agreed day wage provides a scriptural comparison for other monetary amounts; the parable centers on generosity, not a universal wage rate.'},
 'Mark 12:42':{context:'A widow gave two small copper coins; Jesus contrasted her gift with those of the wealthy.',significance:'According to Mark 12:44, she gave everything she had to live on. The significance is the proportion sacrificed, not the market value of the coins.'},
 'Exodus 16:16':{context:'An omer of manna per person was the instructed gathering amount.',significance:'The measure was linked to household needs and daily provision.'},
 'Exodus 16:36':{context:'The omer is defined as one-tenth of an ephah.',significance:'The relationship clarifies the scale of the household manna allocation.'},
 'John 2:6':{context:'Six stone jars held two or three metretes each, approximately 420–720 liters in total at the app’s reconstruction.',significance:'The quantity highlights the abundance of the provision at Cana; the jars had been used for ceremonial washing.'},
 'Acts 27:28':{context:'The sailors measured progressively shallower water by sounding.',significance:'The changing depths indicated approaching land and danger during the voyage.'},
 'Matthew 5:41':{context:'Jesus refers to being compelled to go one Roman mile.',significance:'The exhortation to go a second mile gives a concrete scale to the teaching on responding to compulsion.'},
 'Isaiah 5:10':{context:'The passage depicts a poor yield from a large vineyard.',significance:'The land area emphasizes the severity of the shortfall in the prophetic warning.'},
 'Genesis 21:16':{context:'Hagar sat at a distance described as a bowshot.',significance:'The expression communicates separation in her distress; the text does not supply an exact distance.'},
 'Luke 22:41':{context:'Jesus withdrew about a stone’s throw to pray.',significance:'The distance communicates proximity and separation from the disciples, not a fixed measurement.'}
}
export const passageFor=reference=>passageContext[reference]
