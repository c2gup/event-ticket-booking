# AI Conversation History Index (`prompts/`)

This index documents the complete audit of all local Antigravity logs (`~/.gemini/antigravity/brain/*/.system_generated/logs/`), Antigravity conversation stores (`~/.gemini/antigravity/conversations/`), Gemini CLI logs (`~/.gemini/tmp/`), and project Git commits for the **Event Ticket Booking System**.

> **Important Integrity Notice:** Every file originally present in `prompts/` and every raw `.jsonl` log under `~/.gemini/` was preserved untouched. No missing history was fabricated or reconstructed.

---

## 1. Exported Project Transcripts in `prompts/`

| Filename | Session ID | Messages / Scope | Date / Time (UTC) | Status | Notes |
|---|---|---|---|---|---|
| `gemini-antigravity-2026-12-13-b14fb832.md` | `b14fb832-3a9f-43a4-9188-620565437776` | **184** entries (`1–184`: User & Assistant) | `2026-12-12T18:16:10Z` &rarr; `2026-12-13T11:00:59Z` | **Canonical Part 1 (Preserved Untouched)** | Existing canonical export covering backend health check, Swagger, auth TDD, events CRUD TDD, booking TDD, admin seed, and initial transcript audits. |
| `gemini-antigravity-2026-12-13-b14fb832-part2-entries-185-216.md` | `b14fb832-3a9f-43a4-9188-620565437776` | **32** entries (`185–216`: User, Assistant, + Tool Calls/Results) | `2026-12-13T11:03:49Z` &rarr; `2026-12-13T13:16:11Z` | **Canonical Part 2 (Complete Continuation)** | Strictly non-overlapping continuation from `transcript_full.jsonl` covering transcript audit approval, complete React/Vite frontend implementation, and root `README.md`. Entry `217+` is the live audit turn in progress. |
| `gemini-antigravity-2026-12-13-72dbe5ea-browser-subagent.md` | `72dbe5ea-9ca9-498d-9c02-72dfa89cb706` | **6** JSONL records (1 `SYSTEM_MESSAGE`, 3 `PLANNER_RESPONSE`, 2 `GENERIC`) | `2026-12-13T10:35:00Z` &rarr; `2026-12-13T10:35:09Z` | **Complete (Subagent Session)** | Browser subagent spawned by `b14fb832` for Swagger UI verification; failed to connect to Chrome DevTools and reported back via `send_message`. |
| `session-b14fb832-3a9f-43a4-9188-620565437776.md` | `b14fb832-3a9f-43a4-9188-620565437776` | **17** entries (`1–17`) | `2026-12-12T18:16:10Z` &rarr; `2026-12-12T19:58Z` | **Partial Checkpoint (Legacy)** | Superseded by `gemini-antigravity-2026-12-13-b14fb832.md`; preserved untouched per policy. |
| `swagger-session.md` | `b14fb832-3a9f-43a4-9188-620565437776` | **31** entries (`1–31`) | `2026-12-12T18:16:10Z` &rarr; `2026-12-13T06:56Z` | **Partial Checkpoint (Legacy)** | Superseded by `gemini-antigravity-2026-12-13-b14fb832.md`; preserved untouched per policy. |
| `session-b14fb832-3a9f-43a4-9188-620565437776-complete.md` | `b14fb832-3a9f-43a4-9188-620565437776` | **79** entries (`1–79`) | `2026-12-12T18:16:10Z` &rarr; `2026-12-13T08:41Z` | **Partial Checkpoint (Legacy)** | Superseded by `gemini-antigravity-2026-12-13-b14fb832.md`; preserved untouched per policy. |
| `session-b14fb832-3a9f-43a4-9188-620565437776-final.md` | `b14fb832-3a9f-43a4-9188-620565437776` | **87** entries (`1–87`) | `2026-12-12T18:16:10Z` &rarr; `2026-12-13T08:49Z` | **Partial Checkpoint (Legacy)** | Superseded by `gemini-antigravity-2026-12-13-b14fb832.md`; preserved untouched per policy. |

---

## 2. All Discovered Local Antigravity Brain Sessions (`~/.gemini/antigravity/brain/*`)

