/*!
 * Local Muslims - Privacy-First Client-Side Prayer Time Calculator
 * Standard USNO / Jean Meeus solar position equations.
 * Zero network calls; coordinates stay strictly in browser memory.
 */
(function (global) {
  "use strict";

  var DTR = Math.PI / 180;
  var RTD = 180 / Math.PI;

  function sin(d) { return Math.sin(d * DTR); }
  function cos(d) { return Math.cos(d * DTR); }
  function tan(d) { return Math.tan(d * DTR); }
  function arcsin(x) { return Math.asin(x) * RTD; }
  function arccos(x) { return Math.acos(Math.min(1, Math.max(-1, x))) * RTD; }
  function arctan2(y, x) { return Math.atan2(y, x) * RTD; }
  function arccot(x) { return Math.atan(1 / x) * RTD; }
  function fixAngle(a) { return fix(a, 360); }
  function fixHour(a) { return fix(a, 24); }
  function fix(a, b) {
    a = a - b * Math.floor(a / b);
    return a < 0 ? a + b : a;
  }

  var METHODS = {
    ISNA: { label: "ISNA (North America)", fajr: 15, isha: 15, asrFactor: 1 },
    MWL: { label: "Muslim World League", fajr: 18, isha: 17, asrFactor: 1 },
    KARACHI: { label: "Karachi (South Asia • Hanafi)", fajr: 18, isha: 18, asrFactor: 2 },
    HANAFI_NA: { label: "ISNA • Hanafi Asr", fajr: 15, isha: 15, asrFactor: 2 },
    MAKKAH: { label: "Umm Al-Qura", fajr: 18.5, ishaMin: 90, asrFactor: 1 }
  };

  function julianDate(year, month, day) {
    if (month <= 2) {
      year -= 1;
      month += 12;
    }
    var A = Math.floor(year / 100);
    var B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + B - 1524.5;
  }

  function sunPosition(jd) {
    var D = jd - 2451545.0;
    var g = fixAngle(357.529 + 0.98560028 * D);
    var q = fixAngle(280.459 + 0.98564736 * D);
    var L = fixAngle(q + 1.915 * sin(g) + 0.020 * sin(2 * g));
    var e = 23.439 - 0.00000036 * D;
    var RA = arctan2(cos(e) * sin(L), cos(L)) / 15;
    var eqT = q / 15 - fixHour(RA);
    var decl = arcsin(sin(e) * sin(L));
    return { declination: decl, equation: eqT };
  }

  function midDay(jd, lat, lng, tzOffsetHours, hourFrac) {
    var sun = sunPosition(jd + hourFrac / 24);
    var Z = fixHour(12 - sun.equation);
    return Z;
  }

  function sunAngleTime(jd, angle, lat, dir) {
    var sun = sunPosition(jd);
    var decl = sun.declination;
    var noon = fixHour(12 - sun.equation);
    var cosVal = (-sin(angle) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat));
    if (cosVal > 1 || cosVal < -1) return NaN;
    var t = (1 / 15) * arccos(cosVal);
    return noon + (dir === "ccw" ? -t : t);
  }

  function asrTime(jd, factor, lat) {
    var sun = sunPosition(jd);
    var decl = sun.declination;
    var angle = -arccot(factor + tan(Math.abs(lat - decl)));
    return sunAngleTime(jd, angle, lat, "cw");
  }

  function computeDayTimes(date, lat, lng, tzHours, methodKey) {
    var method = METHODS[methodKey] || METHODS.ISNA;
    var y = date.getFullYear();
    var m = date.getMonth() + 1;
    var d = date.getDate();
    var baseJd = julianDate(y, m, d) - lng / (15 * 24);

    // Iterative pass using approximate solar day fraction for higher accuracy
    var tFajr = sunAngleTime(baseJd + 5 / 24, method.fajr, lat, "ccw");
    var tSunrise = sunAngleTime(baseJd + 6 / 24, 0.833, lat, "ccw");
    var tDhuhr = midDay(baseJd, lat, lng, tzHours, 12);
    var tAsr = asrTime(baseJd + 15 / 24, method.asrFactor || 1, lat);
    var tMaghrib = sunAngleTime(baseJd + 18 / 24, 0.833, lat, "cw");
    var tIsha = method.ishaMin
      ? tMaghrib + method.ishaMin / 60
      : sunAngleTime(baseJd + 19 / 24, method.isha, lat, "cw");

    var offset = tzHours - lng / 15;
    function toMins(hr) {
      if (isNaN(hr)) return 0;
      var localHr = fixHour(hr + offset);
      return Math.round(localHr * 60) % 1440;
    }

    var fajr = toMins(tFajr);
    var sunrise = toMins(tSunrise);
    var dhuhr = toMins(tDhuhr) + 1; // 1-min safety zenith margin
    var asr = toMins(tAsr);
    var maghrib = toMins(tMaghrib) + 1;
    var isha = toMins(tIsha);
    var midnight = (maghrib + Math.round(((fajr < maghrib ? fajr + 1440 : fajr) - maghrib) / 2)) % 1440;

    return {
      fajr: fajr,
      sunrise: sunrise,
      dhuhr: dhuhr,
      asr: asr,
      maghrib: maghrib,
      isha: isha,
      midnight: midnight,
      method: methodKey
    };
  }

  function formatMins(totalMins, uppercase) {
    var m = ((Math.round(totalMins) % 1440) + 1440) % 1440;
    var h24 = Math.floor(m / 60);
    var min = m % 60;
    var suffix = h24 >= 12 ? (uppercase ? "PM" : "pm") : (uppercase ? "AM" : "am");
    var h12 = h24 % 12;
    if (h12 === 0) h12 = 12;
    return h12 + ":" + (min < 10 ? "0" + min : min) + " " + suffix;
  }

  function suggestMethod(lat, lng) {
    if (lng >= 60 && lng <= 98 && lat >= 5 && lat <= 38) return "KARACHI";
    if (lng < -30) return "ISNA";
    return "MWL";
  }

  global.LMPrayerCalc = {
    METHODS: METHODS,
    computeDayTimes: computeDayTimes,
    formatMins: formatMins,
    suggestMethod: suggestMethod
  };
})(window);
