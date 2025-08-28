#!/usr/bin/env node

import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import { ConfigLoader } from '../utils/configLoader';
import { TransformerManager } from '../transformerManager';
import { TestRunner } from '../testRunner';
import { ConsoleLogger } from '../utils/logger';
import chalk from 'chalk';

async function main() {
  const argv = await yargs(hideBin(process.argv))
    .command('transform <transformer> <path>', 'Запустить трансформер на указанной папке', (yargs) => {
      return yargs
        .positional('transformer', {
          describe: 'Имя трансформера',
          type: 'string',
          demandOption: true
        })
        .positional('path', {
          describe: 'Путь к папке с файлами',
          type: 'string',
          demandOption: true
        })
        .option('dry-run', {
          alias: 'd',
          type: 'boolean',
          describe: 'Предварительный просмотр изменений без их применения'
        })
        .option('verbose', {
          alias: 'v',
          type: 'boolean',
          describe: 'Подробное логирование'
        })
        .option('diff', {
          type: 'boolean',
          describe: 'Показать diff изменений (только с --dry-run)'
        });
    }, async (argv) => {
      try {
        const config = ConfigLoader.loadConfig(process.cwd());
        
        if (argv.verbose) {
          config.logLevel = 'debug';
        }

        const logger = new ConsoleLogger(config);
        const manager = new TransformerManager(config);

        logger.info(`Запуск трансформера '${argv.transformer}' на папке: ${argv.path}`);

        if (argv['dry-run']) {
          logger.info('Режим предварительного просмотра (dry-run)');
          // TODO: Implement dry-run functionality
        } else {
          const stats = await manager.transformFiles(argv.transformer as any, argv.path);
          
          logger.info('Трансформация завершена');
          logger.info(`Статистика: ${stats.changedFiles}/${stats.totalFiles} файлов изменено`);
          logger.info(`Ошибки: ${stats.errors}, Предупреждения: ${stats.warnings}`);
          logger.info(`Время выполнения: ${stats.duration}ms`);
        }
      } catch (error) {
        console.error(chalk.red('Ошибка:'), error);
        process.exit(1);
      }
    })
    .command('test', 'Запустить тесты', (yargs) => {
      return yargs
        .option('verbose', {
          alias: 'v',
          type: 'boolean',
          describe: 'Подробное логирование'
        });
    }, async (argv) => {
      try {
        const config = ConfigLoader.loadConfig(process.cwd());
        
        if (argv.verbose) {
          config.logLevel = 'debug';
        }

        const logger = new ConsoleLogger(config);
        const testRunner = new TestRunner(config);

        logger.info('Запуск тестов...');
        const results = await testRunner.runTests();

        let passed = 0;
        let failed = 0;

        for (const result of results) {
          if (result.passed) {
            passed++;
          } else {
            failed++;
            logger.error(`Трансформер ${result.transformerName} не прошел тесты:`);
            for (const error of result.errors) {
              logger.error(`  - ${error}`);
            }
            for (const snapshot of result.snapshots) {
              logger.warn(`  - Снапшот сохранен: ${snapshot}`);
            }
          }
        }

        logger.info(`Результаты тестов: ${passed} прошло, ${failed} не прошло`);
        
        if (failed > 0) {
          process.exit(1);
        }
      } catch (error) {
        console.error(chalk.red('Ошибка при запуске тестов:'), error);
        process.exit(1);
      }
    })
    .command('list', 'Показать доступные трансформеры', {}, async () => {
      try {
        const config = ConfigLoader.loadConfig(process.cwd());
        const manager = new TransformerManager(config);
        const transformers = manager.getAvailableTransformers();

        console.log(chalk.blue('Доступные трансформеры:'));
        for (const transformer of transformers) {
          console.log(`  - ${transformer}`);
        }
      } catch (error) {
        console.error(chalk.red('Ошибка:'), error);
        process.exit(1);
      }
    })
    .demandCommand(1, 'Необходимо указать команду')
    .help()
    .alias('h', 'help')
    .version()
    .alias('version', 'v')
    .argv;
}

main().catch((error) => {
  console.error(chalk.red('Критическая ошибка:'), error);
  process.exit(1);
});
