import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, X } from 'lucide-react';
import { formatPhilippineDateTime } from '../lib/time';
import type { VerdictSnapshot } from '../lib/types';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  snapshot: VerdictSnapshot;
}

export function ShareModal({ isOpen, onClose, snapshot }: ShareModalProps) {
  const [copiedType, setCopiedType] = useState<'summary' | 'link' | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const pageUrl =
    typeof window !== 'undefined' ? window.location.href : '';
  const checkedPht = formatPhilippineDateTime(snapshot.lastCheckedAtIso, {
    shortDate: true,
  });

  const shareSummary = [
    `Has Sara Duterte been impeached & convicted?`,
    `Current Senate Status: ${snapshot.verdictTitle}`,
    `${snapshot.verdictExplanation}`,
    `Senate Tally: ${snapshot.votes.guilty} Guilty · ${snapshot.votes.notGuilty} Not Guilty (${snapshot.votes.requiredForConviction} required to convict)`,
    `Checked: ${checkedPht}`,
    pageUrl ? `Live tracker: ${pageUrl}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  async function handleCopy(text: string, type: 'summary' | 'link') {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      window.setTimeout(() => setCopiedType(null), 2500);
    } catch {
      // Fallback for restricted clipboard environments
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedType(type);
      window.setTimeout(() => setCopiedType(null), 2500);
    }
  }

  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `Has Sara Duterte been impeached & convicted? Status: ${snapshot.verdictTitle} (${checkedPht}) —`,
  )}&url=${encodeURIComponent(pageUrl)}`;

  const fbShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    pageUrl,
  )}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-lg bg-[#12161E] border border-[#2D3648] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4">
          <h2
            id="share-modal-title"
            className="font-display text-2xl font-bold text-white"
          >
            Share Current Verdict Status
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="p-2 rounded-md text-slate-400 hover:text-white hover:bg-[#1B2230] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-1 text-sm text-slate-400">
          Share the verified Senate impeachment status with exact Philippine
          Time.
        </p>

        <pre className="mt-4 p-4 rounded-md bg-[#0B0D11] border border-[#232A38] text-xs font-mono text-slate-200 whitespace-pre-wrap leading-relaxed overflow-x-auto">
          {shareSummary}
        </pre>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleCopy(shareSummary, 'summary')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] text-sm font-semibold text-slate-950 bg-[#FACC15] hover:bg-[#FDE047] rounded-md transition-colors cursor-pointer"
          >
            {copiedType === 'summary' ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Copied Summary</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copy Summary</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleCopy(pageUrl, 'link')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] text-sm font-semibold text-slate-100 bg-[#1B2230] hover:bg-[#252E42] border border-[#2D3648] rounded-md transition-colors cursor-pointer"
          >
            {copiedType === 'link' ? (
              <>
                <Check className="w-4 h-4 text-[#22C55E]" aria-hidden="true" />
                <span>Link Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copy Page Link</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-4 pt-4 border-t border-[#232A38] flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <span>Post directly to social channels:</span>
          <div className="flex items-center gap-4">
            <a
              href={xShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#60A5FA] hover:text-[#93C5FD] hover:underline"
            >
              <span>Share on X</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <a
              href={fbShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#60A5FA] hover:text-[#93C5FD] hover:underline"
            >
              <span>Share on Facebook</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
