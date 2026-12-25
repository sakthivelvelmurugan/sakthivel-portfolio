# Portfolio work

Use Codex credits carefully while completing and verifying the requested work.

- Check existing changes and reuse running project servers and recent results when still valid. Avoid duplicate tasks, idle polling and repeated reads of large files or logs.
- Start with focused checks and summarize failures. Both `npm test` and `npm run audit:ui` build the site. When both are needed for the same revision, run `npm test` followed by `node audit.mjs` after it succeeds.
- Keep relevant accessibility and visual checks for Quick and Shelf views in light and dark mode. Rerun checks when affected inputs change.
- Stop temporary processes you started when done. Leave user-started processes running unless asked to stop them.
