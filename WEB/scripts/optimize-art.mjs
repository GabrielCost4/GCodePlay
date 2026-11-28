// Encode the generated artwork as WebP without changing its composition.
import { chromium } from '@playwright/test';
import fs from 'node:fs';
const [source,destination]=process.argv.slice(2);
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const page=await browser.newPage();
const input=fs.readFileSync(source);
const result=await page.evaluate(async(data)=>{
 const image=new Image();image.src='data:image/png;base64,'+data;await image.decode();
 const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
 canvas.getContext('2d').drawImage(image,0,0);
 return canvas.toDataURL('image/webp',.87).split(',')[1];
},input.toString('base64'));
fs.writeFileSync(destination,Buffer.from(result,'base64'));
console.log(`${source}: ${input.length} bytes → ${destination}: ${fs.statSync(destination).size} bytes`);
await browser.close();
