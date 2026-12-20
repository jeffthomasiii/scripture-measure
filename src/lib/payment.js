// Context-specific monetary interpretations. Mass is not purchasing power.
export const sources={
 talent:'https://www.biblegateway.com/passage/?search=Matthew+18%3A24&version=NET',
 lepton:'https://www.biblegateway.com/passage/?search=Mark+12%3A42-44&version=NET',
 weights:'https://www.americanbible.org/engage/bible-resources/articles/weights-and-measures-in-ancient-israel/',
 prices:'https://www.lbma.org.uk/prices-and-data/precious-metal-prices',
 mina:'https://www.biblegateway.com/passage/?search=Luke+19%3A13&version=NET',
}
const example=(reference,quantity,metal,description)=>({reference,quantity,metal,description})
export const paymentUnits={
 'money.denarius':{paymentOnly:true,standards:[{name:'Roman denarius (wage comparison)',wageDays:1,era:'Roman'}],examples:[{...example('Matthew 20:2',1,null,'An agreed daily wage for vineyard labor in the parable.'),era:'Roman'},{...example('Matthew 18:28',100,null,'A fellow servant owed one hundred denarii.'),era:'Roman'}]},
 'money.lepton':{paymentOnly:true,standards:[{name:'Lepton (approx. 1/128 denarius)',wageDays:1/128,era:'Roman'}],examples:[{...example('Mark 12:42',2,null,'The widow placed two small coins in the offering.'),era:'Roman'}]},
 'weight.gerah':{standards:[{name:'Hebrew gerah',grams:.57}],examples:[example('Exodus 30:13',10,'Silver','The census contribution was half a shekel, defined as ten gerahs.')]},
 'weight.beka':{standards:[{name:'Hebrew half-shekel',grams:5.7}],examples:[example('Exodus 38:26',1,'Silver','Each eligible person contributed one beka toward the sanctuary.')]},
 'weight.pim':{standards:[{name:'Hebrew pim',grams:7.6}],examples:[example('1 Samuel 13:21',1,'Silver','A pim is associated with the charge for sharpening agricultural implements; translations differ.')]},
 'weight.shekel':{standards:[{name:'Hebrew shekel (working estimate)',grams:11.4}],examples:[example('Genesis 23:16',400,'Silver','Abraham bought the burial property at Machpelah.'),example('Jeremiah 32:9',17,'Silver','Jeremiah purchased a field at Anathoth.'),example('2 Samuel 24:24',50,'Silver','David bought the threshing floor and oxen.')]},
 'weight.mina':{standards:[{name:'Hebrew maneh',grams:570,era:'Hebrew'},{name:'Greek monetary mina',wageDays:100,era:'Greek'}],examples:[{...example('Luke 19:13',1,null,'In the parable, each servant receives a mina; approximately 100 denarii, or about 100 workdays.'),era:'Greek'}]},
 'weight.talent':{standards:[{name:'Hebrew talent (working estimate)',grams:34200,era:'Hebrew'},{name:'New Testament talent (monetary)',wageDays:6000,era:'Greek'}],examples:[{...example('1 Kings 10:10',120,'Gold','The queen of Sheba presented Solomon with gold.'),era:'Hebrew'},{...example('Matthew 25:15',5,null,'A servant receives five talents in the parable.'),era:'Greek'},{...example('Matthew 18:24',10000,null,'The parable depicts an immense debt of ten thousand talents.'),era:'Greek'}]},
}
export const usageOptions=m=>paymentUnits[m.id]?.paymentOnly?['Payment']:paymentUnits[m.id]?['Weight','Payment']:['Measurement']
export const TROY_OUNCE_GRAMS=31.1034768
export function validNumber(value){return value!=null&&String(value).trim()!==''&&Number.isFinite(Number(value))&&Number(value)>=0}
export function paymentEstimate(standard,quantity,quote,wage){
 if(!standard||!validNumber(quantity))return {}
 const n=Number(quantity)
 const grams=standard.grams==null?null:n*standard.grams
 const troyOunces=grams==null?null:grams/TROY_OUNCE_GRAMS
 const days=standard.wageDays==null?null:n*standard.wageDays
 return {grams,troyOunces,days,metalValue:troyOunces!=null&&validNumber(quote)?troyOunces*Number(quote):null,wageValue:days!=null&&validNumber(wage)?days*Number(wage):null}
}
export function examplesFor(unit,standard,metal){return (unit?.examples||[]).filter(e=>(!e.era||e.era===standard?.era)&&(!e.metal||e.metal===metal))}
