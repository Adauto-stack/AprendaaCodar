import { Link } from '@tanstack/react-router';
import { ArrowRight, ChevronRight, LockKeyhole, Flame, Trophy, BookOpen, Code2, Check, Flag, Sparkles } from 'lucide-react';
import { levels, levelProgress, totalLessons, canOpenLesson, lessons, megaProject } from '@/lib/learning';
import { Shell, type Player } from './shell';
import { Mascot } from './mascot';
import { usePublicImage } from '@/hooks/use-public-image';
const shortTitles=['Fundamentos','Controle de fluxo','Funções','Arrays e objetos','JavaScript moderno','Orientação a objetos','JavaScript no mundo real','Assincronismo'];
export function Dashboard({view='home'}:{view?:'home'|'journey'|'achievements'}){return <Shell>{player=>view==='achievements'?<Achievements player={player}/>:<><Journey player={player} expanded={view==='journey'}/><MegaProjectCard player={player}/></>}</Shell>;}
function Journey({player,expanded}:{player:Player;expanded:boolean}){
 const next=lessons.find(l=>!player.completed.includes(l.id));
 const sceneUrl=usePublicImage('/programando.svg','image/png');
 const completedIds=new Set(player.completed.filter(id=>id>=1&&id<=totalLessons));
 const completedCount=completedIds.size;
 const totalProgress=Math.round(completedCount/totalLessons*100);
 const completedLevels=levels.filter(level=>levelProgress(level.id,player.completed).done===level.lessons.length).length;
 return <>
  <div className="page-intro">
   <div>
    <span className="eyebrow">{expanded?'MAPA COMPLETO DA AVENTURA':'SUA AVENTURA DE JAVASCRIPT'}</span>
    <h1 className="page-title">{expanded?'Sua jornada de aprendizado':`Olá, ${player.name}!`} <span className="wave">✦</span></h1>
    <p className="page-subtitle">{expanded?'Explore os níveis, acompanhe seu progresso e continue de onde parou.':'Seu próximo passo está no mapa. Escolha uma fase e continue aprendendo.'}</p>
   </div>
   <div className="player-badge"><span>PROGRESSO TOTAL</span><strong>{totalProgress}%</strong></div>
  </div>
  {!expanded&&<section className="hero-panel">
   <div className="hero-copy">
    <div className="hero-tag"><span/>JAVASCRIPT · DO ZERO AO AVANÇADO</div>
    <h2>Uma fase de cada vez.<br/><em>Você consegue!</em></h2>
    <p>Aprenda com teoria, exemplos práticos e desafios. Cada nível termina com um projeto para colocar suas ideias em ação.</p>
    {next?<Link className="arcade-button" to="/aula/$id" params={{id:String(next.id)}}>{completedIds.has(next.id)?'Revisar fase':'Começar a aprender'}<ArrowRight size={16}/></Link>:<span className="arcade-button">Jornada concluída <Check size={16}/></span>}
    <div className="hero-meta"><span><BookOpen size={13}/>{totalLessons} fases</span><span><Trophy size={13}/>8 níveis</span></div>
   </div>
   <div className="hero-world">
    {sceneUrl?<img src={sceneUrl} alt="Mundo pixel art da aventura de codar"/>:<PixelScene kind={0}/>}
    <span className="hero-star star-one">✦</span><span className="hero-star star-two">✧</span>
    <span className="world-label"><Sparkles size={12}/>MUNDO PIXEL ART · AVENTURA DE CODAR</span>
   </div>
  </section>}
  <div className="stat-row">
   <div><span className="stat-icon purple"><Flag size={18}/></span><div><strong>{completedLevels}<small>/ 8</small></strong><span>Níveis concluídos</span></div></div>
   <div><span className="stat-icon gold"><BookOpen size={18}/></span><div><strong>{completedCount}<small> / {totalLessons}</small></strong><span>Fases concluídas</span></div></div>
   <div><span className="stat-icon mint"><Flame size={18}/></span><div><strong>{completedCount*100}<small> XP</small></strong><span>Experiência conquistada</span></div></div>
   <div className="stat-motivation"><Sparkles size={19}/><div><strong>Um passo de cada vez.</strong><br/>Todo grande dev começou com seu primeiro código.</div></div>
  </div>
  <div className="section-heading">
   <div><span className="eyebrow">SUA TRILHA DE APRENDIZADO</span><h2>{expanded?'Todos os níveis':'Explore os níveis'}<Sparkles className="pixel-spark" size={17}/></h2><p>Conclua as fases em ordem para desbloquear a próxima missão.</p></div>
   <span className="language-pill"><Code2 size={15}/>JavaScript<Check size={14}/></span>
  </div>
  <div className="journey-summary">
   <span><span className="online-dot"/>TRILHA PRINCIPAL <span className="summary-line"/> JAVASCRIPT</span>
   <span>{completedCount} DE {totalLessons} FASES CONCLUÍDAS</span>
  </div>
  <div className="levels-grid">
   {levels.map((level,index)=>{
    const progress=levelProgress(level.id,player.completed);
    const done=progress.done===progress.total;
    const target=level.lessons.find(lesson=>!completedIds.has(lesson.id))??level.lessons.at(-1);
    const locked=!target||!canOpenLesson(target.id,player.completed);
    const percent=progress.total?Math.round(progress.done/progress.total*100):0;
    return <article className={`level-card ${locked?'locked':''}`} key={level.id}>
     <div className="level-art">
      <PixelScene kind={level.id}/>
      <span className="level-number">NÍVEL {String(level.id).padStart(2,'0')}</span>
      <span className={`level-state ${!locked?'available':''}`}>{done?'CONCLUÍDO':locked?<><LockKeyhole size={10}/>BLOQUEADO</>:'DISPONÍVEL'}</span>
     </div>
     <div className="level-body">
      <span className="level-difficulty">{level.difficulty}</span>
      <h3>{shortTitles[index]??level.title}</h3>
      <p>{level.title}</p>
      <div className="level-info"><span><BookOpen size={12}/>{level.lessons.length} fases</span><span><Trophy size={12}/>{progress.done}/{progress.total}</span></div>
      <div className="progress-track" role="progressbar" aria-label={`Progresso do nível ${level.id}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><span style={{width:`${percent}%`}}/></div>
      <div className="level-bottom">
       <span>{percent}% concluído</span>
       {locked||!target?<span className="lock-caption"><LockKeyhole size={12}/>Bloqueado</span>:<Link to="/aula/$id" params={{id:String(target.id)}}>{done?'Revisar nível':progress.done?'Continuar':'Começar'}<ChevronRight size={13}/></Link>}
      </div>
      {expanded&&<ul className="topic-list">{level.lessons.map(lesson=>{
       const isComplete=completedIds.has(lesson.id);
       const isAvailable=isComplete||canOpenLesson(lesson.id,player.completed);
       const content=<><span>{String(lesson.number).padStart(2,'0')}</span>{lesson.title}{isComplete?<Check size={13}/>:isAvailable?<ChevronRight size={13}/>:<LockKeyhole size={12}/>}</>;
       return <li key={lesson.id}>{isAvailable?<Link to="/aula/$id" params={{id:String(lesson.id)}}>{content}</Link>:<div aria-disabled="true">{content}</div>}</li>;
      })}</ul>}
     </div>
    </article>;
   })}
   <article className="future-card">
    <div className="future-code"><span>TS</span><Sparkles size={20}/></div>
    <span className="eyebrow">PRÓXIMA TRILHA · EM BREVE</span>
    <h3>TypeScript</h3>
    <p>Depois de dominar JavaScript, avance para tipos, interfaces e novas formas de organizar seus projetos.</p>
    <div className="future-tags"><span>tipos</span><i/><span>interfaces</span><i/><span>generics</span></div>
   </article>
  </div>
  <section className="mentor-banner">
   <Mascot className="mentor-banner-mascot" alt="Neto, seu guia na jornada"/>
   <div><span className="eyebrow">DICA DO NETO</span><h3>Aprender programação é uma aventura.</h3><p>Leia a teoria, experimente o exemplo e tente resolver o desafio com suas próprias ideias. Se travar, abra a dica da fase.</p></div>
   <Sparkles className="mentor-spark"/>
  </section>
 </>;
}
function MegaProjectCard({player}:{player:Player}){
 const available=canOpenLesson(megaProject.id,player.completed);
 const completed=player.completed.includes(megaProject.id);
 const completedLevels=levels.filter(level=>levelProgress(level.id,player.completed).done===level.lessons.length).length;
 return <section className={`mega-project-card ${available?'available':''}`}>
  <div><span className="eyebrow">{completed?'JORNADA CONCLUÍDA':'MISSÃO FINAL · OITO NÍVEIS'}</span><h2>Academia Interativa de Aprendizagem</h2><p>Reúna os conceitos da trilha em um projeto completo. {available?'Você já pode começar.':`Progresso: ${completedLevels}/8 níveis concluídos. Complete cada nível e seu mini-projeto para desbloquear esta missão.`}</p></div>
  {available?<Link className="arcade-button" to="/aula/$id" params={{id:String(megaProject.id)}}>{completed?'Revisar mega projeto':'Iniciar mega projeto'}<ArrowRight size={16}/></Link>:<span className="lock-caption"><LockKeyhole size={14}/>Bloqueado</span>}
 </section>;
}
export function PixelScene({kind}:{kind:number}){return <svg className="pixel-scene" viewBox="0 0 300 145" aria-hidden="true" shapeRendering="crispEdges"><rect className="scene-sky" width="300" height="145"/><g className="scene-stars"><rect x="35" y="30" width="3" height="3"/><rect x="245" y="23" width="3" height="3"/><rect x="210" y="45" width="2" height="2"/><path d="M72 17h4v4h4v4h-4v4h-4v-4h-4v-4h4z"/></g><g className="scene-cloud"><path d="M15 50h15v-9h20v9h12v9H15zM220 70h10v-8h20v-10h16v10h10v8h12v9h-68z"/></g><path className="scene-far" d="M0 110h15V95h15V80h20V65h20v15h15v20h15v20h20v-15h15V85h20V72h20v13h15v20h25V90h20V75h20v15h20v20h25v35H0z"/><path className="scene-hill" d="M0 126h30v-12h20v-10h15v-9h20v9h15v10h20v12h25v-10h25v-12h20v-10h20v10h20v12h15v10h35v19H0z"/>{kind%3===0?<g><path className="scene-trunk" d="M50 80h13v48H50z"/><path className="scene-tree" d="M30 40h50v10h10v30H80v10H30V80H20V50h10z"/><path className="scene-tree-light" d="M35 45h25v10H35zM25 55h20v15H25z"/><g className="scene-block"><path d="M185 52h28v28h-28zM218 52h28v28h-28z"/></g><text className="scene-question" x="223" y="73">?</text></g>:kind%3===1?<g className="scene-castle"><path d="M120 52h14V40h14v12h14V40h14v12h14V40h14v62h-84z"/><path className="scene-window" d="M153 73h19v29h-19zM129 60h8v12h-8zM182 60h8v12h-8z"/><path className="scene-flag" d="M163 19h3v26h-3zM166 19h22v12h-22z"/></g>:<g className="scene-crystal"><path d="M147 40h15v10h10v25h-10v15h-15V80h-10V55h10z"/><path className="scene-crystal-light" d="M149 43h9v30h-9z"/><rect x="123" y="102" width="58" height="8"/><rect x="134" y="94" width="36" height="8"/></g>}<rect className="scene-ground-top" x="0" y="127" width="300" height="7"/><path className="scene-ground" d="M0 134h300v11H0z"/><path className="scene-grass" d="M0 127h12v12h-6v-6H0zM25 127h12v12h-6v-6h-6zM50 127h12v12h-6v-6h-6zM75 127h12v12h-6v-6h-6zM100 127h12v12h-6v-6h-6zM125 127h12v12h-6v-6h-6zM150 127h12v12h-6v-6h-6zM175 127h12v12h-6v-6h-6zM200 127h12v12h-6v-6h-6zM225 127h12v12h-6v-6h-6zM250 127h12v12h-6v-6h-6zM275 127h12v12h-6v-6h-6z"/></svg>;}
function Achievements({player}:{player:Player}){return <><div className="eyebrow">SEU INVENTÁRIO DE VITÓRIAS</div><h1 className="page-title">Pequenos passos. Grandes conquistas.</h1><p className="page-subtitle">Cada fase vencida conta uma parte da sua história.</p><div className="achievements-grid">{[{title:'Hello, World!',detail:'Conclua sua primeira fase.',done:player.completed.includes(1)},...levels.map(l=>({title:`Mestre do nível ${l.id}`,detail:l.title,done:levelProgress(l.id,player.completed).done===l.lessons.length}))].map((item,index)=><article key={item.title} className={`achievement-card ${item.done?'earned':''}`}><div className="trophy-pixel">{index===0?<Code2 size={40}/>:<Trophy size={40}/>}</div><span className="eyebrow">{item.done?'CONQUISTADO':'A DESBLOQUEAR'}</span><h3>{item.title}</h3><p>{item.detail}</p>{item.done?<Check size={18}/>:<LockKeyhole size={18}/>}</article>)}</div></>;}
