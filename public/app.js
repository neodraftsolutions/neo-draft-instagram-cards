'use strict';

const byId = id => document.getElementById(id);
const reserved = new Set([
  'accounts', 'about', 'api', 'challenge', 'developer', 'direct', 'explore',
  'legal', 'oauth', 'p', 'privacy', 'reel', 'reels', 'share', 'stories',
  'terms', 'tv', 'web'
]);

function profileURL(value, allowHandle = false) {
  let name;
  if (allowHandle && /^@?[a-z0-9._]+$/i.test(value)) {
    name = value.replace(/^@/, '');
  } else {
    if (/[\\\s]/.test(value)) return null;
    try {
      const url = new URL(value);
      if (!['https://www.instagram.com', 'https://instagram.com'].includes(url.origin) ||
          url.username || url.password) return null;
      name = url.pathname.match(/^\/([a-z0-9._]+)\/?$/i)?.[1];
    } catch { return null; }
  }
  if (!name || !/^[a-z0-9_](?:[a-z0-9._]{0,28}[a-z0-9_])?$/i.test(name) ||
      name.includes('..') || reserved.has(name.toLowerCase())) return null;
  return 'https://www.instagram.com/' + name.toLowerCase() + '/';
}

function show(title, detail) {
  byId('title').textContent = title;
  byId('detail').textContent = detail;
  byId('message').hidden = false;
}

function showActivationForm(id) {
  const form = byId('activation');
  const error = byId('form-error');
  byId('card-id').textContent = id;
  form.hidden = false;

  form.addEventListener('submit', event => {
    event.preventDefault();
    const business = form.elements.business.value.trim();
    const destination = profileURL(form.elements.profile.value.trim(), true);
    if (!business || !destination) {
      error.textContent = !business ? 'Enter your business name.' :
        'Enter an Instagram profile link or @username.';
      error.hidden = false;
      form.elements[business ? 'profile' : 'business'].focus();
      return;
    }
    error.hidden = true;
    const text = [
      'Hi Neo Draft Solutions, please activate my Instagram card.',
      '',
      'Card ID: ' + id,
      'Business name: ' + business,
      'Instagram profile: ' + destination
    ].join('\n');
    location.href = 'https://wa.me/916361222602?text=' + encodeURIComponent(text);
  });
}

(async () => {
  const id = location.pathname.replace(/^\/|\/$/g, '');
  if (!id) {
    show('Instagram cards', 'Scan your Neo Draft Solutions Instagram card to get started.');
    return;
  }
  if (!/^NDSIG\d{4}$/.test(id)) {
    show('Card not found', 'Check the ID printed on your card.');
    return;
  }

  try {
    const response = await fetch('/redirects.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('Mapping unavailable');
    const cards = await response.json();
    const card = Object.hasOwn(cards, id) ? cards[id] : null;
    if (!card) {
      show('Card not found', 'Check the ID printed on your card.');
    } else if (card.status === 'Active') {
      const destination = profileURL(card.destinationUrl);
      if (!destination) throw new Error('Invalid Instagram profile URL');
      location.replace(destination);
    } else if (card.status === 'Unassigned') {
      show('Your card is not activated yet.', 'Enter your business name and Instagram profile to request activation.');
      showActivationForm(id);
    } else {
      show('This Instagram card is unavailable.', 'Contact your card provider for assistance.');
    }
  } catch {
    show('We couldn’t open this card.', 'Check your connection and scan again in a moment.');
  }
})();
