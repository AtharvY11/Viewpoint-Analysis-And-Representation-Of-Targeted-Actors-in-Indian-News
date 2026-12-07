import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { authClient } from '@/auth/mockAuthProvider';
import { useAuthStore } from '@/store/authStore';
import { 
  Lock, 
  Mail, 
  KeyRound, 
  ShieldCheck, 
  AlertCircle, 
  ArrowRight, 
  Eye, 
  EyeOff, 
  Clock,
  Sparkles 
} from 'lucide-react';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setUser } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberDevice, setRememberDevice] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // MFA Step
  const [requiresMfa, setRequiresMfa] = useState(false);
  const [mfaCode, setMfaCode] = useState('');

  const verifiedMessage = (location.state as any)?.verifiedMessage;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await authClient.login(email, password, requiresMfa ? mfaCode : undefined);

      if (res.requiresMfa) {
        setRequiresMfa(true);
        setIsLoading(false);
        return;
      }

      if (res.session) {
        setUser({
          id: res.session.user.id,
          email: res.session.user.email,
          full_name: res.session.user.full_name,
          account_type: res.session.user.account_type,
          role: res.session.user.role,
          organisation: res.session.user.organisation,
          country: res.session.user.country,
          languages: res.session.user.languages,
          intended_use: res.session.user.intended_use,
          save_history: res.session.user.save_history,
          mfa_enabled: res.session.user.mfa_enabled,
        });

        const fromPath = (location.state as any)?.from?.pathname || '/analyze';
        navigate(fromPath, { replace: true });
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Authentication error. Please check your inputs.');
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemoAccount = () => {
    setEmail('journalist@newsroom.in');
    setPassword('NewsroomSecret2026!');
    setErrorMessage(null);
  };

  return (
    <div className="max-w-md mx-auto my-14 px-4">
      <div className="bg-paper dark:bg-olive/90 rounded-[14px] border border-olive/20 dark:border-paper/20 p-6 sm:p-8 shadow-olive-soft">
        
        {/* Header */}
        <div className="mb-6 text-center">
          <div className="w-12 h-12 rounded-xl bg-olive text-paper dark:bg-sage dark:text-olive flex items-center justify-center mx-auto mb-3 shadow-sm">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-serif font-bold text-olive dark:text-paper">
            {requiresMfa ? 'Two-Factor Authentication' : 'Sign in to VARTA'}
          </h1>
          <p className="text-xs text-olive/70 dark:text-paper/70 mt-1">
            {requiresMfa 
              ? 'Enter the 6-digit code from your authenticator app (or enter 123456 in demo)'
              : 'Editorial intelligence & 5-tuple stakeholder framing'}
          </p>
        </div>

        {/* Demo Helper Banner */}
        {!requiresMfa && (
          <div className="mb-6 p-3 rounded-xl bg-paper-dark dark:bg-olive/60 border border-olive/15 dark:border-paper/15 text-xs flex items-center justify-between">
            <div>
              <span className="font-semibold block text-olive dark:text-paper flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-sage" />
                Quick Newsroom Demo
              </span>
              <span className="text-[11px] text-olive/60 dark:text-paper/60">Priya Sharma (Journalist)</span>
            </div>
            <button
              type="button"
              onClick={fillDemoAccount}
              className="px-3 py-1 bg-olive text-paper dark:bg-sage dark:text-olive rounded-md text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              Fill Credentials
            </button>
          </div>
        )}

        {verifiedMessage && (
          <div className="mb-4 p-3 rounded-lg bg-green-100 dark:bg-green-950/40 border border-green-300 dark:border-green-800 text-green-800 dark:text-green-300 text-xs">
            {verifiedMessage}
          </div>
        )}

        {errorMessage && (
          <div className="mb-4 p-3.5 rounded-lg bg-red-100 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-red-800 dark:text-red-300 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          {!requiresMfa ? (
            <>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-olive/80 dark:text-paper/80 mb-1 font-mono">
                  Email Address
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="journalist@newsroom.in"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-olive/25 dark:border-paper/25 bg-paper dark:bg-olive/60 text-sm focus:ring-2 focus:ring-olive dark:focus:ring-sage"
                  />
                  <Mail className="w-4 h-4 text-olive/50 dark:text-paper/50 absolute left-3.5 top-3" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-olive/80 dark:text-paper/80 font-mono">
                    Password
                  </label>
                  <Link to="/reset-password" className="text-xs text-olive/70 dark:text-paper/70 hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-olive/25 dark:border-paper/25 bg-paper dark:bg-olive/60 text-sm focus:ring-2 focus:ring-olive dark:focus:ring-sage"
                  />
                  <KeyRound className="w-4 h-4 text-olive/50 dark:text-paper/50 absolute left-3.5 top-3" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3 text-olive/60 dark:text-paper/60 hover:text-olive"
                    aria-label="Toggle password view"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-olive/80 dark:text-paper/80">
                  <input
                    type="checkbox"
                    checked={rememberDevice}
                    onChange={(e) => setRememberDevice(e.target.checked)}
                    className="rounded border-olive/30 text-olive focus:ring-olive w-4 h-4"
                  />
                  <span>Remember this device (30 days)</span>
                </label>
              </div>
            </>
          ) : (
            /* MFA Code Step */
            <div className="space-y-4 animate-in fade-in duration-200">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-olive/80 dark:text-paper/80 mb-1 font-mono">
                  6-Digit Verification Code
                </label>
                <input
                  type="text"
                  maxLength={6}
                  autoFocus
                  required
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  className="w-full text-center tracking-[0.5em] text-xl font-mono py-3 rounded-lg border border-olive/30 dark:border-paper/30 bg-paper dark:bg-olive/60 font-bold"
                />
              </div>
              <div className="text-center text-xs text-olive/60 dark:text-paper/60">
                Demo hint: Enter <code className="font-mono font-bold">123456</code> to complete verification
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-olive text-paper dark:bg-sage dark:text-olive rounded-lg font-semibold text-sm shadow-olive-soft hover:opacity-95 disabled:opacity-50 transition-all flex items-center justify-center gap-2 mt-2"
          >
            {isLoading ? (
              <span>Authenticating...</span>
            ) : requiresMfa ? (
              <>
                <span>Verify Code</span>
                <ShieldCheck className="w-4 h-4" />
              </>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {requiresMfa && (
            <button
              type="button"
              onClick={() => {
                setRequiresMfa(false);
                setMfaCode('');
              }}
              className="w-full text-center text-xs text-olive/70 dark:text-paper/70 underline pt-2"
            >
              Cancel MFA and try different credentials
            </button>
          )}
        </form>

        {!requiresMfa && (
          <>
            <div className="relative my-6 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-olive/15 dark:border-paper/15" />
              </div>
              <span className="relative bg-paper dark:bg-olive px-3 text-[11px] font-mono uppercase text-olive/50 dark:text-paper/50">
                Or institutional SSO
              </span>
            </div>

            <button
              type="button"
              onClick={() => alert('Google Workspace Single Sign-On is configured via Supabase OAuth in production deployments.')}
              className="w-full py-2.5 border border-olive/25 dark:border-paper/25 rounded-lg text-xs font-semibold text-olive dark:text-paper hover:bg-olive/5 dark:hover:bg-paper/5 transition-colors flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>Continue with Google Workspace</span>
            </button>
          </>
        )}

        <div className="mt-6 pt-4 border-t border-olive/15 dark:border-paper/15 text-center text-xs text-olive/70 dark:text-paper/70">
          New to VARTA?{' '}
          <Link to="/register" className="font-semibold underline text-olive dark:text-paper">
            Create an account
          </Link>
        </div>

      </div>
    </div>
  );
};
