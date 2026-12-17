window.MusafirAuth = {
  login(credentials) { return window.MusafirApi.request(window.MUSAFIR_CONFIG.endpoints.login, { method: 'POST', body: credentials }); },
  register(profile) { return window.MusafirApi.request(window.MUSAFIR_CONFIG.endpoints.register, { method: 'POST', body: profile }); },
  setSession(token) { window.MusafirApi.setToken(token); }
};
