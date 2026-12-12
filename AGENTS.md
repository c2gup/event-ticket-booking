# AI Conversation Transcript Rule

For every Antigravity conversation session related to this project:

1. Store complete original AI conversation transcripts **only** in the root `prompts/` directory.
2. Export every project-related Antigravity session as a separate Markdown file inside `prompts/`.
3. **Never** create or maintain `backend/prompt/conversation-log.md` (or `backend/prompt/`).
4. Preserve the complete original conversation, including every user message and every full AI response in original chronological order.
5. Do not summarize, paraphrase, truncate, shorten, or selectively omit messages.
6. Preserve all existing complete transcript files in `prompts/`.
7. Never log or expose secrets, passwords, API keys, tokens, `.env` values, or other private information (redact credentials if present).
8. If automatic transcript export is unavailable, explicitly inform the user and ask them to export or copy the full transcript manually; never mark a session as fully archived until its complete transcript has been verified.
9. Do not modify unrelated project files when exporting or updating transcripts.
