const menu = document.querySelector('.menu');
const nav = document.querySelector('#navigation');
const mobile = matchMedia('(max-width: 800px)');
function showMenu(open) {
  nav.hidden = mobile.matches && !open;
  menu.hidden = !mobile.matches;
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}
showMenu(false);
mobile.addEventListener('change', () => showMenu(false));
menu.onclick = () => showMenu(nav.hidden);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mobile.matches && !nav.hidden) {
    showMenu(false);
    menu.focus();
  }
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener('focusin', event => {
  if (!menu.contains(event.target) && !nav.contains(event.target)) showMenu(false);
});

const layout = document.querySelector('.switch');
layout.hidden = false;
for (const button of layout.children) {
  button.onclick = () => {
    document.querySelector('.projects').classList.toggle('list', button.dataset.layout === 'list');
    for (const item of layout.children) item.setAttribute('aria-pressed', String(item === button));
  };
}

const message = document.querySelector('#message');
const feedback = document.querySelector('#feedback');
const compose = document.querySelector('#compose');
document.querySelector('.letter').hidden = false;
function updateLetter() {
  const subject = encodeURIComponent('Обсудить проект с Уляшевыми');
  compose.href = document.querySelector('#email').href + '?subject=' + subject +
    '&body=' + encodeURIComponent(message.value.trim());
  feedback.textContent = '';
}
message.oninput = updateLetter;
updateLetter();
let suggestion;
for (const link of document.querySelectorAll('.similar')) {
  link.onclick = () => {
    const example = link.dataset.example.replaceAll('«', '„').replaceAll('»', '“');
    const draft = 'Здравствуйте! Мне понравился сайт «' + example + '». Хочу обсудить похожий проект. Мы занимаемся ';
    if (!message.value.trim() || message.value === suggestion) {
      message.value = suggestion = draft;
    } else if (!message.value.includes('«'+example+'»')) {
      message.value += '\nМне понравился сайт «' + example + '».';
    }
    updateLetter();
  };
}
async function copyMessage(forMax = false) {
  if (!message.value.trim()) {
    message.focus();
    feedback.textContent = 'Сначала напишите пару слов о проекте.';
    return;
  }
  try {
    await navigator.clipboard.writeText(message.value);
    feedback.textContent = forMax ? 'Текст скопирован. Вставьте его в чат MAX.' : 'Текст скопирован. Его можно вставить в переписку.';
  } catch {
    message.select();
    feedback.textContent = 'Выделили текст. Скопируйте его через меню устройства.';
  }
}
document.querySelector('#copy').onclick = () => copyMessage();
document.querySelector('#compose-max').onclick = () => {
  if (message.value.trim()) copyMessage(true);
};

const exampleId = new URLSearchParams(location.search).get('example');
if (exampleId && location.hash === '#contact') {
  const story = [...document.querySelectorAll('.story')].find(a =>
    a.getAttribute('href') === 'portfolio/' + exampleId + '/index.html');
  story?.parentElement.querySelector('.similar').click();
}
