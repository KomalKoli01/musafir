window.MusafirAuth = {
  login(credentials) { return window.MusafirApi.request(window.MUSAFIR_CONFIG.endpoints.login, { method: 'POST', body: credentials }); },
  register(profile) { return window.MusafirApi.request(window.MUSAFIR_CONFIG.endpoints.register, { method: 'POST', body: profile }); },
  googleLogin(credential) { return window.MusafirApi.request(window.MUSAFIR_CONFIG.endpoints.googleLogin, { method: 'POST', body: { credential } }); },
  setSession(token) { window.MusafirApi.setToken(token); }
};
