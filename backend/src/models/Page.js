const mongoose = require('mongoose');

// Block schema for structured content
const BlockSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['header', 'paragraph', 'list', 'table', 'equation', 'nested-list', 'image'],
    required: true
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  order: {
    type: Number,
    required: true,
    default: 0
  }
}, { _id: true });

// Page schema
const PageSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'A page title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  blocks: [BlockSchema],
  isPublished: {
    type: Boolean,
    default: false
  },
  publishedAt: {
    type: Date
  },
  seoTitle: {
    type: String,
    trim: true,
    maxlength: [60, 'SEO title cannot exceed 60 characters']
  },
  seoDescription: {
    type: String,
    trim: true,
    maxlength: [160, 'SEO description cannot exceed 160 characters']
  }
}, {
  timestamps: true
});

// Index for better query performance
PageSchema.index({ isPublished: 1, createdAt: -1 });

// Pre-save middleware to set publishedAt
PageSchema.pre('save', function(next) {
  if (this.isModified('isPublished') && this.isPublished && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  next();
});

module.exports = mongoose.model('Page', PageSchema);