import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
// Exercise the real dialog and bridge with a minimal DOM and controlled API responses.
class Element {
 constructor(tag){this.tag=tag;this.children=[];this.listeners={};this.parent=null;this.classList={add(){}};this.value='';this.disabled=false;}
 append(...items){for(const n of items){this.children.push(n);n.parent=this;}}
 setAttribute(k,v){this[k]=v;}
 addEventListener(k,fn){this.listeners[k]=fn;}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this);this.parent=null;}
 get isConnected(){return this===body || !!this.parent?.isConnected;}
 focus(){} select(){}
}
const body=new Element('body');const walk=(n,p)=>p(n)?n:n.children.map(c=>walk(c,p)).find(Boolean);
const events=[],updates=[];let response={data:{id:'user-a',nickname:'新玩家',nickname_confirmed:true}};
const client={from(table){assert.equal(table,'profiles');return {update(data){updates.push({data});return {eq(field,id){Object.assign(updates.at(-1),{field,id});return {select(){return {single:async()=>typeof response==='function'?response():response};}};}};}};}};
const context=vm.createContext({window:{},document:{body,createElement:tag=>new Element(tag),getElementById:id=>walk(body,n=>n.id===id)},sessionStorage:{getItem:()=>null},Chat:{configure(){},authenticate(){},overlay(){},logout(){}},console,URL,URLSearchParams,location:{href:'http://127.0.0.1:8061/index.html'},clientMock:client,events});
let source=await readFile(new URL('../web/cloud.js',import.meta.url),'utf8');source=source.replace(/^import .*;\n/gm,'').replace(/initialize\(\)\.catch[^\n]+/,'');
vm.runInContext(source+`\nclient=clientMock;currentUser={id:'user-a'};profile={nickname:'原玩家',nickname_confirmed:true};state={status:'authenticated',development:false};callback=s=>events.push(JSON.parse(s));`,context);
const run=s=>vm.runInContext(s,context);const open=()=>run('window.ZideCloud.request("rename","{}")');
const input=()=>walk(body,n=>n.tag==='input');const form=()=>walk(body,n=>n.tag==='form');const submit=()=>form().listeners.submit({preventDefault(){}});
open();assert.equal(input().value,'原玩家');
input().value='   ';await submit();assert.equal(updates.length,0);
input().value='字'.repeat(25);await submit();assert.equal(updates.length,0);
let prevented=false;input().listeners.keydown({key:'Enter',isComposing:true,preventDefault(){prevented=true;}});assert(prevented);
input().value='  新玩家  ';await submit();assert.equal(updates[0].data.nickname,'新玩家');assert.equal(updates[0].id,'user-a');assert.equal(events.at(-1).nickname,'新玩家');assert(!body.children.length);
open();assert.equal(input().value,'新玩家');walk(body,n=>n.textContent==='取消').listeners.click();assert(!body.children.length);assert.equal(updates.length,1);
open();response={error:Error('offline')};input().value='失敗';await submit();assert(walk(body,n=>n.id==='nickname-error').textContent.includes('未儲存'));assert.equal(events.at(-1).status,'overlay_open');assert(!walk(body,n=>n.type==='submit').disabled);
response={data:{id:'user-a',nickname:'重試成功',nickname_confirmed:true}};await submit();assert.equal(events.at(-1).nickname,'重試成功');
open();let complete;response=()=>new Promise(r=>complete=r);input().value='延遲';const first=submit();await submit();const count=updates.length;run('epoch++;currentUser=null;closeOverlay()');complete({data:{nickname:'延遲'}});await first;assert.equal(updates.length,count);assert.notEqual(events.at(-1).nickname,'延遲');
console.log('NICKNAME UI PASS: existing value, validation, IME, current-user update, success, cancel, failure/retry, duplicate submit and stale account response');
