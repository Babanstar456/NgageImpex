/* Vercel serverless entry: every /api/* request is routed here (see vercel.json). */
const { handler } = require('../server/server.js');

module.exports = (req, res) => handler(req, res);
