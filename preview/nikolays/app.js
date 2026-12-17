const $ = (s) => document.querySelector(s),
  box = $("#box"),
  panel = $("#inside"),
  a = $("#arrival"),
  d = $("#departure"),
  form = $("#booking");
const ids = [26, 0, 11, 24, 28, 27, 6, 8, 18, 31, 20, 22, 39, 37, 40, 15, 35, 1, 38, 17],
  names = [
    "Фонтан под деревьями",
    "Домики в саду",
    "Солнечный двор",
    "Вход в домик",
    "Шезлонг в тени",
    "Беседка с креслами",
    "Стол под зонтом",
    "Диваны и большой стол",
    "Беседка с цветными окнами",
    "Дорожка к домику",
    "Фонтан со стороны дома",
    "Две отдельные кровати",
    "Кровати у окна",
    "Комната с ковром",
    "Двуспальная кровать",
    "Общая кухня",
    "Плита и микроволновка",
    "Закат на Чёрном море",
    "Общий душ",
    "Общий туалет",
  ];
const src = (i) => "photos/" + ids[i] + ".webp",
  controls =
    '<button class="prev" aria-label="Предыдущая фотография"></button><span></span><button class="next" aria-label="Следующая фотография"></button>';
let slide = 0,
  pic = 0;
function modal(html, view = false) {
  box.classList.toggle("viewer", view);
  panel.innerHTML = html;
  if (!box.open) box.showModal();
  box.scrollTop = 0;
}
$(".close").onclick = () => box.close();
box.onclick = (e) => {
  if (e.target === box) box.close();
};
const groups = {
  seating: [7, 8, 5, 6],
  all: [...ids.slice(0, 17).map((_, i) => i), 18, 19, 17],
  garden: ids.slice(0, 11).map((_, i) => i),
  twin: [11, 12, 13],
  wide: [14],
  kitchen: [15, 16],
  wash: [18, 19],
};
let sequence = groups.all;
function show(i) {
  pic = (i + sequence.length) % sequence.length;
  const n = sequence[pic];
  modal(
    '<div class="frame"><div class="edges"><img alt=""></div></div><div class="row">' + controls + "</div>",
    true,
  );
  const img = panel.querySelector("img");
  img.onload = () => img.parentElement.style.setProperty("--ratio", img.naturalWidth / img.naturalHeight);
  img.src = src(n);
  img.alt = names[n];
  img.dataset.photo = ids[n];
  panel.querySelector("span").textContent = pic + 1 + " / " + sequence.length;
  panel.querySelectorAll("button").forEach((b) => (b.hidden = sequence.length === 1));
  panel.querySelector(".next").onclick = () => show(pic + 1);
  panel.querySelector(".prev").onclick = () => show(pic - 1);
}
$("#mosaic").innerHTML = [2, 8, 5, 7, 17]
  .map(
    (i) =>
      '<button data-pic="' +
      i +
      '"><img loading="lazy" src="' +
      src(i) +
      '" alt="' +
      names[i] +
      '"></button>',
  )
  .join("");
$("#seating").innerHTML = groups.seating
  .map(
    (i) =>
      '<button type="button" data-pic="' +
      i +
      '" data-group="seating"><img loading="lazy" src="' +
      src(i) +
      '" alt="' +
      names[i] +
      '"></button>',
  )
  .join("");
