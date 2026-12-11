/* ============================================================
   PANDORA'S BOX — Interactive Documentary Logic
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  initHeroParticles();
  initScrollEffects();
  initMobileMenu();
  initRevealObserver();
  initTimeline();
  initForbiddenMomentToggle();
  initQuiz();
});

/* ==================== 1. FLOATING HERO PARTICLES ==================== */
function initHeroParticles() {
  const canvas = document.getElementById('heroParticles');
  if (!canvas) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const ctx = canvas.getContext('2d');
  let particles = [];
  let animId = null;

  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }

  function createParticles() {
    const count = Math.min(55, Math.floor((canvas.width * canvas.height) / 22000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2.2 + 0.6,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -(Math.random() * 0.45 + 0.15),
      alpha: Math.random() * 0.65 + 0.2,
      hue: Math.random() > 0.22 ? '244, 213, 123' : '168, 130, 240'
    }));
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;

      if (p.y < -10) {
        p.y = canvas.height + 10;
        p.x = Math.random() * canvas.width;
      }
      if (p.x < -10) p.x = canvas.width + 10;
      if (p.x > canvas.width + 10) p.x = -10;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.hue}, ${p.alpha})`;
      ctx.fill();
    }
    animId = requestAnimationFrame(animate);
  }

  resize();
  createParticles();
  animate();

  window.addEventListener('resize', () => {
    resize();
    createParticles();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && animId) {
      cancelAnimationFrame(animId);
      animId = null;
    } else if (!document.hidden && !animId) {
      animate();
    }
  });
}

/* ==================== 2. SCROLL BAR, HEADER & BACK-TO-TOP ==================== */
function initScrollEffects() {
  const header = document.getElementById('siteHeader');
  const progress = document.getElementById('scrollProgress');
  const backToTop = document.getElementById('backToTop');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const trackedSections = navLinks
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  function updateOnScroll() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;

    if (progress) progress.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    if (header) header.classList.toggle('scrolled', scrollY > 40);
    if (backToTop) backToTop.classList.toggle('visible', scrollY > 420);

    // Highlight active section link
    let currentId = '';
    for (const sec of trackedSections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= 160 && rect.bottom >= 160) {
        currentId = `#${sec.id}`;
        break;
      }
    }
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === currentId);
    });
  }

  window.addEventListener('scroll', updateOnScroll, { passive: true });
  updateOnScroll();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

