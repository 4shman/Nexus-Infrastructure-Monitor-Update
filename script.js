document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initTrafficChart();
  startRealTimeSimulation();
  generateInitialLogs();
});

// ==========================================
// 1. NAVIGATION & SPA LOGIC
// ==========================================
function initNavigation() {
  const menuItems = document.querySelectorAll(".menu-item");
  const pages = document.querySelectorAll(".page-section");
  const pageTitle = document.getElementById("dynamic-title");
  const pageSubtitle = document.getElementById("dynamic-subtitle");

  const pageData = {
    "page-overview": {
      title: "Infrastructure Diagnostics",
      sub: "Real-time telemetry and network optimization array.",
    },
    "page-nodes": {
      title: "Core Nodes Manager",
      sub: "Global distributed server status and routing table.",
    },
    "page-firewall": {
      title: "Security & Firewall",
      sub: "Intrusion detection system and active threat blocking.",
    },
    "page-terminal": {
      title: "Nexus Root Console",
      sub: "Direct command-line interface to core systems.",
    },
    "page-settings": {
      title: "System Configuration",
      sub: "Global environment variables and cluster behaviors.",
    },
  };

  menuItems.forEach((item) => {
    item.addEventListener("click", (e) => {
      e.preventDefault();

      // Hapus status aktif dari menu
      menuItems.forEach((m) => m.classList.remove("active"));
      item.classList.add("active");

      // Sembunyikan semua halaman
      pages.forEach((p) => {
        p.classList.remove("active");
        p.classList.add("hidden");
      });

      // Tampilkan halaman target
      const targetId = item.getAttribute("data-target");
      const targetPage = document.getElementById(targetId);
      targetPage.classList.remove("hidden");

      // Sedikit delay agar animasi CSS berjalan mulus
      setTimeout(() => {
        targetPage.classList.add("active");
      }, 10);

      // Update Header Text
      pageTitle.innerText = pageData[targetId].title;
      pageSubtitle.innerText = pageData[targetId].sub;

      // Fokus otomatis saat buka terminal
      if (targetId === "page-terminal") {
        document.getElementById("terminal-input").focus();
      }
    });
  });
}

// ==========================================
// 2. CHART.JS & TELEMETRY
// ==========================================
let trafficChart;
const maxDataPoints = 15;
let timeLabels = Array(maxDataPoints).fill("");
let inboundData = Array(maxDataPoints)
  .fill(0)
  .map(() => Math.floor(Math.random() * 30) + 20);
let outboundData = Array(maxDataPoints)
  .fill(0)
  .map(() => Math.floor(Math.random() * 15) + 5);

function initTrafficChart() {
  const ctx = document.getElementById("trafficChart").getContext("2d");

  const glowIn = ctx.createLinearGradient(0, 0, 0, 250);
  glowIn.addColorStop(0, "rgba(16, 185, 129, 0.2)");
  glowIn.addColorStop(1, "rgba(16, 185, 129, 0.0)");

  const glowOut = ctx.createLinearGradient(0, 0, 0, 250);
  glowOut.addColorStop(0, "rgba(59, 130, 246, 0.2)");
  glowOut.addColorStop(1, "rgba(59, 130, 246, 0.0)");

  trafficChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: timeLabels,
      datasets: [
        {
          label: "Inbound",
          data: inboundData,
          borderColor: "#10b981",
          borderWidth: 2,
          pointRadius: 0,
          fill: true,
          backgroundColor: glowIn,
          tension: 0.4,
        },
        {
          label: "Outbound",
          data: outboundData,
          borderColor: "#3b82f6",
          borderWidth: 2,
          pointRadius: 0,
          fill: true,
          backgroundColor: glowOut,
          tension: 0.4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { display: false },
        y: {
          grid: { color: "rgba(255, 255, 255, 0.03)" },
          ticks: { color: "#64748b", font: { family: "Inter", size: 11 } },
        },
      },
    },
  });
}

