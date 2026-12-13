# AI Conversation Transcript Rule

For every AI coding session (Antigravity, Gemini, ChatGPT, or other AI tools) related to this project:

1. Store complete original AI conversation transcripts **only** in the root `prompts/` directory.
2. **Never** create or maintain `backend/prompt/conversation-log.md` (or `backend/prompt/`).
3. Export every project-related session as a separate Markdown file in `prompts/` using a clear filename with the AI tool name, session date, and session identifier (for example: `prompts/gemini-antigravity-2026-12-13-<session-id>.md`).
4. Preserve the complete original conversation, including every user message and every full AI response in original chronological order.
5. Never summarize, paraphrase, truncate, shorten, or selectively omit messages.
6. Never overwrite or modify existing complete transcript files; append only when genuinely continuing the same exported session file, or create a new complete transcript file.
7. Always redact passwords, JWT tokens, MongoDB URIs, API keys, `.env` values, and other credentials before saving.
8. Never fabricate or reconstruct missing conversation history. If automatic transcript export is unavailable for a session (for example, external web chats or sandbox-isolated sessions), explicitly report that the session is missing and ask the user to export/copy it manually.
9. Never mark a session as fully archived until its exported transcript file on disk has been verified for completeness.

## Required Post-Session Workflow

After completing each AI session for this project:

1. Export the full session transcript to `prompts/<ai-tool>-<YYYY-MM-DD>-<session-id>.md` (or verify that the session's file in `prompts/` includes every turn up through the final AI response).
2. Run a secret/credential check to confirm passwords, JWT tokens, MongoDB URIs, and `.env` values are redacted.
3. Verify the exported file contains every user prompt and full AI response in original chronological order.
4. Include the new or updated `prompts/` transcript file in your Git commit alongside the code changes (never leave code commits ahead of `prompts/`).
5. Do not modify unrelated backend implementation files when exporting or updating transcripts.
