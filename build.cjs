const { buildSync } = require('esbuild');
const { readFileSync, writeFileSync } = require('node:fs');
const { dependencies } = require('./package.json');

buildSync({
  entryPoints: ['src/experience.js'],
  outfile: 'assets/experience.js',
  target: 'es2020',
  bundle: true,
  minify: true,
  legalComments: 'inline'
});
const notices = Object.keys(dependencies).filter(name => name !== 'esbuild').map(name => {
  const license = name === 'gsap'
    ? 'Copyright GreenSock, Inc. Standard license https://gsap.com/standard-license'
    : readFileSync('node_modules/' + name + '/LICENSE', 'utf8');
  return name + ' ' + dependencies[name] + '\n' + license.trim();
});
writeFileSync('assets/vendor/experience-licenses.txt', notices.join('\n\n').replace(/[ \t]+$/gm,'')+'\n');
