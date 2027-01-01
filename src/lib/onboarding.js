export const APP_VERSION='0.6.1'
export const NOTICE_VERSION='1'
export const GUIDE_VERSION='2'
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
 {id:'convert',title:'Convert a biblical measure',kicker:'Convert',description:'Enter an amount and choose a biblical unit. Scripture Measure shows a responsible modern equivalent while keeping uncertainty visible.',selector:'.native-converter .modern-fields',target:{view:'converter',conversion:{measureId:'length.cubit.standard',quantity:300,usage:'length',reference:'Genesis 6:15'}}},
 {id:'measures',title:'Browse the measurement library',kicker:'Measures',description:'Use the category controls to explore length, capacity, weight, distance and contextual expressions, then open any measure for deeper study.',selector:'.measures-page .category-filters',target:{view:'measures'}},
 {id:'scripture',title:'Find measurements in Scripture',kicker:'Scripture',description:'Search an indexed passage to see which biblical measurements occur there and move directly into their historical context or conversion.',selector:'.scripture-explorer .scripture-search',target:{view:'scripture',reference:'Genesis 6:15'}},
 {id:'saved',title:'Return to what you studied',kicker:'Saved',description:'Favorites keep important measurements close, while History helps you retrace measurements you recently explored.',selector:'.saved-page .saved-tabs',target:{view:'saved'}},
 {id:'more',title:'Adjust Scripture Measure',kicker:'More',description:'More is where you can change appearance, measurement defaults and Bible translation, review policies, report corrections and replay this tour.',selector:'[data-tour-anchor="more-settings"] .more-item',target:{view:'settings'}}
]
export const REPORT_TYPES=['Measurement or conversion','Historical or Scripture context','App bug or usability','Other suggestion']
export function startupStage(notice,guide){
 return notice!==NOTICE_VERSION?'notice':guide!==GUIDE_VERSION?'intro':null
}
export function makeReport({type,reference,details,source}){
 return ['Scripture Measure feedback — Android v'+APP_VERSION,'Category: '+type,'Measure / passage / screen: '+(reference.trim()||'Not specified'),'Details: '+details.trim(),'Reference or supporting source: '+(source.trim()||'Not provided')].join('\n')
}
