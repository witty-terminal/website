# Witty Terminal Website

[![CI](https://github.com/witty-terminal/website/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/witty-terminal/website/actions/workflows/ci.yml)

Official website and documentation source for [Witty Terminal](https://witty-terminal.github.io/), built with [Astro](https://astro.build/).

Track active milestones and upcoming work on the [Witty Roadmap](https://github.com/orgs/witty-terminal/projects/1).

## Deployment Architecture

This repository holds the Astro source, documentation pages, verification script, and benchmark sync tooling. The public site is built and published to `https://witty-terminal.github.io/` by [`witty-terminal/witty-terminal.github.io`](https://github.com/witty-terminal/witty-terminal.github.io) using a token-free public checkout workflow.

## Local Development

```sh
npm ci
npm run dev
```

## Build and Verify

```sh
npm run sync:benchmarks
npm run build
npm run verify
```

`scripts/verify-site.mjs` checks every generated route, internal link, fragment anchor ID, `<title>`, meta description, canonical tag, and verifies zero em-dashes or en-dashes across the built site.
