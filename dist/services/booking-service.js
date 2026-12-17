window.MusafirBookings = {
  create(booking) { return window.MusafirApi.request(window.MUSAFIR_CONFIG.endpoints.bookings, { method: 'POST', body: booking }); }
};
