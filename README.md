# AWS DevOps & SRE Control Center Dashboard

An interactive SRE and DevOps operations control center providing real-time simulated telemetry for AWS EC2 instances, RDS databases, and S3 buckets. It features a fully visualized CI/CD pipeline automation controller with live console logging, alert rule indicators, and a CPU spike emulator.

---

## 📊 Architecture & Workflows

Below is the design layout showcasing how the Express backend collects telemetry metrics and streams updates to the Chart.js frontend dashboard:

```mermaid
graph TD
    User([Platform User]) -->|Interacts| UI[Browser Frontend UI]
    UI -->|1. Triggers Pipeline| Express[Express.js Server]
    UI -->|2. Fetches Telemetry| Express
    Express -->|Generates JSON| MetricsDB[(Simulated telemetry database)]
    
    subgraph Frontend Components
        UI -->|Updates Graphs| Charts[Chart.js Engine]
        UI -->|Triggers Pipeline Runs| Flow[CI/CD Visualizer]
        UI -->|Logs stdout| Console[Console output Logger]
        UI -->|Flags Status| Alerts[Alert thresholds Feed]
    end
    
    subgraph Pipeline Steps
        Flow -->|Step 1| Checkout[Git Checkout]
        Checkout -->|Step 2| Sonar[SonarQube Scan]
        Sonar -->|Step 3| Docker[Docker Build & Push]
        Docker -->|Step 4| Helm[Helm Deploy to EKS]
    end
```

---

## 💡 What We Will Learn in This Repo

By studying and deploying this codebase, you will learn how to:
- **Build Developer Dashboards**: Design high-performance developer tools utilizing modern glassmorphism UI styles.
- **Incorporate Live Telemetry**: Use **Chart.js** to render real-time time-series and bar-chart monitoring visualizations.
- **Model REST APIs**: Build clean backend API endpoints in Express to serve infrastructure state logs.
- **Simulate CI/CD Lifecycles**: Structure standard build loops (checkout, quality gating, container builds, and Kubernetes deployments) with realistic console logging.
- **Implement Polling Mechanisms**: Orchestrate smooth asynchronous UI updates using standard JavaScript intervals.

---

## 📖 Step-by-Step Implementation Guide

Follow these steps to deploy and run the dashboard locally:

### 1. Project Scaffolding & Setup
Verify Node.js is installed locally, clone this project, and navigate to the directory:
```bash
git clone https://github.com/Pradeeptalari14/aws-devops-dashboard.git
cd aws-devops-dashboard
```

### 2. Dependency Management
Install the Express server package:
```bash
npm install
```

### 3. Running the Server
Boot up the backend server:
```bash
npm start
```
You should see confirmation that the server is running on `http://localhost:3000`.

### 4. Interactive Operations
- **Explore Telemetry**: Open the browser to see live-updating graphs representing CPU load and database connections.
- **Simulate Pipeline**: Click the **Trigger Deployment Pipeline** button to watch the build nodes progress from Checkout to Helm EKS deployment while log logs print in real-time.
- **Emulate CPU Spike**: Click the **Simulate CPU Load Spike** button to push an artificial 92% load metric, checking how SRE thresholds respond.

---

## 🔄 Things You Need to Replace (Customization Checklist)

To adapt this codebase for your own projects, update these values:
- **Server Port**: In `server.js` (line 4), change the default `3000` port to your desired hosting port.
- **AWS Region**: In `server.js` (line 10), change the default `us-east-1` region if your EKS cluster operates in another region.
- **Mock Account details**: In `public/app.js` (line 211), replace the mock AWS Account ID `3290518` with your actual 12-digit AWS Account ID.
- **Portfolio link**: In `public/index.html` (line 24), customize `https://talaripradeep.info` to link to your own portfolio website.

---

## 🛠️ Useful Commands (Project-Specific Reference)

```bash
# Run server locally (normal mode)
npm start

# Run server with real-time reload (development mode)
npx nodemon server.js

# Build a containerized version of this dashboard
docker build -t aws-devops-dashboard:latest .

# Run containerized dashboard locally on port 8080
docker run -d -p 8080:3000 aws-devops-dashboard:latest
```

---

## 🔗 References & Guides
- **Portfolio Website**: [talaripradeep.info](https://talaripradeep.info/)
- **DevOps Console Hub**: [talaripradeep.info/tools/](https://talaripradeep.info/tools/)
- **Live Guide**: [talaripradeep.info/tools/index.html](https://talaripradeep.info/tools/index.html)
