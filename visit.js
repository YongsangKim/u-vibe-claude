(() => {
  const ID = 'G-Q4DLNEPN07';
  window.visit = () => {};
  let off = false;
  try {
    const me = new URLSearchParams(location.search).get('me');
    if (me === '1') localStorage.setItem('visit-off', '1');
    if (me === '0') localStorage.removeItem('visit-off');
    off = localStorage.getItem('visit-off') === '1';
  } catch {}
  if (off || location.hostname !== 'uvibe.kr') return;
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  gtag('js', new Date());
  gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
  window.visit = (name) => gtag('event', name);
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.append(s);
})();
