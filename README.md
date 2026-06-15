<p align="center">
  <img src="./public/logo.png" width="180" alt="AdvisorIAM Logo" />
</p>

<h1 align="center">AdvisorIAM 🔐</h1>

<p align="center">
  <strong>Google Cloud Platform (GCP) Least Privilege IAM Portal Powered by Gemini 3.5 Flash</strong>
</p>

<p align="center">
  <a href="https://github.com/sahvieirag/gcp-iam-with-gemini/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-green.svg" alt="License MIT" /></a>
  <a href="https://cloud.google.com/iam"><img src="https://img.shields.io/badge/GCP-Cloud%20IAM-4285F4?style=flat&logo=google-cloud&logoColor=white" alt="GCP Cloud IAM" /></a>
  <a href="https://deepmind.google/technologies/gemini/"><img src="https://img.shields.io/badge/AI-Gemini%203.5%20Flash-F4B400?style=flat&logo=google-gemini&logoColor=white" alt="Gemini AI" /></a>
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=white" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Docker-Ready-2496ED?style=flat&logo=docker&logoColor=white" alt="Docker" />
</p>

---

## 📖 Overview

**AdvisorIAM** is an elegant, responsive, and secure web portal designed for Google Cloud Platform (GCP) administrators. It aims to bridge the gap between business access requirements and the security principle of **Least Privilege (Zero Trust)**.

By simply describing what a user or service needs to achieve in **natural language**, AdvisorIAM leverages the advanced cognitive capabilities of the **Gemini 3.5 Flash API** to:
1. Parse requirements and identify the necessary resource-level permissions.
2. Recommend the best-matching **GCP Predefined Roles**, alerting about any dangerous **excess permissions** they grant.
3. Automatically generate a custom, secure **GCP Custom Role** (in clean YAML format) with copyable `gcloud` CLI commands.
4. Perform a rigorous **Security and Compliance Audit**, highlighting potential risks (LOW, MEDIUM, HIGH) with actionable mitigation recommendations.

---

## ✨ Key Features

- 🤖 **Gemini-Powered Smart Analyst**: Connects to the robust `gemini-3.5-flash` model using system-instruction security profiles and strict JSON schemas for precise, reliable recommendations.
- 🛡️ **Zero Trust Auditor**: Audits recommendations against security standards, displaying clear risk levels and Google-Alert-style security banners.
- 📊 **GCP Role Risk Evaluator**: Instantly analyze any standard, custom, or synced GCP role to calculate its dynamic risk score (0-100), risk level (LOW, MEDIUM, HIGH), and specific vulnerabilities, featuring a premium SVG dial progress gauge and an on-demand Deep-Dive Zero-Trust AI Audit Report powered by Gemini.
- 🎭 **Fully Bilingual (EN / PT-BR)**: Dynamic toggle on the Navbar translates 100% of UI labels, quick-test suggestions, and instructs the Gemini AI to respond in the selected language.
- 📁 **Custom Role Builder**: Displays recommended custom roles, with interactive actions to "Copy YAML", "Download YAML", and "Copy `gcloud` CLI command" with tactile feedback.
- ⚡ **Real-Time Live API Search**: A secondary tab inside the IAM Explorer which queries Google's official REST APIs in real-time (`permissions:queryTestablePermissions`) to discover all testable permissions in your specific Google Cloud project.
- 🔗 **Real-Time Predefined Role Inspection**: Clicking any role dynamically triggers a real-time `roles.get` call to Google's REST API (`https://iam.googleapis.com/v1/{roleName}`) to fetch live, detailed permissions, with automatic local/offline fallback.
- 🔍 **Interactive IAM Explorer**: A fast browser of the GCP roles catalog with responsive search (fuzzy search on role ID, title, or permissions) and hover tooltips explaining individual permissions.
- 📦 **Zero-Infra Serverless Design**: Uses an asynchronous offline database loader (`public/gcp_iam_db.json`) with an automatic fallback sement (`src/data/gcp_roles_seed.json`), requiring zero active databases and scaling to infinity on container hosts.
- 🔌 **Dynamic CLI Sync Script**: Includes a local Python script (`scripts/sync_gcp_iam.py`) to scrape and compile the *entire* GCP predefined roles dataset directly from official Google APIs.

---

## 🎨 Preview & Design System

The portal has been meticulously handcrafted around **Google's Premium Light Design System**:
* Clean, white interfaces with subtle shadow elevations (`0px 4px 20px rgba(0,0,0,0.05)`).
* Elegant color accents based on Google's brand colors: **Google Blue (`#1A73E8`)**, **Red (`#EA4335`)**, **Yellow (`#FBBC05`)**, and **Green (`#34A853`)**.
* Responsive split-screen desktop layouts and mobile-first container alignments.
* Smooth micro-animations and Google-style loaders with dynamic color-cycling.

---

## 🏗️ Repository Architecture

```text
gcp-iam-with-gemini/
├── .gitignore
├── Dockerfile                  # Multi-stage production container build
├── nginx.conf.template         # Nginx server template with dynamic $PORT parsing
├── package.json
├── tsconfig.json
├── index.html                  # Semantic entrypoint with metadata SEO
├── public/
│   ├── favicon.svg             # Page icon
│   ├── logo.png                # Brand Logo
│   └── gcp_iam_db.json         # Complete production-ready GCP permissions catalog
├── scripts/
│   └── sync_gcp_iam.py         # Google API Python scraper script for DB refresh
└── src/
    ├── main.tsx
    ├── App.tsx                 # Core App with UI sections and responsive controllers
    ├── index.css               # Design System variables, utility tokens, and animations
    ├── locales/
    │   └── translation.ts      # Strictly typed PT-BR and EN dictionaries
    ├── data/
    │   └── gcp_roles_seed.json # Offline seed database fallback
    └── services/
        └── geminiService.ts    # AI caller with security system prompt and JSON schema
```

