# AI Studio to GitHub and Cloudflare Deployment Instructions

## Step 1: Create the App in Google AI Studio
1. Open Google AI Studio App Build.
2. Create the Weather Intelligence App.
3. Test city search, forecast, charts, recommendations, and error handling.

## Step 2: Connect to GitHub
1. Select Connect to GitHub in Google AI Studio.
2. Create or select a GitHub repository.
3. Push the generated source code to GitHub.
4. Verify that package.json, src folder, README.md, and vite.config.ts are present.

## Step 3: Connect GitHub to Cloudflare
1. Open Cloudflare Workers & Pages.
2. Create an application.
3. Connect the GitHub repository.
4. Select the production branch.

## Step 4: Configure Build Settings
Build Command:
npm run build

Build Output Directory:
dist

## Step 5: Deploy
1. Start the deployment.
2. Verify the build completes successfully.
3. Open the generated pages.dev URL.

## Step 6: Validate the Application
1. Search Chennai and verify weather details.
2. Search London and verify weather details.
3. Search an invalid city and verify error handling.
4. Confirm the application loads after a browser refresh.

## Deployment Flow

Google AI Studio
→ GitHub Repository
→ Cloudflare Pages
→ pages.dev URL
