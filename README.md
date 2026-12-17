# Готовим вкусно

## Запуск на Windows

Дважды щёлкните по `preview.cmd` или выполните в PowerShell из папки проекта

```powershell
.\preview.cmd
```

Откроется [предпросмотр](http://127.0.0.1:4173/). Пока тестируете, держите окно сервера открытым. Для остановки нажмите Ctrl+C в этом окне. Скрипт использует доступный Node.js, в том числе из комплекта Codex. Если Windows не находит `node.exe`, установите Node.js 22 или новее и откройте PowerShell заново. Устанавливать пакеты npm не требуется.

Если предпросмотр сообщает о запрете доступа к сети, остановите прежний сервер сочетанием Ctrl+C в его окне. Из обычного PowerShell в папке проекта выполните `.\preview.cmd --check-yandex`. Повторный запуск без остановки старого процесса просто открывает тот же сервер. Проверка отправляет пустой запрос без ключа и продуктов. Ответ HTTP 400 на пустой запрос подтверждает доступ к API. Для проверки ключа и каталога предусмотрена отдельная платная кнопка «Проверить подключение» в настройках. В Windows ключ действует только до перезагрузки страницы.

Выберите размер iPhone в верхнем меню. На небольшом мониторе рамка уменьшается, а размеры области приложения в CSS-пикселях сохраняются. Проверьте поиск по слову «творог», откройте сырники, нажмите сердечко, вернитесь назад и откройте избранное.

- В `Web/engine.js` находятся подбор блюд и расчёты, в `Web/app.js` — логика экранов, в `Web/style.css` — оформление.
- При сохранении в `Web` приложение автоматически перезагружается и возвращается к каталогу. Избранное хранится отдельно в каждом браузере и на iPhone.
- Папка `preview` содержит только инструменты Windows. Приложение на iPhone открывает те же файлы `Web` локально через SwiftUI и WKWebView.

## Как пользоваться

- На **Главной** отправьте «Есть макароны и яйца» или «2 яйца и 200 г макарон». Повторный ввод добавляет новые продукты и обновляет количество известных. Метки редактируются нажатием. Крестик убирает один продукт, «Очистить» удаляет весь текущий набор.
- **Рандомное блюдо** доступно только в каталоге рядом с кнопкой **Меню на день**. Подбор учитывает поисковый запрос, фильтры и переключатель **Учитывать мои продукты**. Кнопка **Ещё вариант** повторяет подбор с теми же условиями. Каталог работает без сети. При подключённом Яндексе приложение дополнительно запрашивает идею и её проверку по тарифу сервиса. Если подбор идёт без учёта запасов, модель получает ингредиенты выбранного рецепта. Запасы остаются прежними.
- Введите «хочу лимонад» или «что покушать из гречки», чтобы открыть каталог по пожеланию. Переключатель «Учитывать мои продукты» объединяет поиск и домашние запасы. В разделе «Аэрогриль» тот же переключатель ограничивает подбор блюдами для аэрогриля.
- В настройках выберите технику, продукты-исключения, тему и размер текста. Отдельно укажите, что обычно есть дома. Поле точного количества имеет приоритет над этим списком.
- В **Каталоге** кнопка **Меню на день** составляет меню из трёх блюд. Если в каталоге включено «Учитывать мои продукты» и есть домашние запасы, меню подбирается по ним. Недостающие ингредиенты можно добавить в покупки. Закрепите удачные блюда, замените другие и укажите порции на каждый приём пищи. При строгих ограничениях отдельный приём пищи может остаться пустым.
- В карточке меняйте порции, открывайте пищевую ценность, добавляйте дефицит в покупки и проходите шаги в режиме готовки. Таймер отсчитывает время по часам устройства, сигнал появляется в открытом приложении. Системных фоновых уведомлений нет.
- **Сердечко** сохраняет рецепт. Каталог и доступные изображения включены в iOS-приложение. Данные в localStorage привязаны к устройству. В Windows предпросмотр требует работающего локального сервера.

## Идеи из своих продуктов

В **Настройки → ИИ-подбор продуктов** можно выключить Яндекс. Тогда «Что приготовить?» и «Рандомное блюдо» работают только по встроенному каталогу, без запросов к сервису. Тумблер по умолчанию включён. Выбранный режим сохраняется после перезапуска. Отключение не удаляет ключ или избранное. Уже отправленный запрос может быть оплачен.

На главной введите «макароны, помидоры, яйца» и нажмите **Что приготовить?**. По умолчанию Яндекс старается использовать совместимые продукты. Для строгого подбора включите в фильтрах **ИИ использует все продукты**. Каталог ниже также показывает блюда с недостающими ингредиентами. Повторный ввод дополняет метки. Для нового набора сначала нажмите «Очистить».

Приложение учитывает только распознанные метки. Лимит запроса составляет 32 продукта. Для групп вроде «рыба» уточните вид. В начальном списке домашних запасов есть соль, вода, чёрный перец, паприка и корица. Масло можно включить вручную. При обновлении прежний стандартный список с маслом заменяется новым. Пользовательские списки сохраняются.

### Рецепт по описанию

Введите на главной «шашлык из баранины» или «кроличьи лапки с чесноком и лимонным соком» и нажмите **Что приготовить?**. Можно также ввести запрос в каталоге или в «Аэрогриле» и нажать стрелку или Enter. По мере ввода поиск работает локально. Если при отправке нет совпадений, включённый ИИ-подбор передаёт исходный текст Яндексу. При наличии результатов кнопка **Составить рецепт с Яндексом** запускает генерацию вручную. Не вводите в поиск личные данные и ключи.

Для свободного запроса название и пожелания определяют блюдо. Включите «Учитывать мои продукты», чтобы отправить Яндексу и домашние запасы. Для строгого подбора из наличия перечислите знакомые продукты через запятую на главной.

Фильтры калорий и числа покупок действуют на каталог. Для новых идей по описанию отсутствие точных расчётов не препятствует показу рецепта. Если количества и единицы удалось разобрать и проверить, доступны пересчёт и покупки. Иначе карточка содержит текстовый список на исходное число порций и шаги, её можно сохранить и открыть без сети. Для фантастических тем модель получает просьбу подобрать съедобные аналоги. При ошибке подключения или неполном ответе можно повторить запрос. Для собственной серверной установки обновите скрипты Web и перезапустите сервис.

### Расход ИИ и баланс

Откройте **Настройки → Расход ИИ и баланс**. График за 7 или 30 календарных дней учитывает числовые поля `usage` из полученных ответов Яндекса, в том числе повторных генераций, проверок рецептов и проверки ключа. Нажмите на столбец для детализации. Данные хранятся на устройстве отдельно по каталогам. История до обновления, ответы без статистики, потерянные при обрыве связи запросы и работа с других устройств в график не входят.

В разделе **Указать баланс и грант** можно ввести актуальные рублёвые суммы и срок гранта. Кнопка **Получить баланс из Яндекса** читает только денежный баланс через [BillingAccount.Get](https://yandex.cloud/ru/docs/billing/api-ref/BillingAccount/get). Для этого нужны ID платёжного аккаунта из Billing и временный IAM-токен с правом просмотра этого аккаунта. Если в Yandex Cloud CLI авторизован нужный пользователь, токен можно получить командой `yc iam create-token`. Вставляйте его только в поле IAM-токена. Приложение не сохраняет его. В Windows обращение идёт через локальный предпросмотр, на iPhone — напрямую в Billing. Проверьте сумму гранта отдельно и нажмите **Сохранить**.

Для [синхронного YandexGPT Pro 5.1](https://aistudio.yandex.ru/ru/docs/ai-studio/pricing) задана редактируемая цена 0,80 ₽ за 1 000 входящих или исходящих токенов. Оценка учитывает только указанные средства и последующие ответы приложения. Раз в день проверяйте срок и доступность гранта, если расходуете его и в других сервисах. Остаток не ограничивает генерацию.

### Личный ключ Яндекс AI Studio

1. На Windows запустите `.\preview.cmd` и откройте [предпросмотр](http://127.0.0.1:4173/). Для iPhone нужна сборка с файлом Sources/YandexConnection.swift. Отдельный сервер на телефоне не требуется.
2. Откройте **Настройки → Яндекс AI Studio**. Поле «Идентификатор каталога» заполнено значением `b1g9hkpi5e7iteo7efr4` из адреса AI Studio. Для другого каталога замените его.
3. Вставьте секретную часть API-ключа без префикса Api-Key и нажмите «Сохранить ключ» или «Сохранить на сеанс». Идентификатор самого ключа не используется. При сохранении проверяется формат. Чтобы проверить права и доступность модели до подбора блюд, нажмите «Проверить подключение». Это один короткий платный запрос к YandexGPT без продуктов и личных настроек.
4. После сохранения поля ввода исчезнут. «Проверить подключение» использует сохранённый ключ и показанный ID каталога. Для замены нажмите «Изменить ключ или каталог», введите ключ и сохраните. «Отмена» вернёт прежние настройки. Кнопка «Удалить ключ» убирает личный ключ, сохраняя избранные рецепты.
5. На главной введите «макароны, помидоры, яйца» и нажмите «Что приготовить?».

На iPhone ключ хранится в связке ключей iOS с доступом только на этом устройстве при разблокировке. Запросы уходят из приложения непосредственно в Яндекс. В предпросмотре Windows ключ находится в оперативной памяти страницы до её перезагрузки и передаётся локальному серверу 127.0.0.1 для запроса в Яндекс. Изменения в Web вызывают автообновление и завершают сеанс. Личный ключ не сохраняется в localStorage, репозитории или пакете приложения, не передаётся на настраиваемый сторонний сервер.

Используется [YandexGPT Pro 5.1](https://aistudio.yandex.ru/ru/docs/ai-studio/concepts/generation/models) через [Chat Completions с JSON](https://aistudio.yandex.ru/ru/docs/ai-studio/concepts/generation/structured-output). Для генерации сервисному аккаунту нужен доступ к каталогу с ролью `ai.languageModels.user` и ключ с областью `yc.ai.languageModels.execute` либо подходящим более широким доступом. [Настройка ключа](https://aistudio.yandex.ru/ru/docs/ai-studio/operations/get-api-key). Приложение передаёт Яндексу распознанные продукты и количества, доступную технику, ограничения, порции, фильтры, названия и способы готовки предыдущих идей. Подбор включает до трёх платных обращений. Если все варианты отклонены локально из-за формата, состава или шагов, приложение один раз запрашивает исправленный вариант с указанием причин. Подбор по запасам и обычные блюда дополнительно проверяет модель. Для фантастической темы отдельного запроса проверки нет. При отказе этой проверки приложение не повторяет генерацию автоматически. Формат и состав проверяются локально. При отклонении запроса генерации или проверки рецептов с HTTP 400 или 422 приложение один раз повторяет только этот этап без параметра `response_format`. При ошибках доступа, превышении квоты или неполном ответе повтора нет. Проверка ключа в настройках остаётся отдельным коротким запросом с простой JSON-схемой. Заголовок `x-data-logging-enabled` установлен в `false`. Аудио и исходная фраза не передаются в API подбора.

Общие правила для приложения и сервера проверяют допустимые ингредиенты, количество, выход, время, ссылки на продукты по шагам и ряд частых скрытых добавок. Дополнительно модель оценивает соответствие инструкций, безопасность и последовательность. Такие проверки могут пропускать ошибки и отклонять хорошие рецепты. Это не дегустация и не проверка поваром. Сверяйте аллергены, готовность и температуры самостоятельно. Питательность пересчитывается по местной таблице USDA, выход готового блюда оценивает модель. Избранные идеи доступны после перезапуска без сервера.

### Необязательный режим со своим сервером

Для генерации с общим серверным ключом на Windows запустите дополнительно `.\ideas.cmd`. Он запросит ключ скрытым вводом, если не задана переменная окружения `YANDEX_API_KEY`. В режиме своего сервера каталог задаётся через `YANDEX_FOLDER_ID`, модель через `YANDEX_MODEL` (по умолчанию `yandexgpt-5.1`).

Адрес 127.0.0.1 на телефоне указывает на сам телефон. Для личной установки запустите `node server/ideas.cjs` на хосте с Node.js 22+, задайте на хосте YANDEX_API_KEY и отдельную переменную KITCHEN_TOKEN со случайным кодом длиной от 24 символов. Не используйте для кода ключ провайдера. Сервис рассчитан на личное использование. Не публикуйте его без авторизации.

Закройте порт 4174 от внешней сети. На том же хосте настройте HTTPS с доверенным сертификатом и проксированием запросов GET /health, POST /ideas и OPTIONS на http://127.0.0.1:4174. Сохраняйте заголовки Authorization и Origin. Пример для Caddy с собственным доменом

```
recipes.example.org {
    reverse_proxy 127.0.0.1:4174
}
```

В приложении откройте «Настройки → Свой сервер ИИ», введите свой HTTPS-адрес и код KITCHEN_TOKEN, нажмите «Применить». Код доступа остаётся в памяти до перезапуска. Для массового распространения потребуется отдельная авторизация пользователей и контроль расходов. Встроенное ограничение в шесть генераций за минуту общее на процесс.

### Проверки

- `node tools/check-ideas.cjs` запускает тесты каталога и HTTP-сервера с контролируемыми ответами вместо платных запросов. Проверяет два блока, порции, ограничения, пропущенные ингредиенты, повторные идеи, избранное и отсутствие сети. Тестовые ответы остаются в tools и не попадают в приложение.
- `node tools/check-dishes.cjs` проверяет поиск по описанию через HTTP и имитацию iPhone, редкие продукты, сохранение, покупки, исключения и работу без сети.
- `.\ideas.cmd --test` запускает `node tools/live-ideas.cjs` и делает платную проверку через реальную модель на макаронах, помидорах и яйцах. Показывает прошедшие проверку рецепты и завершает работу с ошибкой, если вариантов меньше двух. Из CI этот тест не вызывается.

## Подключения

Внешний сервер, регистрация, токены и ключи API для каталога и расчётов не нужны. Словарь покрывает 363 продукта, распространённые формы, синонимы и близкие опечатки. Неоднозначные названия требуют уточнения. При ручном выборе продукта можно искать по части названия или синониму. Произвольные фразы за пределами словаря могут потребовать переформулировки.

Например, введите «2 авокадо и 3 абрикоса» или «кефир, вишня, семена чиа». Поштучный вес фруктов оценивается по съедобной части, его можно исправить нажатием на метку. Для куриных голеней и бёдер вводите вес мяса без костей и кожи. Молочные продукты, колбасы, готовые соусы и другие товары могут отличаться от типового состава USDA. Список продуктов шире встроенного каталога рецептов. ИИ-подбор может использовать продукты, для которых в каталоге ещё нет рецептов.

Кнопка микрофона запускает русскую диктовку. На iPhone при первом запуске разрешите микрофон и распознавание речи. По возможности применяется локальное распознавание, иначе голосовой запрос может обрабатываться сервисом Apple. В браузерах поддержка и потребность в сети зависят от реализации. Если в Windows браузер не поддерживает голосовой ввод, установите курсор в строку и нажмите **Win + H**. [Apple Speech](https://developer.apple.com/documentation/speech/asking-permission-to-use-speech-recognition) · [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)

## Каталог и источники

- В `Web/recipes.js` записаны 183 отдельных рецепта. Для 44 из них основой послужили блюда из книги Ф. Л. Джиллетт и Х. Циманна 1887 года. Заголовок оригинала сохранён в карточке. Русские инструкции, количества, температурные режимы и варианты адаптированы для проекта. Указанный Project Gutenberg статус книги — общественное достояние в США. [The Whitehouse Cookbook](https://www.gutenberg.org/ebooks/13923)
- В `Web/collection.js` описаны правила составления ещё 2 220 вариантов. При запуске они формируют записи с постоянными идентификаторами, отдельными наборами продуктов и шагами. У вариантов одной группы общая техника приготовления. Ручная кулинарная проверка каждого сочетания не проводилась.
- В `Web/foods.js` хранятся идентификаторы FDC и показатели на 100 г из USDA FoodData Central, SR Legacy, лицензия CC0 1.0. БЖУ и калорийность приблизительны. В расчёт входят обязательные ингредиенты и применённые замены. Приняты масса яйца без скорлупы 50 г, плотность масла 0,92 г/мл, молока и лимонного сока 1,03 г/мл. Для творога используется аналог cottage cheese, для твёрдого сыра — чеддер, для тонкого лаваша — пшеничная тортилья (FDC 173242). Выход блюда, потери жидкости и масса овощей поштучно оценочные. Вода для слива не включена в продуктовые запасы. [USDA FoodData Central](https://fdc.nal.usda.gov/) · [Архив SR Legacy](https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip)
- Температуры в центре проверяют пищевым термометром. Для аэрогриля учитывайте размер порций, загрузку корзины и модель прибора. [FoodSafety.gov](https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures)

### Изображения в карточках

У всех 2 403 блюд есть отдельные [обложки WebP](Web/covers). Встроенный ImageGen создал иллюстрации. Изображения могут отличаться от рецепта в деталях сервировки. Для 588 блюд проиллюстрирован хотя бы один шаг. Обложки и [фото этапов](Web/stages) входят в сборку. В карточке открывается квадратное изображение, в списках большие файлы заменяются [миниатюрами](Web/thumbs) по 416 пикселей. Загрузка происходит по мере прокрутки.

В каталог добавлены блины с творогом и малиной, с грибами и с бананом, пирожки с картошкой и с яйцом, чебуреки, две шаурмы, смэш-бургер и фишбургер. Попробуйте «блинчики», «пирожки с картошкой», «шаверма без мяса» или «бургеры».

В результатах Яндекса раскройте **Как приготовить** или нажмите **Открыть рецепт** для просмотра ингредиентов, порций и таймеров. Новые рецепты Яндекса показываются без генерации фото. Ранее сохранённые иллюстрации по-прежнему открываются из локального хранилища.

### Как обновлять обложки

Для каждой новой обложки создавайте отдельный квадратный кадр от 1024 × 1024. Справочник [single-prompts.json](tools/single-prompts.json) содержит общую инструкцию, название образца и описание каждого заново созданного блюда. Фотографии из прежних листов сохранены с исходной детализацией до индивидуальной замены. Количество новых обложек можно узнать через `node tools/covers.cjs status`.

- `node tools/covers.cjs next 8` выведет следующие блюда и описания. Итоговый запрос складывается из полей `style` и `subject`.
- Проверьте соответствие отдельного изображения названию, ингредиентам и способу приготовления. Для импорта подготовьте JSON-массив, например `[{"id":"id-рецепта","file":"C:/путь/к/результату.png"}]`. Если изменили описание, добавьте поле `subject`.
- `node tools/covers.cjs import список.json` упакует проверенные файлы и миниатюры, обновит список обложек и журнал запросов. Эта команда не обращается в сеть. `node tools/covers.cjs verify` декодирует все файлы. Обе команды используют модуль sharp из локального окружения Codex или установленный отдельно.
- `node tools/check-ideas.cjs` проверяет каталог и работу приложения. Исходные листы вынесены в [архив](tools/catalog-sources) вне приложения. Скрипт `tools/export-covers.cjs` восстанавливает из них только отсутствующие старые изображения.

## Как расширить базу и проверить изменения

1. Для нового продукта добавьте строку в `tools/foods.txt` с идентификатором USDA, названием и словоформами. Используйте подчёркивания в составных синонимах. После скачивания архива SR Legacy выполните `python tools/nutrients.py путь-к-архиву.zip`. Для новой жидкости задайте плотность в `Web/engine.js`.
2. В `Web/recipes.js` скопируйте структуру одной записи и задайте уникальный id. Заголовок содержит название, категории из `Web/engine.js`, способ и дополнительную технику через плюс, минуты подготовки и готовки, выход в граммах для двух порций, код иллюстрации `single` и при необходимости название оригинала из книги. Для других источников добавьте атрибуцию и лицензию в карточку и README.
3. Количества указываются на две порции в граммах, для жидкостей в миллилитрах, для яиц в штуках. Звёздочка обозначает основу блюда, вопросительный знак — необязательный продукт. Отдельный абзац описания и строки шагов завершают запись. В конце шага можно указать таймер `~10` и код изображения `@steps1`. Подготовьте обложку до включения рецепта в каталог. Перед включением новых записей проверьте права, содержание шагов и соответствие фотографий вручную.
4. Запустите `node tools/check.cjs`. Скрипт проверяет идентификаторы, заголовки, шаги, ингредиенты, изображения, расчёты, ограничения, меню и повторное открытие избранного в изолированной среде без доступа к сети. Проверка также запускается в GitHub Actions перед сборкой.

<details>
<summary>Промпты ImageGen для расширенного каталога</summary>

[Запросы прежних иллюстраций](tools/photo-prompts.json) и [запросы выпечки и блюд на огне](tools/grill-baking-prompts.json) относятся к исходным листам в `tools/catalog-sources`. Ниже указаны запросы для первых блюд каталога.

[`tools/catalog-sources/brunch.png`](tools/catalog-sources/brunch.png)

> A single square photographic contact sheet. Exactly 3 columns by 3 rows, 9 equal SQUARE photographs touching edge to edge, aligned precisely to thirds, no gaps, no borders, no text. Top down, beautiful warm naturally sunlit realistic editorial cooking photographs, handmade ivory plates, linen and honey oak. Each entire dish centered in its own cell. Follow this exact reading order, left to right then down. Row 1: Avocado toast with slices of hard boiled egg; red shakshuka two fully set eggs in peppers and tomato sauce; stack of thin rolled crepes. Row 2: golden crispy potato pancakes with sour cream; carrot and oat muffins; glass layered yogurt blueberry and almond parfait. Row 3: creamy spinach and potato green soup; red chunky bean tomato stew soup; pink cold beet cucumber soup with half hard boiled egg and dill.

[`tools/catalog-sources/market.png`](tools/catalog-sources/market.png)

> A single square photographic contact sheet. Exactly 3 columns by 3 rows, 9 equal SQUARE photographs touching edge to edge, aligned precisely to thirds, no gaps, no borders, no text. Top down, beautiful warm naturally sunlit realistic editorial cooking photographs, handmade ivory plates, linen and honey oak. Each entire dish centered in its own cell. Follow this exact reading order, left to right then down. Row 1: penne in tomato sauce with fluffy scrambled egg curds; spaghetti with pink shrimp garlic and parsley; green broccoli pesto fusilli. Row 2: stuffed red bell pepper halves filled with rice and beef; turkey meatballs in creamy sauce; pork strips with mushrooms. Row 3: cod baked under sliced tomatoes and cheese; trout parcel with asparagus in parchment; pink tuna rice patties with golden crust.

[`tools/catalog-sources/basket.png`](tools/catalog-sources/basket.png)

> A single square photographic contact sheet. Exactly 3 columns by 3 rows, 9 equal SQUARE photographs touching edge to edge, aligned precisely to thirds, no gaps, no borders, no text. Top down, beautiful warm naturally sunlit realistic editorial cooking photographs, handmade ivory plates, linen and honey oak. Each entire dish centered in its own cell. Follow this exact reading order, left to right then down. Row 1: roasted orange pumpkin wedges with paprika; grilled eggplant pizza rounds with tomato cheese; crisp stuffed button mushrooms with cheese. Row 2: air fried chicken breast skewers with red pepper on short sticks; golden breaded tilapia fingers; fan cut hasselback potatoes. Row 3: golden crispy breaded tofu cubes; baked pear halves with walnut honey; little round crustless egg bites with spinach.

[`tools/catalog-sources/tea.png`](tools/catalog-sources/tea.png)

> A single square photographic contact sheet. Exactly 3 columns by 3 rows, 9 equal SQUARE photographs touching edge to edge, aligned precisely to thirds, no gaps, no borders, no text. Top down, beautiful warm naturally sunlit realistic editorial cooking photographs, handmade ivory plates, linen and honey oak. Each entire dish centered in its own cell. Follow this exact reading order, left to right then down. Row 1: diced beetroot feta walnut salad; chopped cucumber radish and dill salad; golden toasted pita-like flatbreads from skillet stacked. Row 2: slice of apple sponge cake; chocolate crinkle cocoa cookies without powdered sugar; cottage cheese baked cheesecake squares. Row 3: red cherry fruit kompot in glasses; orange carrot orange juice with foam; pale mint yogurt ayran in glass.

[`tools/catalog-sources/pastas.png`](tools/catalog-sources/pastas.png)

> A single square photographic contact sheet. Exactly 3 columns by 3 rows, 9 equal SQUARE photographs touching edge to edge, aligned precisely to thirds, no gaps, no borders, no text. Top down, beautiful warm naturally sunlit realistic editorial cooking photographs, handmade ivory plates, linen and honey oak. Each entire dish centered in its own cell. Follow this exact reading order, left to right then down. Nine different pasta dishes made only from listed ingredients, no garnishes or cheese. Row 1: short fusilli tossed with cherry tomatoes and wilted spinach; short penne with seared green asparagus and diced tomato; fusilli with zucchini half moons and tomatoes. Row 2: short penne with dark roasted aubergine cubes and stewed tomatoes; fusilli with crumbled browned ground beef and chopped tomatoes; short pasta with sauteed chicken breast strips and diced tomato. Row 3: fusilli with shrimp and tomatoes; pasta with sliced browned mushrooms and broccoli florets; short penne with salmon cubes and wilted spinach.

[`tools/catalog-sources/bowls.png`](tools/catalog-sources/bowls.png)

> A single square photographic contact sheet. Exactly 3 columns by 3 rows, 9 equal SQUARE photographs touching edge to edge, aligned precisely to thirds, no gaps, no borders, no text. Top down, beautiful warm naturally sunlit realistic editorial cooking photographs, handmade ivory plates, linen and honey oak. Each entire dish centered in its own cell. Follow this exact reading order, left to right then down. Distinct dishes; no added garnish. Row 1: hot fluffy white rice with seared chicken strips and broccoli; buckwheat groats with sliced sauteed mushrooms and wilted spinach; white rice tossed with pink shrimp and green peas. Row 2: milky oatmeal topped with blueberries; milky rice pudding with diced red apple; golden millet milk porridge with banana rounds. Row 3: salad of diced ripe tomato and sliced cucumber topped with white feta cubes; salad of diced tomatoes and avocado topped with flaked canned tuna; salad of cooked chicken breast slices over fresh baby spinach and tomato cubes.

[`tools/catalog-sources/main.png`](tools/catalog-sources/main.png)

> A single square photographic contact sheet. Exactly 3 columns by 3 rows, 9 equal SQUARE photographs touching edge to edge, aligned precisely to thirds, no gaps, no borders, no text. Top down, beautiful warm naturally sunlit realistic editorial cooking photographs, handmade ivory plates, linen and honey oak. Each entire dish centered in its own cell. Follow this exact reading order, left to right then down. Row 1: pan fried short elbow macaroni with bits of scrambled egg in a skillet; golden round thin omelet with elbow macaroni embedded in it; rectangular casserole dish full of cheesy baked elbow macaroni with golden melted cheese top. Row 2: fluffy folded plain French omelette; two fried eggs with set yolks in iron skillet; small creamy yellow scrambled egg curds. Row 3: cooked penne tossed in grated yellow cheese; garlic spaghetti with pepper; brown toasted slice of bread with a fried egg in a hole at its center.

[`tools/catalog-sources/fresh.png`](tools/catalog-sources/fresh.png)

> A single square photographic contact sheet. Exactly 3 columns by 3 rows, 9 equal SQUARE photographs touching edge to edge, aligned precisely to thirds, no gaps, no borders, no text. Top down, beautiful warm naturally sunlit realistic editorial cooking photographs, handmade ivory plates, linen and honey oak. Each entire dish centered in its own cell. Follow this exact reading order, left to right then down. Row 1: a tall glass of classic lemon lemonade with lemon slices; pink raspberry lemonade with lemon; orange citrus lemonade with lemon and orange slices. Row 2: green mint cucumber lemonade; red strawberry lemonade with lemon; banana milkshake. Row 3: tomato onion salad; sliced cucumber salad dressed with sour cream; shredded white cabbage and carrot slaw.

[`tools/catalog-sources/lunch.png`](tools/catalog-sources/lunch.png)

> A single square photographic contact sheet. Exactly 3 columns by 3 rows, 9 equal SQUARE photographs touching edge to edge, aligned precisely to thirds, no gaps, no borders, no text. Top down, beautiful warm naturally sunlit realistic editorial cooking photographs, handmade ivory plates, linen and honey oak. Each entire dish centered in its own cell. Follow this exact reading order, left to right then down. Row 1: chicken breast strips in skillet with carrots and red bell peppers; pan fried sliced potatoes and onion; home style fusilli pasta with chicken cubes. Row 2: creamy tomato soup; chicken noodle soup with carrot; smooth green pea soup. Row 3: creamy mashed potatoes; buckwheat with mushrooms; white rice and green peas.

[`tools/catalog-sources/supper.png`](tools/catalog-sources/supper.png)

> A single square photographic contact sheet. Exactly 3 columns by 3 rows, 9 equal SQUARE photographs touching edge to edge, aligned precisely to thirds, no gaps, no borders, no text. Top down, beautiful warm naturally sunlit realistic editorial cooking photographs, handmade ivory plates, linen and honey oak. Each entire dish centered in its own cell. Follow this exact reading order, left to right then down. Row 1: chicken curry in yellow sauce; pork medallions with fried apple slices; crumbled minced beef with potato and carrot cubes in a skillet. Row 2: white steamed cod fish with herbs; breaded cod fish cakes; poached salmon steak. Row 3: creamy potato soup; chunky vegetable soup with potato, cabbage and carrots; red lentil stew with carrots.

[`tools/catalog-sources/air.png`](tools/catalog-sources/air.png)

> A single square photographic contact sheet. Exactly 3 columns by 3 rows, 9 equal SQUARE photographs touching edge to edge, aligned precisely to thirds, no gaps, no borders, no text. Top down, beautiful warm naturally sunlit realistic editorial cooking photographs, handmade ivory plates, linen and honey oak. Each entire dish centered in its own cell. Follow this exact reading order, left to right then down. A collection of homemade air fryer dishes. Row 1: chicken breast strips with paprika; golden potato wedges; roasted pink salmon fillet with lemon slices. Row 2: pork tenderloin medallions; roasted broccoli florets; roasted zucchini rounds with grated cheese. Row 3: two baked apple halves sprinkled with cinnamon; crunchy spiced chickpeas; two golden banana muffins in small cups.

[`tools/catalog-sources/side.png`](tools/catalog-sources/side.png)

> A single square photographic contact sheet. Exactly 3 columns by 3 rows, 9 equal SQUARE photographs touching edge to edge, aligned precisely to thirds, no gaps, no borders, no text. Top down, beautiful warm naturally sunlit realistic editorial cooking photographs, handmade ivory plates, linen and honey oak. Each entire dish centered in its own cell. Follow this exact reading order, left to right then down. Row 1: smooth mashed carrots; fluffy boiled long grain white rice; roasted cauliflower. Row 2: red bean salad with onions; potato salad with cucumber; tuna salad with chopped tomatoes. Row 3: hot chocolate in ceramic mug; stack of little apple pancakes; egg salad on toasted bread.

[`tools/catalog-sources/morning.png`](tools/catalog-sources/morning.png)

> A single square photographic contact sheet. Exactly 3 columns by 3 rows, 9 equal SQUARE photographs touching edge to edge, aligned precisely to thirds, no gaps, no borders, no text. Top down, beautiful warm naturally sunlit realistic editorial cooking photographs, handmade ivory plates, linen and honey oak. Each entire dish centered in its own cell. Follow this exact reading order, left to right then down. Row 1: omelet with sliced mushrooms; omelet with red tomatoes; omelet with fresh chopped parsley. Row 2: oatmeal with sliced bananas; toasted bread topped with melted cheddar; buttery french toast. Row 3: creamy rice pudding sprinkled cinnamon; stewed apple wedges with cinnamon; baked pear halves with honey.

[`tools/catalog-sources/steps.png`](tools/catalog-sources/steps.png)

> A single square photographic contact sheet. Exactly 3 columns by 3 rows, 9 equal SQUARE photographs touching edge to edge, aligned precisely to thirds, no gaps, no borders, no text. Top down, beautiful warm naturally sunlit realistic editorial cooking photographs, handmade ivory plates, linen and honey oak. Each entire dish centered in its own cell. Follow this exact reading order, left to right then down. Nine recipe process photos. Row 1: boiling short elbow macaroni in water in saucepan; beating just eggs with fork in ceramic mixing bowl; beaten eggs being poured over cooked elbow macaroni in black skillet. Row 2: transferring cooked elbow macaroni to rectangular baking dish; grating yellow cheddar on metal grater; elbow macaroni in creamy egg milk mixture topped with unmelted grated cheese in rectangular baking dish. Row 3: rinsed fresh yellow lemons sliced in half on board; squeezing lemon on manual juicer; pouring lemon juice into glass jug of water.

[`tools/catalog-sources/prep.png`](tools/catalog-sources/prep.png)

> A single square photographic contact sheet. Exactly 3 columns by 3 rows, 9 equal SQUARE photographs touching edge to edge, aligned precisely to thirds, no gaps, no borders, no text. Top down, beautiful warm naturally sunlit realistic editorial cooking photographs, handmade ivory plates, linen and honey oak. Each entire dish centered in its own cell. Follow this exact reading order, left to right then down. 9 preparation actions. Row 1: cutting raw potatoes into wedges on cutting board; tossing potato wedges with paprika in bowl; potato wedges arranged in black air fryer basket. Row 2: sliced fresh mushrooms on board; sliced red tomatoes on board; chopped parsley and knife on board. Row 3: grating a carrot; cutting a peeled potato into 2 cm cubes; slicing an onion thin half rings.

[`tools/catalog-sources/extra.png`](tools/catalog-sources/extra.png)

> A single square photographic contact sheet. Exactly 3 columns by 3 rows, 9 equal SQUARE photographs touching edge to edge, aligned precisely to thirds, no gaps, no borders, no text. Top down, beautiful warm naturally sunlit realistic editorial cooking photographs, handmade ivory plates, linen and honey oak. Each entire dish centered in its own cell. Follow this exact reading order, left to right then down. Row 1: omelet with melted cheddar; folded onion omelet; white rice omelet. Row 2: fried short macaroni with garlic; sliced cooked chicken breast salad with cucumbers and tomatoes; boiled white rice in saucepan. Row 3: peeled ripe banana sliced on board; beaten eggs and milk in bowl with wire whisk; chopped red juicy tomato chunks on cutting board.

[`tools/catalog-sources/buck.png`](tools/catalog-sources/buck.png)

> A single square photographic contact sheet. Exactly 3 columns by 3 rows, 9 equal SQUARE photographs touching edge to edge, aligned precisely to thirds, no gaps, no borders, no text. Top down, beautiful warm naturally sunlit realistic editorial cooking photographs, handmade ivory plates, linen and honey oak. Each entire dish centered in its own cell. Follow this exact reading order, left to right then down. Nine different Russian buckwheat dishes. Buckwheat groats are always brown little triangular grains. Row 1: cooked brown buckwheat with diced chicken breast and carrots; buckwheat with fried diced onion and sliced hard boiled eggs; buckwheat with crumbled minced beef and tomato. Row 2: sweet milky buckwheat porridge with banana slices; sweet buckwheat porridge topped with chopped apples and cinnamon; clear buckwheat soup with potato cubes and carrot. Row 3: buckwheat bowl with broccoli florets and seared tofu cubes; buckwheat and pan fried zucchini and bell pepper strips; buckwheat with pink salmon cubes and spinach.

[`tools/catalog-sources/home.png`](tools/catalog-sources/home.png)

> A single square photographic contact sheet. Exactly 3 columns by 3 rows, 9 equal SQUARE photographs touching edge to edge, aligned precisely to thirds, no gaps, no borders, no text. Top down, beautiful warm naturally sunlit realistic editorial cooking photographs, handmade ivory plates, linen and honey oak. Each entire dish centered in its own cell. Follow this exact reading order, left to right then down. Row 1: a bowl of plain fluffy cooked brown buckwheat groats; golden chicken cubes with roasted potatoes and carrots and melted cheese in a shallow casserole; red beet salad with garlic and walnuts. Row 2: sweet potato fries; green leaf lettuce salad with grapes and feta; cucumbers with creamy yogurt and chopped dill. Row 3: warm oatmeal with chopped dates and almonds; a baked rice and egg and cheese casserole; oven baked chicken and broccoli.

</details>

## Сборка для iPhone с iOS 17 или новее

1. В GitHub Desktop выберите **File → Add local repository** и укажите папку с `preview.cmd`. В **Changes** проверьте файлы, заполните **Summary** и нажмите **Commit to master** или **Commit to main**.
2. В первый раз нажмите **Publish repository**, укажите имя, например `gotovim-vkusno`, выберите видимость и подтвердите публикацию. В дальнейшем после коммита нажимайте **Push origin**.
3. При отправке изменений приложения, значка или конфигурации в `master` или `main` GitHub Actions запускает **Build Gotovim IPA** на macOS. Изменения только в предпросмотре и README сборку пропускают. Для ручного запуска на GitHub откройте **Actions → Build Gotovim IPA → Run workflow**, выберите ветку и нажмите **Run workflow**.
4. Откройте успешный запуск, скачайте **Artifacts → Gotovim-unsigned-IPA** и распакуйте ZIP. Передайте `Gotovim-unsigned.ipa` на iPhone. Для установки требуется подпись. Если используете настроенный SideStore, импортируйте этот файл через кнопку **+**.

Инструкции GitHub по [публикации репозитория](https://docs.github.com/en/desktop/adding-and-cloning-repositories/adding-an-existing-project-to-github-using-github-desktop) и [ручному запуску сборки](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow).

## Проверка на iOS

На Windows можно проверить интерфейс, поиск, фильтры, прокрутку, карточки и избранное. Для проверки SwiftUI, поведения WebKit, экранной клавиатуры и системных отступов запустите приложение в [Xcode](https://developer.apple.com/xcode/) на Mac или на iPhone. На Mac с XcodeGen выполните `xcodegen generate`, откройте `Gotovim.xcodeproj`, выберите симулятор iPhone и нажмите Run. Установку подписанного пакета и ощущения от жестов проверьте на самом телефоне.

<details>
<summary>Изображения стартового проекта</summary>

Встроенный ImageGen создал оба файла. При генерации проекта XcodeGen подготавливает значок размером 1024 × 1024.

[`tools/catalog-sources/dishes.png`](tools/catalog-sources/dishes.png)

> Square 2 by 2 photo grid for a Russian cookbook, exactly four equal square food photos touching at the center, edge to edge, no gutters, borders, or text. Warm natural window light, beautiful realistic editorial photography, fresh colorful food, close overhead framing, centered dishes. Top left: spaghetti with roasted cherry tomatoes, parmesan and basil on ivory ceramic. Top right: golden syrniki with raspberries and sour cream. Bottom left: orange pumpkin cream soup with pumpkin seeds. Bottom right: Greek salad with cucumbers, tomatoes, olives and feta.

[`AppIcon.png`](AppIcon.png)

> Square full bleed iOS app icon artwork. A single bold ivory white chef's toque with a little green basil leaf on its brim, soft dimensional paper cut style on a vivid tomato-red background. Centered large simple silhouette, no text, no frame or rounded corners.

</details>
