# Пример использования AICodeShift

## Создание простого трансформера

### 1. Создание трансформера

Создайте файл `src/transformers/renameVariableTransformer.ts`:

```typescript
import { FileInfo, API } from "jscodeshift";
import { BaseTransformer } from "./baseTransformer";

export class RenameVariableTransformer extends BaseTransformer {
  transform(
    file: FileInfo,
    api: API,
    options: any
  ): string | undefined | null | void {
    const j = api.jscodeshift;
    const root = j(file.source);

    // Переименовываем переменную oldName в newName
    root
      .find(j.Identifier)
      .filter((path) => path.value.name === "oldName")
      .forEach((path) => {
        path.value.name = "newName";
      });

    return root.toSource();
  }
}
```

### 2. Регистрация трансформера

Добавьте в `src/transformers/index.ts`:

```typescript
export { RenameVariableTransformer } from "./renameVariableTransformer";

export const transformers = {
  "rename-variable": RenameVariableTransformer,
};
```

### 3. Создание примеров

Создайте файл `examples/sample.ts`:

```typescript
const oldName = "test";
console.log(oldName);

function processData(oldName: string) {
  return oldName.toUpperCase();
}
```

### 4. Запуск тестов

```bash
aicodeshift test
```

Система автоматически:

- Применит трансформер к файлам в `examples/`
- Сравнит результат с файлами в `expected/`
- Создаст снапшот при несовпадении

### 5. Проверка результата

После запуска тестов проверьте файл `expected/sample.ts`:

```typescript
const newName = "test";
console.log(newName);

function processData(newName: string) {
  return newName.toUpperCase();
}
```

### 6. Использование трансформера

```bash
# Применение к проекту
aicodeshift transform rename-variable ./src

# Предварительный просмотр
aicodeshift transform rename-variable ./src --dry-run --diff
```

## Создание сложного трансформера

### Пример: Изменение импортов

```typescript
import { FileInfo, API } from "jscodeshift";
import { BaseTransformer } from "./baseTransformer";

export class ImportTransformer extends BaseTransformer {
  transform(
    file: FileInfo,
    api: API,
    options: any
  ): string | undefined | null | void {
    const j = api.jscodeshift;
    const root = j(file.source);

    // Заменяем require на import
    root
      .find(j.CallExpression)
      .filter(
        (path) =>
          j.Identifier.check(path.value.callee) &&
          path.value.callee.name === "require"
      )
      .forEach((path) => {
        const arg = path.value.arguments[0];
        if (j.Literal.check(arg) && typeof arg.value === "string") {
          const importDecl = j.importDeclaration(
            [j.importDefaultSpecifier(j.identifier("defaultImport"))],
            j.literal(arg.value)
          );
          j(path).replaceWith(importDecl);
        }
      });

    return root.toSource();
  }
}
```

## Работа с CSS/SCSS

### Пример: Изменение цветов

```typescript
import { FileInfo, API } from "jscodeshift";
import { BaseTransformer } from "./baseTransformer";

export class ColorTransformer extends BaseTransformer {
  transform(
    file: FileInfo,
    api: API,
    options: any
  ): string | undefined | null | void {
    // Для CSS файлов используем простую замену строк
    if (file.path.endsWith(".css") || file.path.endsWith(".scss")) {
      return file.source.replace(/#007bff/g, "#0056b3");
    }

    return file.source;
  }
}
```

## Отладка трансформеров

### 1. Подробное логирование

```bash
aicodeshift transform my-transformer ./src --verbose
```

### 2. Просмотр снапшотов

При несовпадении результатов система создает снапшоты в `snapshots/<transformer-name>/`

### 3. Валидация кода

Все трансформированные файлы автоматически проверяются через ESLint/Stylelint

## Интеграция с AI

### 1. Генерация трансформеров

Используйте LLM для генерации кода трансформера:

```
Создай jscodeshift трансформер, который заменяет все вызовы
функции oldFunction на newFunction с дополнительным параметром
```

### 2. Исправление снапшотов

При несовпадении результатов используйте LLM для исправления:

```
Исправь этот код, чтобы он соответствовал ожидаемому результату:
[вставь код из снапшота]
```

### 3. Создание тестов

```typescript
describe("MyTransformer", () => {
  it("should transform correctly", () => {
    const source = `const oldName = 'test';`;
    const expected = `const newName = 'test';`;

    const result = transformer.transform({ path: "test.ts", source }, api, {});

    expect(result).toBe(expected);
  });
});
```

## Лучшие практики

1. **Тестируйте на реальных примерах** - используйте код из вашего проекта
2. **Валидируйте результаты** - проверяйте, что код остается валидным
3. **Документируйте изменения** - описывайте, что делает трансформер
4. **Используйте dry-run** - всегда проверяйте изменения перед применением
5. **Создавайте снапшоты** - используйте их для отладки и обучения AI
