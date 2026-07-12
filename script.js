/* ==========================================================================
   INTERACTIVE JS - SHISHIRA'S BIRTHDAY WISHES
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // Clear any legacy prefilled local storage wishes if they exist
  localStorage.removeItem("shishira_wishes");

  // --- Global State ---
  const mouse = { x: null, y: null };
  const birthdayDate = new Date("2026-07-13T00:00:00"); // Shishira's Birthday is July 13, 2026
  let isMusicPlaying = false;
  let hasOpenedGift = false;

  // Track mouse coordinates globally
  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener("mouseout", () => {
    mouse.x = null;
    mouse.y = null;
  });

  // --- Active Nav Link Highlighting on Scroll ---
  const sections = document.querySelectorAll("section");
  const navLinks = document.querySelectorAll(".nav-link");

  window.addEventListener("scroll", () => {
    let current = "";
    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (pageYOffset >= sectionTop - 150) {
        current = section.getAttribute("id");
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove("active");
      if (link.getAttribute("href").includes(current)) {
        link.classList.add("active");
      }
    });
  });

  // ==========================================================================
  // COUNTDOWN / ELAPSED TIMER
  // ==========================================================================
  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");

  function updateTimer() {
    const now = new Date();
    const difference = birthdayDate - now; // Time remaining until birthday

    if (difference <= 0) {
      // If it's already her birthday or passed, show elapsed time since it started
      const elapsed = now - birthdayDate;
      const d = Math.floor(elapsed / (1000 * 60 * 60 * 24));
      const h = Math.floor((elapsed / (1000 * 60 * 60)) % 24);
      const m = Math.floor((elapsed / 1000 / 60) % 60);
      const s = Math.floor((elapsed / 1000) % 60);

      daysEl.textContent = String(d).padStart(2, "0");
      hoursEl.textContent = String(h).padStart(2, "0");
      minutesEl.textContent = String(m).padStart(2, "0");
      secondsEl.textContent = String(s).padStart(2, "0");

      document.querySelector(".countdown-label").textContent = "Celebration Live For 🥳";
      return;
    }

    const d = Math.floor(difference / (1000 * 60 * 60 * 24));
    const h = Math.floor((difference / (1000 * 60 * 60)) % 24);
    const m = Math.floor((difference / 1000 / 60) % 60);
    const s = Math.floor((difference / 1000) % 60);

    daysEl.textContent = String(d).padStart(2, "0");
    hoursEl.textContent = String(h).padStart(2, "0");
    minutesEl.textContent = String(m).padStart(2, "0");
    secondsEl.textContent = String(s).padStart(2, "0");
  }

  setInterval(updateTimer, 1000);
  updateTimer();





  // ==========================================================================
  // INTERACTIVE BACKGROUND CANVAS (BALLOONS & CONFETTI)
  // ==========================================================================
  const canvas = document.getElementById("balloon-canvas");
  const ctx = canvas.getContext("2d");

  let canvasWidth = (canvas.width = window.innerWidth);
  let canvasHeight = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    canvasWidth = canvas.width = window.innerWidth;
    canvasHeight = canvas.height = window.innerHeight;
  });

  // Particle Class Definitions
  class Balloon {
    constructor() {
      this.reset();
      this.y = Math.random() * canvasHeight + canvasHeight; // Start below screen
    }

    reset() {
      this.radiusX = Math.random() * 15 + 20; // Ellipse width
      this.radiusY = this.radiusX * 1.25;      // Ellipse height
      this.x = Math.random() * canvasWidth;
      this.y = canvasHeight + this.radiusY + Math.random() * 100;
      this.speedY = Math.random() * 0.8 + 0.4;
      this.swingSpeed = Math.random() * 0.02 + 0.01;
      this.swingRange = Math.random() * 30 + 15;
      this.swingAngle = Math.random() * Math.PI * 2;
      
      // Theme colors
      const colors = [
        "rgba(255, 126, 185, 0.7)", // pink
        "rgba(222, 196, 252, 0.7)", // purple
        "rgba(140, 232, 252, 0.7)", // blue
        "rgba(255, 215, 0, 0.65)"   // gold
      ];
      this.color = colors[Math.floor(Math.random() * colors.length)];
      this.targetX = this.x;
    }

    update() {
      this.y -= this.speedY;
      this.swingAngle += this.swingSpeed;
      
      // Repel from mouse cursor
      if (mouse.x !== null && mouse.y !== null) {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 120) {
          const force = (120 - distance) / 120;
          this.x += (dx / distance) * force * 5;
        }
      }

      // Base horizontal drift
      this.x += Math.sin(this.swingAngle) * 0.25;

      // Wrap-around horizontal boundaries
      if (this.x < -this.radiusX) this.x = canvasWidth + this.radiusX;
      if (this.x > canvasWidth + this.radiusX) this.x = -this.radiusX;

      // Reset when off screen top
      if (this.y < -this.radiusY * 2) {
        this.reset();
      }
    }

    draw() {
      // Draw String
      ctx.beginPath();
      ctx.moveTo(this.x, this.y + this.radiusY);
      ctx.quadraticCurveTo(
        this.x + Math.sin(this.swingAngle) * 10, 
        this.y + this.radiusY + 25, 
        this.x + Math.sin(this.swingAngle) * 2, 
        this.y + this.radiusY + 50
      );
      ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Draw Balloon Body
      ctx.beginPath();
      ctx.ellipse(this.x, this.y, this.radiusX, this.radiusY, 0, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.shadowColor = this.color;
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0; // reset

      // Highlight/Reflect Shine
      ctx.beginPath();
      ctx.ellipse(
        this.x - this.radiusX * 0.35, 
        this.y - this.radiusY * 0.35, 
        this.radiusX * 0.25, 
        this.radiusY * 0.25, 
        Math.PI / 4, 
        0, 
        Math.PI * 2
      );
      ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
      ctx.fill();

      // Tie knot at bottom
      ctx.beginPath();
      ctx.moveTo(this.x, this.y + this.radiusY);
      ctx.lineTo(this.x - 5, this.y + this.radiusY + 6);
      ctx.lineTo(this.x + 5, this.y + this.radiusY + 6);
      ctx.closePath();
      ctx.fillStyle = this.color;
      ctx.fill();
    }
  }

  class Confetti {
    constructor() {
      this.reset();
      this.y = Math.random() * canvasHeight; // distribute on start
    }

    reset() {
      this.x = Math.random() * canvasWidth;
      this.y = -20;
      this.width = Math.random() * 6 + 4;
      this.height = Math.random() * 10 + 6;
      this.rotation = Math.random() * Math.PI;
      this.rotationSpeed = Math.random() * 0.05 + 0.01;
      this.speedY = Math.random() * 1.5 + 1;
      this.speedX = Math.random() * 1.2 - 0.6;
      
      const colors = [
        "#ff7eb9", "#ffd700", "#b18cfc", "#8ce8fc", "#ffb7b2", "#b2f7ef"
      ];
      this.color = colors[Math.floor(Math.random() * colors.length)];
    }

    update() {
      this.y += this.speedY;
      this.x += this.speedX + Math.sin(this.y * 0.01) * 0.3;
      this.rotation += this.rotationSpeed;

      // Mouse repulsion for confetti
      if (mouse.x !== null && mouse.y !== null) {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 80) {
          this.x += (dx / distance) * 2;
        }
      }

      if (this.y > canvasHeight + 20) {
        this.reset();
      }
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);
      ctx.fillStyle = this.color;
      ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
      ctx.restore();
    }
  }

  // Gift Explosion Confetti Particle (Fast, fading, short-lived)
  class BlastParticle {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      const angle = Math.random() * Math.PI * 2;
      const velocity = Math.random() * 8 + 4;
      this.vx = Math.cos(angle) * velocity;
      this.vy = Math.sin(angle) * velocity - 2; // slight upward drift bias
      this.width = Math.random() * 6 + 6;
      this.height = Math.random() * 12 + 6;
      this.rotation = Math.random() * Math.PI;
      this.rotationSpeed = Math.random() * 0.15 - 0.07;
      this.color = ["#ff7eb9", "#ffd700", "#b18cfc", "#8ce8fc", "#ff4b93"][Math.floor(Math.random() * 5)];
      this.alpha = 1;
      this.gravity = 0.2;
    }

    update() {
      this.vy += this.gravity;
      this.x += this.vx;
      this.y += this.vy;
      this.rotation += this.rotationSpeed;
      this.alpha -= 0.02;
    }

    draw() {
      if (this.alpha <= 0) return;
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle = this.color;
      ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
      ctx.restore();
      ctx.globalAlpha = 1;
    }
  }

  // Populate initial floating items
  const balloons = Array.from({ length: 18 }, () => new Balloon());
  const confettiList = Array.from({ length: 45 }, () => new Confetti());
  let blastParticles = [];

  // Canvas Animation loop
  function animate() {
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    // Update & Draw Confetti
    confettiList.forEach((c) => {
      c.update();
      c.draw();
    });

    // Update & Draw Balloons
    balloons.forEach((b) => {
      b.update();
      b.draw();
    });

    // Update & Draw Blast Confetti from Box
    blastParticles = blastParticles.filter((bp) => bp.alpha > 0);
    blastParticles.forEach((bp) => {
      bp.update();
      bp.draw();
    });

    requestAnimationFrame(animate);
  }

  animate();


  // ==========================================================================
  // MUSIC CONTROLLER (AUDIO MANAGING)
  // ==========================================================================
  const musicToggle = document.getElementById("music-toggle");
  const bgMusic = document.getElementById("bg-music");

  function toggleMusic() {
    if (isMusicPlaying) {
      bgMusic.pause();
      musicToggle.classList.remove("playing");
      musicToggle.classList.add("muted");
      isMusicPlaying = false;
    } else {
      bgMusic.play()
        .then(() => {
          musicToggle.classList.add("playing");
          musicToggle.classList.remove("muted");
          isMusicPlaying = true;
        })
        .catch((err) => {
          console.log("Audio play blocked by browser autoplay rules.", err);
        });
    }
  }

  musicToggle.addEventListener("click", toggleMusic);

  // Auto-play attempt on first user interaction
  document.body.addEventListener("click", () => {
    // Only auto-trigger if they haven't explicitly set states yet
    if (!isMusicPlaying && bgMusic.paused && musicToggle.classList.contains("muted")) {
      // We don't force start to respect user preference, but we unlock audio context
    }
  }, { once: true });


  // ==========================================================================
  // VIRTUAL GIFT BOX OPENING & TYPING MESSAGE
  // ==========================================================================
  const giftTrigger = document.getElementById("gift-box-trigger");
  const letterCard = document.getElementById("birthday-letter");
  const typedMessageEl = document.getElementById("typed-message");

  const messageText = 
    "On this incredibly beautiful day, we want to remind you of how absolutely amazing, kind, and wonderful you are. You bring so much light and joy into the lives of everyone around you.\n\n" +
    "May this coming year bring you closer to all your dreams, bless you with infinite laughter, and surround you with warmth, peace, and abundance.\n\n" +
    "Thank you for being such a stellar presence in our lives. Keep shining bright like the beautiful star you are! ✨";

  function typeWriter(text, i, fnCallback) {
    if (i < text.length) {
      if (text.charAt(i) === "\n") {
        typedMessageEl.innerHTML += "<br>";
      } else {
        typedMessageEl.innerHTML += text.charAt(i);
      }
      setTimeout(() => {
        typeWriter(text, i + 1, fnCallback);
      }, 35); // typing speed
    } else if (typeof fnCallback == "function") {
      fnCallback();
    }
  }

  giftTrigger.addEventListener("click", () => {
    if (hasOpenedGift) return;
    hasOpenedGift = true;

    // 1. Trigger gift box unwrapping animations
    giftTrigger.classList.add("unwrapped");

    // 2. Trigger audio playback as celebration feedback!
    if (!isMusicPlaying) {
      toggleMusic();
    }

    // 3. Create confetti blast particles in the Canvas at coordinates of the gift box
    const rect = giftTrigger.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    for (let i = 0; i < 150; i++) {
      blastParticles.push(new BlastParticle(centerX, centerY));
    }

    // 4. Reveal the glassmorphic card with a delay
    setTimeout(() => {
      letterCard.classList.remove("hidden");
      letterCard.classList.add("revealed");
      // Scroll smoothly to revealed letter
      letterCard.scrollIntoView({ behavior: "smooth", block: "center" });

      // Start typewriter effect
      setTimeout(() => {
        typeWriter(messageText, 0, () => {
          // completed typing callback
          typedMessageEl.innerHTML += "<br><span class='stamp'>💖</span>";
        });
      }, 500);

    }, 850);
  });


  // ==========================================================================
  // GUESTBOOK / WISH WALL LOGIC
  // ==========================================================================
  const wishForm = document.getElementById("wish-form");
  const wishBoard = document.getElementById("wish-board");
  const boardCountEl = document.getElementById("board-count");

  // Load from LocalStorage (using a clean key to discard previous pre-populated wishes)
  let storedWishes = JSON.parse(localStorage.getItem("shishira_wishes_clean")) || [];

  function renderWishes() {
    wishBoard.innerHTML = "";
    storedWishes.forEach((wish) => {
      createStickyNoteElement(wish.name, wish.message, wish.color);
    });
    updateWishCount();
  }

  function updateWishCount() {
    const count = storedWishes.length;
    boardCountEl.textContent = `${count} wish${count === 1 ? "" : "es"} posted`;
  }

  function createStickyNoteElement(name, message, color) {
    const note = document.createElement("div");
    note.className = `sticky-note ${color}`;
    
    // Slight random rotation for natural bulletin board feel
    const randomRot = Math.random() * 8 - 4; // between -4 and +4 degrees
    note.style.setProperty("--sticky-rot", `${randomRot}deg`);

    note.innerHTML = `
      <div class="note-message">"${message}"</div>
      <div class="note-sender">— ${name}</div>
    `;

    wishBoard.appendChild(note);
    // Scroll board to show the newly added note
    wishBoard.scrollTop = wishBoard.scrollHeight;
  }

  // Handle form submit
  wishForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const nameInput = document.getElementById("guest-name");
    const msgInput = document.getElementById("guest-message");
    const colorInput = document.querySelector('input[name="note-color"]:checked');

    const name = nameInput.value.trim();
    const message = msgInput.value.trim();
    const color = colorInput ? colorInput.value : "pink";

    if (!name || !message) return;

    const newWish = { name, message, color };
    storedWishes.push(newWish);
    localStorage.setItem("shishira_wishes_clean", JSON.stringify(storedWishes));

    createStickyNoteElement(name, message, color);
    updateWishCount();

    // Reset inputs
    nameInput.value = "";
    msgInput.value = "";
    
    // Add subtle visual feedback of success
    const submitBtn = wishForm.querySelector(".submit-btn");
    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Wish Posted! 🎉";
    submitBtn.style.background = "linear-gradient(135deg, #2ecc71, #27ae60)";
    
    setTimeout(() => {
      submitBtn.textContent = originalText;
      submitBtn.style.background = "";
    }, 2000);
  });

  // Render initial wishes
  renderWishes();


  // ==========================================================================
  // SCROLL ENTRANCE ANIMATIONS (POLAROIDS)
  // ==========================================================================
  const scrollElements = document.querySelectorAll(".animate-scroll");

  const observerOptions = {
    root: null,
    threshold: 0.12,
    rootMargin: "0px 0px -50px 0px"
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target); // trigger animation once
      }
    });
  }, observerOptions);

  scrollElements.forEach((el) => {
    observer.observe(el);
  });
});
