# HubSpot Contact Manager

A web application to upload, clean, standardize, and push contacts to HubSpot.

## Features

- **Upload CSV**: Import contacts from CSV files
- **Clean Bot**: Identifies missing fields and fills them with mock values for consistency
- **Standardize Bot**: Fixes name and phone number formats
- **Audit Report**: Visual comparison of original vs processed data
- **Push to HubSpot**: Send cleaned contacts to your HubSpot account

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start development server:
   ```bash
   npm run dev
   ```

3. Set your HubSpot API key in the app (click the API Key button in the header)

## HubSpot API Key

You need a HubSpot Private App Access Token with these scopes:
- `crm.objects.contacts.read`
- `crm.objects.contacts.write`

Create one at: HubSpot Settings → Integrations → Private Apps

## Deploy to Netlify

### Option 1: Netlify CLI
```bash
npm install -g netlify-cli
netlify deploy --prod
```

### Option 2: Git Integration
1. Push to GitHub/GitLab
2. Connect repository in Netlify dashboard
3. Deploy automatically on push

## CSV Format

Required field: `email`

Optional fields: `firstname`, `lastname`, `phone`, `company`, `jobtitle`, `city`, `state`, `country`

A sample CSV is available at `/sample_contacts.csv`

## Tech Stack

- React + Vite
- Recharts for visualizations
- Lucide React for icons
- PapaParse for CSV parsing
