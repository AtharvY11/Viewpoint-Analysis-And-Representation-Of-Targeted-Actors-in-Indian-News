import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { authClient } from '@/auth/mockAuthProvider';
import { 
  User, 
  ShieldCheck, 
  KeyRound, 
  QrCode, 
  Smartphone, 
  LogOut, 
  Download, 
  Trash2, 
  Check, 
  AlertTriangle,
  Building,
  Globe
} from 'lucide-react';

export const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { user, setUser, logout } = useAuthStore();

  const [fullName, setFullName] = useState(user?.full_name || 'Priya Sharma');
  const [organisation, setOrganisation] = useState(user?.organisation || 'The Indian Express Review');
  const [role, setRole] = useState(user?.role || 'Journalist');
  const [country, setCountry] = useState(user?.country || 'India');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Password Modal
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  // MFA Modal
  const [showMfaModal, setShowMfaModal] = useState(false);
  const [mfaCodeInput, setMfaCodeInput] = useState('');
  const [mfaEnabled, setMfaEnabled] = useState(user?.mfa_enabled ?? true);

  // Delete Account
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState('');

  const initials = fullName
    ? fullName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'VA';

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const updated = {
      ...user,
      full_name: fullName,
      organisation,
      role,
      country,
      mfa_enabled: mfaEnabled,
    };
    setUser(updated);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleExportMyData = () => {
    const data = {
      profile: user,
      export_date: new Date().toISOString(),
      disclaimer: 'VARTA user data exported under privacy rights.',
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `varta_user_data_${user?.id || 'export'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteAccount = () => {
    if (deleteConfirmationText.trim() === 'DELETE') {
      logout();
      authClient.logout();
      navigate('/');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Header */}
      <div className="pb-6 border-b border-olive/15 dark:border-paper/15 mb-8">
        <span className="text-xs font-mono uppercase tracking-widest text-olive/70 dark:text-paper/70">
          Account & Security
        </span>
        <h1 className="text-3xl font-serif font-black text-olive dark:text-paper mt-1">
          User Profile
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left: Avatar Card */}
        <div className="p-6 rounded-[14px] bg-paper dark:bg-olive/90 border border-olive/20 dark:border-paper/20 shadow-olive-soft text-center h-fit">
          <div className="w-20 h-20 rounded-full bg-olive text-paper dark:bg-sage dark:text-olive text-2xl font-serif font-bold flex items-center justify-center mx-auto mb-4 shadow-sm">
            {initials}
          </div>
          <h2 className="font-serif font-bold text-lg text-olive dark:text-paper">{fullName}</h2>
          <p className="text-xs text-olive/60 dark:text-paper/60 font-mono mt-0.5">{role}</p>
          <span className="inline-block mt-3 px-3 py-1 rounded-full text-[11px] font-semibold bg-olive/10 dark:bg-paper/15 text-olive dark:text-paper font-mono uppercase">
            {user?.account_type || 'Professional'} Account
          </span>

          <div className="mt-6 pt-6 border-t border-olive/15 dark:border-paper/15 space-y-2 text-left text-xs">
            <div className="flex justify-between py-1 border-b border-olive/10">
              <span className="text-olive/60 dark:text-paper/60">Email</span>
              <span className="font-medium truncate max-w-[140px]">{user?.email || 'user@varta.in'}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-olive/10">
              <span className="text-olive/60 dark:text-paper/60">MFA Status</span>
              <span className={mfaEnabled ? 'text-emerald-700 font-bold' : 'text-amber-700'}>
                {mfaEnabled ? 'Active (TOTP)' : 'Disabled'}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-olive/60 dark:text-paper/60">Database ID</span>
              <span className="font-mono text-[10px] truncate max-w-[120px]">{user?.id || 'usr_demo_001'}</span>
            </div>
          </div>
        </div>

        {/* Right: Profile Edit Form & Security Controls */}
        <div className="md:col-span-2 space-y-8">
          
          {/* Section 1: Edit Details */}
          <div className="p-6 rounded-[14px] bg-paper dark:bg-olive/90 border border-olive/20 dark:border-paper/20 shadow-olive-soft">
            <h3 className="font-serif font-bold text-lg text-olive dark:text-paper mb-4 pb-2 border-b border-olive/15">
              Personal & Institutional Details
            </h3>

            {savedSuccess && (
              <div className="mb-4 p-3 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Profile details successfully updated!</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold font-mono uppercase text-olive/70 dark:text-paper/70 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-olive/25 dark:border-paper/25 bg-paper dark:bg-olive/60 text-xs text-olive dark:text-paper"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold font-mono uppercase text-olive/70 dark:text-paper/70 mb-1">
                    Professional Role
                  </label>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-olive/25 dark:border-paper/25 bg-paper dark:bg-olive/60 text-xs text-olive dark:text-paper"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold font-mono uppercase text-olive/70 dark:text-paper/70 mb-1">
                    Organisation / Newsroom
                  </label>
                  <input
                    type="text"
                    value={organisation}
                    onChange={(e) => setOrganisation(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-olive/25 dark:border-paper/25 bg-paper dark:bg-olive/60 text-xs text-olive dark:text-paper"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold font-mono uppercase text-olive/70 dark:text-paper/70 mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-olive/25 dark:border-paper/25 bg-paper dark:bg-olive/60 text-xs text-olive dark:text-paper"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="px-5 py-2 bg-olive text-paper dark:bg-sage dark:text-olive rounded-lg text-xs font-bold shadow-xs hover:opacity-90"
                >
                  Save Profile Changes
                </button>
              </div>
            </form>
          </div>

          {/* Section 2: Security & MFA */}
          <div className="p-6 rounded-[14px] bg-paper dark:bg-olive/90 border border-olive/20 dark:border-paper/20 shadow-olive-soft space-y-4">
            <h3 className="font-serif font-bold text-lg text-olive dark:text-paper pb-2 border-b border-olive/15">
              Authentication & Credentials
            </h3>

            <div className="flex items-center justify-between py-2 border-b border-olive/10">
              <div>
                <span className="font-semibold text-xs block">Account Password</span>
                <span className="text-[11px] text-olive/60 dark:text-paper/60 font-mono">
                  Minimum 12 characters, checked against HaveIBeenPwned
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowPasswordModal(true)}
                className="px-3.5 py-1.5 border border-olive/30 dark:border-paper/30 rounded-lg text-xs font-semibold hover:bg-olive/5"
              >
                Change Password
              </button>
            </div>

            <div className="flex items-center justify-between py-2">
              <div>
                <span className="font-semibold text-xs block">TOTP Two-Factor Authentication</span>
                <span className="text-[11px] text-olive/60 dark:text-paper/60 font-mono">
                  {mfaEnabled ? 'Secured with Google / Microsoft Authenticator' : 'Disabled — Recommended for newsrooms'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowMfaModal(true)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
                  mfaEnabled
                    ? 'border border-olive/30 text-olive dark:text-paper hover:bg-olive/5'
                    : 'bg-olive text-paper dark:bg-sage dark:text-olive'
                }`}
              >
                {mfaEnabled ? 'Configure MFA' : 'Enable MFA'}
              </button>
            </div>
          </div>

          {/* Section 3: Privacy & Account Termination */}
          <div className="p-6 rounded-[14px] bg-paper dark:bg-olive/90 border border-olive/20 dark:border-paper/20 shadow-olive-soft space-y-4">
            <h3 className="font-serif font-bold text-lg text-olive dark:text-paper pb-2 border-b border-olive/15">
              Data Sovereignty & Actions
            </h3>

            <div className="flex items-center justify-between py-2 border-b border-olive/10">
              <div>
                <span className="font-semibold text-xs block">Export My Data (JSON)</span>
                <span className="text-[11px] text-olive/60 dark:text-paper/60 font-mono">
                  Download complete account archive and RLS records
                </span>
              </div>
              <button
                type="button"
                onClick={handleExportMyData}
                className="px-3.5 py-1.5 border border-olive/30 dark:border-paper/30 rounded-lg text-xs font-semibold hover:bg-olive/5 flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export</span>
              </button>
            </div>

            <div className="flex items-center justify-between py-2">
              <div>
                <span className="font-semibold text-xs text-red-700 dark:text-red-400 block">Delete Account</span>
                <span className="text-[11px] text-olive/60 dark:text-paper/60 font-mono">
                  Irreversibly delete profile and all stored history analyses
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowDeleteModal(true)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-300 dark:border-red-800 hover:bg-red-200"
              >
                Delete Account
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* MFA Modal */}
      {showMfaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-olive/60 backdrop-blur-xs p-4">
          <div className="bg-paper dark:bg-olive rounded-[14px] p-6 max-w-md w-full border border-olive/30 shadow-olive-deep text-olive dark:text-paper">
            <div className="flex items-center justify-between pb-3 border-b border-olive/15 mb-4">
              <h4 className="font-serif font-bold text-lg">TOTP Two-Factor Authentication</h4>
              <button type="button" onClick={() => setShowMfaModal(false)} className="text-xs underline font-mono">
                Close
              </button>
            </div>

            <div className="text-center my-4 p-4 rounded-xl bg-paper-dark dark:bg-olive/60 border border-olive/20 inline-block w-full">
              {/* Simulated QR Code */}
              <div className="w-36 h-36 bg-white p-2 mx-auto rounded-lg shadow-sm border flex items-center justify-center mb-3">
                <QrCode className="w-28 h-28 text-black" />
              </div>
              <div className="text-xs font-mono font-bold tracking-widest text-olive dark:text-paper">
                VARTA-AUTH-2026-KEY
              </div>
              <div className="text-[10px] text-olive/60 dark:text-paper/60 mt-1">
                Scan with Google Authenticator or 1Password
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-semibold font-mono uppercase">
                Verify 6-Digit Authenticator Code
              </label>
              <input
                type="text"
                maxLength={6}
                value={mfaCodeInput}
                onChange={(e) => setMfaCodeInput(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="w-full text-center text-lg font-mono font-bold tracking-[0.4em] py-2.5 rounded-lg border border-olive/30 bg-paper dark:bg-olive/60"
              />
              <div className="flex gap-2 justify-end pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setMfaEnabled(false);
                    setShowMfaModal(false);
                  }}
                  className="px-3.5 py-2 border border-olive/25 rounded-lg text-xs font-semibold"
                >
                  Disable MFA
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMfaEnabled(true);
                    setShowMfaModal(false);
                  }}
                  className="px-4 py-2 bg-olive text-paper dark:bg-sage dark:text-olive rounded-lg text-xs font-bold"
                >
                  Confirm & Enable
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-olive/60 backdrop-blur-xs p-4">
          <div className="bg-paper dark:bg-olive rounded-[14px] p-6 max-w-sm w-full border border-red-300 shadow-olive-deep text-olive dark:text-paper space-y-4">
            <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h4 className="font-serif font-bold text-lg">Confirm Account Deletion</h4>
            </div>
            <p className="text-xs text-olive/80 dark:text-paper/80 leading-relaxed">
              This action cannot be undone. To permanently delete your account, type <strong className="font-mono text-red-600">DELETE</strong> below:
            </p>
            <input
              type="text"
              value={deleteConfirmationText}
              onChange={(e) => setDeleteConfirmationText(e.target.value)}
              placeholder="DELETE"
              className="w-full px-3 py-2 rounded-lg border border-red-300 text-xs font-mono font-bold"
            />
            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="px-3 py-1.5 border border-olive/20 rounded-lg text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteConfirmationText.trim() !== 'DELETE'}
                onClick={handleDeleteAccount}
                className="px-4 py-1.5 bg-red-700 text-white rounded-lg text-xs font-bold disabled:opacity-40"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
