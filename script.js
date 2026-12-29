(() => {
  const shops = [['bread', '빵집'], ['wash', '손세차장'], ['hanok', '한옥 숙소'], ['dog', '반려견 미용'], ['cake', '케이크 가게'], ['tea', '찻집'], ['ink', '서예 공방'], ['color', '카페'], ['piano', '피아노 학원'], ['flower', '꽃집']];
  const rows = document.getElementById('rows');
  const card = (copy) => ([id, name]) => `<a href="https://template.uvibe.kr/#${id}"${copy ? ' aria-hidden="true" tabindex="-1"' : ''}><img src="img/t-${id}.jpg" alt="${copy ? '' : name + ' 템플릿 첫 화면'}" width="800" height="500"></a>`;
  rows.innerHTML = [shops.slice(0, 5), shops.slice(5)].map((r) => `<div class="row">${r.map(card(false)).join('')}${r.map(card(true)).join('')}</div>`).join('');
  const pause = document.getElementById('pause');
  pause.addEventListener('click', () => {
    const still = rows.classList.toggle('still');
    pause.setAttribute('aria-pressed', still);
    pause.textContent = still ? '다시 움직이기' : '움직임 멈추기';
  });

  const policy = document.getElementById('policy');
  document.querySelector('.policy-open').addEventListener('click', () => { policy.showModal(); policy.querySelector('.policy-body').scrollTop = 0; });
  policy.querySelector('.policy-close').addEventListener('click', () => policy.close());
  policy.querySelector('.policy-ask').addEventListener('click', () => policy.close());
  policy.addEventListener('click', (e) => { if (e.target === policy) policy.close(); });

  document.querySelectorAll('.kmong-link').forEach((a) => a.addEventListener('click', () => window.visit?.('kmong_click')));

  const FORM_URL = 'https://script.google.com/macros/s/AKfycbztIqi0OoJ6Gu53tcZ4AA_prF6b9XYg8g6xVJnQVmpybKSwVUckOlxvPRRObp9rPVo4/exec';
  const form = document.getElementById('contactForm');
  const msg = form.querySelector('.form-msg');
  const button = form.querySelector('[type=submit]');
  let askId = '';
  form.addEventListener('input', (e) => { askId = ''; e.target.closest('.invalid')?.classList.remove('invalid'); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = form.elements;
    if (f._honey.value) return;
    const empty = [f.name, f.contact, f.message].filter((i) => !i.value.trim());
    empty.forEach((i) => i.closest('.field').classList.add('invalid'));
    if (empty.length) { empty[0].focus(); msg.textContent = '이름, 연락처, 문의 내용을 적어 주세요.'; return; }
    if (!f.agree.checked) { f.agree.closest('.agree').classList.add('invalid'); f.agree.focus(); msg.textContent = '개인정보 수집과 이용에 동의해 주세요.'; return; }
    askId = askId || Date.now() + '-' + Math.random().toString(36).slice(2);
    const data = { '구분': f.type.value, '이름': f.name.value.trim(), '회사·브랜드명': f.company.value.trim(), '연락처': f.contact.value.trim(), '막힌 지점': f.message.value.trim(), '개인정보 동의': f.agree.value, _site: 'uvibe', _id: askId };
    button.disabled = true;
    msg.textContent = '보내는 중입니다.';
    try {
      const res = await fetch(FORM_URL, { method: 'POST', body: JSON.stringify(data) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || String(json.success) !== 'true') throw new Error(json.message || res.status);
      window.visit?.('generate_lead');
      askId = '';
      form.reset();
      msg.textContent = '문의가 접수되었습니다. 정리해서 답장드리겠습니다.';
    } catch {
      msg.textContent = '보내지 못했습니다. 잠시 뒤 다시 눌러 주세요.';
    } finally { button.disabled = false; }
  });
})();
