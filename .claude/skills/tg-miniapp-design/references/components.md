# Компоненты

Стили в `components.css`, помощники в `ui.js`. Разметку копируй, имена классов не меняй.

## Каркас
```html
<main class="page">
  <header class="top"><a class="back" href="dashboard.html"><svg class="i"><use href="#back"/></svg>Назад</a><h1>Пометки <small>20</small></h1></header>
  <div class="find">
    <label class="field"><svg class="i"><use href="#search"/></svg><span class="sr">Поиск</span><input type="search" placeholder="Введите название"></label>
    <button class="icon-btn" aria-label="Фильтры"><svg class="i"><use href="#tune"/></svg><span class="badge" hidden></span></button>
  </div>
</main>
```
Ширина до 480 px, по центру. У кнопки фильтра `data-on` и число в `.badge`, когда есть условия.

## Переключатели
- `.seg` — всегда выбран один вариант: период, режим. Мелкий текст: `.seg-s`. С заливкой: `.seg-pill`, один на экран.
- `.toggle` — одно условие да/нет с квадратной отметкой: `<button class="toggle" aria-pressed="true"><i>…check…</i>Уникальных</button>`.
- `.chip` — условие: `aria-pressed`, исключено `data-mode="not"`, пустое `data-empty`. Число внутри: `<span class="n">`. Применённое с крестиком: `.chip-on.chip-x`.

## Карточки и строки
- `.card` — карточка списка, две колонки. Ссылка `.id` накрывает всю карточку, отдельная кнопка `.ext` лежит поверх неё.
- `.cells > .cell` — сетка показателей на главной. Сейчас стили в `dashboard.html`; если сетка нужна на втором экране, перенеси их в `components.css`.
- `.rows > .row` — список «иконка, название, значение справа»: показатели с длинными названиями.
- `.agents > button` — сотрудник: кружок, `#username` в `b`, число тикетов в `em`, галочка у отвечающего, стрелка. Нажатие открывает окно сотрудника. `.on` — отвечает сейчас, `.away` — не в сети.
- `.flow` — карточка с цифрами `.kpis` слева и кругом `.ring` справа.
- `.card.order` — карточка ордера из трёх строк: ID и объект, комментарий `.tag` с решёткой и сумма, нижняя строка — `statusPill` и `gateTag` слева, время справа. Длинный текст обрезает `.cut`.
- `.card .foot` — нижняя строка карточки клика во всю ширину: слева `statusPill` и `gateTag`, справа `.msg` (или `.msg.fresh` для новых сообщений); переносится при нехватке места.
- `.scope` — ряд «период и отметка» над цифрами.
- `.tag` — пометка, `statusPill(key)` — статус, `gateTag(i)` — шлюз цветным квадратом (список `GATES`), `themeDot(key)` — кружок темы, `.flag.DE` — флаг страны.
- Хаб «Панель управления» (`index.html`) и витрина (`components.html`) собраны из `.rows > .row` и `.rows > a.row`/`button.row` со стрелкой `#next`; вся навигация и настройки — ссылками-строками.

## Окно снизу
```html
<dialog class="sheet sheet-auto" aria-labelledby="t1">
  <header class="sheet-head"><h2 id="t1">Фильтры</h2><button class="icon-btn" aria-label="Закрыть"><svg class="i"><use href="#x"/></svg></button></header>
  <div class="sheet-body"><section class="group"><h3>Тема</h3><div class="chips"></div></section></div>
  <footer class="sheet-foot"><div><button class="btn">Сбросить</button><button class="btn btn-main">Показать 20</button></div></footer>
</dialog>
```
Открывать `showModal()`. `sheet-auto` — высота по содержимому, без него 92% экрана. Нажатие на фон закрывает. Опасное действие: `.btn-bad`. `sheet-full` — весь экран, для самостоятельного раздела. Подтверждение: `ask(заголовок, текст, действие, кнопка)` из `ui.js`, своей разметки не нужно; без четвёртого значения кнопка красная «Удалить».

Фильтр держит две копии условий: `state` применён, `draft` меняется в шторке. Закрытие без кнопки «Показать» ничего не применяет.

## Чат
`.msg` клиент слева, `.msg.mine` поддержка справа, `.is-auto` автоответ, `.gone` удалено. Перевод — `<p lang="ru">` внутри `.bubble`. Под своим сообщением: плюс (в шаблоны), бак, имя, время, галочки `tick(state)`: `sent`, `got`, `seen`. Меню `.menu` открывается правой кнопкой, долгим нажатием или Enter. Ответ показывает цитату `.quote`.

## График
Кольцо: весь круг — ссылки, поверх переходы, поверх нажатия. Значения слева столбиком, круг справа забирает остальную ширину. Второй вид — столбцы `.plot`, выбор пальцем или стрелками. Процентов и чисел на самих дугах нет, они стоят рядом.

## Помощники `ui.js`
`$`, `$$`, `ico(имя, класс)`, `fmt`, `money`, `plural`, `msk`, `mskClock`, `esc`, `toast(текст)`, `copyText(текст, уведомление)`, `chime()` — звук нового сообщения, `store.get/set` — данные на время сеанса.
