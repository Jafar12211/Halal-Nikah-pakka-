import React, { useEffect, useState } from 'react';
import { LockKeyhole, ShieldCheck, Crown, MapPin } from 'lucide-react';
import { LanguageCode } from '../types/database';
import { getStorageFileBlob } from '../services/firebaseStorageService';

export interface LockedProfilePreview {
  id: string;
  gender: 'bride' | 'groom';
  ageBand: string;
  district: string;
  maritalStatus: string;
  photoPath?: string;
}

interface LockedProfilesListProps {
  previews: LockedProfilePreview[];
  language: LanguageCode;
  onViewPlans: () => void;
  onSignIn?: () => void;
}

const LockedPreviewCard: React.FC<{
  preview: LockedProfilePreview;
  isTelugu: boolean;
  onViewPlans: () => void;
}> = ({ preview, isTelugu, onViewPlans }) => {
  const [photoUrl, setPhotoUrl] = useState('');

  useEffect(() => {
    let cancelled = false;
    let objectUrl = '';
    setPhotoUrl('');

    if (preview.photoPath) {
      void getStorageFileBlob(preview.photoPath)
        .then((blob) => {
          if (cancelled) return;
          objectUrl = URL.createObjectURL(blob);
          setPhotoUrl(objectUrl);
        })
        .catch((error) => {
          console.warn('Consented preview photograph is unavailable:', error);
        });
    }

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [preview.photoPath]);

  return (
    <article className="relative overflow-hidden rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-4">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-emerald-900/15 bg-gradient-to-br from-emerald-950 to-emerald-700 flex items-center justify-center">
          {photoUrl ? (
            <img src={photoUrl} alt="Candidate profile photograph" className="h-full w-full object-contain" />
          ) : (
            <LockKeyhole className="h-7 w-7 text-amber-200" />
          )}
          <span className="absolute bottom-1 right-1 rounded-full bg-stone-950/75 p-1 text-white" aria-label="Full biodata locked">
            <LockKeyhole className="h-3 w-3" />
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-serif text-base font-bold text-stone-900">
            {isTelugu ? 'ధృవీకరించిన అభ్యర్థి' : 'Verified candidate'}
          </p>
          <p className="mt-1 text-xs text-stone-600">
            {preview.gender === 'bride' ? (isTelugu ? 'వధువు' : 'Bride') : (isTelugu ? 'వరుడు' : 'Groom')}
            {' · '}{preview.ageBand} {isTelugu ? 'సంవత్సరాలు' : 'years'}
          </p>
          <p className="mt-1 text-xs text-stone-600">{preview.maritalStatus}</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-stone-500">
            <MapPin className="h-3 w-3" /> {preview.district || 'Godavari region'}
          </p>
          <p className="mt-1 text-[11px] text-stone-400">
            {photoUrl
              ? (isTelugu ? 'అభ్యర్థి అనుమతించిన ఫోటో' : 'Photo shared with candidate consent')
              : (isTelugu ? 'ఫోటో అందుబాటులో లేదు' : 'Photo not shared')}
          </p>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-stone-100 pt-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800">
          <LockKeyhole className="h-3.5 w-3.5" />
          {isTelugu ? 'పూర్తి బయోడేటా లాక్‌లో' : 'Full biodata locked'}
        </span>
        <button type="button" onClick={onViewPlans} className="rounded-lg bg-emerald-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-900">
          {isTelugu ? 'అన్‌లాక్' : 'Unlock full biodata'}
        </button>
      </div>
    </article>
  );
};

export const LockedProfilesList: React.FC<LockedProfilesListProps> = ({
  previews,
  language,
  onViewPlans,
  onSignIn,
}) => {
  const isTelugu = language === 'te';
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [previews.length]);

  useEffect(() => {
    if (previews.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % previews.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [previews.length]);

  const showPrevious = () => setActiveIndex((index) => (index - 1 + previews.length) % previews.length);
  const showNext = () => setActiveIndex((index) => (index + 1) % previews.length);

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
              {isTelugu ? 'మ్యాచ్ ప్రివ్యూలు' : 'Discover your matches'}
            </h2>
            <p className="mt-2 text-sm text-stone-600 max-w-2xl">
              {isTelugu
                ? 'అభ్యర్థి అనుమతించిన ఫోటోలు మరియు ప్రాథమిక వివరాలు మాత్రమే కనిపిస్తాయి. పూర్తి బయోడేటా అడ్మిన్ చెల్లింపు నిర్ధారణ తర్వాత మాత్రమే అన్‌లాక్ అవుతుంది.'
                : 'See consented profile photos and limited basic details. Phone numbers, family contacts and full biodata remain private until the administrator confirms your membership payment.'}
            </p>
          </div>
          <button type="button" onClick={onViewPlans} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-900">
            <Crown className="w-4 h-4 text-amber-300" />
            {isTelugu ? 'మెంబర్‌షిప్ ప్లాన్లు' : 'View membership plans'}
          </button>
        </div>

        {previews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center">
            <p className="text-sm text-stone-600">{isTelugu ? 'త్వరలో అడ్మిన్ ధృవీకరించిన ప్రొఫైల్ ప్రివ్యూలు ఇక్కడ కనిపిస్తాయి.' : 'Administrator-approved profile previews will appear here as they become available.'}</p>
            {onSignIn && <button type="button" onClick={onSignIn} className="mt-4 rounded-lg bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white">{isTelugu ? 'సైన్ ఇన్' : 'Sign in to continue'}</button>}
          </div>
        ) : (
          <div className="mx-auto max-w-xl">
            <LockedPreviewCard key={previews[activeIndex]?.id} preview={previews[activeIndex]} isTelugu={isTelugu} onViewPlans={onViewPlans} />
            {previews.length > 1 && (
              <div className="mt-4 flex items-center justify-center gap-4">
                <button type="button" onClick={showPrevious} aria-label="Previous profile preview" className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50">‹</button>
                <span className="text-xs tabular-nums text-stone-500">{activeIndex + 1} / {previews.length}</span>
                <button type="button" onClick={showNext} aria-label="Next profile preview" className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50">›</button>
              </div>
            )}
            <div className="mt-3 text-center">
              {onSignIn && <button type="button" onClick={onSignIn} className="mr-3 rounded-lg border border-emerald-800 px-4 py-2 text-sm font-bold text-emerald-900 hover:bg-emerald-50">{isTelugu ? 'సైన్ ఇన్' : 'Sign in'}</button>}
              <button type="button" onClick={onViewPlans} className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-bold text-stone-950 hover:bg-amber-400">{isTelugu ? 'మెంబర్‌షిప్ ప్లాన్లు' : 'Explore membership plans'}</button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
