const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Mobile menu
const links = $('#links'), menu = $('#menu');
const setMenu = (open) => {
  links.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
};
menu.addEventListener('click', () => setMenu(!links.classList.contains('open')));
$$('#links a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// Active section indicator
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    $$('#links a[href^="#"]').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  });
}, { rootMargin: '-40% 0px -55% 0px' });
$$('main section[id]').forEach(s => sectionObserver.observe(s));

// Subtle entrance animation (with a fallback so nothing stays hidden)
const reveal = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); }
  });
}, { threshold: 0.12 });
$$('.reveal').forEach(el => reveal.observe(el));
setTimeout(() => $$('.reveal:not(.in)').forEach(el => el.classList.add('in')), 2500);

// Contact form (Formspree)
const form = $('#form'), status = $('#status'), send = $('#send');
const say = (msg, cls = '') => { status.textContent = msg; status.className = 'status ' + cls; };
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (!$$('[required]', form).every(f => f.value.trim())) return say('Please fill in all fields before sending.', 'err');
  send.disabled = true; say('Sending…');
  try {
    const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    if (res.ok) { say("Message sent. I'll get back to you soon.", 'ok'); form.reset(); }
    else {
      const data = await res.json().catch(() => null);
      say(data?.errors?.map(x => x.message).join(', ') || 'Something went wrong. Please try again or email me directly.', 'err');
    }
  } catch { say('Network error. Please check your connection and try again.', 'err'); }
  finally { send.disabled = false; }
});

// Footer year
$('#year').textContent = new Date().getFullYear();
