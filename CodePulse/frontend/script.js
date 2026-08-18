const analyzeBtn = document.getElementById("analyzeBtn");
const githubUrl = document.getElementById("githubUrl");

const errorMessage = document.getElementById("errorMessage");
const loading = document.getElementById("loading");
const results = document.getElementById("results");

const repositoryName = document.getElementById("repositoryName");
const riskBadge = document.getElementById("riskBadge");
const probability = document.getElementById("probability");
const progressBar = document.getElementById("progressBar");

const commits = document.getElementById("commits");
const openIssues = document.getElementById("openIssues");
const contributors = document.getElementById("contributors");
const lastCommit = document.getElementById("lastCommit");

const commitFrequency = document.getElementById("commitFrequency");
const resolutionRate = document.getElementById("resolutionRate");

const insights = document.getElementById("insights");

const projectTitle = document.getElementById("projectTitle");
const projectDescription = document.getElementById("projectDescription");
const projectLanguage = document.getElementById("projectLanguage");

const healthScore = document.getElementById("healthScore");
const healthLevel = document.getElementById("healthLevel");

const stars = document.getElementById("stars");
const forks = document.getElementById("forks");
const watchers = document.getElementById("watchers");
const repoSize = document.getElementById("repoSize");

analyzeBtn.addEventListener("click", analyzeRepository);

