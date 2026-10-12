import {createFileRoute,Link} from '@tanstack/react-router';
import {Terminal,ArrowUpRight,CheckCircle2} from 'lucide-react';
import {challenges} from '@/lib/game-data';
import {Button} from '@/components/ui/button';
import {pageHead} from '@/lib/metadata';
import {useProgress} from '@/components/cyber/progress';
export const Route=createFileRoute('/arena/')({head:()=>pageHead('Ethical Hacking Arena','Solve six beginner cybersecurity challenges in a safe virtual terminal.'),component:Arena});
function Arena(){const {records}=useProgress();return <main className="workspace"><div className="workspace-header"><div><span className="eyebrow"><Terminal size={12}/>ETHICAL HACKING ARENA</span><h1>Think like a hacker. Act like a hero.</h1><p>Find the clues, connect the dots, capture the flag.</p></div></div><div className="challenge-list">{challenges.map((c,i)=>{const done=records.some(r=>r.mission_id===c.id);return <article key={c.id} className="challenge-card"><div className="panel-top"><span className="text-primary font-display text-2xl">0{i+1}</span>{done?<CheckCircle2 className="text-success"/>:<Terminal className="text-muted-foreground"/>}</div><span className="level-badge">{c.topic}</span><h2>{c.title}</h2><p>{c.description}</p><Button asChild variant={done?'secondary':'lime'} className="mt-4 w-full"><Link to="/arena/$id" params={{id:c.id}}>{done?'Play again':'Start challenge'}<ArrowUpRight/></Link></Button></article>;})}</div></main>;}
