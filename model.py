"""aswan-release: how much power can Lake Nasser give you before it runs too low?

The High Dam is a battery with a river filling it. Every month you choose how much
water to let go: enough for the farms downstream, and as much more as the turbines
can take. Release more and you make more power now, but the lake drops, and a
lower lake means a lower head and less power per cubic metre later.

So the year is a trade: the greedy answer (run the turbines flat out) is not the
best answer, and the model finds the best one by dynamic programming over the
lake level.

Standard library only. model.js is the same model in JavaScript for the page.
"""

import math

MONTHS = 12

# Illustrative lake geometry: surface area grows with level.
AREA_AT_150 = 3200.0      # km2 at 150 m
AREA_PER_M = 72.0         # km2 added per metre of level
MIN_LEVEL = 150.0
MAX_LEVEL = 182.0
TAILWATER = 95.0          # m, downstream level at the turbines

# Illustrative monthly inflow, km3 (the real series swings between ~30 and ~80 a year)
INFLOW = [4.6, 4.0, 4.4, 4.8, 5.4, 6.6, 7.8, 8.4, 7.0, 5.6, 4.6, 4.0]

# Illustrative monthly release the river needs downstream, km3
DEMAND = [4.2, 4.0, 4.2, 4.4, 4.8, 5.4, 5.8, 5.8, 5.2, 4.6, 4.2, 4.2]

MAX_RELEASE = 13.0        # km3/month the turbines and spillways can pass
EFFICIENCY = 0.86
HOURS = 730.0             # average hours in a month


def area(level):
    return AREA_AT_150 + AREA_PER_M * (level - MIN_LEVEL)


def release_to_flow(release):
    """km3/month to m3/s."""
    return release * 1e9 / (HOURS * 3600.0)


def energy(release, level, efficiency=EFFICIENCY):
    """GWh from releasing `release` km3 at a lake level of `level` metres."""
    head = max(0.0, level - TAILWATER)
    flow = release_to_flow(release)
    mw = 9.81 * efficiency * flow * head / 1000.0
    return mw * HOURS / 1000.0


def step(level, inflow, release):
    """Next month's level after inflow and release, both in km3."""
    dv = inflow - release
    return level + 1000.0 * dv / area(level)


def policy_run(policy, inflow=None, demand=None, start=168.0, efficiency=EFFICIENCY):
    """Run a whole year with a policy(month, level) -> release."""
    inflow = inflow or INFLOW
    demand = demand or DEMAND
    level = start
    total = 0.0
    rows = []
    for m in range(len(inflow)):
        r = policy(m, level)
        r = max(r, demand[m])
        available = max(0.0, inflow[m] + (level - MIN_LEVEL) * area(level) / 1000.0)
        r = min(r, MAX_RELEASE, available)
        e = energy(r, level, efficiency)
        nxt = step(level, inflow[m], r)
        rows.append({"month": m, "level": level, "inflow": inflow[m], "release": r,
                     "energy": e, "next": nxt, "short": max(0.0, demand[m] - r)})
        total += e
        level = nxt
    return total, level, rows


def greedy(month, level):
    return MAX_RELEASE


def dp(inflow=None, demand=None, start=168.0, end_min=155.0, step_m=0.5,
       efficiency=EFFICIENCY, grid=26):
    """Best annual energy by dynamic programming over the lake level."""
    inflow = inflow or INFLOW
    demand = demand or DEMAND
    levels = []
    z = MIN_LEVEL
    while z <= MAX_LEVEL + 1e-9:
        levels.append(z)
        z += step_m
    idx = {round(v, 6): i for i, v in enumerate(levels)}

    def nearest(v):
        i = int(round((v - MIN_LEVEL) / step_m))
        return max(0, min(len(levels) - 1, i))

    n = len(inflow)
    start_i = nearest(start)
    NEG = float("-inf")
    best = [NEG] * len(levels)
    best[start_i] = 0.0
    back = []

    for m in range(n):
        nxt = [NEG] * len(levels)
        pick = [None] * len(levels)
        lo = demand[m]
        hi = min(MAX_RELEASE, max(lo, inflow[m] + (MAX_LEVEL - MIN_LEVEL) * area(MIN_LEVEL) / 1000.0))
        options = [lo + (hi - lo) * i / (grid - 1) for i in range(grid)]
        for i, lvl in enumerate(levels):
            if best[i] == NEG:
                continue
            for r in options:
                nl = step(lvl, inflow[m], r)
                if nl < MIN_LEVEL - 1e-9 or nl > MAX_LEVEL + 1e-9:
                    continue
                j = nearest(nl)
                gain = best[i] + energy(r, lvl, efficiency)
                if gain > nxt[j]:
                    nxt[j] = gain
                    pick[j] = (i, r)
        back.append(pick)
        best = nxt

    end_floor = nearest(end_min)
    best_end, best_val = None, NEG
    for i in range(end_floor, len(levels)):
        if best[i] > best_val:
            best_val, best_end = best[i], i

    if best_end is None:
        return None

    # walk the decisions back
    path = []
    i = best_end
    for m in range(n - 1, -1, -1):
        prev_i, r = back[m][i]
        path.append((m, levels[prev_i], r, levels[i]))
        i = prev_i
    path.reverse()
    return {"energy": best_val, "end_level": levels[best_end], "path": path}


def frontier(inflow=None, demand=None, start=168.0, efficiency=EFFICIENCY):
    """Best energy for every required end-of-year level."""
    out = []
    for end in [150.0, 152.0, 154.0, 156.0, 158.0, 160.0, 162.0, 164.0, 166.0, 168.0, 170.0]:
        res = dp(inflow=inflow, demand=demand, start=start, end_min=end, efficiency=efficiency)
        if res:
            out.append((end, res["energy"]))
    return out


if __name__ == "__main__":
    total, end, rows = policy_run(greedy)
    print(f"greedy: {total:.0f} GWh, ends at {end:.1f} m")
    best = dp()
    print(f"dp:     {best['energy']:.0f} GWh, ends at {best['end_level']:.1f} m")
    for end, e in frontier():
        print(f"  keep above {end:.0f} m: {e:.0f} GWh")
