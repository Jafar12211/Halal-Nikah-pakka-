import React from 'react';
import { LockKeyhole, ShieldCheck, Crown, Heart, X } from 'lucide-react';
import { LanguageCode } from '../types/database';

export interface LockedProfilePreview {
  id: string;
  gender: 'bride' | 'groom';
  ageBand: string;
  district: string;
}

interface LockedProfilesListProps {
  previews: LockedProfilePreview[];
  language: LanguageCode;
  onViewPlans: () => void;
  onSendInterest: (profileId: string) => void;
  onSkipProfile: (profileId: string) => void;
  interestSentIds: Set<string>;
}

export const LockedProfilesList: React.FC<LockedProfilesListProps> = ({
  previews,
  language,
  onViewPlans,
  onSendInterest,
  onSkipProfile,
  interestSentIds,
}) => {
  const isTelugu = language === 'te';

  return (
    <section className="py-12 sm:py-16 bg-[#fdfbf7]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800 mb-2">
              <ShieldCheck className="w-4 h-4" />
              <span>{isTelugu ? 'అడ్మిన్ ధృవీకరించిన సంబంధాలు' : 'Admin-verified community profiles'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
              {isTelugu ? 'లాక్ చేసిన ప్రొఫైల్ ప్రివ్యూలు' : 'Locked profile previews'}
            </h2>
            <p className="mt-2 text-sm text-stone-600 max-w-2xl">
              {isTelugu
                ? 'గోప్యత కోసం వ్యక్తిగత వివరాలు దాచబడ్డాయి. పూర్తి బయోడేటా యాక్టివ్ మెంబర్‌షిప్‌తో మాత్రమే అందుబాటులో ఉంటుంది.'
                : 'Approved profiles are shown in a privacy-safe locked state. Names, photos, exact ages and personal biodata stay protected until membership is active.'}
            </p>
          </div>
          <button type="button" onClick={onViewPlans} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-900">
            <Crown className="w-4 h-4 text-amber-300" />
            {isTelugu ? 'మెంబర్‌షిప్ ప్లాన్లు' : 'View membership plans'}
          </button>
        </div>

        {previews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">
            {isTelugu ? 'ప్రస్తుతం ధృవీకరించిన ప్రివ్యూలు లేవు.' : 'No approved profile previews are available yet.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {previews.map((preview) => (
              <article
                key={preview.id}
                data-start-x=""
                onTouchStart={(event) => { event.currentTarget.dataset.startX = String(event.changedTouches[0]?.clientX ?? 0); }}
                onTouchEnd={(event) => {
                  const startX = Number(event.currentTarget.dataset.startX || 0);
                  const deltaX = (event.changedTouches[0]?.clientX ?? startX) - startX;
                  if (deltaX > 80) onSendInterest(preview.id);
                  if (deltaX < -80) onSkipProfile(preview.id);
                  event.currentTarget.dataset.startX = '';
                }}
                className="relative overflow-hidden rounded-2xl border border-stone-200 bg-white p-5 shadow-sm touch-pan-y"
              >
                <div className="flex items-center gap-3">
                  <div className="h-14 w-14 shrink-0 rounded-2xl bg-gradient-to-br from-emerald-900 to-emerald-700 flex items-center justify-center text-2xl text-amber-200">
                    <LockKeyhole className="h-6 w-6" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-serif text-base font-bold text-stone-900">
                      {isTelugu ? 'ధృవీకరించిన అభ్యర్థి' : 'Verified candidate'}
                    </p>
                    <p className="mt-1 text-xs text-stone-500">
                      {preview.gender === 'bride' ? (isTelugu ? 'వధువు' : 'Bride') : (isTelugu ? 'వరుడు' : 'Groom')}
                      {' · '}{preview.ageBand} {isTelugu ? 'సంవత్సరాలు' : 'years'}
                    </p>
                  </div>
                </div>
                <div className="mt-4 rounded-xl bg-stone-50 px-3 py-3 text-xs text-stone-600">
                  <span className="font-semibold text-stone-800">{isTelugu ? 'ప్రాంతం: ' : 'Region: '}</span>
                  {preview.district || 'Godavari region'}
                </div>
                <div className="mt-4 border-t border-stone-100 pt-3">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                      <LockKeyhole className="h-3.5 w-3.5" />
                      {isTelugu ? 'పూర్తి వివరాలు లాక్‌లో' : 'Full biodata locked'}
                    </span>
                    <button type="button" onClick={onViewPlans} className="text-xs font-bold text-emerald-800 hover:text-emerald-950">
                      {isTelugu ? 'అన్‌లాక్' : 'Unlock'}
                    </button>
                  </div>
                  {interestSentIds.has(preview.id) ? (
                    <p className="rounded-lg bg-emerald-50 px-3 py-2 text-center text-xs font-semibold text-emerald-800">
                      {isTelugu ? 'ఆసక్తి పంపబడింది' : 'Interest request sent'}
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <button type="button" onClick={() => onSkipProfile(preview.id)} className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 px-3 py-2 text-xs font-semibold text-stone-700">
                        <X className="h-4 w-4" /> {isTelugu ? 'వద్దు' : 'Pass'}
                      </button>
                      <button type="button" onClick={() => onSendInterest(preview.id)} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-800 px-3 py-2 text-xs font-semibold text-white">
                        <Heart className="h-4 w-4" /> {isTelugu ? 'ఆసక్తి' : 'Interested'}
                      </button>
                    </div>
                  )}
                  <p className="mt-2 text-center text-[10px] text-stone-500">
                    {isTelugu ? 'కుడివైపు స్వైప్: ఆసక్తి · ఎడమవైపు: వద్దు' : 'Swipe right to express interest · swipe left to pass'}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