| Session ID | Directory | `transcript_full.jsonl` Size / Records | User+Assistant Text Entries | Date / Time (UTC) | Classification | Action Taken |
|---|---|---|---|---|---|---|
| `b14fb832` (`b14fb832-3a9f-43a4-9188-620565437776`) | `~/.gemini/antigravity/brain/b14fb832-3a9f-43a4-9188-620565437776/.system_generated/logs/` | `2,694,573` bytes / `1,828` JSONL records (at audit start) | `217` (`1–184` in canonical Part 1, `185–216` in Part 2, `217` current prompt) | `2026-12-12T18:16:10Z` &rarr; active (`2026-12-13T14:16:07Z+`) | **Complete (Main Project Session)** | Part 1 preserved; missing entries `185–216` exported to `gemini-antigravity-2026-12-13-b14fb832-part2-entries-185-216.md`. |
| `72dbe5ea` (`72dbe5ea-9ca9-498d-9c02-72dfa89cb706`) | `~/.gemini/antigravity/brain/72dbe5ea-9ca9-498d-9c02-72dfa89cb706/.system_generated/logs/` | `6,818` bytes / `6` JSONL records | `1` planner text + `2` tool calls/results + `1` system message | `2026-12-13T10:35:00Z` &rarr; `2026-12-13T10:35:09Z` | **Complete (Project Browser Subagent)** | Exported to `gemini-antigravity-2026-12-13-72dbe5ea-browser-subagent.md`. |
| `8e078cf6` (`8e078cf6-0de6-4470-bd7f-f659b50366f1`) | `~/.gemini/antigravity/brain/8e078cf6-0de6-4470-bd7f-f659b50366f1/.system_generated/logs/` | `38,138` bytes / `33` JSONL records | `2` (1 User, 1 Assistant) | `2026-12-12T18:16:10Z` &rarr; `2026-12-12T18:17:03Z` | **Exact Duplicate (`33 / 33` records match `b14fb832` lines `1–33`)** | Verified byte-for-byte/content match (`33/33` exact line & content matches with `b14fb832`); **not** exported to avoid duplicating `b14fb832`. |
| `886d9f84` (`886d9f84-41cd-4fd3-85e8-2b329a2bc04e`) | `~/.gemini/antigravity/brain/886d9f84-41cd-4fd3-85e8-2b329a2bc04e/.system_generated/logs/` | `102,442` bytes / `104` JSONL records | `3` | `2026-11-16T19:11:28Z` &rarr; `2026-11-16T19:14:26Z` | **Unrelated Session** | Video-editing setup (FFmpeg, Whisper, Remotion) from Nov 2026; **not** exported into this repository. |

Additional non-brain files checked under `~/.gemini/`:
- `~/.gemini/antigravity/conversations/*.pb` (`2bdb0497...pb`, `bf8b6f6a...pb`, `fd99f8c0...pb`): all dated `2026-11-17T00:36–00:37`, unrelated to this project.
- `~/.gemini/tmp/*` and `~/.gemini/projects.json`: Gemini CLI logs only exist for June 2026 projects (`astopar`, `githubbackend`, `moove`, `portfolio`, `anupamgupta`); zero matches for `event-ticket-booking`.

---

## 3. Early Git Commit IDs Without Available Local AI Logs

The following 5 identifiers from the project's Git commit history are **Git commit hashes** (not Antigravity session IDs) that occurred outside session `b14fb832`:

| Git Commit Hash | Commit Date (`+05:30`) | Commit Message | Local AI Log Status | Notes |
|---|---|---|---|---|
| `2723c86` | `2026-12-12 21:40:08 +0530` | `feat: initialize backend with package.json and tsconfig.json` | **Unavailable locally** | Pre-dates `b14fb832` (`23:46:10 +0530`); no `Co-authored-by` trailer; unknown if written manually or via external AI chat. |
| `db2290a` | `2026-12-12 22:21:04 +0530` | `feat: add initial backend structure with configuration files and scripts` | **Unavailable locally** | Pre-dates `b14fb832`; no local Antigravity or Gemini CLI log exists. |
| `06ff4a7` | `2026-12-12 22:25:23 +0530` | `feat: add express server setup and update tsconfig for stricter type checking` | **Unavailable locally** | Pre-dates `b14fb832`; no local Antigravity or Gemini CLI log exists. |
| `e4cd325` | `2026-12-12 23:32:20 +0530` | `feat: add MongoDB connection setup and update .gitignore for environment variables` | **Unavailable locally (AI-assisted)** | Carries `Co-authored-by: Gemini <gemini@google.com>`, confirming external Gemini usage prior to `b14fb832`; no local transcript exists in `~/.gemini/`. Manual export from external Gemini history is required if available. |
| `067455f` | `2026-12-13 01:51:25 +0530` | `feat: add Mongoose schemas for User, Event, and Booking models` | **Unavailable locally** | Created outside `b14fb832` (not present in `b14fb832` logs); no `Co-authored-by` trailer or local log exists. |

---

## 4. Verification Summary

- **Completeness of `b14fb832`:** All `USER_INPUT` and `PLANNER_RESPONSE` entries `1–216` are preserved across `gemini-antigravity-2026-12-13-b14fb832.md` (`1–184`) and `gemini-antigravity-2026-12-13-b14fb832-part2-entries-185-216.md` (`185–216`) in chronological order with zero duplicate entries between Part 1 and Part 2. (Entry `217+` corresponds to the current audit request/response.)
- **Completeness of `72dbe5ea`:** All `6` records are exported in `gemini-antigravity-2026-12-13-72dbe5ea-browser-subagent.md`.
- **Duplicates excluded:** Session `8e078cf6` was verified as an exact `33/33` record duplicate of the start of `b14fb832` and excluded from separate export.
- **Unrecoverable / Missing Scope:** Conversations behind commits `2723c86`–`e4cd325` (especially Gemini-assisted `e4cd325`) and `067455f` are **not** present in any local Antigravity or Gemini CLI store; therefore, full pre-`b14fb832` project history cannot be claimed complete unless manually exported from external AI chat history (if AI was used).
