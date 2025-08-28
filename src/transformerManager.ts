import { TransformResult, TransformStats, Logger, Config } from './types';
import { FileUtils } from './utils/fileUtils';
import { Validator } from './utils/validator';
import { ConsoleLogger } from './utils/logger';
import { transformers, TransformerName } from './transformers';
import { BaseTransformer } from './transformers/baseTransformer';

export class TransformerManager {
  private config: Config;
  private logger: Logger;
  private fileUtils: FileUtils;
  private validator: Validator;

  constructor(config: Config) {
    this.config = config;
    this.logger = new ConsoleLogger(config);
    this.fileUtils = new FileUtils(config);
    this.validator = new Validator(this.fileUtils, this.logger);
  }

  async transformFiles(
    transformerName: TransformerName,
    directory: string,
    options: any = {}
  ): Promise<TransformStats> {
    const startTime = Date.now();
    const stats: TransformStats = {
      totalFiles: 0,
      changedFiles: 0,
      errors: 0,
      warnings: 0,
      duration: 0
    };

    try {
      this.logger.info(`Starting transformation with '${transformerName}' on directory: ${directory}`);

      // Get transformer
      const TransformerClass = transformers[transformerName];
      if (!TransformerClass) {
        throw new Error(`Unknown transformer: ${transformerName}`);
      }

      const transformer = new TransformerClass(this.fileUtils, this.validator, this.logger);

      // Find files to process
      const files = await this.fileUtils.findFiles(directory);
      stats.totalFiles = files.length;

      this.logger.info(`Found ${files.length} files to process`);

      // Process files sequentially
      for (const filePath of files) {
        this.logger.progress(`Processing: ${this.fileUtils.getRelativePath(filePath, directory)}`);
        
        const result = await transformer.processFile(filePath, options);
        
        if (result.hasChanges) {
          stats.changedFiles++;
        }
        
        stats.errors += result.errors.length;
        stats.warnings += result.warnings.length;

        // Log errors and warnings
        for (const error of result.errors) {
          this.logger.error(`Error in ${filePath}: ${error}`);
        }
        
        for (const warning of result.warnings) {
          this.logger.warn(`Warning in ${filePath}: ${warning}`);
        }
      }

      stats.duration = Date.now() - startTime;
      
      this.logger.success(`Transformation completed in ${stats.duration}ms`);
      this.logger.info(`Statistics: ${stats.changedFiles}/${stats.totalFiles} files changed, ${stats.errors} errors, ${stats.warnings} warnings`);

    } catch (error) {
      this.logger.error('Transformation failed:', error);
      throw error;
    }

    return stats;
  }

  getAvailableTransformers(): TransformerName[] {
    return Object.keys(transformers) as TransformerName[];
  }
}
