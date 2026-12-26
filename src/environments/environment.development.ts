<<<<<<< HEAD
﻿// Development environment (used via fileReplacements in angular.json).
export const environment = {
  production: false,
  appName: 'MadWin',
  /** Local MadWin.BackEnd API. */
  apiBaseUrl: 'http://localhost:5080/api',
=======
// Development environment (used via fileReplacements in angular.json).
//
// Same-origin development: `ng serve` proxies `/api` to the backend (see
// proxy.conf.json), so requests stay same-origin exactly as they will in
// production behind the reverse proxy — no CORS and no developer-certificate
// warnings in the browser.
export const environment = {
  production: false,
  appName: 'MadWin',
  /** Empty = same origin. The dev-server proxy maps `/api` → https://localhost:7080. */
  apiBaseUrl: '',
>>>>>>> f4e83cc3a36ca332222043f9519f8203bf2adb33
};
