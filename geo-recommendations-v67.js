(() => {
  'use strict';
  const N = window.NOVIQ;
  if (!N) return;
  const esc = N.util && N.util.escape ? N.util.escape : value => String(value == null ? '' : value);
  const t = key => N.i18n ? N.i18n.t(key) : key;
  const countryOptions = [
    ['UA', 'Ukraine'], ['PL', 'Poland'], ['DE', 'Germany'], ['GB', 'United Kingdom'],
    ['FR', 'France'], ['IT', 'Italy'], ['ES', 'Spain'], ['NL', 'Netherlands'],
    ['PT', 'Portugal'], ['TR', 'Türkiye'], ['US', 'United States'], ['CA', 'Canada']
  ];
  const timezoneCountry = {
    'Europe/Kyiv': 'UA', 'Europe/Warsaw': 'PL', 'Europe/Berlin': 'DE',
    'Europe/London': 'GB', 'Europe/Paris': 'FR', 'Europe/Rome': 'IT',
    'Europe/Madrid': 'ES', 'Europe/Amsterdam': 'NL', 'Europe/Lisbon': 'PT',
    'Europe/Istanbul': 'TR', 'America/New_York': 'US', 'America/Chicago': 'US',
    'America/Denver': 'US', 'America/Los_Angeles': 'US', 'America/Toronto': 'CA',
    'America/Vancouver': 'CA'
  };
  const tournamentCountry = { Ukraine: 'UA', 'Ukrainian Premier League': 'UA', UPL: 'UA' };
  let sessionCoordinates = null;
  let gpsStatus = '';
  let remoteRecommendations = null;
  let remoteRequestKey = '';
  let remoteExpiresAt = 0;
  let remoteInFlightKey = '';
  let sportsHealthCache = null;
  let sportsHealthExpiresAt = 0;
  let sportsHealthInFlight = null;

  function deviceContext() {
    let timezone = '';
    let localeCountry = '';
    try { timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch {}
    try { localeCountry = new Intl.Locale(navigator.language || 'en').region || ''; } catch {}
    return {
      timezone,
      countryCode: timezoneCountry[timezone] || localeCountry || '',
      city: ''
    };
  }
  function context() {
    const saved = N.state.account && N.state.account.location || {};
    const device = deviceContext();
    return {
      city: String(saved.city || ''),
      countryCode: String(saved.countryCode || device.countryCode || '').toUpperCase(),
      timezone: String(saved.timezone || device.timezone || ''),
      source: saved.source || (device.countryCode ? 'device-hint' : 'unknown')
    };
  }
  function matchCountry(match) {
    return String(match.countryCode || match.competitionCountryCode ||
      (match.competition && match.competition.countryCode) ||
      tournamentCountry[match.tournament] || '').toUpperCase();
  }
  function pointOf(match) {
    const venue = match && match.venue || {};
    const provenance = venue.provenance || match && match.venueProvenance || {};
    if (provenance.mode !== 'provider' || provenance.verified !== true ||
        provenance.licenseReviewStatus !== 'approved' ||
        !provenance.providerKey || !provenance.providerRecordId ||
        !provenance.source || !provenance.retrievedAt) return null;
    const point = venue.coordinates || {};
    const latitude = Number(point.latitude ?? point.lat ?? venue.latitude ?? match.venueLatitude);
    const longitude = Number(point.longitude ?? point.lon ?? venue.longitude ?? match.venueLongitude);
    return Number.isFinite(latitude) && Number.isFinite(longitude) ? { latitude, longitude } : null;
  }
  function distanceKm(a, b) {
    const rad = value => value * Math.PI / 180;
    const dLat = rad(b.latitude - a.latitude);
    const dLon = rad(b.longitude - a.longitude);
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) *
      Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  }
  function recommendationList() {
    const current = context();
    const favorite = String(N.state.account && N.state.account.favoriteTeam || '').trim().toLocaleLowerCase();
    return (N.matches || []).map(match => {
      const reasons = [];
      let score = 0;
      const teams = [match.home, match.away].map(value => String(value || '').toLocaleLowerCase());
      if (favorite && teams.some(team => team.includes(favorite) || favorite.includes(team))) {
        reasons.push(t('geo.whyFavorite')); score += 100;
      }
      const country = matchCountry(match);
      if (current.countryCode && country && current.countryCode === country) {
        reasons.push(t('geo.whyRegion')); score += 60;
      }
      let distance = null;
      const venuePoint = pointOf(match);
      if (sessionCoordinates && venuePoint) {
        distance = distanceKm(sessionCoordinates, venuePoint);
        if (distance <= 100) { reasons.push(t('geo.whyNearby')); score += Math.max(10, 80 - distance / 2); }
      }
      return { match, score, reasons, distance };
    }).filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score || String(a.match.id).localeCompare(String(b.match.id)))
      .slice(0, 3);
  }
  function countryName(code) {
    if (!code) return t('geo.unknown');
    try { return new Intl.DisplayNames([N.state.language || 'en'], { type: 'region' }).of(code) || code; }
    catch { return countryOptions.find(item => item[0] === code)?.[1] || code; }
  }
  function regionKey() {
    const current = context();
    return JSON.stringify({
      language: N.state.language, theme: N.state.theme, city: current.city,
      countryCode: current.countryCode, timezone: current.timezone,
      favorite: N.state.account && N.state.account.favoriteTeam || '',
      gps: Boolean(sessionCoordinates), gpsStatus,
      remoteRequestKey, remoteExpiresAt, remoteCount: remoteRecommendations?.length ?? null
    });
  }
  function homeMarkup() {
    const current = context();
    const key = regionKey();
    const picks = recommendationList();
    const locationLabel = [current.city, countryName(current.countryCode)].filter(Boolean).join(', ');
    const remoteActive = Array.isArray(remoteRecommendations);
    const reasonLabel = code => ({
      'favorite-team': t('geo.whyFavorite'),
      country: t('geo.whyRegion'),
      'near-venue': t('geo.whyNearby')
    }[code] || code);
    const cards = remoteActive
      ? remoteRecommendations.map(item => '<article class="vgeo-pick"><div><b>' +
          esc(item.home) + ' — ' + esc(item.away) + '</b><small>' +
          esc(item.tournament || 'Football') + ' · ' + esc(N.i18n ? N.i18n.formatDate(item.startsAt, { dateStyle: 'medium', timeStyle: 'short' }) : item.startsAt || '—') +
          '</small></div><p>' + esc((item.reasonCodes || []).map(reasonLabel).join(' · ')) +
          (item.distanceKm != null ? ' · ' + esc(item.distanceKm + ' km') : '') + '</p></article>').join('')
      : picks.map(item => '<article class="vgeo-pick"><div><b>' +
          esc(item.match.home) + ' — ' + esc(item.match.away) + '</b><small>' +
          esc(item.match.tournament || 'Football') + ' · ' + esc(item.match.time || '—') +
          '</small></div><p>' + esc(item.reasons.join(' · ')) + '</p></article>').join('');
    return '<section class="vgeo-home" data-vgeo-home data-vgeo-key="' + esc(key) + '"><div class="vgeo-home-head"><div><p class="vgeo-kicker">' + esc(t('geo.context')) + '</p><h2>' +
      esc(t('geo.picks')) + '</h2><p>' + esc(t('geo.subtitle')) + '</p></div><span class="vgeo-pin" aria-hidden="true">⌖</span></div>' +
      '<div class="vgeo-context-line"><span>' + esc(current.source === 'device-hint' || current.source === 'device-timezone-locale-hint' ? t('geo.deviceHint') : t('geo.detected')) + '</span><b>' +
      esc(locationLabel || t('geo.unknown')) + '</b><small>' + esc(current.timezone || '') + '</small></div>' +
      (cards || '<p class="vgeo-empty">' + esc(remoteActive ? t('geo.noRegionalMatches') : t('geo.noPicks')) + '</p>') +
      '<div class="vgeo-home-foot"><span>' + esc(remoteActive ? t('geo.liveData') : t('geo.demo')) + '</span><button type="button" data-vgeo-open>' +
      esc(t('geo.configure')) + ' ↗</button></div></section>';
  }
  function profileMarkup() {
    const current = context();
    const key = regionKey();
    return '<section class="vgeo-settings" data-vgeo-settings data-vgeo-key="' + esc(key) + '"><div class="vgeo-home-head"><div><p class="vgeo-kicker">' + esc(t('geo.privacyFirst')) + '</p><h3>' +
      esc(t('geo.title')) + '</h3><p>' + esc(t('geo.subtitle')) + '</p></div><span class="vgeo-pin">⌖</span></div>' +
      '<div class="vgeo-form"><label>' + esc(t('geo.city')) + '<input data-vgeo-city maxlength="80" value="' +
      esc(current.city) + '" placeholder="' + esc(t('geo.cityPlaceholder')) + '"></label><label>' +
      esc(t('geo.country')) + '<input data-vgeo-country maxlength="2" minlength="2" pattern="[A-Za-z]{2}" autocapitalize="characters" value="' +
      esc(current.countryCode) + '" placeholder="UA" list="vgeo-country-codes"><datalist id="vgeo-country-codes">' +
      countryOptions.map(([code, name]) => '<option value="' + code + '">' + name + '</option>').join('') +
      '</datalist></label></div><div class="vgeo-actions"><button type="button" data-vgeo-save class="vgeo-primary">' +
      esc(t('geo.save')) + '</button><button type="button" data-vgeo-device>' + esc(t('geo.device')) +
      '</button><button type="button" data-vgeo-gps>' + esc(t('geo.gps')) + '</button><button type="button" data-vgeo-clear>' +
      esc(t('geo.clear')) + '</button></div><p class="vgeo-privacy" data-vgeo-status>' +
      esc(gpsStatus || t('geo.privacy')) + '</p></section>';
  }
  function render() {
    void refreshRemoteRecommendations();
    const home = document.querySelector('.home-pulse');
    const currentHome = home && home.parentElement.querySelector('[data-vgeo-home]');
    if (home && (!currentHome || currentHome.dataset.vgeoKey !== regionKey())) {
      if (currentHome) currentHome.outerHTML = homeMarkup();
      else home.insertAdjacentHTML('afterend', homeMarkup());
    }
    const settings = document.querySelector('[data-screen="profile"] .settings');
    const currentSettings = settings && settings.parentElement.querySelector('[data-vgeo-settings]');
    if (settings && (!currentSettings || currentSettings.dataset.vgeoKey !== regionKey())) {
      if (currentSettings) currentSettings.outerHTML = profileMarkup();
      else settings.insertAdjacentHTML('afterend', profileMarkup());
    }
  }
  function saveLocation(city, countryCode, source) {
    N.state.account = N.state.account || {};
    N.state.account.location = {
      city: String(city || '').trim().slice(0, 80),
      countryCode: String(countryCode || '').toUpperCase(),
      timezone: deviceContext().timezone,
      source: source || 'manual',
      updatedAt: new Date().toISOString()
    };
    N.storage.save();
    render();
  }
  async function sportsProviderReady() {
    if (!N.api?.configured?.() || typeof N.api.health !== 'function') return false;
    if (sportsHealthCache !== null && sportsHealthExpiresAt > Date.now()) return sportsHealthCache;
    if (sportsHealthInFlight) return sportsHealthInFlight;
    sportsHealthInFlight = N.api.health().then(health => ({
      ready: Boolean(health?.integrations?.sports),
      geospatial: Boolean(health?.integrations?.sportsGeospatial)
    }))
      .catch(() => ({ ready: false, geospatial: false }))
      .then(capabilities => {
        sportsHealthCache = capabilities;
        sportsHealthExpiresAt = Date.now() + 30_000;
        return capabilities;
      })
      .finally(() => { sportsHealthInFlight = null; });
    return sportsHealthInFlight;
  }

  async function refreshRemoteRecommendations() {
    if (!N.api?.configured?.() || typeof N.api.recommendations !== 'function') return;
    const current = context();
    const requestKey = JSON.stringify({
      countryCode: current.countryCode || null,
      latitude: sessionCoordinates?.latitude ?? null,
      longitude: sessionCoordinates?.longitude ?? null,
      favoriteTeam: N.state.account?.favoriteTeam || null
    });
    if (remoteRequestKey === requestKey && remoteExpiresAt > Date.now()) return;
    if (remoteInFlightKey === requestKey) return;
    remoteInFlightKey = requestKey;
    try {
      const capabilities = await sportsProviderReady();
      if (!capabilities?.ready) {
        remoteRecommendations = null;
        remoteRequestKey = requestKey;
        remoteExpiresAt = Date.now() + 30_000;
        return;
      }
      const result = await N.api.recommendations({
        countryCode: current.countryCode || undefined,
        latitude: capabilities.geospatial ? sessionCoordinates?.latitude : undefined,
        longitude: capabilities.geospatial ? sessionCoordinates?.longitude : undefined,
        radiusKm: 100
      });
      remoteRecommendations = Array.isArray(result?.data) ? result.data : [];
      remoteRequestKey = requestKey;
      remoteExpiresAt = Date.now() + 60_000;
    } catch {
      remoteRecommendations = null;
      remoteRequestKey = requestKey;
      remoteExpiresAt = Date.now() + 60_000;
    } finally {
      remoteInFlightKey = '';
      render();
    }
  }

  function notify(message) {
    const status = document.querySelector('[data-vgeo-status]');
    if (status) status.textContent = message;
    const toast = document.querySelector('#toast');
    if (toast) { toast.textContent = message; toast.classList.add('show'); }
  }

  document.addEventListener('click', event => {
    const open = event.target.closest('[data-vgeo-open]');
    if (open) {
      document.querySelector('[data-nav="profile"]')?.click();
      return;
    }
    if (event.target.closest('[data-vgeo-save]')) {
      const root = document.querySelector('[data-vgeo-settings]');
      const city = root?.querySelector('[data-vgeo-city]')?.value.trim() || '';
      const country = (root?.querySelector('[data-vgeo-country]')?.value || '').trim().toUpperCase();
      if (!city || !/^[A-Z]{2}$/.test(country)) { notify(t('geo.locationRequired')); return; }
      saveLocation(city, country, 'manual');
      notify(t('geo.saved'));
      return;
    }
    if (event.target.closest('[data-vgeo-device]')) {
      const inferred = deviceContext();
      if (!inferred.countryCode) { notify(t('geo.unknown')); return; }
      saveLocation('', inferred.countryCode, 'device-timezone-locale-hint');
      notify(t('geo.saved') + ' · ' + inferred.timezone);
      return;
    }
    if (event.target.closest('[data-vgeo-gps]')) {
      if (!navigator.geolocation) { notify(t('geo.gpsUnsupported')); return; }
      navigator.geolocation.getCurrentPosition(position => {
        sessionCoordinates = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        };
        gpsStatus = t('geo.gpsReady');
        render();
        notify(gpsStatus);
      }, () => {
        gpsStatus = t('geo.gpsDenied');
        notify(gpsStatus);
      }, { enableHighAccuracy: false, maximumAge: 300000, timeout: 10000 });
      return;
    }
    if (event.target.closest('[data-vgeo-clear]')) {
      if (N.state.account) delete N.state.account.location;
      sessionCoordinates = null;
      gpsStatus = '';
      N.storage.save();
      render();
      notify(t('geo.cleared'));
    }
  });

  document.addEventListener('velqor:languagechange', render);
  document.addEventListener('velqor:localeschange', render);
  const observer = new MutationObserver(() => render());
  observer.observe(document.body, { childList: true, subtree: true });
  N.geo = {
    context,
    recommend: recommendationList,
    currentCoordinatesAvailable: () => Boolean(sessionCoordinates),
    clearSessionCoordinates: () => { sessionCoordinates = null; render(); }
  };
  render();
})();