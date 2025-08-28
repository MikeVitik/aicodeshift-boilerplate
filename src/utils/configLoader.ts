import * as fs from 'fs';
import * as path from 'path';
import { Config } from '../types';

export class ConfigLoader {
  private static readonly CONFIG_FILE = '.codeshiftrc.json';

  static loadConfig(projectPath: string): Config {
    const configPath = path.join(projectPath, this.CONFIG_FILE);
    
    try {
      if (fs.existsSync(configPath)) {
        const configContent = fs.readFileSync(configPath, 'utf-8');
        const config = JSON.parse(configContent);
        return this.validateAndMergeConfig(config);
      }
    } catch (error) {
      console.warn(`Warning: Could not load config from ${configPath}:`, error);
    }

    return this.getDefaultConfig();
  }

  private static validateAndMergeConfig(config: Partial<Config>): Config {
    const defaultConfig = this.getDefaultConfig();
    
    return {
      logLevel: config.logLevel || defaultConfig.logLevel,
      eslintConfig: {
        ...defaultConfig.eslintConfig,
        ...config.eslintConfig
      },
      stylelintConfig: {
        ...defaultConfig.stylelintConfig,
        ...config.stylelintConfig
      },
      excludePatterns: config.excludePatterns || defaultConfig.excludePatterns,
      fileExtensions: config.fileExtensions || defaultConfig.fileExtensions,
      recursive: config.recursive !== undefined ? config.recursive : defaultConfig.recursive
    };
  }

  private static getDefaultConfig(): Config {
    return {
      logLevel: 'info',
      eslintConfig: {
        extends: ['.eslintrc.js']
      },
      stylelintConfig: {
        extends: ['.stylelintrc.js']
      },
      excludePatterns: [
        'node_modules/**',
        'dist/**',
        'build/**',
        '.git/**'
      ],
      fileExtensions: ['.ts', '.tsx', '.css', '.scss'],
      recursive: true
    };
  }
}
