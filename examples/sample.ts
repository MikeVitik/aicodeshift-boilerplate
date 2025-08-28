// Пример файла с переменной oldName
const oldName = 'test';
console.log(oldName);

function processData(oldName: string) {
  return oldName.toUpperCase();
}

const obj = {
  oldName: 'property'
};

console.log(obj.oldName);
