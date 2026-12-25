# Noteslify App

Notes app made with TypeScript, React, Next.js, PostgreSQL,Node.js and Drizzle ORM

This is a [T3 Stack](https://create.t3.gg/) project bootstrapped with `create-t3-app` but without tailwind. I`ve used mantine UI instead

> ⚡ **Note from the Maintainer:**  
> This project is currently under active development and ongoing maintenance. Contributions, feedback, and suggestions are welcome. Please note that features and APIs may not work correctly as the project progresses.

## Recipe:

- [Next.js](https://nextjs.org)
- Drizzle ORM
- Better-Auth
- PostgreSQL
- TypeScript
- [Mantine](https://mantine.dev/)
- [tRPC](https://trpc.io)
- [zod](https://zod.dev)
- [react-markdown](#)
- [CodeMirror](#)

### TODOs: 

- Test authentication workflow after migrating from Auth0 to Better-Auth and integration it in Next.ja (in progress)

### Authentication with Github OAuth + Google Cloud oAuth:

- instructions will folllow

## Deployment:

- [Vercel](https://create.t3.gg/en/deployment/vercel)
- [Docker](https://create.t3.gg/en/deployment/docker)

## Releases

Releases are managed with [Release Please](https://github.com/googleapis/release-please) and a daily release train:

- Pushes to `main` create or update a Release Please PR with the next version and `CHANGELOG.md` entry.
- Every day at 18:15 `Europe/Berlin`, the `Release Train` workflow finds an open Release Please PR and enables squash auto-merge. If no release PR exists, it does nothing.
- After the release PR merges, Release Please creates the version tag and GitHub Release.
- Add the `release-hold` label to a Release Please PR to skip it during the scheduled run. Release Train can also be started manually with `workflow_dispatch`.

Release Please uses the `RELEASE_PLEASE_APP_CLIENT_ID` repository variable and the `RELEASE_PLEASE_APP_PRIVATE_KEY` repository secret from a GitHub App with `contents`, `issues`, and `pull requests` write permissions.

Commits should follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` creates a minor release
- `fix:` creates a patch release
- `feat!:` or `BREAKING CHANGE:` creates a major release (bumps minor while below `1.0.0`)
- `chore:`, `docs:`, `refactor:`, `test:`, `build:`, and `ci:` do not appear in the changelog or create releases
