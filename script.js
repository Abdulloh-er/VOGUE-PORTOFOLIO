document.addEventListener('DOMContentLoaded', () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const cursor = document.querySelector('.cursor');
  const progress = document.querySelector('.scroll-line span');
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');
  let lenis;

  const setupSmoothScroll = () => {
    if (reduceMotion || typeof window.Lenis !== 'function') return;
    lenis = new window.Lenis({ duration: 1.18, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.5 });
    if (gsap && ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenis.raf(time);
        window.requestAnimationFrame(raf);
      };
      window.requestAnimationFrame(raf);
    }

    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (event) => {
        const target = document.querySelector(link.getAttribute('href'));
        if (!target) return;
        event.preventDefault();
        lenis.scrollTo(target, { offset: -76, duration: 1.25 });
      });
    });
  };

  const splitHeadlines = () => {
    document.querySelectorAll('[data-split]').forEach((element) => {
      if (element.dataset.splitReady) return;
      const text = element.textContent;
      element.setAttribute('aria-label', text);
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      const textNodes = [];
      while (walker.nextNode()) textNodes.push(walker.currentNode);
      textNodes.forEach((textNode) => {
        const fragment = document.createDocumentFragment();
        Array.from(textNode.textContent).forEach((character) => {
          const span = document.createElement('span');
          span.className = 'split-char';
          span.textContent = character === ' ' ? '\u00a0' : character;
          fragment.appendChild(span);
        });
        textNode.replaceWith(fragment);
      });
      element.dataset.splitReady = 'true';
    });
  };

  const setupMenu = () => {
    if (!menuToggle || !mobileMenu) return;
    const close = () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Buka navigasi');
      mobileMenu.classList.remove('is-open');
      mobileMenu.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Buka navigasi' : 'Tutup navigasi');
      mobileMenu.classList.toggle('is-open', !isOpen);
      mobileMenu.setAttribute('aria-hidden', String(isOpen));
      document.body.classList.toggle('is-locked', !isOpen);
    });
    mobileMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', close));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') close();
    });
  };

  const setupCursor = () => {
    if (!cursor || coarsePointer || reduceMotion) return;
    cursor.classList.add('is-visible');
    window.addEventListener('pointermove', (event) => {
      if (gsap) gsap.to(cursor, { x: event.clientX, y: event.clientY, duration: .22, ease: 'power3.out', overwrite: true });
      else cursor.style.transform = `translate(${event.clientX}px,${event.clientY}px) translate(-50%,-50%)`;
    }, { passive: true });
    document.querySelectorAll('a,button,.principle,.work-card').forEach((element) => {
      element.addEventListener('pointerenter', () => cursor.classList.add('is-hover'));
      element.addEventListener('pointerleave', () => cursor.classList.remove('is-hover'));
    });
  };

  const setupScrollState = () => {
    const update = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const amount = maxScroll > 0 ? window.scrollY / maxScroll : 0;
      if (progress) progress.style.transform = `scaleX(${amount})`;
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
      window.portfolioScrollProgress = amount;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
  };

  const setupAnimations = () => {
    if (!gsap || !ScrollTrigger || reduceMotion) return;
    gsap.registerPlugin(ScrollTrigger);

    const heroTimeline = gsap.timeline({ defaults: { ease: 'power4.out' }, delay: .12 });
    heroTimeline
      .from('.hero .eyebrow', { y: 22, opacity: 0, duration: .7 })
      .from('.hero-title .split-char', { yPercent: 120, rotate: 8, opacity: 0, duration: 1.05, stagger: .026 }, '-=.35')
      .from('.hero-intro,.round-link,.hero-index', { y: 24, opacity: 0, duration: .75, stagger: .12 }, '-=.55')
      .from('.hero-sticker', { scale: 0, rotate: -70, opacity: 0, duration: .9, ease: 'back.out(1.7)' }, '-=.8');

    gsap.utils.toArray('.reveal-up').forEach((element) => {
      gsap.fromTo(element, { y: 35, opacity: 0 }, {
        y: 0, opacity: 1, duration: .8, ease: 'power3.out',
        scrollTrigger: { trigger: element, start: 'top 88%', once: true },
      });
    });

    gsap.utils.toArray('.about-heading .split-char,.work-heading h2 .split-char,.principles-heading h2 .split-char,.skills-intro h2 .split-char,.contact-heading .split-char').forEach((char, index) => {
      gsap.fromTo(char, { yPercent: 115, rotate: 4, opacity: 0 }, {
        yPercent: 0, rotate: 0, opacity: 1, duration: .72, delay: (index % 12) * .018, ease: 'power3.out',
        scrollTrigger: { trigger: char.closest('h2'), start: 'top 84%', once: true },
      });
    });

    gsap.to('.manifesto-heading', {
      yPercent: -18,
      ease: 'none',
      scrollTrigger: { trigger: '.manifesto', start: 'top bottom', end: 'bottom top', scrub: 1.2 },
    });
    gsap.to('.manifesto-orbit', {
      rotation: 95,
      scale: 1.12,
      ease: 'none',
      scrollTrigger: { trigger: '.manifesto', start: 'top bottom', end: 'bottom top', scrub: 1.5 },
    });

    const workTrack = document.querySelector('.work-track');
    const workViewport = document.querySelector('.work-viewport');
    const updateWorkProgress = (progressValue) => {
      const bar = document.querySelector('.work-progress-track i');
      const count = document.querySelector('.work-count');
      if (bar) gsap.set(bar, { scaleX: Math.max(.25, progressValue) });
      if (count) count.textContent = `${String(Math.min(4, Math.floor(progressValue * 4) + 1)).padStart(2, '0')} / 04`;
    };

    if (workViewport) {
      workViewport.addEventListener('scroll', () => {
        if (window.matchMedia('(max-width: 999px)').matches) {
          const maxScroll = workViewport.scrollWidth - workViewport.clientWidth;
          updateWorkProgress(maxScroll > 0 ? workViewport.scrollLeft / maxScroll : 0);
        }
      }, { passive: true });
    }

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1000px)', () => {
      if (!workTrack || !workViewport) return undefined;
      const workSection = document.querySelector('.work');
      workSection.classList.add('has-work-pin');
      const distance = () => {
        const gutter = parseFloat(getComputedStyle(workSection).paddingLeft) || 0;
        return Math.max(0, workTrack.scrollWidth - window.innerWidth + gutter * 2);
      };
      const animation = gsap.to(workTrack, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: workViewport,
          start: 'top 17%',
          end: () => `+=${distance()}`,
          pin: workViewport,
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => updateWorkProgress(self.progress),
        },
      });
      return () => {
        workSection.classList.remove('has-work-pin');
        if (animation.scrollTrigger) animation.scrollTrigger.kill();
      };
    });

    gsap.utils.toArray('.principle').forEach((row) => {
      row.addEventListener('pointermove', (event) => {
        const rect = row.getBoundingClientRect();
        const progressX = (event.clientX - rect.left) / rect.width;
        gsap.to(row.querySelector('h3'), { x: (progressX - .5) * 12, duration: .4, ease: 'power2.out', overwrite: true });
      });
      row.addEventListener('pointerleave', () => {
        gsap.to(row.querySelector('h3'), { x: 0, duration: .5, ease: 'power3.out', overwrite: true });
      });
    });

    gsap.utils.toArray('.skill-group').forEach((group) => {
      gsap.from(group.querySelectorAll('.skill-pills span'), {
        y: 20,
        opacity: 0,
        stagger: .08,
        duration: .55,
        ease: 'power3.out',
        scrollTrigger: { trigger: group, start: 'top 88%', once: true },
      });
    });
  };

  splitHeadlines();
  setupMenu();
  setupSmoothScroll();
  setupCursor();
  setupScrollState();
  setupAnimations();
});
