const FT_PER_M=3.280839895
const IN_PER_M=39.37007874
const MI_PER_M=1/1609.344
const QT_PER_L=1.05668821
const GAL_PER_L=0.264172052
const BU_PER_L=0.028377593
const OZ_PER_G=1/28.349523125
const LB_PER_G=1/453.59237
const HA_PER_ACRE=0.404685642

const trim=n=>{
  if(!Number.isFinite(n)) return ''
  const abs=Math.abs(n)
  const digits=abs>=100?0:abs>=10?1:abs>=1?2:3
  return Number(n.toFixed(digits)).toLocaleString()
}

function length(valueM,system){
  if(system==='Metric'){
    if(valueM>=1000) return `${trim(valueM/1000)} km`
    if(valueM>=1) return `${trim(valueM)} m`
    if(valueM>=0.01) return `${trim(valueM*100)} cm`
    return `${trim(valueM*1000)} mm`
  }
  if(valueM>=804.672) return `${trim(valueM*MI_PER_M)} mi`
  if(valueM>=0.3048) return `${trim(valueM*FT_PER_M)} ft`
  return `${trim(valueM*IN_PER_M)} in`
}

function volume(valueL,system,category){
  if(system==='Metric'){
    if(valueL>=1000) return `${trim(valueL/1000)} kL`
    if(valueL>=1) return `${trim(valueL)} L`
    return `${trim(valueL*1000)} mL`
  }
  if(category==='Dry Capacity' && valueL>=35.2391) return `${trim(valueL*BU_PER_L)} bu`
  if(valueL>=3.78541) return `${trim(valueL*GAL_PER_L)} gal`
  return `${trim(valueL*QT_PER_L)} qt`
}

function weight(valueG,system){
  if(system==='Metric'){
    if(valueG>=1000) return `${trim(valueG/1000)} kg`
    return `${trim(valueG)} g`
  }
  if(valueG>=453.59237) return `${trim(valueG*LB_PER_G)} lb`
  return `${trim(valueG*OZ_PER_G)} oz`
}

function area(valueAcre,system){
  if(system==='Metric') return `${trim(valueAcre*HA_PER_ACRE)} ha`
  return `${trim(valueAcre)} acre${Math.abs(valueAcre-1)<1e-9?'':'s'}`
}

function formatBase(value,base,system,category){
  if(base==='m') return length(value,system)
  if(base==='L') return volume(value,system,category)
  if(base==='g') return weight(value,system)
  if(base==='acre') return area(value,system)
  return trim(value)
}

export function convertMeasure(measure,quantity=1,system='US'){
  const n=Math.max(0,Number(quantity)||0)
  if(measure.treatment==='contextual'||measure.treatment==='disputed'||(measure.value==null&&measure.min==null)){
    return {text:system==='US'?measure.imperial:measure.metric,type:measure.treatment,numeric:false}
  }

  if(measure.min!=null&&measure.max!=null){
    const a=formatBase(measure.min*n,measure.base,system,measure.category)
    const b=formatBase(measure.max*n,measure.base,system,measure.category)
    return {text:`≈ ${a}–${b}`,type:'range',numeric:true}
  }

  return {
    text:`≈ ${formatBase(measure.value*n,measure.base,system,measure.category)}`,
    type:measure.treatment,
    numeric:true,
  }
}

export function conversionExplanation(measure){
  const relationship=(measure.relationships||[])[0]
  if(measure.treatment==='contextual'){
    return {title:'Contextual expression',body:measure.caveat||'This expression communicates relative distance or scale but was not a standardized unit with one defensible modern conversion.'}
  }
  if(measure.treatment==='disputed'){
    return {title:'Uncertain or disputed',body:measure.caveat||'Sources do not support one reliable modern value, so Scripture Measure does not assign false precision.'}
  }
  if(measure.treatment==='range'){
    return {title:'Estimated range',body:measure.caveat||'Historical reconstructions vary enough that a range is more responsible than a single modern value.'}
  }
  if(relationship){
    return {title:measure.treatment==='defined'?'Defined relationship':'Approximate reconstruction',body:`${measure.caveat||'The modern equivalent is reconstructed from historical evidence.'} Scripture also preserves this relationship: ${relationship}.`}
  }
  return {title:measure.treatment==='defined'?'Defined relationship':'Approximate reconstruction',body:measure.caveat||'The modern equivalent is a useful historical reconstruction rather than an exact modern standard.'}
}

export function displayPair(measure,quantity=1){
  return {
    US:convertMeasure(measure,quantity,'US').text,
    Metric:convertMeasure(measure,quantity,'Metric').text,
  }
}
