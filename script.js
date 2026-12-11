console.log('script.js подключен');

// ===== Данные: студенты и дружба — готовы =====
// x и y — место человека на рисунке (в пикселях 640 × 400)
const PEOPLE = [
  { name: 'Айгерим', x: 70, y: 70 },
  { name: 'Данияр', x: 190, y: 40 },
  { name: 'Мадина', x: 120, y: 170 },
  { name: 'Ерасыл', x: 270, y: 130 },
  { name: 'Томирис', x: 90, y: 280 },
  { name: 'Санжар', x: 360, y: 60 },
  { name: 'Динара', x: 200, y: 360 },
  { name: 'Алихан', x: 460, y: 110 },
  { name: 'Камила', x: 300, y: 290 },
  { name: 'Бекзат', x: 420, y: 210 },
  { name: 'Асель', x: 360, y: 370 },
  { name: 'Тимур', x: 470, y: 320 },
  { name: 'Аружан', x: 570, y: 60 },
  { name: 'Нурлан', x: 610, y: 160 },
  { name: 'Жансая', x: 560, y: 250 },
  { name: 'Ернар', x: 600, y: 350 },
];

// Дружба взаимная: пара друзей связана в обе стороны
const FRIENDS = [
  ['Айгерим', 'Данияр'],
  ['Айгерим', 'Мадина'],
  ['Данияр', 'Ерасыл'],
  ['Мадина', 'Ерасыл'],
  ['Мадина', 'Томирис'],
  ['Ерасыл', 'Санжар'],
  ['Томирис', 'Динара'],
  ['Санжар', 'Алихан'],
  ['Динара', 'Камила'],
  ['Ерасыл', 'Камила'],
  ['Алихан', 'Бекзат'],
  ['Камила', 'Асель'],
  ['Бекзат', 'Тимур'],
  ['Асель', 'Тимур'],
  ['Аружан', 'Нурлан'],
  ['Нурлан', 'Жансая'],
  ['Жансая', 'Ернар'],
  ['Ернар', 'Аружан'],
];

// ===== Шаг 1. Построение графа дружбы =====
function buildGraph(edges) {
  const graph = {};

  for (const person of PEOPLE) {
    graph[person.name] = [];
  }

  for (const [a, b] of edges) {
    graph[a].push(b);
    graph[b].push(a);
  }

  return graph;
}

const GRAPH = buildGraph(FRIENDS);

// ===== Шаг 2. Обход в глубину =====
function dfs(person, visited = new Set()) {
  if (visited.has(person)) {
    return;
  }

  visited.add(person);

  for (const friend of GRAPH[person]) {
    dfs(friend, visited);
  }

  return visited;
}

// ===== Шаг 3. Обход в ширину =====
function bfs(start) {
  const queue = [start];
  const visited = new Set([start]);
  const levels = { [start]: 0 };

  while (queue.length > 0) {
    const person = queue.shift();

    for (const friend of GRAPH[person]) {
      if (!visited.has(friend)) {
        visited.add(friend);
        levels[friend] = levels[person] + 1;
        queue.push(friend);
      }
    }
  }

  return levels;
}

// ===== Шаг 4. Цепочка знакомств =====
function route(from, to) {
  const queue = [from];
  const visited = new Set([from]);
  const prev = {};

  while (queue.length > 0) {
    const person = queue.shift();

    if (person === to) {
      break;
    }

    for (const friend of GRAPH[person]) {
      if (!visited.has(friend)) {
        visited.add(friend);
        prev[friend] = person;
        queue.push(friend);
      }
    }
  }

  if (!visited.has(to)) {
    return null;
  }

  const path = [];
  let current = to;

  while (current !== undefined) {
    path.unshift(current);
    current = prev[current];
  }

  return path;
}

// ===== Шаг 5. Поиск компаний =====
function findGroups() {
  const visited = new Set();
  const groups = [];

  for (const person of PEOPLE) {
    if (!visited.has(person.name)) {
      const group = dfs(person.name, visited);
      groups.push([...group]);
    }
  }

  return groups;
}

// ===== Шаг 6. Стек и очередь =====
function walk(start, useStack) {
  const list = [start];
  const visited = new Set([start]);
  const result = [];

  while (list.length > 0) {
    const person = useStack ? list.pop() : list.shift();

    result.push(person);

    for (const friend of GRAPH[person]) {
      if (!visited.has(friend)) {
        visited.add(friend);
        list.push(friend);
      }
    }
  }

  return result;
}

