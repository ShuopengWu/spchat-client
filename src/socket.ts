import { wsUrl } from './api';
import type { WsServerMsg, Uid } from './types';
type Handler=(m:WsServerMsg)=>void;
export class ChatSocket {
 private ws:WebSocket|null=null; private timer:number|undefined; private retry=1000; private stopped=false; private token=''; private handler:Handler; private readyResolve:(uid:Uid)=>void=()=>{};
 ready:Promise<Uid>;
 constructor(handler:Handler){this.handler=handler;this.ready=new Promise(r=>this.readyResolve=r);}
 connect(token:string){this.token=token;this.stopped=false;this.open();}
 private open(){if(this.stopped)return;const ws=new WebSocket(wsUrl());this.ws=ws;ws.onopen=()=>{ws.send(JSON.stringify({token:this.token}));this.timer=window.setInterval(()=>{if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify({type:'ping'}));},30000);};ws.onmessage=e=>{const m=JSON.parse(e.data) as WsServerMsg;if(m.is_success&&m.type==='refresh_token'&&m.user_uid){this.retry=1000;this.readyResolve(m.user_uid);}this.handler(m);};ws.onclose=()=>{if(this.timer)clearInterval(this.timer);if(!this.stopped){const delay=this.retry;this.retry=Math.min(this.retry*2,30000);window.setTimeout(()=>this.open(),delay);}};}
 send(data:Record<string,unknown>){if(this.ws?.readyState===WebSocket.OPEN)this.ws.send(JSON.stringify(data));else throw new Error('WebSocket is not connected');}
 updateToken(token:string){this.token=token;if(this.ws?.readyState===WebSocket.OPEN)this.send({type:'refresh-token',token});}
 close(){this.stopped=true;if(this.timer)clearInterval(this.timer);this.ws?.close(1000,'logout');this.ws=null;}
}
