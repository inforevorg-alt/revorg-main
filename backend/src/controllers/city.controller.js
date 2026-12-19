const mongoose = require('mongoose');
const City = require('../models/City');
const { ApiResponse } = require('../utils/ApiResponse');
const { ApiError } = require('../utils/ApiError');
const { asyncHandler } = require('../utils/asyncHandler');

// Seed Delhi NCR Hubs with rich SEO & Social Sharing defaults
const delhiNcrCities = [
  {
    _id: 'city-delhi',
    name: 'Delhi NCR (Central & South)',
    slug: 'delhi',
    state: 'Delhi NCR',
    hubAreas: [
      'Connaught Place',
      'Aerocity Hub',
      'Nehru Place',
      'Okhla Phase 1-3',
      'Barakhamba Road',
      'Saket District Centre',
    ],
    deliveryDays: 'Same Day Sample Dispatch | 24–48h Bulk',
    sampleAvailable: true,
    tagline: 'Luxury Corporate Gifting & Executive Hampers in the National Capital',
    status: 'Active',
    seo: {
      targetSubSlug: 'delhi',
      metaTitle: 'Corporate Gifting in Delhi NCR - Luxury Welcome Kits & Hampers | REVORG',
      metaDescription:
        'Custom corporate gifting, onboarding kits, and premium merchandise delivered across Delhi, Aerocity, and Okhla. Same-day sample box approval.',
      focusKeywords: [
        'corporate gifting delhi',
        'employee welcome kits delhi',
        'luxury hampers aerocity',
        'corporate gifts okhla',
      ],
      canonicalUrl: 'https://revorg.in/corporate-gifting/delhi',
      ogTitle: 'REVORG Corporate Gifting & Welcome Kits Delhi NCR',
      ogDescription: 'Bespoke corporate gifts & custom branding kits across Delhi.',
      ogImage: '/images/hero/hero-banner-main.jpg',
      faqs: [
        {
          q: 'Do you provide same-day sample kits in Delhi NCR?',
          a: 'Yes, physical sample welcome boxes can be hand-delivered across Central Delhi, Aerocity, and South Delhi corporate hubs within 4-6 business hours.',
        },
        {
          q: 'What is the MOQ for corporate gifting in Delhi?',
          a: 'Our minimum order quantity starts at 25 units with custom laser engraving and logo branding.',
        },
      ],
    },
  },
  {
    _id: 'city-gurgaon',
    name: 'Gurgaon (Gurugram)',
    slug: 'gurgaon',
    state: 'Delhi NCR',
    hubAreas: [
      'DLF Cyber City',
      'Golf Course Road',
      'Udyog Vihar Phase 1-5',
      'Sohna Road Tech Parks',
      'Cyber Park Sec-20',
      'Manesar IMT',
    ],
    deliveryDays: '24–48 Hours Doorstep Express',
    sampleAvailable: true,
    tagline: 'Premier Corporate Gifting & Custom Tech Kits for Gurugram Startups & Fortune 500s',
    status: 'Active',
    seo: {
      targetSubSlug: 'gurgaon',
      metaTitle: 'Corporate Gifting in Gurgaon (Gurugram) - Tech Kits & Hampers | REVORG',
      metaDescription:
        'Deliver branded onboarding kits, tech desk hubs, and executive hampers across DLF Cyber City, Golf Course Road, and Udyog Vihar Gurgaon.',
      focusKeywords: [
        'corporate gifting gurgaon',
        'welcome kits cyber city',
        'employee gifting gurugram',
        'custom merchandise udyog vihar',
      ],
      canonicalUrl: 'https://revorg.in/corporate-gifting/gurgaon',
      ogTitle: 'REVORG Corporate Gifting in Gurgaon (Cyber City)',
      ogDescription: 'Luxury curated kits for Gurugram enterprises.',
      ogImage: '/images/hero/hero-banner-main.jpg',
      faqs: [
        {
          q: 'Can you deliver directly to Gurugram tech park towers?',
          a: 'Yes, we execute daily direct-to-desk deliveries in Cyber City, Horizon Center, Cyber Park, and Candor TechSpace.',
        },
        {
          q: 'Can we inspect physical samples before placing bulk orders?',
          a: 'Our corporate executive brings fully branded samples to your Gurgaon office for live leadership review.',
        },
      ],
    },
  },
  {
    _id: 'city-noida',
    name: 'Noida & Greater Noida',
    slug: 'noida',
    state: 'Delhi NCR',
    hubAreas: [
      'Sector 62 Tech Zone',
      'Noida Expressway IT Hub',
      'Sector 18 Commercial Hub',
      'Advant Navis Sector 142',
      'Knowledge Park Greater Noida',
    ],
    deliveryDays: '24–48 Hours Direct Delivery',
    sampleAvailable: true,
    tagline: 'Custom Employee Onboarding Hampers & Tech Gifts for Noida IT Enterprises',
    status: 'Active',
    seo: {
      targetSubSlug: 'noida',
      metaTitle: 'Corporate Gifting in Noida & Greater Noida - Custom Hampers | REVORG',
      metaDescription:
        'Leading corporate gifting provider in Noida Sector 62 and Expressway. Customized mugs, bottles, executive boxes with logo embossing.',
      focusKeywords: [
        'corporate gifting noida',
        'welcome kits sector 62 noida',
        'onboarding boxes greater noida',
        'custom corporate gifts noida expressway',
      ],
      canonicalUrl: 'https://revorg.in/corporate-gifting/noida',
      ogTitle: 'REVORG Noida Corporate Gifting Solutions',
      ogDescription: 'Curated welcome kits and executive gifts across Noida.',
      ogImage: '/images/hero/hero-banner-main.jpg',
      faqs: [
        {
          q: 'How fast can orders be dispatched in Noida?',
          a: 'Standard branded merchandise dispatches within 24–48 hours from our NCR fulfillment center.',
        },
      ],
    },
  },
  {
    _id: 'city-faridabad',
    name: 'Faridabad',
    slug: 'faridabad',
    state: 'Delhi NCR',
    hubAreas: [
      'Mathura Road Corridor',
      'Sector 15 Market',
      'Industrial Area Sector 24',
      'Greenfield Colony',
      'Bata Chowk Industrial Hub',
    ],
    deliveryDays: '24–48 Hours',
    sampleAvailable: true,
    tagline: 'Industrial & Corporate Merchandising Solutions in Faridabad',
    status: 'Active',
    seo: {
      targetSubSlug: 'faridabad',
      metaTitle: 'Corporate Gifting in Faridabad - Industrial & Enterprise Hampers | REVORG',
      metaDescription:
        'Custom corporate gifts, factory employee packs, and festive hampers in Faridabad Mathura Road and Sector 24 industrial hubs.',
      focusKeywords: [
        'corporate gifting faridabad',
        'employee kits mathura road',
        'festive hampers faridabad',
      ],
      canonicalUrl: 'https://revorg.in/corporate-gifting/faridabad',
      ogTitle: 'REVORG Corporate Gifting in Faridabad',
      ogDescription: 'Bespoke corporate gifts in Faridabad NCR.',
      ogImage: '/images/hero/hero-banner-main.jpg',
      faqs: [
        {
          q: 'Do you serve manufacturing and factory teams in Faridabad?',
          a: 'Yes, we craft durable, functional employee utility kits and anniversary hampers for plant and headquarter teams.',
        },
      ],
    },
  },
  {
    _id: 'city-ghaziabad',
    name: 'Ghaziabad',
    slug: 'ghaziabad',
    state: 'Delhi NCR',
    hubAreas: [
      'Indirapuram Commercial Area',
      'Sahibabad Industrial Area',
      'Vaishali Commercial Hub',
      'Raj Nagar District Centre (RDC)',
      'Loni Border Logistics Hub',
    ],
    deliveryDays: '24–48 Hours',
    sampleAvailable: true,
    tagline: 'Custom Branded Hampers & Staff Appreciation Kits in Ghaziabad',
    status: 'Active',
    seo: {
      targetSubSlug: 'ghaziabad',
      metaTitle: 'Corporate Gifting in Ghaziabad - Staff Hampers & Merchandise | REVORG',
      metaDescription:
        'Deliver premium welcome boxes and festive hampers in Indirapuram, Vaishali, and Sahibabad Ghaziabad with free custom mockups.',
      focusKeywords: [
        'corporate gifting ghaziabad',
        'welcome kits indirapuram',
        'corporate hampers vaishali',
        'merchandise sahibabad',
      ],
      canonicalUrl: 'https://revorg.in/corporate-gifting/ghaziabad',
      ogTitle: 'REVORG Corporate Gifting in Ghaziabad NCR',
      ogDescription: 'Enterprise gifting solutions across Ghaziabad.',
      ogImage: '/images/hero/hero-banner-main.jpg',
      faqs: [],
    },
  },
];

