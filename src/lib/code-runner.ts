import { parse } from 'acorn';
import { simple } from 'acorn-walk';
/** Insert a time guard in loops and functions for accidental runaway DOM code. */
export function instrumentCode(code:string) {
 const ast=parse(code,{ecmaVersion:'latest',allowAwaitOutsideFunction:true});
 const edits:{at:number;text:string}[]=[];
 const guard=(node:any)=> {if(node.body?.type==='BlockStatement')edits.push({at:node.body.start+1,text:'__guard();'});else if(node.body&&node.type!=='ArrowFunctionExpression'){edits.push({at:node.body.start,text:'{__guard();'});edits.push({at:node.body.end,text:'}'});}};
 simple(ast,{ForStatement:guard,ForInStatement:guard,ForOfStatement:guard,WhileStatement:guard,DoWhileStatement:guard,FunctionDeclaration:guard,FunctionExpression:guard,ArrowFunctionExpression:guard});
 return edits.sort((a,b)=>b.at-a.at).reduce((result,e)=>result.slice(0,e.at)+e.text+result.slice(e.at),code);
}
export function sandboxDocument(code:string,runId:string,dom:boolean) {
 const guarded=dom?instrumentCode(code):code;
 const program=`const __start=Date.now();function __guard(){if(Date.now()-__start>800)throw new Error("Tempo limite: revise sua repetição.");}\n${guarded}`;
 const payload=JSON.stringify({program,runId,dom}).replace(/</g,'\\u003c');
 return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:; connect-src data:; style-src 'unsafe-inline'; img-src data:"><style>body{font-family:system-ui;padding:20px;color:#29223f;background:#faf8ff}button{padding:10px 16px;border:1px solid #c9bde8;border-radius:6px}</style></head><body><script>
const config=${payload};
const lines=[];
const format=(value)=>typeof value==='string'?value:typeof value==='object'?JSON.stringify(value):String(value);
const send=(error)=>parent.postMessage({type:'code-result',runId:config.runId,lines,error:error||null},'*');
if(config.dom){
 const output=(...args)=>{if(lines.length>=200)throw new Error('Limite de saída atingido.');lines.push(args.map(format).join(' '));};
 const scopedConsole={log:output,info:output,warn:output,error:output};
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 new AsyncFunction('console',config.program)(scopedConsole).then(()=>send()).catch(error=>send(error.message));
}else{
 const workerSource='const lines=[];const format='+format.toString()+';const output=(...args)=>{if(lines.length>=200)throw new Error("Limite de saída atingido.");lines.push(args.map(format).join(" "));};onmessage=async(event)=>{try{const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;await new AsyncFunction("console",event.data)({log:output,info:output,warn:output,error:output});postMessage({lines});}catch(error){postMessage({lines,error:error.message});}};';
 const url=URL.createObjectURL(new Blob([workerSource],{type:'text/javascript'}));
 const worker=new Worker(url);worker.onmessage=event=>{lines.push(...event.data.lines);send(event.data.error);worker.terminate();URL.revokeObjectURL(url);};worker.onerror=()=>{send('Não foi possível executar o código.');worker.terminate();};worker.postMessage(config.program);
}
<\/script></body></html>`;
}
