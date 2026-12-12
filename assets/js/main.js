/* KANEX Corporation — Main JavaScript */
(function () {
  'use strict';

  /* ── Header scroll effect ── */
  const header = document.querySelector('.site-header');
  if (header) {
    window.addEventListener('scroll', function () {
      header.classList.toggle('scrolled', window.scrollY > 40);
    }, { passive: true });
  }

  /* ── Hamburger menu ── */
  const hamburger = document.querySelector('.hamburger');
  const mobileNav = document.querySelector('.mobile-nav');
  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', function () {
      const isOpen = mobileNav.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
    // Close on link click
    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileNav.classList.remove('open');
        hamburger.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ── Desktop dropdown nav (click + keyboard; hover handled by CSS) ── */
  var navItems = document.querySelectorAll('.nav .nav-has-drop');
  navItems.forEach(function (item) {
    var btn = item.querySelector('.nav-top');
    if (!btn) return;
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var open = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      navItems.forEach(function (o) {
        if (o !== item) { o.classList.remove('open'); var b = o.querySelector('.nav-top'); if (b) b.setAttribute('aria-expanded', 'false'); }
      });
    });
    item.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { item.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
    });
  });
  document.addEventListener('click', function (e) {
    if (e.target && e.target.closest && e.target.closest('.nav .nav-has-drop')) return;
    navItems.forEach(function (o) { o.classList.remove('open'); var b = o.querySelector('.nav-top'); if (b) b.setAttribute('aria-expanded', 'false'); });
  });

  /* ── Mobile accordion nav ── */
  document.querySelectorAll('.mobile-nav .mobile-nav-top').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var grp = btn.closest('.mnav-group');
      if (!grp) return;
      var open = grp.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  /* ── Scroll reveal ── */
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { observer.observe(el); });
  }

  /* ── GA4 click tracking ──
     優先順位で1回だけ発火（重複計上を避ける）:
     1) Amazonアフィリンク → affiliate_click
     2) KANEX問い合わせCTA(data-kanex-cta) → kanex_contact_click
     3) お問い合わせフォームCTA(gform-btn) → contact_form_open
     4) tel: → phone_click / mailto: → email_click
     5) contact.html への一般リンク → cta_click
     ※ 個人情報は送信しない。 */
  document.addEventListener('click', function (e) {
    var link = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!link || typeof window.gtag !== 'function') return;
    var href = link.getAttribute('href') || '';

    if (link.hasAttribute('data-asin') || link.getAttribute('data-destination') === 'amazon') {
      window.gtag('event', 'affiliate_click', {
        asin: link.getAttribute('data-asin') || '',
        product_name: link.getAttribute('data-product-name') || '',
        article_slug: (location.pathname.split('/').pop() || '').replace('.html', ''),
        category: link.getAttribute('data-category') || '',
        position: link.getAttribute('data-position') || '',
        destination: 'amazon',
        associate_tag: link.getAttribute('data-associate-tag') || ''
      });
      return;
    }
    /* A8.net / ValueCommerce のアフィリンク送客も affiliate_click として計測
       （px.a8.net = A8成果リンク, ck.jp.ap.valuecommerce = VC成果リンク）。
       1x1計測gif(0.gif/gifbanner)や画像srcは <a> ではないため発火しない。 */
    if (href.indexOf('px.a8.net') !== -1 || href.indexOf('ck.jp.ap.valuecommerce.com') !== -1) {
      window.gtag('event', 'affiliate_click', {
        article_slug: (location.pathname.split('/').pop() || '').replace('.html', ''),
        destination: href.indexOf('valuecommerce') !== -1 ? 'valuecommerce' : 'a8net',
        page_path: location.pathname
      });
      return;
    }
    if (link.hasAttribute('data-kanex-cta')) {
      window.gtag('event', 'kanex_contact_click', {
        article_slug: link.getAttribute('data-article-slug') || (location.pathname.split('/').pop() || '').replace('.html', ''),
        service_type: link.getAttribute('data-service-type') || '',
        position: link.getAttribute('data-position') || ''
      });
      return;
    }
    if (typeof link.className === 'string' && link.className.indexOf('gform-btn') !== -1) {
      window.gtag('event', 'contact_form_open', {
        link_text: (link.textContent || '').trim().slice(0, 50),
        page_path: location.pathname
      });
    } else if (href.indexOf('tel:') === 0) {
      window.gtag('event', 'phone_click', { link_url: href, page_path: location.pathname });
    } else if (href.indexOf('mailto:') === 0) {
      window.gtag('event', 'email_click', { link_url: href, page_path: location.pathname });
    } else if (href.indexOf('contact.html') !== -1) {
      window.gtag('event', 'cta_click', {
        link_text: (link.textContent || '').trim().slice(0, 50),
        page_path: location.pathname
      });
    }
  }, true);
})();