let inMemoryCities = [...delhiNcrCities];

// Auto-seed disabled for production
const getCities = asyncHandler(async (req, res) => {
  const list = await City.find({ status: 'Active' }).sort({ name: 1 });
  return res.status(200).json(new ApiResponse(200, list, 'Cities fetched'));
});

const getCityBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  try {
    const city = await City.findOne({ slug: slug.toLowerCase() });
    if (city) return res.status(200).json(new ApiResponse(200, city, 'City found'));
  } catch (err) {}

  const local = inMemoryCities.find((c) => c.slug.toLowerCase() === slug.toLowerCase());
  if (!local) throw new ApiError(404, 'City not found in Delhi NCR');
  return res.status(200).json(new ApiResponse(200, local, 'City found'));
});

const createCity = asyncHandler(async (req, res) => {
  const { name, hubAreas, deliveryDays, tagline, state, seo } = req.body;
  if (!name) throw new ApiError(400, 'City name is required');

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  const newCity = {
    _id: `city-${Date.now()}`,
    name,
    slug,
    state: state || 'Delhi NCR',
    hubAreas: Array.isArray(hubAreas) ? hubAreas : hubAreas?.split(',').map((s) => s.trim()) || [],
    deliveryDays: deliveryDays || '24–48 Hours Express Dispatch',
    sampleAvailable: true,
    tagline: tagline || `Corporate Gifting & Welcome Kits in ${name}`,
    status: 'Active',
    seo: seo || {
      targetSubSlug: slug,
      metaTitle: `Corporate Gifting in ${name} - Custom Kits & Hampers | REVORG`,
      metaDescription: `Premium corporate gifts and welcome kits across ${name} Delhi NCR.`,
      focusKeywords: [`corporate gifting ${name.toLowerCase()}`],
      canonicalUrl: `https://revorg.in/corporate-gifting/${slug}`,
    },
  };

  try {
    const created = await City.create(newCity);
    inMemoryCities.push(created.toObject());
    return res.status(201).json(new ApiResponse(201, created, 'City added successfully'));
  } catch (err) {
    inMemoryCities.push(newCity);
    return res.status(201).json(new ApiResponse(201, newCity, 'City added successfully'));
  }
});

