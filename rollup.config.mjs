
// outsource dependencies
import swc from '@rollup/plugin-swc';
import nodeResolve from '@rollup/plugin-node-resolve';

// local dependencies
import pkg from './package.json' with { type: 'json' };

// configure
const FILE_NAME = 'index';
const INPUT_FILE = 'src/index.ts';

const extensions = ['.ts'];
// NOTE only strips types, declarations are emitted by "tsc --emitDeclarationOnly"
const transpile = { swc: { jsc: { parser: { syntax: 'typescript' }, target: 'es2015' } } };

const makeExternalPredicate = (externalArr) => {
  if (externalArr.length === 0) {
    return () => false;
  }
  const pattern = new RegExp(`^(${externalArr.join('|')})($|/)`);
  return (id) => pattern.test(id);
};

const prepare = ({ input, output, format }) => ({
  input,
  output: { file: `${output}/${FILE_NAME}.js`, format, indent: false },
  external: makeExternalPredicate([
    ...Object.keys(pkg.dependencies || {}),
    ...Object.keys(pkg.peerDependencies || {}),
  ]),
  plugins: [
    nodeResolve({ extensions }),
    swc(transpile),
  ],
});

export default [
  // CommonJS
  prepare({
    input: INPUT_FILE,
    output: 'lib',
    format: 'cjs'
  }),

  // ES
  prepare({
    input: INPUT_FILE,
    output: 'es',
    format: 'es'
  }),
];
