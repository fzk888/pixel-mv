// Resolve dependencies from the song workspace, never the installed skill.
const fs = require('node:fs');

module.exports = function launch(chrome, args = []) {
  const puppeteer = require(require.resolve('puppeteer-core', {paths: [process.cwd()]}));
  const executablePath = chrome || process.env.CHROME_PATH ||
    ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium',
     '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => fs.existsSync(p));
  if (!executablePath) throw Error('Set --chrome to the browser executable');
  return puppeteer.launch({executablePath, headless: true, args});
};
