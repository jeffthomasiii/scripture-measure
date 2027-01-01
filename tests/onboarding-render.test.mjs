import assert from 'node:assert/strict'
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {createServer} from 'vite'
const vite=await createServer({server:{middlewareMode:true},appType:'custom'})
try{
 const {WelcomeNotice,GuidedAppTour,PolicyPage,FeedbackPage,ReleaseNotes}=await vite.ssrLoadModule('/src/native-guide.jsx')
 const render=(C,props={})=>renderToStaticMarkup(React.createElement(C,props))
 const welcome=render(WelcomeNotice)
 assert.match(welcome,/Welcome to Scripture Measure/)
 assert.match(welcome,/I understand/)
 assert.match(welcome,/Privacy policy/)
 assert.match(welcome,/Testing terms of use/)
 const tour=render(GuidedAppTour,{step:0,onStep:()=>{},onFinish:()=>{}})
 assert.match(tour,/Convert a biblical measure/)
 assert.match(tour,/1 of 5/)
 assert.match(tour,/Skip/)
 assert.match(tour,/Next/)
 assert.match(render(GuidedAppTour,{step:0,onStep:()=>{},onFinish:()=>{},replay:true}),/Close/)
 const feedback=render(FeedbackPage)
 assert.match(feedback,/Measurement or conversion/)
 assert.match(feedback,/Supporting reference/)
 assert.match(feedback,/Copy report/)
 assert.match(feedback,/Nothing is sent automatically/)
 assert.match(render(PolicyPage,{kind:'privacy'}),/Gold API/)
 assert.match(render(PolicyPage,{kind:'terms'}),/Independent|independent/)
 assert.match(render(ReleaseNotes),/Android v0\.6\.1/)
 console.log('Onboarding and feedback screen rendering tests passed.')
}finally{await vite.close()}
