export interface Config {
  logLevel: 'error' | 'warn' | 'info' | 'debug';
  eslintConfig: {
    extends: string[];
  };
  stylelintConfig: {
    extends: string[];
  };
  excludePatterns: string[];
  fileExtensions: string[];
  recursive: boolean;
}

export interface TransformResult {
  filePath: string;
  hasChanges: boolean;
  errors: string[];
  warnings: string[];
}

export interface TransformStats {
  totalFiles: number;
  changedFiles: number;
  errors: number;
  warnings: number;
  duration: number;
}

export interface TestResult {
  transformerName: string;
  passed: boolean;
  errors: string[];
  snapshots: string[];
}

export interface Logger {
  error(message: string, ...args: any[]): void;
  warn(message: string, ...args: any[]): void;
  info(message: string, ...args: any[]): void;
  debug(message: string, ...args: any[]): void;
}
