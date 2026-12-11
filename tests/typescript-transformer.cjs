const ts = require('typescript')

module.exports = {
  process(sourceText, filename) {
    const result = ts.transpileModule(sourceText, {
      compilerOptions: {
        target: ts.ScriptTarget.ES2020,
        module: ts.ModuleKind.CommonJS,
        esModuleInterop: true,
        jsx: ts.JsxEmit.ReactJSX,
      },
      fileName: filename,
    })
    return { code: result.outputText }
  },
}
