// Browser audio-render-thread probe, no microphone or user audio recording.
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const baseline=process.argv.includes('--baseline');
const browser=await chromium.launch({channel:'chrome',headless:false,args:['--enable-unsafe-swiftshader','--disable-blink-features=AutomationControlled']});
const page=await browser.newPage({viewport:{width:1200,height:645}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
await page.addInitScript(()=>{
 const NativeContext=window.AudioContext;
 window.AudioContext=class extends NativeContext {constructor(options){super({...options,sinkId:{type:'none'}});window.probeContext=this;}};
 const connect=AudioNode.prototype.connect;
 window.audioProbe={sources:0,worklets:[],results:[],taps:[]};
 const start=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(...args){window.audioProbe.sources++;return start.apply(this,args);};
 const attached=new WeakSet();
 AudioNode.prototype.connect=function(...args){
  const result=connect.apply(this,args);
  if(args[0] instanceof AudioDestinationNode&&!attached.has(this)){
   attached.add(this);const source=this,ctx=this.context;
   const code=`class Probe extends AudioWorkletProcessor {
    constructor(){super();this.frames=0;this.zero=0;this.longest=0;this.peak=0;this.port.onmessage=()=>{this.frames=0;this.zero=0;this.longest=0;this.peak=0;};}
    process(inputs){const input=inputs[0];if(!input?.length)return true;for(let i=0;i<input[0].length;i++){let peak=0;for(const c of input)peak=Math.max(peak,Math.abs(c[i]));this.peak=Math.max(this.peak,peak);this.zero=peak<0.00001?this.zero+1:0;this.longest=Math.max(this.longest,this.zero);this.frames++;}
    if(this.frames%4096===0)this.port.postMessage({seconds:this.frames/sampleRate,maxSilenceMs:1000*this.longest/sampleRate,peak:this.peak});return true;}}
    registerProcessor('zide-audio-probe',Probe);`;
   const url=URL.createObjectURL(new Blob([code],{type:'application/javascript'}));
   ctx.audioWorklet.addModule(url).then(()=>{
    URL.revokeObjectURL(url);const tap=new AudioWorkletNode(ctx,'zide-audio-probe');
    const slot=window.audioProbe.results.length;window.audioProbe.results.push(null);
    tap.port.onmessage=e=>window.audioProbe.results[slot]=e.data;
    connect.call(source,tap);connect.call(tap,ctx.destination);window.audioProbe.taps.push(tap);
   });
  }
  return result;
 };
});
try{
 await page.goto(process.env.GAME_URL||'http://127.0.0.1:8061/index.html',{waitUntil:'domcontentloaded',timeout:60000});
 await page.locator('#loading').waitFor({state:'hidden',timeout:180000});
 await page.waitForTimeout(1500);
 await page.mouse.click(245,496);
 await page.evaluate(()=>window.probeContext?.resume());
 await page.waitForTimeout(1800);
 if(!await page.evaluate(()=>window.audioProbe.results.some(r=>r?.peak>0.001))) await page.mouse.click(945,610);
 await page.waitForFunction(()=>window.audioProbe.results.some(r=>r?.peak>0.001),null,{timeout:15000});
 await page.waitForTimeout(3500);
 await page.evaluate(()=>{for(const tap of window.audioProbe.taps)tap.port.postMessage('reset');});
 await page.waitForTimeout(1000);
 await page.evaluate(()=>{const end=performance.now()+1200;while(performance.now()<end){};});
 await page.waitForTimeout(2500);
 const result=await page.evaluate(()=>({sources:window.audioProbe.sources,measurements:window.audioProbe.results}));
 if(!baseline){
  await page.mouse.click(945,610);
  await page.waitForTimeout(1500);
  await page.evaluate(()=>{for(const tap of window.audioProbe.taps)tap.port.postMessage('reset');});
  await page.waitForTimeout(500);
  result.mutedPeak=await page.evaluate(()=>Math.max(...window.audioProbe.results.map(r=>r?.peak||0)));
  await page.mouse.click(245,264);
  await page.getByRole('button',{name:'建立房間',exact:true}).click();
  await page.getByRole('button',{name:'準備入座',exact:true}).click();
  await page.getByRole('button',{name:'開始並補入 4 位機器人',exact:true}).click();
  await page.waitForTimeout(700);
  await page.evaluate(()=>{for(const tap of window.audioProbe.taps)tap.port.postMessage('reset');});
  const draw=page.waitForResponse(r=>r.url().endsWith('/draw'));
  await page.mouse.click(370,280);await draw;
  await page.waitForTimeout(1200);
  result.cardCueWhileMusicMuted=await page.evaluate(()=>Math.max(...window.audioProbe.results.map(r=>r?.peak||0)));
  await page.mouse.click(600,490);
  await page.waitForTimeout(600);
  await page.evaluate(()=>{for(const tap of window.audioProbe.taps)tap.port.postMessage('reset');});
  await page.mouse.click(945,610);
  await page.waitForTimeout(900);
  result.resumedPeak=await page.evaluate(()=>Math.max(...window.audioProbe.results.map(r=>r?.peak||0)));
 }
 const report={baseline,...result,errors,output:'AudioContext silent sink and audio-render-thread probe',mainThreadStallMs:1200,physicalListening:false};
 await mkdir('qa/audio_20261106',{recursive:true});
 await writeFile(`qa/audio_20261106/${baseline?'before':'after'}_browser.json`,JSON.stringify(report,null,2));
 console.log(JSON.stringify(report));
 if(!baseline){
  const audible=result.measurements.filter(r=>r?.peak>0.001);
  if(errors.length||result.sources<1||!audible.length||audible.some(r=>r.maxSilenceMs>100||r.peak>=1))throw Error('Browser audio continuity or headroom check failed');
  if(result.mutedPeak>.00001||result.cardCueWhileMusicMuted<.0001||result.resumedPeak<.0001)throw Error('Music mute leaked into effects or resume failed');
 }
}catch(error){console.log(JSON.stringify({error:error.message,errors,progress:await page.locator('#progress').textContent().catch(()=>null),probe:await page.evaluate(()=>({state:window.probeContext?.state,time:window.probeContext?.currentTime,sources:window.audioProbe?.sources,results:window.audioProbe?.results}))}));await page.screenshot({path:'qa/audio_20261106/browser_failure.png'});throw error;}finally{await browser.close();}
