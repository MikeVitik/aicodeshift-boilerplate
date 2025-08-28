import { ESLint } from "eslint";
import stylelint from "stylelint";
import { Logger } from "../types";
import { FileUtils } from "./fileUtils";

export class Validator {
  private fileUtils: FileUtils;
  private logger: Logger;

  constructor(fileUtils: FileUtils, logger: Logger) {
    this.fileUtils = fileUtils;
    this.logger = logger;
  }

  async validateTypeScriptFile(
    filePath: string
  ): Promise<{ isValid: boolean; errors: string[] }> {
    try {
      const eslint = new ESLint({
        //useEslintrc: true,
        fix: true,
      });

      const results = await eslint.lintFiles([filePath]);
      const errors: string[] = [];

      for (const result of results) {
        for (const message of result.messages) {
          if (message.severity === 2) {
            // Error
            errors.push(
              `${filePath}:${message.line}:${message.column} - ${message.message}`
            );
          }
        }
      }

      return {
        isValid: errors.length === 0,
        errors,
      };
    } catch (error) {
      this.logger.error(`Error validating TypeScript file ${filePath}:`, error);
      return {
        isValid: false,
        errors: [`Validation error: ${error}`],
      };
    }
  }

  async validateStyleFile(
    filePath: string
  ): Promise<{ isValid: boolean; errors: string[] }> {
    try {
      const result = await stylelint.lint({
        files: [filePath],
        config: {
          extends: [".stylelintrc.js"],
        },
        fix: true,
      });

      const errors: string[] = [];

      for (const fileResult of result.results) {
        for (const warning of fileResult.warnings) {
          if (warning.severity === "error") {
            errors.push(
              `${filePath}:${warning.line}:${warning.column} - ${warning.text}`
            );
          }
        }
      }

      return {
        isValid: errors.length === 0,
        errors,
      };
    } catch (error) {
      this.logger.error(`Error validating style file ${filePath}:`, error);
      return {
        isValid: false,
        errors: [`Validation error: ${error}`],
      };
    }
  }

  async validateFile(
    filePath: string
  ): Promise<{ isValid: boolean; errors: string[] }> {
    if (this.fileUtils.isTypeScriptFile(filePath)) {
      return this.validateTypeScriptFile(filePath);
    } else if (this.fileUtils.isStyleFile(filePath)) {
      return this.validateStyleFile(filePath);
    }

    return { isValid: true, errors: [] };
  }
}