async function analyzeRepository() {
  errorMessage.textContent = "";

  const url = githubUrl.value.trim();

  if (!url) {
    errorMessage.textContent = "Please enter a GitHub repository URL.";
    return;
  }

  /*
        Convert:

        https://github.com/syamalameka/movie-watchlist.git

        into:

        owner = syamalameka
        repo  = movie-watchlist
    */

  let cleanUrl = url.trim().replace(/\/+$/, "");

  cleanUrl = cleanUrl.replace(/\.git$/, "");

  const match = cleanUrl.match(/^https?:\/\/github\.com\/([^\/]+)\/([^\/]+)/);

  if (!match) {
    errorMessage.textContent =
      "Invalid GitHub URL. Example: https://github.com/user/repository";
    return;
  }

  const owner = match[1];
  const repo = match[2];

  console.log("Owner:", owner);
  console.log("Repository:", repo);

  // Show loading
  loading.classList.remove("hidden");
  results.classList.add("hidden");

  analyzeBtn.disabled = true;
  analyzeBtn.innerHTML = "Analyzing...";

  try {
    const response = await fetch("/analyze", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        owner: owner,
        repo: repo,
      }),
    });

    const data = await response.json();

    console.log("API Response:", data);

    if (!response.ok) {
      throw new Error(data.error || "Repository analysis failed.");
    }

    /*
        =========================
        REPOSITORY INFORMATION
        =========================
        */

    repositoryName.textContent = data.repository;

    projectTitle.textContent = data.github_data.full_name;

    projectDescription.textContent =
      data.github_data.description || "No repository description available.";

    projectLanguage.textContent = data.github_data.language || "Unknown";

    /*
        =========================
        ML PREDICTION
        =========================
        */

    const risk = data.prediction.risk;

    const riskProbability = Number(data.prediction.probability);

    /* =========================
   ML RISK GAUGE
========================= */

    probability.textContent = riskProbability + "%";

    const gaugeProgress = document.getElementById("gaugeProgress");

    const gaugeRiskLabel = document.getElementById("gaugeRiskLabel");

    if (gaugeProgress) {
      const circumference = 2 * Math.PI * 88;

      const offset = circumference - (riskProbability / 100) * circumference;

      gaugeProgress.style.strokeDashoffset = offset;

      if (risk.toUpperCase().includes("LOW")) {
        gaugeProgress.style.stroke = "#22c55e";
      } else if (risk.toUpperCase().includes("MEDIUM")) {
        gaugeProgress.style.stroke = "#eab308";
      } else {
        gaugeProgress.style.stroke = "#ef4444";
      }
    }

    if (gaugeRiskLabel) {
      gaugeRiskLabel.textContent = risk;
    }

    /* Existing top risk badge */

    riskBadge.textContent = risk;

    /* Existing progress bar */

    if (progressBar) {
      progressBar.style.width = riskProbability + "%";
    }

    /*
        =========================
        HEALTH SCORE
        =========================
        */

    healthScore.textContent = data.features.health_score;

    healthLevel.textContent = data.features.risk_level;

    /*
        =========================
        GITHUB STATISTICS
        =========================
        */

    commits.textContent = data.github_data.commits;

    openIssues.textContent = data.github_data.open_issues;

    contributors.textContent = data.github_data.contributors;

    lastCommit.textContent = data.github_data.days_since_last_commit;

    /*
        =========================
        REPOSITORY METRICS
        =========================
        */

    stars.textContent = Number(data.github_data.stars).toLocaleString();

    forks.textContent = Number(data.github_data.forks).toLocaleString();

    watchers.textContent = Number(data.github_data.watchers).toLocaleString();

    repoSize.textContent =
      (Number(data.github_data.size) / 1024).toFixed(1) + " MB";

    /*
        =========================
        ML FEATURES
        =========================
        */

    commitFrequency.textContent = Number(
      data.features.commit_frequency,
    ).toFixed(2);

    resolutionRate.textContent =
      (Number(data.features.issue_resolution_rate) * 100).toFixed(2) + "%";

    /*
        =========================
        WHY PREDICTION
        =========================
        */

    insights.innerHTML = "";

    const openIssueCount = Number(data.github_data.open_issues);

    const resolution = Number(data.features.issue_resolution_rate);

    const contributorCount = Number(data.github_data.contributors);

    const daysSinceCommit = Number(data.github_data.days_since_last_commit);

    if (openIssueCount > 500) {
      insights.innerHTML += `
                <div class="insight warning">
                    <div class="insight-icon">⚠</div>
                    <span>
                        High number of open issues may indicate
                        unresolved project problems.
                    </span>
                </div>
            `;
    } else {
      insights.innerHTML += `
                <div class="insight good">
                    <div class="insight-icon">✓</div>
                    <span>
                        The repository has a manageable number
                        of open issues.
                    </span>
                </div>
            `;
    }

    if (resolution < 0.3) {
      insights.innerHTML += `
                <div class="insight warning">
                    <div class="insight-icon">⚠</div>
                    <span>
                        Issue resolution rate is low,
                        suggesting slower issue closure.
                    </span>
                </div>
            `;
    } else {
      insights.innerHTML += `
                <div class="insight good">
                    <div class="insight-icon">✓</div>
                    <span>
                        Issues are being resolved at a
                        reasonable rate.
                    </span>
                </div>
            `;
    }

    if (contributorCount < 3) {
      insights.innerHTML += `
                <div class="insight warning">
                    <div class="insight-icon">⚠</div>
                    <span>
                        Low contributor count may indicate
                        limited development activity.
                    </span>
                </div>
            `;
    } else {
      insights.innerHTML += `
                <div class="insight good">
                    <div class="insight-icon">✓</div>
                    <span>
                        Multiple contributors are involved
                        in the repository.
                    </span>
                </div>
            `;
    }

    if (daysSinceCommit > 30) {
      insights.innerHTML += `
                <div class="insight warning">
                    <div class="insight-icon">⚠</div>
                    <span>
                        No recent commits detected;
                        development activity may be slowing.
                    </span>
                </div>
            `;
    } else {
      insights.innerHTML += `
                <div class="insight good">
                    <div class="insight-icon">✓</div>
                    <span>
                        Recent commit activity was detected.
                    </span>
                </div>
            `;
    }

    /*
        =========================
        SHOW RESULTS
        =========================
        */

    results.classList.remove("hidden");

    results.scrollIntoView({
      behavior: "smooth",
    });
  } catch (error) {
    console.error("CodePulse Error:", error);

    errorMessage.textContent = error.message;
  } finally {
    loading.classList.add("hidden");

    analyzeBtn.disabled = false;

    analyzeBtn.innerHTML = "Analyze Repository <span>→</span>";
  }
}
/* =====================================================
   SPIDER WEB / NEURAL NETWORK BACKGROUND
   ===================================================== */

