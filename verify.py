"""Checks for the aswan-release model. Run: python3 verify.py"""

import itertools
import random

import model as M

FAILED = []


def check(name, ok, detail=""):
    print(("PASS  " if ok else "FAIL  ") + name + (("  " + detail) if detail else ""))
    if not ok:
        FAILED.append(name)


def test_energy_formula():
    # 10 km3 in a 730-hour month at 170 m: 3805 m3/s, head 75 m, 86% efficiency
    flow = M.release_to_flow(10.0)
    mw = 9.81 * M.EFFICIENCY * flow * 75.0 / 1000.0
    e = M.energy(10.0, 170.0)
    check("flow conversion is km3/month to m3/s", abs(flow - 3805.17) < 0.5, f"{flow:.1f} m3/s")
    check("energy follows 9.81 * efficiency * flow * head", abs(e - mw * 730.0 / 1000.0) < 1e-9,
          f"{e:.0f} GWh")
    check("no head, no energy", M.energy(10.0, M.TAILWATER) == 0.0)


def test_mass_balance():
    level = 165.0
    nxt = M.step(level, 6.0, 4.0)
    expect = level + 1000.0 * 2.0 / M.area(level)
    check("level moves by 1000 * net volume / area", abs(nxt - expect) < 1e-9, f"{nxt:.4f} m")
    check("equal inflow and release keeps the level", abs(M.step(level, 5.0, 5.0) - level) < 1e-12)


def test_path_bounds():
    res = M.dp(end_min=160.0)
    ok = True
    for m, lvl, r, nxt in res["path"]:
        if lvl < M.MIN_LEVEL - 1e-9 or nxt > M.MAX_LEVEL + 1e-9 or nxt < M.MIN_LEVEL - 1e-9:
            ok = False
        if r < M.DEMAND[m] - 1e-9:
            ok = False
    check("the optimal plan stays inside the lake and meets demand", ok)
    check("the plan finishes at or above the target", res["end_level"] >= 160.0 - 1e-9,
          f"{res['end_level']:.1f} m")


def test_beats_greedy():
    greedy_total, greedy_end, _ = M.policy_run(M.greedy)
    best = M.dp(end_min=M.MIN_LEVEL)
    check("the planned year beats running the turbines flat out",
          best["energy"] > greedy_total, f"{best['energy']:.0f} vs {greedy_total:.0f} GWh")
    check("and it does not end lower for it",
          best["end_level"] >= greedy_end - 1e-9, f"{best['end_level']:.1f} vs {greedy_end:.1f} m")


def test_dp_matches_brute_force():
    inflow = M.INFLOW[:3]
    demand = M.DEMAND[:3]
    best = M.dp(inflow=inflow, demand=demand, start=166.0, end_min=160.0, grid=9)
    best_bf = -1.0
    opts = [demand[i] + (M.MAX_RELEASE - demand[i]) * k / 8.0 for i in range(3) for k in range(9)]
    for combo in itertools.product(*[opts[i * 9:(i + 1) * 9] for i in range(3)]):
        level, total, ok = 166.0, 0.0, True
        for m in range(3):
            r = combo[m]
            total += M.energy(r, level)
            level = M.step(level, inflow[m], r)
            if level < M.MIN_LEVEL - 1e-9 or level > M.MAX_LEVEL + 1e-9:
                ok = False
                break
        if ok and level >= 160.0 - 1e-9 and total > best_bf:
            best_bf = total
    check("dynamic programming finds the true optimum on a small year",
          best is not None and best["energy"] >= best_bf - 0.5,
          f"{best['energy']:.1f} vs brute force {best_bf:.1f} GWh")


def test_frontier_shape():
    f = M.frontier()
    falling = all(f[i + 1][1] <= f[i][1] + 1e-6 for i in range(len(f) - 1))
    check("asking for a higher lake never gives more energy", falling)
    check("the frontier covers eleven targets", len(f) == 11, f"{len(f)}")


def test_more_inflow_more_energy():
    base = M.dp(end_min=160.0)["energy"]
    wet = M.dp(inflow=[x * 1.2 for x in M.INFLOW], end_min=160.0)["energy"]
    dry = M.dp(inflow=[x * 0.8 for x in M.INFLOW], end_min=160.0)["energy"]
    check("a wetter year gives more energy", wet > base, f"{wet:.0f} vs {base:.0f} GWh")
    check("a drier year gives less energy", dry < base, f"{dry:.0f} vs {base:.0f} GWh")


def test_efficiency_and_determinism():
    a = M.dp(end_min=158.0)["energy"]
    b = M.dp(end_min=158.0)["energy"]
    check("same inputs give the same plan", a == b)
    worse = M.dp(end_min=158.0, efficiency=0.7)["energy"]
    check("older turbines give less energy", worse < a, f"{worse:.0f} vs {a:.0f} GWh")


def test_release_limits():
    total, end, rows = M.policy_run(M.greedy)
    ok = all(r["release"] <= M.MAX_RELEASE + 1e-9 for r in rows)
    check("no month releases more than the turbines can pass", ok)
    ok2 = all(r["release"] >= M.DEMAND[r["month"]] - 1e-9 or r["short"] > 0 for r in rows)
    check("every month meets demand unless the lake is empty", ok2)
    planned = M.dp(end_min=160.0)["path"]
    ok3 = all(r >= M.DEMAND[m] - 1e-9 for m, lvl, r, nxt in planned)
    check("the planned year never misses demand", ok3)


if __name__ == "__main__":
    test_energy_formula()
    test_mass_balance()
    test_path_bounds()
    test_beats_greedy()
    test_dp_matches_brute_force()
    test_frontier_shape()
    test_more_inflow_more_energy()
    test_efficiency_and_determinism()
    test_release_limits()
    print()
    if FAILED:
        print(f"{len(FAILED)} check(s) failed")
        raise SystemExit(1)
    print("all checks passed")
