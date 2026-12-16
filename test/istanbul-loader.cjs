const { createInstrumenter } = require('istanbul-lib-instrument');

const instrumenter = createInstrumenter({
  esModules: true,
  compact: false,
  produceSourceMap: false
});

module.exports = function istanbulLoader(source) {
  return instrumenter.instrumentSync(source, this.resourcePath);
};
