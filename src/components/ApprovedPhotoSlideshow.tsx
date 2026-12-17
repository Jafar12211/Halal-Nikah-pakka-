import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ShieldCheck, ImageOff } from 'lucide-react';
import { LanguageCode } from '../types/database';
import { getStorageFileBlob } from '../services/firebaseStorageService';

interface ApprovedPhotoPreview {
  id: string;
  candidateName?: string;
  photoPath?: string;
  gender: 'bride' | 'groom';
  ageBand: string;
  district: string;
  maritalStatus: string;
}

interface ApprovedPhotoSlideshowProps {
  previews: ApprovedPhotoPreview[];
  language: LanguageCode;
  onOpenRegister: () => void;
}

const ApprovedPhoto: React.FC<{ photoPath: string; language: LanguageCode }> = ({
  photoPath,
  language,
}) => {
  const [photoUrl, setPhotoUrl] = useState('');

  useEffect(() => {
    let cancelled = false;
    let objectUrl = '';
    setPhotoUrl('');

    void getStorageFileBlob(photoPath)
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setPhotoUrl(objectUrl);
      })
      .catch((error) => {
        console.warn('Consented approved profile photograph is unavailable:', error);
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [photoPath]);

  if (!photoUrl) {
    return (
      <div className="flex h-full min-h-[260px] w-full items-center justify-center bg-gradient-to-br from-emerald-950 to-emerald-700 text-emerald-50">
        <div className="flex flex-col items-center gap-2 px-6 text-center">
          <ImageOff className="h-8 w-8 opacity-80" />
          <span className="text-sm">
            {language === 'te' ? 'ఫోటో లోడ్ అవుతోంది...' : 'Loading photo...'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={photoUrl}
      alt={language === 'te' ? 'అనుమతితో పంచుకున్న అభ్యర్థి ఫోటో' : 'Candidate photo shared with consent'}
      className="h-full min-h-[260px] w-full select-none object-cover"
      draggable={false}
    />
  );
};

export const ApprovedPhotoSlideshow: React.FC<ApprovedPhotoSlideshowProps> = ({
  previews,
  language,
  onOpenRegister,
}) => {
  const isTelugu = language === 'te';
  // Only the separate, consent-based public preview photo paths are considered.
  // Firestore rules independently enforce approved + verified + visible-photo access.
  const photoPreviews = useMemo(
    () => previews.filter((preview) => typeof preview.photoPath === 'string' && preview.photoPath.length > 0),
    [previews],
  );
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [photoPreviews.length]);

  useEffect(() => {
    if (photoPreviews.length < 2) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % photoPreviews.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [photoPreviews.length]);

  const showPrevious = () => {
    setActiveIndex((index) => (index - 1 + photoPreviews.length) % photoPreviews.length);
  };
  const showNext = () => {
    setActiveIndex((index) => (index + 1) % photoPreviews.length);
  };

  return (
    <section className="bg-[#fdfbf7] py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="mb-6 text-center">
          <div className="mb-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800">
            <ShieldCheck className="h-4 w-4" />
            <span>{isTelugu ? 'అడ్మిన్ ఆమోదించిన ఫోటోలు' : 'Administrator-approved photos'}</span>
          </div>
          <h2 className="font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
            {isTelugu ? 'మా కమ్యూనిటీ ఫోటోలు' : 'Meet our community'}
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-stone-600">
            {isTelugu
              ? 'ఫోటో పంచుకోవడానికి అనుమతి ఇచ్చిన, అడ్మిన్ ఆమోదించిన అభ్యర్థుల ఫోటోలు మాత్రమే ఇక్కడ కనిపిస్తాయి. పూర్తి బయోడేటా లేదా సంప్రదింపు వివరాలు ఈ స్లైడ్‌షోలో తెరవబడవు.'
              : 'A slideshow of photos shared with consent by administrator-approved candidates. This slideshow does not open profiles or reveal biodata or contact details.'}
          </p>
        </div>

        {photoPreviews.length === 0 ? (
          <div className="mx-auto flex min-h-[220px] max-w-2xl flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-10 text-center">
            <ImageOff className="mb-3 h-8 w-8 text-stone-400" />
            <p className="text-sm text-stone-600">
              {isTelugu
                ? 'ఫోటోలను పంచుకోవడానికి అనుమతి ఇచ్చిన ఆమోదిత ప్రొఫైళ్లు అందుబాటులోకి వచ్చినప్పుడు ఇక్కడ కనిపిస్తాయి.'
                : 'Approved candidate photos will appear here when candidates have consented to share their photos.'}
            </p>
          </div>
        ) : (
          <div className="mx-auto max-w-2xl">
            <div className="relative overflow-hidden rounded-3xl border border-stone-200 bg-stone-100 shadow-lg">
              <div className="aspect-[4/3] w-full">
                <ApprovedPhoto
                  key={photoPreviews[activeIndex]?.id}
                  photoPath={photoPreviews[activeIndex]?.photoPath as string}
                  language={language}
                />
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent px-5 pb-4 pt-12">
                <p className="text-sm font-semibold text-white">
                  {photoPreviews[activeIndex]?.candidateName || (isTelugu ? 'ధృవీకరించిన కమ్యూనిటీ ఫోటో' : 'Verified community photo')}
                </p>
                <p className="mt-1 text-xs text-white/90">
                  {isTelugu ? `${photoPreviews[activeIndex]?.gender === 'bride' ? 'వధువు' : 'వరుడు'} · ${photoPreviews[activeIndex]?.ageBand} · ${photoPreviews[activeIndex]?.district} · ${photoPreviews[activeIndex]?.maritalStatus}` : `${photoPreviews[activeIndex]?.gender === 'bride' ? 'Bride' : 'Groom'} · ${photoPreviews[activeIndex]?.ageBand} · ${photoPreviews[activeIndex]?.district} · ${photoPreviews[activeIndex]?.maritalStatus}`}
                </p>
              </div>
              {photoPreviews.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrevious}
                    aria-label={isTelugu ? 'మునుపటి ఫోటో' : 'Previous photo'}
                    className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-stone-900 shadow-md transition hover:bg-white"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label={isTelugu ? 'తదుపరి ఫోటో' : 'Next photo'}
                    className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-stone-900 shadow-md transition hover:bg-white"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
                </>
              )}
            </div>
            <div className="mt-4 flex items-center justify-center gap-3" aria-live="polite">
              <span className="text-xs font-medium tabular-nums text-stone-500">
                {activeIndex + 1} / {photoPreviews.length}
              </span>
              <div className="flex items-center gap-1.5">
                {photoPreviews.map((preview, index) => (
                  <span
                    key={preview.id}
                    className={`h-1.5 rounded-full transition-all ${index === activeIndex ? 'w-6 bg-emerald-800' : 'w-1.5 bg-stone-300'}`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="mx-auto mt-8 max-w-2xl rounded-2xl bg-emerald-950 px-6 py-7 text-center text-white shadow-md">
          <h3 className="font-serif text-xl font-bold sm:text-2xl">
            {isTelugu ? 'మీ జీవిత భాగస్వామి కోసం మీ అన్వేషణ ఇక్కడ ప్రారంభించండి' : 'Your Search for a Life Partner Starts Here'}
          </h3>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-emerald-50/90">
            {isTelugu
              ? 'నికాహ్ పక్కాలో నమోదు చేసుకుని, యానాం మరియు గోదావరి ప్రాంతంలోని అనుకూలమైన ముస్లిం వివాహ సంబంధాలను కనుగొనండి.'
              : 'Register with Nikah Pakka to discover suitable Muslim matrimonial matches from Yanam and the Godavari region.'}
          </p>
          <button
            type="button"
            onClick={onOpenRegister}
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-amber-300 px-7 py-3 text-sm font-bold text-emerald-950 shadow-sm transition hover:bg-amber-200 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-emerald-950"
          >
            {isTelugu ? 'ఉచితంగా నమోదు చేసుకోండి' : 'Register Free'}
          </button>
          <p className="mt-3 text-xs text-emerald-100/80">
            {isTelugu ? 'మీ వ్యక్తిగత వివరాలు మరియు సంప్రదింపు సమాచారం గోప్యంగా ఉంటాయి.' : 'Your personal biodata and contact details remain private.'}
          </p>
        </div>
      </div>
    </section>
  );
};
