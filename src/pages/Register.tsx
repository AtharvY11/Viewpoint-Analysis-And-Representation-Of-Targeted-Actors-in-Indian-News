import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import zxcvbn from 'zxcvbn';
import { checkBreachedPassword } from '@/auth/hibp';
import { authClient } from '@/auth/mockAuthProvider';
import { RegisterFormData, ProfessionalRole } from '@/auth/types';
import { 
  Eye, 
  EyeOff, 
  CheckCircle, 
  AlertCircle, 
  ShieldCheck, 
  ShieldAlert, 
  Lock, 
  User, 
  Building, 
  Globe, 
  ArrowRight, 
  ArrowLeft 
} from 'lucide-react';

export const Register: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<RegisterFormData>({
    full_name: '',
    email: '',
    password: '',
    confirm_password: '',
    account_type: 'professional',
    personal_purpose: 'student',
    role: 'Journalist',
    organisation: '',
    country: 'India',
    intended_use: '',
    languages: ['English', 'Hindi'],
    terms_accepted: false,
    save_history: true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [breachWarning, setBreachWarning] = useState<string | null>(null);
  const [checkingBreach, setCheckingBreach] = useState(false);
  const [turnstileVerified, setTurnstileVerified] = useState(true);

  // Password strength calculation via zxcvbn
  const passwordScore = formData.password ? zxcvbn(formData.password).score : 0; // 0 to 4
  const passwordLabels = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Excellent (Newsroom Grade)'];
  const scoreColors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-sage', 'bg-olive dark:bg-sage'];

  // Check breached password when password changes (debounced)
  useEffect(() => {
    if (formData.password.length < 12) {
      setBreachWarning(null);
      return;
    }

    const timer = setTimeout(async () => {
      setCheckingBreach(true);
      const res = await checkBreachedPassword(formData.password);
      setCheckingBreach(false);
      if (res.isBreached) {
        setBreachWarning(`Warning: This password has appeared in ${res.breachCount.toLocaleString()} known public data breaches (HaveIBeenPwned). Choose a more unique passphrase.`);
      } else {
        setBreachWarning(null);
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [formData.password]);

  // Validation per step
  const validateStep1 = () => {
    const errs: Record<string, string> = {};
    if (!formData.full_name.trim()) errs.full_name = 'Full name is required.';
    if (!formData.email.trim() || !formData.email.includes('@')) errs.email = 'Valid newsroom or personal email is required.';
    if (formData.password.length < 12) errs.password = 'Password must be at least 12 characters long.';
    if (passwordScore < 2) errs.password = 'Password is too weak. Add varied words, numbers, or symbols.';
    if (formData.password !== formData.confirm_password) errs.confirm_password = 'Passwords do not match.';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep2 = () => {
    const errs: Record<string, string> = {};
    if (formData.account_type === 'professional') {
      if (!formData.organisation?.trim()) errs.organisation = 'Newsroom or organisation name is required.';
      if (!formData.country?.trim()) errs.country = 'Country is required.';
      if (formData.intended_use && formData.intended_use.length > 200) {
        errs.intended_use = 'Intended use description must be 200 characters or fewer.';
      }
    }
    if (formData.languages.length === 0) {
      errs.languages = 'Please select at least one language.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep3 = () => {
    const errs: Record<string, string> = {};
    if (!formData.terms_accepted) errs.terms_accepted = 'You must accept the Terms of Service and Privacy Policy.';
    if (!turnstileVerified) errs.turnstile = 'Please verify the security check.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) setStep(2);
    else if (step === 2 && validateStep2()) setStep(3);
  };

  const handleBack = () => {
    if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep3()) return;

    setIsSubmitting(true);
    setErrors({});

    try {
      await authClient.register(formData);
      setRegisteredEmail(formData.email);
    } catch (err: any) {
      setErrors({ form: err.message || 'Registration failed. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // If registration submitted, show email verification barrier
  if (registeredEmail) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-paper dark:bg-olive/90 rounded-[14px] border border-olive/20 dark:border-paper/20 shadow-olive-soft text-center animate-in fade-in duration-300">
        <div className="w-12 h-12 rounded-full bg-sage/30 text-olive dark:text-sage flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-serif font-bold text-olive dark:text-paper mb-2">
          Verify your email address
        </h1>
        <p className="text-xs text-olive/80 dark:text-paper/80 leading-relaxed mb-6">
          We have sent a secure confirmation link to <strong className="font-semibold text-olive dark:text-paper">{registeredEmail}</strong>. App access is restricted until your address is confirmed.
        </p>
        <div className="p-4 rounded-xl bg-paper-dark dark:bg-olive/70 border border-olive/15 dark:border-paper/15 text-xs text-left mb-6">
          <span className="font-mono text-[10px] uppercase font-bold text-olive/60 dark:text-paper/60 block mb-1">
            Sandbox Verification Helper
          </span>
          <p className="text-olive/80 dark:text-paper/80 mb-3">
            In this demonstration environment, click the button below to simulate opening the email confirmation token.
          </p>
          <button
            type="button"
            onClick={async () => {
              await authClient.verifyEmail(registeredEmail);
              navigate('/login', { state: { verifiedMessage: 'Email successfully verified! Please log in.' } });
            }}
            className="w-full py-2 bg-olive text-paper dark:bg-sage dark:text-olive rounded-lg font-semibold text-xs hover:opacity-90 transition-opacity"
          >
            Simulate Email Link Click (Confirm Address)
          </button>
        </div>
        <Link to="/login" className="text-xs text-olive/70 dark:text-paper/70 underline hover:text-olive">
          Return to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto my-12 px-4 sm:px-6">
      
      {/* Progress Strip */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-xs font-mono font-semibold uppercase text-olive/70 dark:text-paper/70 mb-2">
          <span className={step >= 1 ? 'text-olive dark:text-sage font-bold' : ''}>1. Account</span>
          <span className={step >= 2 ? 'text-olive dark:text-sage font-bold' : ''}>2. Profile</span>
          <span className={step >= 3 ? 'text-olive dark:text-sage font-bold' : ''}>3. Consent</span>
        </div>
        <div className="w-full bg-olive/10 dark:bg-paper/15 h-2 rounded-full overflow-hidden">
          <div
            className="bg-olive dark:bg-sage h-full transition-all duration-300"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>
      </div>

      <div className="bg-paper dark:bg-olive/90 rounded-[14px] border border-olive/20 dark:border-paper/20 p-6 sm:p-10 shadow-olive-soft">
        
        {errors.form && (
          <div className="mb-6 p-4 rounded-xl bg-red-100 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-red-800 dark:text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errors.form}</span>
          </div>
        )}

        {/* STEP 1: ACCOUNT DETAILS */}
        {step === 1 && (
          <div className="space-y-5 animate-in fade-in duration-200">
            <div>
              <h1 className="text-2xl font-serif font-bold text-olive dark:text-paper">
                Create Your Account
              </h1>
              <p className="text-xs text-olive/70 dark:text-paper/70 mt-1">
                Step 1 of 3: Newsroom identity and credentials.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-olive/80 dark:text-paper/80 mb-1 font-mono">
                Full Name *
              </label>
              <input
                type="text"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                placeholder="e.g. Radhika Roy"
                className="w-full px-4 py-2.5 rounded-lg border border-olive/25 dark:border-paper/25 bg-paper dark:bg-olive/60 text-sm focus:ring-2 focus:ring-olive dark:focus:ring-sage"
              />
              {errors.full_name && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.full_name}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-olive/80 dark:text-paper/80 mb-1 font-mono">
                Email Address *
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="journalist@media-outlet.in"
                className="w-full px-4 py-2.5 rounded-lg border border-olive/25 dark:border-paper/25 bg-paper dark:bg-olive/60 text-sm focus:ring-2 focus:ring-olive dark:focus:ring-sage"
              />
              {errors.email && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.email}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold uppercase tracking-wider text-olive/80 dark:text-paper/80 font-mono">
                  Password (≥12 characters) *
                </label>
                {formData.password && (
                  <span className="text-[11px] font-mono text-olive/70 dark:text-paper/70">
                    {passwordLabels[passwordScore]}
                  </span>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Min. 12 characters"
                  className="w-full pl-4 pr-10 py-2.5 rounded-lg border border-olive/25 dark:border-paper/25 bg-paper dark:bg-olive/60 text-sm focus:ring-2 focus:ring-olive dark:focus:ring-sage"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-olive/60 dark:text-paper/60 hover:text-olive"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Password strength meter */}
              {formData.password && (
                <div className="mt-2 space-y-1">
                  <div className="flex gap-1 h-1.5">
                    {[0, 1, 2, 3, 4].map((idx) => (
                      <div
                        key={idx}
                        className={`flex-1 rounded-full ${
                          idx <= passwordScore ? scoreColors[passwordScore] : 'bg-olive/10 dark:bg-paper/10'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* HIBP Breach Warning */}
              {breachWarning && (
                <div className="mt-2 p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-300 text-xs flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{breachWarning}</span>
                </div>
              )}

              {errors.password && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.password}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-olive/80 dark:text-paper/80 mb-1 font-mono">
                Confirm Password *
              </label>
              <div className="relative">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  value={formData.confirm_password}
                  onChange={(e) => setFormData({ ...formData, confirm_password: e.target.value })}
                  placeholder="Re-enter password"
                  className="w-full pl-4 pr-10 py-2.5 rounded-lg border border-olive/25 dark:border-paper/25 bg-paper dark:bg-olive/60 text-sm focus:ring-2 focus:ring-olive dark:focus:ring-sage"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-3 text-olive/60 dark:text-paper/60 hover:text-olive"
                  aria-label="Toggle confirm visibility"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.confirm_password && (
                <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.confirm_password}</p>
              )}
            </div>

            <div className="pt-4 flex items-center justify-between">
              <span className="text-xs text-olive/60 dark:text-paper/60">
                Already registered? <Link to="/login" className="underline font-semibold text-olive dark:text-paper">Sign in</Link>
              </span>
              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-2.5 bg-olive text-paper dark:bg-sage dark:text-olive rounded-lg font-semibold text-sm flex items-center gap-2 hover:opacity-95"
              >
                <span>Continue to Profile</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: PROFILE & USAGE */}
        {step === 2 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div>
              <h1 className="text-2xl font-serif font-bold text-olive dark:text-paper">
                Profile & Intended Use
              </h1>
              <p className="text-xs text-olive/70 dark:text-paper/70 mt-1">
                Step 2 of 3: Tailor VARTA to your editorial workflow.
              </p>
            </div>

            {/* Account Type Toggle */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-olive/80 dark:text-paper/80 mb-2 font-mono">
                Account Type
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, account_type: 'personal' })}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    formData.account_type === 'personal'
                      ? 'border-olive dark:border-sage bg-olive/10 dark:bg-paper/15 font-semibold ring-1 ring-olive dark:ring-sage'
                      : 'border-olive/20 dark:border-paper/20 hover:bg-olive/5'
                  }`}
                >
                  <User className="w-5 h-5 mb-1 text-olive dark:text-sage" />
                  <div className="text-sm">Personal</div>
                  <div className="text-xs text-olive/60 dark:text-paper/60">Student, hobby research, citizen</div>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, account_type: 'professional' })}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    formData.account_type === 'professional'
                      ? 'border-olive dark:border-sage bg-olive/10 dark:bg-paper/15 font-semibold ring-1 ring-olive dark:ring-sage'
                      : 'border-olive/20 dark:border-paper/20 hover:bg-olive/5'
                  }`}
                >
                  <Building className="w-5 h-5 mb-1 text-olive dark:text-sage" />
                  <div className="text-sm">Professional</div>
                  <div className="text-xs text-olive/60 dark:text-paper/60">Journalist, media analyst, fact-checker</div>
                </button>
              </div>
            </div>

            {/* Professional Branch */}
            {formData.account_type === 'professional' ? (
              <div className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-olive/80 dark:text-paper/80 mb-1 font-mono">
                    Professional Role *
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as ProfessionalRole })}
                    className="w-full px-4 py-2.5 rounded-lg border border-olive/25 dark:border-paper/25 bg-paper dark:bg-olive/60 text-sm"
                  >
                    <option value="Journalist">Journalist / Newsroom Editor</option>
                    <option value="Media analyst">Media / Public Opinion Analyst</option>
                    <option value="Researcher/Academic">Academic Researcher / Student</option>
                    <option value="Fact-checker">Fact-Checker / Integrity Monitor</option>
                    <option value="PR/Communications">PR / Communications Specialist</option>
                    <option value="Data scientist/Developer">Data Scientist / NLP Developer</option>
                    <option value="Other">Other Institutional Role</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-olive/80 dark:text-paper/80 mb-1 font-mono">
                      Organisation *
                    </label>
                    <input
                      type="text"
                      value={formData.organisation}
                      onChange={(e) => setFormData({ ...formData, organisation: e.target.value })}
                      placeholder="e.g. PTI / Daily Chronicle"
                      className="w-full px-4 py-2.5 rounded-lg border border-olive/25 dark:border-paper/25 bg-paper dark:bg-olive/60 text-sm"
                    />
                    {errors.organisation && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.organisation}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-olive/80 dark:text-paper/80 mb-1 font-mono">
                      Country *
                    </label>
                    <input
                      type="text"
                      value={formData.country}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      placeholder="e.g. India"
                      className="w-full px-4 py-2.5 rounded-lg border border-olive/25 dark:border-paper/25 bg-paper dark:bg-olive/60 text-sm"
                    />
                    {errors.country && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.country}</p>}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-olive/80 dark:text-paper/80 font-mono">
                      Intended Use (Optional)
                    </label>
                    <span className="text-[11px] font-mono text-olive/60 dark:text-paper/60">
                      {(formData.intended_use || '').length}/200
                    </span>
                  </div>
                  <textarea
                    rows={2}
                    maxLength={200}
                    value={formData.intended_use}
                    onChange={(e) => setFormData({ ...formData, intended_use: e.target.value })}
                    placeholder="Briefly describe your analysis objectives (e.g., verifying election policy discourse)"
                    className="w-full px-4 py-2 rounded-lg border border-olive/25 dark:border-paper/25 bg-paper dark:bg-olive/60 text-sm"
                  />
                  {errors.intended_use && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.intended_use}</p>}
                </div>
              </div>
            ) : (
              /* Personal Branch */
              <div className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-olive/80 dark:text-paper/80 mb-1 font-mono">
                    Primary Interest / Purpose
                  </label>
                  <select
                    value={formData.personal_purpose}
                    onChange={(e) => setFormData({ ...formData, personal_purpose: e.target.value as any })}
                    className="w-full px-4 py-2.5 rounded-lg border border-olive/25 dark:border-paper/25 bg-paper dark:bg-olive/60 text-sm"
                  >
                    <option value="curiosity">General Curiosity</option>
                    <option value="student">Student / Academic Coursework</option>
                    <option value="hobby research">Independent Research & Journalism</option>
                    <option value="other">Other Non-Commercial Use</option>
                  </select>
                </div>
              </div>
            )}

            {/* Preferred Languages (English & Hindi) */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-olive/80 dark:text-paper/80 mb-2 font-mono">
                Preferred Analysis Languages
              </label>
              <div className="flex items-center gap-4">
                {(['English', 'Hindi'] as const).map((lang) => {
                  const checked = formData.languages.includes(lang);
                  return (
                    <label key={lang} className="flex items-center gap-2 cursor-pointer text-sm">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFormData({ ...formData, languages: [...formData.languages, lang] });
                          } else {
                            setFormData({ ...formData, languages: formData.languages.filter((l) => l !== lang) });
                          }
                        }}
                        className="rounded border-olive/30 text-olive focus:ring-olive w-4 h-4"
                      />
                      <span>{lang === 'Hindi' ? 'हिन्दी (Hindi)' : 'English'}</span>
                    </label>
                  );
                })}
              </div>
              {errors.languages && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.languages}</p>}
            </div>

            <div className="pt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={handleBack}
                className="px-4 py-2.5 border border-olive/30 dark:border-paper/30 rounded-lg text-sm font-semibold flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-2.5 bg-olive text-paper dark:bg-sage dark:text-olive rounded-lg font-semibold text-sm flex items-center gap-2 hover:opacity-95"
              >
                <span>Continue to Consent</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: CONSENT & SUBMISSION */}
        {step === 3 && (
          <form onSubmit={handleSubmit} className="space-y-6 animate-in fade-in duration-200">
            <div>
              <h1 className="text-2xl font-serif font-bold text-olive dark:text-paper">
                Consent & Security
              </h1>
              <p className="text-xs text-olive/70 dark:text-paper/70 mt-1">
                Step 3 of 3: Privacy commitments and account activation.
              </p>
            </div>

            <div className="space-y-4 bg-paper-dark/40 dark:bg-olive/60 p-5 rounded-xl border border-olive/15 dark:border-paper/15 text-xs text-olive/90 dark:text-paper/90">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.terms_accepted}
                  onChange={(e) => setFormData({ ...formData, terms_accepted: e.target.checked })}
                  className="rounded border-olive/30 text-olive focus:ring-olive w-4 h-4 mt-0.5 shrink-0"
                />
                <span>
                  I accept the <a href="#terms" className="underline font-semibold">Terms of Service</a> and <a href="#privacy" className="underline font-semibold">Privacy Policy</a>. I understand that editorial extractions are processed according to strict academic and newsroom standards.
                </span>
              </label>
              {errors.terms_accepted && <p className="text-xs text-red-600 dark:text-red-400 pl-7">{errors.terms_accepted}</p>}

              <label className="flex items-start gap-3 cursor-pointer pt-2 border-t border-olive/10 dark:border-paper/10">
                <input
                  type="checkbox"
                  checked={formData.save_history}
                  onChange={(e) => setFormData({ ...formData, save_history: e.target.checked })}
                  className="rounded border-olive/30 text-olive focus:ring-olive w-4 h-4 mt-0.5 shrink-0"
                />
                <div>
                  <span className="font-semibold block">Save my analyses to history (Recommended)</span>
                  <span className="text-[11px] text-olive/70 dark:text-paper/70">
                    Your extracted tuples and documents will be stored securely in your private database partition under Row Level Security. You can disable this anytime in Settings.
                  </span>
                </div>
              </label>
            </div>

            {/* Cloudflare Turnstile Placeholder */}
            <div className="p-4 rounded-xl border border-olive/20 dark:border-paper/20 bg-paper dark:bg-olive/70 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-sage flex items-center justify-center text-olive">
                  <CheckCircle className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="text-xs font-semibold">Cloudflare Turnstile Verified</div>
                  <div className="text-[10px] text-olive/60 dark:text-paper/60 font-mono">Protected by automated bot detection</div>
                </div>
              </div>
              <ShieldCheck className="w-5 h-5 text-olive/60 dark:text-paper/60" />
            </div>

            <div className="pt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={handleBack}
                className="px-4 py-2.5 border border-olive/30 dark:border-paper/30 rounded-lg text-sm font-semibold flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-8 py-3 bg-olive text-paper dark:bg-sage dark:text-olive rounded-lg font-semibold text-sm shadow-olive-soft hover:opacity-95 disabled:opacity-50 transition-all flex items-center gap-2"
              >
                {isSubmitting ? (
                  <span>Creating Account...</span>
                ) : (
                  <>
                    <span>Complete Registration</span>
                    <CheckCircle className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
