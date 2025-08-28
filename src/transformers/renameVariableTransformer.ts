import { FileInfo, API } from 'jscodeshift';
import { BaseTransformer } from './baseTransformer';

export class RenameVariableTransformer extends BaseTransformer {
  transform(file: FileInfo, api: API, options: any): string | undefined | null | void {
    const j = api.jscodeshift;
    const root = j(file.source);

    // Find all variable declarations and rename 'oldName' to 'newName'
    root
      .find(j.VariableDeclarator)
      .filter(path => {
        const id = path.value.id;
        return j.Identifier.check(id) && id.name === 'oldName';
      })
      .forEach(path => {
        if (j.Identifier.check(path.value.id)) {
          path.value.id.name = 'newName';
        }
      });

    // Find all variable references and rename 'oldName' to 'newName'
    root
      .find(j.Identifier)
      .filter(path => path.value.name === 'oldName')
      .forEach(path => {
        path.value.name = 'newName';
      });

    // Find all property access expressions and rename 'oldName' to 'newName'
    root
      .find(j.MemberExpression)
      .filter(path => {
        const property = path.value.property;
        return j.Identifier.check(property) && property.name === 'oldName';
      })
      .forEach(path => {
        if (j.Identifier.check(path.value.property)) {
          path.value.property.name = 'newName';
        }
      });

    return root.toSource();
  }
}
