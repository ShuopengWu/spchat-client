import type { LoginResp, RefreshResp, UserBrief, UserProfile, ChatMessage, MessagePage, Group, GroupMessage } from './types';
const API = import.meta.env.VITE_API_BASE || '';
let accessToken: string | null = null;
let refreshPromise: Promise<string|null> | null = null;
let onUnauthorized: (()=>void) | null = null;
export const authState = { get token(){return accessToken;}, set token(v:string|null){accessToken=v;} };
export function setUnauthorizedHandler(fn:()=>void){onUnauthorized=fn;}
async function raw(path:string, init:RequestInit={}) {
  const headers = new Headers(init.headers);
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) headers.set('Content-Type','application/json');
  return fetch(API+path,{...init,headers,credentials:'include'});
}
async function refreshOnce():Promise<string|null>{
  if(refreshPromise) return refreshPromise;
  refreshPromise=(async()=>{
    const run=async()=>{const r=await fetch(API+'/api/auth/refresh',{method:'POST',credentials:'include'}); if(!r.ok) return null; const d=await r.json() as RefreshResp; accessToken=d.access_token; return accessToken;};
    try { if('locks' in navigator) return await navigator.locks.request('auth-refresh',run); return await run(); }
    finally { refreshPromise=null; }
  })();
  return refreshPromise;
}
export async function request<T>(path:string,init:RequestInit={}):Promise<T>{
  let r=await raw(path,init);
  if(r.status===401 && !path.match(/^\/api\/auth\/(login|register|refresh|reset)/)){
    const token=await refreshOnce();
    if(token){r=await raw(path,init);} else {accessToken=null; onUnauthorized?.();}
  }
  if(!r.ok){let message=`Request failed (${r.status})`; try{const e=await r.json();message=typeof e.detail==='string'?e.detail:message;}catch{} const err=new Error(message) as Error&{status:number};err.status=r.status;throw err;}
  if(r.status===204) return undefined as T;
  return r.json() as Promise<T>;
}
export const api={
 register:(v:{username:string;password:string;email:string})=>request<{uid:string}>('/api/auth/register',{method:'POST',body:JSON.stringify(v)}),
 login:(username:string,password:string)=>request<LoginResp>('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({username,password})}),
 refresh:refreshOnce,
 logout:()=>request<void>('/api/auth/logout',{method:'POST'}),
 reset:(v:{username:string;password:string;new_password:string})=>request<void>('/api/auth/reset',{method:'POST',body:JSON.stringify(v)}),
 me:()=>request<UserProfile>('/api/user/me/profile'),
 profile:(uid:string)=>request<UserProfile>(`/api/user/${encodeURIComponent(uid)}/profile`),
 updateProfile:(v:{username:string;gender:'male'|'female'|'other'|null;birthday:string|null;location:string|null;bio:string|null;avatarColor:string})=>request<UserProfile>('/api/user/me/profile',{method:'PUT',body:JSON.stringify(v)}),
 users:(q='')=>request<UserBrief[]>(`/api/chat/users?q=${encodeURIComponent(q)}`),
 messages:(uid:string,params:{cursor?:number;direction?:'prev'|'next';limit?:number}={})=>{const p=new URLSearchParams({with:uid,limit:String(params.limit??50)});if(params.cursor!==undefined)p.set('cursor',String(params.cursor));if(params.direction)p.set('direction',params.direction);return request<MessagePage>('/api/chat/message?'+p);},
 groups:()=>request<Group[]>('/api/group'),
 group:(id:number)=>request<Group>(`/api/group/${id}`),
 groupMessages:(id:number,afterId?:number,limit=100)=>{const p=new URLSearchParams({limit:String(limit)});if(afterId!==undefined)p.set('after_id',String(afterId));return request<GroupMessage[]>(`/api/group/${id}/message?${p}`);},
 createGroup:(v:{name:string;description:string;member:string[]})=>request<Group>('/api/group',{method:'POST',body:JSON.stringify(v)}),
 updateGroup:(id:number,v:{name?:string;description?:string})=>request<Group>(`/api/group/${id}`,{method:'PATCH',body:JSON.stringify(v)}),
 addMembers:(id:number,uids:string[])=>request<Group>(`/api/group/${id}/member`,{method:'POST',body:JSON.stringify({uids})}),
 leaveGroup:(id:number)=>request<Group|void>(`/api/group/${id}/member/me`,{method:'DELETE'}),
 deleteGroup:(id:number)=>request<void>(`/api/group/${id}`,{method:'DELETE'})
};
export const wsUrl=()=>{const base=API||location.origin;return base.replace(/^http/,'ws')+'/ws';};
