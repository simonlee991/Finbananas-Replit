import { appParams } from '@/lib/app-params';

/**
 * Returns the correct post-login redirect URL.
 * When running inside the builder iframe, window.location.href points to the
 * internal iframe URL — not the public app URL. We use appParams.appBaseUrl
 * (the public app origin) combined with the current pathname so the auth flow
 * lands back inside the app at the right page.
 */
export function getLoginReturnUrl() {
    const base = appParams.appBaseUrl
        ? appParams.appBaseUrl.replace(/\/$/, '')
        : '';
    const path = window.location.pathname + window.location.search;
    return base ? `${base}${path}` : path;
}