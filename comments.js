/* Rangi's Kitchen - comment box and contact form. Does nothing until RK_API is set in config.js */
(function () {
  var API = window.RK_API;
  if (!API) return;

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in (attrs || {})) e.setAttribute(k, attrs[k]);
    if (html) e.innerHTML = html;
    return e;
  }
  function post(data, ok, fail) {
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json(); })
      .then(function (j) { j.ok ? ok() : fail(j.error || 'Sorry, something went wrong.'); })
      .catch(function () { fail('Could not send. Please check your internet and try again.'); });
  }
  function form(kind, page, onDone) {
    var f = el('form', { 'class': 'cform' });
    var contact = kind === 'contact';
    f.innerHTML =
      '<label>Your name<input name="name" maxlength="60" required></label>' +
      (contact ? '<label>Your email<input name="email" type="email" maxlength="120" required></label>' : '') +
      '<label>' + (contact ? 'Your message' : 'Your comment') + '<textarea name="text" rows="4" maxlength="1500" required></textarea></label>' +
      '<div class="hp" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div>' +
      '<button type="submit">' + (contact ? 'Send message' : 'Post comment') + '</button><p class="cmsg" role="status"></p>';
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var btn = f.querySelector('button'), msg = f.querySelector('.cmsg');
      var d = { type: kind, page: page, name: f.name.value, text: f.text.value, website: f.website.value };
      if (contact) d.email = f.email.value;
      btn.disabled = true; msg.className = 'cmsg'; msg.textContent = 'Sending...';
      post(d, function () {
        f.reset(); btn.disabled = false; msg.className = 'cmsg good';
        msg.textContent = contact ? 'Thank you! Your message has been sent.' : 'Thank you! Your comment will appear after it is approved.';
      }, function (err) { btn.disabled = false; msg.className = 'cmsg bad'; msg.textContent = err; });
    });
    return f;
  }

  /* contact page */
  var box = document.getElementById('contact-form');
  if (box) { box.appendChild(form('contact', '', null)); return; }

  /* recipe pages */
  var path = location.pathname, key = path.split('/').pop();
  if (!/\/recipes\//.test(path) || !key || key === 'index.html' || key === 'comments.html') return;
  var sec = document.querySelector('.cmts');
  if (!sec) {
    sec = el('section', { 'class': 'cmts' }, '<h2>Comments from our readers</h2>');
    document.body.appendChild(sec);
  }
  var list = el('div', { 'class': 'newc' });
  sec.appendChild(list);
  sec.appendChild(el('h3', { 'class': 'leave' }, 'Leave a comment'));
  sec.appendChild(form('comment', key, null));

  fetch(API + '?a=comments&page=' + encodeURIComponent(key))
    .then(function (r) { return r.json(); })
    .then(function (j) {
      (j.comments || []).forEach(function (c) {
        var d = el('div', { 'class': 'cm' });
        var b = el('b'); b.textContent = c.n;
        var s = el('span'); s.textContent = c.d;
        var p = el('p'); p.textContent = c.t;
        d.appendChild(b); d.appendChild(document.createTextNode(' ')); d.appendChild(s); d.appendChild(p);
        list.appendChild(d);
      });
    }).catch(function () {});
})();
