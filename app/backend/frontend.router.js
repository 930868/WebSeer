const { Router } = require('express');
const path = require('path');

const router = Router();
const view = (name) => (req, res) =>
  res.sendFile(path.join(__dirname, 'views', name));

router.get('/', view('index.html'));

module.exports = router;