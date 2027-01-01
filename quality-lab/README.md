# Portfolio Quality Lab

Testing [nagaraju-gandu-portfolio.vercel.app](https://nagaraju-gandu-portfolio.vercel.app)
like a real product: accessibility, functional, content regression, SEO, performance,
security, form/API contract, responsive, compatibility, error handling and link integrity —
including single-page section order/navigation, old subpage deep links and anchors
landing on the right section, expandable Experience cards and click-to-expand
Project cards (top 3 + More info disclosure).

- **Test plan:** [TEST_PLAN.md](TEST_PLAN.md) — all test types, edge cases, matrix, entry/exit criteria
- **Automated suite:** [tests/run_tests.py](tests/run_tests.py) — Python stdlib only, 126 checks, CI-ready exit code
- **Latest results:** [reports/RESULTS.md](reports/RESULTS.md) · [reports/results.json](reports/results.json)

```bash
python3 tests/run_tests.py
```

Warnings are explained, not hidden: e.g. Topmate returns 403 to automated link checks
(bot wall) while working normally for humans. Form delivery is verified with labelled
manual submissions — the suite never spams the inbox and never logs form keys.
