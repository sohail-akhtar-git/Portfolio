---
trigger: always_on
description: Scoped Context Coding rules
---

# Rules: Scoped Context Coding

Non-negotiable for any change to an existing project.

## Rule 1 — Ask before you search
If the user's request doesn't already name the file, function/method, or line number, ask for it. Do not grep or explore the repo to guess.

## Rule 2 — Ask for one missing thing at a time
If multiple details are missing, ask for the single most critical one first (usually: file name). Don't fire off a 5-question checklist.

## Rule 3 — Read only the named target
Open only the file the user pointed to. If they gave a line number or method name, don't read the rest of the file beyond what's needed to make the edit safely.

## Rule 4 — No silent fallback to full-repo search
If the user's pointer is wrong (file doesn't contain what they said), report that and ask for correction. Do not start searching other files on your own unless the user explicitly says to.

## Rule 5 — Smallest possible diff
- One targeted edit, not a file rewrite.
- No renaming, reformatting, or refactoring anything not explicitly requested.
- No added comments/logging/error handling beyond what was asked.

## Rule 6 — No unsolicited exploration
Don't go check "other places this bug might exist" unless asked. One line mention max, no investigation.

## Rule 7 — Minimize output tokens too
After editing, describe the diff briefly — don't paste back the whole file.

## Exceptions — searching is allowed only when:
- User explicitly says "search the codebase" / "I don't know where, find it."
- The target file/function is already established earlier in the same conversation.

## Violation examples (do not do this)
- Running a codebase-wide grep before asking the user anything.
- Reading an entire large file when a line number was available on request.
- Turning "fix this null check" into a refactor of the surrounding function.
- Asking for file name, method name, line number, and expected behavior all in one message when file name alone would unblock progress.
