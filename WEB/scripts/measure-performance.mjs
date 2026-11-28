import { chromium } from '@playwright/test';
import fs from 'node:fs';
const name=process.argv[2]||'measurement';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const page=await browser.newPage({viewport:{width:1280,height:664}});
const cdp=await page.context().newCDPSession(page);
await cdp.send('Emulation.setCPUThrottlingRate',{rate:Number(process.env.CPU_RATE||4)});
await page.goto('http://127.0.0.1:4202/home');
await page.waitForTimeout(1200);
await page.evaluate(()=>{window.metrics={frames:[],tasks:[],polls:0};const original=navigator.getGamepads.bind(navigator);navigator.getGamepads=()=>{window.metrics.polls++;return original();};new PerformanceObserver(list=>window.metrics.tasks.push(...list.getEntries().map(e=>e.duration))).observe({type:'longtask',buffered:false});let last=performance.now();const frame=now=>{window.metrics.frames.push(now-last);last=now;window.measureFrame=requestAnimationFrame(frame);};window.measureFrame=requestAnimationFrame(frame);});
await page.waitForTimeout(1500);
const idlePolls=await page.evaluate(()=>window.metrics.polls);
for(let i=0;i<16;i++){await page.keyboard.press('ArrowRight');await page.waitForTimeout(120);}
await page.waitForTimeout(500);
const result=await page.evaluate(()=>{cancelAnimationFrame(window.measureFrame);const m=window.metrics;const frames=m.frames.slice(2).sort((a,b)=>a-b);return {frames:frames.length,p95FrameMs:frames[Math.floor(frames.length*.95)],framesOver50ms:frames.filter(x=>x>50).length,longTasks:m.tasks.length,longTaskTotalMs:m.tasks.reduce((a,b)=>a+b,0),backgroundLayers:document.querySelectorAll('.scene').length};});
result.idleGamepadPollsIn1500ms=idlePolls;
fs.mkdirSync('artifacts/qa',{recursive:true});fs.writeFileSync(`artifacts/qa/performance-${name}.json`,JSON.stringify(result,null,2));
await page.goto('http://127.0.0.1:4202/home');await page.waitForTimeout(700);await page.screenshot({path:`artifacts/qa/reference-${name}.png`});
console.log(JSON.stringify(result));await browser.close();
