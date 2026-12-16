/* aswan-release: the same model as model.py, in the browser. */
(function (root) {
  'use strict';

  var MONTHS = 12;
  var AREA_AT_150 = 3200.0, AREA_PER_M = 72.0;
  var MIN_LEVEL = 150.0, MAX_LEVEL = 182.0, TAILWATER = 95.0;
  var INFLOW = [4.6, 4.0, 4.4, 4.8, 5.4, 6.6, 7.8, 8.4, 7.0, 5.6, 4.6, 4.0];
  var DEMAND = [4.2, 4.0, 4.2, 4.4, 4.8, 5.4, 5.8, 5.8, 5.2, 4.6, 4.2, 4.2];
  var MAX_RELEASE = 13.0, EFFICIENCY = 0.86, HOURS = 730.0;

  function area(level) { return AREA_AT_150 + AREA_PER_M * (level - MIN_LEVEL); }
  function releaseToFlow(release) { return release * 1e9 / (HOURS * 3600.0); }

  function energy(release, level, efficiency) {
    var eff = efficiency === undefined ? EFFICIENCY : efficiency;
    var head = Math.max(0, level - TAILWATER);
    return 9.81 * eff * releaseToFlow(release) * head / 1000.0 * HOURS / 1000.0;
  }

  function step(level, inflow, release) {
    return level + 1000.0 * (inflow - release) / area(level);
  }

  function policyRun(policy, inflow, demand, start, efficiency) {
    inflow = inflow || INFLOW;
    demand = demand || DEMAND;
    start = start === undefined ? 168.0 : start;
    var level = start, total = 0, rows = [], m, r, available, e, nxt;
    for (m = 0; m < inflow.length; m++) {
      r = Math.max(policy(m, level), demand[m]);
      available = Math.max(0, inflow[m] + (level - MIN_LEVEL) * area(level) / 1000.0);
      r = Math.min(r, MAX_RELEASE, available);
      e = energy(r, level, efficiency);
      nxt = step(level, inflow[m], r);
      rows.push({ month: m, level: level, inflow: inflow[m], release: r, energy: e,
                  next: nxt, short: Math.max(0, demand[m] - r) });
      total += e;
      level = nxt;
    }
    return { energy: total, endLevel: level, rows: rows };
  }

  function greedyPolicy() { return MAX_RELEASE; }

  function dp(opts) {
    opts = opts || {};
    var inflow = opts.inflow || INFLOW;
    var demand = opts.demand || DEMAND;
    var start = opts.start === undefined ? 168.0 : opts.start;
    var endMin = opts.endMin === undefined ? 155.0 : opts.endMin;
    var stepM = opts.stepM || 0.5;
    var efficiency = opts.efficiency === undefined ? EFFICIENCY : opts.efficiency;
    var grid = opts.grid || 26;
    var n = inflow.length;

    var levels = [], z = MIN_LEVEL;
    while (z <= MAX_LEVEL + 1e-9) { levels.push(z); z += stepM; }
    var nearest = function (v) {
      return Math.max(0, Math.min(levels.length - 1, Math.round((v - MIN_LEVEL) / stepM)));
    };

    var NEG = -Infinity;
    var best = new Array(levels.length).fill(NEG);
    best[nearest(start)] = 0;
    var back = [], m, i, k, lvl, r, nl, j, gain, nxt, pick, lo, hi, options;

    for (m = 0; m < n; m++) {
      nxt = new Array(levels.length).fill(NEG);
      pick = new Array(levels.length).fill(null);
      lo = demand[m];
      hi = Math.min(MAX_RELEASE, Math.max(lo, inflow[m] + (MAX_LEVEL - MIN_LEVEL) * area(MIN_LEVEL) / 1000.0));
      options = [];
      for (k = 0; k < grid; k++) options.push(lo + (hi - lo) * k / (grid - 1));
      for (i = 0; i < levels.length; i++) {
        if (best[i] === NEG) continue;
        lvl = levels[i];
        for (k = 0; k < options.length; k++) {
          r = options[k];
          nl = step(lvl, inflow[m], r);
          if (nl < MIN_LEVEL - 1e-9 || nl > MAX_LEVEL + 1e-9) continue;
          j = nearest(nl);
          gain = best[i] + energy(r, lvl, efficiency);
          if (gain > nxt[j]) { nxt[j] = gain; pick[j] = [i, r]; }
        }
      }
      back.push(pick);
      best = nxt;
    }

    var floor = nearest(endMin), bestEnd = null, bestVal = NEG;
    for (i = floor; i < levels.length; i++) {
      if (best[i] > bestVal) { bestVal = best[i]; bestEnd = i; }
    }
    if (bestEnd === null) return null;

    var path = [], idx = bestEnd;
    for (m = n - 1; m >= 0; m--) {
      var p = back[m][idx];
      path.push({ month: m, level: levels[p[0]], release: p[1], next: levels[idx],
                  energy: energy(p[1], levels[p[0]], efficiency) });
      idx = p[0];
    }
    path.reverse();
    return { energy: bestVal, endLevel: levels[bestEnd], path: path };
  }

  function frontier(opts) {
    opts = opts || {};
    var targets = [150, 152, 154, 156, 158, 160, 162, 164, 166, 168, 170];
    var out = [];
    for (var i = 0; i < targets.length; i++) {
      var res = dp({ inflow: opts.inflow, demand: opts.demand, start: opts.start,
                     endMin: targets[i], efficiency: opts.efficiency, grid: 26 });
      if (res) out.push([targets[i], res.energy]);
    }
    return out;
  }

  var api = {
    MONTHS: MONTHS, MIN_LEVEL: MIN_LEVEL, MAX_LEVEL: MAX_LEVEL, TAILWATER: TAILWATER,
    INFLOW: INFLOW, DEMAND: DEMAND, MAX_RELEASE: MAX_RELEASE, EFFICIENCY: EFFICIENCY,
    area: area, energy: energy, step: step, policyRun: policyRun, greedyPolicy: greedyPolicy,
    dp: dp, frontier: frontier
  };
  root.AR = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
