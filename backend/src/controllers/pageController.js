const Page = require('../models/Page');

// @desc    Get all pages
// @route   GET /api/v1/content/pages
// @access  Public (for published pages) / Private (for all)
exports.getPages = async (req, res, next) => {
  try {
    const { published, page = 1, limit = 10 } = req.query;
    const query = {};

    // If not authenticated, only show published pages
    if (!req.admin) {
      query.isPublished = true;
    } else if (published === 'true') {
      query.isPublished = true;
    } else if (published === 'false') {
      query.isPublished = false;
    }

    const pages = await Page.find(query)
      .select('title slug description isPublished publishedAt createdAt updatedAt seoTitle')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Page.countDocuments(query);

    res.status(200).json({
      success: true,
      count: pages.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: pages
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single page by slug
// @route   GET /api/v1/content/pages/:slug
// @access  Public (only published) / Private (all)
exports.getPage = async (req, res, next) => {
  try {
    const page = await Page.findOne({ slug: req.params.slug });

    if (!page) {
      return res.status(404).json({
        success: false,
        message: 'Page not found'
      });
    }

    // If page is not published and user is not authenticated
    if (!page.isPublished && !req.admin) {
      return res.status(404).json({
        success: false,
        message: 'Page not found'
      });
    }

    res.status(200).json({
      success: true,
      data: page
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new page
// @route   POST /api/v1/content/pages
// @access  Private
exports.createPage = async (req, res, next) => {
  try {
    const { title, slug, description, blocks, isPublished, seoTitle, seoDescription } = req.body;

    // Check if slug already exists
    const existingPage = await Page.findOne({ slug });
    if (existingPage) {
      return res.status(400).json({
        success: false,
        message: 'A page with this slug already exists'
      });
    }

    // Process blocks and set order
    const processedBlocks = blocks ? blocks.map((block, index) => ({
      ...block,
      order: block.order !== undefined ? block.order : index
    })) : [];

    const page = await Page.create({
      title,
      slug,
      description,
      blocks: processedBlocks,
      isPublished: isPublished || false,
      seoTitle,
      seoDescription
    });

    res.status(201).json({
      success: true,
      data: page
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update page
// @route   PUT /api/v1/content/pages/:id
// @access  Private
exports.updatePage = async (req, res, next) => {
  try {
    const { title, slug, description, blocks, isPublished, seoTitle, seoDescription } = req.body;

    let page = await Page.findById(req.params.id);

    if (!page) {
      return res.status(404).json({
        success: false,
        message: 'Page not found'
      });
    }

    // Check slug uniqueness if changed
    if (slug && slug !== page.slug) {
      const existingPage = await Page.findOne({ slug });
      if (existingPage) {
        return res.status(400).json({
          success: false,
          message: 'A page with this slug already exists'
        });
      }
    }

    // Process blocks
    const processedBlocks = blocks ? blocks.map((block, index) => ({
      ...block,
      order: block.order !== undefined ? block.order : index
    })) : page.blocks;

    page = await Page.findByIdAndUpdate(
      req.params.id,
      {
        title,
        slug,
        description,
        blocks: processedBlocks,
        isPublished,
        seoTitle,
        seoDescription
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: page
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete page
// @route   DELETE /api/v1/content/pages/:id
// @access  Private
exports.deletePage = async (req, res, next) => {
  try {
    const page = await Page.findById(req.params.id);

    if (!page) {
      return res.status(404).json({
        success: false,
        message: 'Page not found'
      });
    }

    await Page.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Page deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update page blocks directly
// @route   PUT /api/v1/content/pages/:id/blocks
// @access  Private
exports.updatePageBlocks = async (req, res, next) => {
  try {
    const { blocks } = req.body;

    let page = await Page.findById(req.params.id);

    if (!page) {
      return res.status(404).json({
        success: false,
        message: 'Page not found'
      });
    }

    // Process blocks with order
    const processedBlocks = blocks.map((block, index) => ({
      ...block,
      order: block.order !== undefined ? block.order : index
    }));

    page = await Page.findByIdAndUpdate(
      req.params.id,
      { blocks: processedBlocks },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: page
    });
  } catch (error) {
    next(error);
  }
};