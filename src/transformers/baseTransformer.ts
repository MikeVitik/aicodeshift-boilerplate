import { FileInfo, API, Transform } from 'jscodeshift';
import { TransformResult, TransformStats, Logger } from '../types';
import { FileUtils } from '../utils/fileUtils';
import { Validator } from '../utils/validator';
import { DiffUtils } from '../utils/diffUtils';

export abstract class BaseTransformer {
  protected fileUtils: FileUtils;
  protected validator: Validator;
  protected logger: Logger;

  constructor(fileUtils: FileUtils, validator: Validator, logger: Logger) {
    this.fileUtils = fileUtils;
    this.validator = validator;
    this.logger = logger;
  }

  abstract transform(file: FileInfo, api: API, options: any): string | undefined | null | void;

  async processFile(filePath: string, options: any = {}): Promise<TransformResult> {
    const startTime = Date.now();
    const result: TransformResult = {
      filePath,
      hasChanges: false,
      errors: [],
      warnings: []
    };

    try {
      this.logger.debug(`Processing file: ${filePath}`);

      // Read original content
      const originalContent = await this.fileUtils.readFile(filePath);
      
      // Create API object for jscodeshift
      const api = this.createAPI();
      
      // Create file info object
      const fileInfo: FileInfo = {
        path: filePath,
        source: originalContent
      };

      // Apply transformation
      const transformedContent = this.transform(fileInfo, api, options);
      
      if (transformedContent !== undefined && transformedContent !== null) {
        const newContent = transformedContent.toString();
        
        // Check if content changed
        if (DiffUtils.hasChanges(originalContent, newContent)) {
          result.hasChanges = true;
          
          // Validate transformed content
          const tempFilePath = `${filePath}.temp`;
          await this.fileUtils.writeFile(tempFilePath, newContent);
          
          const validation = await this.validator.validateFile(tempFilePath);
          
          if (validation.isValid) {
            // Write the transformed content
            await this.fileUtils.writeFile(filePath, newContent);
            this.logger.info(`File transformed successfully: ${filePath}`);
          } else {
            result.errors.push(...validation.errors);
            this.logger.error(`Validation failed for ${filePath}:`, validation.errors);
          }
          
          // Clean up temp file
          await this.fileUtils.writeFile(tempFilePath, '');
        } else {
          this.logger.debug(`No changes detected in file: ${filePath}`);
        }
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      result.errors.push(`Transformation error: ${errorMessage}`);
      this.logger.error(`Error processing file ${filePath}:`, error);
    }

    const duration = Date.now() - startTime;
    this.logger.debug(`File processing completed in ${duration}ms: ${filePath}`);

    return result;
  }

  private createAPI(): API {
    // This is a simplified API object
    // In a real implementation, you would need to create a proper jscodeshift API
    return {
      j: require('jscodeshift'),
      jscodeshift: require('jscodeshift'),
      stats: () => {},
      report: () => {},
      options: {}
    } as API;
  }
}
