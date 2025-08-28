import * as fs from "fs";
import * as path from "path";
import { TransformerManager } from "./transformerManager";
import { Config, TestResult } from "./types";
import { FileUtils } from "./utils/fileUtils";
import { ConsoleLogger } from "./utils/logger";
import { Validator } from "./utils/validator";

export class TestRunner {
  private config: Config;
  private logger: ConsoleLogger;
  private fileUtils: FileUtils;
  private validator: Validator;
  private transformerManager: TransformerManager;

  constructor(config: Config) {
    this.config = config;
    this.logger = new ConsoleLogger(config);
    this.fileUtils = new FileUtils(config);
    this.validator = new Validator(this.fileUtils, this.logger);
    this.transformerManager = new TransformerManager(config);
  }

  async runTests(): Promise<TestResult[]> {
    const results: TestResult[] = [];
    const transformers = this.transformerManager.getAvailableTransformers();

    this.logger.info("Starting test suite...");

    for (const transformerName of transformers) {
      this.logger.info(`Testing transformer: ${transformerName}`);
      const result = await this.testTransformer(transformerName);
      results.push(result);
    }

    this.logger.info("Test suite completed");
    return results;
  }

  private async testTransformer(transformerName: string): Promise<TestResult> {
    const result: TestResult = {
      transformerName,
      passed: true,
      errors: [],
      snapshots: [],
    };

    try {
      const examplesDir = path.join(process.cwd(), "examples");
      const expectedDir = path.join(process.cwd(), "expected");
      const snapshotsDir = path.join(
        process.cwd(),
        "snapshots",
        transformerName
      );

      // Create snapshots directory if it doesn't exist
      if (!(await this.fileUtils.directoryExists(snapshotsDir))) {
        await fs.promises.mkdir(snapshotsDir, { recursive: true });
      }

      // Find example files
      const exampleFiles = await this.fileUtils.findFiles(examplesDir);

      for (const exampleFile of exampleFiles) {
        const relativePath = this.fileUtils.getRelativePath(
          exampleFile,
          examplesDir
        );
        const expectedFile = path.join(expectedDir, relativePath);
        const snapshotFile = path.join(snapshotsDir, relativePath);

        this.logger.debug(`Testing file: ${relativePath}`);

        // Read example content
        const exampleContent = await this.fileUtils.readFile(exampleFile);

        // Apply transformation
        const transformedContent = await this.applyTransformation(
          exampleContent,
          transformerName
        );

        // Check if expected file exists
        if (await this.fileUtils.fileExists(expectedFile)) {
          const expectedContent = await this.fileUtils.readFile(expectedFile);

          if (transformedContent !== expectedContent) {
            // Generate snapshot
            await this.fileUtils.writeFile(snapshotFile, transformedContent);
            result.snapshots.push(snapshotFile);
            result.passed = false;

            this.logger.warn(
              `Mismatch detected for ${relativePath}. Snapshot saved to ${snapshotFile}`
            );
          }
        } else {
          // Generate expected file
          await this.fileUtils.writeFile(expectedFile, transformedContent);
          this.logger.info(`Generated expected file for ${relativePath}`);
        }

        // Validate transformed content
        const tempFile = `${exampleFile}.temp`;
        await this.fileUtils.writeFile(tempFile, transformedContent);
        const validation = await this.validator.validateFile(tempFile);

        if (!validation.isValid) {
          result.errors.push(
            ...validation.errors.map((error) => `${relativePath}: ${error}`)
          );
          result.passed = false;
        }

        // Clean up temp file
        await fs.promises.unlink(tempFile);
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      result.errors.push(`Test error: ${errorMessage}`);
      result.passed = false;
      this.logger.error(`Error testing transformer ${transformerName}:`, error);
    }

    if (result.passed) {
      this.logger.success(`✓ Transformer ${transformerName} passed all tests`);
    } else {
      this.logger.error(`✗ Transformer ${transformerName} failed tests`);
    }

    return result;
  }

  private async applyTransformation(
    content: string,
    transformerName: string
  ): Promise<string> {
    // This is a simplified implementation
    // In a real implementation, you would need to properly apply the transformer
    const tempFile = path.join(process.cwd(), "tmp", "temp-test-file.ts");

    try {
      await this.fileUtils.writeFile(tempFile, content);
      await this.transformerManager.transformFiles(
        transformerName as any,
        path.dirname(tempFile)
      );
      return await this.fileUtils.readFile(tempFile);
    } finally {
      if (await this.fileUtils.fileExists(tempFile)) {
        await fs.promises.unlink(tempFile);
      }
    }
  }
}
