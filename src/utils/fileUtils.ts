import * as fs from 'fs';
import * as path from 'path';
import { glob } from 'glob';
import { Config } from '../types';

export class FileUtils {
  private config: Config;

  constructor(config: Config) {
    this.config = config;
  }

  async findFiles(directory: string): Promise<string[]> {
    const patterns = this.config.fileExtensions.map(ext => `**/*${ext}`);
    const files: string[] = [];

    for (const pattern of patterns) {
      const matches = await glob(pattern, {
        cwd: directory,
        absolute: true,
        ignore: this.config.excludePatterns,
        nodir: true,
        follow: false
      });
      files.push(...matches);
    }

    return [...new Set(files)];
  }

  async readFile(filePath: string): Promise<string> {
    return fs.promises.readFile(filePath, 'utf-8');
  }

  async writeFile(filePath: string, content: string): Promise<void> {
    const dir = path.dirname(filePath);
    await fs.promises.mkdir(dir, { recursive: true });
    return fs.promises.writeFile(filePath, content, 'utf-8');
  }

  async copyFile(source: string, destination: string): Promise<void> {
    const content = await this.readFile(source);
    await this.writeFile(destination, content);
  }

  async fileExists(filePath: string): Promise<boolean> {
    try {
      await fs.promises.access(filePath);
      return true;
    } catch {
      return false;
    }
  }

  async directoryExists(dirPath: string): Promise<boolean> {
    try {
      const stat = await fs.promises.stat(dirPath);
      return stat.isDirectory();
    } catch {
      return false;
    }
  }

  getRelativePath(filePath: string, basePath: string): string {
    return path.relative(basePath, filePath);
  }

  getFileExtension(filePath: string): string {
    return path.extname(filePath);
  }

  isTypeScriptFile(filePath: string): boolean {
    const ext = this.getFileExtension(filePath);
    return ext === '.ts' || ext === '.tsx';
  }

  isStyleFile(filePath: string): boolean {
    const ext = this.getFileExtension(filePath);
    return ext === '.css' || ext === '.scss';
  }
}
