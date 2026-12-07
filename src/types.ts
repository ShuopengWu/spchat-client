export type Uid = string;
export interface LoginResp { access_token: string; token_type: 'bearer'; username: string }
export interface RefreshResp { access_token: string; token_type: 'bearer' }
export interface UserBrief { uid: Uid; username: string; email: string }
export interface UserProfile extends UserBrief { gender: 'male'|'female'|'other'|null; birthday: string|null; location: string|null; bio: string|null; avatar_color: string; updated_date: string }
export interface ChatMessage { id:number; from_uid:Uid; to_uid:Uid; content:string; created_date:string }
export interface MessagePage { prev_cursor:number|null; next_cursor:number|null; data:ChatMessage[] }
export interface GroupMessage { id:number; group_id:number; send_uid:Uid; type:'text'|'system'; content:string; created_date:string }
export interface Group { id:number; name:string; description:string; owner:Uid; members:Uid[]|null; avatar_color:string; created_date:string; last:GroupMessage|null }
export interface WsServerMsg { is_success:boolean; type?:string; detail?:string; user_uid?:Uid; id?:number; from_uid?:Uid; to_uid?:Uid; send_uid?:Uid; group_id?:number; message_type?:'text'|'system'; content?:string; created_date?:string; req_id?:string|null }
