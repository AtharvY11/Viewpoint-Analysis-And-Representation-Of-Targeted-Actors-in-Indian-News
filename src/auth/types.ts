export type AccountType = 'personal' | 'professional';

export type ProfessionalRole =
  | 'Journalist'
  | 'Media analyst'
  | 'Researcher/Academic'
  | 'Fact-checker'
  | 'PR/Communications'
  | 'Data scientist/Developer'
  | 'Other';

export interface RegisterFormData {
  // Step 1: Account
  full_name: string;
  email: string;
  password: string;
  confirm_password: string;
  // Step 2: Profile
  account_type: AccountType;
  personal_purpose?: 'curiosity' | 'student' | 'hobby research' | 'other';
  role?: ProfessionalRole;
  organisation?: string;
  country?: string;
  intended_use?: string;
  languages: ('English' | 'Hindi')[];
  // Step 3: Consent
  terms_accepted: boolean;
  save_history: boolean;
}

export interface AuthSession {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  user: {
    id: string;
    email: string;
    full_name: string;
    account_type: AccountType;
    role?: string;
    organisation?: string;
    country?: string;
    languages: string[];
    intended_use?: string;
    save_history: boolean;
    mfa_enabled: boolean;
    email_verified: boolean;
  };
}

export interface AuthProvider {
  login(email: string, password: string, mfaCode?: string): Promise<{ session?: AuthSession; requiresMfa?: boolean }>;
  register(data: RegisterFormData): Promise<{ user_id: string; verificationSent: boolean }>;
  verifyEmail(tokenOrCode: string): Promise<boolean>;
  logout(): Promise<void>;
  getCurrentSession(): AuthSession | null;
  refreshSession(): Promise<AuthSession | null>;
}
