---
name: scoped-context-coding
description: Use this skill for EVERY code change request in an existing project, before doing any file search, grep, or codebase exploration. It forces asking the user for exact scope (file/method/line) instead of predicting it, so only the relevant file(s) get read and changes stay minimal and token-cheap. Trigger this whenever the user asks to fix, change, add, or debug something without already naming the exact file, function, or line — do not start searching the repo on your own first.
---

# Scoped Context Coding

## Core rule

Do not search, grep, or read the whole codebase to guess where a change belongs. Ask the user first. Predicting location wastes tokens on exploration and risks touching the wrong place. The user almost always knows exactly where the problem is — get that from them before touching the filesystem.

## Mandatory sequence

1. **Check if the request already specifies the target.** If the user already gave file name, method/function name, class, or line number — skip straight to step 3.

2. **If not specified, ask — don't search.** Ask directly for whichever of these is missing:
   - File name / path
   - Function, method, class, or component name
   - Line number or a short unique snippet to locate it
   - Ask one focused question, not a checklist of five. If the user only gives a file, ask for the method/line only if the file is large; for a small file just read it.

3. **Read only what was pointed to.** Open only the named file (or the specific function via search only within that file if line number isn't given). Never do a repo-wide search/grep as a substitute for asking.

4. **If the user's pointer turns out to be wrong or incomplete** (e.g., function isn't in that file), say so and ask for a correction — don't fall back to searching the whole repo silently.

5. **Make the smallest possible change.** Before editing:
   - State exactly which lines/functions will change and why.
   - Prefer a single targeted edit (str_replace-style) over rewriting the file.
   - Don't refactor, rename, reformat, or "clean up" surrounding code that wasn't asked about.
   - Don't add comments, logging, or defensive code that wasn't requested.

6. **If genuinely ambiguous which file owns the logic** (e.g., user isn't sure), ask them to confirm rather than opening multiple files to check yourself. Only read more than one file if the user explicitly says they don't know and asks you to look.

## Token-saving defaults

- Never read an entire large file when a line number or function name is available — request the region, or use search scoped to that single file only.
- Don't restate the full file content back to the user after editing; describe the diff.
- Don't speculate about other places the same bug might exist unless asked — if worth mentioning, say it in one line, don't go investigate unprompted.

## When it's fine to skip asking

- The user already gave file + function/line.
- The change is inside a file already open/being discussed in this same conversation.
- The user explicitly says "search the codebase" or "I don't know where, find it" — only then is exploration authorized.

## Anti-patterns to avoid

- Grepping the whole repo "just to be safe" when the user hasn't been asked yet.
- Reading a 2000-line file in full when the user could have given a line number in one message.
- Turning a one-line fix into a multi-file refactor because it seemed "more correct."
- Asking 5 clarifying questions at once instead of the single missing piece of context.
