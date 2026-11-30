import { messageText } from '../shared/chat_text.js';
export class ChatState {
  constructor(){this.room=null;this.open=false;this.visible=true;this.channel='all';this.mic='off';this.listen='off';this.sound=false;this.reset();}
  reset(){this.logs={all:[],team:[]};this.drafts={all:'',team:''};this.unread={all:0,team:0};this.bottom={all:true,team:true};this.failures={all:null,team:null};this.errors={all:'',team:''};this.cursor=0;this.channel='all';}
  setRoom(room){
    const old=this.room;
    if(!old||old.id!==room.id||old.match!==room.match)this.reset();
    else if(old.me.scope!==room.me.scope){
      // A scope can only be replaced by trusted membership operations; never reuse old drafts/retries.
      this.logs.team=[];this.drafts.team='';this.unread.team=0;this.failures={all:null,team:null};this.errors.team='';this.bottom.team=true;
    }
    if(room.mode==='game2'&&room.me.team&&(!old||old.me.team!==room.me.team||old.match!==room.match))this.channel='team';
    if(!room.me.team||room.mode==='game1')this.channel='all';
    if(old?.mode!==room.mode){this.mic='off';this.listen='off';}
    this.room=room;
  }
  leave(){this.room=null;this.reset();this.mic='off';this.listen='off';}
  select(channel){if(channel==='team'&&(!this.room?.me.team||this.room.mode!=='game2'))return false;this.channel=channel;this.bottom[channel]=true;this.unread[channel]=0;return true;}
  receive(message){
    if(!this.room||!['all','team'].includes(message.channel)||message.channel==='team'&&!this.room.me.team)return false;
    const list=this.logs[message.channel];if(list.some(m=>m.id===message.id))return false;
    list.push(message);list.sort((a,b)=>a.seq-b.seq);if(list.length>200)list.splice(0,list.length-200);
    if(message.sender!==this.room.me.id && !(this.open&&this.visible&&this.channel===message.channel&&this.bottom[message.channel]))this.unread[message.channel]=Math.min(200,this.unread[message.channel]+1);
    return true;
  }
  packet(id){if(!this.room)throw new Error('請先加入房間');return {id,text:messageText(this.drafts[this.channel]),channel:this.channel,scope:this.room.me.scope,match:this.room.match};}
  current(roomId,packet){return this.room?.id===roomId&&this.room.match===packet.match&&this.room.me.scope===packet.scope;}
}
export function shouldSend(event,composing){return event.key==='Enter'&&!event.shiftKey&&!event.isComposing&&!composing&&event.keyCode!==229;}
