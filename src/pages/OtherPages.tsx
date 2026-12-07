import React from 'react';
import { Link } from 'react-router-dom';

export const History: React.FC = () => (
  <div className="max-w-5xl mx-auto px-4 py-12">
    <h1 className="text-3xl font-serif font-bold mb-4">Analysis History</h1>
    <p className="text-sm">Filterable database history scheduled for Phase 6.</p>
    <Link to="/" className="inline-block mt-4 underline text-sm">Back Home</Link>
  </div>
);

export const Profile: React.FC = () => (
  <div className="max-w-3xl mx-auto px-4 py-12">
    <h1 className="text-3xl font-serif font-bold mb-4">User Profile</h1>
    <p className="text-sm">Personal and professional profile management scheduled for Phase 6.</p>
    <Link to="/" className="inline-block mt-4 underline text-sm">Back Home</Link>
  </div>
);

export const Settings: React.FC = () => (
  <div className="max-w-3xl mx-auto px-4 py-12">
    <h1 className="text-3xl font-serif font-bold mb-4">Settings</h1>
    <p className="text-sm">Theme, languages, and Google Colab tunnel configuration scheduled for Phase 6.</p>
    <Link to="/" className="inline-block mt-4 underline text-sm">Back Home</Link>
  </div>
);

export const VerifyEmail: React.FC = () => (
  <div className="max-w-md mx-auto my-16 p-8 bg-paper dark:bg-olive/80 rounded-[14px] border border-olive/20 shadow-olive-soft text-center">
    <h1 className="text-2xl font-serif font-bold mb-2">Check your inbox</h1>
    <p className="text-xs text-olive/70 mb-4">We've dispatched a secure verification link to your email.</p>
    <Link to="/login" className="underline text-xs font-semibold">Back to Login</Link>
  </div>
);

export const ResetPassword: React.FC = () => (
  <div className="max-w-md mx-auto my-16 p-8 bg-paper dark:bg-olive/80 rounded-[14px] border border-olive/20 shadow-olive-soft">
    <h1 className="text-2xl font-serif font-bold mb-2">Reset Password</h1>
    <p className="text-xs text-olive/70 mb-4">Enter your email to receive recovery instructions.</p>
    <Link to="/login" className="underline text-xs font-semibold">Back to Login</Link>
  </div>
);
