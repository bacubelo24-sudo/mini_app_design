# Работа внутри Telegram

Эталонные страницы открываются в обычном браузере и скрипт Telegram не подключают. Для запуска в Telegram добавь его первым в `<head>`, до `theme.js`:

```html
<script src="https://telegram.org/js/telegram-web-app.js"></script>
<script src="theme.js"></script>
```

После этого `theme.js` красит шапку Telegram в цвет темы. Сама тема от Telegram не зависит: по умолчанию тёмная, дальше по выбору человека. Вне Telegram `initData` пустая, и код ничего не вызывает.

```js
const tg = tgApp();           /* null вне Telegram */
tg?.ready(); tg?.expand();
```

- **Назад.** По умолчанию работает наша кнопка `.back`. Если включаешь кнопку Telegram (`tg.BackButton.show()`, `tg.BackButton.onClick(...)`), скрой нашу: две кнопки «Назад» рядом путают.
- **Жест закрытия.** В чате и шторках прокрутка вниз может свернуть приложение. `tg.disableVerticalSwipes()` есть с версии 7.7, проверяй `tg.isVersionAtLeast('7.7')`.
- **Внешние ссылки** открывай через `tg.openLink(url)`, ссылки `t.me` через `tg.openTelegramLink(url)`.
- **Вибрация.** `tg.HapticFeedback.notificationOccurred('success')` после сохранения, `impactOccurred('light')` на открытие меню долгим нажатием. Не на каждое касание.
- **Отступы.** Низ уже учитывает `env(safe-area-inset-bottom)`. В полноэкранном режиме (с 8.0) добавь сверху `var(--tg-safe-area-inset-top)` и `var(--tg-content-safe-area-inset-top)`.
- **Звук.** Браузер разрешает его только после первого касания, `chime()` это учитывает. Приложение в фоне звук не сыграет: для этого нужно сообщение от бота.
- **Буфер обмена** доступен не везде, поэтому `copyText` при отказе показывает уведомление.
- **Безопасность.** `initDataUnsafe` нельзя считать проверенной. Кто пользователь, решает сервер по подписи `initData`.

Проверь на iPhone и Android внутри Telegram: долгое нажатие, клавиатуру в чате, прокрутку шторки. Настольный браузер этого не покажет.
