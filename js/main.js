/* ==========================================================================
   FIRMA ENGENHARIA — SCRIPTS DE INTERAÇÃO (JS PURO / ESTÁTICO)
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     ANALYTICS (DESATIVADO ATÉ RECEBER ID E CONSENTIMENTO)
     Ponto único para disparar eventos quando GA4 ou Pixel estiverem ativos.
     ------------------------------------------------------------------------ */
  function trackWhatsappClick(href) {
    // Quando houver consentimento e ID configurado em index.html, o gtag/fbq será chamado:
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'whatsapp_click', {
        event_category: 'conversion',
        event_label: href,
      });
    }
    if (typeof window.fbq === 'function') {
      window.fbq('trackCustom', 'whatsapp_click', { destination: href });
    }
  }

  function initWhatsappTracking() {
    var waLinks = document.querySelectorAll('a[href*="wa.me"]');
    waLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        var href = link.getAttribute('href') || '';
        trackWhatsappClick(href);
      });
    });
  }

  /* ------------------------------------------------------------------------
     HEADER FIXO E MENU MOBILE
     ------------------------------------------------------------------------ */
  function initHeaderAndMenu() {
    var header = document.getElementById('site-header');
    var menuToggle = document.getElementById('menu-toggle');
    var mobileDrawer = document.getElementById('mobile-drawer');

    function updateHeaderShadow() {
      if (!header) return;
      if (window.scrollY > 24) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    }

    updateHeaderShadow();
    window.addEventListener('scroll', updateHeaderShadow, { passive: true });

    if (menuToggle && mobileDrawer) {
      function closeDrawer() {
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Abrir menu de navegação');
        mobileDrawer.classList.remove('is-open');
      }

      menuToggle.addEventListener('click', function () {
        var isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
        if (isExpanded) {
          closeDrawer();
        } else {
          menuToggle.setAttribute('aria-expanded', 'true');
          menuToggle.setAttribute('aria-label', 'Fechar menu de navegação');
          mobileDrawer.classList.add('is-open');
        }
      });

      mobileDrawer.querySelectorAll('a').forEach(function (anchor) {
        anchor.addEventListener('click', closeDrawer);
      });

      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
          closeDrawer();
          menuToggle.focus();
        }
      });
    }

    // Destaque de âncora ativa no menu principal
    var navLinks = Array.prototype.slice.call(
      document.querySelectorAll('.header-nav a[href^="#"]')
    );
    var trackedSections = navLinks
      .map(function (link) {
        var id = (link.getAttribute('href') || '').slice(1);
        return document.getElementById(id);
      })
      .filter(Boolean);

    if (trackedSections.length && 'IntersectionObserver' in window) {
      var navObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            var activeHref = '#' + entry.target.id;
            navLinks.forEach(function (link) {
              if (link.getAttribute('href') === activeHref) {
                link.classList.add('is-active');
                link.setAttribute('aria-current', 'page');
              } else {
                link.classList.remove('is-active');
                link.removeAttribute('aria-current');
              }
            });
          });
        },
        { rootMargin: '-25% 0px -60% 0px', threshold: 0.05 }
      );

      trackedSections.forEach(function (section) {
        if (section) navObserver.observe(section);
      });
    }
  }

  /* ------------------------------------------------------------------------
     ACORDEÕES DE SERVIÇOS ("Ver o que inclui") E FAQ
     ------------------------------------------------------------------------ */
  function initAccordions() {
    // Serviços: múltiplos podem abrir independentemente
    var serviceBtns = document.querySelectorAll('.service-accordion-btn');
    serviceBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var panelId = btn.getAttribute('aria-controls');
        var panel = panelId ? document.getElementById(panelId) : null;
        if (!panel) return;
        var expanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        panel.hidden = expanded;
      });
    });

    // FAQ: abre um item por vez
    var faqBtns = document.querySelectorAll('.faq-btn');
    faqBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var panelId = btn.getAttribute('aria-controls');
        var targetPanel = panelId ? document.getElementById(panelId) : null;
        if (!targetPanel) return;

        var isCurrentlyOpen = btn.getAttribute('aria-expanded') === 'true';

        faqBtns.forEach(function (otherBtn) {
          var otherPanelId = otherBtn.getAttribute('aria-controls');
          var otherPanel = otherPanelId ? document.getElementById(otherPanelId) : null;
          var parentItem = otherBtn.closest('.faq-item');
          otherBtn.setAttribute('aria-expanded', 'false');
          if (otherPanel) otherPanel.hidden = true;
          if (parentItem) parentItem.classList.remove('is-open');
        });

        if (!isCurrentlyOpen) {
          btn.setAttribute('aria-expanded', 'true');
          targetPanel.hidden = false;
          var currentItem = btn.closest('.faq-item');
          if (currentItem) currentItem.classList.add('is-open');
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     GALERIA DE OBRAS: FILTRO POR data-categoria
     ------------------------------------------------------------------------ */
  function initGalleryFilter() {
    var filterBtns = document.querySelectorAll('.filter-btn[data-filter]');
    var projectCards = document.querySelectorAll('.obra-card[data-categoria]');

    if (!filterBtns.length || !projectCards.length) return;

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var selected = btn.getAttribute('data-filter') || 'Todas';

        filterBtns.forEach(function (other) {
          var isSelected = other === btn;
          other.classList.toggle('is-active', isSelected);
          other.setAttribute('aria-selected', isSelected ? 'true' : 'false');
        });

        projectCards.forEach(function (card) {
          var category = card.getAttribute('data-categoria') || '';
          var shouldShow = selected === 'Todas' || category === selected;
          card.hidden = !shouldShow;
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     REVELAÇÃO LEVE NO SCROLL (RESPEITA prefers-reduced-motion)
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    var revealEls = document.querySelectorAll('.reveal');
    if (!revealEls.length) return;

    var prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initWhatsappTracking();
    initHeaderAndMenu();
    initAccordions();
    initGalleryFilter();
    initScrollReveal();
  });
})();
