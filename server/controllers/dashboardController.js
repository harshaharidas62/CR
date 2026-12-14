const Lead = require('../models/leadModel');

// @desc    Get dynamic dashboard lead statistics from MongoDB
// @route   GET /api/dashboard/stats
// @access  Private
const getDashboardStats = async (_req, res, next) => {
  try {
    const [statusCounts, recentLeads, upcomingFollowUps] = await Promise.all([
      Lead.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ]),
      Lead.find().sort({ createdAt: -1 }).limit(5),
      Lead.find({
        followUpDate: { $ne: null },
        status: { $nin: ['Converted', 'Lost'] },
      })
        .sort({ followUpDate: 1 })
        .limit(5),
    ]);

    const countsByStatus = {
      New: 0,
      Contacted: 0,
      Qualified: 0,
      Converted: 0,
      Lost: 0,
    };

    let totalLeads = 0;
    statusCounts.forEach((entry) => {
      if (countsByStatus[entry._id] !== undefined) {
        countsByStatus[entry._id] = entry.count;
      }
      totalLeads += entry.count;
    });

    const conversionRate =
      totalLeads > 0
        ? Math.round((countsByStatus.Converted / totalLeads) * 100)
        : 0;

    return res.status(200).json({
      success: true,
      message: 'Dashboard statistics fetched successfully',
      data: {
        totalLeads,
        newLeads: countsByStatus.New,
        contactedLeads: countsByStatus.Contacted,
        qualifiedLeads: countsByStatus.Qualified,
        convertedLeads: countsByStatus.Converted,
        lostLeads: countsByStatus.Lost,
        conversionRate,
        statusBreakdown: countsByStatus,
        recentLeads,
        upcomingFollowUps,
      },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getDashboardStats };
