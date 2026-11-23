// Records when this version of the site was built, so the home page can show
// a real "last updated" date when the content API is unreachable.
// Runs automatically before `npm start` and `npm run build`.
const fs = require('fs');
const path = require('path');

const target = path.join(__dirname, '..', 'src', 'buildInfo.json');
fs.writeFileSync(target, `${JSON.stringify({ builtAt: new Date().toISOString() }, null, 2)}\n`);
