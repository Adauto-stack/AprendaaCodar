import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { queryOptions, useSuspenseQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
export function useLearner() {
 const [user,setUser] = useState<User|null>(null);
 const [ready,setReady] = useState(false);
 useEffect(() => {
  let live = true;
  const refresh = () => { void supabase.auth.getUser().then(({data}) => { if(live) {setUser(data.user);setReady(true);} }); };
  const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,session) => { if(!session) {setUser(null);setReady(true);} else queueMicrotask(refresh); });
  refresh();
  return () => {live=false;subscription.unsubscribe();};
 },[]);
 return {user,ready};
}
export function learnerOptions(id:string) { return queryOptions({queryKey:['learner',id],queryFn:async()=> {
 const [profile,progress] = await Promise.all([supabase.from('profiles').select('display_name,avatar').eq('id',id).single(),supabase.from('lesson_completions').select('lesson_id').eq('user_id',id).order('lesson_id').limit(97)]);
 if(profile.error || progress.error) throw new Error('Não foi possível carregar seu progresso. Tente novamente.');
 return {name:profile.data.display_name,avatar:profile.data.avatar,completed:progress.data.map(row=>row.lesson_id)};
 }}); }
export function useLearnerData(id:string) {return useSuspenseQuery(learnerOptions(id)).data;}
export function useCompleteLesson(id:string) {const client=useQueryClient();return useMutation({mutationFn:async(lessonId:number)=> { const {error}=await supabase.rpc('complete_lesson',{p_lesson_id:lessonId});if(error)throw new Error(error.message);},onSuccess:async()=>{await client.invalidateQueries({queryKey:['learner',id]});}});}
