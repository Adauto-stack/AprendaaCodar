import { parse, type Node } from "acorn";
import { simple } from "acorn-walk";
export type SandboxStorageState = {
  localStorage: Record<string, string>;
  sessionStorage: Record<string, string>;
};
/** Insert a time guard in loops and functions for accidental runaway DOM code. */
export function instrumentCode(code: string) {
  const ast = parse(code, { ecmaVersion: "latest", allowAwaitOutsideFunction: true });
  const edits: { at: number; text: string }[] = [];
  const guard = (node: Node & { body?: Node }) => {
    if (node.body?.type === "BlockStatement")
      edits.push({ at: node.body.start + 1, text: "__guard();" });
    else if (node.body && node.type !== "ArrowFunctionExpression") {
      edits.push({ at: node.body.start, text: "{__guard();" });
      edits.push({ at: node.body.end, text: "}" });
    }
  };
  simple(ast, {
    ForStatement: guard,
    ForInStatement: guard,
    ForOfStatement: guard,
    WhileStatement: guard,
    DoWhileStatement: guard,
    FunctionDeclaration: guard,
    FunctionExpression: guard,
    ArrowFunctionExpression: guard,
  });
  return edits
    .sort((a, b) => b.at - a.at)
    .reduce((result, e) => result.slice(0, e.at) + e.text + result.slice(e.at), code);
}
export function sandboxDocument(
  code: string,
  runId: string,
  dom: boolean,
  storageState: SandboxStorageState = { localStorage: {}, sessionStorage: {} },
  pageFiles: { html: string; css: string } = { html: "", css: "" },
) {
  const guarded = dom ? instrumentCode(code) : code;
  const program = guarded;
  const payload = JSON.stringify({ program, runId, dom, storageState, pageFiles }).replace(
    /</g,
    "\\u003c",
  );
  return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob: data:; worker-src blob:; connect-src data:; style-src 'unsafe-inline'; img-src data:"><style>body{font-family:system-ui;padding:20px;color:#29223f;background:#faf8ff}button{padding:10px 16px;border:1px solid #c9bde8;border-radius:6px}</style></head><body><div id="__preview-root"></div><script>
const config=${payload};
const lines=[];
const format=(value)=>typeof value==='string'?value:typeof value==='object'?JSON.stringify(value):String(value);
const send=(error,storageState,complete=true)=>parent.postMessage({type:'code-result',runId:config.runId,lines,error:error||null,storageState,complete},'*');
if(config.dom){
 const root=document.getElementById('__preview-root');
 root.innerHTML=config.pageFiles.html;
 const pageStyle=document.createElement('style');
 pageStyle.textContent=config.pageFiles.css;
 document.head.append(pageStyle);
 const guardClock={startedAt:Date.now()};
 const executionGuard=()=>{if(Date.now()-guardClock.startedAt>800)throw new Error('Tempo limite: revise sua repetição.');};
 const runGuardedCallback=(callback,receiver,args)=>{
  const previous=guardClock.startedAt;
  guardClock.startedAt=Date.now();
  let result;
  try{result=typeof callback==='function'?callback.apply(receiver,args):callback.handleEvent.apply(callback,args);}
 catch(error){guardClock.startedAt=previous;send(error instanceof Error?error.message:String(error),{localStorage:local.snapshot(),sessionStorage:session.snapshot()},false);throw error;}
 if(result&&typeof result.then==='function')return result.finally(()=>{guardClock.startedAt=previous;send(null,{localStorage:local.snapshot(),sessionStorage:session.snapshot()},false);});
  guardClock.startedAt=previous;
 send(null,{localStorage:local.snapshot(),sessionStorage:session.snapshot()},false);
  return result;
 };
 const guardedListeners=new WeakMap();
 const wrapListener=listener=>{
  if(!listener||(typeof listener!=='function'&&typeof listener!=='object'))return listener;
  let wrapped=guardedListeners.get(listener);
  if(!wrapped){wrapped=function(event){return runGuardedCallback(listener,this,[event]);};guardedListeners.set(listener,wrapped);}
  return wrapped;
 };
 const nativeAddEventListener=EventTarget.prototype.addEventListener;
 const nativeRemoveEventListener=EventTarget.prototype.removeEventListener;
 EventTarget.prototype.addEventListener=function(type,listener,options){return nativeAddEventListener.call(this,type,wrapListener(listener),options);};
 EventTarget.prototype.removeEventListener=function(type,listener,options){return nativeRemoveEventListener.call(this,type,wrapListener(listener),options);};
 const memoryStorage=(initial)=>{const values=new Map(Object.entries(initial||{}));return {get length(){return values.size;},key:index=>[...values.keys()][index]??null,getItem:key=>values.has(String(key))?values.get(String(key)):null,setItem:(key,value)=>{values.set(String(key),String(value));},removeItem:key=>{values.delete(String(key));},clear:()=>{values.clear();},snapshot:()=>Object.fromEntries(values)};};
 const local=memoryStorage(config.storageState.localStorage);
 const session=memoryStorage(config.storageState.sessionStorage);
 const output=(...args)=>{if(lines.length>=200)throw new Error('Limite de saída atingido.');lines.push(args.map(format).join(' '));send(null,{localStorage:local.snapshot(),sessionStorage:session.snapshot()},false);};
 const scopedConsole={log:output,info:output,warn:output,error:output};
 const activeTimers=new Map();
 let timerError=null;
 const trackedSetTimeout=(callback,delay=0,...args)=>{const id=window.setTimeout(()=>{try{runGuardedCallback(callback,window,args);}catch(error){timerError=error;}finally{activeTimers.delete(id);}},delay);activeTimers.set(id,'timeout');return id;};
 const trackedSetInterval=(callback,delay=0,...args)=>{const id=window.setInterval(()=>{try{runGuardedCallback(callback,window,args);}catch(error){timerError=error;window.clearInterval(id);activeTimers.delete(id);}},delay);activeTimers.set(id,'interval');return id;};
 const trackedClearTimeout=id=>{window.clearTimeout(id);activeTimers.delete(id);};
 const trackedClearInterval=id=>{window.clearInterval(id);activeTimers.delete(id);};
 const settleTimers=async()=>{const deadline=Date.now()+1500;while(activeTimers.size&&Date.now()<deadline)await new Promise(resolve=>window.setTimeout(resolve,10));if(activeTimers.size){activeTimers.forEach((kind,id)=>kind==='interval'?window.clearInterval(id):window.clearTimeout(id));activeTimers.clear();throw new Error('A atividade assíncrona excedeu o limite de execução.');}await Promise.resolve();if(timerError)throw timerError;};
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 new AsyncFunction('console','localStorage','sessionStorage','setTimeout','clearTimeout','setInterval','clearInterval','__guard',config.program)(scopedConsole,local,session,trackedSetTimeout,trackedClearTimeout,trackedSetInterval,trackedClearInterval,executionGuard).then(settleTimers).then(()=>send(null,{localStorage:local.snapshot(),sessionStorage:session.snapshot()})).catch(error=>send(error.message,{localStorage:local.snapshot(),sessionStorage:session.snapshot()}));
}else{
 const workerSource='const lines=[];const format='+format.toString()+';const output=(...args)=>{if(lines.length>=200)throw new Error("Limite de saída atingido.");lines.push(args.map(format).join(" "));};onmessage=async(event)=>{try{const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;await new AsyncFunction("console",event.data)({log:output,info:output,warn:output,error:output});postMessage({lines});}catch(error){postMessage({lines,error:error.message});}};';
 const url=URL.createObjectURL(new Blob([workerSource],{type:'text/javascript'}));
 const worker=new Worker(url);worker.onmessage=event=>{lines.push(...event.data.lines);send(event.data.error);worker.terminate();URL.revokeObjectURL(url);};worker.onerror=()=>{send('Não foi possível executar o código.');worker.terminate();};worker.postMessage(config.program);
}
</scr${"ipt"}></body></html>`;
}
