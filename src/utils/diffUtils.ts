import chalk from "chalk";
import { createPatch } from "diff";

export class DiffUtils {
  static createDiff(
    oldContent: string,
    newContent: string,
    fileName: string
  ): string {
    const patch = createPatch(
      fileName,
      oldContent,
      newContent,
      "Original",
      "Modified",
      {
        context: 3,
      }
    );

    return patch
      .split("\n")
      .map((line: string) => {
        if (line.startsWith("+")) {
          return chalk.green(line);
        } else if (line.startsWith("-")) {
          return chalk.red(line);
        } else if (line.startsWith("@")) {
          return chalk.cyan(line);
        } else if (
          line.startsWith("Index:") ||
          line.startsWith("===") ||
          line.startsWith("---") ||
          line.startsWith("+++")
        ) {
          return chalk.gray(line);
        }
        return line;
      })
      .join("\n");
  }

  static hasChanges(oldContent: string, newContent: string): boolean {
    return oldContent !== newContent;
  }

  static getChangeStats(
    oldContent: string,
    newContent: string
  ): {
    addedLines: number;
    removedLines: number;
    totalChanges: number;
  } {
    const oldLines = oldContent.split("\n");
    const newLines = newContent.split("\n");

    let addedLines = 0;
    let removedLines = 0;

    const patch = createPatch("temp", oldContent, newContent);
    const patchLines = patch.split("\n");

    for (const line of patchLines) {
      if (line.startsWith("+") && !line.startsWith("+++")) {
        addedLines++;
      } else if (line.startsWith("-") && !line.startsWith("---")) {
        removedLines++;
      }
    }

    return {
      addedLines,
      removedLines,
      totalChanges: addedLines + removedLines,
    };
  }
}
