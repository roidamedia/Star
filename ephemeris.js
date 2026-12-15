(function (global) {
  'use strict';

  /* ============================================
     ASTRONOMICAL EPHEMERIS ENGINE (Pure JS)
     Solar, Lunar (Meeus Ch. 47) & Local Sky
     ============================================ */

  const D2R = Math.PI / 180;
  const R2D = 180 / Math.PI;

  const CITIES = [
    { id: 'pune',      label: 'Pune, India',           lat:  18.5204, lon:   73.8567, tz:  5.5 },
    { id: 'mumbai',    label: 'Mumbai, India',         lat:  19.0760, lon:   72.8777, tz:  5.5 },
    { id: 'delhi',     label: 'New Delhi, India',      lat:  28.6139, lon:   77.2090, tz:  5.5 },
    { id: 'bengaluru', label: 'Bengaluru, India',      lat:  12.9716, lon:   77.5946, tz:  5.5 },
    { id: 'london',    label: 'London, UK',            lat:  51.5074, lon:   -0.1278, tz:  0.0 },
    { id: 'newyork',   label: 'New York, USA',         lat:  40.7128, lon:  -74.0060, tz: -4.0 },
    { id: 'sf',        label: 'San Francisco, USA',    lat:  37.7749, lon: -122.4194, tz: -7.0 },
    { id: 'toronto',   label: 'Toronto, Canada',       lat:  43.6532, lon:  -79.3832, tz: -4.0 },
    { id: 'paris',     label: 'Paris, France',         lat:  48.8566, lon:    2.3522, tz:  2.0 },
    { id: 'dubai',     label: 'Dubai, UAE',            lat:  25.2048, lon:   55.2708, tz:  4.0 },
    { id: 'singapore', label: 'Singapore',             lat:   1.3521, lon:  103.8198, tz:  8.0 },
    { id: 'tokyo',     label: 'Tokyo, Japan',          lat:  35.6762, lon:  139.6503, tz:  9.0 },
    { id: 'sydney',    label: 'Sydney, Australia',     lat: -33.8688, lon:  151.2093, tz: 10.0 },
  ];

  // Approximate zodiacal ecliptic longitude boundaries (J2000 IAU bounds projected onto ecliptic)
  const ZODIAC_BOUNDS = [
    { min:   0, max:  29, con: 'Pisces' },
    { min:  29, max:  53, con: 'Aries' },
    { min:  53, max:  90, con: 'Taurus' },
    { min:  90, max: 118, con: 'Gemini' },
    { min: 118, max: 138, con: 'Cancer' },
    { min: 138, max: 174, con: 'Leo' },
    { min: 174, max: 218, con: 'Virgo' },
    { min: 218, max: 241, con: 'Libra' },
    { min: 241, max: 248, con: 'Scorpius' },
    { min: 248, max: 266, con: 'Scorpius' }, // Ophiuchus ecliptic strip mapped near Scorpius/Sagittarius border
    { min: 266, max: 300, con: 'Sagittarius' },
    { min: 300, max: 328, con: 'Capricornus' },
    { min: 328, max: 352, con: 'Aquarius' },
    { min: 352, max: 360, con: 'Pisces' },
  ];

  function normDeg(deg) {
    return ((deg % 360) + 360) % 360;
  }

  function normHours(h) {
    return ((h % 24) + 24) % 24;
  }

  function parseLocalToUTC(dateStr, timeStr, tzOffsetHours) {
    const parts = (dateStr || '2000-01-01').split('-');
    const y = parseInt(parts[0], 10) || 2000;
    const m = (parseInt(parts[1], 10) || 1) - 1;
    const d = parseInt(parts[2], 10) || 1;

    const tparts = (timeStr || '21:00').split(':');
    const hh = parseInt(tparts[0], 10);
    const mm = parseInt(tparts[1], 10);
    const hour = isNaN(hh) ? 21 : hh;
    const min = isNaN(mm) ? 0 : mm;

    const tz = isNaN(tzOffsetHours) ? 0 : tzOffsetHours;
    const utcMs = Date.UTC(y, m, d, hour, min, 0) - tz * 3600000;
    return new Date(utcMs);
  }

  function toJulianDate(utcDate) {
    return utcDate.getTime() / 86400000 + 2440587.5;
  }

  function eclipticToEquatorial(lonDeg, latDeg, epsDeg) {
    const l = lonDeg * D2R;
    const b = latDeg * D2R;
    const e = epsDeg * D2R;

    const sinB = Math.sin(b), cosB = Math.cos(b);
    const sinL = Math.sin(l), cosL = Math.cos(l);
    const sinE = Math.sin(e), cosE = Math.cos(e);

    const raRad = Math.atan2(sinL * cosE - Math.tan(b) * sinE, cosL);
    const decRad = Math.asin(sinB * cosE + cosB * sinE * sinL);

    return {
      ra: normHours(raRad * R2D / 15),
      dec: decRad * R2D,
    };
  }

  function getSunData(T) {
    const L0 = normDeg(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
    const M  = normDeg(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
    const Mr = M * D2R;

    const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mr)
            + (0.019993 - 0.000101 * T) * Math.sin(2 * Mr)
            + 0.000289 * Math.sin(3 * Mr);

    const trueLon = L0 + C;
    const omega = normDeg(125.04 - 1934.136 * T);
    const appLon = normDeg(trueLon - 0.00569 - 0.00478 * Math.sin(omega * D2R));
    const eps = 23.439291 - 0.0130042 * T;
    const eq = eclipticToEquatorial(appLon, 0, eps);

    return { lon: appLon, ra: eq.ra, dec: eq.dec, eps };
  }

  function getMoonPosition(dateStr, timeStr, tzOffsetHours) {
    const utc = parseLocalToUTC(dateStr, timeStr || '21:00', tzOffsetHours || 0);
    const jd  = toJulianDate(utc);
    const T   = (jd - 2451545.0) / 36525.0;

    const sun = getSunData(T);

    // Meeus Chapter 47 fundamental lunar arguments (degrees)
    const Lp = normDeg(218.3164477 + 481267.88123421 * T - 0.0015786 * T * T + (T * T * T) / 538841);
    const D  = normDeg(297.8501921 + 445267.1114034  * T - 0.0018819 * T * T + (T * T * T) / 545868);
    const M  = normDeg(357.5291092 +  35999.0502909  * T - 0.0001536 * T * T);
    const Mp = normDeg(134.9633964 + 477198.8675055  * T + 0.0087414 * T * T + (T * T * T) / 69699);
    const F  = normDeg( 93.2720950 + 483202.0175233  * T - 0.0036539 * T * T);
    const A1 = normDeg(119.75 + 131.849 * T);
    const A2 = normDeg(53.09 + 479264.290 * T);
    const E  = 1 - 0.002516 * T - 0.0000074 * T * T;

    const dR = D * D2R, mR = M * D2R, mpR = Mp * D2R, fR = F * D2R;

    // Principal longitude perturbation terms (degrees)
    const dLon =
        6.288774 * Math.sin(mpR)
      + 1.274027 * Math.sin(2 * dR - mpR)
      + 0.658314 * Math.sin(2 * dR)
      + 0.213618 * Math.sin(2 * mpR)
      - 0.185116 * E * Math.sin(mR)
      - 0.114332 * Math.sin(2 * fR)
      + 0.058793 * Math.sin(2 * dR - 2 * mpR)
      + 0.057066 * E * Math.sin(2 * dR - mR - mpR)
      + 0.053322 * Math.sin(2 * dR + mpR)
      + 0.045758 * E * Math.sin(2 * dR - mR)
      - 0.040923 * E * Math.sin(mR - mpR)
      - 0.034720 * Math.sin(dR)
      - 0.030383 * E * Math.sin(mR + mpR)
      + 0.015327 * Math.sin(2 * dR - 2 * fR)
      - 0.012528 * Math.sin(mpR + 2 * fR)
      + 0.010980 * Math.sin(mpR - 2 * fR)
      + 0.010675 * Math.sin(4 * dR - mpR)
      + 0.010034 * Math.sin(3 * mpR)
      + 0.008548 * Math.sin(4 * dR - 2 * mpR)
      + 0.003958 * Math.sin(A1 * D2R);

    // Principal latitude perturbation terms (degrees)
    const dLat =
        5.128122 * Math.sin(fR)
      + 0.280602 * Math.sin(mpR + fR)
      + 0.277693 * Math.sin(mpR - fR)
      + 0.173237 * Math.sin(2 * dR - fR)
      + 0.055413 * Math.sin(2 * dR - mpR + fR)
      + 0.046271 * Math.sin(2 * dR - mpR - fR)
      + 0.032573 * Math.sin(2 * dR + fR)
      + 0.017198 * Math.sin(2 * mpR + fR)
      + 0.009266 * Math.sin(2 * dR + mpR - fR)
      + 0.008822 * Math.sin(2 * mpR - fR)
      + 0.008216 * E * Math.sin(2 * dR - mR - fR)
      + 0.004324 * Math.sin(2 * dR - 2 * mpR - fR)
      + 0.004200 * Math.sin(2 * dR + mpR + fR)
      + 0.001100 * Math.sin(A2 * D2R);

    const moonLon = normDeg(Lp + dLon);
    const moonLat = dLat;
    const eq = eclipticToEquatorial(moonLon, moonLat, sun.eps);

    // Phase & illumination
    const elongation = normDeg(moonLon - sun.lon);
    const illum = (1 - Math.cos(elongation * D2R)) * 0.5;
    const phaseName = classifyMoonPhase(elongation);

    // Position angle of Sun from Moon (degrees East of North)
    const ra1 = eq.ra * 15 * D2R, dec1 = eq.dec * D2R;
    const ra2 = sun.ra * 15 * D2R, dec2 = sun.dec * D2R;
    const paY = Math.sin(ra2 - ra1) * Math.cos(dec2);
    const paX = Math.cos(dec1) * Math.sin(dec2) - Math.sin(dec1) * Math.cos(dec2) * Math.cos(ra2 - ra1);
    const sunPA = normDeg(Math.atan2(paY, paX) * R2D);

    const zodiac = zodiacForLon(moonLon);

    return {
      ra: eq.ra,
      dec: eq.dec,
      eclipticLon: moonLon,
      elongation,
      illum,
      illumPct: Math.round(illum * 100),
      phaseName,
      sunPA,
      constellation: zodiac,
      utc,
      jd,
    };
  }

  function classifyMoonPhase(deg) {
    const p = normDeg(deg);
    if (p < 15 || p >= 345) return 'New Moon';
    if (p < 75)  return 'Waxing Crescent';
    if (p < 105) return 'First Quarter';
    if (p < 165) return 'Waxing Gibbous';
    if (p < 195) return 'Full Moon';
    if (p < 255) return 'Waning Gibbous';
    if (p < 285) return 'Last Quarter';
    return 'Waning Crescent';
  }

  function zodiacForLon(lonDeg) {
    const l = normDeg(lonDeg);
    for (let i = 0; i < ZODIAC_BOUNDS.length; i++) {
      if (l >= ZODIAC_BOUNDS[i].min && l < ZODIAC_BOUNDS[i].max) {
        return ZODIAC_BOUNDS[i].con;
      }
    }
    return 'Pisces';
  }

  function getLocalSiderealHours(utcDate, lonDeg) {
    const jd = toJulianDate(utcDate);
    const D  = jd - 2451545.0;
    const T  = D / 36525.0;
    const gmst = normDeg(280.46061837 + 360.98564736629 * D + 0.000387933 * T * T - (T * T * T) / 38710000);
    return normHours((gmst + lonDeg) / 15);
  }

  function altAz(raH, decD, lstH, latD) {
    const ha  = (lstH - raH) * 15 * D2R;
    const dec = decD * D2R;
    const lat = latD * D2R;

    const sinAlt = Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(lat) * Math.cos(ha);
    const alt = Math.asin(Math.max(-1, Math.min(1, sinAlt)));

    const cosAzY = -Math.sin(ha) * Math.cos(dec);
    const cosAzX = Math.sin(dec) * Math.cos(lat) - Math.cos(dec) * Math.sin(lat) * Math.cos(ha);
    const az = normDeg(Math.atan2(cosAzY, cosAzX) * R2D);

    return { alt: alt * R2D, az };
  }

  function angularSeparationDeg(ra1H, dec1D, ra2H, dec2D) {
    const r1 = ra1H * 15 * D2R, d1 = dec1D * D2R;
    const r2 = ra2H * 15 * D2R, d2 = dec2D * D2R;
    const cosC = Math.sin(d1) * Math.sin(d2) + Math.cos(d1) * Math.cos(d2) * Math.cos(r1 - r2);
    return Math.acos(Math.max(-1, Math.min(1, cosC))) * R2D;
  }

  function formatCoords(raH, decD) {
    const rH = Math.floor(raH);
    const rMFloat = (raH - rH) * 60;
    const rM = Math.floor(rMFloat);
    const rS = ((rMFloat - rM) * 60).toFixed(2).padStart(5, '0');
    const raStr = `${String(rH).padStart(2, '0')}h ${String(rM).padStart(2, '0')}m ${rS}s`;

    const sign = decD < 0 ? '−' : '+';
    const absD = Math.abs(decD);
    const dD = Math.floor(absD);
    const dMFloat = (absD - dD) * 60;
    const dM = Math.floor(dMFloat);
    const dS = ((dMFloat - dM) * 60).toFixed(2).padStart(5, '0');
    const decStr = `${sign}${String(dD).padStart(2, '0')}° ${String(dM).padStart(2, '0')}′ ${dS}″`;

    return { raStr, decStr };
  }

  global.AstroEphemeris = {
    CITIES,
    getMoonPosition,
    getLocalSiderealHours,
    parseLocalToUTC,
    altAz,
    angularSeparationDeg,
    formatCoords,
    normHours,
  };
})(window);
