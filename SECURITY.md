# VARTA Security Policy & Architecture Controls

This document details the security and privacy mechanisms implemented across the VARTA frontend application and database layer.

---

## 1. Authentication & Identity Protection

1. **Password Enforcement**:
   - Minimum length: 12 characters.
   - Real-time entropy evaluation via **`zxcvbn`** preventing predictable or dictionary-based passwords.
   - **Breached Credential Detection**: Uses the **HaveIBeenPwned k-anonymity Range API**. Passwords are hashed with SHA-1 locally in the browser via `crypto.subtle.digest('SHA-1', ...)`; only the first 5 hexadecimal characters are sent across the network. If the suffix matches known data breaches, the user is warned.

2. **Multi-Factor Authentication (TOTP MFA)**:
   - Supports standard 6-digit Time-based One-Time Passwords compatible with Google Authenticator, Microsoft Authenticator, and 1Password.
   - Recommended and highlighted for newsroom and professional journalist accounts.

3. **Session Lifecycle & Idle Timeout**:
   - Short-lived session access tokens.
   - **30-Minute Inactivity Timeout**: Monitored via `IdleTimer.tsx` tracking user interaction events (`mousemove`, `keydown`, `mousedown`, `scroll`). A high-visibility modal countdown appears at 28 minutes (2 minutes remaining) before sessions are terminated.

4. **Rate Limiting & Lockout**:
   - Failed authentication attempts trigger exponential backoff.
   - More than 5 consecutive failures trigger a 30-second client lockout, adhering to generic error messages to eliminate user enumeration risks.

---

## 2. API Key Protection & Network Boundary

1. **Client Bundle Credential Isolation**:
   - The production client bundle never embeds secret API keys or service role tokens. Only `VITE_` prefixed public endpoints are exposed.
   
2. **Production Proxy Architecture**:
   - In production environments, client requests route through a Supabase Edge Function that verifies the user's JWT, applies per-user rate limiting, and attaches the server-side `X-API-Key` before proxying requests to the model server.

3. **Google Colab Ngrok Tunnel Support**:
   - Automatically injects the `ngrok-skip-browser-warning: 1` header to bypass intermediate tunnel interstitial warning pages.
   - Includes automatic exponential backoff retry on HTTP 503 status codes (cold GPU spin-up).

---

## 3. Data Isolation & Row Level Security (RLS)

All database records in Postgres enforce strict Row Level Security policies:

```sql
-- Profiles: User can select/modify only their own record
CREATE POLICY "Users can select own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);

-- Analyses: Multi-tenant tenant isolation
CREATE POLICY "Users can select own analyses" ON public.analyses FOR SELECT USING (auth.uid() = user_id);

-- Analysis Edits: Audit tracking restricted to author
CREATE POLICY "Users can select own edits" ON public.analysis_edits FOR SELECT USING (auth.uid() = user_id);
```

---

## 4. Input Sanitization & File Upload Defense

1. **Zero Raw HTML Injection**:
   - Model predictions, stakeholder quotes, and user inputs are strictly rendered as React text nodes.
   - Document snippet previews are sanitized using **DOMPurify** before rendering.

2. **File Upload Verification**:
   - Maximum file size: **10 MB**.
   - Triple verification:
     1. Extension check (`.json`, `.pdf`, `.xlsx`, `.txt`).
     2. MIME-type validation via Dropzone.
     3. **Binary Magic Bytes Inspection**: Reads initial binary header bytes in memory:
        - PDF: validates `%PDF-` (`0x25, 0x50, 0x44, 0x46, 0x2D`).
        - XLSX: validates ZIP container signature `PK\x03\x04` (`0x50, 0x4B, 0x03, 0x04`).
        - Rejects Windows PE executables (`MZ`) and Linux ELF binaries.

---

## 5. Security Headers (Recommended Production Configuration)

When deploying to Vercel, Netlify, or Cloudflare Pages, the following headers are configured:

```http
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https://api.pwnedpasswords.com https://*.supabase.co https://*.ngrok-free.app; img-src 'self' data:;
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
```
