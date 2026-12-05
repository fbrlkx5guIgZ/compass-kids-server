const fs = require('fs');
const path = require('path');

const localPath = path.join(__dirname, 'config.json');
const examplePath = path.join(__dirname, 'config.example.json');

module.exports = JSON.parse(fs.readFileSync(fs.existsSync(localPath) ? localPath : examplePath, 'utf8'));
