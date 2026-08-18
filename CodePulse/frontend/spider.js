const canvas = document.getElementById("spiderCanvas");

if (canvas) {
  const ctx = canvas.getContext("2d");

  let nodes = [];

  const mouse = {
    x: -1000,
    y: -1000,
  };

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    nodes = [];

    const count = window.innerWidth < 700 ? 45 : 90;

    for (let i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,

        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,

        r: Math.random() * 2 + 1,
      });
    }
  }

  window.addEventListener("resize", resize);

  window.addEventListener("mousemove", function (e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener("mouseleave", function () {
    mouse.x = -1000;
    mouse.y = -1000;
  });

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    /* Move nodes */

    nodes.forEach((node) => {
      node.x += node.vx;
      node.y += node.vy;

      if (node.x <= 0 || node.x >= canvas.width) {
        node.vx *= -1;
      }

      if (node.y <= 0 || node.y >= canvas.height) {
        node.vy *= -1;
      }
    });

    /* Connections between nodes */

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];

        const dx = a.x - b.x;
        const dy = a.y - b.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 150) {
          const opacity = (1 - distance / 150) * 0.35;

          ctx.beginPath();

          ctx.moveTo(a.x, a.y);

          ctx.lineTo(b.x, b.y);

          ctx.strokeStyle = `rgba(99,102,241,${opacity})`;

          ctx.lineWidth = 0.8;

          ctx.stroke();
        }
      }
    }

    /* Connections to cursor */

    nodes.forEach((node) => {
      const dx = node.x - mouse.x;
      const dy = node.y - mouse.y;

      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < 220) {
        const opacity = (1 - distance / 220) * 0.8;

        ctx.beginPath();

        ctx.moveTo(node.x, node.y);

        ctx.lineTo(mouse.x, mouse.y);

        ctx.strokeStyle = `rgba(34,211,238,${opacity})`;

        ctx.lineWidth = 1;

        ctx.shadowBlur = 10;

        ctx.shadowColor = "#22d3ee";

        ctx.stroke();

        ctx.shadowBlur = 0;
      }
    });

    /* Glowing points */

    nodes.forEach((node) => {
      const dx = node.x - mouse.x;
      const dy = node.y - mouse.y;

      const distance = Math.sqrt(dx * dx + dy * dy);

      ctx.beginPath();

      ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);

      if (distance < 220) {
        ctx.fillStyle = "#22d3ee";

        ctx.shadowBlur = 15;

        ctx.shadowColor = "#22d3ee";
      } else {
        ctx.fillStyle = "rgba(129,140,248,0.65)";

        ctx.shadowBlur = 7;

        ctx.shadowColor = "#6366f1";
      }

      ctx.fill();

      ctx.shadowBlur = 0;
    });

    requestAnimationFrame(draw);
  }

  resize();

  draw();
}
