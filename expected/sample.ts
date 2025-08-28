// Пример файла с переменной newName
const newName = 'test';
console.log(newName);

function processData(newName: string) {
  return newName.toUpperCase();
}

const obj = {
  newName: 'property'
};

console.log(obj.newName);