document.querySelectorAll("[data-pic]").forEach((b) => {
  const index = Number(b.dataset.pic);
  const img = b.querySelector("img");
  if (img) img.dataset.photo = ids[index];
  b.onclick = () => {
    sequence = groups[b.dataset.group || "all"];
    show(sequence.indexOf(index));
  };
});
const mobile = matchMedia("(max-width:740px)");
function move(n) {
  slide = (slide + n + 4) % 4;
  const i = [2, 1, 9, 3][slide];
  const cover = $("#cover");
  cover.src = src(i);
  cover.alt = names[i];
  cover.dataset.photo = ids[i];
  $("#num").innerHTML = "0" + (slide + 1) + " &nbsp; / &nbsp; 04";
}
mobile.addEventListener("change", () => move(0));
move(0);
$(".next").onclick = () => move(1);
$(".prev").onclick = () => move(-1);
box.onkeydown = (e) => {
  if (box.classList.contains("viewer") && ["ArrowLeft", "ArrowRight"].includes(e.key))
    show(pic + (e.key === "ArrowRight" ? 1 : -1));
};
for (let el of [box, $(".hero")]) {
  let x, y;
  el.ontouchstart = (e) => {
    x = e.touches[0].clientX;
    y = e.touches[0].clientY;
  };
  el.ontouchend = (e) => {
    let dx = x - e.changedTouches[0].clientX;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(y - e.changedTouches[0].clientY)) {
      let step = Math.sign(dx);
      if (el === box) {
        if (box.classList.contains("viewer")) show(pic + step);
      } else move(step);
    }
  };
}
function menu(open) {
  $("#links").classList.toggle("open", open);
  $("#menu").setAttribute("aria-expanded", open);
}
$("#menu").onclick = () => menu(!$("#links").classList.contains("open"));
$("#links").onclick = () => menu(false);
const day = 86400000,
  today = () => new Date(Date.now() + 10800000).toISOString().slice(0, 10),
  next = (v) => new Date(Date.parse(v) + day).toISOString().slice(0, 10);
a.min = a.value = today();
d.min = d.value = next(a.value);
a.onchange = () => {
  if (a.value && a.validity.valid) {
    d.min = next(a.value);
    if (d.value <= a.value) d.value = d.min;
  }
};
let adults = 2,
  children = 0,
  ages = [],
  room = "";
const notes = new Map(),
  caps = new Map();
const words = (n, arr) =>
  n + " " + arr[n % 100 > 10 && n % 100 < 15 ? 2 : n % 10 === 1 ? 0 : n % 10 >= 2 && n % 10 <= 4 ? 1 : 2];
function summary() {
  return (
    words(adults, ["взрослый", "взрослых", "взрослых"]) +
    (children ? ", " + words(children, ["ребёнок", "ребёнка", "детей"]) : "")
  );
}
function guests() {
  let x = adults,
    kids = ages.slice();
  function draw() {
    const line = (name, v, min, max) =>
      '<div class="row"><span>' +
      name +
      '</span><button aria-label="Уменьшить — ' +
      name +
      '" ' +
      (v <= min ? "disabled" : "") +
      ">−</button>" +
      v +
      '<button aria-label="Добавить — ' +
      name +
      '" ' +
      (v >= max ? "disabled" : "") +
      ">+</button></div>";
    modal(
      "<h3>Кто приедет?</h3>" +
        line("Взрослые", x, 1, 12) +
        line("Дети", kids.length, 0, 8) +
        kids
          .map(
            (n, i) =>
              '<label class="row">Возраст ребёнка ' +
              (i + 1) +
              '<select required><option value="" disabled ' +
              (n == null ? "selected" : "") +
              ">Выберите</option>" +
              Array.from(
                { length: 18 },
                (_, j) =>
                  '<option value="' +
                  j +
                  '" ' +
                  (n === j ? "selected" : "") +
                  ">" +
                  (j ? words(j, ["год", "года", "лет"]) : "До года") +
                  "</option>",
              ).join("") +
              "</select></label>",
          )
          .join("") +
        '<p class="notice" ' +
        (x + kids.length > 3 ? "" : "hidden") +
        '>Уточним у Николая, как разместиться в нескольких домиках. Для большой группы можно указать остальных гостей в вопросе.</p><button class="primary">Готово</button>',
    );
    panel.querySelectorAll(".row button").forEach(
      (b, i) =>
        (b.onclick = () => {
          if (i < 2) x += i ? 1 : -1;
          else if (i === 2) kids.pop();
          else kids.push(null);
          draw();
          panel.querySelectorAll(".row button")[i].focus();
        }),
    );
    panel.querySelectorAll("select").forEach((s, i) => (s.onchange = () => (kids[i] = Number(s.value))));
    panel.querySelector(".primary").onclick = () => {
      for (const s of panel.querySelectorAll("select")) if (!s.reportValidity()) return;
      adults = x;
      ages = kids;
      children = kids.length;
      update();
      box.close();
    };
  }
  draw();
}
$("#guests").onclick = guests;
const date = (v) => v.split("-").reverse().join(".");
const pretty = (v) =>
  new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(v))
    .replace(/\s*г\.$/, "");
