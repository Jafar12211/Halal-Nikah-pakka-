import type { UserProfile } from '../types/database';
export interface MutualMatch { profile: UserProfile; score: number; reasons: string[] }
const norm=(v:unknown)=>typeof v==='string'?v.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim():'';
const overlaps=(wanted:string,actual:string)=>{const a=norm(wanted),b=norm(actual);if(!a||!b)return false;if(a.includes(b)||b.includes(a))return true;return a.split(/\s+/).some(w=>w.length>2&&b.includes(w));};
const ageAllowed=(p:UserProfile['partnerPreferences'],age:number)=>age>=(Number(p?.minAge)>0?Number(p.minAge):18)&&age<=(Number(p?.maxAge)>0?Number(p.maxAge):100);
function scoreDirection(seeker:UserProfile,candidate:UserProfile){
 const p=seeker.partnerPreferences;let earned=35,available=35;const reasons=['Age preference fits'];
 if(!ageAllowed(p,candidate.age))return null;
 const districts=Array.isArray(p?.preferredDistricts)?p.preferredDistricts.filter(Boolean):[];
 if(districts.length){available+=20;const places=[norm(candidate.district),norm(candidate.mandalCity)];if(districts.some(d=>places.some(x=>x&&(x.includes(norm(d))||norm(d).includes(x))))){earned+=20;reasons.push('Preferred location');}}
 const statuses=Array.isArray(p?.maritalStatusPreference)?p.maritalStatusPreference.filter(Boolean):[];
 if(statuses.length){available+=20;if(!statuses.some(s=>norm(s)===norm(candidate.maritalStatus)))return null;earned+=20;reasons.push('Marital status preference');}
 const education=typeof p?.educationPreference==='string'?p.educationPreference.trim():'';
 if(education){available+=15;if(overlaps(education,candidate.education)||overlaps(education,candidate.profession)){earned+=15;reasons.push('Education or career preference');}}
 const faith=typeof p?.religiosityPreference==='string'?p.religiosityPreference.trim():'';
 if(faith){available+=10;const actual=[candidate.religion?.salah,candidate.religion?.hijabOrBeard,candidate.religion?.sect].join(' ');if(overlaps(faith,actual)){earned+=10;reasons.push('Religious-practice preference');}}
 return {score:earned/available*100,reasons};
}
export function calculateMutualMatch(viewer:UserProfile,candidate:UserProfile):MutualMatch|null{
 if(!viewer?.id||!candidate?.id||viewer.id===candidate.id||viewer.gender===candidate.gender||candidate.approvalStatus!=='approved'||candidate.isVerified!==true||candidate.age<18||!Number.isFinite(candidate.age))return null;
 const a=scoreDirection(viewer,candidate),b=scoreDirection(candidate,viewer);if(!a||!b)return null;
 return {profile:candidate,score:Math.round((a.score+b.score)/2),reasons:[...new Set([...a.reasons,...b.reasons])]};
}
export function getMutualMatches(viewer:UserProfile|null|undefined,profiles:UserProfile[]):MutualMatch[]{
 if(!viewer||viewer.approvalStatus!=='approved'||viewer.isVerified!==true)return [];
 return profiles.map(p=>calculateMutualMatch(viewer,p)).filter((m):m is MutualMatch=>m!==null).sort((a,b)=>b.score-a.score||a.profile.candidateName.localeCompare(b.profile.candidateName)).slice(0,20);
}