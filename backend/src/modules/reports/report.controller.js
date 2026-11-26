const ReportService = require('./report.service');
const asyncHandler = require('../../utils/asyncHandler');

const ReportController = {
  getDashboard: asyncHandler(async (req, res) => {
    const data = await ReportService.dashboard(req.user.id);
    res.status(200).json({ success: true, data });
  }),
};

module.exports = ReportController;
