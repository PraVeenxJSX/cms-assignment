const express = require('express');
const router = express.Router();
const {
  getPages,
  getPage,
  createPage,
  updatePage,
  deletePage,
  updatePageBlocks
} = require('../controllers/pageController');
const { protectRoute } = require('../middleware/auth');

// Public routes - only get published pages
router.get('/pages', getPages);
router.get('/pages/:slug', getPage);

// Protected routes - require authentication
router.post('/pages', protectRoute, createPage);
router.put('/pages/:id', protectRoute, updatePage);
router.delete('/pages/:id', protectRoute, deletePage);
router.put('/pages/:id/blocks', protectRoute, updatePageBlocks);

module.exports = router;