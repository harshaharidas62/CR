const express = require('express');
const { body } = require('express-validator');
const {
  getLeads,
  getLeadById,
  createLead,
  updateLead,
  updateLeadStatus,
  deleteLead,
} = require('../controllers/leadController');
const { protect } = require('../middleware/authMiddleware');
const { LEAD_SOURCES, LEAD_STATUSES } = require('../models/leadModel');

const router = express.Router();

const createLeadValidation = [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address'),
  body('phone').trim().notEmpty().withMessage('Phone number is required'),
  body('status')
    .optional()
    .isIn(LEAD_STATUSES)
    .withMessage(`Status must be one of: ${LEAD_STATUSES.join(', ')}`),
  body('source')
    .optional()
    .isIn(LEAD_SOURCES)
    .withMessage(`Source must be one of: ${LEAD_SOURCES.join(', ')}`),
  body('followUpDate')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage('Follow-up date must be a valid ISO date'),
];

const updateLeadValidation = [
  body('firstName')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('First name cannot be empty'),
  body('lastName')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Last name cannot be empty'),
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email address'),
  body('phone')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Phone number cannot be empty'),
  body('status')
    .optional()
    .isIn(LEAD_STATUSES)
    .withMessage(`Status must be one of: ${LEAD_STATUSES.join(', ')}`),
  body('source')
    .optional()
    .isIn(LEAD_SOURCES)
    .withMessage(`Source must be one of: ${LEAD_SOURCES.join(', ')}`),
  body('followUpDate')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage('Follow-up date must be a valid ISO date'),
];

const statusValidation = [
  body('status')
    .notEmpty()
    .withMessage('Lead status is required')
    .isIn(LEAD_STATUSES)
    .withMessage(`Status must be one of: ${LEAD_STATUSES.join(', ')}`),
];

// Protect all lead management routes
router.use(protect);

router.route('/').get(getLeads).post(createLeadValidation, createLead);
router
  .route('/:id')
  .get(getLeadById)
  .put(updateLeadValidation, updateLead)
  .delete(deleteLead);
router.patch('/:id/status', statusValidation, updateLeadStatus);

module.exports = router;
