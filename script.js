// Switch between light and dark themes.
const theme = document.getElementById('theme');
theme.addEventListener('click', function () {
  document.body.classList.toggle('light');
  theme.textContent = document.body.classList.contains('light') ? '☾' : '☀';
});
// Rotate the short introduction.
const phrases = ['Building for the web.', 'Learning by doing.', 'Exploring open source.'];
let index = 0;
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  setInterval(function () {
    index = (index + 1) % phrases.length;
    document.getElementById('changing').textContent = phrases[index];
  }, 2800);
}
