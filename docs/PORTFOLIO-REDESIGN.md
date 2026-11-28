# Recruiter path and verification

## Design

The forecast interface supplies the green accent, and the barbershop’s warm palette informs its preview mat. The rest of the page uses warm paper and green ink in light mode, and near-black green and warm off-white in dark mode. Dots are confined to the portrait frame. The flagship gets a full-width preview; the supporting case study uses split copy and imagery, and the other two projects remain a compact list. The selected preview uses an underline as well as color, and only the selected screenshot appears in the accessibility tree. Secondary screenshots are requested only after selection.

## Project sources

- FOODCAST: the public avocado product and NCR Market Map screens. The observed August 6, 2026 value was cross-checked against the avocado row in the FOODCAST source data. The evaluation methodology came from `docs/ml/evaluation.md` in the thesis project (revision `d59a510b`); development validation and retrospective comparisons are not independent live accuracy. The portfolio’s experience section confirms Kenneth’s role and scope.
- Supremo Barber: the public services and homepage booking entry, plus the project README and source history for booking, barber and admin workspaces and shared appointment rules. The public booking button leads to registration/sign-in. No account was created and no appointment was booked. The screenshots do not represent the authenticated time-picker.
- Résumé: the tracked `public/resume.pdf` identifies itself as a temporary placeholder. The recruiter link uses LinkedIn; no unrelated PDF was substituted.

The four project previews are captures from the public demos on November 28, 2026, not design mockups. In FOODCAST, the August 6 observation and the ₱456.05/kg forecast are different dates; they are not a matched evaluation pair. The archived daily evaluation reproduced 3.14% MAPE over 6,127 unique predictions across 92 price series (leads 1–7, targets August 28, 2024 through August 29, 2025). `foodcast/app/lib/historical-accuracy.json` records the input hash and scope. This is retrospective evidence, not independent verification of live accuracy. Contribution history includes FOODCAST commits `1edbcd42` and `e770608c` and Supremo commits `ed23b3b` and `2044bbe`.

## Checks

Production builds: before `0fca709` and the local redesign. Lighthouse 13.6.0 in headless Chrome 158, 390 × 844, DPR 2.75, simulated mobile throttling (150 ms RTT, 1,638 kbps throughput, 4× CPU slowdown). Three cold-browser runs each; same loopback host (`127.0.0.1`), separate ports.

| Metric | Before median | After median |
| --- | ---: | ---: |
| First Contentful Paint | 1.223 s | 1.213 s |
| Largest Contentful Paint | 9.989 s | 1.213 s |
| Cumulative Layout Shift | 0.0077 | 0.0000 |
| Total Blocking Time | 858 ms | 177 ms |
| Lighthouse performance score | 55 | 98 |

LCP ranges were 9.62–10.07 s before and 1.21–1.22 s after. FCP was comparable and CLS stayed low. A repeat on `localhost` had a 1.21 s median LCP and zero CLS, but more third-party traffic. Do not treat the transfer difference as an apples-to-apples saving: the baseline lacked the local Turnstile configuration and Cloudflare behavior differed by hostname. These are lab results, not deployed field data.

- ESLint, TypeScript, production build, and `git diff --check` passed.
- Chromium: no horizontal overflow at 320, 390, 768 and 1440 CSS pixels in either theme. A 200% CSS zoom smoke test at 640 CSS pixels kept the main actions in bounds on all three pages. This does not replace native browser zoom or device testing.
- Playwright: keyboard and touch navigation, Escape focus return, sticky-header anchor clearance, saved appearance across reloads, both case-study paths and back links, both preview switchers, fixed frame height, 180 ms transition, and disabled motion in reduced-motion mode. Contact validation moved focus to the first invalid field and made zero contact API requests.
- axe-core 4.14.1: zero tagged violations on the homepage matrix and both case studies in both themes at 390px after fixing screenshot-link names and Turnstile wrapper semantics. This does not certify WCAG conformance.
- Remaining: manual screen-reader pass, native browser zoom and mobile on-screen keyboard, production Turnstile/email delivery, and an authenticated Supremo screenshot if a test account or approved asset is available. Cloudflare challenge requests returned local-origin errors in some runs; no live message was submitted.

Raw Lighthouse and axe reports and viewport screenshots are in `C:/Users/Admin/AppData/Local/hermes/cache/scratch/supremo-qa/results/` under `before/` and `after-final/`.
