import { useEffect, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { queryOptions, useSuspenseQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { hasSessionExpiredForInactivity } from '@/lib/session-expiry';
import { totalLessons } from '@/lib/learning';

const lastActivityKey = (userId: string) => `aprendeacodar:last-active:${userId}`;

function readLastActivity(userId: string) {
 try {
  return localStorage.getItem(lastActivityKey(userId));
 } catch(error) {
  console.error('[Auth] Could not read the last-activity timestamp.',error);
  return null;
 }
}

function writeLastActivity(userId: string) {
 try {
  localStorage.setItem(lastActivityKey(userId),String(Date.now()));
 } catch(error) {
  console.error('[Auth] Could not save the last-activity timestamp.',error);
 }
}

function clearLastActivity(userId: string) {
 try {
  localStorage.removeItem(lastActivityKey(userId));
 } catch(error) {
  console.error('[Auth] Could not clear the last-activity timestamp.',error);
 }
}

export function useLearner() {
 const [user,setUser] = useState<User|null>(null);
 const [ready,setReady] = useState(false);
 const activeUserId = useRef<string|null>(null);
 useEffect(() => {
  let live = true;
  let expiredUserId: string|null = null;
  const rejectInactiveSession = (userId: string) => {
   expiredUserId = userId;
   activeUserId.current = null;
   clearLastActivity(userId);
   setUser(null);
   setReady(true);
   void supabase.auth.signOut().then(({error}) => {
    if(error) console.error('[Auth] Could not sign out an inactive session.',error);
   });
  };
  const inspectSession = (sessionUser: User, touch: boolean) => {
   if(expiredUserId===sessionUser.id) return;
   const lastActiveAt=readLastActivity(sessionUser.id);
   if(hasSessionExpiredForInactivity(lastActiveAt)) {
    rejectInactiveSession(sessionUser.id);
    return;
   }
   activeUserId.current=sessionUser.id;
   if(touch) writeLastActivity(sessionUser.id);
   setUser(sessionUser);
   setReady(true);
  };
  const refresh = () => {
   void supabase.auth.getUser().then(({data,error}) => {
    if(!live) return;
    if(error) console.error('[Auth] Could not restore the current session.',error);
    if(data.user) inspectSession(data.user,true);
    else {activeUserId.current=null;setUser(null);setReady(true);}
   });
  };
  const {data:{subscription}} = supabase.auth.onAuthStateChange((event,session) => {
   if(!live) return;
   if(!session) {
    if(event==='SIGNED_OUT'&&activeUserId.current) clearLastActivity(activeUserId.current);
    activeUserId.current=null;
    setUser(null);
    setReady(true);
    return;
   }
   if(event==='SIGNED_IN') expiredUserId=null;
   queueMicrotask(() => {
    if(live) inspectSession(session.user,event==='SIGNED_IN'||event==='INITIAL_SESSION');
   });
  });
  const recordActivity = () => {
   const userId=activeUserId.current;
   if(!userId) return;
   const lastActiveAt=readLastActivity(userId);
   if(hasSessionExpiredForInactivity(lastActiveAt)) {
    rejectInactiveSession(userId);
    return;
   }
   writeLastActivity(userId);
  };
  const handleVisibility = () => {
   if(document.visibilityState==='visible') recordActivity();
  };
  window.addEventListener('pointerdown',recordActivity,{passive:true});
  window.addEventListener('keydown',recordActivity);
  window.addEventListener('touchstart',recordActivity,{passive:true});
  document.addEventListener('visibilitychange',handleVisibility);
  refresh();
  return () => {
   live=false;
   subscription.unsubscribe();
   window.removeEventListener('pointerdown',recordActivity);
   window.removeEventListener('keydown',recordActivity);
   window.removeEventListener('touchstart',recordActivity);
   document.removeEventListener('visibilitychange',handleVisibility);
  };
 },[]);
 return {user,ready};
}
export function learnerOptions(id:string) { return queryOptions({queryKey:['learner',id],queryFn:async()=> {
 const [profile,progress] = await Promise.all([supabase.from('profiles').select('display_name,avatar').eq('id',id).single(),supabase.from('lesson_completions').select('lesson_id').eq('user_id',id).order('lesson_id').limit(totalLessons)]);
 if(profile.error || progress.error) throw new Error('Não foi possível carregar seu progresso. Tente novamente.');
 return {name:profile.data.display_name,avatar:profile.data.avatar,completed:progress.data.map(row=>row.lesson_id)};
 }}); }
export function useLearnerData(id:string) {return useSuspenseQuery(learnerOptions(id)).data;}
export function useCompleteLesson(id:string) {const client=useQueryClient();return useMutation({mutationFn:async(lessonId:number)=> { const {error}=await supabase.rpc('complete_lesson',{p_lesson_id:lessonId});if(error)throw new Error(error.message);},onSuccess:async()=>{await client.invalidateQueries({queryKey:['learner',id]});}});}
