/* ==========================================================================
   Portfolio Assistant Chatbot (Deferred, Accessible, Factual Knowledge Base)
   Preserves original assistant UX with updated project & career facts.
   ========================================================================== */

(function () {
  'use strict';

  const launcher = document.getElementById('chat-launcher');
  const win = document.getElementById('chat-window');
  const closeBtn = document.getElementById('chat-close-btn');
  const msgs = document.getElementById('chat-messages');
  const input = document.getElementById('chat-input');
  const sendBtn = document.getElementById('chat-send');
  const qrContainer = document.getElementById('quick-replies');

  if (!launcher || !win || !msgs || !input || !sendBtn || !qrContainer) return;

  const KB = [
    {
      keys: ['hi', 'hello', 'hey', 'hii', 'helo', 'howdy', 'sup', 'yo'],
      reply: "Hey! I'm Ankit's assistant. Ask me about his experience, projects, tech stack, resume, or how to contact him.",
      followups: ['Projects', 'Experience', 'Skills', 'Resume']
    },
    {
      keys: ['consnow', 'con snow', 'status sharing', 'live status', 'last unlock', 'step sharing'],
      reply: '<b>Consnow</b> is a live status-sharing Android app currently in Play Store testing.<br><br>It passively shares today’s steps, movement recency, and last-unlock status with close contacts using Kotlin + Jetpack Compose and a NestJS + PostgreSQL backend with JWT auth and a resilient Foreground Service sync loop.',
      links: [
        { label: 'Download APK', href: './consnow.apk', download: true },
        { label: 'Backend GitHub ↗', href: 'https://github.com/AnkitCodesHub/consnow-backend', external: true }
      ],
      followups: ['Hardest challenge?', 'Smart DND', 'Contact']
    },
    {
      keys: ['infinity interns', 'infinity', 'interns', 'devops', 'ci/cd', 'cicd', 'github actions', 'laravel', 'backdoor', 'hostile', 'recovery'],
      reply: '<b>Infinity Interns</b> is a live production Laravel/PHP/MySQL platform that Ankit recovered after a hostile handover.<br><br>He audited the server for backdoors, rotated every credential, built an automated GitHub Actions CI/CD pipeline, and continues as sole active maintainer.',
      links: [
        { label: 'Visit Live Site ↗', href: 'https://infinityinterns.com', external: true }
      ],
      followups: ['Consnow', 'Experience', 'Skills']
    },
    {
      keys: ['smart dnd', 'do not disturb', 'dnd app', 'dnd project', 'auto responder'],
      reply: '<b>Smart DND</b> is a status-driven Android auto-responder app built with Kotlin and MVVM.<br><br>Pick a status like Studying, Sleeping, Driving, or Meeting and it automatically sends custom SMS replies to incoming callers, with DND sync, Auto-Off timer, per-caller cooldown, and urgent bypass.',
      links: [
        { label: 'Download APK', href: './smartdnd.apk', download: true },
        { label: 'GitHub ↗', href: 'https://github.com/AnkitCodesHub/smartDND', external: true }
      ],
      followups: ['Consnow', 'PassOP', 'Contact']
    },
    {
      keys: ['passop', 'password manager', 'passop project'],
      reply: '<b>PassOP</b> is a full-stack password manager built with React, Node.js, Express, and MongoDB.<br><br>It features a Web Crypto password generator (<code>crypto.getRandomValues</code>) and server-side AES-256-CBC encryption using per-record 16-byte IVs in Express before storing credentials in MongoDB.',
      links: [
        { label: 'Live Demo ↗', href: 'https://passop-mongo-zrll.onrender.com', external: true },
        { label: 'GitHub ↗', href: 'https://github.com/AnkitCodesHub/passop-mongo', external: true }
      ],
      followups: ['Consnow', 'Skills', 'Resume']
    },
    {
      keys: ['project', 'app', 'build', 'built', 'made', 'portfolio', 'work'],
      reply: 'Key projects:<br><br><b>Consnow</b> — Flagship Android + NestJS/PostgreSQL live status app<br><b>Smart DND</b> — Status-driven Kotlin telephony/SMS responder<br><b>Infinity Interns</b> — Production Laravel recovery &amp; GitHub Actions CI/CD<br><b>PassOP</b> — React + Express + MongoDB credential manager with AES-256-CBC',
      followups: ['Consnow', 'Smart DND', 'Infinity Interns', 'PassOP']
    },
    {
      keys: ['experience', 'sbpdcl', 'bsptcl', 't&p', 'coordinator', 'background', 'journey', 'internship'],
      reply: 'Experience &amp; Engineering Journey:<br><br>• <b>Consnow</b> (Sep 2026–Present) — Sole Developer &amp; Creator<br>• <b>Infinity Interns</b> (Oct 2026–Present) — Freelance Developer<br>• <b>SBPDCL</b> (Dec 2025–Jan 2026) — Technical Intern, South Bihar Power Distribution Company<br>• <b>BSPTCL</b> (Jun–Jul 2025) — Technical Intern, Bihar State Power Transmission Company<br>• <b>GEC Nawada</b> (2025–2026) — Student Coordinator, Training &amp; Placement Office',
      followups: ['Education', 'Projects', 'Resume']
    },
    {
      keys: ['education', 'degree', 'college', 'university', 'study', 'qualification', 'btech', 'b.tech', 'electrical', 'nawada', 'cgpa'],
      reply: 'Ankit completed a <b>B.Tech in Electrical Engineering</b> at Government Engineering College, Nawada (2022–2026, CGPA: 7.65/10), alongside self-taught Android and full-stack software engineering.',
      followups: ['Experience', 'Skills', 'Resume']
    },
    {
      keys: ['skill', 'tech', 'stack', 'language', 'languages', 'expertise', 'know'],
      reply: 'Core stack:<br><br><b>Android:</b> Kotlin, Android SDK, Jetpack Compose, Room, WorkManager, Telephony APIs<br><b>Frontend:</b> React, JavaScript (ES6+), HTML5, CSS3, Tailwind CSS<br><b>Backend:</b> Node.js, NestJS, Express.js, REST APIs, JWT Auth, Laravel/PHP<br><b>Databases:</b> PostgreSQL, MongoDB, Firebase, MySQL<br><b>DevOps:</b> Git, GitHub, GitHub Actions',
      followups: ['Projects', 'Experience', 'Available for hire?']
    },
    {
      keys: ['hardest', 'difficult', 'challenge', 'problem you solved'],
      reply: 'Two notable engineering challenges:<br><br><b>Consnow:</b> Keeping live activity syncing reliably despite OEM battery throttling (e.g., OnePlus) via a resilient Foreground Service sync loop.<br><b>Infinity Interns:</b> Auditing a compromised server for backdoors, rotating credentials, and building CI/CD without downtime.',
      followups: ['Consnow', 'Infinity Interns', 'Contact']
    },
    {
      keys: ['resume', 'cv', 'pdf', 'download resume', 'download cv'],
      reply: 'You can download Ankit’s resume directly below:',
      links: [
        { label: 'Download Resume.pdf', href: './Resume.pdf', download: true }
      ],
      followups: ['Experience', 'Skills', 'Contact']
    },
    {
      keys: ['available', 'open', 'job', 'opportunity', 'hire', 'looking', 'role', 'freelance', 'remote'],
      reply: 'Ankit is actively open to <b>Software Engineer roles (Android &amp; Full-Stack)</b>, internships, and select freelance work—both remote and onsite in India.',
      followups: ['Contact', 'Resume', 'Projects']
    },
    {
      keys: ['contact', 'reach', 'email', 'message', 'connect', 'github', 'linkedin', 'instagram', 'social',
        'address', 'location', 'located', 'hometown', 'home town', 'native place', 'jehanabad', 'bihar',
        'where are you from', 'where is ankit from', "where's ankit from", 'where is he from', 'where from', 'from where', 'which city', 'which state',
        'where does he live', 'where does ankit live', 'where do you live', 'where he lives', 'lives in'],
      reply: 'Reach Ankit directly:<br><br><b>Email:</b> ankitraj5309@gmail.com<br><b>Hometown:</b> Jehanabad, Bihar, India',
      links: [
        { label: 'Email Ankit', href: 'mailto:ankitraj5309@gmail.com' },
        { label: 'GitHub ↗', href: 'https://github.com/AnkitCodesHub', external: true },
        { label: 'LinkedIn ↗', href: 'https://www.linkedin.com/in/ankitraj-pandey', external: true },
        { label: 'Instagram ↗', href: 'https://www.instagram.com/hrishab_22/?hl=en', external: true }
      ],
      followups: ['Resume', 'Projects', 'Experience']
    },
    {
      keys: ['fun', 'chai', 'coffee', 'joke'],
      reply: 'Chai over coffee for debugging sessions—and dark Graphite themes always win.',
      followups: ['Projects', 'Skills', 'Contact']
    }
  ];

  const DEFAULT_REPLY = "I didn't catch that specific topic. Try asking about <b>Projects</b>, <b>Experience</b>, <b>Skills</b>, <b>Education</b>, <b>Resume</b>, or <b>Contact</b>.";
  const DEFAULT_CHIPS = ['Projects', 'Experience', 'Skills', 'Resume', 'Contact'];

  let isOpen = false;

  function setChatOpen(nextOpen, restoreFocus) {
    isOpen = nextOpen;
    win.hidden = !nextOpen;
    launcher.classList.toggle('open', nextOpen);
    launcher.setAttribute('aria-expanded', String(nextOpen));
    launcher.setAttribute('aria-label', nextOpen ? 'Close portfolio assistant' : 'Open portfolio assistant');

    if (nextOpen) {
      if (msgs.children.length === 0) {
        addBotEntry({
          reply: "Hi! I'm Ankit's assistant. Ask me about his Android &amp; full-stack projects, experience, tech stack, or resume.",
          followups: DEFAULT_CHIPS
        });
      }
      input.focus();
    } else if (restoreFocus) {
      launcher.focus();
    }
  }

  function addMessageElement(who, htmlContent, links) {
    const div = document.createElement('div');
    div.className = 'msg ' + who;
    div.innerHTML = htmlContent;

    if (Array.isArray(links) && links.length > 0) {
      const actions = document.createElement('div');
      actions.className = 'msg-actions';
      links.forEach((item) => {
        const a = document.createElement('a');
        a.className = 'msg-link-btn';
        a.href = item.href;
        a.textContent = item.label;
        if (item.download) a.setAttribute('download', '');
        if (item.external) {
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
        }
        actions.appendChild(a);
      });
      div.appendChild(actions);
    }

    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
    return div;
  }

  function addUserText(text) {
    const div = document.createElement('div');
    div.className = 'msg user';
    div.textContent = text;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function addBotEntry(entry) {
    addMessageElement('bot', entry.reply, entry.links);
    renderQuickReplies(entry.followups || DEFAULT_CHIPS);
  }

  function showTyping() {
    const div = document.createElement('div');
    div.className = 'msg bot';
    div.id = 'typing-indicator';
    div.innerHTML = '<div class="typing-dots" aria-label="Typing"><span></span><span></span><span></span></div>';
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function removeTyping() {
    const el = document.getElementById('typing-indicator');
    if (el) el.remove();
  }

  function getMatchedEntry(text) {
    const lower = text.toLowerCase();
    let bestMatch = null;
    let bestLen = 0;
    for (const entry of KB) {
      for (const key of entry.keys) {
        const matched = key.length <= 3
          ? new RegExp('\\b' + key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(lower)
          : lower.includes(key);
        if (matched && key.length > bestLen) {
          bestMatch = entry;
          bestLen = key.length;
        }
      }
    }
    return bestMatch;
  }

  function renderQuickReplies(chips) {
    qrContainer.innerHTML = '';
    chips.forEach((label) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'qr-chip';
      btn.textContent = label;
      btn.addEventListener('click', () => handleUserInput(label));
      qrContainer.appendChild(btn);
    });
  }

  function handleUserInput(rawText) {
    const text = rawText.trim();
    if (!text) return;

    addUserText(text);
    input.value = '';
    qrContainer.innerHTML = '';
    showTyping();

    window.setTimeout(() => {
      removeTyping();
      const matched = getMatchedEntry(text);
      if (matched) {
        addBotEntry(matched);
      } else {
        addBotEntry({ reply: DEFAULT_REPLY, followups: DEFAULT_CHIPS });
      }
    }, 380);
  }

  launcher.addEventListener('click', () => setChatOpen(!isOpen, false));
  if (closeBtn) {
    closeBtn.addEventListener('click', () => setChatOpen(false, true));
  }
  sendBtn.addEventListener('click', () => handleUserInput(input.value));
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleUserInput(input.value);
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen) {
      setChatOpen(false, true);
    }
  });
})();
