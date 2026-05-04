import { appParams } from '@/lib/app-params';

/**
 * Returns the correct post-login redirect URL.
 *
 * When running inside the builder iframe, window.location.href points to an
 * internal preview URL — not the public app URL. We derive the public origin
 * from appParams.fromUrl (set when the app was first loaded) so the auth flow
 * lands back in the public app at the correct page after login.
 */
export function getLoginReturnUrl() {
    const currentPath = window.location.pathname + window.location.search;

    // Try to get the public origin from fromUrl (the app's original entry URL)
    try {
        if (appParams.fromUrl) {
            const fromOrigin = new URL(appParams.fromUrl).origin;
            // Only use it if it differs from our current origin (i.e. we're in an iframe)
            // OR always use it — it's always the right public base
            return `${fromOrigin}${currentPath}`;
        }
    } catch (e) {
        // fromUrl wasn't a valid URL, fall through
    }

    // Try appBaseUrl as fallback
    try {
        if (appParams.appBaseUrl) {
            const base = appParams.appBaseUrl.replace(/\/$/, '');
            return `${base}${currentPath}`;
        }
    } catch (e) {
        // ignore
    }

    // Last resort: just use the current full URL
    return window.location.href;
}