document.addEventListener("DOMContentLoaded", () => {
  
  // ==========================================================================
  // PAGE LOADER INITIALIZATION & GSAP ENTRANCE ANIMATIONS
  // ==========================================================================
  const loader = document.getElementById("loader");
  document.body.classList.add("no-scroll");

  // Register GSAP ScrollTrigger
  gsap.registerPlugin(ScrollTrigger);

  window.addEventListener("load", () => {
    // Smooth GSAP transition for loader fade out
    gsap.to("#loader", {
      opacity: 0,
      duration: 0.8,
      ease: "power2.out",
      onComplete: () => {
        loader.style.visibility = "hidden";
        document.body.classList.remove("no-scroll");
        
        // Trigger Hero entrance animations
        animateHeroEntrance();
        
        // Trigger terminal typing after loader finishes
        startTerminalAnimation();
      }
    });
  });

  const animateHeroEntrance = () => {
    const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
    tl.fromTo(".hero-badge", { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.8 }, 0.2)
      .fromTo(".hero-headline", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1 }, "-=0.6")
      .fromTo(".hero-name", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8 }, "-=0.8")
      .fromTo(".hero-subtext", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8 }, "-=0.8")
      .fromTo(".hero-ctas .btn", { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.6, stagger: 0.1 }, "-=0.6")
      .fromTo(".trust-title, .trust-tag", { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.05 }, "-=0.5")
      .fromTo(".hero-visual", { opacity: 0, scale: 0.95 }, { opacity: 1, scale: 1, duration: 1.2 }, "-=1");
  };

  // ==========================================================================
  // THEME MANAGEMENT (DARK / LIGHT / SYSTEM)
  // ==========================================================================
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const themeMenu = document.getElementById("themeMenu");
  const themeItems = document.querySelectorAll(".theme-menu-item");

  // Get saved preference or fallback to system preference
  const getPreferredTheme = () => {
    const saved = localStorage.getItem("theme");
    if (saved) return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  };

  const setTheme = (theme) => {
    let activeTheme = theme;
    if (theme === "system") {
      activeTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    document.documentElement.setAttribute("data-theme", activeTheme);
    localStorage.setItem("theme", theme);
    
    // Update menu UI active states
    themeItems.forEach(item => {
      if (item.getAttribute("data-theme-val") === theme) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });
  };

  // Initialize Theme
  setTheme(localStorage.getItem("theme") || "system");

  // Listen to system changes if set to system
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (localStorage.getItem("theme") === "system") {
      setTheme("system");
    }
  });

  // Theme Dropdown Toggle
  themeToggleBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    themeMenu.classList.toggle("show");
  });

  themeItems.forEach(item => {
    item.addEventListener("click", () => {
      const themeVal = item.getAttribute("data-theme-val");
      setTheme(themeVal);
      themeMenu.classList.remove("show");
    });
  });

  // Hide theme menu on click outside
  document.addEventListener("click", () => {
    themeMenu.classList.remove("show");
  });


  // ==========================================================================
  // MOBILE MENU INTERACTION
  // ==========================================================================
  const mobileNavToggle = document.getElementById("mobileNavToggle");
  const mobileNavMenu = document.getElementById("mobileNavMenu");
  const mobileLinks = document.querySelectorAll(".mobile-link");

  mobileNavToggle.addEventListener("click", () => {
    mobileNavToggle.classList.toggle("active");
    mobileNavMenu.classList.toggle("active");
    document.body.classList.toggle("no-scroll");
  });

  mobileLinks.forEach(link => {
    link.addEventListener("click", () => {
      mobileNavToggle.classList.remove("active");
      mobileNavMenu.classList.remove("active");
      document.body.classList.remove("no-scroll");
    });
  });


  // ==========================================================================
  // SCROLL-SPY, ACTIVE LINKS & SCROLL PROGRESS INDICATOR
  // ==========================================================================
  const sections = document.querySelectorAll("section");
  const navLinks = document.querySelectorAll(".nav-link");
  const scrollProgress = document.getElementById("scrollProgress");

  const handleScroll = () => {
    // 1. Scroll Progress
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (winScroll / height) * 100;
    scrollProgress.style.width = scrolled + "%";

    // 2. Active Section Highlight
    let currentSection = "";
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120;
      if (winScroll >= sectionTop) {
        currentSection = section.getAttribute("id");
      }
    });

    navLinks.forEach(link => {
      link.classList.remove("active");
      if (link.getAttribute("href") === `#${currentSection}`) {
        link.classList.add("active");
      }
    });
  };

  window.addEventListener("scroll", handleScroll);


  // ==========================================================================
  // REVEAL-ON-SCROLL & STATS COUNTING (GSAP + SCROLLTRIGGER)
  // ==========================================================================
  const revealItems = document.querySelectorAll(".reveal-in");
  const statsSection = document.querySelector(".edu-achieve-section");
  let statsTriggered = false;

  const startCounters = () => {
    const counters = document.querySelectorAll(".stat-num");
    counters.forEach(counter => {
      const target = parseInt(counter.getAttribute("data-target"), 10);
      const duration = 2000; // 2 seconds
      const increment = target / (duration / 16); // ~60fps
      let currentVal = 0;

      const updateCounter = () => {
        currentVal += increment;
        if (currentVal < target) {
          counter.textContent = Math.floor(currentVal);
          requestAnimationFrame(updateCounter);
        } else {
          counter.textContent = target;
        }
      };
      updateCounter();
    });
  };

  // GSAP ScrollTrigger reveals
  revealItems.forEach(item => {
    // Avoid double-animating elements that GSAP will target in the Hero entrance
    if (item.closest("#hero")) return;

    gsap.fromTo(item, 
      { opacity: 0, y: 35 },
      {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: "power4.out",
        scrollTrigger: {
          trigger: item,
          start: "top 88%",
          toggleActions: "play none none none"
        }
      }
    );
  });

  // GSAP Trigger for achievements counters
  if (statsSection) {
    ScrollTrigger.create({
      trigger: statsSection,
      start: "top 80%",
      onEnter: () => {
        if (!statsTriggered) {
          startCounters();
          statsTriggered = true;
        }
      }
    });
  }


  // ==========================================================================
  // INTERACTIVE CANVAS (HERO VECTOR PARTICLE NETWORK)
  // ==========================================================================
  const canvas = document.getElementById("heroCanvas");
  const ctx = canvas.getContext("2d");
  let particles = [];
  let animationFrameId;

  // Handle Resize
  const resizeCanvas = () => {
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
  };
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  // Particle Settings
  const particleCount = 45;
  const maxDistance = 90;
  const mouse = { x: null, y: null, radius: 100 };

  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.vx = (Math.random() - 0.5) * 0.8;
      this.vy = (Math.random() - 0.5) * 0.8;
      this.radius = Math.random() * 2 + 1.5;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      // Bound collisions
      if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
      if (this.y < 0 || this.y > canvas.height) this.vy *= -1;

      // Mouse interactive push/pull
      if (mouse.x && mouse.y) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          this.x -= (dx / dist) * force * 1.5;
          this.y -= (dy / dist) * force * 1.5;
        }
      }
    }

    draw() {
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      ctx.fillStyle = isDark ? "rgba(255, 94, 126, 0.6)" : "rgba(216, 27, 67, 0.6)";
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Create initial particles
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  // Render Loop
  const animateCanvas = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";

    particles.forEach((p, idx) => {
      p.update();
      p.draw();

      // Connect lines
      for (let j = idx + 1; j < particles.length; j++) {
        const other = particles[j];
        const dist = Math.hypot(p.x - other.x, p.y - other.y);
        if (dist < maxDistance) {
          const alpha = (maxDistance - dist) / maxDistance * 0.25;
          ctx.strokeStyle = isDark ? `rgba(255, 94, 126, ${alpha})` : `rgba(216, 27, 67, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(other.x, other.y);
          ctx.stroke();
        }
      }
    });

    animationFrameId = requestAnimationFrame(animateCanvas);
  };
  animateCanvas();

  // Mouse move listener
  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  canvas.addEventListener("mouseleave", () => {
    mouse.x = null;
    mouse.y = null;
  });


  // ==========================================================================
  // TERMINAL TYPEWRITER SIMULATION
  // ==========================================================================
  const terminalLines = [
    { type: "cmd", elementIndex: 0, text: "whoami" },
    { type: "cmd", elementIndex: 1, text: "cat core_skills.json" },
    { type: "cmd", elementIndex: 2, text: "uptime" }
  ];

  function startTerminalAnimation() {
    const typedElements = document.querySelectorAll(".typed-command");
    const terminalBody = document.getElementById("terminalBody");
    const inputLine = document.querySelector(".input-line");
    
    // Clear initial content of command headers to type them
    typedElements.forEach(el => el.textContent = "");
    
    let lineIdx = 0;

    function typeLine() {
      if (lineIdx >= terminalLines.length) {
        // All typed, show static blinking cursor on bottom prompt
        inputLine.style.display = "block";
        return;
      }

      const current = terminalLines[lineIdx];
      const targetEl = typedElements[current.elementIndex];
      let charIdx = 0;
      
      // Temporarily hide following outputs until typed
      let nextSibling = targetEl.parentElement.nextElementSibling;
      if (nextSibling && nextSibling.classList.contains("terminal-output")) {
        nextSibling.style.opacity = "0";
      }

      function typeChar() {
        if (charIdx < current.text.length) {
          targetEl.textContent += current.text.charAt(charIdx);
          charIdx++;
          setTimeout(typeChar, 80);
        } else {
          // Finished typing line, reveal corresponding output with minor delay
          setTimeout(() => {
            if (nextSibling && nextSibling.classList.contains("terminal-output")) {
              nextSibling.style.opacity = "1";
              nextSibling.style.transition = "opacity 0.5s ease-out";
            }
            lineIdx++;
            setTimeout(typeLine, 400); // delay before typing next command
          }, 200);
        }
      }

      typeChar();
    }

    typeLine();
  }


  // ==========================================================================
  // COMMAND PALETTE ENGINE (CMD + K / CTRL + K)
  // ==========================================================================
  const cmdPalette = document.getElementById("cmdPalette");
  const cmdSearchInput = document.getElementById("cmdSearchInput");
  const cmdPaletteList = document.getElementById("cmdPaletteList");
  const cmdKTrigger = document.getElementById("cmdKTrigger");
  const cmdCloseBtn = document.getElementById("cmdCloseBtn");
  
  let cmdItems = [];
  let selectedIdx = 0;

  const updateSelectedCommand = () => {
    cmdItems = Array.from(cmdPaletteList.querySelectorAll(".cmd-item:not([style*='display: none'])"));
    cmdPaletteList.querySelectorAll(".cmd-item").forEach(item => item.classList.remove("selected"));
    
    if (cmdItems.length > 0) {
      if (selectedIdx >= cmdItems.length) selectedIdx = cmdItems.length - 1;
      if (selectedIdx < 0) selectedIdx = 0;
      cmdItems[selectedIdx].classList.add("selected");
      cmdItems[selectedIdx].scrollIntoView({ block: "nearest" });
    }
  };

  const openPalette = () => {
    cmdPalette.classList.add("open");
    document.body.classList.add("no-scroll");
    
    // Scale and fade in command modal using GSAP
    gsap.fromTo(".cmd-palette-modal", 
      { scale: 0.95, y: -20, opacity: 0 },
      { scale: 1, y: 0, opacity: 1, duration: 0.4, ease: "power4.out" }
    );

    setTimeout(() => cmdSearchInput.focus(), 100);
    selectedIdx = 0;
    cmdSearchInput.value = "";
    filterCommands("");
  };

  const closePalette = () => {
    gsap.to(".cmd-palette-modal", {
      scale: 0.95,
      y: -20,
      opacity: 0,
      duration: 0.35,
      ease: "power3.inOut",
      onComplete: () => {
        cmdPalette.classList.remove("open");
        document.body.classList.remove("no-scroll");
      }
    });
  };

  const executeCommand = (element) => {
    const action = element.getAttribute("data-action");
    const target = element.getAttribute("data-target");
    const themeVal = element.getAttribute("data-theme-val");

    closePalette();

    if (action === "scroll-to" && target) {
      const dest = document.querySelector(target);
      if (dest) {
        window.scrollTo({
          top: dest.offsetTop - 80,
          behavior: "smooth"
        });
      }
    } else if (action === "toggle-theme" && themeVal) {
      setTheme(themeVal);
    } else if (action === "download-resume") {
      // Simulate Resume trigger
      const anchor = document.createElement("a");
      anchor.href = "Cv.md";
      anchor.download = "Akanksha_Pandey_Resume.md";
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
    }
  };

  const filterCommands = (query) => {
    const items = cmdPaletteList.querySelectorAll(".cmd-item");
    const q = query.toLowerCase().trim();
    let visibleCount = 0;

    items.forEach(item => {
      const text = item.querySelector("span").textContent.toLowerCase();
      if (text.includes(q)) {
        item.style.display = "flex";
        visibleCount++;
      } else {
        item.style.display = "none";
      }
    });

    selectedIdx = 0;
    updateSelectedCommand();
  };

  // Keyboard shortcut listeners (Cmd+K / Ctrl+K)
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdPalette.classList.contains("open")) {
        closePalette();
      } else {
        openPalette();
      }
    }
    
    // Quick Section Shortcuts (G + Key) when palette is open or globally
    if (cmdPalette.classList.contains("open")) {
      if (e.key === "Escape") {
        closePalette();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        selectedIdx++;
        updateSelectedCommand();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        selectedIdx--;
        updateSelectedCommand();
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (cmdItems[selectedIdx]) {
          executeCommand(cmdItems[selectedIdx]);
        }
      }
    }
  });

  // Search input typing listener
  cmdSearchInput.addEventListener("input", (e) => {
    filterCommands(e.target.value);
  });

  // Palette buttons listeners
  cmdKTrigger.addEventListener("click", openPalette);
  cmdCloseBtn.addEventListener("click", closePalette);
  
  cmdPalette.addEventListener("click", (e) => {
    if (e.target === cmdPalette) {
      closePalette();
    }
  });

  cmdPaletteList.addEventListener("click", (e) => {
    const item = e.target.closest(".cmd-item");
    if (item) {
      executeCommand(item);
    }
  });


  // ==========================================================================
  // FORM HANDLING & VALIDATION
  // ==========================================================================
  const contactForm = document.getElementById("contactForm");
  const formStatusAlert = document.getElementById("formStatusAlert");

  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    
    const submitBtn = contactForm.querySelector(".form-submit-btn");
    const originalText = submitBtn.innerHTML;

    // Loading State
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span>Sending...</span> <svg class="sim-sun-anim" viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2.5" fill="none"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a10 10 0 0 1 10 10"></path></svg>`;

    // Simulate API Post request
    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;

      // Reset form on success
      contactForm.reset();
      
      formStatusAlert.textContent = "Message sent successfully! I'll get back to you shortly.";
      formStatusAlert.className = "form-status-alert success";
      
      // Clear alert after 5 seconds
      setTimeout(() => {
        formStatusAlert.style.display = "none";
      }, 5000);
    }, 1500);
  });

});
