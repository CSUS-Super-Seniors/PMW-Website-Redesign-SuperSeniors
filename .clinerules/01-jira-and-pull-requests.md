# Jira, branches and pull requests

- Every coding task belongs to one Jira story (`SSPMW-123`). If you don't know the key, ask before starting.
- Start from the latest `main` and name the branch after the key: `SSPMW-123-short-description`.
- Start every commit message with the key: `SSPMW-123 add estimate form` (README, Workflow step 2).
- Stay inside the story. Don't build another teammate's story, even when yours depends on it. Point at it instead (for example, link to the route it will add) and note the dependency in the PR and in a Jira comment. Sprint work can't move between people.
- Meet every acceptance criterion on the story. If something isn't finished, say so plainly in the PR. Never hide partial work.
- Fill in `.github/pull_request_template.md`: the Jira key, what changed, how it was tested (with the commands you actually ran), and desktop and phone screenshots for UI work.
- Update the README when you add a script, an environment variable, a setup step or a feature others need to know about. Follow the existing "Feature name (SSPMW-123)" sections.
- Never push to `main`, merge a PR, or push to someone else's branch unless that person asked you to.
- Keep each PR to one story. Don't bundle unrelated cleanup or formatting changes into it.
