# AICodeShift Boilerplate

Boilerplate для разработки трансформеров codeshift с поддержкой AI.

## Возможности

- 🚀 Простая система создания трансформеров
- 🧪 Автоматическое тестирование с сравнением результатов
- 📝 Подробное логирование и статистика
- 🔧 Валидация кода через ESLint и Stylelint
- 🎯 Поддержка TypeScript, CSS и SCSS файлов
- 📊 Система снапшотов для отладки

## Установка

```bash
npm install
npm run build
```

## Структура проекта

```
├── bin/                    # CLI скрипты
├── src/                    # Исходный код
│   ├── transformers/       # Трансформеры
│   ├── utils/             # Утилиты
│   ├── cli/               # CLI интерфейс
│   └── types/             # TypeScript типы
├── examples/              # Примеры кода для тестирования
├── expected/              # Ожидаемые результаты
├── snapshots/             # Снапшоты для отладки
├── tests/                 # Тесты
└── scripts/               # Вспомогательные скрипты
```

## Использование

### Запуск трансформера

```bash
# Базовое использование
aicodeshift transform rename-variable ./src

# Предварительный просмотр (dry-run)
aicodeshift transform rename-variable ./src --dry-run

# Подробное логирование
aicodeshift transform rename-variable ./src --verbose

# Показать diff изменений
aicodeshift transform rename-variable ./src --dry-run --diff
```

### Запуск тестов

```bash
# Запуск всех тестов
aicodeshift test

# Подробное логирование
aicodeshift test --verbose
```

### Просмотр доступных трансформеров

```bash
aicodeshift list
```

## Создание нового трансформера

1. Создайте новый класс в `src/transformers/`:

```typescript
import { FileInfo, API } from 'jscodeshift';
import { BaseTransformer } from './baseTransformer';

export class MyTransformer extends BaseTransformer {
  transform(file: FileInfo, api: API, options: any): string | undefined | null | void {
    const j = api.jscodeshift;
    const root = j(file.source);

    // Ваша логика трансформации
    root
      .find(j.Identifier)
      .filter(path => path.value.name === 'oldName')
      .forEach(path => {
        path.value.name = 'newName';
      });

    return root.toSource();
  }
}
```

2. Добавьте трансформер в `src/transformers/index.ts`:

```typescript
export { MyTransformer } from './myTransformer';

export const transformers = {
  'rename-variable': RenameVariableTransformer,
  'my-transformer': MyTransformer
};
```

3. Создайте тесты в `tests/transformers/`

4. Добавьте примеры в `examples/`

## Конфигурация

Создайте файл `.codeshiftrc.json` в корне проекта:

```json
{
  "logLevel": "info",
  "eslintConfig": {
    "extends": [".eslintrc.js"]
  },
  "stylelintConfig": {
    "extends": [".stylelintrc.js"]
  },
  "excludePatterns": [
    "node_modules/**",
    "dist/**"
  ],
  "fileExtensions": [".ts", ".tsx", ".css", ".scss"],
  "recursive": true
}
```

## Тестирование

Система тестирования автоматически:

1. Применяет трансформер к файлам в `examples/`
2. Сравнивает результат с файлами в `expected/`
3. При несовпадении создает снапшот в `snapshots/<transformer-name>/`
4. Валидирует результат через ESLint/Stylelint

### Добавление новых тестов

1. Добавьте файл в `examples/`
2. Запустите тесты: `aicodeshift test`
3. Проверьте сгенерированный файл в `expected/`
4. При необходимости исправьте результат вручную или с помощью LLM

## Скрипты

- `npm run build` - Компиляция TypeScript
- `npm run test` - Запуск тестов
- `npm run test:watch` - Запуск тестов в режиме наблюдения
- `npm run cleanup` - Очистка временных файлов
- `npm run lint` - Проверка кода ESLint
- `npm run lint:fix` - Автоисправление ESLint
- `npm run stylelint` - Проверка стилей
- `npm run stylelint:fix` - Автоисправление стилей

## Логирование

Уровни логирования:
- `error` - только ошибки
- `warn` - предупреждения и ошибки
- `info` - базовая информация (по умолчанию)
- `debug` - детальная информация

## Обработка ошибок

Система собирает все ошибки и продолжает обработку. Ошибки группируются по файлам с указанием строки и колонки.

## Валидация

Все трансформированные файлы автоматически проверяются:
- TypeScript файлы через ESLint
- CSS/SCSS файлы через Stylelint
- Только валидный код сохраняется

## Лицензия

MIT