const months = "января февраля марта апреля мая июня июля августа сентября октября ноября декабря".split(" ");
function stay(from, to) {
  const start =
    from.slice(0, 7) === to.slice(0, 7)
      ? Number(from.slice(-2))
      : from.slice(0, 4) === to.slice(0, 4)
        ? pretty(from).slice(0, -5)
        : pretty(from) + " года";
  return "с " + start + " по " + pretty(to) + " года";
}
// Read each mention against the current stay. Never chain replacements through an intermediate date.
const dayToken = String.raw`(?:0?[1-9]|[12]\d|3[01])`;
const monthToken = "(?:" + months.join("|") + ")";
const dateToken = String.raw`(?:\d{4}-\d{2}-\d{2}|${dayToken}[./-](?:0?[1-9]|1[0-2])(?:[./-](?:\d{4}|\d{2}))?|${dayToken}(?:-го)?(?:\s+${monthToken}(?:\s+\d{4}(?:\s+года)?)?)?)`;
const when = new RegExp(
  String.raw`(?<![\d:.,/])(${dateToken})(?:\s*(по|до|[-–—])\s*(${dateToken}))?(?![\d:]|[.,/]\d)`,
  "giu",
);
function readDate(str) {
  if (/^\d{4}-/.test(str)) return str.split("-").reverse().map(Number);
  const [day, number, year] = str.match(/\d+/g).map(Number);
  const month = months.findIndex((name) => str.toLowerCase().includes(name)) + 1;
  return [day, month || number, month ? number : year];
}
function matches(parts, iso) {
  const vals = iso.split("-").reverse().map(Number);
  return parts.every((v, i) => !v || vals[i] === v || (i === 2 && v === vals[i] % 100));
}
function corrected(text, from, to, previous) {
  return text.replace(when, (whole, left, sep, right, offset) => {
    const before = text.slice(0, offset);
    const after = text.slice(offset + whole.length);
    if (/^\s*(?:кг|килограмм|час|машин|минут|руб|₽|ноч|взросл|лет|дней)/iu.test(after)) return whole;
    const arrive =
      /(?:заезд|заезжаем|приедем|приеду|приезд|заселение|прилетаем|заселяемся)\s*(?:на|с)?\s*[:—-]?\s*$/iu.test(
        before,
      );
    const leave = /(?:выезд|отъезд|выселение|уедем|уезжаем|уеду|выезжаем)\s*(?:до|по)?\s*[:—-]?\s*$/iu.test(
      before,
    );
    const x = readDate(left);
    if (right) {
      const y = readDate(right);
      if (!x[1] && !y[1] && x[0] <= 23 && y[0] <= 24 && /^до$/iu.test(sep) && !/-го/iu.test(whole))
        return whole;
      if (
        /(?<![а-яё])(?:вместо|или|альтернатив|можно ли вместо|а если|муж|жена|друзья|родители)[^.!?\n]*$/iu.test(
          before,
        )
      )
        return whole;
      if (
        !x[1] &&
        !y[1] &&
        !/(?:^|\s)с\s*$/iu.test(before) &&
        !arrive &&
        !/(?:будем|отдыхаем|даты)\s*[:—-]?\s*$/iu.test(before)
      )
        return whole;
      if (matches(x, from) && matches(y, to)) return whole;
      return date(from) + (/по|до/i.test(sep) ? " по " : " – ") + date(to);
    }
    if (!x[1] && !/-го/i.test(left) && !arrive && !leave) return whole;
    let target = leave ? to : arrive ? from : null;
    if (!target) {
      if (matches(x, from) || matches(x, to)) return whole;
      if (matches(x, previous[0])) target = from;
      else if (matches(x, previous[1])) target = to;
    }
    return target && !matches(x, target) ? date(target) : whole;
  });
}
const species = [
  /собак|собач|щен|п[её]с(?:ик|(?=$|[^а-я]))|пса(?![а-я])|псом|шпиц|йорк|чихуахуа/iu,
  /кош[ке]|кот[её]н|(?:^|[^а-я])кот(?:а|у|ом|ик|ы|ов)?(?![а-я])/iu,
  /кролик/iu,
  /хомяк/iu,
  /попуга/iu,
  /хор[её]к|хорьк/iu,
];
function petMismatch(text, pet) {
  text = text
    .split(/(?<=[!?\n]|\.(?!\d))/u)
    .filter(
      (part) =>
        !/(?:на территории|во дворе|у вас|поблизости|по соседству|в саду).{0,30}(?:собак|кош|кот|щен)|(?:есть ли|бывают ли|живут ли).*(?:во дворе|на территории)/iu.test(
          part,
        ),
    )
    .join(" ")
    .replace(
      /(?:до|не более|не больше|максимум|ограничение|лимит)\s*[-—:]?\s*\d+(?:[.,]\d+)?\s*(?:кг|килограмм[а-я]*)/giu,
      "",
    );
  const kinds = species.filter((re) => re.test(pet.kind));
  if (kinds.length && species.some((re) => re.test(text) && !kinds.includes(re))) return true;
  const kg = Number(pet.weight.trim().replace(",", "."));
  return (
    kg > 0 &&
    Array.from(text.matchAll(/(\d+(?:[.,]\d+)?)\s*(?:кг|килограмм)/giu)).some(
      (m) => Number(m[1].replace(",", ".")) !== kg,
    )
  );
}

