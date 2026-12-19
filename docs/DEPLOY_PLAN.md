# Deploy plan: Vidura as a free, always-on showcase

Status: **done**. The site is live at <https://vidura-ipo-xray.vercel.app>. This page is the plan and work log as written
at the time; how the showcase runs today is in [Run, back up, restore](operations/index.md#the-public-showcase).

## 1. Intent

Put Vidura on the web for a LinkedIn launch, a portfolio link and the GitHub README, at **$0**, always on,
and able to take a burst of visitors. Every result on the site must come from **Vidura's own open-weight
models**; no outside AI APIs (they would undercut what the project shows).

## 2. The idea

All heavy AI work runs **on the laptop**, with the normal pipeline and models. The website only shows the
finished results. Features that need a live server are switched off with an honest note.

### What a visitor gets

| Feature | On the site |
| --- | --- |
| IPO list (30–40 recent IPOs) | Full reports: fact sheet, red flags, plain-English risks, risk level with reasons and its disclaimer |
| Compare | Works across all listed IPOs (data is already there) |
| Chat | 10–15 ready questions per IPO (from `configs/suggested_questions.yaml`), answered offline by the real chat, with citations and ✅/⚠️/❌ checks. A typed question shows: *"Live chat needs server infrastructure that isn't funded yet."* |
| Upload | Switched off with the same note, plus a short demo video of a real upload and "run it yourself" steps linking to GitHub |
| Every report | Labelled *"Analysed by Vidura's models, pipeline v<version>, on <analysis date>"* |

## 3. Where it runs

- **Vercel only** (free Hobby plan). Reports and chat answers ship as static files with the frontend.
- **No Supabase, no login.** Nothing runs live, so there is nothing to abuse; Supabase's free tier also
  pauses after about a week without traffic, which would break the portfolio link.
- **Cost: $0.** Nothing can go to sleep.

## 4. How the data is made

1. Akshat supplies the 30–40 offer documents (`data/raw/...`, registered in `configs/demo_ipos.yaml`;
   added to `data/gold/excluded_ipos.txt` so no training data uses them).
2. The laptop runs the full pipeline on each (`scripts/preload.py`; about 4–5 min per large document,
   roughly 3 hours for 40).
3. The laptop runs the ready chat questions for each IPO and stores the answers with citations and checks.
4. A new export script writes the reports and answers as static JSON for the frontend.
5. `git push`; Vercel rebuilds the site.

Adding an IPO later: repeat steps 1–5 for that one.

## 5. Hugging Face

- New **public** model repo (e.g. `AkshatTm/vidura-models`) with only what the app uses: student GGUF,
  risk classifier ONNX, reranker int8, plus model cards (`docs/model_cards/`), license (Qwen3-4B base is
  Apache 2.0), limitations and the not-investment-advice note.
- Existing repos (`finsight-gpu-jobs`, `finsight-weights-archive`) **stay private**: they may hold
  benchmark answers, training leftovers or stray tokens.
- Before publishing: read-only check of their file lists and sizes; flag anything sensitive.
- Linked from the GitHub README, the site footer and the upload page.

## 6. Order of work

1. This plan approved.
2. Export script + showcase mode in the frontend (upload and chat notes, ready-question chat).
3. Akshat supplies the IPOs; laptop processes them; export.
4. Deploy to Vercel (after "go").
5. Check the HF repos, then publish the clean public repo.
6. Update the README; LinkedIn post.

## 7. Approaches considered

| Approach | Why not (for now) |
| --- | --- |
| Google Cloud Run (scale to zero) | Trial billing account closed after the verification refund; no active billing account |
| Azure for Students (Container Apps) | Viable ($100/12 months, no card); kept as an option for a live backend later |
| Hugging Face Space (free CPU) | Sleeps after 48 h, disk wiped on restart, 2026 reports of free quota being refused |
| Oracle Always Free VM | Possible add-on for a live demo (see §8); not reliable enough to be the only home |
| Lighter backend using a hosted LLM API | Rejected: results would no longer come from Vidura's own models |
| **Static showcase on Vercel** | **Chosen**: $0, always on, survives traffic spikes, all results from Vidura's models |

## 8. Possible later add-on: live demo on Oracle

The static site stays the base. An Oracle Always Free ARM VM (2 OCPU, 12 GB since the 2026 cut) could
host a **live** upload/chat backend behind Supabase login and per-user quotas. When the VM is down or
busy, the site falls back to the static notes, so nothing breaks. Risks: card verification, A1 capacity
shortages, idle-instance reclamation on free accounts (95th-percentile CPU < 20 % over 7 days), and slow
CPU-only inference on 2 cores. Decide after the static site is live.

## 9. Status (resume here)

Branch `deploy/static-showcase` (from main; `.dailies` deleted). Nothing committed or deployed yet.

Done: PDFs moved to `data/raw/final/` (31 + Ola RHP); static-mode client (`frontend/lib/api/static.ts`,
`NEXT_PUBLIC_STATIC_SHOWCASE=1`), popup (`components/ui/StaticNotice.tsx`), upload/chat/library changes,
prepared-chat replay (`lib/sse.ts`), `scripts/export_static_site.py`, `scripts/export_static_chat.py`,
8 unit tests, tests 2193 passed.

Running in the background: API on :8000, `preload.py --dir data/raw/final` (log `/tmp/vidura_preload.log`),
then `build_showcase.py` for the 10 showcase RHPs, and a dev server on :3000 in static mode.

Next: wait for analysis; `export_static_site.py`; `export_static_chat.py`; check the site in a browser;
vercel.json build env; remove dailies lines from `.gitignore`; commit and push; connect Vercel and deploy;
create the public HF repo `vidura-models`; update README, docs and the GitHub repo description link.

### Update

- Branch `deploy/static-showcase` is pushed (3 commits; exported data in `frontend/public/data/` is not committed yet).
- Vercel project `vidura-ipo-xray` exists (team `akshattms-projects`, root `frontend`, linked to GitHub, nothing deployed).
  Static mode is switched on by `frontend/vercel.json` (`build.env`).
- Hugging Face: public repo `AkshatTm/vidura-models` created with its model card; the weights (student GGUF 2.4 GB,
  classifier ONNX 0.7 GB) are not uploaded yet because this laptop has no HF token (`hf auth login` needed).
- `AkshatTm/finsight-gpu-jobs` is a PUBLIC dataset and holds `phase4/handoff/data/bench_v1/keys` (benchmark answer keys),
  gold eval data and training dumps. It should be made private in the HF settings.
- The laptop has little memory to spare while the analysis runs (API 3.5 GB + model server 3 GB): do not start the dev
  server, a build or the browser until it finishes. Run `preload.py --dir data/raw/final` then `build_showcase.py`
  again if they were stopped (they resume).

### First release (proposed ADR: exported JSON in git)

The static site needs its data in the repository, so `frontend/public/data/` (about 4 MB of JSON written by
`scripts/export_static_site.py`, never hand-edited) is committed. This is a documented exception to "never commit data".
The first release has 10 analysed reports (offer documents) plus the 10 showcase IPOs' fact sheets. The remaining
documents are not published yet; the analysis was paused (laptop memory), and re-running
`scripts/preload.py --dir data/raw/final` then `scripts/export_static_site.py` adds them.
Prepared chat answers (`scripts/export_static_chat.py`) are not in this release.
