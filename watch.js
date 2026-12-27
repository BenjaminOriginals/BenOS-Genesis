(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const watch = $('#watch');
  const nav = $('#navigation');
  const shape = new URLSearchParams(location.search).get('shape');
  const apple = shape === 'apple' || (shape !== 'round' && BenOSDevice.isAppleWatch());
  if (apple) {
    watch.classList.add('apple');
    // Start at twelve o'clock so the same progress values trace the rectangular bezel.
    for (const ring of all('.edge-ring')) {
      ring.setAttribute('viewBox', '0 0 100 118');
      for (const circle of ring.querySelectorAll('circle')) {
        const path = document.createElementNS(ring.namespaceURI, 'path');
        path.setAttribute('d', 'M50 3 H77 A20 20 0 0 1 97 23 V95 A20 20 0 0 1 77 115 H23 A20 20 0 0 1 3 95 V23 A20 20 0 0 1 23 3 Z');
        for (const name of ['id', 'class', 'pathLength', 'stroke-dasharray', 'visibility']) {
          if (circle.hasAttribute(name)) path.setAttribute(name, circle.getAttribute(name));
        }
        circle.replaceWith(path);
      }
    }
  }
  const clocks = [true, false].map(hour12 => new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit', hour12 }));
  const dateFormat = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  const icons = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    steps: '<ellipse cx="8" cy="8" rx="2.6" ry="4.5" fill="currentColor"/><ellipse cx="16" cy="14" rx="2.6" ry="4.5" fill="currentColor"/><path d="M8 15v2m8 4v1"/>',
    drop: '<path d="M12 3c-3 4-6 7.5-6 11a6 6 0 0 0 12 0c0-3.5-3-7-6-11Z" fill="currentColor"/>',
    moon: '<path d="M20 15A8.5 8.5 0 1 1 9 4a7.5 7.5 0 0 0 11 11Z" fill="currentColor"/>',
    wifi: '<path d="M3 9a14 14 0 0 1 18 0M6 12a9 9 0 0 1 12 0m-9 3a4.5 4.5 0 0 1 6 0"/><circle cx="12" cy="19" r=".7" fill="currentColor"/>',
    dnd: '<circle cx="12" cy="12" r="8"/><path d="M8 12h8"/>',
    mute: '<path d="M4 10h3l4-4v12l-4-4H4z" fill="currentColor"/><path d="m15 9 5 6m0-6-5 6"/>',
    audio: '<path d="M4 10h3l4-4v12l-4-4H4z" fill="currentColor"/><path d="M15 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10"/>',
    device: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 1 1 8 0v3"/>',
    previous: '<path d="M19 5l-9 7 9 7ZM10 5l-9 7 9 7Z" fill="currentColor" stroke="none"/>',
    next: '<path d="m5 5 9 7-9 7Zm9 0 9 7-9 7Z" fill="currentColor" stroke="none"/>',
    play: '<path d="m8 4 12 8-12 8Z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M7 5h4v14H7Zm7 0h4v14h-4Z" fill="currentColor" stroke="none"/>',
    star: '<path d="m12 3 2.8 5.7 6.3.9-4.6 4.4 1.1 6.3-5.6-3-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z" fill="currentColor" stroke="none"/>',
    mic: '<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0m-7 7v3m-3 0h6"/>',
    note: '<path d="M10 16.5V4c3 0 3.5 4 7.5 4v3c-2.1 0-3.4-.75-4.5-1.7v7.2a4.5 3.6 0 1 1-3-3.15Z" fill="currentColor" stroke="none"/>',
    bell: '<path d="M5 17c2-2 2-4 2-7a5 5 0 0 1 10 0c0 3 0 5 2 7ZM10 20a2 2 0 0 0 4 0"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
  };
  const apps = {
    ai: 'BenAI', messages: 'Messages', phone: 'Phone', music: 'BenMusic', health: 'BenHealth',
    weather: 'Weather', calendar: 'Calendar', clock: 'Clock', settings: 'Settings'
  };
  const darkIconApps = new Set(['ai', 'music', 'health', 'weather', 'calendar', 'clock', 'settings']);
  function paintIcon(element, name) {
    element.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
  }

  function appIconSource(app, dark = false) {
    if (app === 'phone' || app === 'messages') return `watch-icons/${app}.svg`;
    return `watch-icons/${app}${dark && darkIconApps.has(app) ? '-dark' : ''}.png`;
  }

  function paintApp(element, app) {
    const image = new Image();
    image.alt = '';
    image.dataset.appIcon = app;
    image.src = appIconSource(app);
    element.replaceChildren(image);
  }

  all('[data-icon]').forEach(el => paintIcon(el, el.dataset.icon));
  all('[data-app]').forEach(el => paintApp(el, el.dataset.app));

  function load(key, fallback) {
    try { return JSON.parse(localStorage.getItem(`benos_watch_${key}`)) ?? fallback; }
    catch { return fallback; }
  }

  function save(key, value) {
    try {
      if (value === null) localStorage.removeItem(`benos_watch_${key}`);
      else localStorage.setItem(`benos_watch_${key}`, JSON.stringify(value));
    } catch { /* Watch controls also work with temporary storage. */ }
  }

  const storedControls = load('controls', {});
  const prefs = {
    hour24: typeof storedControls.hour24 === 'boolean' ? storedControls.hour24 : !Intl.DateTimeFormat(undefined, {hour:'numeric'}).resolvedOptions().hour12,
    privateStats: storedControls.privateStats === true,
    speed: [0,1,2].includes(storedControls.speed) ? storedControls.speed : 1,
    haptics: storedControls.haptics !== false,
    quiet: storedControls.quiet === true,
    still: storedControls.still === true,
    darkIcons: storedControls.darkIcons === true,
    mute: storedControls.mute === true,
    brightness: Math.max(30, Math.min(100, Number(storedControls.brightness) || 100))
  };
  const paths = ['home'];
  const current = () => paths[paths.length - 1];
  const orbit = $('#orbit');
  const appleLauncherHeader = $('.apple-launcher-header');
  const orbitSelection = $('#orbit-selection');
  const orbitName = $('#orbit-name');
  const arcColors = {
    ai: ['#ac18ff', '#365eff'], messages: ['#35dffa', '#70ee66'],
    phone: ['#7be438', '#ffe260'], music: ['#ff28f6', '#9822ff'],
    health: ['#ff3649', '#7855ff'], weather: ['#198cff', '#43efff'],
    calendar: ['#ff693d', '#f33567'], clock: ['#ac57ff', '#435aff'],
    settings: ['#7d828c', '#e5e8ef']
  };
  const arc = $('.launcher-arc');
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  let orbitPosition = 0;
  let orbitFrame = 0;
  let orbitDestination = null;
  let wheelEnd = 0;
  let wheelTarget = null;
  const orbitStep = () => watch.clientWidth * [.38, .29, .22][prefs.speed];
  const orbitApps = Object.entries(apps).map(([app, label]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'app-icon';
    button.dataset.go = app;
    button.setAttribute('aria-label', label);
    button.title = label;
    paintApp(button, app);
    if (apple) {
      const caption = document.createElement('span');
      caption.textContent = label;
      button.append(caption);
    }
    orbit.append(button);
    return button;
  });

  function orbitIndex(position) {
    return (Math.round(position) % orbitApps.length + orbitApps.length) % orbitApps.length;
  }

  function positionOrbit() {
    orbitApps.forEach((button, i) => {
      const angle = (i - orbitPosition) * Math.PI * 2 / orbitApps.length;
      const depth = Math.cos(angle);
      const front = (depth + 1) / 2;
      const hidden = front < .12;
      // Buttons are one fifth of the dial, so a 170% translation traces a 34% radius.
      button.style.transform = `translate3d(${Math.sin(angle) * 170}%, ${-depth * 170}%, 0)`;
      button.style.opacity = front ** 1.25;
      button.style.setProperty('--orbit-scale', .5 + .33 * front ** 6);
      if (hidden && button === document.activeElement) orbitSelection.focus({ preventScroll: true });
      if (button.getAttribute('aria-hidden') !== String(hidden)) {
        button.tabIndex = hidden ? -1 : 0;
        button.setAttribute('aria-hidden', hidden);
      }
    });
    const selected = orbitApps[orbitIndex(orbitPosition)];
    if (arc.dataset.selected !== selected.dataset.go) {
      arc.dataset.selected = selected.dataset.go;
      const [start, end] = arcColors[selected.dataset.go];
      arc.style.setProperty('--arc-start', start);
      arc.style.setProperty('--arc-end', end);
      const label = selected.title;
      orbitName.textContent = label;
      orbitSelection.setAttribute('aria-label', `Open ${label}`);
    }
  }

  function stopOrbit() {
    cancelAnimationFrame(orbitFrame);
    clearTimeout(wheelEnd);
    wheelTarget = null;
    orbitDestination = null;
  }

  function snapOrbit(target = Math.round(orbitPosition)) {
    stopOrbit();
    const start = orbitPosition;
    if (prefs.still || motionPreference.matches || target === start) {
      orbitPosition = orbitIndex(target);
      positionOrbit();
      return;
    }
    orbitDestination = target;
    const startTime = performance.now();
    function animate(now) {
      const t = Math.max(0, Math.min(1, (now - startTime) / 215));
      orbitPosition = t < 1 ? target + (start - target) * (1 - t) ** 3 : orbitIndex(target);
      positionOrbit();
      if (t < 1) orbitFrame = requestAnimationFrame(animate);
      else orbitDestination = null;
    }
    orbitFrame = requestAnimationFrame(animate);
  }

  function openOrbitApp(button) {
    stopOrbit();
    orbitPosition = orbitApps.indexOf(button);
    openScreen(button.dataset.go);
  }

  function renderScreen(previous) {
    const active = current();
    const screen = document.getElementById(active);
    watch.classList.toggle('at-home', active === 'home');
    if (active === 'stopwatch') paintStopwatch();
    if (active === 'thread' && (previous !== 'quick' || $('#compose').hidden)) loadMessages('thread');
    if (active === 'messages') loadMessages('threads');
    if (active === 'notifications' || active === 'sleep') hideBanner();
    if (active === 'replies') replyOptions();
    if (active === 'health-history') loadHealthHistory();
    if (active === 'ai') { voiceFeedback = false; paintAsk(); paintDevice(); }
    if (previous === 'ai' && active !== 'ai') {
      quickAsk = false;
      stopListening();
    }
    if (previous === 'apps' && active !== 'apps') {
      stopOrbit();
      orbitPosition = orbitIndex(orbitPosition);
    }
    all('.screen').forEach(el => { el.hidden = el !== screen; });
    screen.tabIndex = -1;
    nav.hidden = active === 'sleep';
    nav.setAttribute('aria-label', active === 'home' ? 'Open app launcher' : 'Back');
  }

  let quickAsk = false;
  let launchPoint = null;
  watch.classList.add('at-home');
  function prepareScreen(target) {
    if (target === 'stopwatch') paintStopwatch();
    if (target === 'laps') paintLaps();
    if (target === 'ai') paintAsk();
    if (target === 'apps' && !apple) positionOrbit();
    if (target === 'live') paintLiveActivities();
    if (target === 'weather') refreshWeather();
    if (target === 'music' && audio.preload === 'none') audio.preload = 'metadata';
    if (target === 'health-history') {
      historyVersion++;
      $('#health-history-metric').textContent = healthMetrics[healthMetric].label;
      $('#health-history-rows').replaceChildren();
      $('#health-history-status').textContent = 'Loading…';
      $('#health-history-list').scrollTop = 0;
    }
    if (['advanced','benid'].includes(target)) checkAccount();
    if (target === 'calendar') paintCalendar();
    if (['ai','calendar','health','health-detail','phone','messages','pair','notifications','live'].includes(target)) requestSync();
  }

  function routeTo(target) {
    // Quick Settings is a temporary sheet. Launching Settings dismisses it.
    const base = current() === 'quick' ? paths.slice(0, -1) : paths;
    const existing = base.indexOf(target);
    return existing < 0 ? [...base, target] : base.slice(0, existing + 1);
  }
  const backRoute = () => paths.length > 1 ? paths.slice(0, -1) : routeTo('apps');
  let transition = null;
  let historyVersion = 0; // bumped by prepareScreen; read by loadHealthHistory

  for (const event of ['animationend', 'animationcancel']) {
    watch.addEventListener(event, ({ target, animationName }) => {
      if (animationName === 'benos-entrance-window') target.classList.remove('entering');
      if (animationName === 'benos-face-dock') $('#home').classList.remove('face-arriving');
      if (animationName === 'benos-battery-fill') target.parentElement?.classList.remove('battery-arriving');
    });
  }

  function beginTransition(route, direction) {
    const from = document.getElementById(current());
    const to = document.getElementById(route.at(-1));
    const previousFocus = from.contains(document.activeElement) ? document.activeElement : null;
    const fromWasInert = from.inert, toWasInert = to.inert;
    from.classList.remove('entering', 'face-arriving');
    from.querySelector('.battery-arriving')?.classList.remove('battery-arriving');
    prepareScreen(to.id);
    from.inert = to.inert = true;
    const launcher = (from.id === 'home' && to.id === 'apps') || (from.id === 'apps' && to.id === 'home');
    const forward = route.length > paths.length || (from.id === 'quick' && route.length === paths.length);
    const overlay = to.id === 'quick' || (from.id === 'quick' && !forward);
    const quickSheet = quickAsk && !overlay && (to.id === 'ai' || from.id === 'ai');
    const incomingOnTop = launcher || overlay || quickSheet ? forward : direction !== null || forward;
    from.style.zIndex = incomingOnTop ? '0' : '1';
    to.style.zIndex = incomingOnTop ? '1' : '0';
    to.hidden = false;
    watch.classList.add('transitioning');
    const appLaunch = forward && !direction && !quickSheet && launchPoint;
    launchPoint = null;
    const layers = launcher
      ? [$('#home'), $('#apps'), orbit, ...(apple ? [appleLauncherHeader] : [orbitSelection, arc])]
      : [from, to];
    const movesNav = from.id === 'home' || to.id === 'home';
    if (movesNav) layers.push(nav);
    transition = { from, to, route, direction, progress: 0, forward, layers, launcher, overlay, quickSheet, movesNav, appLaunch,
      previousFocus, fromWasInert, toWasInert };
    drawTransition(0);
  }

  function screenFrames(progress) {
    const frames = contentFrames(progress);
    if (transition.movesNav) {
      const home = transition.from.id === 'home' ? 1 - progress : progress;
      frames.push({ transform: `translateY(${-25 * home}%)` });
    }
    return frames;
  }

  function contentFrames(progress) {
    const { direction, forward, launcher } = transition;
    if (transition.appLaunch) {
      const { x, y } = transition.appLaunch;
      const left = 1 - progress;
      return [
        { opacity: 1 - .76 * progress, transform: `scale(${1 - .13 * progress})` },
        { opacity: Math.min(1, progress * 2.5), transform: `translate(${x * left}px,${y * left}px) scale(${1 - .78 * left})`, borderRadius: `${50 * left}%` }
      ];
    }
    if (transition.overlay) {
      const reveal = forward ? progress : 1 - progress;
      const base = { opacity: 1 - reveal * .45 };
      const sheet = { transform: `translateY(${(reveal - 1) * 100}%)` };
      return forward ? [base, sheet] : [sheet, base];
    }
    if (transition.quickSheet) {
      const reveal = forward ? progress : 1 - progress;
      const sheet = { opacity: reveal, transform: `translateY(${(1 - reveal) * 18}%)` };
      const base = { opacity: 1 - reveal * .22 };
      return forward ? [base, sheet] : [sheet, base];
    }
    if (launcher) {
      // The face recedes under the sheet. The icons and heading settle at different depths.
      const reveal = forward ? progress : 1 - progress;
      const remaining = 1 - reveal;
      return [
        { transform: `translateY(${-12 * reveal}%) scale(${1 - .15 * reveal})`, opacity: 1 - .72 * reveal },
        { transform: `translateY(${100 * remaining}%)` },
        { transform: `translateY(${10 * remaining}%) scale(${1 - .22 * remaining})`, opacity: 1 - .55 * remaining },
        ...(apple
          ? [{ transform: `translateY(${35 * remaining}%)`, opacity: reveal }]
          : [
              { transform: `translate(-50%, ${-29 + 70 * remaining}%) scale(${1 - .14 * remaining})`, opacity: reveal },
              { transform: `scaleX(${1 - .6 * remaining})`, opacity: reveal }
            ])
      ];
    }
    if (direction) {
      const [x, y] = direction;
      return [progress, progress - 1].map(offset => ({ transform: `translate(${offset * x * 100}%, ${offset * y * 100}%)` }));
    }
    return [
      { opacity: forward ? 1 : 1 - progress, transform: `scale(${1 - progress * (forward ? .07 : .14)})` },
      { opacity: forward ? progress : .55 + .45 * progress, transform: `scale(${1 - (1 - progress) * (forward ? .14 : .07)})` }
    ];
  }

  function drawTransition(progress) {
    transition.progress = progress;
    const frames = screenFrames(progress);
    transition.layers.forEach((layer, i) => Object.assign(layer.style, frames[i]));
  }

  function settleTransition(commit) {
    const { from, to, route, progress, layers, launcher, forward, appLaunch,
      previousFocus, fromWasInert, toWasInert } = transition;
    const motion = !prefs.still && !motionPreference.matches && !!from.animate;
    // These lists first populate when the route commits.
    const deferredEntrance = ['messages', 'thread', 'replies', 'health-history'].includes(to.id);
    const finish = () => {
      if (commit) {
        paths.splice(0, paths.length, ...route);
        renderScreen(from.id);
        if (forward && deferredEntrance && motion && !motionPreference.matches) to.classList.add('entering');
      } else to.hidden = true;
      if (transition.appLaunch) to.style.borderRadius = '';
      from.inert = fromWasInert;
      to.inert = toWasInert;
      for (const el of layers) {
        el.style.transform = el.style.opacity = el.style.zIndex = '';
      }
      watch.classList.remove('transitioning');
      const timerReady = transition.timerReady;
      transition = null;
      if (commit && timerReady) { openScreen('clock'); return; }
      if (commit) to.focus({ preventScroll: true });
      else previousFocus?.focus({ preventScroll: true });
    };
    const end = commit ? 1 : 0;
    if (motion && commit) {
      if (from.id === 'sleep' && to.id === 'home') to.classList.add('face-arriving');
      if (forward && !deferredEntrance) to.classList.add('entering');
    }
    if (!motion || progress === end) { finish(); return; }
    const first = screenFrames(progress), last = screenFrames(end);
    const remaining = Math.abs(end - progress);
    const duration = appLaunch ? 360 : launcher ? 240 + 140 * remaining : 240 + 80 * remaining;
    const options = { duration, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' };
    const animations = layers.map((el, i) => {
      const frames = [first[i], last[i]];
      if (transition.appLaunch && el === to) {
        frames.splice(1, 0, { offset: .78, opacity: 1, transform: 'translate(0px,0px) scale(1.028)', borderRadius: '5%' });
      }
      return el.animate(frames, options);
    });
    const cancelAnimations = () => {
      animations.forEach(animation => animation.cancel());
    };
    const onMotionChange = () => { if (motionPreference.matches) cancelAnimations(); };
    motionPreference.addEventListener('change', onMotionChange);
    const finishAnimations = () => {
      motionPreference.removeEventListener('change', onMotionChange);
      cancelAnimations();
      finish();
    };
    Promise.all(animations.map(animation => animation.finished)).then(finishAnimations, finishAnimations);
  }

  function goTo(route) {
    const from = current(), to = route.at(-1);
    if (transition || from === to) return;
    let direction = null;
    if (to === 'quick') direction = [0, 1];
    else if (from === 'quick') direction = [0, -1];
    else if (from === 'home' && to === 'live') direction = [-1, 0];
    else if (from === 'live' && to === 'home') direction = [1, 0];
    else if (from === 'home' && to === 'notifications') direction = [1, 0];
    else if (from === 'notifications' && to === 'home') direction = [-1, 0];
    else if (from === 'home' && to === 'apps') direction = [0, -1];
    else if (from === 'apps' && to === 'home') direction = [0, 1];
    beginTransition(route, direction);
    settleTransition(true);
  }

  function openScreen(target) {
    if (transition) return;
    goTo(routeTo(target));
  }

  function navigate() {
    goTo(backRoute());
  }

  const readouts = all('[data-time]');
  const date = $('[data-date]');
  function clockText(value) {
    return clocks[Number(prefs.hour24)].formatToParts(value).filter(part => part.type !== 'dayPeriod').map(part => part.value).join('').trim();
  }

  function paintClock() {
    const now = new Date();
    const time = clockText(now);
    readouts.forEach(el => {
      if (el.textContent === time) return;
      el.textContent = time;
      el.dateTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    });
    const day = dateFormat.format(now);
    if (date.textContent !== day) date.textContent = day;
  }

  function paintNetwork() {
    $('#network-state').textContent = navigator.onLine ? 'Online' : 'Offline';
    $('#network-icon').classList.toggle('online', navigator.onLine);
  }

  const timerNote = time => ({ id: 'timer-' + time, time, app: 'clock', title: 'Timer finished', body: 'Time’s up' });
  const previousAlert = load('timer_alert', 0);
  let timerNotes = load('timer_notifications', Number.isFinite(previousAlert) && previousAlert > 0 ? [timerNote(previousAlert)] : []);
  let dismissedNotes = load('dismissed_notifications', []);
  if (!Array.isArray(timerNotes)) timerNotes = [];
  timerNotes = timerNotes.filter(note => note?.app === 'clock' && Number.isFinite(new Date(note.time).getTime()));
  if (!Array.isArray(dismissedNotes)) dismissedNotes = [];
  let notes = [], notesSignature, bannerTimer, bannerNote;
  const banner = $('#watch-banner');

  function pairedNotes() {
    if (!device) return [];
    if (!Array.isArray(device.notifications)) {
      return device.messages && device.unread ? [{
        id: (pairing?.pair || '') + '-messages-' + device.unread, app: 'messages',
        title: device.unread === 1 ? '1 unread message' : device.unread + ' unread messages'
      }] : [];
    }
    return device.notifications.filter(note => note && Object.hasOwn(apps, note.app) && (note.app !== 'messages' || device.messages) &&
      (!note.time || Number.isFinite(new Date(note.time).getTime())))
      .map(note => ({ ...note, id: (pairing?.pair || '') + '-' + note.id }));
  }
  function hideBanner() {
    clearTimeout(bannerTimer);
    banner.hidden = true;
    bannerNote = null;
  }
  function dismissNotes(ids) {
    timerNotes = timerNotes.filter(note => !ids.includes(note.id));
    dismissedNotes = [...new Set([...dismissedNotes, ...ids])].slice(-100);
    save('timer_notifications', timerNotes);
    save('dismissed_notifications', dismissedNotes);
    if (ids.includes(bannerNote?.id)) hideBanner();
    paintNotifications();
  }
  function notificationCard(note, isBanner = false) {
    const row = document.createElement('article');
    row.className = 'watch-note';
    row.dataset.note = note.id;
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'watch-note-open';
    const icon = document.createElement('i');
    icon.dataset.app = note.app;
    paintApp(icon, note.app);
    icon.firstElementChild.src = appIconSource(note.app, prefs.darkIcons);
    const text = document.createElement('span');
    const meta = document.createElement('small');
    meta.textContent = apps[note.app] + (note.time ? ' · ' + clockText(new Date(note.time)) : '');
    const title = document.createElement('b');
    title.textContent = note.title;
    text.append(meta, title);
    if (note.body) {
      const body = document.createElement('span');
      body.textContent = note.body;
      text.append(body);
    }
    open.append(icon, text);
    open.onclick = event => {
      if (transition || (suppressClick && event.detail > 0)) return;
      if (note.app === 'messages' && note.peer && device?.messages) {
        peer = { peer: note.peer, name: note.name || 'Messages' };
        $('#peer-name').textContent = peer.name;
        $('#compose').hidden = true;
        if (current() === 'thread') loadMessages('thread');
        else goTo([...routeTo('messages'), 'thread']);
      } else openScreen(note.app);
      dismissNotes([note.id]);
    };
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'watch-note-close';
    close.setAttribute('aria-label', 'Dismiss ' + note.title);
    paintIcon(close, 'close');
    close.onclick = () => {
      if (isBanner) hideBanner();
      else dismissNotes([note.id]);
    };
    row.append(open, close);
    return row;
  }
  function showBanner(note) {
    if (prefs.quiet || document.hidden || current() === 'notifications' || current() === 'sleep') return;
    hideBanner();
    bannerNote = note;
    banner.replaceChildren(notificationCard(note, true));
    banner.hidden = false;
    bannerTimer = setTimeout(hideBanner, 8000);
  }
  function paintNotifications() {
    notes = [...timerNotes, ...pairedNotes()].filter(note => !dismissedNotes.includes(note.id))
      .sort((a, b) => (b.time || 0) - (a.time || 0));
    const signature = JSON.stringify(notes);
    if (signature === notesSignature) return;
    notesSignature = signature;
    $('#notification-list').replaceChildren(...notes.map(note => notificationCard(note)));
    $('#notifications-empty').hidden = !!notes.length;
    $('#notifications-clear').hidden = !notes.length;
  }

  const charge = $('#charging');
  $('#power-bolt').innerHTML = BATT_IC.charging;
  let chargingBefore, chargeTimeout;
  const previewCharge = new URLSearchParams(location.search).get('preview') === 'charging';
  function showCharging(level, preview = false) {
    clearTimeout(chargeTimeout);
    charge.style.setProperty('--charge-level', level + '%');
    $('#power-level').textContent = level + '%';
    $('#power-caption').textContent = preview ? 'Charging preview' : level === 100 ? 'Fully charged' : 'Charging';
    charge.hidden = false;
    chargeTimeout = setTimeout(() => { charge.hidden = true; }, 3200);
  }
  function chargeFeedback(battery, level) {
    const charging = !!battery?.charging;
    if (!previewCharge) {
      if (charging && chargingBefore === false) showCharging(level);
      else if (!charging) charge.hidden = true;
      else if (!charge.hidden) {
        charge.style.setProperty('--charge-level', level + '%');
        $('#power-level').textContent = level + '%';
        $('#power-caption').textContent = level === 100 ? 'Fully charged' : 'Charging';
      }
    }
    chargingBefore = battery ? charging : undefined;
  }
  function paintBattery(battery, firstReading = false) {
    const known = Number.isFinite(battery?.level);
    const level = known ? Math.round(battery.level * 100) : 0;
    const animateFill = firstReading && current() === 'home' && !transition && !prefs.still && !motionPreference.matches;
    chargeFeedback(battery, level);
    const state = !known ? 'unknown' : level >= 100 ? 'full' : battery.charging ? 'charging' :
      level <= 5 ? 'critical' : level <= 20 ? 'low' : 'normal';
    const label = known ? 'Battery ' + level + '%' + (state === 'charging' ? ', charging' : '') : 'Battery unavailable';
    $('.face-status').setAttribute('aria-label', 'Quick Settings, ' + label);
    for (const el of all('[data-battery]')) {
      const appearance = animateFill && el.closest('#home') ? 'battery-arriving' : '';
      el.innerHTML = known ? battPill(state, level, appearance) : '<span class="bt s-unknown"><span class="bt-in">–</span></span>';
      el.title = label;
    }
  }
  paintBattery();
  if (previewCharge) showCharging(68, true);
  if (navigator.getBattery) navigator.getBattery().then(battery => {
    for (const event of ['levelchange','chargingchange']) battery.addEventListener(event, () => paintBattery(battery));
    paintBattery(battery, true);
  }).catch(() => {});

  const audio = new Audio();
  audio.preload = 'none';
  const tracks = [
    { title: 'BenOS Theme', artist: 'Benjamin Originals', color: '#FF3DF7', file: 'benos-theme.mp3' },
    { title: 'BenOS Theme | Epic Remaster', artist: 'Joeforestx', color: '#e8b910', file: 'epic-remaster.mp3' },
    { title: 'Cool Beat 808', artist: 'Saturn 64', color: '#6943ff', file: 'cool-beat-808.mp3' }
  ];
  const music = $('#music');
  const storedFavorites = load('favorites', []);
  const favorites = new Set(Array.isArray(storedFavorites) ? storedFavorites : []);
  const play = $('#play');
  const musicRing = $('#music-ring');
  const progress = $('#track-progress');
  const seek = $('#seek');
  const songs = tracks.map((track, index) => {
    const button = document.createElement('button');
    const cover = $('.music-art').firstElementChild.cloneNode(true);
    const name = document.createElement('span');
    name.textContent = track.title.replace('BenOS Theme | ', '');
    button.append(cover, name);
    paintCover(cover, track);
    button.title = track.title + ' · ' + track.artist;
    button.onclick = () => {
      if (transition) return;
      if (index !== trackIndex) {
        setTrack(index);
        playTrack();
      } else if (audio.paused) playTrack();
      navigate();
    };
    $('#song-list').append(button);
    return button;
  });
  seek.oninput = () => {
    if (Number.isFinite(audio.duration)) audio.currentTime = audio.duration * Number(seek.value) / 100;
    paintTrack();
  };
  let trackIndex = 0;
  let musicError = false;
  let playAttempt = 0;

  function elapsed(seconds) {
    return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
  }

  function paintCover(cover, track) {
    let hash = 0;
    for (const char of track.title) hash = (hash * 31 + char.charCodeAt(0)) % 997;
    cover.style.setProperty('--cover', track.color);
    cover.style.setProperty('--tilt', (hash % 25 - 12) + 'deg');
  }

  function paintTrack() {
    const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
    const ratio = duration ? Math.min(100, audio.currentTime * 100 / duration) : 0;
    seek.disabled = !duration;
    seek.value = ratio;
    seek.style.setProperty('--played', ratio + '%');
    seek.setAttribute('aria-valuetext', elapsed(audio.currentTime) + ' of ' + elapsed(duration));
    musicRing.setAttribute('stroke-dasharray', `${ratio} 100`);
    musicRing.style.visibility = ratio ? 'visible' : 'hidden';
    progress.textContent = musicError ? 'Audio unavailable' : `${elapsed(audio.currentTime)}${duration ? ` / ${elapsed(duration)}` : ''}`;
    $('#music').classList.toggle('playing', !audio.paused);
    if (play.dataset.icon !== (audio.paused ? 'play' : 'pause')) {
      play.dataset.icon = audio.paused ? 'play' : 'pause';
      paintIcon(play, play.dataset.icon);
    }
    play.setAttribute('aria-label', audio.paused ? 'Play' : 'Pause');
    songs[trackIndex].classList.toggle('starred', favorites.has(tracks[trackIndex].file));
    $('#favorite').setAttribute('aria-pressed', favorites.has(tracks[trackIndex].file));
  }

  function setTrack(index) {
    playAttempt++;
    trackIndex = (index + tracks.length) % tracks.length;
    const track = tracks[trackIndex];
    music.style.setProperty('--cover', track.color);
    paintCover($('.music-art').firstElementChild, track);
    songs.forEach((song, i) => song.setAttribute('aria-current', i === trackIndex));
    audio.src = `watch-audio/${track.file}`;
    musicError = false;
    $('#track-name').textContent = track.title.replace('BenOS Theme | ', '');
    $('#track-name').title = track.title;
    $('#track-artist').textContent = track.artist;
    paintTrack();
  }

  async function playTrack() {
    const attempt = ++playAttempt;
    musicError = false;
    if (audio.error) audio.load();
    try { await audio.play(); }
    catch (error) {
      if (attempt === playAttempt && error.name !== 'AbortError') musicError = true;
    }
    paintTrack();
  }

  function skipTrack(direction) {
    const wasPlaying = !audio.paused;
    setTrack(trackIndex + direction);
    if (wasPlaying) playTrack();
  }

  ['durationchange', 'timeupdate', 'play', 'pause', 'ended'].forEach(event => audio.addEventListener(event, paintTrack));
  audio.addEventListener('error', () => { musicError = true; paintTrack(); });

  function paintControls() {
    audio.muted = prefs.mute;
    if (prefs.quiet) hideBanner();
    for (const icon of all('[data-app-icon]')) {
      const source = appIconSource(icon.dataset.appIcon, prefs.darkIcons);
      if (icon.getAttribute('src') !== source) icon.src = source;
    }
    watch.classList.toggle('reduced-motion', prefs.still);
    watch.classList.toggle('private-stats', prefs.privateStats);
    paintClock();
    all('[data-toggle]').forEach(el => el.setAttribute('aria-pressed', prefs[el.dataset.toggle]));
    paintBrightness();
  }

  const brightness = $('#brightness');
  function paintBrightness() {
    $('#dimmer').style.opacity = (100 - prefs.brightness) / 100;
    brightness.value = prefs.brightness;
    brightness.setAttribute('aria-valuetext', prefs.brightness + '%');
    $('.brightness').style.setProperty('--level', (prefs.brightness - 30) / 70);
  }

  const recovered = load('timer', null);
  const validTimer = recovered && Number.isFinite(recovered.duration) && recovered.duration > 0 && recovered.duration < 6000 &&
    Number.isFinite(recovered.remaining) && recovered.remaining >= 0 && recovered.remaining <= recovered.duration &&
    (recovered.endsAt === null || Number.isFinite(recovered.endsAt));
  let timer = validTimer ? recovered : null;

  function secondsLeft() {
    if (timer.endsAt === null) return timer.remaining;
    return Math.min(timer.duration, Math.max(0, Math.ceil((timer.endsAt - Date.now()) / 1000)));
  }

  function paintTimer() {
    const left = timer ? secondsLeft() : 600;
    if (timer?.endsAt != null && left === 0) {
      const note = timerNote(timer.endsAt);
      timerNotes = [note, ...timerNotes].slice(0, 16);
      timer.endsAt = null;
      timer.remaining = 0;
      save('timer', timer);
      save('timer_notifications', timerNotes);
      paintNotifications();
      showBanner(note);
      $('#timer-status').textContent = 'Timer finished';
      if (prefs.haptics && !prefs.quiet && typeof navigator.vibrate === 'function' && !document.hidden) navigator.vibrate([160, 80, 160]);
    }
    $('#timer-display').textContent = elapsed(left);
    $('#clock').classList.toggle('finished', left === 0);
    $('#clock').classList.toggle('ai-timer', timer?.source === 'ai');
    $('#edit-timer').hidden = !!timer;
    $('#clock h1').textContent = left === 0 ? 'Time’s up' : timer && !timer.endsAt ? 'Paused' : 'Timer';
    $('#timer-ring').style.setProperty('--timer-progress', `${timer ? Math.min(100, left / timer.duration * 100) : 100}%`);
    $('#timer-presets').hidden = timer !== null;
    $('#timer-controls').hidden = timer === null;
    $('#timer-toggle').textContent = left === 0 ? 'Restart' : timer?.endsAt == null ? 'Resume' : 'Pause';
  }

  $('#timer-form').onsubmit = event => {
    event.preventDefault();
    const duration = Number($('#minutes').value) * 60 + Number($('#seconds').value);
    if (duration > 0 && duration < 6000) startTimer(duration);
  };
  function startTimer(duration, source = 'clock') {
    timer = { source, duration, remaining: duration, endsAt: Date.now() + duration * 1000 };
    save('timer', timer);
    $('#timer-status').textContent = 'Timer started for ' + elapsed(duration);
    if (source === 'clock') openScreen('clock');
    paintTimer();
  }

  function toggleTimer() {
    if (!timer) return;
    if (timer.endsAt === null) {
      timer.remaining ||= timer.duration;
      timer.endsAt = Date.now() + timer.remaining * 1000;
    } else {
      timer.remaining = secondsLeft();
      if (!timer.remaining) { paintTimer(); return; }
      timer.endsAt = null;
    }
    save('timer', timer);
    paintTimer();
  }

  const service = 'https://benai-server.benjaminoriginals.workers.dev';
  let account = null;
  const idState = $('#id-state');
  const advancedAllowed = () => !!account || !!device?.linked || !!pairing?.confirmedPhone;

  function paintAccess() {
    const allowed = advancedAllowed();
    $('#advanced-panel').hidden = !allowed;
    $('#locked-settings').hidden = allowed;
    $('#advanced-entry').textContent = allowed ? 'Advanced' : 'Advanced · Locked';

    idState.textContent = account || device?.linked ? 'BenID connected' : 'Sign into BenID on your paired phone or desktop.';
    $('#sign-out').hidden = !account;
    $('#speed').textContent = 'Swipe · ' + ['Slow', 'Normal', 'Fast'][prefs.speed];
  }

  async function accountCall(op, body) {
    const response = await fetch(service + '/v1/acct/' + op, {
      method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body)
    });
    return response.json();
  }

  function setAccount(session) {
    account = session;
    try {
      if (session) sessionStorage.setItem('watchBenID', JSON.stringify(session));
      else sessionStorage.removeItem('watchBenID');
    } catch {}
    idState.textContent = session ? 'Signed in' : '';
    paintAccess();
  }

  async function checkAccount() {
    let saved = account;
    try { saved ||= JSON.parse(sessionStorage.getItem('watchBenID')); } catch {}
    if (!saved?.token || !saved.aid) return;
    const before = account;
    const result = await accountCall('me', { aid: saved.aid, token: saved.token }).catch(() => null);
    if (account !== before) return;
    if (result?.ok && result.aid === saved.aid) setAccount({ aid: saved.aid, token: saved.token });
    else if (result?.error === 'signed-out') setAccount(null);
    else { account = null; paintAccess(); }
  }

  $('#sign-out').onclick = () => {
    const session = account;
    setAccount(null);
    accountCall('signout', session).catch(() => { idState.textContent = 'Signed out locally.'; });
  };

  let pairing = load('pairing', null);
  if (typeof pairing?.pair !== 'string' || !pairing.pair || !pairing.key || pairing.me == null) pairing = null;
  let connection = 'idle', device = null, lastSync = 0;
  let city = load('city', ''), weatherRequest = 0, forecastAt = 0;
  let recognition = null, callPending = false;
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  const requests = new Map();
  const channel = createWatchLink(service, state => {
    connection = state;
    if (state !== 'online') clearDevice();
    paintDevice();
    requestSync();
  }, message => {
    if (message.type === 'snapshot') {
      const wasEnabled = device?.messages;
      const previous = device && new Set(pairedNotes().map(note => note.id));
      device = message;
      if (!device.messages && wasEnabled) {
        if (bannerNote?.app === 'messages') hideBanner();
        clearMessages();
      }
      if (device.messages && !sending && !transition && !document.hidden) {
        if (current() === 'messages') loadMessages('threads', 0, !!wasEnabled);
        if (current() === 'thread' && peer) loadMessages('thread', 0, true);
      }
      if (pairing && pairing.confirmedPhone !== !!message.phone) {
        pairing.confirmedPhone = !!message.phone;
        save('pairing', pairing);
      }
      lastSync = Date.now();
      paintDevice();
      if (previous) {
        const newest = pairedNotes().find(note => !previous.has(note.id) && !dismissedNotes.includes(note.id));
        if (newest) showBanner(newest);
      }
    } else if (message.type === 'locked') {
      clearDevice();
      paintDevice();
    } else if (message.type === 'refresh') requestSync();
    else if (message.type === 'result') requests.get(message.id)?.(message);
  }, () => {
    pairing = null;
    save('pairing', null);
  });

  function connectWatch() {
    channel.resume(pairing);
    refreshWeather();
  }

  function clearDevice() {
    device = null;
    if (bannerNote && !bannerNote.id.startsWith('timer-')) hideBanner();
    $('#health-history-rows').replaceChildren();
    $('#health-history-status').textContent = 'Connect to view history.';
    clearMessages();
    stopListening();
    for (const finish of requests.values()) finish({ error: 'Reconnect your paired device.' });
    showAnswer('BenAI', 'Connect your paired device.');
    setDialValue('number', '');
  }

  function requestSync() {
    if (connection === 'online') channel.send({ type: 'sync' });
  }

  function request(type, data = {}) {
    return new Promise((resolve, reject) => {
      if (!device) return reject(Error('Connect your paired device.'));
      const id = crypto.getRandomValues(new Uint32Array(3)).join('-');
      const timeout = setTimeout(() => finish({ error: 'Device did not respond.' }), 30000);
      function finish(result) {
        clearTimeout(timeout);
        requests.delete(id);
        if (result.error) reject(Error(result.error));
        else resolve(result);
      }
      requests.set(id, finish);
      if (!channel.send({ type, id, ...data })) finish({ error: 'Connection lost.' });
    });
  }

  $('#pair-form').onsubmit = event => {
    event.preventDefault();
    const code = $('#code').value.trim();
    if (!/^[0-9]{6}$/.test(code)) return;
    channel.join({ code, name: 'Genesis Watch', kind: 'watch' }, link => {
      pairing = link;
      save('pairing', pairing);
      setDialValue('code', '');
      channel.resume(link);
    });
  };
  $('#unlink').onclick = () => {
    if (!pairing || confirm('Disconnect this watch?')) channel.forget();
  };

  function paintDevice() {
    const connected = !!device;
    paintAsk();
    const joining = ['connecting','waiting'].includes(connection);
    const needsCode = !pairing && !joining;
    const instructions = 'Get a code in Settings → Phone & Desktop → Pair Watch.';
    $('#pair-title').textContent = connected ? (device.phone ? 'Phone connected' : 'Desktop connected') : 'Pair device';
    $('#pair-form').hidden = !needsCode;
    $('#unlink').hidden = needsCode;
    $('#unlink').textContent = pairing ? 'Unpair' : 'Cancel';
    $('#pair-state').textContent = connected ? (device.linked ? 'BenID linked' : 'Connected for BenAI') :
      pairing ? (connection === 'online' ? 'Unlock the paired device.' : 'Open BenOS and confirm ' + pairing.pair.slice(-5)) :
      joining ? 'Connecting…' : ['expired','failed'].includes(connection) ? 'Check the code and try again.' : instructions;
    $('#ai-pair').hidden = connected;
    $('#ai-pair').textContent = pairing ? 'Connection' : 'Pair device';
    $('.voice-actions').hidden = !connected;
    $('#voice').disabled = !Speech;
    $('.voice-live').disabled = !Speech;
    if (!recognition && !liveMode && !voiceFeedback) $('#voice-status').textContent = connected && !Speech ? 'Voice recognition unavailable in this browser.' : connected ? 'BenAI ' + device.model :
      pairing ? 'Open and unlock BenOS on your paired device.' : 'Pair a phone or desktop to ask BenAI.';
    paintNotifications();
    paintAccess();
    paintPhone();
    paintCalendar();
    paintHealth();
  }

  const moods = ['Very unpleasant', 'Unpleasant', 'Neutral', 'Pleasant', 'Very pleasant'];
  const healthMetrics = {
    steps: { label: 'Steps', ring: 'pink', goal: 'goalSteps', icon: 'steps', options: [100, 500, 1000, -100, -500, -1000] },
    water: { label: 'Water', ring: 'cyan', goal: 'goalWater', icon: 'drop', options: [1, 2, -1] },
    sleep: { label: 'Sleep', ring: 'violet', goal: 'goalSleep', icon: 'moon', options: [5, 6, 7, 7.5, 8, 9] },
    mindful: { label: 'Mindfulness', goal: 'goalMindful', options: [1, 5, 10, -5] },
    mood: { label: 'State of Mind', options: [0, 1, 2, 3, 4] },
    weight: { label: 'Weight' },
    pushups: { label: 'Push-Ups', unit: 'reps', options: [5, 10, 20] },
    situps: { label: 'Sit-Ups', unit: 'reps', options: [5, 10, 20] },
    squats: { label: 'Squats', unit: 'reps', options: [5, 10, 20] },
    lunges: { label: 'Lunges', unit: 'reps', options: [5, 10, 20] },
    plank: { label: 'Plank', unit: 'sec', options: [15, 30, 60] },
    workouts: { label: 'Workout history', unit: 'reps' }
  };
  let healthMetric = 'steps', healthBusy = false, healthDraft = '', healthRetry = null;
  const healthButtons = Object.entries(healthMetrics).map(([key, metric]) => {
    const button = document.createElement('button');
    button.type = 'button';
    const label = document.createElement('span');
    label.textContent = metric.label;
    const value = document.createElement('b');
    if (metric.icon) {
      const icon = document.createElement('i');
      icon.className = metric.ring;
      icon.dataset.icon = metric.icon;
      paintIcon(icon, metric.icon);
      button.append(icon);
    }
    button.append(label, value);
    button.onclick = () => showHealthMetric(key);
    $('#health-metrics').append(button);
    return { key, value };
  });

  function healthText(key, value, unit, compact = false) {
    if (key === 'mood') return moods[value ?? -1] || 'Not logged';
    if (key === 'weight' && !value) return 'Not logged';
    const number = Number(value) || 0;
    const amount = number.toLocaleString(undefined, { maximumFractionDigits: 1 });
    if (key === 'steps') return compact ? amount : amount + ' steps';
    if (key === 'water') return amount + (number === 1 ? ' cup' : ' cups');
    if (key === 'sleep') {
      const minutes = Math.round(number * 60);
      const hours = Math.floor(minutes / 60);
      return compact || minutes % 60 === 0 ? amount + ' h' : (hours ? hours + ' h ' : '') + minutes % 60 + ' min';
    }
    const suffix = key === 'weight' ? (unit || 'kg') : key === 'mindful' ? 'min' : healthMetrics[key].unit;
    return amount + ' ' + suffix;
  }

  function paintHealth() {
    const health = device?.health;
    const faceHealth = device?.phone ? health : null;
    for (const [key, metric] of Object.entries(healthMetrics)) {
      if (!metric.ring) continue;
      const amount = faceHealth?.[key];
      const fraction = faceHealth?.[metric.goal] > 0 ? Math.min(1, Math.max(0, amount / faceHealth[metric.goal])) : 0;
      for (const ring of all(`.face .edge-ring .${metric.ring}:not(.ring-track)`)) {
        const track = ring.parentElement.querySelector(`.ring-track.${metric.ring}`);
        const length = parseFloat(track.getAttribute('stroke-dasharray'));
        const filled = length * fraction;
        ring.setAttribute('stroke-dasharray', `${filled} ${100 - filled}`);
        ring.setAttribute('visibility', fraction > 0 ? 'visible' : 'hidden');
      }
      for (const label of all(`[data-health-value="${key}"]`)) {
        label.textContent = Number.isFinite(amount) ? healthText(key, amount, null, true) : 'N/A';
      }
    }
    $('#home .face-health').setAttribute('aria-label', ['BenHealth', ...all('#home [data-health-value]').map(label =>
      healthMetrics[label.dataset.healthValue].label + ' ' + label.textContent)].join(', '));
    $('#health-connect').hidden = !!health?.day;
    $('#health-day').textContent = health?.day
      ? new Date(health.day + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })
      : 'Today';
    for (const { key, value } of healthButtons) {
      const amount = health?.[key] ?? health?.workouts?.[key];
      value.textContent = key === 'workouts' ? '' : health ? healthText(key, amount, health.unit) : 'N/A';
    }
    const amount = health?.[healthMetric] ?? health?.workouts?.[healthMetric];
    $('#health-total').textContent = health ? healthText(healthMetric, amount, health.unit) : 'N/A';
    for (const button of all('#health-options button')) button.disabled = healthBusy || !health?.day;
    $('#health-history-button').disabled = !health?.day;
  }

  function showHealthMetric(key) {
    if (transition) return;
    healthMetric = key;
    if (key === 'workouts') { openScreen('health-history'); return; }
    const metric = healthMetrics[key];
    $('#health-title').textContent = metric.label;
    $('#health-log-status').hidden = true;
    const options = $('#health-options');
    options.replaceChildren();
    $('#health-entries').scrollTop = 0;
    const addButton = (label, action, ariaLabel) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      if (ariaLabel) button.setAttribute('aria-label', ariaLabel);
      button.onclick = action;
      options.append(button);
    };
    if (key === 'weight') {
      healthDraft = '';
      const value = document.createElement('output');
      value.textContent = 'Enter weight · ' + (device?.health?.unit || 'kg');
      options.append(value);
      options.classList.add('weight-entry');
      for (const digit of '123456789.0') addButton(digit, () => {
        if (healthDraft.length < 5 && (digit !== '.' || !healthDraft.includes('.'))) healthDraft += digit;
        value.textContent = healthDraft;
      });
      addButton('⌫', () => { healthDraft = healthDraft.slice(0, -1); value.textContent = healthDraft || 'Enter weight'; }, 'Delete digit');
      addButton('Save', () => saveHealthEntry(key, Number(healthDraft)));
    } else {
      options.classList.remove('weight-entry');
      for (const amount of metric.options) {
        const label = healthText(key, Math.abs(amount));
        addButton(key === 'sleep' || key === 'mood' ? label : (amount < 0 ? '−' : '+') + label, () => saveHealthEntry(key, amount));
      }
    }
    paintHealth();
    openScreen('health-detail');
  }

  async function saveHealthEntry(key, value) {
    const health = device?.health;
    if (transition || healthBusy || !health?.day) return;
    const status = $('#health-log-status');
    status.hidden = false;
    if (key === 'weight' && !(value > 0 && value <= 700)) {
      status.textContent = 'Enter a weight from 0.1 to 700 ' + health.unit + '.';
      return;
    }
    const { day, unit } = health;
    const pair = pairing?.pair;
    const attempt = { metric: key, value, day, unit, pair };
    const sameAttempt = healthRetry && Object.keys(attempt).every(name => healthRetry[name] === attempt[name]);
    const entry = sameAttempt ? healthRetry.entry : crypto.getRandomValues(new Uint32Array(3)).join('-');
    healthRetry = { ...attempt, entry };
    healthBusy = true;
    status.textContent = 'Saving…';
    paintHealth();
    try {
      const result = await request('health-log', { metric: key, value, day, unit, entry });
      if (device && pairing?.pair === pair && result.health) device.health = result.health;
      healthRetry = null;
      status.textContent = 'Logged';
    } catch (error) {
      status.textContent = error.message;
      requestSync();
    } finally {
      healthBusy = false;
      paintHealth();
    }
  }

  async function loadHealthHistory() {
    const version = historyVersion;
    const metric = healthMetric;
    const status = $('#health-history-status');
    const rows = $('#health-history-rows');
    try {
      const result = await request('health-history', { metric });
      if (version !== historyVersion || current() !== 'health-history' || metric !== healthMetric || !device) return;
      for (const entry of result.history || []) {
        const row = document.createElement('li');
        const date = document.createElement('time');
        date.dateTime = entry.day;
        date.textContent = new Date(entry.day + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        const value = document.createElement('b');
        value.textContent = healthText(metric, entry.value, entry.unit);
        row.append(date, value);
        rows.append(row);
      }
      status.textContent = rows.childElementCount ? '' : 'No earlier activity logged.';
    } catch (error) {
      if (version === historyVersion && metric === healthMetric && current() === 'health-history') status.textContent = error.message;
    }
  }

  function paintCalendar() {
    const now = new Date();
    $('#calendar-date').textContent = now.toLocaleDateString(undefined, { month: 'long', day: 'numeric' });
    const week = $('#week');
    week.replaceChildren();
    for (let i = 0; i < 7; i++) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i - now.getDay());
      const cell = document.createElement('span');
      cell.textContent = date.toLocaleDateString(undefined, { weekday: 'narrow' }) + '\n' + date.getDate();
      if (i === now.getDay()) cell.className = 'today';
      week.append(cell);
    }
    $('#agenda').textContent = device?.next ? device.next.time + ' · ' + device.next.title :
      device ? 'No more events today' : 'Pair to show your agenda';
  }

  function paintPhone() {
    const active = device?.active;
    $('#dial-form').hidden = !device?.ready || !!active;
    $('#end-call').hidden = !active;
    $('#phone-pair').hidden = !!device?.ready;
    const select = $('#contacts');
    const contacts = Array.isArray(device?.contacts) ? device.contacts.filter(c => c?.number) : [];
    const signature = JSON.stringify(contacts);
    if (signature !== select.dataset.list) {
      select.dataset.list = signature;
      const chosen = select.value;
      select.replaceChildren(new Option('Contacts', ''));
      for (const contact of contacts) select.add(new Option(contact.name, contact.number));
      select.hidden = select.length === 1;
      select.value = contacts.some(c => c.number === chosen) ? chosen : '';
    }
    if (!callPending) $('#call-status').textContent = active ? active.name + ' · ' + active.state :
      !device ? (pairing ? 'Connect your paired device.' : 'Pair a phone or desktop.') :
      !device.linked ? 'Link BenID in the paired device’s Settings.' :
      device.ready ? (device.phone ? 'Audio on paired phone' : 'Audio on paired desktop') :
      device.hasLine ? 'Connecting to BenPhone…' : 'Open BenPhone on your paired device to check your BenID number.';
  }
  $('#contacts').onchange = event => { setDialValue('number', event.target.value); };
  $('#dial-form').onsubmit = async event => {
    event.preventDefault();
    const number = $('#number').value;
    if (!/^236[2-9]\d{6}$/.test(number)) { $('#call-status').textContent = 'Choose a contact or dial a BenPhone number.'; return; }
    if (callPending || !device?.ready || !confirm('Call ' + number + ' using your paired device?')) return;
    callPending = true;
    $('#call-status').textContent = 'Calling…';
    try {
      const result = await request('call', { number });
      if (!result.started) throw Error('Unable to call.');
      requestSync();
    } catch (error) { $('#call-status').textContent = error.message; }
    finally { callPending = false; }
  };
  $('#end-call').onclick = async () => {
    try { await request('hang'); requestSync(); }
    catch (error) { $('#call-status').textContent = error.message; }
  };

  const pages = [];
  let page = 0;
  function paintPage() {
    $('#response').textContent = pages[page];
    $('#previous-page').hidden = page === 0;
    $('#next-page').hidden = page >= pages.length - 1;
  }
  function showAnswer(title, text) {
    $('#model-name').textContent = title;
    pages.length = 0;
    page = 0;
    let rest = text.trim();
    while (rest.length > 66) {
      const space = rest.lastIndexOf(' ', 66);
      const end = space > 32 ? space : 66;
      pages.push(rest.slice(0, end));
      rest = rest.slice(end).trimStart();
    }
    pages.push(rest);
    paintPage();
  }
  $('#previous-page').onclick = () => { page--; paintPage(); };
  $('#next-page').onclick = () => { page++; paintPage(); };
  let asking = false;
  let liveMode = false, voiceFeedback = false, voiceTimeout, spoken;
  let speechGate = 0, ignoredResults = 0, liveTurnId = 0;
  const aiScreen = $('#ai');
  const voiceStatus = $('#voice-status');
  let voiceMeter, voicePulse;
  function paintAsk() {
    $('#greeting').textContent = quickAsk ? 'Quick Ask' : liveMode ? 'BenAI Live' : 'Hi there,';
    aiScreen.classList.toggle('in-live', liveMode);
    aiScreen.classList.toggle('quick-ask', quickAsk);
    aiScreen.classList.toggle('voice-sheet', liveMode || quickAsk || !!recognition);
    $('#quick-ask-dismiss').hidden = !quickAsk;
    const backdrop = $('#ai-backdrop');
    if (aiScreen.classList.contains('voice-sheet') && !backdrop.firstChild) {
      const face = $('#home').cloneNode(true);
      face.removeAttribute('id');
      face.classList.remove('screen');
      face.hidden = false;
      face.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
      backdrop.append(face);
    }
    if (!aiScreen.classList.contains('voice-sheet')) backdrop.replaceChildren();
    $('.voice-live').textContent = liveMode ? 'End' : 'Live';
    $('.voice-live').setAttribute('aria-pressed', liveMode);
  }

  async function ask(text) {
    if (!device || !text.trim() || asking || transition || current() !== 'ai') return;
    asking = true;
    stopListening();
    showAnswer('BenAI', 'Thinking…');
    $('#answer').classList.add('thinking');
    const answerRoute = [...paths.slice(0, paths.indexOf('ai') + 1), 'answer'];
    goTo(answerRoute);
    try {
      const result = await request('ask', { text });
      showAnswer(result.model === 'lite' ? 'BenAI Lite' : 'BenAI Essential', result.text);
      if (Number.isInteger(result.minutes) && result.minutes > 0 && result.minutes <= 99) {
        startTimer(result.minutes * 60, 'ai');
        if (transition?.to.id === 'answer') transition.timerReady = true;
        else if (current() === 'answer' && !transition) openScreen('clock');
      }
      requestSync();
    } catch (error) { showAnswer('BenAI', error.message); }
    finally { asking = false; $('#answer').classList.remove('thinking'); }
  }
  function voiceEnergy(level, releaseAfter = 0) {
    clearTimeout(voicePulse);
    aiScreen.style.setProperty('--voice-energy', level);
    if (releaseAfter) voicePulse = setTimeout(() => voiceEnergy(0), releaseAfter);
  }
  async function startVoiceMeter(session) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!quickAsk || !Audio || !navigator.mediaDevices?.getUserMedia) return;
    let stream, context;
    try {
      // Use an existing microphone grant. Otherwise speech events animate the glow.
      const permission = await navigator.permissions?.query({ name: 'microphone' });
      if (permission?.state !== 'granted' || recognition !== session) return;
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (recognition !== session) { stream.getTracks().forEach(track => track.stop()); return; }
      context = new Audio();
      const analyser = context.createAnalyser();
      analyser.fftSize = 512;
      context.createMediaStreamSource(stream).connect(analyser);
      const samples = new Float32Array(analyser.fftSize);
      let energy = 0;
      const interval = setInterval(() => {
        if (context.state !== 'running' || aiScreen.dataset.voice !== 'listening') { energy = 0; return; }
        analyser.getFloatTimeDomainData(samples);
        const rms = Math.sqrt(samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length);
        const target = Math.min(1, Math.max(0, (rms - .012) * 11));
        energy += (target - energy) * (target > energy ? .64 : .29);
        voiceEnergy(energy.toFixed(2));
      }, 50);
      voiceMeter = {
        context,
        stop() {
          clearInterval(interval);
          stream.getTracks().forEach(track => track.stop());
          context.close().catch(() => {});
        }
      };
      context.resume().catch(() => {});
    } catch {
      stream?.getTracks().forEach(track => track.stop());
      context?.close().catch(() => {});
    }
  }
  function voiceState(phase, message) {
    if (aiScreen.dataset.voice !== phase) voiceEnergy(0);
    aiScreen.dataset.voice = phase;
    paintAsk();
    voiceStatus.classList.remove('scroll-list');
    voiceStatus.textContent = message;
  }
  function releaseRecognition() {
    clearTimeout(voiceTimeout);
    voiceMeter?.stop();
    voiceMeter = null;
    const session = recognition;
    recognition = null;
    if (session) {
      session.onstart = session.onresult = session.onerror = session.onend = null;
      session.onspeechstart = session.onspeechend = null;
      try { session.abort(); } catch {}
    }
  }
  function stopListening(message) {
    liveTurnId++;
    releaseRecognition();
    liveMode = false;
    voiceFeedback = !!message;
    if (spoken) { spoken = null; window.speechSynthesis.cancel(); }
    voiceState('idle', message || (device ? 'BenAI ' + device.model : 'Connect your paired device.'));
  }
  function resumeLive(message = 'Listening…') {
    if (!recognition) { stopListening('Microphone session ended. Tap Live to resume.'); return; }
    speechGate = performance.now() + 380;
    voiceState('listening', message);
  }

  async function voiceTurn(text, continuous) {
    const turn = ++liveTurnId;
    voiceState('thinking', 'Thinking…');
    try {
      const result = await request('ask', { text });
      if (turn !== liveTurnId || current() !== 'ai') return;
      if (Number.isInteger(result.minutes) && result.minutes > 0 && result.minutes <= 99) {
        stopListening();
        startTimer(result.minutes * 60, 'ai');
        openScreen('clock');
        return;
      }
      const reply = result.text || 'Try asking another way.';
      const finishReply = message => {
        if (continuous) { resumeLive(message); return; }
        voiceFeedback = true;
        voiceState('idle', reply);
        voiceStatus.classList.add('scroll-list');
        requestSync();
      };
      voiceState('speaking', reply);
      if (!continuous) voiceStatus.classList.add('scroll-list');
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance || prefs.mute) {
        finishReply(reply);
        return;
      }
      const utterance = spoken = new SpeechSynthesisUtterance(reply.replace(/[*#`]/g, ''));
      utterance.lang = navigator.language || 'en-US';
      utterance.onstart = () => { if (quickAsk && spoken === utterance) voiceEnergy(.56, 450); };
      utterance.onboundary = event => {
        if (quickAsk && spoken === utterance) voiceEnergy(event.name === 'sentence' ? .65 : .9, 180);
      };
      utterance.onend = () => {
        if (spoken !== utterance) return;
        spoken = null;
        finishReply();
      };
      utterance.onerror = () => { if (spoken === utterance) { spoken = null; finishReply(reply); } };
      speechSynthesis.speak(utterance);
    } catch (error) { if (turn === liveTurnId) stopListening(error.message); }
  }
  function startRecognition() {
    let session;
    try { session = recognition = new Speech(); }
    catch { stopListening('Speech recognition could not start in this browser.'); return; }
    session.lang = navigator.language || 'en-US';
    session.interimResults = true;
    session.continuous = liveMode;
    ignoredResults = 0;
    speechGate = 0;
    voiceFeedback = true;
    voiceState('starting', 'Opening microphone…');
    voiceTimeout = setTimeout(() => stopListening('Microphone did not start. Check browser permissions.'), 10000);
    session.onstart = () => {
      clearTimeout(voiceTimeout);
      if (!liveMode) voiceTimeout = setTimeout(() => stopListening('No speech heard. Tap to try again.'), 18000);
      voiceState('listening', 'Listening…');
      startVoiceMeter(session);
    };
    const speechActivity = (level, duration) => {
      if (quickAsk && recognition === session && voiceMeter?.context.state !== 'running' && aiScreen.dataset.voice === 'listening') {
        voiceEnergy(level, duration);
      }
    };
    session.onspeechstart = () => speechActivity(.6);
    session.onspeechend = () => speechActivity(0);
    session.onresult = event => {
      if (recognition !== session) return;
      if (liveMode && (aiScreen.dataset.voice !== 'listening' || performance.now() < speechGate)) {
        // Discard anything picked up while processing or reading a reply aloud.
        ignoredResults = event.results.length;
        return;
      }
      let final = '', interim = '';
      for (let index = Math.max(ignoredResults, event.resultIndex ?? 0); index < event.results.length; index++) {
        const result = event.results[index];
        const text = result?.[0]?.transcript || '';
        if (result.isFinal === false) interim += ' ' + text;
        else final += ' ' + text;
      }
      if (interim.trim()) {
        voiceState('listening', interim.trim());
        speechActivity(.84, 370);
      }
      final = final.trim();
      if (!final) return;
      if (!liveMode) {
        if (quickAsk) { releaseRecognition(); voiceTurn(final, false); }
        else ask(final);
        return;
      }
      ignoredResults = event.results.length;
      if (/^(end live|stop live)[.!]?$/i.test(final)) { stopListening(); return; }
      voiceTurn(final, true);
    };
    session.onend = () => {
      if (recognition !== session) return;
      if (liveMode && ['thinking', 'speaking'].includes(aiScreen.dataset.voice)) {
        releaseRecognition();
        return;
      }
      stopListening(liveMode ? 'Microphone session ended. Tap Live to resume.' : 'No speech heard. Tap to try again.');
    };
    session.onerror = event => {
      const errors = {
        'not-allowed': 'Allow microphone access in your browser.',
        'service-not-allowed': 'Speech recognition is blocked in this browser.',
        'audio-capture': 'Microphone unavailable. Check your audio input.',
        network: 'Speech service unavailable. Check your connection.',
        'no-speech': 'No speech heard. Tap to try again.'
      };
      stopListening(errors[event.error] || 'Voice input unavailable. Tap to retry.');
    };
    try { session.start(); } catch { stopListening('Microphone could not start. Check browser permissions.'); }
  }
  function listen(live = false) {
    if (recognition || liveMode || (quickAsk && ['thinking', 'speaking'].includes(aiScreen.dataset.voice))) { stopListening(); return; }
    if (!device || !Speech || asking) return;
    liveMode = live;
    paintAsk();
    startRecognition();
  }

  async function weatherJSON(url) {
    const response = await fetch(url);
    if (!response.ok) throw Error();
    return response.json();
  }
  let pendingForecast = false;
  let zone = sunTimeZone();
  async function refreshWeather() {
    const tz = sunTimeZone();
    if (zone !== tz && !city) { zone = tz; forecastAt = 0; pendingForecast = false; }
    if (pendingForecast || Date.now() - forecastAt < 600000) return;
    const generation = ++weatherRequest;
    pendingForecast = true;
    const name = city || (tz.includes('/') ? tz.split('/').pop().replaceAll('_', ' ') : '');
    $('#conditions').textContent = 'Updating…';
    $('#place').textContent = name || 'Your area';
    try {
      let place;
      if (!city && SUN_TZ[tz]) {
        const [latitude, longitude] = SUN_TZ[tz];
        place = { name, latitude, longitude };
      } else if (name) {
        const found = await weatherJSON('https://geocoding-api.open-meteo.com/v1/search?count=8&name=' + encodeURIComponent(name));
        place = found.results?.find(entry => entry.timezone === tz) || found.results?.[0];
      }
      if (!place && !city) {
        const year = new Date().getFullYear();
        const offset = Math.max(new Date(year, 0, 1).getTimezoneOffset(), new Date(year, 6, 1).getTimezoneOffset());
        place = { name: 'Your area', latitude: 40, longitude: -offset / 4 };
      }
      if (!place) throw Error();
      const params = new URLSearchParams({ latitude: place.latitude, longitude: place.longitude, timezone: 'auto',
        current: 'temperature_2m,weather_code', daily: 'temperature_2m_max,temperature_2m_min', forecast_days: 1,
        temperature_unit: navigator.language === 'en-US' ? 'fahrenheit' : 'celsius' });
      const data = await weatherJSON('https://api.open-meteo.com/v1/forecast?' + params);
      const code = data.current.weather_code;
      const weather = { place: place.name, temp: data.current.temperature_2m, hi: data.daily.temperature_2m_max[0], lo: data.daily.temperature_2m_min[0],
        phrase: code === 0 ? 'Clear' : code <= 3 ? 'Cloudy' : code <= 48 ? 'Fog' : code >= 95 ? 'Storms' :
          (code >= 71 && code <= 77) || code >= 85 ? 'Snow' : 'Rain' };
      if (generation !== weatherRequest) return;
      const temp = value => value == null ? '—' : Math.round(value) + '°';
      $('#temperature').textContent = temp(weather.temp);
      $('#place').textContent = weather.place;
      $('#range').textContent = 'H ' + temp(weather.hi) + '   L ' + temp(weather.lo);
      $('#conditions').textContent = weather.phrase;
      $('#face-forecast').textContent = temp(weather.temp) + ' ' + weather.place;
      forecastAt = Date.now();
    } catch {
      if (generation !== weatherRequest) return;
      $('#conditions').textContent = 'Check city or connection';
      forecastAt = Date.now() - 540000;
      $('#range').textContent = '';
      $('#temperature').textContent = '—°';
      $('#face-forecast').textContent = 'Weather';
    } finally { if (generation === weatherRequest) pendingForecast = false; }
  }
  function selectCity(value) {
    city = value;
    save('city', city);
    forecastAt = 0;
    pendingForecast = false;
    refreshWeather();
    navigate();
  }
  const cities = [...new Set([...Object.keys(SUN_TZ), sunTimeZone()].map(zone =>
    zone.split('/').at(-1).replaceAll('_', ' ')))].filter(Boolean).sort();
  for (const name of cities) {
    const button = document.createElement('button');
    button.textContent = name;
    button.onclick = () => selectCity(name);
    $('#city-options').append(button);
  }
  $('#use-zone').onclick = () => selectCity('');
  setInterval(() => {
    if (document.hidden) return;
    if (device && Date.now() - lastSync > 25000) { clearDevice(); paintDevice(); }
    requestSync();
    if (current() === 'weather' || current() === 'home') refreshWeather();
  }, 10000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopListening();
    else {
      if (device && Date.now() - lastSync > 25000) { clearDevice(); paintDevice(); }
      checkAccount();
      requestSync();
      paintCalendar();
    }
  });

  // The stopwatch tracks elapsed wall time even while the display sleeps.
  let stopwatch = load('stopwatch', null);
  if (!Number.isFinite(stopwatch?.total) || !(stopwatch.started === null || Number.isFinite(stopwatch.started)) ||
      !Array.isArray(stopwatch.laps) || !stopwatch.laps.every(Number.isFinite)) stopwatch = { started: null, total: 0, laps: [] };
  const watchTime = () => stopwatch.total + (stopwatch.started ? Math.max(0, Date.now() - stopwatch.started) : 0);
  function splitTime(ms) {
    ms = Math.max(0, ms); // a backwards clock change can make a split negative
    const pad = n => String(Math.floor(n)).padStart(2, '0');
    const hours = Math.floor(ms / 3600000);
    return (hours ? hours + ':' : '') + pad(ms / 60000 % 60) + ':' + pad(ms / 1000 % 60) + '.' + pad(ms / 10 % 100);
  }
  let stopwatchFrame;
  function animateStopwatch() {
    cancelAnimationFrame(stopwatchFrame);
    const ms = watchTime();
    $('#elapsed').textContent = splitTime(ms);
    $('#elapsed').classList.toggle('long', ms >= 3600000);
    if (stopwatch.started && current() === 'stopwatch' && !document.hidden) stopwatchFrame = requestAnimationFrame(animateStopwatch);
  }
  function paintStopwatch() {
    const { started, total, laps } = stopwatch;
    $('#run').textContent = started ? 'Pause' : total ? 'Resume' : 'Start';
    $('#lap').textContent = started ? 'Lap' : 'Reset';
    $('#lap').disabled = !started && !total;
    $('#lap-summary').disabled = !laps.length;
    $('#lap-summary').textContent = laps.length ? 'Lap ' + laps.length + ' · ' + splitTime(laps.at(-1) - (laps.at(-2) || 0)) + ' ›' : 'No laps';
    $('#stopwatch').classList.toggle('running', !!started);
    animateStopwatch();
  }
  $('#run').onclick = () => {
    if (stopwatch.started) {
      stopwatch.total = watchTime();
      stopwatch.started = null;
    } else stopwatch.started = Date.now();
    save('stopwatch', stopwatch);
    paintStopwatch();
  };
  $('#lap').onclick = () => {
    if (stopwatch.started) stopwatch.laps.push(watchTime());
    else { stopwatch.total = 0; stopwatch.laps = []; }
    save('stopwatch', stopwatch);
    paintStopwatch();
  };
  function paintLaps() {
    $('#splits').replaceChildren(...stopwatch.laps.map((ms, index, laps) => {
      const row = document.createElement('p');
      row.textContent = (index + 1) + ' · ' + splitTime(ms - (laps[index - 1] || 0));
      return row;
    }).reverse());
  }
  document.addEventListener('visibilitychange', animateStopwatch);
  paintStopwatch();

  // Message contents stay in memory, scoped to the current connection.
  let peer = null, draft = '', suggestions = [], canDraft = false, sending = false, messageVersion = 0;
  function clearMessages() {
    messageVersion++;
    peer = null;
    draft = '';
    suggestions = [];
    canDraft = false;
    for (const id of ['threads','history','reply-options','recipient','peer-name','draft','send-status']) {
      document.getElementById(id).replaceChildren();
    }
    $('#compose').hidden = true;
    $('#send-reply').disabled = true;
    $('#threads').append(device ? 'Enable Watch Messages in paired Settings.' : 'Connect a paired device.',
      messageButton('Connection', () => openScreen('pair')));
    $('#history').textContent = 'Conversation unavailable';
  }
  function messageButton(text, onClick) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.onclick = () => { if (!transition && !sending) onClick(); };
    return button;
  }
  function replyOptions() {
    const list = $('#reply-options');
    list.replaceChildren();
    if (!peer) return;
    function group(title, choices, emojis = false) {
      if (!choices.length) return;
      const heading = document.createElement('h2');
      heading.textContent = title;
      const group = document.createElement('div');
      if (emojis) group.className = 'emojis';
      for (const choice of choices) group.append(messageButton(choice, () => {
        draft = choice;
        $('#recipient').textContent = peer.name;
        $('#draft').textContent = choice;
        $('#send-status').textContent = '';
        $('#send-reply').disabled = false;
        openScreen('confirm-reply');
      }));
      list.append(heading, group);
    }
    group('Suggested replies', suggestions);
    if (canDraft) {
      const target = peer;
      const generate = messageButton('BenAI Reply Suggestions', async () => {
        generate.disabled = true;
        generate.textContent = 'Thinking…';
        try {
          const result = await request('suggest', { peer: target.peer });
          if (target !== peer || !generate.isConnected) return;
          suggestions = [result.text, ...suggestions];
          canDraft = false;
          replyOptions();
        } catch (error) { generate.textContent = error.message; }
      });
      generate.className = 'suggest';
      list.append(generate);
    }
    group('Emoji', watchEmoji, true);
    group('Quick replies', watchQuickReplies);
    list.scrollTop = 0;
  }
  let foregroundVersion;
  async function loadMessages(type, offset = 0, background = false) {
    if (!device?.messages) { clearMessages(); return; }
    const inbox = type === 'threads';
    if (!inbox && !peer) return;
    const box = inbox ? $('#threads') : $('#history');
    if (background && foregroundVersion === messageVersion) return;
    const version = ++messageVersion;
    if (!background) foregroundVersion = version;
    if (!offset && !background) {
      delete box.dataset.signature;
      box.textContent = 'Loading…';
    }
    try {
      const result = await request(type, { peer: peer?.peer, offset });
      if (version !== messageVersion) return;
      const signature = JSON.stringify(result.list);
      if (background && (box.dataset.signature === signature || (!inbox && box.scrollHeight - box.scrollTop - box.clientHeight > 10))) return;
      if (!offset) {
        box.replaceChildren();
        box.dataset.signature = signature;
      }
      const previousHeight = box.scrollHeight;
      box.querySelector('.more')?.remove();
      const rows = document.createDocumentFragment();
      for (const item of result.list) {
        if (inbox) {
          const row = messageButton(item.name, () => {
            peer = item;
            $('#peer-name').textContent = item.name;
            $('#compose').hidden = true;
            openScreen('thread');
          });
          const preview = document.createElement('small');
          preview.textContent = item.preview;
          row.classList.toggle('unread', !!item.unread);
          row.append(preview);
          rows.append(row);
        } else {
          const bubble = document.createElement('p');
          bubble.className = item.dir === 'out' ? 'outgoing' : 'incoming';
          bubble.textContent = item.body;
          const stamp = document.createElement('small');
          stamp.textContent = item.failed ? 'Failed' : item.pending ? 'Sending…' : clockText(new Date(item.t));
          bubble.append(stamp);
          rows.append(bubble);
        }
      }
      if (result.more) {
        const more = messageButton(inbox ? 'More chats' : 'Earlier messages', () => loadMessages(type, offset + result.list.length));
        more.className = 'more';
        if (inbox) rows.append(more); else rows.prepend(more);
      }
      if (inbox) box.append(rows);
      else {
        box.prepend(rows);
        if (!offset) {
          suggestions = result.suggestions || [];
          canDraft = !!result.canDraft;
        }
        $('#compose').hidden = false;
        box.scrollTop = offset ? box.scrollHeight - previousHeight : box.scrollHeight;
      }
      if (!box.childNodes.length) box.textContent = 'No conversations yet';
    } catch (error) {
      if (version === messageVersion && !background) box.replaceChildren(messageButton(error.message + ' · Retry', () => loadMessages(type)));
    } finally {
      if (foregroundVersion === version) foregroundVersion = undefined;
    }
  }
  $('#send-reply').onclick = async () => {
    if (sending || !peer || !draft || transition || !device?.messages) return;
    const target = peer;
    sending = true;
    $('#send-reply').disabled = true;
    $('#send-status').textContent = 'Sending…';
    try {
      await request('reply', { peer: peer.peer, text: draft });
      if (target !== peer) return;
      draft = '';
      if (current() === 'confirm-reply') openScreen('thread');
    } catch (error) {
      if (peer === target) $('#send-status').textContent = 'Check conversation before retrying.';
    } finally { sending = false; }
  };

  let keypadTarget, keypadDraft;
  function setDialValue(target, value) {
    document.getElementById(target).value = value;
    document.getElementById(target + '-display').textContent = value || (target === 'code' ? 'Enter pairing code' : 'Dial number');
  }
  function showKeypad(target) {
    keypadTarget = target;
    keypadDraft = document.getElementById(target).value;
    $('#keypad-title').textContent = target === 'code' ? 'Pairing code' : 'BenPhone number';
    paintKeypad();
    openScreen('keypad');
  }
  function paintKeypad() {
    $('#keypad-value').textContent = keypadDraft || (keypadTarget === 'code' ? '‒ ‒ ‒ ‒ ‒ ‒' : '236…');
    $('#keypad-done').disabled = keypadTarget === 'code' ? keypadDraft.length !== 6 : !/^236[2-9]\d{6}$/.test(keypadDraft);
  }
  for (const key of ['1','2','3','4','5','6','7','8','9','⌫','0','✓']) {
    const button = document.createElement('button');
    button.textContent = key;
    if (key === '✓') { button.id = 'keypad-done'; button.setAttribute('aria-label', 'Done'); }
    if (key === '⌫') button.setAttribute('aria-label', 'Delete digit');
    button.onclick = () => {
      if (transition) return;
      if (key === '✓') { setDialValue(keypadTarget, keypadDraft); navigate(); return; }
      if (key === '⌫') keypadDraft = keypadDraft.slice(0, -1);
      else if (keypadDraft.length < (keypadTarget === 'code' ? 6 : 10)) keypadDraft += key;
      paintKeypad();
    };
    $('#digits').append(button);
  }
  for (const button of all('[data-step]')) {
    button.onclick = () => {
      const id = button.dataset.step;
      const field = document.getElementById(id);
      const max = id === 'minutes' ? 99 : 59;
      field.value = Math.max(0, Math.min(max, Number(field.value) + Number(button.dataset.delta)));
      document.getElementById(id + '-value').textContent = field.value.padStart(2, '0');
    };
  }

  const actions = {
    'stopwatch-mode': () => goTo([...paths.slice(0, -1), 'stopwatch']),
    'timer-mode': () => goTo([...paths.slice(0, -1), 'clock']),
    navigate,
    speed: () => {
      prefs.speed = (prefs.speed + 1) % 3;
      save('controls', prefs);
      paintAccess();
    },
    'open-selected': () => openOrbitApp(orbitApps[orbitIndex(orbitPosition)]),
    play: () => audio.paused ? playTrack() : audio.pause(),
    previous: () => skipTrack(-1),
    next: () => skipTrack(1),
    favorite: () => {
      const file = tracks[trackIndex].file;
      if (favorites.has(file)) favorites.delete(file);
      else favorites.add(file);
      save('favorites', [...favorites]);
      paintTrack();
    },
    listen,
    live: () => listen(true),
    'timer-toggle': toggleTimer,
    'timer-reset': () => { timer = null; save('timer', null); $('#timer-status').textContent = 'Timer reset'; paintTimer(); },
    'clear-notifications': () => { dismissNotes(notes.map(note => note.id)); $('#notifications').focus(); },
  };

  let suppressClick = false;
  watch.addEventListener('click', event => {
    if (transition || (suppressClick && event.detail > 0)) { event.preventDefault(); return; }
    const item = event.target.closest('button');
    if (quickAsk && current() === 'ai' && !item && event.detail > 0) {
      const heading = $('#greeting').parentElement.getBoundingClientRect();
      const status = voiceStatus.getBoundingClientRect();
      if (event.clientY < (heading.bottom + status.top) / 2) navigate();
      return;
    }
    if (!item) return;
    if (!advancedAllowed() && item.closest('#advanced-panel')) return;
    if (item.dataset.go === 'ai') quickAsk = false;
    if (item.classList.contains('app-icon') || item === orbitSelection) {
      const origin = apple && orbit.contains(item) ? item.firstElementChild : item;
      const rect = origin.getBoundingClientRect(), dial = watch.getBoundingClientRect();
      launchPoint = { x: rect.x + rect.width / 2 - dial.x - dial.width / 2, y: rect.y + rect.height / 2 - dial.y - dial.height / 2 };
      if (item === orbitSelection) quickAsk = false;
    }
    if (item.dataset.keypad) { showKeypad(item.dataset.keypad); return; }
    if (orbit.contains(item)) openOrbitApp(item);
    else if (item.dataset.go) openScreen(item.dataset.go);
    else if (item.dataset.action) actions[item.dataset.action]();
    else if (item.dataset.minutes) startTimer(Number(item.dataset.minutes) * 60);
    else if (item.dataset.toggle) {
      const key = item.dataset.toggle;
      prefs[key] = !prefs[key];
      paintControls();
      if (key === 'hour24') {
        notesSignature = null;
        paintNotifications();
        if (bannerNote) banner.replaceChildren(notificationCard(bannerNote, true));
      }
      save('controls', prefs);
    }
  });

  function setBrightness(value) {
    prefs.brightness = Math.max(30, Math.min(100, Math.round(value)));
    paintBrightness();
    save('controls', prefs);
  }
  brightness.addEventListener('input', () => setBrightness(Number(brightness.value)));
  let brightnessPointer = null;
  function dragBrightness(event) {
    const track = $('#brightness-thumb').getBoundingClientRect();
    if (!track.width) return;
    const fraction = (event.clientX - track.left) / track.width;
    const min = Number(brightness.min);
    setBrightness(min + (Number(brightness.max) - min) * fraction);
  }
  brightness.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || transition) return;
    event.preventDefault();
    brightness.focus({ preventScroll: true });
    brightnessPointer = event.pointerId;
    brightness.setPointerCapture(event.pointerId);
    dragBrightness(event);
  });
  brightness.addEventListener('pointermove', event => {
    if (event.pointerId === brightnessPointer) dragBrightness(event);
  });
  brightness.addEventListener('pointerup', event => {
    if (event.pointerId === brightnessPointer) dragBrightness(event);
  });
  brightness.addEventListener('lostpointercapture', () => { brightnessPointer = null; });
  brightness.addEventListener('wheel', event => {
    if (!event.deltaY) return;
    event.preventDefault();
    setBrightness(prefs.brightness - Math.sign(event.deltaY) * 5);
  }, { passive: false });

  let pointer = null;
  let holdTimer, holdGlow;
  function cancelHold() {
    clearTimeout(holdTimer);
    clearTimeout(holdGlow);
    nav.classList.remove('holding');
  }
  function openQuickAsk() {
    cancelHold();
    if (transition || current() === 'sleep') return;
    suppressClick = true;
    pointer = null;
    quickAsk = true;
    paintAsk();
    if (prefs.haptics && !prefs.quiet) navigator.vibrate?.(18);
    if (current() !== 'ai') openScreen('ai');
  }
  nav.addEventListener('contextmenu', event => event.preventDefault());
  window.addEventListener('blur', cancelHold);
  document.addEventListener('visibilitychange', cancelHold);
  function swipeRoute(screen, horizontal, distance) {
    if (horizontal) {
      if (screen === 'home' && distance < 0) return routeTo('live');
      if (screen === 'live' && distance > 0) return backRoute();
      if (screen === 'home' && distance > 0) return routeTo('notifications');
      if (screen === 'notifications' && distance < 0) return backRoute();
    } else {
      if (screen === 'sleep') return routeTo('home');
      if (distance < 0 || (screen === 'apps' && !pointer.top)) return backRoute();
      if (screen !== 'quick') return routeTo('quick');
    }
    return null;
  }

  function swipeProgress(dx, dy) {
    const [x, y] = transition.direction;
    return Math.max(0, Math.min(1, (x * dx + y * dy) / transition.distance));
  }

  watch.addEventListener('pointerdown', event => {
    suppressClick = false;
    if (transition || !event.isPrimary || event.button !== 0 || event.target.closest('input,select')) return;
    const list = event.target.closest('.scroll-list');
    if (list) {
      pointer = { id: event.pointerId, screen: current(), x: event.clientX, y: event.clientY, time: performance.now(), list, scroll: list.scrollTop,
        lastY: event.clientY, lastTime: performance.now(), velocity: 0, kind: 'list',
        note: event.target.closest('#notification-list .watch-note') };
      return;
    }
    if (event.target.closest('#navigation') && !quickAsk) {
      holdGlow = setTimeout(() => nav.classList.add('holding'), 320);
      holdTimer = setTimeout(openQuickAsk, 1520);
    }
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, time: performance.now(), top: event.clientY < watch.getBoundingClientRect().top + watch.clientHeight * .3, screen: current(), kind: null };
  });
  window.addEventListener('pointermove', event => {
    if (pointer?.id !== event.pointerId || current() !== pointer.screen) return;
    if (pointer.kind === 'list' && pointer.screen === 'live' && !pointer.dragging) {
      const dx = event.clientX - pointer.x;
      if (dx >= 6 && dx > Math.abs(event.clientY - pointer.y)) pointer.kind = null;
    }
    if (pointer.kind === 'list' && pointer.screen === 'notifications' && !pointer.note && !pointer.dragging) {
      const dx = event.clientX - pointer.x;
      if (dx <= -6 && -dx > Math.abs(event.clientY - pointer.y)) pointer.kind = null;
    }
    if (pointer.kind === 'list' && pointer.note && !pointer.dragging) {
      const dx = event.clientX - pointer.x;
      if (Math.abs(dx) >= 7 && Math.abs(dx) > Math.abs(event.clientY - pointer.y)) {
        pointer.kind = 'note';
        watch.setPointerCapture(event.pointerId);
      }
    }
    if (pointer.kind === 'note') {
      const dx = event.clientX - pointer.x;
      pointer.note.style.transform = `translateX(${dx}px)`;
      pointer.note.style.opacity = String(Math.max(.25, 1 - Math.abs(dx) / pointer.note.offsetWidth));
      return;
    }
    if (pointer.kind === 'list') {
      const dy = pointer.y - event.clientY;
      if (!pointer.dragging && Math.abs(dy) < 5) return;
      if (!pointer.dragging) {
        watch.setPointerCapture(pointer.id);
        pointer.dragging = true;
      }
      const now = performance.now();
      pointer.velocity = (pointer.lastY - event.clientY) / Math.max(16, now - pointer.lastTime);
      pointer.lastY = event.clientY;
      pointer.lastTime = now;
      pointer.list.scrollTop = pointer.scroll + dy;
      return;
    }
    if (transition && pointer.kind !== 'screen') return;
    const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
    if (!pointer.kind && Math.max(Math.abs(dx), Math.abs(dy)) >= 6) {
      cancelHold();
      const horizontal = Math.abs(dx) > Math.abs(dy);
      if (horizontal && pointer.screen === 'apps' && !apple) {
        stopOrbit();
        pointer.start = orbitPosition;
        pointer.step = orbitStep();
        pointer.lastX = pointer.x;
        pointer.lastTime = pointer.time;
        pointer.velocity = 0;
        pointer.kind = 'orbit';
      } else {
        const distance = horizontal ? dx : dy;
        const route = swipeRoute(pointer.screen, horizontal, distance);
        if (!route) { pointer.kind = 'ignored'; return; }
        pointer.kind = 'screen';
        const sign = Math.sign(distance);
        beginTransition(route, horizontal ? [sign, 0] : [0, sign]);
        transition.distance = horizontal ? watch.clientWidth : watch.clientHeight;
      }
      watch.setPointerCapture(event.pointerId);
    }
    if (pointer.kind === 'orbit') {
      const now = performance.now();
      const velocity = (pointer.lastX - event.clientX) / Math.max(16, now - pointer.lastTime);
      pointer.velocity = pointer.velocity * .55 + velocity * .45;
      pointer.lastTime = now;
      pointer.lastX = event.clientX;
      orbitPosition = pointer.start - dx / pointer.step;
      positionOrbit();
    } else if (pointer.kind === 'screen') drawTransition(swipeProgress(dx, dy));
  });
  window.addEventListener('pointercancel', event => {
    if (pointer?.id !== event.pointerId) return;
    cancelHold();
    if (pointer.kind === 'orbit') snapOrbit();
    else if (pointer.kind === 'screen') settleTransition(false);
    else if (pointer.kind === 'note') pointer.note.style.transform = pointer.note.style.opacity = '';
    pointer = null;
  });
  window.addEventListener('pointerup', event => {
    if (pointer?.id !== event.pointerId) return;
    cancelHold();
    if (pointer.kind === 'note') {
      const { note, x } = pointer;
      pointer = null;
      suppressClick = true;
      if (Math.abs(event.clientX - x) > note.offsetWidth * .3) dismissNotes([note.dataset.note]);
      else note.style.transform = note.style.opacity = '';
      return;
    }
    if (pointer.kind === 'list') {
      const {list, velocity, lastTime, dragging} = pointer;
      pointer = null;
      suppressClick = !!dragging;
      if (dragging && performance.now() - lastTime < 80 && !prefs.still && !motionPreference.matches) {
        const limit = list.clientHeight * .85;
        list.scrollBy({top: Math.max(-limit, Math.min(limit, velocity * 85)), behavior: 'smooth'});
      }
      return;
    }
    const { x, y, kind, time, start, lastTime, velocity, step } = pointer;
    const dx = event.clientX - x, dy = event.clientY - y;
    pointer = null;
    if (kind === 'orbit') {
      const origin = Math.round(start);
      orbitPosition = start - dx / step;
      const fast = performance.now() - lastTime < 70 && Math.abs(dx) > step * 1.12;
      const momentum = fast ? Math.max(-1.5, Math.min(1.5, velocity * 55 / step)) : 0;
      const landed = Math.round(orbitPosition + momentum);
      const threshold = Math.max(18, watch.clientWidth * .12);
      const target = Math.abs(dx) >= threshold && landed === origin ? origin - Math.sign(dx) : landed;
      snapOrbit(target);
    } else if (kind === 'screen') {
      const progress = swipeProgress(dx, dy);
      drawTransition(progress);
      const fastSwipe = progress >= .09 && progress * transition.distance / Math.max(1, performance.now() - time) >= .45;
      settleTransition(progress >= .25 || fastSwipe);
    }
    suppressClick = kind !== null;
  });

  $('#apps').addEventListener('wheel', event => {
    if (apple) return;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (!delta || transition || pointer?.kind === 'orbit') return;
    event.preventDefault();
    const discrete = event.deltaMode !== 0 || Math.abs(delta) >= 90;
    const steps = discrete ? Math.sign(delta) : delta / orbitStep();
    const goal = (wheelTarget ?? orbitDestination ?? orbitPosition) + steps;
    clearTimeout(wheelEnd);
    if (prefs.still || motionPreference.matches) {
      stopOrbit();
      orbitPosition = goal;
      positionOrbit();
    } else if (wheelTarget !== null) {
      // Keep the running frame loop alive during a burst of trackpad events.
      wheelTarget = goal;
    } else {
      stopOrbit();
      wheelTarget = goal;
      let last = performance.now();
      function follow(now) {
        const dt = Math.max(1, now - last);
        last = now;
        orbitPosition += (wheelTarget - orbitPosition) * (1 - Math.exp(-dt / 42));
        positionOrbit();
        orbitFrame = requestAnimationFrame(follow);
      }
      orbitFrame = requestAnimationFrame(follow);
    }
    wheelEnd = setTimeout(() => snapOrbit(Math.round(goal)), 105);
  }, { passive: false });

  watch.addEventListener('keydown', event => {
    if (transition) return;
    if (event.key === 'Escape' && current() !== 'home') {
      event.preventDefault();
      navigate();
    } else if (event.key === 'ArrowRight' && current() === 'home') {
      event.preventDefault();
      openScreen('notifications');
    } else if (event.key === 'ArrowLeft' && current() === 'home') {
      event.preventDefault();
      openScreen('live');
    } else if (event.key === 'ArrowRight' && current() === 'live') {
      event.preventDefault();
      navigate();
    } else if (event.key === 'ArrowLeft' && current() === 'notifications') {
      event.preventDefault();
      navigate();
    } else if (current() === 'apps') {
      const directions = { ArrowLeft: -1, ArrowUp: apple ? -3 : -1, ArrowRight: 1, ArrowDown: apple ? 3 : 1 };
      if (Object.hasOwn(directions, event.key)) {
        event.preventDefault();
        if (apple) {
          const index = orbitApps.indexOf(event.target);
          const next = index < 0 ? 0 : index + directions[event.key];
          if (index >= 0 && Math.abs(directions[event.key]) === 1 && Math.floor(index / 3) !== Math.floor(next / 3)) return;
          orbitApps[next]?.focus({ preventScroll: true });
        } else snapOrbit((orbitDestination ?? Math.round(orbitPosition)) + directions[event.key]);
      } else if (!apple && event.key === 'Enter' && event.target.id === 'apps') actions['open-selected']();
    }
  });
  window.addEventListener('online', paintNetwork);
  window.addEventListener('offline', paintNetwork);
  document.addEventListener('visibilitychange', tick);
  function paintLiveActivities() {
    const activities = {
      clock: timer?.endsAt ? elapsed(secondsLeft()) + ' left' : '',
      stopwatch: stopwatch.started ? splitTime(watchTime()).split('.')[0] : '',
      music: !audio.paused && !audio.ended ? tracks[trackIndex].title : '',
      phone: device?.active ? device.active.name + ' · ' + device.active.state : ''
    };
    let active = false;
    for (const button of all('#live-activities button')) {
      const detail = activities[button.dataset.go];
      button.hidden = !detail;
      if (detail) {
        active = true;
        button.lastElementChild.textContent = detail;
        button.setAttribute('aria-label', button.dataset.label + ', ' + detail + '. Open app');
      }
    }
    $('#live-empty').hidden = active;
  }

  function tick() {
    paintClock();
    const backgroundTime = $('#ai-backdrop .face-time');
    if (backgroundTime) backgroundTime.textContent = $('#home .face-time').textContent;
    paintTimer();
    if (current() === 'live') paintLiveActivities();
  }
  checkAccount();
  connectWatch();
  paintNetwork();
  paintNotifications();
  paintControls();
  setTrack(0);
  tick();
  if (!prefs.still && !motionPreference.matches) $('#home').classList.add('face-arriving');
  setInterval(tick, 1000);
})();
