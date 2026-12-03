import React, { useEffect, useState } from 'react';
import { Bookmark, Check, Download, Share, Smartphone, X } from 'lucide-react';
import { PolityLogo } from './PolityLogo';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const DISMISS_KEY = 'polity-install-dismissed-v1';

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const nav = window.navigator as Navigator & { standalone?: boolean };
    return (
      window.matchMedia?.('(display-mode: standalone)').matches ||
      nav.standalone === true
    );
  });
  const [dismissed, setDismissed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      return window.localStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [guideOpen, setGuideOpen] = useState<boolean>(false);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setGuideOpen(false);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  async function triggerInstall() {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === 'accepted') {
          setIsInstalled(true);
        }
        setDeferredPrompt(null);
        return;
      } catch {
        // Fallback to manual instructions
      }
    }
    setGuideOpen(true);
  }

  function dismissBanner() {
    setDismissed(true);
    try {
      window.localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore storage errors
    }
  }

  return {
    canNativeInstall: Boolean(deferredPrompt),
    isInstalled,
    showBanner: !isInstalled && !dismissed,
    guideOpen,
    setGuideOpen,
    triggerInstall,
    dismissBanner,
  };
}

interface InstallBookmarkDialogProps {
  open: boolean;
  onClose: () => void;
  canNativeInstall: boolean;
  onNativeInstall: () => void;
}

export const InstallBookmarkDialog: React.FC<InstallBookmarkDialogProps> = ({
  open,
  onClose,
  canNativeInstall,
  onNativeInstall,
}) => {
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const isMac =
    typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.userAgent);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText('https://polity.page/');
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Install or Bookmark Bharata Polity"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-4 sm:p-5 shadow-2xl space-y-3.5">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-3">
          <div className="flex items-center gap-2.5">
            <PolityLogo className="h-9 w-9" />
            <div>
              <h2 className="text-base font-extrabold text-[var(--text)]">
                Install App or Bookmark
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Offline-ready PWA · Keep polity.page one tap away
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] p-1.5 text-[var(--text)] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {canNativeInstall && (
          <button
            type="button"
            onClick={onNativeInstall}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-xs sm:text-sm font-bold text-[var(--primary-fg)] cursor-pointer hover:brightness-95"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Install Bharata Polity App Now</span>
          </button>
        )}

        <div className="space-y-2 text-xs">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3">
            <div className="flex items-center gap-1.5 font-bold text-[var(--text)]">
              <Share className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>iPhone &amp; iPad (Safari)</span>
            </div>
            <p className="mt-1 text-[var(--text-muted)]">
              Tap the <strong>Share</strong> icon in Safari&apos;s bar, then choose{' '}
              <strong>&ldquo;Add to Home Screen&rdquo;</strong> to launch Bharata Polity like a native app.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3">
            <div className="flex items-center gap-1.5 font-bold text-[var(--text)]">
              <Smartphone className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>Android &amp; Desktop (Chrome / Edge / Brave)</span>
            </div>
            <p className="mt-1 text-[var(--text-muted)]">
              Open the browser menu (<strong>⋮</strong>) or click the install icon in the address bar and select{' '}
              <strong>&ldquo;Install app&rdquo;</strong> or <strong>&ldquo;Add to Home screen&rdquo;</strong>.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5 font-bold text-[var(--text)]">
                  <Bookmark className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  <span>Bookmark in Any Browser</span>
                </div>
                <p className="mt-0.5 text-[var(--text-muted)]">
                  Press{' '}
                  <kbd className="rounded border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-[10px] font-bold">
                    {isMac ? '⌘ + D' : 'Ctrl + D'}
                  </kbd>{' '}
                  to save <strong>https://polity.page/</strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--text)] hover:border-[var(--accent)] cursor-pointer"
              >
                {copiedUrl ? (
                  <Check className="h-3.5 w-3.5 text-[var(--gain)]" aria-hidden="true" />
                ) : (
                  <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copiedUrl ? 'Copied' : 'Copy URL'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