/* ==================== 3. MOBILE MENU ==================== */
function initMobileMenu() {
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('mainNav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ==================== 4. SCROLL REVEAL OBSERVER ==================== */
function initRevealObserver() {
  const elements = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    elements.forEach(el => el.classList.add('in-view'));
    return;
  }

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  elements.forEach(el => observer.observe(el));
}

/* ==================== 5. INTERACTIVE STORY TIMELINE ==================== */
function initTimeline() {
  const stages = [
    {
      tag: 'STAGE I OF V • MOUNT OLYMPUS',
      title: 'Prometheus Defies Zeus',
      desc: 'Prometheus steals sacred fire for humanity, helping mortals survive and build civilization—but sparking Zeus’s plan to send a fateful test to Earth.',
      img: 'assets/images/zeus_statue.jpg',
      alt: 'Marble bust of Zeus',
      href: '#beginning'
    },
    {
      tag: 'STAGE II OF V • THE CREATION',
      title: 'Pandora, the "All-Gifted"',
      desc: 'Hephaestus shapes the first mortal woman from clay and water. Athena, Aphrodite, and Hermes bestow beauty, skill, speech, and an unstoppable curiosity.',
      img: 'assets/images/athena_louvre.jpg',
      alt: 'Statue of Athena at the Louvre',
      href: '#pandora'
    },
    {
      tag: 'STAGE III OF V • THE WARNING',
      title: 'The Sealed Pithos Arrives',
      desc: 'In Epimetheus’s home stands a sealed ceramic jar—later translated as a "box"—with one strict command from Zeus: never open the lid.',
      img: 'assets/images/pithos_louvre.jpg',
      alt: 'Ancient Greek ceramic pithos',
      href: '#box'
    },
    {
      tag: 'STAGE IV OF V • THE TURNING POINT',
      title: 'Curiosity Opens the Lid',
      desc: 'Unable to resist taking "just one tiny peek," Pandora lifts the cover. Instantly, war, disease, jealousy, greed, sorrow, and fear escape into the world.',
      img: 'assets/images/rossetti_pandora.jpg',
      alt: 'Pandora by Dante Gabriel Rossetti',
      href: '#evils'
    },
    {
      tag: 'STAGE V OF V • LIGHT IN DARKNESS',
      title: 'Elpis (Hope) Remains Inside',
      desc: 'Pandora slams the lid shut just in time to trap Hope inside the vessel—preserving humanity’s courage to endure and rebuild through every dark age.',
      img: 'assets/images/watts_hope.jpg',
      alt: 'Hope by George Frederic Watts',
      href: '#hope'
    }
  ];

  let currentIndex = 0;
  const nodes = Array.from(document.querySelectorAll('.timeline-node'));
  const imgEl = document.getElementById('timelineImg');
  const tagEl = document.getElementById('timelineTag');
  const titleEl = document.getElementById('timelineTitle');
  const descEl = document.getElementById('timelineDesc');
  const jumpEl = document.getElementById('timelineJump');
  const prevBtn = document.getElementById('timelinePrev');
  const nextBtn = document.getElementById('timelineNext');

  if (!nodes.length || !imgEl) return;

  function renderStage(idx) {
    currentIndex = (idx + stages.length) % stages.length;
    const s = stages[currentIndex];
    nodes.forEach((n, i) => {
      const active = i === currentIndex;
      n.classList.toggle('active', active);
      n.setAttribute('aria-selected', String(active));
    });
    tagEl.textContent = s.tag;
    titleEl.textContent = s.title;
    descEl.textContent = s.desc;
    imgEl.src = s.img;
    imgEl.alt = s.alt;
    jumpEl.setAttribute('href', s.href);
  }

  nodes.forEach((node, idx) => {
    node.addEventListener('click', () => renderStage(idx));
  });
  prevBtn.addEventListener('click', () => renderStage(currentIndex - 1));
  nextBtn.addEventListener('click', () => renderStage(currentIndex + 1));
}

/* ==================== 6. FORBIDDEN MOMENT INTERACTIVE SEAL ==================== */
function initForbiddenMomentToggle() {
  const btn = document.getElementById('peekButton');
  const label = document.getElementById('peekBtnLabel');
  const narration = document.getElementById('peekNarration');
  const visual = document.getElementById('momentVisual');
  if (!btn || !visual) return;

  let opened = false;
  btn.addEventListener('click', () => {
    opened = !opened;
    visual.classList.toggle('sealed-broken', opened);
    if (opened) {
      label.textContent = 'Close the Lid';
      narration.textContent = 'A freezing wind rushes upward—shadows swirl out before Pandora can shut the seal!';
    } else {
      label.textContent = 'Experience the Moment: Lift the Seal';
      narration.textContent = 'Click to simulate the dramatic moment the seal broke.';
    }
  });
}

/* ==================== 7. INTERACTIVE 5-QUESTION ENGLISH QUIZ ==================== */
function initQuiz() {
  const questions = [
    {
      question: '1. What does the Greek name "Pandora" literally mean?',
      options: [
        'Keeper of Lightning',
        'All-Gifted (having every gift)',
        'Daughter of the Sea',
        'Silent Messenger'
      ],
      answer: 1,
      explanation: 'Correct! "Pan" means "all" and "doron" means "gift"—because the Olympian gods each gave her a special trait.'
    },
    {
      question: '2. In Hesiod’s original Greek poem (~700 BCE), what kind of container did Pandora actually open?',
      options: [
        'A small golden jewelry box',
        'A wooden treasure chest',
        'A large clay storage jar (pithos)',
        'A glass bottle'
      ],
      answer: 2,
      explanation: 'In ancient Greece it was a "pithos" (a large clay storage jar). Erasmus translated it into Latin as "pyxis" (box) in 1508.'
    },
    {
      question: '3. Why did Zeus forbid Pandora from opening the mysterious container?',
      options: [
        'Because he knew human curiosity would tempt her to release the hidden troubles',
        'Because it was filled with melting ice',
        'Because Prometheus asked him to hide it',
        'Because it belonged to Athena’s owl'
      ],
      answer: 0,
      explanation: 'Zeus wanted to test and punish mortals after Prometheus stole fire, knowing a strict warning makes a secret hard to resist.'
    },
    {
      question: '4. What was the final spirit left inside the container in the familiar version of the myth?',
      options: [
        'Jealousy',
        'Fear',
        'Elpis (Hope)',
        'Wealth'
      ],
      answer: 2,
      explanation: 'Elpis (Hope) remained safely inside when Pandora closed the lid, offering humanity strength in dark times.'
    },
    {
      question: '5. What does the modern English expression "opening Pandora’s box" mean?',
      options: [
        'Giving someone an expensive birthday present',
        'Starting a simple action that triggers many unexpected problems',
        'Keeping a secret forever',
        'Traveling to ancient Greece'
      ],
      answer: 1,
      explanation: 'When you "open Pandora’s box" today, one small choice unleashes a chain of serious, hard-to-stop troubles.'
    }
  ];

  let currentQ = 0;
  let score = 0;
  let answered = false;

  const counterEl = document.getElementById('quizCounter');
  const progressFill = document.getElementById('quizProgressFill');
  const liveScoreEl = document.getElementById('quizLiveScore');
  const qArea = document.getElementById('quizQuestionArea');
  const qText = document.getElementById('quizQuestionText');
  const optionsEl = document.getElementById('quizOptions');
  const feedbackEl = document.getElementById('quizFeedback');
  const nextBtn = document.getElementById('quizNextBtn');
  const resultsArea = document.getElementById('quizResults');
  const rankEl = document.getElementById('resultRank');
  const scoreTextEl = document.getElementById('resultScoreText');
  const resultMsgEl = document.getElementById('resultMessage');
  const retryBtn = document.getElementById('quizRetryBtn');

  if (!qArea || !optionsEl) return;

  function renderQuestion() {
    answered = false;
    const q = questions[currentQ];
    counterEl.textContent = `Question ${currentQ + 1} of ${questions.length}`;
    progressFill.style.width = `${((currentQ + 1) / questions.length) * 100}%`;
    liveScoreEl.textContent = `Score: ${score}`;
    qText.textContent = q.question;
    feedbackEl.hidden = true;
    nextBtn.hidden = true;
    nextBtn.textContent = currentQ === questions.length - 1 ? 'See Final Score →' : 'Next Question →';

    optionsEl.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];

    q.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-option';
      btn.innerHTML = `<strong style="color:#F4D57B;">${letters[idx]}.</strong> <span>${optText}</span>`;
      btn.addEventListener('click', () => handleAnswer(idx, btn));
      optionsEl.appendChild(btn);
    });
  }

  function handleAnswer(selectedIdx, selectedBtn) {
    if (answered) return;
    answered = true;

    const q = questions[currentQ];
    const allBtns = Array.from(optionsEl.querySelectorAll('.quiz-option'));
    allBtns.forEach(b => (b.disabled = true));

    if (selectedIdx === q.answer) {
      score++;
      selectedBtn.classList.add('correct');
      feedbackEl.innerHTML = `<strong style="color:#86efac;">Correct!</strong> ${q.explanation}`;
    } else {
      selectedBtn.classList.add('wrong');
      allBtns[q.answer].classList.add('correct');
      feedbackEl.innerHTML = `<strong style="color:#fca5a5;">Not quite.</strong> ${q.explanation}`;
    }

    liveScoreEl.textContent = `Score: ${score}`;
    feedbackEl.hidden = false;
    nextBtn.hidden = false;
  }

  function showResults() {
    qArea.hidden = true;
    resultsArea.hidden = false;
    scoreTextEl.textContent = `You scored ${score} out of ${questions.length}!`;

    if (score === 5) {
      rankEl.textContent = '◆ Rank: Oracle of Athena';
      resultMsgEl.textContent = 'Outstanding! You mastered every detail of Pandora’s myth, its ancient history, and its modern English meaning.';
    } else if (score >= 3) {
      rankEl.textContent = '◆ Rank: Scholar of Olympus';
      resultMsgEl.textContent = 'Great job! You understand the core myth and its lessons well. Review any tricky details and try for 5/5!';
    } else {
      rankEl.textContent = '◆ Rank: Curious Traveler';
      resultMsgEl.textContent = 'A good start! Scroll back through the chapters above and retake the quiz to boost your score.';
    }
  }

  nextBtn.addEventListener('click', () => {
    if (currentQ < questions.length - 1) {
      currentQ++;
      renderQuestion();
    } else {
      showResults();
    }
  });

  retryBtn.addEventListener('click', () => {
    currentQ = 0;
    score = 0;
    resultsArea.hidden = true;
    qArea.hidden = false;
    renderQuestion();
  });

  renderQuestion();
}
