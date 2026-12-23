const screen = document.querySelector('#screen');
const views = document.querySelectorAll('.views button');
for (const button of views) {
  button.addEventListener('click', () => {
    screen.src = '/vela/images/' + button.dataset.image + '.png';
    screen.alt = button.dataset.alt;
    for (const view of views) view.setAttribute('aria-pressed', String(view === button));
  });
}
