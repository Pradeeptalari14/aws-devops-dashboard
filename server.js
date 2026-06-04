const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// API: Get AWS infrastructure telemetry (mocked)
app.get('/api/aws-metrics', (req, res) => {
  const ec2Instances = [
    { id: 'i-07f9c2d1b8e8a9f0', name: 'EKS-Node-Group-1', status: 'running', type: 't3.medium', cpu: Math.round(15 + Math.random() * 45), region: 'us-east-1' },
    { id: 'i-09ab87c6d5e4f3a2', name: 'EKS-Node-Group-2', status: 'running', type: 't3.medium', cpu: Math.round(20 + Math.random() * 50), region: 'us-east-1' },
    { id: 'i-01bc56de78ab90cd', name: 'Jenkins-Controller', status: 'running', type: 't3.large', cpu: Math.round(5 + Math.random() * 15), region: 'us-east-1' },
    { id: 'i-0fa78bc90def12ab', name: 'Ansible-Bastion', status: 'running', type: 't2.micro', cpu: Math.round(2 + Math.random() * 8), region: 'us-east-1' }
  ];

  const dbStatus = {
    clusterIdentifier: 'sutter-health-rds-prod',
    status: 'available',
    connections: Math.round(45 + Math.random() * 120),
    cpu: Math.round(10 + Math.random() * 30),
    storageUsedPercent: 64.2
  };

  const s3Buckets = [
    { name: 'sutter-health-raw-telemetry', region: 'us-east-1', objects: 432501, sizeGB: 1250 },
    { name: 'sutter-health-pipeline-artifacts', region: 'us-east-1', objects: 12450, sizeGB: 85.4 },
    { name: 'sutter-health-terraform-state-lock', region: 'us-east-1', objects: 45, sizeGB: 0.2 }
  ];

  res.json({
    timestamp: new Date().toISOString(),
    ec2Instances,
    dbStatus,
    s3Buckets
  });
});

// API: SRE Alerts feed
app.get('/api/sre-alerts', (req, res) => {
  res.json([
    { id: 'AL-901', component: 'EKS-Cluster', message: 'High memory usage (88%) on node group 2', severity: 'warning', status: 'active', time: '5m ago' },
    { id: 'AL-902', component: 'RDS-Prod', message: 'Database connections spiking above 150', severity: 'info', status: 'active', time: '2m ago' },
    { id: 'AL-899', component: 'Jenkins-Controller', message: 'OS patch validation completed successfully', severity: 'success', status: 'resolved', time: '24m ago' }
  ]);
});

// Fallback to index.html for spa
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`===================================================`);
  console.log(`🚀 AWS DevOps & SRE Control Center running on port ${PORT}`);
  console.log(`   Local URL: http://localhost:${PORT}`);
  console.log(`===================================================`);
});
