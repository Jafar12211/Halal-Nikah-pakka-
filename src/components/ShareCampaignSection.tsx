import React, { useState } from 'react';
import { Share2, MessageCircle, Copy, Check, Users, Sparkles, ExternalLink, Heart } from 'lucide-react';
import { generateWhatsAppShareMessage, OFFICIAL_REGISTRATION_URL } from '../utils/matrimony';

interface ShareCampaignSectionProps {
  onOpenRegister: () => void;
}

const SHARE_POSTER_URL = '/nikah-pakka-share.jpg';

export const ShareCampaignSection: React.FC<ShareCampaignSectionProps> = ({ onOpenRegister }) => {
  const [copied, setCopied] = useState(false);

  const invitationMessage = decodeURIComponent(generateWhatsAppShareMessage());

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(invitationMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
      window.alert('Your browser did not allow copying. Please use the Share button instead.');
    }
  };

  // On supported Android/iOS browsers, share the poster as an image attachment
  // with the full invitation as its caption. This is more reliable than a text-only
  // WhatsApp URL, which cannot attach a local image.
  const handleWhatsAppShare = async () => {
    try {
      const response = await fetch(SHARE_POSTER_URL, { cache: 'no-cache' });
      if (!response.ok) throw new Error('The share poster is not available yet.');

      const posterBlob = await response.blob();
      const posterFile = new File([posterBlob], 'nikah-pakka-share.jpg', {
        type: posterBlob.type || 'image/jpeg',
      });

      if (typeof navigator.share === 'function' && navigator.canShare?.({ files: [posterFile] })) {
        await navigator.share({
          files: [posterFile],
          title: 'Nikah Pakka – Muslim Matrimony',
          text: invitationMessage,
        });
        return;
      }

      // Text-only fallback for browsers that do not support sharing image files.
      const encoded = encodeURIComponent(invitationMessage);
      window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank', 'noopener,noreferrer');
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      console.error('Poster sharing failed:', error);
      // Keep a useful fallback if the browser cannot fetch or attach the poster.
      const encoded = encodeURIComponent(invitationMessage);
      window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <section id="share-section" className="py-20 bg-emerald-950 text-white relative overflow-hidden">
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fde047_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-amber-300 mb-3">
            <Heart className="w-3.5 h-3.5 fill-amber-300" />
            <span>Community Sadqah Jariyah</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-white tracking-tight mb-4 text-balance">
            Our Small Request to You
          </h2>

          <p className="text-stone-300 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
            "Whoever guides someone to goodness will have a reward like one who did it." (Sahih Muslim)
            <br />
            Your one share could help an unmarried brother, sister or cousin find their righteous life partner!
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-12">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-amber-400 text-emerald-950 font-bold font-serif flex items-center justify-center text-lg mb-4">1</div>
              <h3 className="text-lg font-bold text-white mb-2">Register Yourself</h3>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed mb-4">If you are searching for a righteous spouse with pure intentions, create your biodata in minutes without hidden paywalls.</p>
            </div>
            <button onClick={onOpenRegister} className="w-full py-2.5 px-3 bg-amber-400 hover:bg-amber-300 text-stone-950 font-semibold text-xs rounded-lg transition-colors text-center">Start Free Registration</button>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-amber-400 text-emerald-950 font-bold font-serif flex items-center justify-center text-lg mb-4">2</div>
              <h3 className="text-lg font-bold text-white mb-2">Help a Relative Register</h3>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed mb-4">Assist your unmarried brother, sister, child, or cousin by registering on their behalf (with their consent) as a guardian or wali.</p>
            </div>
            <button onClick={onOpenRegister} className="w-full py-2.5 px-3 bg-white/20 hover:bg-white/30 text-white font-semibold text-xs rounded-lg transition-colors text-center border border-white/20">Register for Family</button>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-amber-400 text-emerald-950 font-bold font-serif flex items-center justify-center text-lg mb-4">3</div>
              <h3 className="text-lg font-bold text-white mb-2">Share with 3 Families</h3>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed mb-4">Forward Nikah Pakka to at least 3 Muslim friends, family WhatsApp groups, or community circles who may benefit.</p>
            </div>
            <button onClick={handleWhatsAppShare} className="w-full py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5">
              <MessageCircle className="w-4 h-4 fill-white" /> Forward on WhatsApp
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 sm:p-8 max-w-4xl mx-auto shadow-xl text-stone-900 border border-stone-200">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center justify-center md:justify-start gap-1.5 mb-1">
                <Sparkles className="w-4 h-4 text-amber-500" /> Poster + Invitation + Registration Link
              </span>
              <p className="text-sm font-mono text-stone-600 truncate max-w-sm sm:max-w-md bg-stone-100 px-3 py-1.5 rounded-lg border border-stone-200 mt-2">{OFFICIAL_REGISTRATION_URL}</p>
              <p className="mt-2 text-xs text-stone-500">The poster is attached automatically where your phone/browser supports image sharing.</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button onClick={handleCopy} className="inline-flex items-center gap-2 px-4 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold rounded-lg transition-colors border border-stone-300">
                {copied ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Invitation Copied!' : 'Copy Invitation'}</span>
              </button>

              <button onClick={handleWhatsAppShare} className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg shadow-sm hover:shadow transition-colors">
                <Share2 className="w-4 h-4" /> <span>Share Poster + Message</span>
              </button>

              <a href={OFFICIAL_REGISTRATION_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-semibold rounded-lg transition-colors">
                <span>Direct Form Link</span> <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-stone-200 flex flex-wrap items-center justify-between gap-4 text-xs text-stone-600">
            <div className="flex items-center gap-2"><Users className="w-4 h-4 text-emerald-700" /><span>Share this directory with families who may find it useful. No sharing or referral count is tracked here.</span></div>
            <button onClick={handleWhatsAppShare} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors">Share with family</button>
          </div>
        </div>
      </div>
    </section>
  );
};
