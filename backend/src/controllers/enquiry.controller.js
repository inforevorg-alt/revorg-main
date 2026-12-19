const Enquiry = require('../models/Enquiry');
const { ApiError } = require('../utils/ApiError');
const { ApiResponse } = require('../utils/ApiResponse');
const { asyncHandler } = require('../utils/asyncHandler');
const { sendEnquiryEmail } = require('../utils/sendEnquiryEmail');

const sampleEnquiries = [
  { _id: 'enq-101', name: 'Vikramaditya Roy', company: 'Zomato Enterprise', email: 'v.roy@zomato.in', phone: '+91 98765 43210', category: 'Executive Kits', quantity: 250, budget: 'Rs. 2,500/kit', message: 'Requirement for annual leadership summit welcome boxes with debossed names.', status: 'New', createdAt: '2026-11-25T10:30:00.000Z' },
  { _id: 'enq-102', name: 'Ananya Deshmukh', company: 'Deloitte India', email: 'ananya.d@deloitte.com', phone: '+91 91234 56789', category: 'Tech Gadgets', quantity: 600, budget: 'Rs. 3,000/kit', message: 'Festive onboarding gift set with customized ANC earbuds and leather journal.', status: 'Contacted', createdAt: '2026-11-24T14:15:00.000Z' },
  { _id: 'enq-103', name: 'Rohan Mehra', company: 'Razorpay', email: 'rohan.m@razorpay.com', phone: '+91 99887 76655', category: 'Drinkware', quantity: 1200, budget: 'Rs. 1,200/unit', message: 'Custom ceramic insulated bottles with company mascot laser engraved.', status: 'Pending', createdAt: '2026-11-22T09:00:00.000Z' },
  { _id: 'enq-104', name: 'Pooja Kashyap', company: 'CRED', email: 'pooja.k@cred.club', phone: '+91 97711 22334', category: 'Executive Kits', quantity: 150, budget: 'Rs. 4,500/kit', message: 'Exclusive luxury brass hampers for top partner founders.', status: 'Completed', createdAt: '2026-11-20T16:45:00.000Z' }
];

let inMemoryEnquiries = [...sampleEnquiries];

const getEnquiries = asyncHandler(async (req, res) => {
  const list = await Enquiry.find().sort({ createdAt: -1 });
  return res.status(200).json(new ApiResponse(200, list, 'Enquiries fetched'));
});

const createEnquiry = asyncHandler(async (req, res) => {
  try {
    const enq = await Enquiry.create(req.body);
    inMemoryEnquiries.unshift(enq.toObject());
    sendEnquiryEmail(enq.toObject()).catch((err) =>
      console.error('[Brevo] Enquiry email failed:', err.message)
    );
    return res.status(201).json(new ApiResponse(201, enq, 'Enquiry submitted successfully'));
  } catch (err) {
    const fallback = { _id: `enq-${Date.now()}`, ...req.body, status: 'New', createdAt: new Date().toISOString() };
    inMemoryEnquiries.unshift(fallback);
    sendEnquiryEmail(fallback).catch((emailErr) =>
      console.error('[Brevo] Enquiry email failed:', emailErr.message)
    );
    return res.status(201).json(new ApiResponse(201, fallback, 'Enquiry submitted successfully'));
  }
});

const updateEnquiryStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, notes } = req.body;
  try {
    const updated = await Enquiry.findByIdAndUpdate(id, { status, ...(notes ? { notes } : {}) }, { new: true });
    if (updated) return res.status(200).json(new ApiResponse(200, updated, 'Status updated'));
  } catch (err) {}

  const index = inMemoryEnquiries.findIndex(e => e._id === id);
  if (index === -1) throw new ApiError(404, 'Enquiry not found');
  inMemoryEnquiries[index] = { ...inMemoryEnquiries[index], status, ...(notes ? { notes } : {}) };
  return res.status(200).json(new ApiResponse(200, inMemoryEnquiries[index], 'Status updated'));
});

module.exports = { getEnquiries, createEnquiry, updateEnquiryStatus };
