# Инструкции по установке AICodeShift Boilerplate

## Предварительные требования

- Node.js >= 16.0.0
- npm или yarn

## Установка

1. Клонируйте репозиторий:

```bash
git clone <repository-url>
cd aicodeshift-boilerplate
```

2. Установите зависимости:

```bash
npm install
```

3. Соберите проект:

```bash
npm run build
```

4. Установите CLI глобально (опционально):

```bash
npm link
```

## Настройка

1. Скопируйте конфигурационные файлы:

```bash
cp .codeshiftrc.json.example .codeshiftrc.json
```

2. Настройте ESLint и Stylelint под ваши нужды

3. Добавьте примеры кода в папку `examples/`

## Использование

### Базовые команды

```bash
# Запуск трансформера
aicodeshift transform rename-variable ./src

# Запуск тестов
aicodeshift test

# Просмотр доступных трансформеров
aicodeshift list

# Предварительный просмотр
aicodeshift transform rename-variable ./src --dry-run --diff
```

### Создание нового трансформера

1. Создайте новый файл в `src/transformers/`
2. Наследуйтесь от `BaseTransformer`
3. Реализуйте метод `transform`
4. Добавьте в `src/transformers/index.ts`
5. Создайте тесты
6. Добавьте примеры

## Структура проекта

```
├── bin/                    # CLI скрипты
├── src/                    # Исходный код
│   ├── transformers/       # Трансформеры
│   ├── utils/             # Утилиты
│   ├── cli/               # CLI интерфейс
│   └── types/             # TypeScript типы
├── examples/              # Примеры кода
├── expected/              # Ожидаемые результаты
├── snapshots/             # Снапшоты для отладки
├── tests/                 # Тесты
└── scripts/               # Вспомогательные скрипты
```

## Разработка

```bash
# Запуск в режиме разработки
npm run dev

# Тестирование с наблюдением
npm run test:watch

# Линтинг
npm run lint
npm run lint:fix

# Очистка
npm run cleanup
```

## Troubleshooting

### Проблемы с зависимостями

Если возникают проблемы с установкой зависимостей:

```bash
rm -rf node_modules package-lock.json
npm install
```

### Проблемы с компиляцией

```bash
npm run build
```

### Проблемы с тестами

```bash
npm run test -- --verbose
```

## Поддержка

Для получения помощи создайте issue в репозитории или обратитесь к документации в README.md
