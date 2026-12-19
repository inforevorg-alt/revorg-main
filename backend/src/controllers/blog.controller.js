const Blog = require('../models/Blog');
const { ApiError } = require('../utils/ApiError');
const { ApiResponse } = require('../utils/ApiResponse');
const { asyncHandler } = require('../utils/asyncHandler');

const sampleBlogs = [
  {
    _id: 'blog-101',
    title: 'Top 10 Corporate Gifting Trends Shaping 2026',
    slug: 'top-10-corporate-gifting-trends-2026',
    excerpt: 'Explore how sustainable materials, hyper-personalized welcome kits, and luxury executive swag are redefining workplace culture in 2026.',
    content: `
      <h2>The Shift Towards Sustainable Luxury</h2>
      <p>Corporate gifting is no longer about generic branded pens or standard coffee mugs. Modern enterprises recognize that gifts reflect brand ethos and company culture. In 2026, sustainable materials such as recycled ocean plastics, FSC-certified organic bamboo, and vegan leather are dominating executive choices.</p>
      
      <h2>Hyper-Personalized Onboarding Welcome Kits</h2>
      <p>Remote and hybrid onboarding experiences require deliberate touchpoints. Custom welcome boxes featuring laser-debossed employee names, personalized welcome notes, and high-performance ANC audio gear significantly elevate day-one engagement.</p>
      
      <blockquote>"A thoughtful gift isn't an expense—it's an emotional anchor connecting people to your brand vision."</blockquote>
      
      <h2>Streamlined Pan-India Logistics</h2>
      <p>With teams distributed across tier-1, tier-2, and tier-3 cities, centralized fulfillment with real-time tracking is now a standard enterprise expectation.</p>
    `,
    coverImage: '/images/hero/hero-banner-main.jpg',
    videoUrl: 'https://www.youtube.com/watch?v=LXb3EKWsInQ',
    category: 'Trends & Insights',
    tags: ['Corporate Gifting', 'Trends 2026', 'Welcome Kits'],
    author: {
      name: 'REVORG Editorial Team',
      role: 'Corporate Gifting Specialist',
      avatar: '/logos/revorg-logo-dark.png',
    },
    readTime: '4 min read',
    status: 'Published',
    featured: true,
    createdAt: new Date('2026-11-20T10:00:00Z').toISOString(),
  },
  {
    _id: 'blog-102',
    title: 'The Psychology of High-Impact Employee Welcome Kits',
    slug: 'psychology-of-high-impact-employee-welcome-kits',
    excerpt: 'How day-one onboarding gifts boost employee retention, foster company loyalty, and drive social sharing on LinkedIn.',
    content: `
      <h2>First Impressions Matter More Than Ever</h2>
      <p>The first 30 days of an employee's journey dictate their long-term commitment. Receiving a premium, unboxing-worthy welcome kit on day one creates an immediate sense of belonging and pride.</p>
      
      <h2>Designing the Unboxing Experience</h2>
      <p>Every element matters: rigid gift boxes with magnetic closures, bespoke matte foil stamping, curated color palettes, and utilitarian items employees will actually use every single day.</p>
    `,
    coverImage: '/images/categories/gift-boxes-hd.png',
    category: 'Employee Experience',
    tags: ['Onboarding', 'Employee Retention', 'HR Strategy'],
    author: {
      name: 'REVORG Editorial Team',
      role: 'Culture & Gifting Strategist',
      avatar: '/logos/revorg-logo-dark.png',
    },
    readTime: '5 min read',
    status: 'Published',
    featured: false,
    createdAt: new Date('2026-11-15T12:30:00Z').toISOString(),
  },
  {
    _id: 'blog-103',
    title: 'Luxury Executive Hampers: How to Impress Key Clients & Partners',
    slug: 'luxury-executive-hampers-impress-key-clients',
    excerpt: 'Proven strategies for curating bespoke VIP gifting hampers that strengthen strategic B2B relationships without feeling transactional.',
    content: `
      <h2>Moving Beyond Transactional Swag</h2>
      <p>When gifting C-suite executives and enterprise clients, subtle sophistication always outperforms loud, oversized brand logos. Focus on premium craftsmanship: artisanal insulated drinkware, wireless fast chargers encased in natural walnut wood, and gourmet confectioneries.</p>
    `,
    coverImage: '/images/products/insulated-bottle-hd.png',
    category: 'Executive Gifting',
    tags: ['Client Gifting', 'B2B Relationships', 'Luxury Swag'],
    author: {
      name: 'REVORG Editorial Team',
      role: 'VIP Concierge Lead',
      avatar: '/logos/revorg-logo-dark.png',
    },
    readTime: '3 min read',
    status: 'Published',
    featured: false,
    createdAt: new Date('2026-11-10T09:15:00Z').toISOString(),
  },
];

