export { BaseTransformer } from "./baseTransformer";
export { RenameVariableTransformer } from "./renameVariableTransformer";

import { RenameVariableTransformer } from "./renameVariableTransformer";

export const transformers = {
  "rename-variable": RenameVariableTransformer,
};

export type TransformerName = keyof typeof transformers;