const updateCitySeo = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;

  let city = null;
  try {
    if (mongoose.Types.ObjectId.isValid(id)) {
      city = await City.findById(id);
    }
    if (!city) {
      city = await City.findOne({ $or: [{ slug: id.toLowerCase() }, { _id: id }] });
    }
  } catch (err) {
    console.error('Error finding city in DB:', err);
  }

  if (city) {
    if (updateData.name) city.name = updateData.name;
    if (updateData.slug) city.slug = updateData.slug;
    if (updateData.tagline) city.tagline = updateData.tagline;
    if (updateData.deliveryDays) city.deliveryDays = updateData.deliveryDays;
    if (updateData.hubAreas) city.hubAreas = updateData.hubAreas;
    if (updateData.seo) {
      city.seo = {
        ...((city.seo && typeof city.seo.toObject === 'function') ? city.seo.toObject() : city.seo),
        ...updateData.seo,
        focusKeywords: updateData.seo.focusKeywords || city.seo?.focusKeywords || [],
        faqs: updateData.seo.faqs || city.seo?.faqs || [],
      };
      city.markModified('seo');
    }
    await city.save();

    // Also update in-memory cache if present
    const memIdx = inMemoryCities.findIndex(c => c._id?.toString() === city._id.toString() || c.slug === city.slug);
    if (memIdx !== -1) {
      inMemoryCities[memIdx] = city.toObject();
    }

    return res.status(200).json(new ApiResponse(200, city, 'SEO updated successfully'));
  }

  // In-memory fallback
  const idx = inMemoryCities.findIndex(c => c._id === id || c.slug === id.toLowerCase());
  if (idx !== -1) {
    inMemoryCities[idx] = {
      ...inMemoryCities[idx],
      ...updateData,
      seo: { ...inMemoryCities[idx].seo, ...updateData.seo },
    };
    return res.status(200).json(new ApiResponse(200, inMemoryCities[idx], 'SEO updated successfully'));
  }

  throw new ApiError(404, `City "${id}" not found for SEO update`);
});

const deleteCity = asyncHandler(async (req, res) => {
  const { id } = req.params;
  try {
    await City.findByIdAndDelete(id);
  } catch (err) {}
  inMemoryCities = inMemoryCities.filter((c) => c._id !== id && c.slug !== id);
  return res.status(200).json(new ApiResponse(200, { id }, 'City deleted successfully'));
});

module.exports = {
  getCities,
  getCityBySlug,
  createCity,
  updateCitySeo,
  deleteCity,
};