// ===== Состояние =====
const state = { from: 'Айгерим', to: 'Тимур' };

// ===== Элементы =====
const statsEl = document.querySelector('#stats');
const fromEl = document.querySelector('#from');
const toEl = document.querySelector('#to');
const cardEl = document.querySelector('#card');
const resultEl = document.querySelector('#result');
const pathEl = document.querySelector('#path');
const mapEl = document.querySelector('#map');
const logBody = document.querySelector('#log');
const toast = document.querySelector('#toast');

// ===== Действия кнопок: заполним по шагам =====
const ACTION_NAMES = {
  neighbors: 'Друзья',
  reach: 'Кто узнает новость',
  waves: 'Круги знакомств',
  route: 'Цепочка знакомств',
  groups: 'Компании',
  order: 'Глубина и ширина',
};
const ACTIONS = {};

ACTIONS.neighbors = () => {
  const friends = GRAPH[state.from];

  markPeople([state.from, ...friends], 'is-near');

  showResult(`${state.from}: друзей ${friends.length}`);

  console.log(`${state.from}: ${friends.join(', ')}`);

  addRow(['друзья', state.from, friends.length, '1']);
};

ACTIONS.reach = () => {
  const visited = dfs(state.from);
  const people = [...visited];

  markPeople(people, 'is-seen');

  showResult(`Новость узнают ${people.length - 1} человек`);

  console.log(`в глубину: ${people.join(' → ')}`);

  addRow(['новость', state.from, people.length - 1, people.length]);
};

ACTIONS.waves = () => {
  const levels = bfs(state.from);
  const people = Object.keys(levels);

  markPeople(people, 'is-near');
  setBadges(levels);

  const maxLevel = Math.max(...Object.values(levels));

  for (let i = 0; i <= maxLevel; i++) {
    const names = people.filter((name) => levels[name] === i);

    console.log(`круг ${i}: ${names.join(', ')}`);
    addRow([`круг ${i}`, names.join(', '), names.length, i]);
  }

  showResult(`Кругов знакомств: ${maxLevel + 1}`);
};

ACTIONS.route = () => {
  const path = route(state.from, state.to);

  if (path === null) {
    showResult('Эти люди не связаны даже через знакомых');
    showToast('Эти люди не связаны даже через знакомых');
    pathEl.textContent = '';
    markPeople([], 'is-path');
    markLinks([]);
    console.log('Сообщение: Эти люди не связаны даже через знакомых');
    return;
  }

  pathEl.textContent = path.join(' → ');

  markPeople(path, 'is-path');
  markLinks(path);

  showResult(`Цепочка: ${path.join(' → ')}`);

  console.log(path.join(' → '));

  addRow(['цепочка', path[0], path.length, path.join(' → ')]);
};

ACTIONS.groups = () => {
  const groups = findGroups();

  clearMap();

  groups.forEach((group, index) => {
    console.log(`компания ${index + 1}: ${group.join(', ')}`);

    addRow([
      `компания ${index + 1}`,
      group.join(', '),
      group.length,
      index + 1
    ]);

    markPeople(group, 'is-near');
  });

  showResult(`Компаний: ${groups.length}`);
};

ACTIONS.order = () => {
  const stackOrder = walk(state.from, true);
  const queueOrder = walk(state.from, false);

  console.log(`стек: ${stackOrder.join(' → ')}`);
  console.log(`очередь: ${queueOrder.join(' → ')}`);

  addRow([
    'стек',
    state.from,
    stackOrder.length,
    stackOrder.join(' → ')
  ]);

  addRow([
    'очередь',
    state.from,
    queueOrder.length,
    queueOrder.join(' → ')
  ]);

  markPeople(stackOrder, 'is-near');

  showResult(
    `Стек: ${stackOrder.length} человек. Очередь: ${queueOrder.length} человек.`
  );
};

// ===== Рисунок: люди и дружба — готово =====
const SVG = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs) {
  const el = document.createElementNS(SVG, tag);
  for (const key in attrs) {
    el.setAttribute(key, attrs[key]);
  }
  return el;
}

function findPerson(name) {
  return PEOPLE.find((c) => c.name === name);
}

