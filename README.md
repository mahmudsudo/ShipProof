# ShipProof

Deployment verification and release-readiness evidence for software teams.

## MVP
Run a bounded set of public HTTP(S) endpoint checks, evaluate expected status codes and optional response text, and generate a timestamped report. A readiness score is the fraction of checks passing, not a guarantee of correctness.

## Run locally
```sh
npm test
npm start
```
Open http://localhost:3000. Node.js 20+ required. No API keys required.

## Deploy
The static dashboard builds with `npm run build` into `dist/`. For AWS Amplify Hosting, connect this repository and use the included amplify.yml. The verification API runs separately via `npm start` on a Node host; set the dashboard API origin in its configuration before building. Static hosting alone does not run the API. For a fully AWS-hosted submission, deploy the API to AWS and configure its origin and CORS. See deployment notes below.

## Deployment notes
The API is a prototype with in-memory reports (lost on restart), no authentication, and no production abuse protection. Do not expose it publicly without authentication, rate limiting and network egress controls. Only public HTTP(S) endpoints on standard ports are accepted; redirects are not followed. No credentials are forwarded. Reports are not cryptographically signed.

## AWS competition
Category: Commercial Potential. AWS Agent Toolkit Amplify skill usage, public deployment, video and Builder Center article remain required. No paid AI integration is required by this MVP.

## License
MIT.