function startRealTimeSimulation() {
  setInterval(() => {
    // Update CPU & RAM
    const cpuVal = Math.floor(Math.random() * 25) + 30;
    document.getElementById("cpu-val").innerText = `${cpuVal}%`;
    document.getElementById("cpu-bar").style.width = `${cpuVal}%`;
    document.getElementById("cpu-temp").innerText =
      `${Math.floor(cpuVal * 0.4) + 32}°C`;

    const ramUsed = (10.5 + Math.random() * 1.2).toFixed(1);
    const ramPct = ((ramUsed / 16) * 100).toFixed(1);
    document.getElementById("ram-val").innerText = `${ramPct}%`;
    document.getElementById("ram-bar").style.width = `${ramPct}%`;
    document.getElementById("ram-used").innerText = `${ramUsed} GB`;

    document.getElementById("latency-val").innerText =
      Math.floor(Math.random() * 6) + 11;

    // Update Chart
    const newIn = Math.floor(Math.random() * 25) + 30;
    const newOut = Math.floor(Math.random() * 12) + 10;
    document.getElementById("speed-in").innerText = `${newIn.toFixed(1)} Mbps`;
    document.getElementById("speed-out").innerText =
      `${newOut.toFixed(1)} Mbps`;

    inboundData.push(newIn);
    outboundData.push(newOut);
    inboundData.shift();
    outboundData.shift();
    trafficChart.update("none");

    if (Math.random() > 0.8) injectRandomLog();
  }, 1500);
}

// ==========================================
// 3. LOGS & THREAT GENERATOR
// ==========================================
const logTemplates = [
  { msg: "TCP Connection handshake finalized", type: "info" },
  { msg: "SSL Certificate cluster verified", type: "info" },
  { msg: "Minor packet fragmentation detected", type: "warning" },
  { msg: "High authentication request frequency", type: "warning" },
  { msg: "Firewall rule breach dropped [IP Blocked]", type: "danger" },
];

function generateInitialLogs() {
  for (let i = 0; i < 4; i++) injectRandomLog();
  for (let i = 0; i < 3; i++) generateThreat();
  setInterval(generateThreat, 8000);
}

function injectRandomLog() {
  const container = document.getElementById("logs-container");
  const template =
    logTemplates[Math.floor(Math.random() * logTemplates.length)];
  const timeStr = new Date().toLocaleTimeString("en-GB");

  const logItem = document.createElement("div");
  logItem.className = `log-item ${template.type}`;
  logItem.innerHTML = `<span class="log-msg">${template.msg}</span><span class="log-time">${timeStr}</span>`;

  container.insertBefore(logItem, container.firstChild);
  if (container.children.length > 20)
    container.removeChild(container.lastChild);
}

function generateThreat() {
  const threatList = document.getElementById("threat-list");
  const ips = [
    "192.168.1.45",
    "10.0.0.8",
    "172.16.2.11",
    "45.33.22.1",
    "103.44.1.9",
  ];
  const types = [
    "DDoS Pattern",
    "SQL Injection",
    "Brute Force SSH",
    "Port Scan",
  ];

  const div = document.createElement("div");
  div.className = "threat-item";
  div.innerHTML = `<div><strong>IP:</strong> ${ips[Math.floor(Math.random() * ips.length)]} <span class="text-muted">(${types[Math.floor(Math.random() * types.length)]})</span></div><div class="text-danger">BLOCKED</div>`;

  threatList.prepend(div);
  if (threatList.children.length > 5)
    threatList.removeChild(threatList.lastChild);
}

// ==========================================
// 4. TERMINAL CONSOLE LOGIC
// ==========================================
const termInput = document.getElementById("terminal-input");
const termOutput = document.getElementById("terminal-output");

termInput.addEventListener("keypress", function (e) {
  if (e.key === "Enter") {
    const cmd = this.value.trim();
    if (cmd === "") return;

    printToTerminal(`root@nexus-core:~# ${cmd}`, "#fff");
    this.value = "";

    setTimeout(() => {
      switch (cmd.toLowerCase()) {
        case "help":
          printToTerminal(
            "Available cmds: help, clear, ping, status, whoami",
            "#0f0",
          );
          break;
        case "clear":
          termOutput.innerHTML = "";
          break;
        case "ping":
          printToTerminal("PONG! Network latency is optimal (12ms).", "#0f0");
          break;
        case "status":
          printToTerminal(
            "System running normally. All nodes connected.",
            "#10b981",
          );
          break;
        case "whoami":
          printToTerminal("root (Superuser Access Granted)", "#f59e0b");
          break;
        default:
          printToTerminal(`bash: ${cmd}: command not found`, "#ef4444");
      }
      termOutput.scrollTop = termOutput.scrollHeight;
    }, 300);
  }
});

function printToTerminal(text, color) {
  const div = document.createElement("div");
  div.textContent = text;
  div.style.color = color;
  termOutput.appendChild(div);
}
