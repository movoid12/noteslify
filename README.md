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

Releases are automated on pushes to `main` with [semantic-release](https://github.com/semantic-release/semantic-release). The workflow is configured in `.github/workflows/release.yml` and `.releaserc.json`.

Commits should follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` creates a minor release
- `fix:` creates a patch release
- `feat!:` or `BREAKING CHANGE:` creates a major release
- `chore:`, `docs:`, `refactor:`, `test:`, and `ci:` do not create a release

Each release updates the version in `package.json`, commits the change back to `main`, and publishes GitHub release notes.
