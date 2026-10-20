// Sandbox-only command parser and mission rules. Nothing here touches the host or network.
import type { Mission } from './game-data';
export function resolvePath(cwd:string,path:string) { const parts=(path.startsWith('/')?path:cwd+'/'+path).split('/'); const normalized:string[]=[]; for(const part of parts) { if(part==='..') normalized.pop(); else if(part && part!=='.') normalized.push(part); } return '/'+normalized.join('/'); }
export function runCommand(command:string,cwd:string,files:Record<string,string>): {output:string;cwd:string} {
 const tokens=command.trim().match(/"[^"]*"|'[^']*'|\S+/g)?.map(s=>s.replace(/^['"]|['"]$/g,''))??[];
 const [cmd,...args]=tokens; const result=(output:string,next=cwd)=>({output,cwd:next});
 if(!cmd) return result('');
 if(/[;|`]|\$\(/.test(command)) return result('Shell operators are disabled. Use one supported command at a time.');
 if(cmd==='help') return result('help · ls [-a] [path] · cd [path] · pwd · cat <file> · grep <text> <file> · curl [-I] https://lab.local/<path> · clear\nAll commands operate only inside this training sandbox.');
 if(cmd==='pwd') return result(cwd);
 if(cmd==='clear') return result('__CLEAR__');
 if(cmd==='cd') { const path=resolvePath(cwd,args[0]??'/home/analyst'); return Object.keys(files).some(f=>f.startsWith(path==='/'?'/':path+'/'))?result('',path):result('cd: directory not found'); }
  if(cmd==='ls') { const show=args.includes('-a'); const path=resolvePath(cwd,args.find(a=>a!=='-a')??'.'); const prefix=path==='/'?'/':path+'/'; const entries=[...new Set(Object.keys(files).filter(f=>f.startsWith(prefix)).map(f=>f.slice(prefix.length).split('/')[0]??''))].filter(e=>show||!e.startsWith('.')); return result(entries.join('    ')||'(empty or directory not found)'); }
 if(cmd==='cat') return result(files[resolvePath(cwd,args[0]??'')]??'cat: file not found');
  if(cmd==='grep') { const [pattern,path]=args; if(pattern===undefined||path===undefined) return result('Usage: grep <text> <file>'); const text=files[resolvePath(cwd,path)]; return result(text===undefined?'grep: file not found':text.split('\n').filter(line=>line.includes(pattern)).join('\n')||'(no matches)'); }
 if(cmd==='curl') { const raw=args.find(a=>!a.startsWith('-')); try { const url=new URL(raw??''); if(url.origin!=='https://lab.local'||url.username||url.password) return result('Only https://lab.local is allowed. External network access is disabled.'); const path=url.pathname==='/'?'index':url.pathname.slice(1); return result(files['/web/'+path]??'HTTP/1.1 404 Not Found'); } catch { return result('Usage: curl [-I] https://lab.local/<path>'); } }
 return result(`${cmd}: command not supported. Type help.`);
}
export function applyAction(mission:Mission,completed:string[],id:string) { const action=mission.actions.find(a=>a.id===id); if(!action) return {completed,message:'Unknown action.',penalty:0}; if(completed.includes(id)) return {completed,message:'This action has already been completed.',penalty:0}; if(action.unsafe) return {completed,message:action.effect,penalty:15}; if(action.requires?.some(required=>!completed.includes(required))) return {completed,message:'Not yet: complete the preceding objective before taking this action.',penalty:5}; return {completed:[...completed,id],message:action.effect,penalty:0}; }
