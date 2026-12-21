const Product = require('../models/Product');
const { ApiError } = require('../utils/ApiError');
const { ApiResponse } = require('../utils/ApiResponse');
const { asyncHandler } = require('../utils/asyncHandler');

// Initial seed catalog for immediate availability
const sampleProducts = [
  {
    _id: "prod-1",
    name: "Regal Leather Executive Notebook & Pen Set",
    category: "Executive Kits",
    price: 1850,
    moq: 25,
    status: "Active",
    isCustomizable: true,
    isFeatured: true,
    image: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80",
    description: "Handcrafted vegan leather journal with custom laser debossing and matte brass rollerball pen."
  },
  {
    _id: "prod-2",
    name: "Artisan Ceramic Vacuum Travel Tumbler (500ml)",
    category: "Drinkware",
    price: 1250,
    moq: 50,
    status: "Active",
    isCustomizable: true,
    isFeatured: true,
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80",
    description: "Double-walled copper lined ceramic interior maintaining 12h temperature with etched corporate crest."
  },
  {
    _id: "prod-3",
    name: "Acoustic Walnut Wireless Charging Hub",
    category: "Tech Gadgets",
    price: 3400,
    moq: 20,
    status: "Active",
    isCustomizable: true,
    isFeatured: true,
    image: "https://images.unsplash.com/photo-1622434641406-a158123450f9?auto=format&fit=crop&w=800&q=80",
    description: "Solid American walnut desk charging station with dual 15W Qi pads and subtle LED backlight."
  },
  {
    _id: "prod-4",
    name: "Heritage Brass & Teak Desk Organizer Set",
    category: "Desk Accessories",
    price: 2600,
    moq: 30,
    status: "Active",
    isCustomizable: true,
    isFeatured: true,
    image: "https://images.unsplash.com/photo-1507842229451-79b1be886a05?auto=format&fit=crop&w=800&q=80",
    description: "Minimalist desk valet incorporating sustainable reclaimed teak and brushed brass finishes."
  }
];

let inMemoryProducts = [...sampleProducts];

const getProducts = asyncHandler(async (req, res) => {
  const { category, subcategory, search, status } = req.query;
  let query = {};
  if (category) query.category = category;
  if (subcategory) query.subcategory = subcategory;
  if (status) query.status = status;
  if (search) query.name = { $regex: search, $options: 'i' };

  const products = await Product.find(query).sort({ createdAt: -1 });
  return res.status(200).json(new ApiResponse(200, products, 'Products fetched successfully'));
});

const getProductById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  try {
    const product = await Product.findById(id);
    if (product) return res.status(200).json(new ApiResponse(200, product, 'Product found'));
  } catch (err) {}

  const local = inMemoryProducts.find(p => p._id === id);
  if (!local) throw new ApiError(404, 'Product not found');
  return res.status(200).json(new ApiResponse(200, local, 'Product found'));
});

const createProduct = asyncHandler(async (req, res) => {
  const { name, category, price, moq, description, image, status, isCustomizable, isFeatured } = req.body;
  if (!name) throw new ApiError(400, 'Product name is required');
  if (!category) throw new ApiError(400, 'Category is required');

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

  try {
    const newProduct = await Product.create({
      name,
      slug,
      category,
      price: Number(price) || 0,
      moq: Number(moq) || 25,
      description: description || '',
      image: image || '/images/products/insulated-bottle-hd.png',
      status: status || 'Active',
      isCustomizable: isCustomizable !== false,
      isFeatured: Boolean(isFeatured),
    });
    return res.status(201).json(new ApiResponse(201, newProduct, 'Product created successfully in MongoDB'));
  } catch (err) {
    console.error('[Product Create Error]:', err.message);
    if (err.code === 11000) {
      throw new ApiError(400, 'A product with this name or slug already exists');
    }
    throw new ApiError(500, `Failed to create product: ${err.message}`);
  }
});

const updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updateData = { ...req.body };
  if (updateData.price) updateData.price = Number(updateData.price);
  if (updateData.moq) updateData.moq = Number(updateData.moq);
  if (updateData.name && !updateData.slug) {
    updateData.slug = updateData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  }

  const updated = await Product.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
  if (!updated) throw new ApiError(404, 'Product not found in database');
  return res.status(200).json(new ApiResponse(200, updated, 'Product updated successfully'));
});

const deleteProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const deleted = await Product.findByIdAndDelete(id);
  if (!deleted) throw new ApiError(404, 'Product not found in database');
  return res.status(200).json(new ApiResponse(200, { id }, 'Product deleted successfully'));
});

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