const tooMany = () => adults + children > (caps.get(room) || 3);
const choice = $("#choice"),
  warning = $("#warning");
function update() {
  $("#total").textContent = summary();
  choice.hidden = !room;
  choice.textContent = room ? "Домик " + room + " · Убрать ×" : "";
  warning.hidden = !tooMany();
  warning.textContent = room
    ? "В выбранном домике " +
      words(caps.get(room), ["основное место", "основных места", "основных мест"]) +
      ". Уточним у Николая, как разместить всех гостей."
    : "Для вашей компании уточним у Николая наличие нескольких домиков.";
  form.querySelector(".primary").textContent = tooMany() ? "Уточнить размещение" : "Узнать свободные даты";
}
choice.onclick = () => {
  room = "";
  update();
};
const defaultText =
  "Подскажите, пожалуйста, есть ли свободные места и сколько будет стоить проживание за весь срок?";
const petDraft = { kind: "", weight: "" };
const petChoice = $("#petChoice");
petChoice.onclick = () => {
  petChoice.hidden = true;
};
$("#askPet").onclick = () => request(true);
function request(withPet = false) {
  a.min = today();
  if (a.value && a.validity.valid) d.min = next(a.value);
  petChoice.hidden = !withPet;
  if (!form.reportValidity()) return;
  petChoice.hidden = true;
  const count = (Date.parse(d.value) - Date.parse(a.value)) / day;
  const group = tooMany(),
    single = adults === 1 && !children;
  let fixed =
    "Николай, здравствуйте!\n\n" +
    (single ? "Хочу" : "Хотим") +
    " приехать к вам " +
    stay(a.value, d.value) +
    ", на " +
    words(count, ["ночь", "ночи", "ночей"]) +
    ".";
  if (single) fixed += " Ищу домик на одного.";
  if (!single)
    fixed +=
      "\nГости — " +
      summary() +
      (children
        ? " (" + ages.map((n) => (n ? words(n, ["год", "года", "лет"]) : "до года")).join(", ") + ")"
        : "") +
      ".";
  if (room) fixed += "\n" + (group ? "Рассматриваем в том числе домик " : "Интересует домик ") + room + ".";
  if (group)
    fixed +=
      "\nПодскажите, как лучше разместиться нашей компании. Есть ли несколько свободных домиков на эти даты?";
  if (children)
    fixed += "\nПодскажите, где " + (children === 1 ? "сможет спать ребёнок" : "смогут спать дети") + "?";
  const key = withPet ? "pet:" + room : room,
    stamp = [a.value, d.value, adults, ...ages].join("|");
  const note = notes.get(key) || { text: "", stamp, custom: false, kind: petDraft.kind };
  const original = withPet
    ? "Можно ли приехать с питомцем? Подскажите, пожалуйста, какие условия и нужна ли доплата."
    : group
      ? "Сколько будет стоить проживание для всей компании за весь срок?"
      : room
        ? "Подскажите, пожалуйста, свободен ли домик на эти даты и сколько будет стоить проживание за весь срок?"
        : defaultText;
  modal(
    '<h3>Запрос Николаю</h3><p id="fixed"></p><button class="under" id="edit">Изменить даты и гостей</button><label class="question">Ваш вопрос<textarea></textarea></label><button id="kitchenFee" class="under">Спросить об оплате кухни</button><div class="notice" id="conflict" role="alert" hidden><div id="changed"></div><button id="refresh" class="under">Обновить даты в вопросе</button> <button class="under" id="fixPet" hidden>Исправить вопрос</button><button class="under" id="confirm">Оставить как есть</button></div><div class="messengers"><a class="wa" target="_blank" rel="noopener" href="https://wa.me/79184090204"><svg><use href="#waicon"/></svg>WhatsApp</a><button type="button" class="maxbtn"><svg><use href="#maxicon"/></svg>MAX</button></div><div class="maxhelp" hidden></div><div class="row"><a class="under" id="sms">Написать SMS</a><button class="under" id="copy">Скопировать текст</button></div><div id="status" role="status"></div><a href="tel:+79184090204">Позвонить +7 918 409-02-04</a><br><button class="under" id="number">Скопировать номер</button><p>Запрос не закрепляет домик за вами. Дождитесь подтверждения Николая.</p>',
  );
  if (withPet) {
    panel.querySelector("h3").textContent = "Отдых с питомцем";
    $("#edit").insertAdjacentHTML(
      "afterend",
      '<div class="petFields"><label>Вид питомца<input id="petKind" maxlength="60" placeholder="Например, собака"></label><label>Вес, кг<input id="petWeight" inputmode="decimal" maxlength="7" placeholder="Например, 4"></label></div><p id="petError" role="status" hidden></p>',
    );
    $("#petKind").value = petDraft.kind;
    $("#petWeight").value = petDraft.weight;
    $("#petKind").oninput = $("#petWeight").oninput = () => {
      delete note.checked;
      petDraft.kind = $("#petKind").value;
      petDraft.weight = $("#petWeight").value;
      sync();
    };
    $("#kitchenFee").hidden = true;
  } else {
    $("#kitchenFee").insertAdjacentHTML(
      "afterend",
      '<button id="addPet" class="under">Спросить о питомце</button>',
    );
    $("#addPet").onclick = () => request(true);
  }
  $("#fixed").textContent = fixed;
  const field = panel.querySelector("textarea"),
    wa = panel.querySelector(".wa"),
    sms = $("#sms"),
    max = panel.querySelector(".maxbtn");
  field.value = note.custom ? note.text : original;
  field
    .closest("label")
    .insertAdjacentHTML("afterend", '<div id="dateHint" class="notice" role="status" hidden></div>');
  const message = () => $("#fixed").textContent + "\n\n" + field.value.trim();
  const signature = () =>
    JSON.stringify([stamp, field.value, withPet && petDraft.kind, withPet && petDraft.weight]);
  let blocked = false;
  function revised() {
    return corrected(field.value, a.value, d.value, note.stamp.split("|"));
  }
  function sync() {
    let invalid = false;
    if (withPet) {
      const kind = petDraft.kind.trim(),
        weight = petDraft.weight.trim();
      invalid =
        !!weight && (!/^\d{1,4}([.,]\d{1,2})?$/.test(weight) || Number(weight.replace(",", ".")) <= 0);
      $("#petError").hidden = !invalid;
      $("#petError").textContent = invalid
        ? "Укажите вес в килограммах, например 4,5, или оставьте поле пустым."
        : "";
      $("#petWeight").setAttribute("aria-invalid", String(invalid));
      $("#fixed").textContent =
        fixed +
        (kind || weight
          ? "\n" +
            (single ? "Со мной" : "С нами") +
            " " +
            (kind || "питомец") +
            (weight && !invalid ? " весом около " + weight.replace(".", ",") + " кг" : "") +
            "."
          : "");
    }
    const val = field.value.trim();
    const previous = note.stamp.split("|");
    const mismatch = revised() !== field.value;
    const petError = withPet && petMismatch(val, petDraft);
    const changedGuests = previous.slice(2).join("|") !== [adults, ...ages].join("|");
    const changedDates = previous[0] !== a.value || previous[1] !== d.value;
    // A bare range may be an arrival window. Keep this reminder separate from validation.
    const dayPair = ([start, end]) => Number(start.slice(-2)) + "-" + Number(end.slice(-2));
    const ranges = [
      ...val.matchAll(
        /(?:^|[^а-яё])с\s+(\d{1,2})\s+до\s+(\d{1,2})(?![\d:]|[./-]\d|\s*(?:час|ч(?![а-яё])|утра|вечера|ночи|дня|кг|лет|минут))/giu,
      ),
    ];
    const previousPairs = new Set(note.ambiguous);
    if (changedDates) previousPairs.add(dayPair(previous));
    const currentPair = dayPair([a.value, d.value]);
    const rangeKey = (m) => [Number(m[1]), Number(m[2])].join("-");
    const pending = ranges.filter(
      (m) => +m[1] <= 23 && +m[2] <= 24 && previousPairs.has(rangeKey(m)) && rangeKey(m) !== currentPair,
    );
    note.ambiguous = pending.map(rangeKey);
    const hint = pending[0];
    const reminder = $("#dateHint");
    reminder.hidden = !hint || mismatch;
    reminder.textContent = reminder.hidden
      ? ""
      : "«С " +
        hint[1] +
        " до " +
        hint[2] +
        "» совпадает с прежними датами. Если это время приезда, можно добавить «часов». Если даты — проверьте их перед отправкой.";
    const checkGuests =
      changedGuests && /(?:вдво[её]м|втро[её]м|реб[её]н|дет[ией]|взросл|нас\s+\d|гост[яей])/iu.test(val);
    const checkRelative = changedDates && /(?:завтра|сегодня|послезавтра|\d+\s+ноч)/iu.test(val);
    const checkKind =
      withPet &&
      note.custom &&
      note.kind &&
      note.kind !== petDraft.kind &&
      val.toLowerCase().includes(note.kind.toLowerCase());
    const review = checkGuests || checkRelative || checkKind;
    blocked = note.checked !== signature() && (mismatch || petError || review);
    $("#conflict").hidden = !blocked;
    $("#changed").textContent = [
      mismatch ? "В вопросе другие даты. Вы выбрали " + stay(a.value, d.value) + "." : "",
      petError ? "Проверьте, о том ли питомце и весе идёт речь." : "",
      review && !mismatch && !petError
        ? "Проверьте, что ваш вопрос соответствует новым условиям поездки."
        : "",
    ]
      .filter(Boolean)
      .join(" ");
    $("#refresh").hidden = !mismatch;
    $("#fixPet").hidden = !petError;
    $("#confirm").hidden = !blocked;
    $("#status").textContent = val ? "" : "Введите вопрос.";
    const ok = val && !blocked && !invalid;
    if (ok) {
      wa.href = "https://wa.me/79184090204?text=" + encodeURIComponent(message());
      sms.href =
        "sms:+79184090204" +
        (/iPhone|iPad|iPod/.test(navigator.userAgent) ? "&" : "?") +
        "body=" +
        encodeURIComponent(message());
    } else {
      wa.removeAttribute("href");
      sms.removeAttribute("href");
      panel.querySelector(".maxhelp").hidden = true;
    }
    max.disabled = $("#copy").disabled = !ok;
    if (note.custom) {
      note.text = field.value;
      if (!blocked) {
        note.stamp = stamp;
        note.kind = petDraft.kind;
      }
      notes.set(key, note);
    }
  }
  field.oninput = () => {
    note.custom = true;
    delete note.checked;
    sync();
  };
  $("#refresh").onclick = () => {
    field.value = revised();
    field.oninput();
    field.focus();
  };
  $("#fixPet").onclick = () => {
    field.focus();
    field.scrollIntoView({ block: "center" });
  };
  $("#confirm").onclick = () => {
    if (!$("#confirm").hidden) {
      note.checked = signature();
      sync();
      field.focus();
    }
  };
  $("#kitchenFee").onclick = () => {
    if (!field.value.includes("пользование кухней")) {
      field.value = field.value.trim() + "\nВходит ли пользование кухней в стоимость?";
      field.oninput();
    }
  };
  sync();
  max.onclick = () =>
    maxOptions(panel.querySelector(".maxhelp"), () => (!max.disabled && field.value.trim() ? message() : ""));
  $("#number").onclick = () => copy("+79184090204");
  $("#copy").onclick = () => copy(message());
  $("#edit").onclick = () => {
    petChoice.hidden = !withPet;
    box.close();
    form.scrollIntoView({ block: "center" });
    a.focus({ preventScroll: true });
  };
}
form.onsubmit = (e) => {
  e.preventDefault();
  request(!petChoice.hidden);
};
document.querySelectorAll("[data-room]").forEach((b) => {
  caps.set(b.dataset.room, Number(b.dataset.capacity));
  b.onclick = () => {
    room = b.dataset.room;
    update();
    request();
  };
});
update();

