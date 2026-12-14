const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const Lead = require('../models/leadModel');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    Get all leads with search, filter, sort, and pagination
// @route   GET /api/leads
// @access  Private
const getLeads = async (req, res, next) => {
  try {
    const search = (req.query.search || req.query.q || '').trim();
    const status = (req.query.status || '').trim();
    const source = (req.query.source || '').trim();
    const sortBy = req.query.sortBy === 'name' ? 'name' : 'createdAt';
    const sortOrder = (req.query.sortOrder || req.query.order) === 'asc' ? 1 : -1;

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const filter = {};

    if (status && status !== 'All') {
      filter.status = status;
    }

    if (source && source !== 'All') {
      filter.source = source;
    }

    if (search) {
      const safePattern = escapeRegex(search);
      const regex = new RegExp(safePattern, 'i');
      filter.$or = [
        { firstName: regex },
        { lastName: regex },
        { email: regex },
        { company: regex },
        {
          $expr: {
            $regexMatch: {
              input: { $concat: ['$firstName', ' ', '$lastName'] },
              regex: safePattern,
              options: 'i',
            },
          },
        },
      ];
    }

    const sortOptions =
      sortBy === 'name'
        ? { firstName: sortOrder, lastName: sortOrder }
        : { createdAt: sortOrder };

    const [leads, total] = await Promise.all([
      Lead.find(filter).sort(sortOptions).skip(skip).limit(limit),
      Lead.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Leads fetched successfully',
      data: {
        leads,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        },
      },
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Get single lead by ID
// @route   GET /api/leads/:id
// @access  Private
const getLeadById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid lead ID format.',
        data: null,
      });
    }

    const lead = await Lead.findById(id);
    if (!lead) {
      return res.status(404).json({
        success: false,
        message: 'Lead not found.',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Lead fetched successfully',
      data: lead,
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Create a new lead
// @route   POST /api/leads
// @access  Private
const createLead = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
        errors: errors.array(),
        data: null,
      });
    }

    const {
      firstName,
      lastName,
      email,
      phone,
      company,
      companyName,
      source,
      leadSource,
      status,
      leadStatus,
      notes,
      followUpDate,
    } = req.body;

    const normalizedEmail = email.trim().toLowerCase();
    const existingLead = await Lead.findOne({ email: normalizedEmail });
    if (existingLead) {
      return res.status(409).json({
        success: false,
        message: 'A lead with this email address already exists.',
        data: null,
      });
    }

    const lead = await Lead.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      company: (company ?? companyName ?? '').trim(),
      source: source || leadSource || 'Website',
      status: status || leadStatus || 'New',
      notes: (notes || '').trim(),
      followUpDate: followUpDate || null,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: 'Lead created successfully',
      data: lead,
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Update an existing lead
// @route   PUT /api/leads/:id
// @access  Private
const updateLead = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid lead ID format.',
        data: null,
      });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
        errors: errors.array(),
        data: null,
      });
    }

    const lead = await Lead.findById(id);
    if (!lead) {
      return res.status(404).json({
        success: false,
        message: 'Lead not found.',
        data: null,
      });
    }

    const {
      firstName,
      lastName,
      email,
      phone,
      company,
      companyName,
      source,
      leadSource,
      status,
      leadStatus,
      notes,
      followUpDate,
    } = req.body;

    if (email !== undefined) {
      const normalizedEmail = email.trim().toLowerCase();
      if (normalizedEmail !== lead.email) {
        const duplicate = await Lead.findOne({
          email: normalizedEmail,
          _id: { $ne: id },
        });
        if (duplicate) {
          return res.status(409).json({
            success: false,
            message: 'Another lead with this email address already exists.',
            data: null,
          });
        }
      }
      lead.email = normalizedEmail;
    }

    if (firstName !== undefined) lead.firstName = firstName.trim();
    if (lastName !== undefined) lead.lastName = lastName.trim();
    if (phone !== undefined) lead.phone = phone.trim();

    const resolvedCompany = company !== undefined ? company : companyName;
    if (resolvedCompany !== undefined) lead.company = resolvedCompany.trim();

    const resolvedSource = source !== undefined ? source : leadSource;
    if (resolvedSource !== undefined) lead.source = resolvedSource;

    const resolvedStatus = status !== undefined ? status : leadStatus;
    if (resolvedStatus !== undefined) lead.status = resolvedStatus;

    if (notes !== undefined) lead.notes = notes.trim();
    if (followUpDate !== undefined) lead.followUpDate = followUpDate || null;

    const updatedLead = await lead.save();

    return res.status(200).json({
      success: true,
      message: 'Lead updated successfully',
      data: updatedLead,
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Update only lead status
// @route   PATCH /api/leads/:id/status
// @access  Private
const updateLeadStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid lead ID format.',
        data: null,
      });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
        errors: errors.array(),
        data: null,
      });
    }

    const lead = await Lead.findByIdAndUpdate(
      id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: 'Lead not found.',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: `Lead status updated to ${lead.status}`,
      data: lead,
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Delete a lead
// @route   DELETE /api/leads/:id
// @access  Private
const deleteLead = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid lead ID format.',
        data: null,
      });
    }

    const lead = await Lead.findByIdAndDelete(id);
    if (!lead) {
      return res.status(404).json({
        success: false,
        message: 'Lead not found.',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Lead deleted successfully',
      data: { id: lead._id },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getLeads,
  getLeadById,
  createLead,
  updateLead,
  updateLeadStatus,
  deleteLead,
};
