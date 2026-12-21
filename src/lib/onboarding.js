export const APP_VERSION='0.6.0'
export const NOTICE_VERSION='1'
export const GUIDE_VERSION='1'
export const CONTACT_URL='https://justathoughtblog.org/contact'
export const RELEASES_URL='https://github.com/jeffthomasiii/scripture-measure/releases'
export const NOTICE=[
 'Scripture Measure is an educational Bible study resource. Ancient standards varied by region, period and use; conversions are approximate reconstructions, not definitive measurements.',
 'Modern monetary estimates are illustrative metal-value or wage comparisons, not exact historical purchasing power, appraisals or financial advice.',
 'Scripture summaries and historical interpretations may be incomplete or contain errors. Consult Scripture, the cited references and independent scholarly resources.'
]
export const PRIVACY=[
 ['What stays on your device','This Android testing edition does not require an account. Favorites, recently viewed measures, display preferences, onboarding acknowledgment and cached metal quotes are stored locally. Scripture reference searches use the bundled study index. Study data is not sent to a Scripture Measure server.'],
 ['Online pricing','When a metal-based payment conversion is displayed, the app requests the selected metal’s USD price from Gold API (api.gold-api.com). The request includes the metal symbol and currency, not your conversion amount, Bible search or favorites. The provider may receive ordinary connection information, such as your IP address, and handle it under its own practices. Cached or dated references are used when live prices cannot be obtained.'],
 ['Feedback and external links','The report editor stays on your device. Copying a report writes the text you choose to your system clipboard; nothing is automatically submitted. If you open the Just a Thought contact form or another external link, that service may process connection information and any information you choose to submit. Feedback is used to review corrections and resolve issues. Avoid including private or sensitive information.'],
 ['Retention and control','Local app data remains until you clear it or remove the app, subject to Android device backup and restore behavior. You can clear Scripture Measure’s storage through Android Settings. Contact Just a Thought to ask about information you voluntarily submitted, including requests to correct or delete it.'],
 ['Changes and contact','This notice describes the Android personal-testing edition as of December 20, 2026. It will be updated as app features or data practices change. Questions can be sent through the Just a Thought contact page.']
]
export const TERMS=[
 ['Purpose and testing status','Scripture Measure is provided for personal Bible study and educational testing. This is a prerelease, not a certified scholarly reference, financial service or production release.'],
 ['Accuracy and independent verification','Historical conversion factors, reconstructed standards, passage summaries and monetary comparisons may be uncertain, incomplete or incorrect. Verify important conclusions independently. Current metal prices can change and cached quotes may be outdated.'],
 ['Use and feedback','Use the app lawfully and respect the rights of others. Reports and corrections are voluntary; provide only information you are comfortable sharing and have permission to share. Follow the terms of any external service you choose to use.'],
 ['Availability and changes','Features, data and testing builds may change or become unavailable. Keep independent copies of important study notes; a debug update or uninstall may remove locally saved data.'],
 ['Contact','Questions about these testing terms or the accuracy of the content can be sent through the Just a Thought contact page. These terms are effective December 20, 2026 for this testing edition.']
]
export const GUIDE_STEPS=[
 {id:'length',title:'Understand biblical measurements',reference:'Genesis 6:15',amount:'300 cubits',value:'≈ 450 ft',description:'Convert the length of Noah’s ark into a familiar modern measurement using the standard cubit estimate.',target:{view:'converter',conversion:{measureId:'length.cubit.standard',quantity:300,usage:'length',reference:'Genesis 6:15'}}},
 {id:'payment',title:'Distinguish weight from payment',reference:'Genesis 23:16',amount:'400 shekels of silver',value:'≈ 4.56 kg of silver',description:'A shekel can describe a weight or payment. Payment mode separates the modern metal value from the significance of Abraham’s purchase.',target:{view:'converter',conversion:{measureId:'weight.shekel',quantity:400,usage:'payment',metal:'Silver',reference:'Genesis 23:16'}}},
 {id:'scripture',title:'Explore Scripture in context',reference:'Matthew 20:2',amount:'1 denarius',value:'About one day’s wage',description:'Search an indexed passage to explore the units and historical significance. Study summaries are not full Bible translations.',target:{view:'scripture',reference:'Matthew 20:2'}},
 {id:'saved',title:'Keep your study references',reference:'Saved',amount:'Favorites & history',value:'Return to your measures',description:'Bookmark measurements from the Measures tab and revisit recently viewed measures from History.',target:{view:'saved'}}
]
export const REPORT_TYPES=['Measurement or conversion','Historical or Scripture context','App bug or usability','Other suggestion']
export function startupStage(notice,guide){
 return notice!==NOTICE_VERSION?'notice':guide!==GUIDE_VERSION?'intro':null
}
export function makeReport({type,reference,details,source}){
 return ['Scripture Measure feedback — Android v'+APP_VERSION,'Category: '+type,'Measure / passage / screen: '+(reference.trim()||'Not specified'),'Details: '+details.trim(),'Reference or supporting source: '+(source.trim()||'Not provided')].join('\n')
}