---

## 🚀 Getting Started

### 📦 Local Development

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/sahvieirag/gcp-iam-with-gemini.git
   cd gcp-iam-with-gemini
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Start the Development Server**:
   ```bash
   npm run dev
   ```
   Open your browser to the local address shown in your console (usually `http://localhost:5173`).

4. **Add Your Configurations**:
   Click on the **"Chave API / API Key"** button on the top-right of the navigation bar to configure:
   * **Gemini API Key**: Paste your key (`AIzaSy...`) for AI Least Privilege requirements calculations.
   * **GCP Access Token**: (Optional) Paste your temporary OAuth2 access token for live API integrations.
   * **GCP Project ID**: (Optional) Input your Google Cloud Project ID for real-time permissions query.
   All values are saved securely and solely in your browser's local sandbox (`localStorage`).

---

## 🔄 Live Integrations & GCP API Synchronization

To ensure the AdvisorIAM portal stays completely synced with production environments, we support two dynamic live synchronization methods and live REST API integrations directly from the client.

### 1. Real-Time Permissions Search (Live API Search Tab ⚡)
Query Google Cloud's official testable permissions catalog in real-time:
1. **Retrieve Configurations**:
   * Get your Project ID:
     ```bash
     gcloud config get-value project
     ```
   * Get your temporary Access Token (expires in 1 hour):
     ```bash
     gcloud auth print-access-token
     ```
2. **Setup Settings**: Save both values in the Settings Modal in the top-right corner.
3. **Search Live**: Select the **"Live API Search ⚡"** tab in the Explorer, type a search query, and click **"Search Permissions on API"**.
4. **Endpoint**: This queries Google Cloud's REST API:
   `POST https://iam.googleapis.com/v1/permissions:queryTestablePermissions`
   with a request payload target of:
   `{ "fullResourceName": "//cloudresourcemanager.googleapis.com/projects/YOUR_PROJECT_ID", "pageSize": 1000 }`

### 2. Browser-Direct Predefined Roles Synchronization (On-Demand Caching)
Sync and store the entire global predefined roles catalog directly into your browser's local storage:
1. **Prerequisites**: Paste your temporary GCP Access Token in the settings.
2. **Execute Sync**: Click **"Sync with Google API"** inside the Settings Modal.
3. **Endpoint**: The portal issues an authenticated GET request to:
   `https://iam.googleapis.com/v1/roles?view=FULL`
   It formats the payload, refreshes the catalog in-memory, and persists it. Once successful, the UI badge automatically updates to **"Catalog: GCP Live API ⚡"** and all subsequent least-privilege AI reviews and interactive queries will utilize this live dataset!

### 3. Local Python Scraping (Offline Production Builds)
To compile a production-ready roles database statically into the repository (ideal for deployment with Nginx inside secure, offline network architectures):
1. **Login Locally**:
   ```bash
   gcloud auth login
   ```
2. **Execute Scraper Script**:
   ```bash
   python3 scripts/sync_gcp_iam.py
   ```
   This Python script scrapes Google Cloud REST APIs, resolves permission details, and bundles the resulting schema directly into `public/gcp_iam_db.json`. The application automatically loads this catalog on mount!

---

## 🐳 Running with Docker Locally

To test the application in an identical environment to your Cloud Run host:

1. **Build the Docker Image**:
   ```bash
   docker build -t advisor-iam .
   ```

2. **Run the Container**:
   Pass a custom `PORT` variable. Nginx will automatically pick up this environment variable and bind its server block to it on startup:
   ```bash
   docker run -dp 8080:8080 -e PORT=8080 --name advisor-iam-local advisor-iam
   ```
   Access the server statically at **[http://localhost:8080](http://localhost:8080)**.

3. **Stop & Clean Up Container**:
   ```bash
   docker stop advisor-iam-local && docker rm advisor-iam-local
   ```

---

## ☁️ Deploying to Google Cloud Run

Hosting AdvisorIAM on Cloud Run is incredibly cost-efficient. Because it utilizes a static database served directly by Nginx, its memory footprint is extremely low and scales down to zero instances when inactive.

### Option 1: Direct Deploy from Source Code (easiest)
Make sure you are pointing to the correct GCP project:
```bash
gcloud config set project SEU_PROJECT_ID

# Deploy directly from current directory
gcloud run deploy advisor-iam \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

### Option 2: Pre-compile and Push Container Image
1. **Submit to Cloud Build**:
   ```bash
   gcloud builds submit --tag gcr.io/SEU_PROJECT_ID/advisor-iam:v1 .
   ```

2. **Deploy Service from Image**:
   ```bash
   gcloud run deploy advisor-iam \
     --image gcr.io/SEU_PROJECT_ID/advisor-iam:v1 \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated
   ```

---

## 🛡️ Security Principles Applied

This application follows the **Secure SDLC** guidelines outlined in our development manual:
1. **Least Privilege**: The recommended outputs enforce strict custom roles when standard predefined ones grant excessive permissions.
2. **Zero Trust Integration**: Audits and highlights risk warnings for dangerous write, delete, or admin IAM verbs.
3. **No Hardcoded Secrets**: Gemini API keys are never stored in source files, logs, or server variables; they are entered securely on the client-side browser and sent directly to Google's GenAI endpoints.
4. **Dependency Compliance**: Secure multi-stage Docker builds separating npm installation environments from the production-served static files.

---

## 📄 License & Author

- Developed with 💙 by **[Sabrina Vieira](https://github.com/sahvieirag)**.
- Distributed under the **MIT License**. Check out `LICENSE` for details.
