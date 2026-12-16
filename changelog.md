# changelog

## v1.0.0 — 2026-12-16

First release.

- A monthly model of Lake Nasser: mass balance on the lake level, head-dependent power, a downstream demand floor and a turbine cap.
- A dynamic program over the lake level that maximises annual energy for any required end-of-year level, and the price curve it produces.
- The greedy policy as a comparison: what running the turbines flat out costs you in power, in lake level, and in the months it cannot meet demand.
- Five years to try: average, wet, dry, old turbines, and a lake pushed to the edge.
- `model.py` runs the same model from the command line; `verify.py` checks it against closed-form values, mass balance and an exhaustive search.