function renderMap() {
  const svg = svgEl('svg', { viewBox: '0 0 640 400', class: 'map-svg' });
  for (const pair of FRIENDS) {
    const a = findPerson(pair[0]);
    const b = findPerson(pair[1]);
    const line = svgEl('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y });
    line.setAttribute('class', 'link');
    line.setAttribute('data-link', pair.join('|'));
    svg.append(line);
  }
  for (const person of PEOPLE) {
    const g = svgEl('g', { class: 'person', 'data-person': person.name });
    g.append(svgEl('circle', { cx: person.x, cy: person.y, r: 7 }));
    const label = svgEl('text', { x: person.x, y: person.y + 20 });
    label.setAttribute('class', 'label');
    label.textContent = person.name;
    const badge = svgEl('text', { x: person.x + 9, y: person.y - 9 });
    badge.setAttribute('class', 'badge');
    g.append(label, badge);
    svg.append(g);
  }
  mapEl.innerHTML = '';
  mapEl.append(svg);
}

// ===== Подсветка на рисунке — готово =====
// Класс получают люди из списка names, у остальных он снимается
function markPeople(names, cls) {
  for (const g of mapEl.querySelectorAll('.person')) {
    const name = g.getAttribute('data-person');
    g.classList.toggle(cls, names.includes(name));
  }
}

// Линии цепочки: между соседними людьми списка path
function markLinks(path) {
  const pairs = [];
  for (let i = 1; i < path.length; i++) {
    pairs.push(path[i - 1] + '|' + path[i]);
    pairs.push(path[i] + '|' + path[i - 1]);
  }
  for (const line of mapEl.querySelectorAll('.link')) {
    const key = line.getAttribute('data-link');
    line.classList.toggle('is-path', pairs.includes(key));
  }
}

// Числа у людей: { 'Айгерим': 0, 'Мадина': 1 }; {} — стереть
function setBadges(numbers) {
  for (const g of mapEl.querySelectorAll('.person')) {
    const n = numbers[g.getAttribute('data-person')];
    g.querySelector('.badge').textContent = n === undefined ? '' : n;
  }
}

function clearMap() {
  for (const cls of ['is-near', 'is-seen', 'is-path', 'is-other']) {
    markPeople([], cls);
  }
  markLinks([]);
  setBadges({});
  markPeople([state.from], 'is-from');
  markPeople([state.to], 'is-to');
}

// ===== Вывод: карточка, результат, журнал, сообщение — готово =====
function fillSelects() {
  for (const select of [fromEl, toEl]) {
    PEOPLE.forEach((c) => {
      const option = document.createElement('option');
      option.value = c.name;
      option.textContent = c.name;
      select.append(option);
    });
  }
  fromEl.value = state.from;
  toEl.value = state.to;
}

function showCard() {
  cardEl.textContent = `${state.from} → ${state.to}`;
}

function showResult(text) {
  resultEl.textContent = text;
}

function addRow(cells) {
  const tr = document.createElement('tr');
  cells.forEach((text) => {
    const td = document.createElement('td');
    td.textContent = text;
    tr.append(td);
  });
  logBody.append(tr);
}

let toastTimer = 0;

function showToast(text) {
  toast.textContent = text;
  toast.classList.add('is-visible');
  console.log('Сообщение:', text);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2500);
}

// ===== Выбор людей: списки и клик по рисунку — готово =====
function choose() {
  state.from = fromEl.value;
  state.to = toEl.value;
  pathEl.textContent = '';
  showCard();
  clearMap();
}

fromEl.addEventListener('change', choose);
toEl.addEventListener('change', choose);

mapEl.addEventListener('click', (event) => {
  const g = event.target.closest('.person');
  if (g !== null) {
    fromEl.value = g.getAttribute('data-person');
    choose();
  }
});

// ===== Кнопки: действие — в data-action =====
document.querySelector('#app').addEventListener('click', (event) => {
  const btn = event.target.closest('[data-action]');
  if (btn === null) {
    return;
  }
  const action = btn.dataset.action;
  const handler = ACTIONS[action];
  if (handler === undefined) {
    showToast(`«${ACTION_NAMES[action]}» пока не написано`);
    return;
  }
  handler();
});

// ===== Запуск =====
statsEl.textContent = `Людей: ${PEOPLE.length}, дружб: ${FRIENDS.length}`;
fillSelects();
renderMap();
choose();