const spiderCanvas = document.getElementById("spiderCanvas");

const spiderCtx = spiderCanvas.getContext("2d");

let spiderNodes = [];

let mouse = {
  x: window.innerWidth / 2,
  y: window.innerHeight / 2,
};

function resizeSpiderCanvas() {
  spiderCanvas.width = window.innerWidth;

  spiderCanvas.height = window.innerHeight;

  createSpiderNodes();
}

function createSpiderNodes() {
  spiderNodes = [];

  const count = Math.min(220, Math.floor(window.innerWidth / 7));

  for (let i = 0; i < count; i++) {
    spiderNodes.push({
      x: Math.random() * spiderCanvas.width,

      y: Math.random() * spiderCanvas.height,

      vx: (Math.random() - 0.5) * 0.35,

      vy: (Math.random() - 0.5) * 0.35,

      radius: Math.random() * 1.8 + 0.7,
    });
  }
}

window.addEventListener("resize", resizeSpiderCanvas);

window.addEventListener("mousemove", function (event) {
  mouse.x = event.clientX;
  mouse.y = event.clientY;
});

function animateSpiderWeb() {
  spiderCtx.clearRect(0, 0, spiderCanvas.width, spiderCanvas.height);

  /*
       Move nodes
    */

  spiderNodes.forEach((node) => {
    node.x += node.vx;
    node.y += node.vy;

    if (node.x < 0 || node.x > spiderCanvas.width) {
      node.vx *= -1;
    }

    if (node.y < 0 || node.y > spiderCanvas.height) {
      node.vy *= -1;
    }
  });

  /*
       Draw connections
    */

  for (let i = 0; i < spiderNodes.length; i++) {
    const a = spiderNodes[i];

    for (let j = i + 1; j < spiderNodes.length; j++) {
      const b = spiderNodes[j];

      const dx = a.x - b.x;

      const dy = a.y - b.y;

      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < 210) {
        const opacity = (1 - distance / 210) * 0.55;

        spiderCtx.beginPath();

        spiderCtx.moveTo(a.x, a.y);

        spiderCtx.lineTo(b.x, b.y);

        spiderCtx.strokeStyle = `rgba(99,102,241,${opacity})`;

        spiderCtx.lineWidth = 0.7;

        spiderCtx.stroke();
      }
    }
  }

  /*
       Mouse connections
    */

  spiderNodes.forEach((node) => {
    const dx = node.x - mouse.x;

    const dy = node.y - mouse.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 300) {
      const opacity = (1 - distance / 300) * 0.65;

      spiderCtx.beginPath();

      spiderCtx.moveTo(node.x, node.y);

      spiderCtx.lineTo(mouse.x, mouse.y);

      spiderCtx.strokeStyle = `rgba(34,211,238,${opacity})`;

      spiderCtx.lineWidth = 1;

      spiderCtx.shadowBlur = 8;

      spiderCtx.shadowColor = "rgba(34,211,238,0.5)";

      spiderCtx.stroke();

      spiderCtx.shadowBlur = 0;
    }
  });

  /*
       Draw glowing nodes
    */

  spiderNodes.forEach((node) => {
    const dx = node.x - mouse.x;

    const dy = node.y - mouse.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    let glow = distance < 300 ? 20 : 9;

    spiderCtx.beginPath();

    spiderCtx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);

    spiderCtx.fillStyle =
      distance < 300 ? "rgba(34,211,238,0.9)" : "rgba(129,140,248,0.55)";

    spiderCtx.shadowBlur = glow;

    spiderCtx.shadowColor = distance < 180 ? "#22d3ee" : "#818cf8";

    spiderCtx.fill();

    spiderCtx.shadowBlur = 0;
  });

  requestAnimationFrame(animateSpiderWeb);
}

resizeSpiderCanvas();

animateSpiderWeb();
