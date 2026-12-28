/* The science part: how often plants click, and how to tell a thirsty one. No drawing here.
   Numbers from press reports of Khait et al., Cell, 2023: about 35 clicks an hour when thirsty, about 1 when not. */
(function (root) {
  'use strict';
  var THIRSTY = 35, FINE = 1;
  function random(seed) { var a = seed | 0; return function () { a = (a + 0x6d2b79f5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /* Clicks come at random moments. This lists them, in minutes. */
  function clicks(perHour, minutes, r) { var out = [], t = 0; while (true) { t += -Math.log(1 - r()) / perHour * 60; if (t > minutes) return out; out.push(t); } }
  /* How many times more likely is "thirsty" than "fine", after hearing n clicks? (written as a logarithm) */
  function lean(n, minutes) { return n * Math.log(THIRSTY / FINE) - (THIRSTY - FINE) * minutes / 60; }
  function isThirsty(n, minutes) { return lean(n, minutes) > 0; }
  function needed(minutes) { return Math.floor((THIRSTY - FINE) * minutes / 60 / Math.log(THIRSTY / FINE)) + 1; }
  function chance(mean, k) { var p = Math.exp(-mean), s = 0; for (var i = 0; i < k; i++) { s += p; p *= mean / (i + 1); } return 1 - s; } // chance of k clicks or more
  function odds(minutes) { var k = needed(minutes); return { found: chance(THIRSTY * minutes / 60, k), wrong: chance(FINE * minutes / 60, k) }; }
  root.Listen = { THIRSTY: THIRSTY, FINE: FINE, random: random, clicks: clicks, lean: lean, isThirsty: isThirsty, needed: needed, odds: odds };
  if (typeof module !== 'undefined') module.exports = root.Listen;
})(typeof window !== 'undefined' ? window : globalThis);
