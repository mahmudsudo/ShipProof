# AWS deployment

1. Connect the repository to Amplify Hosting using the included amplify.yml. Build once to obtain the HTTPS dashboard origin.
2. Install the AWS CLI and SAM CLI, authenticate with an AWS account and run `sam build` then `sam deploy --guided` in this repository. Supply DashboardOrigin (exact origin, no trailing slash) and AllowedHosts (comma-separated hostnames of public demo targets, e.g. example.com). Review the changes and cost before deploying.
3. Copy the ApiUrl stack output into the Amplify environment variable SHIPPROOF_API_URL (without trailing slash), then redeploy the frontend.
4. Test a successful check and an intentionally failing expected status. The API only checks allowlisted hosts, pins resolved public IPv4 addresses and does not follow redirects.
5. Set AWS billing alerts and review usage. The function URL is public and CORS is not authentication. Concurrency is capped but this is a demo, not a production service. Restrict allowed hosts to your own demo endpoints and delete the stack after judging. Reports are downloadable JSON, not signed or persisted.
6. Use the AWS Agent Toolkit Amplify skill during development and retain evidence. The competition also requires a public demo video under three minutes and a 500+ word Builder Center article. See the official rules.
