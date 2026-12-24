import { Link, useRouterState } from '@tanstack/react-router';
import { Suspense, useCallback, useEffect, useState, type ReactNode } from 'react';
import { Compass, Map, Trophy, Code2, ChevronRight, Sparkles, LogOut, Menu, X, Heart, Zap } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useCompleteLesson, useLearner, useLearnerData } from '@/hooks/use-learner';
import { AuthDialog } from './auth-dialog';
import { ProfileDialog } from './profile-dialog';
import { Mascot } from './mascot';
export type Player = {id:string;name:string;avatar:string;completed:number[]};
export const guest:Player={id:'',name:'Aventureiro',avatar:'neto',completed:[]};
export type CompleteLesson = (lessonId:number)=>Promise<void>;
type ShellContent = (player:Player,completeLesson:CompleteLesson)=>ReactNode;
export function Shell({children}:{children:ShellContent}) {
 const {user,ready}=useLearner();
 return <Suspense fallback={<div className="loading-screen">Carregando sua aventura…</div>}>{user?<MemberShell id={user.id} ready={ready}>{children}</MemberShell>:<GuestShell ready={ready}>{children}</GuestShell>}</Suspense>;
}
function MemberShell({id,ready,children}:{id:string;ready:boolean;children:ShellContent}){const data=useLearnerData(id);const player={...data,id};const completion=useCompleteLesson(id);const completeLesson=useCallback((lessonId:number)=>completion.mutateAsync(lessonId),[completion.mutateAsync]);return <ShellFrame player={player} ready={ready} completeLesson={completeLesson}>{children}</ShellFrame>;}
function GuestShell({ready,children}:{ready:boolean;children:ShellContent}) {
 const [completed,setCompleted]=useState<number[]>([]);
 useEffect(()=>{const saved=sessionStorage.getItem('aprendeacodar:guest-progress');if(saved){const parsed:unknown=JSON.parse(saved);if(!Array.isArray(parsed)||!parsed.every(id=>Number.isInteger(id)&&id>0))throw new Error('O progresso local da aventura está inválido.');setCompleted(parsed);}},[]);
 const completeLesson=useCallback(async(lessonId:number)=>{const updated=[...new Set([...completed,lessonId])].sort((a,b)=>a-b);sessionStorage.setItem('aprendeacodar:guest-progress',JSON.stringify(updated));setCompleted(updated);},[completed]);
 return <ShellFrame player={{...guest,completed}} ready={ready} completeLesson={completeLesson}>{children}</ShellFrame>;
}
function ShellFrame({player,ready,completeLesson,children}:{player:Player;ready:boolean;completeLesson:CompleteLesson;children:ShellContent}) {
 const [auth,setAuth]=useState<'signup'|'login'|null>(null);const [profile,setProfile]=useState(false);const [menu,setMenu]=useState(false);const client=useQueryClient();
 const path=useRouterState({select:state=>state.location.pathname});
 const nav=[{to:'/aprender' as const,label:'Visão geral',icon:Compass},{to:'/trilha' as const,label:'Minha jornada',icon:Map},{to:'/conquistas' as const,label:'Conquistas',icon:Trophy},{to:'/laboratorio' as const,label:'Laboratório',icon:Code2}];
 return <div className="app-layout" data-testid={ready?'app-ready':'app-loading'}><button className="mobile-menu" aria-label="Abrir menu" onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button><aside className={`sidebar ${menu?'sidebar-open':''}`}><Link to="/" className="brand"><span className="brand-mark">&lt;/&gt;</span><span>Aprende<span className="brand-accent">a</span>Codar<span className="brand-dot">_</span></span></Link><div className="sidebar-rule"/><div className="nav-label">SEU UNIVERSO</div><nav>{nav.map(item=><Link key={item.to} to={item.to} className={`nav-item ${path===item.to?'active':''}`} onClick={()=>setMenu(false)}><item.icon size={18}/>{item.label}{path===item.to&&<span className="nav-active-dot"/>}</Link>)}</nav><div className="sidebar-rule"/><div className="nav-label">SUAS TRILHAS</div><Link to="/trilha" className="language-nav"><span className="js-small">JS</span>JavaScript<span className="tiny-dot"/></Link><div className="future-nav"><span>TS</span>TypeScript<small>EM BREVE</small></div><div className="future-nav"><span>Py</span>Python<small>EM BREVE</small></div><div className="sidebar-mentor"><Mascot className="sidebar-mentor-mascot" alt="Neto, seu companheiro de aventura"/><div><strong>Um passo de cada vez.</strong><p>Todo grande dev começou com um primeiro código.</p><span>— Neto, seu guia</span></div></div><div className="sidebar-bottom"><span className="online-dot"/> MODO APRENDIZADO <span>v0.1</span></div></aside><div className="main-column"><header className="topbar"><div className="breadcrumb">Seu universo <ChevronRight size={14}/><span>{nav.find(n=>n.to===path)?.label??'Sala de aula'}</span></div><div className="topbar-right"><span className="xp-counter"><Zap size={16}/>{player.completed.length*100} XP</span>{player.id?<><button className="profile-trigger" onClick={()=>setProfile(true)}><Avatar avatar={player.avatar}/><span>{player.name}</span></button><button className="icon-button" aria-label="Sair da conta" onClick={async()=>{await supabase.auth.signOut();client.clear();}}><LogOut size={17}/></button></>:<><button className="login-link" onClick={()=>setAuth('login')}>Entrar</button><button className="small-primary" onClick={()=>setAuth('signup')}>Criar conta <ChevronRight size={14}/></button></>}</div></header><main className="page-content">{children(player,completeLesson)}</main><footer className="footer"><Link to="/" className="footer-brand">&lt;/&gt; AprendeaCodar</Link><span>Feito com <Heart size={12}/> e muitas linhas de código.</span><span>Uma fase de cada vez. <Sparkles size={12}/></span></footer></div>{auth&&<AuthDialog key={auth} initial={auth} open onOpenChange={open=>!open&&setAuth(null)}/>}<ProfileDialog open={profile} onOpenChange={setProfile} player={player}/></div>;
}
export function Avatar({avatar}:{avatar:string}){return avatar==='neto'?<Mascot className="avatar" alt="Avatar Neto"/>:<span className="avatar-emoji">{avatar==='robot'?'🤖':'🧙'}</span>;}
