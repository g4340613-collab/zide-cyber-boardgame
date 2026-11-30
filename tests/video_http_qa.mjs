import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createChatServer} from '../server/chat_server.mjs';

const {server}=createChatServer();
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base=`http://127.0.0.1:${server.address().port}`;
let checks=0;
try {
  for(const mode of ['game1','game2']) {
    const bytes=await readFile(new URL(`../build/web/tutorial_media/${mode}.mp4`,import.meta.url));
    const url=`${base}/tutorial_media/${mode}.mp4`;
    const full=await fetch(url);
    assert.equal(full.status,200);assert.equal(full.headers.get('content-type'),'video/mp4');
    assert.deepEqual(Buffer.from(await full.arrayBuffer()),bytes);checks++;
    const head=await fetch(url,{method:'HEAD'});
    assert.equal(head.headers.get('content-length'),String(bytes.length));assert.equal((await head.arrayBuffer()).byteLength,0);checks++;
    for(const [range,start,end] of [['bytes=10-19',10,20],['bytes=-16',bytes.length-16,bytes.length],['bytes=20-',20,bytes.length]]) {
      const response=await fetch(url,{headers:{Range:range}});
      assert.equal(response.status,206);
      assert.equal(response.headers.get('content-range'),`bytes ${start}-${end-1}/${bytes.length}`);
      assert.deepEqual(Buffer.from(await response.arrayBuffer()),bytes.subarray(start,end));checks++;
    }
    for(const range of ['bytes=999999999-','bytes=20-10','bytes=-0','bytes=0-2,5-8','bytes=NaN-']) {
      const response=await fetch(url,{headers:{Range:range}});assert.equal(response.status,416);await response.arrayBuffer();checks++;
    }
  }
  console.log(`VIDEO_HTTP_QA ${checks} checks; failures=0`);
} finally {await new Promise(resolve=>server.close(resolve));}
