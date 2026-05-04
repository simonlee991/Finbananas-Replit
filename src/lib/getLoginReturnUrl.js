/**
 * Returns the correct post-login redirect URL.
 * Always uses the canonical public domain so users are redirected
 * to www.finbananas.com after authentication, regardless of what
 * domain they originally accessed the app from (e.g. the base44 subdomain).
 */
export function getLoginReturnUrl() {
    const CANONICAL_ORIGIN = 'https://www.finbananas.com';
    const currentPath = window.location.pathname + window.location.search;
    return `${CANONICAL_ORIGIN}${currentPath}`;
}