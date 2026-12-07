import { AuthProvider, AuthSession, RegisterFormData } from './types';

const STORAGE_ACCOUNTS_KEY = 'varta_mock_accounts';
const STORAGE_SESSION_KEY = 'varta_session';
const STORAGE_ATTEMPTS_KEY = 'varta_login_attempts';

interface StoredAccount {
  id: string;
  email: string;
  passwordHash: string;
  full_name: string;
  account_type: 'personal' | 'professional';
  role?: string;
  organisation?: string;
  country?: string;
  languages: string[];
  intended_use?: string;
  save_history: boolean;
  mfa_enabled: boolean;
  email_verified: boolean;
}

export class MockAuthProvider implements AuthProvider {
  private getAccounts(): StoredAccount[] {
    const data = localStorage.getItem(STORAGE_ACCOUNTS_KEY);
    if (!data) {
      // Seed default demo journalist account
      const demoAccount: StoredAccount = {
        id: 'usr_demo_journalist_001',
        email: 'journalist@newsroom.in',
        passwordHash: 'NewsroomSecret2026!',
        full_name: 'Priya Sharma',
        account_type: 'professional',
        role: 'Journalist',
        organisation: 'The Indian Express Review',
        country: 'India',
        languages: ['English', 'Hindi'],
        intended_use: 'Tracking parliamentary editorial framing on economic and railway policies.',
        save_history: true,
        mfa_enabled: true,
        email_verified: true,
      };
      localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify([demoAccount]));
      return [demoAccount];
    }
    return JSON.parse(data);
  }

  private saveAccounts(accounts: StoredAccount[]) {
    localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(accounts));
  }

  async login(email: string, password: string, mfaCode?: string): Promise<{ session?: AuthSession; requiresMfa?: boolean }> {
    // Check rate limit / lockout
    const attemptsData = localStorage.getItem(STORAGE_ATTEMPTS_KEY);
    let attempts = attemptsData ? JSON.parse(attemptsData) : { count: 0, lockoutUntil: 0 };

    if (Date.now() < attempts.lockoutUntil) {
      const waitSeconds = Math.ceil((attempts.lockoutUntil - Date.now()) / 1000);
      throw new Error(`Account temporarily locked. Please try again in ${waitSeconds} seconds.`);
    }

    const accounts = this.getAccounts();
    const account = accounts.find((a) => a.email.toLowerCase() === email.toLowerCase());

    // Generic error: never reveal if email exists
    if (!account || account.passwordHash !== password) {
      attempts.count += 1;
      if (attempts.count >= 5) {
        attempts.lockoutUntil = Date.now() + 30 * 1000; // 30 sec lockout
        attempts.count = 0;
        localStorage.setItem(STORAGE_ATTEMPTS_KEY, JSON.stringify(attempts));
        throw new Error('Too many failed attempts. Device locked for 30 seconds.');
      }
      localStorage.setItem(STORAGE_ATTEMPTS_KEY, JSON.stringify(attempts));
      throw new Error('Invalid email or password combination. Please check your credentials.');
    }

    if (!account.email_verified) {
      throw new Error('Email verification required. Please click the link sent to your inbox.');
    }

    // Check MFA if enabled
    if (account.mfa_enabled && !mfaCode) {
      return { requiresMfa: true };
    }

    if (account.mfa_enabled && mfaCode) {
      // Mock TOTP: accept 123456 or 6 digits
      if (mfaCode.trim().length !== 6) {
        throw new Error('Invalid 6-digit MFA verification code.');
      }
    }

    // Reset failed attempts
    localStorage.removeItem(STORAGE_ATTEMPTS_KEY);

    const session: AuthSession = {
      access_token: 'varta_mock_token_' + Math.random().toString(36).substring(2),
      refresh_token: 'varta_refresh_' + Math.random().toString(36).substring(2),
      expires_at: Date.now() + 30 * 60 * 1000, // 30 mins
      user: {
        id: account.id,
        email: account.email,
        full_name: account.full_name,
        account_type: account.account_type,
        role: account.role,
        organisation: account.organisation,
        country: account.country,
        languages: account.languages,
        intended_use: account.intended_use,
        save_history: account.save_history,
        mfa_enabled: account.mfa_enabled,
        email_verified: account.email_verified,
      },
    };

    localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(session));
    return { session };
  }

  async register(data: RegisterFormData): Promise<{ user_id: string; verificationSent: boolean }> {
    const accounts = this.getAccounts();
    const existing = accounts.find((a) => a.email.toLowerCase() === data.email.toLowerCase());

    if (existing) {
      throw new Error('An account with this email address already exists.');
    }

    const newId = 'usr_' + Math.random().toString(36).substring(2, 10);
    const newAccount: StoredAccount = {
      id: newId,
      email: data.email,
      passwordHash: data.password,
      full_name: data.full_name,
      account_type: data.account_type,
      role: data.role,
      organisation: data.organisation,
      country: data.country,
      languages: data.languages,
      intended_use: data.intended_use,
      save_history: data.save_history,
      mfa_enabled: false,
      email_verified: false, // Requires verification step
    };

    accounts.push(newAccount);
    this.saveAccounts(accounts);

    return { user_id: newId, verificationSent: true };
  }

  async verifyEmail(emailOrId: string): Promise<boolean> {
    const accounts = this.getAccounts();
    const account = accounts.find((a) => a.email.toLowerCase() === emailOrId.toLowerCase() || a.id === emailOrId);
    if (!account) return false;

    account.email_verified = true;
    this.saveAccounts(accounts);
    return true;
  }

  async logout(): Promise<void> {
    localStorage.removeItem(STORAGE_SESSION_KEY);
  }

  getCurrentSession(): AuthSession | null {
    const data = localStorage.getItem(STORAGE_SESSION_KEY);
    if (!data) return null;
    const session: AuthSession = JSON.parse(data);
    if (Date.now() > session.expires_at) {
      this.logout();
      return null;
    }
    return session;
  }

  async refreshSession(): Promise<AuthSession | null> {
    const current = this.getCurrentSession();
    if (!current) return null;
    current.expires_at = Date.now() + 30 * 60 * 1000;
    localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(current));
    return current;
  }
}

export const authClient = new MockAuthProvider();
