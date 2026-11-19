const express = require('express');
const path = require('path');

const router = express.Router();

// Servir HTML,CSS y JS
router.use(express.static(path.join(__dirname, '..', 'views')))

const view = (name) => (req, res) =>
  res.sendFile(path.join(__dirname, '..', 'frontend', name));

router.get('/', view('index.html'));

module.exports = router;