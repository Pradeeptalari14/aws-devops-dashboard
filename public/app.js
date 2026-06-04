document.addEventListener('DOMContentLoaded', () => {
  
  // Tab Navigation
  const navItems = document.querySelectorAll('.nav-item');
  const tabContents = document.querySelectorAll('.tab-content');
  const pageTitle = document.getElementById('page-title');

  const tabTitles = {
    overview: 'Infrastructure Overview',
    metrics: 'Telemetry & Charts',
    pipelines: 'CI/CD Pipelines',
    alerts: 'SRE Alert Feed'
  };

  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const tabId = item.getAttribute('data-tab');
      
      // Update sidebar nav items active class
      navItems.forEach(nav => nav.classList.remove('active'));
      item.classList.add('active');

      // Show/hide tab panels
      tabContents.forEach(content => {
        content.classList.remove('active');
        if (content.id === `tab-${tabId}`) {
          content.classList.add('active');
        }
      });

      // Update page title
      pageTitle.textContent = tabTitles[tabId] || 'Dashboard';
    });
  });

  // Chart instances
  let cpuChartInstance = null;
  let dbChartInstance = null;

  // Initialize Chart.js
  function initCharts() {
    const cpuCtx = document.getElementById('cpuChart');
    const dbCtx = document.getElementById('dbChart');

    if (!cpuCtx || !dbCtx) return;

    // CPU Chart (Line chart simulating time series)
    const timeLabels = Array.from({ length: 10 }, (_, i) => `${10 - i}m ago`);
    const defaultCpuData = [24, 28, 30, 26, 22, 28, 35, 40, 38, 25];

    cpuChartInstance = new Chart(cpuCtx, {
      type: 'line',
      data: {
        labels: timeLabels,
        datasets: [{
          label: 'EKS cluster node average CPU %',
          data: defaultCpuData,
          borderColor: '#4f46e5',
          backgroundColor: 'rgba(79, 70, 229, 0.1)',
          fill: true,
          tension: 0.4,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: '#94a3b8' } }
        },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b' } },
          y: { min: 0, max: 100, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b' } }
        }
      }
    });

    // DB Connections Chart (Bar chart)
    dbChartInstance = new Chart(dbCtx, {
      type: 'bar',
      data: {
        labels: timeLabels,
        datasets: [{
          label: 'Active db connections',
          data: [65, 72, 85, 78, 62, 70, 92, 110, 98, 87],
          backgroundColor: '#0ea5e9',
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: '#94a3b8' } }
        },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b' } },
          y: { min: 0, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b' } }
        }
      }
    });
  }

  // Fetch telemetry API
  function fetchTelemetry() {
    fetch('/api/aws-metrics')
      .then(res => res.json())
      .then(data => {
        // Update stats row
        const avgCpu = Math.round(data.ec2Instances.reduce((sum, inst) => sum + inst.cpu, 0) / data.ec2Instances.length);
        document.getElementById('stat-ec2-cpu').textContent = `${avgCpu}%`;
        document.getElementById('stat-db-status').textContent = data.dbStatus.status.toUpperCase();
        document.getElementById('stat-db-conns').textContent = data.dbStatus.connections;

        const totalS3Size = data.s3Buckets.reduce((sum, b) => sum + b.sizeGB, 0).toLocaleString();
        document.getElementById('stat-s3-size').textContent = `${totalS3Size} GB`;

        // Update EC2 table
        const tbody = document.getElementById('ec2-instances-tbody');
        tbody.innerHTML = '';
        data.ec2Instances.forEach(inst => {
          tbody.innerHTML += `
            <tr>
              <td><span style="font-family:'JetBrains Mono'; font-size:0.75rem;">${inst.id}</span></td>
              <td style="font-weight: 600;">${inst.name}</td>
              <td><span style="background:rgba(255,255,255,0.05); padding:2px 6px; border-radius:4px; font-size:0.75rem;">${inst.type}</span></td>
              <td>${inst.region}</td>
              <td><span class="badge badge-success">${inst.status}</span></td>
              <td style="font-weight: 700; color: ${inst.cpu > 70 ? '#ef4444' : '#10b981'}">${inst.cpu}%</td>
            </tr>
          `;
        });

        // Update charts with live metrics if on active tab
        if (cpuChartInstance && dbChartInstance) {
          // Push new CPU value
          cpuChartInstance.data.datasets[0].data.shift();
          cpuChartInstance.data.datasets[0].data.push(avgCpu);
          cpuChartInstance.update();

          // Push new DB connections value
          dbChartInstance.data.datasets[0].data.shift();
          dbChartInstance.data.datasets[0].data.push(data.dbStatus.connections);
          dbChartInstance.update();
        }
      })
      .catch(err => console.error('Error fetching AWS metrics:', err));
  }

  // Fetch SRE Alert feed
  function fetchAlerts() {
    fetch('/api/sre-alerts')
      .then(res => res.json())
      .then(alerts => {
        // Alert count badge in sidebar
        const activeCount = alerts.filter(a => a.status === 'active').length;
        document.getElementById('alert-count').textContent = activeCount;

        // Quick alerts list
        const quickList = document.getElementById('quick-alerts-list');
        if (quickList) {
          quickList.innerHTML = '';
          alerts.forEach(alert => {
            quickList.innerHTML += `
              <div class="alert-item">
                <span class="alert-indicator ${alert.severity}"></span>
                <div class="alert-content">
                  <div class="alert-meta">
                    <span style="color:var(--text-primary)">${alert.component}</span>
                    <span class="alert-time">${alert.time}</span>
                  </div>
                  <p class="alert-msg">${alert.message}</p>
                </div>
              </div>
            `;
          });
        }

        // Full alerts tab list
        const fullList = document.getElementById('full-alerts-list');
        if (fullList) {
          fullList.innerHTML = '';
          alerts.forEach(alert => {
            const severityBadgeMap = {
              warning: 'badge-warning',
              info: 'badge-info',
              danger: 'badge-danger',
              success: 'badge-success'
            };
            const iconMap = {
              warning: '⚠️',
              info: 'ℹ️',
              danger: '🚨',
              success: '✅'
            };

            fullList.innerHTML += `
              <div class="alert-card">
                <div class="alert-card-left">
                  <div class="alert-badge-wrap">${iconMap[alert.severity]}</div>
                  <div class="alert-card-info">
                    <h3>${alert.component} Rule Violation</h3>
                    <p>${alert.message}</p>
                  </div>
                </div>
                <div class="alert-card-right">
                  <span class="badge ${severityBadgeMap[alert.severity]}">${alert.severity.toUpperCase()}</span>
                  <span style="font-family:'JetBrains Mono'; font-size:0.75rem; color:var(--text-muted);">${alert.id}</span>
                  <span class="badge ${alert.status === 'active' ? 'badge-danger' : 'badge-success'}">${alert.status.toUpperCase()}</span>
                </div>
              </div>
            `;
          });
        }
      })
      .catch(err => console.error('Error fetching SRE alerts:', err));
  }

  // CI/CD Pipeline Simulator
  const triggerBtn = document.getElementById('trigger-pipeline-btn');
  const consoleOutput = document.getElementById('console-logs-output');
  const timerOutput = document.getElementById('pipeline-timer');
  
  const nodes = {
    checkout: document.getElementById('node-checkout'),
    sonar: document.getElementById('node-sonar'),
    docker: document.getElementById('node-docker'),
    deploy: document.getElementById('node-deploy')
  };

  let pipelineInProgress = false;

  function runPipeline() {
    if (pipelineInProgress) return;
    pipelineInProgress = true;
    triggerBtn.disabled = true;
    triggerBtn.textContent = '⌛ Running pipeline...';

    // Clear statuses and logs
    Object.values(nodes).forEach(node => {
      node.className = 'pipeline-node';
      node.querySelector('.node-status').textContent = 'Idle';
    });
    consoleOutput.textContent = '';
    
    let startTime = performance.now();
    let timerInterval = setInterval(() => {
      let duration = ((performance.now() - startTime) / 1000).toFixed(1);
      timerOutput.textContent = `Duration: ${duration}s`;
    }, 100);

    const log = (msg) => {
      consoleOutput.textContent += `${msg}\n`;
      consoleOutput.scrollTop = consoleOutput.scrollHeight;
    };

    // Sequential Stages
    setTimeout(() => {
      // Step 1: Checkout
      nodes.checkout.classList.add('running');
      nodes.checkout.querySelector('.node-status').textContent = 'Running';
      log('[Pipeline] Starting build loop for microservice-sutterhealth-v1.2.0...');
      log('[Checkout] Cloning repository from GitHub: Pradeeptalari14/portfolio...');
      log('[Checkout] FETCH_HEAD is at commit 4d6e558 (accessibility updates)...');
      
      setTimeout(() => {
        nodes.checkout.classList.remove('running');
        nodes.checkout.classList.add('success');
        nodes.checkout.querySelector('.node-status').textContent = 'Success';
        log('[Checkout] Clone completed. Staged workspace verified. [0.8s]');
        
        // Step 2: SonarQube
        nodes.sonar.classList.add('running');
        nodes.sonar.querySelector('.node-status').textContent = 'Running';
        log('[SonarQube] Running static code analysis scan...');
        log('[SonarQube] Analyzing 14 Javascript modules, 3 stylesheets, and templates...');
        log('[SonarQube] Severity Check: 0 Critical, 0 Major vulnerabilities, 100% test coverage...');
        
        setTimeout(() => {
          nodes.sonar.classList.remove('running');
          nodes.sonar.classList.add('success');
          nodes.sonar.querySelector('.node-status').textContent = 'Success';
          log('[SonarQube] Gate PASSED. Code reliability criteria met. [1.2s]');
          
          // Step 3: Docker Build
          nodes.docker.classList.add('running');
          nodes.docker.querySelector('.node-status').textContent = 'Running';
          log('[Docker] Packing artifacts into container filesystem...');
          log('[Docker] Executing build command: docker build -t pradeeptalari14/sutter-app:latest .');
          log('[Docker] STEP 1/4: FROM node:20-alpine -> Pulling layer...');
          log('[Docker] STEP 2/4: COPY package.json . -> Copied...');
          log('[Docker] STEP 3/4: RUN npm install --omit=dev -> Installed modules...');
          log('[Docker] STEP 4/4: EXPOSE 3000 -> Configured ports...');
          log('[Docker] Pushing image to Amazon ECR registry: 3290518.dkr.ecr.us-east-1.amazonaws.com/sutter-app:latest...');

          setTimeout(() => {
            nodes.docker.classList.remove('running');
            nodes.docker.classList.add('success');
            nodes.docker.querySelector('.node-status').textContent = 'Success';
            log('[Docker] Push successful. ECR Image SHA matches manifest. [1.5s]');
            
            // Step 4: Deploy
            nodes.deploy.classList.add('running');
            nodes.deploy.querySelector('.node-status').textContent = 'Running';
            log('[Helm] Injecting variables override maps: values.yaml...');
            log('[Helm] Syncing deployments charts to EKS namespace: sutter-health-prod...');
            log('[Kubernetes] Rolling update triggered on Deployment: sutter-health-web...');
            log('[Kubernetes] Creating replica pods (2/2) in status ContainerCreating...');
            log('[Kubernetes] Pod health checks (liveness/readiness probes) completed successfully...');

            setTimeout(() => {
              nodes.deploy.classList.remove('running');
              nodes.deploy.classList.add('success');
              nodes.deploy.querySelector('.node-status').textContent = 'Success';
              log('[Helm] Kubernetes rollout sync completed. Old pods terminated safely. [1.0s]');
              log('[Pipeline] SUCCESS: Sutter-Health service deployed to AWS EKS cluster!');
              log('[Pipeline] Finished Build Loop. Deployment complete.');

              clearInterval(timerInterval);
              pipelineInProgress = false;
              triggerBtn.disabled = false;
              triggerBtn.textContent = '🚀 Trigger Deployment Pipeline';
            }, 1000);

          }, 1500);

        }, 1200);

      }, 800);

    }, 200);
  }

  // Event Listeners
  if (triggerBtn) triggerBtn.addEventListener('click', runPipeline);
  
  const refreshBtn = document.getElementById('refresh-telemetry-btn');
  if (refreshBtn) refreshBtn.addEventListener('click', () => {
    refreshBtn.disabled = true;
    refreshBtn.textContent = '⚡ Refreshing...';
    fetchTelemetry();
    fetchAlerts();
    setTimeout(() => {
      refreshBtn.disabled = false;
      refreshBtn.textContent = '⚡ Refresh Telemetry';
    }, 1000);
  });

  const loadSpikeBtn = document.getElementById('simulate-load-btn');
  if (loadSpikeBtn) loadSpikeBtn.addEventListener('click', () => {
    // Generate CPU spikes in chart
    if (cpuChartInstance) {
      cpuChartInstance.data.datasets[0].data.shift();
      cpuChartInstance.data.datasets[0].data.push(92);
      cpuChartInstance.update();
      alert('Simulated high-CPU metric pushed! SRE telemetry alert AL-901 will flag this spike.');
    }
  });

  // Init routines
  initCharts();
  fetchTelemetry();
  fetchAlerts();

  // Polling metrics
  setInterval(fetchTelemetry, 6000);
  setInterval(fetchAlerts, 10000);
});
