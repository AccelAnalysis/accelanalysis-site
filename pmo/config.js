// Public Firebase web config (not a secret; access is enforced by Firebase Auth + Firestore rules).
window.PMO_CONFIG = {
  "firebase": {
    "apiKey": "AIzaSyCaFjHOMdcnoyhyPw8IYtJQFm1P0x0h-NM",
    "authDomain": "accelopportunityhub.firebaseapp.com",
    "projectId": "accelopportunityhub",
    "appId": "1:187001356181:web:faa4a78c629a33b8b2409c"
  },
  "sdkVersion": "12.8.0",
  "collection": "pmo_portfolio",
  "document": "current"
};

// Same-origin auth: when the portal is served from this Firebase project's own Hosting domains,
// use the current host as authDomain so the Google sign-in handler (/__/auth/handler) and its
// helper iframe are first-party. This keeps sign-in state intact on iOS Safari (ITP) and other
// browsers that restrict cross-site storage. Other hosts (e.g. accelanalysis.com) keep the default.
(function () {
  var h = window.location.hostname;
  if (h === "accelopportunityhub.web.app" || h === "accelopportunityhub.firebaseapp.com") {
    window.PMO_CONFIG.firebase.authDomain = h;
  }
})();
