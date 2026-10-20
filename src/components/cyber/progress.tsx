import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';
import type { User } from '@supabase/supabase-js';
type Progress = {mission_id:string;score:number;completed_at:string};
type ProgressContext = {records:Progress[];user:User|null;notice:string;save:(id:string,score:number)=>Promise<void>;signIn:()=>Promise<void>;signInWithPassword:(email:string,password:string)=>Promise<string|null>;isAdmin:boolean;signOut:()=>Promise<void>};
const Context=createContext<ProgressContext>({records:[],user:null,notice:'',save:async()=>{},signIn:async()=>{},signInWithPassword:async()=>null,isAdmin:false,signOut:async()=>{}});
export function ProgressProvider({children}:{children:ReactNode}) {
 const [records,setRecords]=useState<Progress[]>([]); const [user,setUser]=useState<User|null>(null); const [notice,setNotice]=useState(''); const [isAdmin,setIsAdmin]=useState(false);
 useEffect(()=>{ if(!user){setIsAdmin(false);return;} supabase.from('user_roles').select('role').eq('user_id',user.id).eq('role','admin').then(({data})=>setIsAdmin(!!data?.length)); },[user]);
 useEffect(()=>{ let active=true; supabase.auth.getSession().then(({data})=>{if(active)setUser(data.session?.user??null);}); const {data}=supabase.auth.onAuthStateChange((_event,session)=>setUser(session?.user??null)); return()=>{active=false;data.subscription.unsubscribe();}; },[]);
 useEffect(()=>{ if(!user) return; let active=true; const sync=async()=>{const {data,error}=await supabase.from('training_progress').select('mission_id,score,completed_at'); if(!active)return; if(error){setNotice('Saved progress could not be loaded. Your current session still works.');return;} setRecords(previous=>{const merged=new Map((data??[]).map(row=>[row.mission_id,row])); for(const row of previous) { const old=merged.get(row.mission_id); if(!old||row.score>old.score) merged.set(row.mission_id,row); } return [...merged.values()];}); }; sync(); return()=>{active=false;}; },[user]);
 async function save(id:string,score:number) { const current=records.find(r=>r.mission_id===id); const row={mission_id:id,score:Math.max(score,current?.score??0),completed_at:new Date().toISOString()}; setRecords(previous=>[...previous.filter(r=>r.mission_id!==id),row]); if(!user){setNotice('Progress kept for this visit. Sign in with Google to save it across visits.');return;} const {error}=await supabase.from('training_progress').upsert({...row,user_id:user.id}); setNotice(error?'Could not save progress. Your result is kept for this visit.':'Progress saved.'); }
 async function signIn(){ sessionStorage.setItem('ca-after-signin','1'); const result=await lovable.auth.signInWithOAuth('google',{redirect_uri:window.location.origin}); if(result.error)setNotice('Google sign-in could not be completed. Try again.'); }
 async function signInWithPassword(email:string,password:string){ sessionStorage.setItem('ca-after-signin','1'); const {error}=await supabase.auth.signInWithPassword({email,password}); if(error){sessionStorage.removeItem('ca-after-signin');return error.message;} return null; }
 async function signOut(){await supabase.auth.signOut();setUser(null);setRecords([]);setNotice('Signed out.');}
 return <Context.Provider value={{records,user,notice,save,signIn,signInWithPassword,isAdmin,signOut}}>{children}</Context.Provider>;
}
export const useProgress=()=>useContext(Context);
