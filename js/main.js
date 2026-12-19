/**
 * Espaço TEA | Clínica de Desenvolvimento Humano
 * Interações leves e acessíveis em JavaScript puro (sem dependências)
 */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Ano atual no rodapé
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. Header: elevação ao rolar + destaque da seção ativa na navegação
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const navLinks = Array.from(document.querySelectorAll('.desktop-nav__link, .mobile-nav__link'));

  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  }

  window.addEventListener('scroll', updateHeaderState, { passive: true });
  updateHeaderState();

  // Seções ligadas ao menu, em ordem de documento (#equipe fica aninhada em
  // #especialidades e vem depois dela, então prevalece quando ambas valem).
  const spySections = Array.from(document.querySelectorAll('main section[id], #equipe')).filter(
    (section) => navLinks.some((link) => link.getAttribute('href') === `#${section.id}`)
  );

  let currentSpyHref = null;
  let spyFrame = null;

  function setActiveNav(href) {
    if (href === currentSpyHref) return;
    currentSpyHref = href;
    navLinks.forEach((link) => {
      const isActive = href !== null && link.getAttribute('href') === href;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function updateScrollSpy() {
    spyFrame = null;
    // Linha de leitura logo abaixo do header fixo (~30% da viewport).
    const headerBottom = header ? header.getBoundingClientRect().bottom : 0;
    const line = headerBottom + window.innerHeight * 0.3;
    let activeHref = null;

    spySections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= line && rect.bottom > line) {
        activeHref = `#${section.id}`;
      }
    });

    // No fim da página, a última seção curta (Trabalhe Conosco) assume o destaque.
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (atBottom && spySections.length > 0) {
      activeHref = `#${spySections[spySections.length - 1].id}`;
    }

    setActiveNav(activeHref);
  }

  function requestScrollSpy() {
    if (spyFrame === null) {
      spyFrame = window.requestAnimationFrame(updateScrollSpy);
    }
  }

  if (spySections.length > 0) {
    window.addEventListener('scroll', requestScrollSpy, { passive: true });
    window.addEventListener('resize', requestScrollSpy);
    updateScrollSpy();
  }

  /* ------------------------------------------------------------------------
     3. Menu mobile acessível
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('mobile-menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  function setMenuOpen(isOpen) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute(
      'aria-label',
      isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
    );

    if (isOpen) {
      mobileNav.hidden = false;
      requestAnimationFrame(() => {
        mobileNav.classList.add('is-open');
      });
    } else {
      mobileNav.classList.remove('is-open');
      const delay = prefersReducedMotion ? 0 : 190;
      window.setTimeout(() => {
        if (menuToggle.getAttribute('aria-expanded') === 'false') {
          mobileNav.hidden = true;
        }
      }, delay);
    }
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!expanded);
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('click', (event) => {
      if (menuToggle.getAttribute('aria-expanded') !== 'true') return;
      if (header && !header.contains(event.target)) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    document.addEventListener('focusin', (event) => {
      if (menuToggle.getAttribute('aria-expanded') !== 'true') return;
      if (header && !header.contains(event.target)) {
        setMenuOpen(false);
      }
    });

    // Ao alargar a tela para o layout desktop, o menu mobile some via CSS:
    // fecha também o estado para manter aria-expanded coerente.
    const desktopQuery = window.matchMedia('(min-width: 960px)');
    const closeOnDesktop = (event) => {
      if (event.matches && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
      }
    };
    if (typeof desktopQuery.addEventListener === 'function') {
      desktopQuery.addEventListener('change', closeOnDesktop);
    }
  }

  /* ------------------------------------------------------------------------
     4. Bloco interativo "O que acontece em uma sessão de terapia?"
     ------------------------------------------------------------------------ */
  const therapyPillars = {
    comunicacao: {
      title: 'Comunicação',
      text: 'Cada gesto, olhar, som ou palavra é acolhido e ampliado. Criamos oportunidades reais de troca para que expressar desejos, escolhas e sentimentos fique cada vez mais natural e possível.',
    },
    atencao: {
      title: 'Atenção compartilhada',
      text: 'Aprender a olhar para o mesmo objeto, dividir uma descoberta e alternar turnos na brincadeira são bases essenciais para a interação social e para novas aprendizagens.',
    },
    linguagem: {
      title: 'Linguagem',
      text: 'Trabalhamos compreensão e expressão de forma contextualizada, unindo rotina, afeto e recursos visuais ou lúdicos que fazem sentido para o ritmo de cada pessoa.',
    },
    vinculo: {
      title: 'Vínculo',
      text: 'Nada avança sem confiança. Antes de propor qualquer desafio, construímos uma relação segura e respeitosa — com o paciente e com toda a família.',
    },
    autonomia: {
      title: 'Autonomia',
      text: 'Pequenas conquistas nas sessões se transformam em mais independência na rotina: escolher, pedir ajuda, organizar materiais, lidar com transições e participar do dia a dia.',
    },
    motora: {
      title: 'Coordenação motora',
      text: 'Pular, encaixar, equilibrar e manipular objetos estimulam o planejamento motor, o esquema corporal e o conforto sensorial de maneira leve e prazerosa.',
    },
  };

  const therapyTabs = Array.from(document.querySelectorAll('.therapy-tab'));
  const therapyPanel = document.getElementById('therapy-pillar-panel');
  const therapyTitle = document.getElementById('therapy-pillar-title');
  const therapyText = document.getElementById('therapy-pillar-text');

  let swapTimeoutId = null;

  function selectTherapyPillar(key) {
    const data = therapyPillars[key];
    if (!data || !therapyPanel || !therapyTitle || !therapyText) return;

    therapyTabs.forEach((tab) => {
      tab.setAttribute('aria-pressed', String(tab.dataset.pillar === key));
    });

    if (swapTimeoutId) {
      window.clearTimeout(swapTimeoutId);
    }

    if (prefersReducedMotion) {
      therapyTitle.textContent = data.title;
      therapyText.textContent = data.text;
      return;
    }

    therapyPanel.classList.add('is-updating');
    swapTimeoutId = window.setTimeout(() => {
      therapyTitle.textContent = data.title;
      therapyText.textContent = data.text;
      therapyPanel.classList.remove('is-updating');
    }, 110);
  }

  therapyTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      selectTherapyPillar(tab.dataset.pillar);
    });
  });

  /* ------------------------------------------------------------------------
     5. Nossa Equipe: filtros por especialidade e exibição compacta/expandida
     ------------------------------------------------------------------------ */
  const teamSection = document.getElementById('equipe');
  const teamGrid = document.getElementById('team-grid');
  const ptBrCollator = new Intl.Collator('pt-BR', { sensitivity: 'base' });
  const teamCards = Array.from(document.querySelectorAll('.team-card')).sort((a, b) => {
    const nameA = (a.querySelector('.team-card__name')?.textContent || '').trim();
    const nameB = (b.querySelector('.team-card__name')?.textContent || '').trim();
    return ptBrCollator.compare(nameA, nameB);
  });

  if (teamGrid && teamCards.length > 0) {
    teamCards.forEach((card) => teamGrid.appendChild(card));
  }

  const teamFilterButtons = Array.from(document.querySelectorAll('.team-filter'));
  const teamToggleBtn = document.getElementById('team-toggle-btn');
  const teamStatus = document.getElementById('team-status');
  const specialtyFilterLinks = Array.from(document.querySelectorAll('[data-filter-target]'));

  const INITIAL_VISIBLE_COUNT = 6;
  const specialtyLabels = {
    todos: 'todas as especialidades',
    psicologia: 'Psicologia',
    fonoaudiologia: 'Fonoaudiologia',
    'terapia-ocupacional': 'Terapia Ocupacional',
    neuropsicologia: 'Neuropsicologia',
    neuropsicopedagogia: 'Neuropsicopedagogia',
    musicoterapia: 'Musicoterapia',
  };

  let currentTeamFilter = 'todos';
  let isTeamExpanded = false;

  function renderTeam() {
    if (!teamGrid || teamCards.length === 0) return;

    let visibleCount = 0;

    teamCards.forEach((card, index) => {
      const cardSpecialty = card.dataset.specialty;

      const shouldShow =
        currentTeamFilter === 'todos'
          ? isTeamExpanded || index < INITIAL_VISIBLE_COUNT
          : cardSpecialty === currentTeamFilter;

      card.hidden = !shouldShow;
      if (shouldShow) {
        visibleCount += 1;
      }
    });

    teamGrid.classList.toggle('is-single', visibleCount === 1);
    teamGrid.classList.toggle('is-few', visibleCount > 1 && visibleCount <= 2);

    teamFilterButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.filter === currentTeamFilter));
    });

    if (teamToggleBtn) {
      const showToggle = currentTeamFilter === 'todos';
      teamToggleBtn.hidden = !showToggle;
      teamToggleBtn.setAttribute('aria-expanded', String(isTeamExpanded));
      teamToggleBtn.textContent = isTeamExpanded
        ? 'Mostrar menos'
        : 'Ver toda a equipe (12 profissionais)';
    }

    if (teamStatus) {
      if (currentTeamFilter === 'todos') {
        teamStatus.textContent = isTeamExpanded
          ? `Exibindo todos os ${visibleCount} profissionais da clínica em ordem alfabética.`
          : `Exibindo ${visibleCount} de ${teamCards.length} profissionais em ordem alfabética.`;
      } else {
        const label = specialtyLabels[currentTeamFilter] || currentTeamFilter;
        const noun = visibleCount === 1 ? 'profissional' : 'profissionais';
        teamStatus.textContent = `Exibindo ${visibleCount} ${noun} de ${label} em ordem alfabética.`;
      }
    }
  }

  teamFilterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextFilter = btn.dataset.filter || 'todos';
      currentTeamFilter = nextFilter;
      renderTeam();
    });
  });

  if (teamToggleBtn) {
    teamToggleBtn.addEventListener('click', () => {
      isTeamExpanded = !isTeamExpanded;
      renderTeam();
      // Ao recolher a lista longa, evita que o usuário fique "perdido" abaixo da equipe.
      if (!isTeamExpanded && teamSection && teamSection.getBoundingClientRect().top < 0) {
        teamSection.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    });
  }

  specialtyFilterLinks.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const targetFilter = trigger.dataset.filterTarget;
      if (!targetFilter) return;
      currentTeamFilter = targetFilter;
      renderTeam();
      if (teamSection) {
        teamSection.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    });
  });

  renderTeam();

  /* ------------------------------------------------------------------------
     6. Accordion acessível do FAQ
     ------------------------------------------------------------------------ */
  const faqTriggers = Array.from(document.querySelectorAll('.faq-trigger'));

  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.faq-item');
      if (!item) return;

      const isCurrentlyOpen = trigger.getAttribute('aria-expanded') === 'true';

      // Fecha os demais itens para manter a leitura limpa no celular
      faqTriggers.forEach((otherTrigger) => {
        const otherItem = otherTrigger.closest('.faq-item');
        if (!otherItem) return;
        otherTrigger.setAttribute('aria-expanded', 'false');
        otherItem.classList.remove('is-open');
      });

      if (!isCurrentlyOpen) {
        trigger.setAttribute('aria-expanded', 'true');
        item.classList.add('is-open');
      }
    });
  });

  /* ------------------------------------------------------------------------
     7. Revelação discreta das seções ao rolar
     ------------------------------------------------------------------------ */
  const revealItems = Array.from(document.querySelectorAll('.reveal'));

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.06,
      rootMargin: '0px 0px -10px 0px',
    }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
})();