let inMemoryBlogs = [...sampleBlogs];

// Helper to generate slug
const slugify = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');

// Public: Get all published blogs
const getPublicBlogs = asyncHandler(async (req, res) => {
  const dbBlogs = await Blog.find({ status: 'Published' }).sort({ createdAt: -1 });
  return res.status(200).json(new ApiResponse(200, dbBlogs, 'Blogs fetched'));
});

// Public: Get single blog by slug
const getBlogBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  try {
    const blog = await Blog.findOne({ slug });
    if (blog) return res.status(200).json(new ApiResponse(200, blog, 'Blog found'));
  } catch (err) {}

  const inMem = inMemoryBlogs.find((b) => b.slug === slug);
  if (!inMem) throw new ApiError(404, 'Blog not found');
  return res.status(200).json(new ApiResponse(200, inMem, 'Blog found'));
});

// Admin: Get all blogs (including Drafts)
const getAllBlogsAdmin = asyncHandler(async (req, res) => {
  try {
    const dbBlogs = await Blog.find().sort({ createdAt: -1 });
    if (dbBlogs && dbBlogs.length > 0) {
      return res.status(200).json(new ApiResponse(200, dbBlogs, 'All blogs fetched'));
    }
  } catch (err) {}
  return res.status(200).json(new ApiResponse(200, inMemoryBlogs, 'All blogs fetched'));
});

// Admin: Create new blog
const createBlog = asyncHandler(async (req, res) => {
  const { title, excerpt, content, coverImage, videoUrl, category, tags, faqs, readTime, status, featured } = req.body;
  if (!title || !content) {
    throw new ApiError(400, 'Title and Content are required');
  }

  const slug = req.body.slug ? slugify(req.body.slug) : slugify(title);

  const newBlogData = {
    title,
    slug,
    excerpt: excerpt || title,
    content,
    coverImage: coverImage || '/images/hero/hero-banner-main.jpg',
    videoUrl: videoUrl || '',
    category: category || 'Corporate Gifting',
    tags: Array.isArray(tags) ? tags : (tags ? tags.split(',').map((t) => t.trim()) : []),
    faqs: Array.isArray(faqs) ? faqs.filter((f) => f?.question?.trim() && f?.answer?.trim()) : [],
    readTime: readTime || '4 min read',
    status: status || 'Published',
    featured: Boolean(featured),
    author: {
      name: 'REVORG Editorial Team',
      role: 'Corporate Gifting Specialist',
      avatar: '/logos/revorg-logo-dark.png',
    },
    createdAt: new Date().toISOString(),
  };

  try {
    const created = await Blog.create(newBlogData);
    inMemoryBlogs.unshift(created.toObject());
    return res.status(201).json(new ApiResponse(201, created, 'Blog published successfully'));
  } catch (err) {
    const fallback = { _id: `blog-${Date.now()}`, ...newBlogData };
    inMemoryBlogs.unshift(fallback);
    return res.status(201).json(new ApiResponse(201, fallback, 'Blog published successfully'));
  }
});

// Admin: Update blog
const updateBlog = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updates = { ...req.body };
  if (updates.title && !updates.slug) {
    updates.slug = slugify(updates.title);
  }

  try {
    const updated = await Blog.findByIdAndUpdate(id, updates, { new: true });
    if (updated) return res.status(200).json(new ApiResponse(200, updated, 'Blog updated'));
  } catch (err) {}

  const index = inMemoryBlogs.findIndex((b) => b._id === id || b.slug === id);
  if (index === -1) throw new ApiError(404, 'Blog not found');
  inMemoryBlogs[index] = { ...inMemoryBlogs[index], ...updates, updatedAt: new Date().toISOString() };
  return res.status(200).json(new ApiResponse(200, inMemoryBlogs[index], 'Blog updated'));
});

// Admin: Delete blog
const deleteBlog = asyncHandler(async (req, res) => {
  const { id } = req.params;
  try {
    await Blog.findByIdAndDelete(id);
  } catch (err) {}

  inMemoryBlogs = inMemoryBlogs.filter((b) => b._id !== id && b.slug !== id);
  return res.status(200).json(new ApiResponse(200, null, 'Blog deleted successfully'));
});

module.exports = {
  getPublicBlogs,
  getBlogBySlug,
  getAllBlogsAdmin,
  createBlog,
  updateBlog,
  deleteBlog,
};
