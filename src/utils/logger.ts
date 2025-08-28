import chalk from 'chalk';
import { Logger, Config } from '../types';

export class ConsoleLogger implements Logger {
  private config: Config;

  constructor(config: Config) {
    this.config = config;
  }

  private shouldLog(level: string): boolean {
    const levels = ['error', 'warn', 'info', 'debug'];
    const configLevel = levels.indexOf(this.config.logLevel);
    const messageLevel = levels.indexOf(level);
    return messageLevel <= configLevel;
  }

  error(message: string, ...args: any[]): void {
    if (this.shouldLog('error')) {
      console.error(chalk.red(`[ERROR] ${message}`), ...args);
    }
  }

  warn(message: string, ...args: any[]): void {
    if (this.shouldLog('warn')) {
      console.warn(chalk.yellow(`[WARN] ${message}`), ...args);
    }
  }

  info(message: string, ...args: any[]): void {
    if (this.shouldLog('info')) {
      console.info(chalk.blue(`[INFO] ${message}`), ...args);
    }
  }

  debug(message: string, ...args: any[]): void {
    if (this.shouldLog('debug')) {
      console.debug(chalk.gray(`[DEBUG] ${message}`), ...args);
    }
  }

  success(message: string, ...args: any[]): void {
    if (this.shouldLog('info')) {
      console.log(chalk.green(`[SUCCESS] ${message}`), ...args);
    }
  }

  progress(message: string, ...args: any[]): void {
    if (this.shouldLog('info')) {
      console.log(chalk.cyan(`[PROGRESS] ${message}`), ...args);
    }
  }
}
