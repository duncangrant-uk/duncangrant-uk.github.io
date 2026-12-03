const theme = document.querySelector('#theme');
const page = document.documentElement;

function applyTheme(mode) {
  page.dataset.theme = mode;
  const next = mode === 'dark' ? 'light' : 'dark';
  theme.setAttribute('aria-label', 'Switch to ' + next + ' mode');
  theme.title = theme.getAttribute('aria-label');
}

let preference = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
try {
  preference = localStorage.getItem('theme') || preference;
} catch {
  // Storage may be disabled in a private browser window.
}
applyTheme(preference);
theme.hidden = false;
theme.addEventListener('click', () => {
  applyTheme(page.dataset.theme === 'dark' ? 'light' : 'dark');
  try {
    localStorage.setItem('theme', page.dataset.theme);
  } catch {
    // The theme still works for this visit.
  }
});

document.querySelector('#year').textContent = new Date().getFullYear();
const copy = document.querySelector('#copy');
const feedback = document.querySelector('#feedback');
let feedbackTimer;
if (navigator.clipboard?.writeText) {
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    const email = document.querySelector('.email');
    try {
      await navigator.clipboard.writeText(email.textContent.trim());
      feedback.textContent = 'Email address copied';
    } catch {
      window.getSelection().selectAllChildren(email);
      feedback.textContent = 'Address selected. Use Copy to finish.';
    }
    clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(() => { feedback.textContent = ''; }, 3000);
  });
}
