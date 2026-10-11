import { Network, Fingerprint, ShieldAlert, Code2, Clock, ArrowUpRight, Check } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import type { Mission } from '@/lib/game-data';
import { useProgress } from './progress';
const icons={network:Network,account:Fingerprint,ransomware:ShieldAlert,web:Code2};
export function MissionCard({mission}:{mission:Mission}) { const {records}=useProgress(); const completed=records.some(r=>r.mission_id===mission.id); const Icon=icons[mission.id as keyof typeof icons]??Network; return <article className="mission-card"><div className={`mission-visual ${mission.id}`}><Icon/><span className="visual-tag">{mission.id==='network'?'192.168.1.0 / 24':mission.id==='account'?'IDENTITY VERIFIED':mission.id==='ransomware'?'CONTAIN · RECOVER':'< secure_by_design />'}</span></div><span className="level-badge">{completed?'Completed':'Beginner friendly'}</span><h3>{mission.category}</h3><p>{mission.description}</p><div className="mission-footer"><span><Clock size={11}/>{mission.minutes} min <span className="ml-1">· 100 XP</span></span><Button asChild variant={completed?'lime':'round'} size="icon" aria-label={`Start ${mission.category}`}><Link to="/simulations/$id" params={{id:mission.id}}>{completed?<Check size={14}/>:<ArrowUpRight size={14}/>}</Link></Button></div></article>; }
