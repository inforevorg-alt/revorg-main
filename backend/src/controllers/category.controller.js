const Category = require('../models/Category');
const { ApiError } = require('../utils/ApiError');
const { ApiResponse } = require('../utils/ApiResponse');
const { asyncHandler } = require('../utils/asyncHandler');

const getCategories = asyncHandler(async (req, res) => {
  const list = await Category.find().sort({ createdAt: -1 });
  return res.status(200).json(new ApiResponse(200, list, 'Categories fetched'));
});

const createCategory = asyncHandler(async (req, res) => {
  const { name, description, image, status, subcategories } = req.body;
  if (!name) throw new ApiError(400, 'Category name is required');

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  const formattedSubs = Array.isArray(subcategories)
    ? subcategories
        .filter((s) => s && s.name && s.name.trim())
        .map((s) => ({
          name: s.name.trim(),
          slug: s.slug || s.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
        }))
    : [];

  try {
    const cat = await Category.create({
      name,
      slug,
      description: description || '',
      image: image || '/images/categories/gift-boxes-hd.png',
      status: status || 'Active',
      productCount: 0,
      subcategories: formattedSubs,
    });
    return res.status(201).json(new ApiResponse(201, cat, 'Category created successfully in MongoDB'));
  } catch (err) {
    console.error('[Category Create Error]:', err.message);
    if (err.code === 11000) {
      throw new ApiError(400, 'A category with this name or slug already exists');
    }
    throw new ApiError(500, `Failed to create category: ${err.message}`);
  }
});

const updateCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updateData = { ...req.body };
  if (updateData.name && !updateData.slug) {
    updateData.slug = updateData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  }

  const updated = await Category.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
  if (!updated) throw new ApiError(404, 'Category not found in database');
  return res.status(200).json(new ApiResponse(200, updated, 'Category updated successfully'));
});

const deleteCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const deleted = await Category.findByIdAndDelete(id);
  if (!deleted) throw new ApiError(404, 'Category not found in database');
  return res.status(200).json(new ApiResponse(200, { id }, 'Category deleted successfully'));
});

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
