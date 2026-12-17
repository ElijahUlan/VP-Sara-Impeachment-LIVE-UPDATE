import { useEffect, useRef, useState } from 'react';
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
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setCopiedType(null);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const pageUrl =
    typeof window !== 'undefined' ? window.location.href : '';
  const checkedPht = formatPhilippineDateTime(snapshot.lastCheckedAtIso, {
    shortDate: true,
  });

  const shareSummary = [
    `Has Sara Duterte been impeached?`,
    `Senate Verdict Status: ${snapshot.verdictTitle}`,
    `${snapshot.verdictExplanation}`,
    `Senate Tally: ${snapshot.votes.guilty} Guilty · ${snapshot.votes.notGuilty} Not Guilty (${snapshot.votes.requiredForConviction} required to convict)`,
    `Checked: ${checkedPht}`,
    pageUrl ? `Live tracker: ${pageUrl}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  function scheduleCopiedReset(type: 'summary' | 'link') {
    setCopiedType(type);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedType(null);
      copyTimerRef.current = null;
    }, 2500);
  }

  async function handleCopy(text: string, type: 'summary' | 'link') {
    try {
      await navigator.clipboard.writeText(text);
      scheduleCopiedReset(type);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      scheduleCopiedReset(type);
    }
  }

  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `Has Sara Duterte been impeached? Senate status: ${snapshot.verdictTitle} (${checkedPht}) —`,
  )}&url=${encodeURIComponent(pageUrl)}`;

  const fbShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    pageUrl,
  )}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#111318] border border-[#2A303E] rounded-sm p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#222631]">
          <h2
            id="share-modal-title"
            className="font-display text-2xl font-bold text-white"
          >
            Share Verified Verdict
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="p-2 text-[#A1A8B8] hover:text-white hover:bg-[#1B1F2A] rounded-sm transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-3 text-sm text-[#A1A8B8]">
          Copy a timestamped summary in Philippine Time (UTC+8) or share the
          live page link.
        </p>

        <div className="mt-4 p-4 bg-[#0A0B0E] border border-[#222631] text-xs text-[#E2E6EE] whitespace-pre-wrap leading-relaxed">
          {shareSummary}
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleCopy(shareSummary, 'summary')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] text-sm font-semibold text-[#0A0B0E] bg-[#F5F6F8] hover:bg-white rounded-sm transition-colors cursor-pointer"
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
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] text-sm font-semibold text-[#F5F6F8] bg-transparent hover:bg-[#1A1E28] border border-[#2E3545] rounded-sm transition-colors cursor-pointer"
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

        <div className="mt-5 pt-4 border-t border-[#222631] flex flex-wrap items-center justify-between gap-3 text-xs text-[#8E96A8]">
          <span>Direct share:</span>
          <div className="flex items-center gap-5">
            <a
              href={xShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#60A5FA] hover:text-[#93C5FD] hover:underline underline-offset-4"
            >
              <span>X / Twitter</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <a
              href={fbShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#60A5FA] hover:text-[#93C5FD] hover:underline underline-offset-4"
            >
              <span>Facebook</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
