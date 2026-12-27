/* Layout selection uses coarse browser signals and the existing local preference. */
const BenOSDevice = (() => {
  const forms = ['desktop', 'phone', 'watch'];
  const preference = 'benos_form';
  const matches = query => typeof matchMedia === 'function' && matchMedia(query).matches;

  function isAppleWatch() {
    const ua = navigator.userAgent || '';
    if (/\b(?:Apple\s*Watch|watchOS|Watch OS|Watch\d+,\d+)\b/i.test(ua)) return true;
    // Some watch web views announce themselves as iPhones.
    return /iPhone|iPod/i.test(ua) && screen.width >= 100 && screen.width <= 240 &&
      screen.height >= screen.width && screen.height <= 285 && screen.height / screen.width < 1.35;
  }

  function detect() {
    const ua = navigator.userAgent || '';
    const coarse = matches('(pointer: coarse)') && !matches('(pointer: fine)');
    const touchOnly = !matches('(any-pointer: fine)') && (coarse || navigator.maxTouchPoints > 0);
    const short = Math.min(screen.width, screen.height);
    const long = Math.max(screen.width, screen.height);
    const watchUA = /\b(?:Galaxy Watch|Pixel Watch|smartwatch|Wear\s*OS|Android Watch|Tizen Wearable)\b/i;
    // Samsung Browser for Watch can expose the same platform and Mobile tokens as a Galaxy phone.
    const samsungMobile = /\bSamsungBrowser\//i.test(ua) && /\bMobile\b/i.test(ua);
    const watchScreen = short >= 100 && long / short <= 1.18 && long <= (samsungMobile ? 520 : 300);
    if (isAppleWatch() || watchUA.test(ua) || (touchOnly && watchScreen)) return 'watch';
    if (navigator.userAgentData?.mobile === true || /iPhone|iPod|Android.+Mobile|Windows Phone|IEMobile|BlackBerry|BB10|Opera Mini/i.test(ua)) return 'phone';
    return coarse && (short || Math.min(innerWidth, innerHeight)) <= 520 ? 'phone' : 'desktop';
  }

  function savedForm() {
    try {
      const saved = localStorage.getItem(preference);
      return forms.includes(saved) ? saved : null;
    } catch {
      return null;
    }
  }

  function resolve(requested, detected) {
    return forms.includes(requested) ? requested : savedForm() || detected;
  }

  function choose(form, entry = location.href) {
    if (form !== null && !forms.includes(form)) return;
    const url = new URL(entry, location.href);
    url.searchParams.delete('form');
    url.searchParams.delete('watchApp');
    try {
      if (form === null) localStorage.removeItem(preference);
      else localStorage.setItem(preference, form);
    } catch {
      if (form) url.searchParams.set('form', form);
    }
    location.replace(url.href);
  }

  return { detect, isAppleWatch, savedForm, resolve, choose };
})();
