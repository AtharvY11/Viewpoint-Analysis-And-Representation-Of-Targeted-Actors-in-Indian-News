/**
 * HaveIBeenPwned k-anonymity range API integration
 * Never sends the password or its full hash across the network.
 */
export async function checkBreachedPassword(password: string): Promise<{ isBreached: boolean; breachCount: number }> {
  if (!password || password.length < 4) {
    return { isBreached: false, breachCount: 0 };
  }

  try {
    // 1. Calculate SHA-1 hash of the password
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-1', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const fullHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();

    // 2. K-Anonymity: First 5 hex chars as prefix
    const prefix = fullHash.substring(0, 5);
    const suffix = fullHash.substring(5);

    // 3. Fetch matching suffixes from HaveIBeenPwned range API
    const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      method: 'GET',
      headers: {
        'Add-Padding': 'true', // Prevents response size side-channel
      },
    });

    if (!response.ok) {
      // If network fails, don't block user
      return { isBreached: false, breachCount: 0 };
    }

    const text = await response.text();
    const lines = text.split('\r\n');

    for (const line of lines) {
      const [hashSuffix, countStr] = line.split(':');
      if (hashSuffix && hashSuffix.trim().toUpperCase() === suffix) {
        const count = parseInt(countStr.trim(), 10) || 1;
        return { isBreached: true, breachCount: count };
      }
    }

    return { isBreached: false, breachCount: 0 };
  } catch (err) {
    console.warn('HaveIBeenPwned check bypassed due to network error:', err);
    return { isBreached: false, breachCount: 0 };
  }
}
