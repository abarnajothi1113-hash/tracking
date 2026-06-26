const User = require("../models/User");
const Bus = require("../models/Bus");
const Driver = require("../models/Driver");
const Route = require("../models/Route");
const Journey = require("../models/Journey");
const Payment = require("../models/Payment");
const ExcelJS = require("exceljs");
const PDFDocument = require("pdfkit");

exports.getDashboard = async (_req, res) => {
  try {
    const [
      totalUsers, passengers, drivers, activeBuses, inactiveBuses,
      totalTrips, revenue, dailyTrips, monthlyTrips,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "passenger" }),
      User.countDocuments({ role: "driver" }),
      Bus.countDocuments({ status: "active" }),
      Bus.countDocuments({ status: "inactive" }),
      Journey.countDocuments({ status: "completed" }),
      Payment.aggregate([{ $match: { status: "completed" } }, { $group: { _id: null, total: { $sum: "$amount" } } }]),
      Journey.aggregate([
        { $match: { createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } },
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Journey.aggregate([
        { $match: { createdAt: { $gte: new Date(new Date().getFullYear(), 0, 1) } } },
        { $group: { _id: { $month: "$createdAt" }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const busStatus = await Bus.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]);
    const driverStatus = await Driver.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]);

    res.json({
      success: true,
      dashboard: {
        totalUsers,
        passengers,
        drivers,
        activeBuses,
        inactiveBuses,
        totalTrips,
        revenue: revenue[0]?.total || 0,
        dailyTrips,
        monthlyTrips,
        busStatus,
        driverStatus,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAnalytics = async (_req, res) => {
  try {
    const [totalBuses, totalDrivers, totalRoutes, totalStops, totalJourneys] = await Promise.all([
      Bus.countDocuments(),
      Driver.countDocuments(),
      Route.countDocuments(),
      require("../models/Stop").countDocuments(),
      Journey.countDocuments(),
    ]);
    res.json({
      success: true,
      analytics: { totalBuses, totalDrivers, totalRoutes, totalStops, totalJourneys },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.exportExcel = async (_req, res) => {
  try {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Buses");
    sheet.columns = [
      { header: "Bus ID", key: "busId", width: 15 },
      { header: "Bus Number", key: "busNumber", width: 15 },
      { header: "Type", key: "busType", width: 12 },
      { header: "Status", key: "status", width: 12 },
      { header: "Capacity", key: "capacity", width: 10 },
    ];
    const buses = await Bus.find();
    buses.forEach((b) => sheet.addRow(b.toObject()));
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", "attachment; filename=smartbus-report.xlsx");
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.exportPDF = async (_req, res) => {
  try {
    const doc = new PDFDocument();
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "attachment; filename=smartbus-report.pdf");
    doc.pipe(res);
    doc.fontSize(20).text("SmartBus Report", { align: "center" });
    doc.moveDown();
    const buses = await Bus.find();
    buses.forEach((b) => {
      doc.fontSize(12).text(`${b.busNumber} - ${b.busType} - ${b.status}`);
    });
    doc.end();
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
