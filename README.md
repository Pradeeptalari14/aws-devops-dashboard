# AWS DevOps & SRE Control Center Dashboard

A real-time, interactive DevOps dashboard simulating AWS cloud infrastructure telemetry and hosting a visual CI/CD pipeline automation controller with live metrics logging. Designed to represent professional SRE practices and Kubernetes operations.

## 🚀 Key Features

- **EC2 Node Group Monitoring**: Display details and live CPU utilization parameters for active compute resources.
- **RDS Telemetry**: Track active database connections and storage thresholds.
- **S3 Bucket Auditing**: Audit bucket sizes, storage counts, and regions.
- **CI/CD Pipeline Simulator**: An interactive visual factory executing a full integration cycle (Git Checkout → SonarQube Gate → Docker Build → Helm Deploy to EKS Cluster) with live console stdout logging.
- **SRE Alerts Feed**: Log active incident alarms and resolution status for critical violations.
- **CPU Spike Emulator**: Trigger simulated load spikes to test alert conditions and chart scaling.

## 🛠️ Technology Stack

- **Backend**: Node.js, Express.js
- **Frontend**: HTML5, Vanilla CSS3 (Modern Dark Glassmorphism Theme), ES6 Javascript
- **Charting**: Chart.js (CDN-delivered interactive charts)
- **APIs**: Rest endpoints serving mock metrics and alerts

## 📦 Directory Structure

```
.
├── public/
│   ├── index.html     # Main dashboard interface
│   ├── styles.css     # Dark glassmorphism styles
│   └── app.js         # Chart configurations and pipeline visualizer
├── server.js          # Express backend application serving telemetry APIs
├── package.json       # App details and scripts
├── .gitignore         # Untracked files configuration
└── README.md          # Repo documentation
```

## ⚙️ Installation & Local Setup

### Prerequisites

- [Node.js](https://nodejs.org/) (v16+) installed.

### Steps

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Pradeeptalari14/aws-devops-dashboard.git
   cd aws-devops-dashboard
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the server**:
   ```bash
   npm start
   ```

4. **Access the Dashboard**:
   Open your browser and navigate to `http://localhost:3000`.

## 📜 License

This project is licensed under the MIT License.
