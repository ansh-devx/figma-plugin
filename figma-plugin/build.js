const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');
const isWatch = process.argv.includes('--watch');

if (!fs.existsSync('dist')) fs.mkdirSync('dist');

const buildOptions = {
  entryPoints: ['src/plugin/main.ts'],
  bundle: true,
  outfile: 'dist/code.js',
  platform: 'browser',
  target: 'es2017',
  logLevel: 'info',
};

if (isWatch) {
  esbuild.context(buildOptions).then((ctx) => {
    ctx.watch();
    console.log('Watching for changes...');
  });
} else {
  esbuild.buildSync(buildOptions);
  fs.copyFileSync('src/ui/index.html', 'dist/ui.html');
  console.log('✓ Build complete → dist/code.js + dist/ui.html');
}