async function copy(v) {
  if (!v) {
    $("#status").textContent = "Введите вопрос.";
    return;
  }
  try {
    await navigator.clipboard.writeText(v);
    $("#status").textContent = "Скопировано";
  } catch {
    let el = document.createElement("textarea");
    el.readOnly = true;
    el.value = v;
    $("#status").textContent = "Скопируйте выделенный текст вручную";
    $("#status").append(el);
    el.select();
  }
}
function maxOptions(container, read) {
  container.hidden = false;
  container.innerHTML =
    '<b>Связь через MAX</b><p>Найдите Николая по номеру +7 918 409-02-04. Если поиск по номеру закрыт, позвоните или отправьте SMS.</p><button class="under" id="app">Открыть MAX</button> · <a class="under" href="https://web.max.ru/" target="_blank" rel="noopener">Веб-версия</a>';
  container.querySelector("#app").onclick = () => {
    location.href = "max://";
  };
  if (read) {
    let hint = document.createElement("p");
    hint.textContent = "Скопируйте текст заявки и вставьте в чат.";
    container.append(hint);
    if (navigator.share) {
      hint.textContent =
        "В меню «Поделиться» выберите MAX и контакт Николая. Можно также скопировать текст вручную.";
      let b = document.createElement("button");
      b.className = "primary";
      b.textContent = "Поделиться заявкой";
      container.append(b);
      b.onclick = async () => {
        if (!read()) {
          $("#status").textContent = "Введите вопрос.";
          return;
        }
        try {
          await navigator.share({ text: read() });
        } catch (e) {
          if (e.name !== "AbortError") $("#status").textContent = "Скопируйте текст вручную.";
        }
      };
    }
  }
  container.scrollIntoView({ block: "nearest" });
}
$("#contacts .maxbtn").onclick = () => {
  modal(
    '<h3>Связаться с Николаем</h3><div class="maxhelp"></div><button class="under" id="number">Скопировать номер</button><div id="status" role="status"></div><a class="primary" href="#booking">Выбрать даты</a>',
  );
  maxOptions(panel.querySelector(".maxhelp"));
  $("#number").onclick = () => copy("+79184090204");
  panel.querySelector(".primary").onclick = () => box.close();
};
