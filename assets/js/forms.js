/* ميدان — تبويبات صفحة المدارس ونموذج الطلب */
(function () {
  'use strict';
  function t(k) { return window.MIDAN_UI.t(k); }
  function qs(s, r) { return (r || document).querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  function initTabs() {
    var tabs = qsa('[data-tab]');
    if (!tabs.length) return;
    var show = function (name) {
      tabs.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-tab') === name ? 'true' : 'false'); });
      qsa('[data-panel]').forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== name; });
    };
    tabs.forEach(function (b) {
      b.addEventListener('click', function () { show(b.getAttribute('data-tab')); });
    });
    show('school');
  }

  var EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

  function setError(field, on) {
    if (!field) return;
    field.classList.toggle('is-invalid', !!on);
    var input = field.querySelector('input,select,textarea');
    if (input) input.setAttribute('aria-invalid', on ? 'true' : 'false');
  }

  function initForm() {
    var form = qs('[data-enquiry]');
    if (!form) return;
    var status = qs('[data-form-status]', form);
    var btn = form.querySelector('button[type="submit"]');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.getAttribute('data-busy') === '1') return;

      var pressed = qs('[data-tab][aria-pressed="true"]');
      var kind = pressed ? pressed.getAttribute('data-tab') : 'school';
      var name = form.elements.name.value.trim();
      var email = form.elements.email.value.trim();
      var phone = form.elements.phone.value.trim();
      var consent = form.elements.consent.checked;

      var bad = false;
      setError(form.elements.name.closest('.field'), !name); if (!name) bad = true;
      setError(form.elements.email.closest('.field'), !EMAIL.test(email)); if (!EMAIL.test(email)) bad = true;
      setError(form.elements.phone.closest('.field'), phone.replace(/\D/g, '').length < 8); if (phone.replace(/\D/g, '').length < 8) bad = true;
      var cwrap = qs('[data-consent]');
      if (cwrap) cwrap.classList.toggle('is-invalid', !consent);
      if (!consent) bad = true;
      if (bad) {
        var msg = !name ? 'f.errName'
          : (!EMAIL.test(email) ? 'f.errEmail'
          : (phone.replace(/\D/g, '').length < 8 ? 'f.errPhone' : 'f.errConsent'));
        status.className = 'form__status is-err';
        status.textContent = t(msg);
        status.hidden = false;
        var first = form.querySelector('.is-invalid input, .is-invalid select, .is-invalid textarea');
        if (first) first.focus();
        return;
      }

      var payload = {
        kind: kind,
        name: name,
        email: email,
        phone: phone,
        org: form.elements.org.value.trim(),
        city: form.elements.city.value.trim(),
        students: form.elements.students.value.trim(),
        message: form.elements.message.value.trim(),
        role: form.elements.role ? form.elements.role.value : '',
        consent: true,
        locale: document.documentElement.lang,
        source: 'midan-web',
        page: location.pathname,
        trap: form.elements.trap ? form.elements.trap.value : ''
      };
      if (payload.trap) return;

      form.setAttribute('data-busy', '1');
      if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = t('f.sending'); }
      status.className = 'form__status is-info';
      status.textContent = t('f.sending');
      status.hidden = false;

      window.MIDAN_API.submitEnquiry(payload).then(function (res) {
        if (res.mode === 'live') {
          status.className = 'form__status is-ok';
          status.textContent = t('f.ok');
          form.reset();
        } else {
          status.className = 'form__status is-info';
          status.textContent = t('f.local');
        }
        status.hidden = false;
        status.setAttribute('role', 'status');
      }).catch(function (err) {
        status.className = 'form__status is-err';
        status.textContent = t('f.fail');
        status.hidden = false;
      }).then(function () {
        form.setAttribute('data-busy', '0');
        if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label || t('f.submit'); }
        status.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initTabs();
    initForm();
  });
})();
