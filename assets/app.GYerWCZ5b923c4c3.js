//  Merci-Michel [R]
//  https://www.merci-michel.com/
//  Build 20241119-115628

import{w as a,o as s,a as o,c as t,b as e,d as i,e as n,r,u as c,F as l,f as u,g as m,h as p,i as d}from"./vendor.DMZA_AWxb923c4c3.js";const y={class:"ui"};p({component:{__name:"App",setup:p=>(a((()=>{o.$parent.classList.toggle("is-joystick-visible",!!o.$store.isJoystickVisible)})),s((()=>{o.$audio.bgm.play("PAD_2")})),(a,s)=>{const o=m("NiceRouterView"),p=m("WebGL");return u(),t(l,null,[e("main",y,[i(o)]),i(p),(u(),n(r(c(null))))],64)})},router:{historyMode:d,routerReadyOnInit:!0},plugins:[],preload:async()=>{var a;o.$umami={track:(null==(a=window.umami)?void 0:a.track)||(()=>{})}},init:async()=>{},controls:{guard:a=>(!(a&&("m"===a.type[0]||"t"===a.type[1]))||a.target===o.$webgl.container)&&o.$store.canControl,touch:{preventZoom:!0,canSecondaryClick:!0}}});
