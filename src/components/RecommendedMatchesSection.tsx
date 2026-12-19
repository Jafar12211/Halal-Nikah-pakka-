import React from 'react';
import { HeartHandshake, MapPin, GraduationCap, Briefcase, ChevronRight } from 'lucide-react';
import type { UserProfile, LanguageCode } from '../types/database';
import { getMutualMatches } from '../utils/mutualMatches';
interface Props { viewer:UserProfile|null; profiles:UserProfile[]; language:LanguageCode; onSelectProfile:(profile:UserProfile)=>void }
export const RecommendedMatchesSection:React.FC<Props>=({viewer,profiles,language,onSelectProfile})=>{
 const te=language==='te',matches=getMutualMatches(viewer,profiles);
 return <section className="rounded-2xl border border-emerald-200 bg-white p-4 mb-5 shadow-sm">
  <div className="flex items-center gap-2 mb-1"><HeartHandshake className="w-5 h-5 text-emerald-700"/><h2 className="font-bold text-base text-emerald-950">{te?'మీకు సరిపోయే సంబంధాలు':'Recommended Matches'}</h2></div>
  <p className="text-xs text-stone-500 mb-4">{te?'ఇద్దరి భాగస్వామి అభిరుచులను పోల్చి చూపించబడింది.':'Recommendations compare both profiles’ stated partner preferences.'}</p>
  {!viewer||viewer.approvalStatus!=='approved'||viewer.isVerified!==true?<p className="rounded-xl bg-amber-50 p-3 text-xs text-stone-600">{te?'మీ ప్రొఫైల్ ఆమోదం పొందిన తర్వాత కనిపిస్తాయి.':'Your profile must be approved before mutual recommendations can be shown.'}</p>:matches.length===0?<p className="rounded-xl bg-stone-50 p-3 text-xs text-stone-600">{te?'ప్రస్తుతం పరస్పరంగా సరిపోయే ఆమోదిత ప్రొఫైళ్లు లేవు.':'No approved profiles currently meet both sides’ age and marital-status preferences.'}</p>:<div className="space-y-3">{matches.map(({profile,score,reasons})=><article key={profile.id} className="rounded-xl border border-stone-200 p-3">
   <div className="flex justify-between gap-2"><div className="min-w-0"><h3 className="font-semibold text-sm text-stone-900 truncate">{profile.candidateName||'Verified member'}</h3><p className="text-xs text-stone-600 mt-0.5">{profile.age} yrs · {profile.height} · {profile.maritalStatus}</p></div><span className="shrink-0 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-emerald-800">{score}% match</span></div>
   <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 mt-2 text-[11px] text-stone-500"><span className="flex gap-1"><MapPin className="w-3 h-3"/>{profile.mandalCity}, {profile.district}</span><span className="flex gap-1"><GraduationCap className="w-3 h-3"/>{profile.education||'Education not specified'}</span><span className="flex gap-1"><Briefcase className="w-3 h-3"/>{profile.profession||'Profession not specified'}</span></div>
   <p className="mt-2 text-[11px] text-emerald-800">{reasons.slice(0,4).join(' · ')}</p><button onClick={()=>onSelectProfile(profile)} className="mt-3 w-full rounded-lg bg-emerald-800 px-3 py-2 text-xs font-semibold text-white flex items-center justify-center gap-1">{te?'ప్రొఫైల్ చూడండి':'View Profile'} <ChevronRight className="w-3.5 h-3.5"/></button>
  </article>)}</div>}
  <p className="mt-3 text-[10px] text-stone-400">Compatibility is an estimate based on supplied profile information, not a guarantee of suitability.</p>
 </section>;
};