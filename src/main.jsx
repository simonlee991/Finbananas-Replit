import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'

// If this page loaded inside a popup with an access_token (OAuth callback),
// redirect the parent/opener window to the same URL and close the popup.
// This fixes post-OAuth redirect landing inside the popup on iOS Safari / mobile.
(function handleOAuthPopupRedirect() {
  try {
    const params = new URLSearchParams(window.location.search);
    const hasToken = params.has('access_token');
    const isPopup = !!(window.opener && window.opener !== window);

    if (hasToken && isPopup) {
      // Send the full URL (with token) to the parent window and close popup
      window.opener.location.href = window.location.href;
      window.close();
      return; // Don't render the app in the popup
    }
  } catch (e) {
    // Cross-origin opener or other error — fall through and render normally
  }
})();

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)