#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🧹 Очистка проекта...');

const dirsToClean = [
  'dist',
  'coverage',
  'snapshots',
  'node_modules/.cache'
];

const filesToClean = [
  '*.log',
  '*.tmp',
  '*.temp'
];

// Очистка папок
dirsToClean.forEach(dir => {
  const fullPath = path.join(process.cwd(), dir);
  if (fs.existsSync(fullPath)) {
    console.log(`Удаление папки: ${dir}`);
    fs.rmSync(fullPath, { recursive: true, force: true });
  }
});

// Очистка временных файлов
const cleanupFiles = (dir) => {
  if (!fs.existsSync(dir)) return;
  
  const items = fs.readdirSync(dir);
  items.forEach(item => {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      cleanupFiles(fullPath);
    } else {
      const ext = path.extname(item);
      if (ext === '.log' || ext === '.tmp' || ext === '.temp') {
        console.log(`Удаление файла: ${fullPath}`);
        fs.unlinkSync(fullPath);
      }
    }
  });
};

cleanupFiles(process.cwd());

console.log('✅ Очистка завершена');
