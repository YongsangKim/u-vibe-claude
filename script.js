document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('.site-header');
  const toTop = document.querySelector('.to-top');
  const darkZones = document.querySelectorAll('.contact, .site-footer');
  const sendRow = document.querySelector('.form-foot');
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 8);
    const tr = toTop.getBoundingClientRect();
    const mid = window.innerHeight - 28 - tr.height / 2;
    const dark = [...darkZones].some((z) => { const r = z.getBoundingClientRect(); return r.top < mid && r.bottom > mid; });
    const s = sendRow && sendRow.getBoundingClientRect();
    const covers = s && s.top < tr.bottom + 8 && s.bottom > tr.top - 8 && s.right > tr.left;
    toTop.classList.toggle('show', window.scrollY > window.innerHeight * 0.8 && !covers);
    toTop.classList.toggle('on-dark', dark);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const menuBtn = document.querySelector('.menu-btn');
  const nav = document.getElementById('nav');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  const goTo = (id, smooth) => {
    const t = id === 'top' ? null : document.getElementById(id);
    if (id !== 'top' && !t) return false;
    const behavior = smooth ? 'smooth' : 'instant';
    if (t) t.scrollIntoView({ behavior }); else window.scrollTo({ top: 0, behavior });
    return true;
  };
  document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href').slice(1);
    if (id && goTo(id, true)) e.preventDefault();
  }));
  if (location.hash) {
    const id = decodeURIComponent(location.hash.slice(1));
    history.replaceState(null, '', location.pathname + location.search);
    setTimeout(() => goTo(id, false), 0);
    window.addEventListener('load', () => goTo(id, false), { once: true });
  }

  document.querySelectorAll('.btn').forEach((b) => b.addEventListener('pointerenter', (e) => {
    const r = b.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    b.style.setProperty('--x', x + 'px');
    b.style.setProperty('--y', y + 'px');
    b.style.setProperty('--d', 2.2 * Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) + 'px');
  }));

  const faqs = document.querySelectorAll('.faq details');
  faqs.forEach((d) => d.addEventListener('toggle', () => {
    if (d.open) faqs.forEach((o) => { if (o !== d) o.open = false; });
  }));

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = document.querySelectorAll('.sec-head, .svc-card, .statement, .approach-body, .step, .who, .faq, .contact-body, .text-link, .work-feature, .work-card, .clients');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    targets.forEach((t) => {
      const sibs = [...t.parentElement.children];
      t.classList.add('reveal');
      t.style.transitionDelay = Math.min(sibs.indexOf(t), 3) * 0.08 + 's';
      io.observe(t);
    });
  }

  document.querySelectorAll('.kmong-link').forEach((a) => a.addEventListener('click', () => window.visit?.('kmong_click')));

  const FORM_URL = 'https://script.google.com/macros/s/AKfycbztIqi0OoJ6Gu53tcZ4AA_prF6b9XYg8g6xVJnQVmpybKSwVUckOlxvPRRObp9rPVo4/exec';
  let askId = '';
  const form = document.getElementById('contactForm');
  const msg = form.querySelector('.form-msg');
  const sendBtn = form.querySelector('button[type="submit"]');
  form.addEventListener('input', () => { askId = ''; });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.elements._honey && form.elements._honey.value) return;
    let ok = true;
    form.querySelectorAll('.field [required]').forEach((f) => {
      const bad = !f.value.trim();
      f.closest('.field').classList.toggle('invalid', bad);
      if (bad && ok) { f.focus(); ok = false; }
    });
    if (!ok) { msg.textContent = '이름, 연락처, 막힌 지점을 적어 주세요.'; return; }
    const agree = form.elements.agree;
    agree.closest('.agree').classList.toggle('invalid', !agree.checked);
    if (!agree.checked) { agree.focus(); msg.textContent = '개인정보 수집과 이용에 동의해 주세요.'; return; }

    askId = askId || Date.now() + '-' + Math.random().toString(36).slice(2);
    const data = {
      '구분': form.elements.type.value,
      '이름': form.elements.name.value.trim(),
      '회사·브랜드명': form.elements.company.value.trim(),
      '연락처': form.elements.contact.value.trim(),
      '막힌 지점': form.elements.message.value.trim(),
      '개인정보 동의': agree.value,
      _site: 'uvibe',
      _id: askId,
    };
    sendBtn.disabled = true;
    msg.textContent = '보내는 중입니다…';
    try {
      const res = await fetch(FORM_URL, { method: 'POST', body: JSON.stringify(data) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || String(json.success) !== 'true') throw new Error(json.message || res.status);
      window.visit?.('generate_lead');
      askId = '';
      form.reset();
      msg.textContent = '문의가 접수되었습니다. 정리해서 회신드리겠습니다.';
    } catch (err) {
      msg.textContent = '전송에 실패했습니다. 잠시 뒤 다시 시도해 주세요.';
    } finally {
      sendBtn.disabled = false;
    }
  });
});
