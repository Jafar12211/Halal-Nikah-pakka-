import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { ChevronLeft, ChevronRight, ShieldCheck, Users } from 'lucide-react';
import { db } from '../services/firebase';
import { ProfilePhotoCarousel } from './ProfilePhotoCarousel';

interface PublicProfilePreview {
  id: string;
  gender: 'bride' | 'groom';
  ageBand: string;
  district: string;
  candidateName?: string;
  photoPath?: string;
}

export const PublicProfilePreviewCarousel: React.FC = () => {
  const [previews, setPreviews] = useState<PublicProfilePreview[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const previewsQuery = query(
      collection(db, 'profilePreviews'),
      where('approvalStatus', '==', 'approved'),
      where('isVerified', '==', true),
    );

    const unsubscribe = onSnapshot(
      previewsQuery,
      (snapshot) => {
        const safePreviews = snapshot.docs.flatMap((entry) => {
          const data = entry.data();
          if (
            (data.gender !== 'bride' && data.gender !== 'groom') ||
            typeof data.ageBand !== 'string' ||
            typeof data.district !== 'string'
          ) return [];

          const candidateName =
            typeof data.candidateName === 'string' && data.candidateName.trim()
              ? data.candidateName.trim().slice(0, 100)
              : undefined;
          const photoPath =
            typeof data.photoPath === 'string' &&
            /^profilePhotos\/[^/]+\/[^/]+$/.test(data.photoPath)
              ? data.photoPath
              : undefined;

          return [{
            id: entry.id,
            gender: data.gender,
            ageBand: data.ageBand,
            district: data.district,
            ...(candidateName ? { candidateName } : {}),
            ...(photoPath ? { photoPath } : {}),
          }];
        });

        safePreviews.sort((a, b) =>
          (a.candidateName || 'Verified member').localeCompare(b.candidateName || 'Verified member')
        );
        setPreviews(safePreviews);
        setActiveIndex((current) => safePreviews.length ? current % safePreviews.length : 0);
        setLoading(false);
      },
      (error) => {
        console.error('Public homepage previews could not be loaded:', error);
        setPreviews([]);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (previews.length < 2) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % previews.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [previews.length]);

  if (loading || previews.length === 0) return null;

  const active = previews[activeIndex];
  const displayName = active.candidateName || 'Verified member';
  const initials = active.candidateName
    ? active.candidateName.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()
    : 'NP';

  const showPrevious = () => setActiveIndex((current) => (current - 1 + previews.length) % previews.length);
  const showNext = () => setActiveIndex((current) => (current + 1) % previews.length);

  return (
    <section aria-label="Approved community profile highlights" className="bg-[#fdfbf7] px-4 py-10 sm:py-14">
      <div className="mx-auto max-w-5xl">
        <div className="mb-5 text-center">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-800">
            <Users className="h-4 w-4" />
            Community introductions
          </div>
          <h2 className="mt-2 font-serif text-2xl font-bold text-emerald-950 sm:text-3xl">Admin-verified community profiles</h2>
          <p className="mt-2 text-sm text-stone-600">Only approved profile details that candidates have chosen to share are shown here.</p>
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-emerald-100 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:gap-8">
            <div className="h-48 w-full max-w-[220px] shrink-0 overflow-hidden rounded-2xl bg-emerald-900 sm:h-56">
              <ProfilePhotoCarousel
                photos={active.photoPath ? [active.photoPath] : []}
                alt={active.candidateName ? `Consented profile photo of ${active.candidateName}` : 'Consented community profile photo'}
                initials={initials}
                className="h-full w-full"
                imageClassName="transition-transform duration-700"
              />
            </div>

            <div className="min-w-0 flex-1 text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin verified
              </div>
              <h3 className="mt-3 break-words font-serif text-2xl font-bold text-stone-900 sm:text-3xl">{displayName}</h3>
              <p className="mt-2 text-sm font-medium text-stone-700">
                {active.gender === 'groom' ? 'Groom' : 'Bride'} · {active.ageBand}
              </p>
              <p className="mt-1 text-sm text-stone-600">{active.district}</p>
              <p className="mt-4 text-xs leading-relaxed text-stone-500">Name and photo are displayed independently according to the candidate’s saved privacy choices.</p>
            </div>
          </div>

          {previews.length > 1 && (
            <div className="mt-5 flex items-center justify-center gap-4">
              <button type="button" onClick={showPrevious} aria-label="Previous approved profile" className="flex h-11 w-11 items-center justify-center rounded-full border border-stone-200 text-emerald-900 hover:bg-emerald-50">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <span className="min-w-20 text-center text-xs font-semibold tabular-nums text-stone-500">{activeIndex + 1} / {previews.length}</span>
              <button type="button" onClick={showNext} aria-label="Next approved profile" className="flex h-11 w-11 items-center justify-center rounded-full border border-stone-200 text-emerald-900 hover:bg-emerald-50">
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
