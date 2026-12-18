# AGENTS.md

Rules for AI coding agents working in this repository. These rules are requests, not
checks. The checks that actually protect `main` are described under Guardrails in
[`docs/arbeitsweise.md`](docs/arbeitsweise.md).

## Source of Truth

- The repository is the only source of truth. There is no project knowledge outside
  it: no Word, PDF, Google Docs, Notion or wiki.
- `docs/` holds all project decisions:
  - [`docs/risiken.md`](docs/risiken.md): project description, risks, critical
    implementation points
  - [`docs/arbeitsweise.md`](docs/arbeitsweise.md): team, tasks, Git workflow, AI usage,
    guardrails
  - [`docs/prototyp.md`](docs/prototyp.md): frameworks, architecture, folder structure,
    data format, hosting, LLM provider
- Read these files before starting a task.
- If this file, an issue or a prompt contradicts `docs/`, then `docs/` wins. Point out
  the contradiction instead of guessing.
- If a change affects a documented decision, update the matching file in `docs/` in the
  same pull request.
- This file is the only place for agent rules. Tool-specific files, such as
  `CLAUDE.md` or `.github/copilot-instructions.md`, only point here and contain no
  rules of their own.

## Project

- Proof of concept for module 245.
- Backend: Python with FastAPI. Frontend: Next.js (React). CI: GitHub Actions.
- Hosting: two Docker containers (Next.js and FastAPI) with Docker Compose on a
  rented virtual server.
- The LLM runs only in the precompute step. The app reads stored results from
  `data/events/` and needs neither internet nor an API key.

## Language

- Documents required by the assignment (`docs/risiken.md`, `docs/arbeitsweise.md`,
  `docs/prototyp.md`) are written in German with Swiss Standard German spelling: "ss" instead of "ß", no
  Swiss German dialect.
- Everything else is English: code, comments, commit messages, README and all other
  documents.

## Rules

- Follow the Git workflow in `docs/arbeitsweise.md`. Never commit or push to `main`.
- Work on a `feature/<topic>`, `bugfix/<topic>` or `docs/<topic>` branch. The topic is
  English and uses only lowercase letters, digits and hyphens, e.g. `feature/risk-table`.
  `renovate/` branches are reserved for Renovate.
- Keep each change small and focused on a single issue.
- Add or update tests for every change in behaviour. Python tests use pytest.
- Python code must pass Ruff.
- Never commit secrets, tokens or `.env` files.
- Do not add new dependencies without the team's agreement.
- Do not write pull request descriptions. The author writes them in their own words.
- Explain every change you make, so that the author can understand and defend each line.
