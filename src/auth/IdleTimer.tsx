import React, { useEffect, useState, useRef } from 'react';
import { useAuthStore } from '@/store/authStore';
import { authClient } from '@/auth/mockAuthProvider';
import { Clock, AlertTriangle } from 'lucide-react';

const TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
const WARNING_MS = 2 * 60 * 1000;  // 2 minutes warning before logout

export const IdleTimer: React.FC = () => {
  const { isAuthenticated, logout } = useAuthStore();
  const [showWarning, setShowWarning] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(120);
  const lastActivityRef = useRef(Date.now());

  useEffect(() => {
    if (!isAuthenticated) return;

    const resetActivity = () => {
      lastActivityRef.current = Date.now();
      if (showWarning) {
        setShowWarning(false);
      }
    };

    const events = ['mousemove', 'keydown', 'mousedown', 'touchstart', 'scroll'];
    events.forEach((event) => window.addEventListener(event, resetActivity, { passive: true }));

    const interval = setInterval(() => {
      const now = Date.now();
      const elapsed = now - lastActivityRef.current;

      if (elapsed >= TIMEOUT_MS) {
        // Log out
        setShowWarning(false);
        authClient.logout();
        logout();
      } else if (elapsed >= TIMEOUT_MS - WARNING_MS) {
        // Show warning
        setShowWarning(true);
        const leftSecs = Math.max(0, Math.ceil((TIMEOUT_MS - elapsed) / 1000));
        setRemainingSeconds(leftSecs);
      } else {
        if (showWarning) setShowWarning(false);
      }
    }, 1000);

    return () => {
      events.forEach((event) => window.removeEventListener(event, resetActivity));
      clearInterval(interval);
    };
  }, [isAuthenticated, showWarning, logout]);

  if (!showWarning || !isAuthenticated) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-olive/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-paper dark:bg-olive border border-olive/30 dark:border-paper/30 rounded-[14px] p-6 max-w-md w-full shadow-olive-deep text-olive dark:text-paper">
        <div className="flex items-center gap-3 mb-4 text-amber-700 dark:text-amber-400">
          <AlertTriangle className="w-6 h-6 shrink-0" />
          <h3 className="text-lg font-serif font-bold">Idle Session Timeout Warning</h3>
        </div>
        <p className="text-xs text-olive/80 dark:text-paper/80 leading-relaxed mb-6">
          You have been inactive. For your security and editorial data confidentiality, your session will automatically terminate in:
        </p>
        <div className="text-3xl font-mono font-bold text-center py-3 px-4 rounded-xl bg-paper-dark dark:bg-olive/80 mb-6 border border-olive/20 dark:border-paper/20 flex items-center justify-center gap-2">
          <Clock className="w-6 h-6 text-olive dark:text-sage animate-pulse" />
          <span>{Math.floor(remainingSeconds / 60)}:{(remainingSeconds % 60).toString().padStart(2, '0')}</span>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => {
              lastActivityRef.current = Date.now();
              setShowWarning(false);
            }}
            className="flex-1 py-2.5 rounded-lg bg-olive text-paper dark:bg-sage dark:text-olive font-semibold text-xs hover:opacity-90"
          >
            Stay Signed In
          </button>
          <button
            type="button"
            onClick={() => {
              authClient.logout();
              logout();
            }}
            className="px-4 py-2.5 rounded-lg border border-olive/30 dark:border-paper/30 text-xs font-semibold hover:bg-olive/10"
          >
            Sign Out Now
          </button>
        </div>
      </div>
    </div>
  );
};
