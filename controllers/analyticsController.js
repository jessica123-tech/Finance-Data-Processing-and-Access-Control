const Transaction = require('../models/Transaction');
const User = require('../models/User');

const getDashboardSummary = async (req, res) => {
  try {
    const { category, startDate, endDate } = req.query;
    let query = { isDeleted: false };
    
    if (req.user.role === 'Viewer') {
      query.userId = req.user.id;
    }

    if (category) query.category = category;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const transactions = await Transaction.find(query);

    let totalIncome = 0;
    let totalExpenses = 0;
    const categoryTotals = {};
    const monthlySummaryList = {};

    transactions.forEach(t => {
      if (t.status !== 'approved') return; // Skip pending transactions for financial totals

      if (t.type === 'income') {
        totalIncome += t.amount;
      } else if (t.type === 'expense') {
        totalExpenses += t.amount;
        
        if (!categoryTotals[t.category]) categoryTotals[t.category] = 0;
        categoryTotals[t.category] += t.amount;
      }

      const monthYear = `${t.date.getFullYear()}-${String(t.date.getMonth() + 1).padStart(2, '0')}`;
      if (!monthlySummaryList[monthYear]) {
        monthlySummaryList[monthYear] = { income: 0, expense: 0 };
      }
      if (t.type === 'income') {
        monthlySummaryList[monthYear].income += t.amount;
      } else {
        monthlySummaryList[monthYear].expense += t.amount;
      }
    });

    let topSpendingCategory = null;
    let maxSpend = 0;
    for (const [cat, amt] of Object.entries(categoryTotals)) {
      if (amt > maxSpend) {
        maxSpend = amt;
        topSpendingCategory = cat;
      }
    }

    const categoryGraphData = {
      labels: Object.keys(categoryTotals),
      data: Object.values(categoryTotals)
    };

    const monthlyGraphData = {
      labels: Object.keys(monthlySummaryList).sort(),
      incomeData: Object.keys(monthlySummaryList).sort().map(m => monthlySummaryList[m].income),
      expenseData: Object.keys(monthlySummaryList).sort().map(m => monthlySummaryList[m].expense)
    };

    // Weekly Trends (Last 4 weeks)
    const weeklyTrends = [];
    for (let i = 0; i < 4; i++) {
        const start = new Date();
        start.setDate(start.getDate() - (i + 1) * 7);
        const end = new Date();
        end.setDate(end.getDate() - i * 7);
        
        const weekData = transactions.filter(t => t.date >= start && t.date < end);
        weeklyTrends.unshift({
            week: `Week ${4-i}`,
            income: weekData.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0),
            expense: weekData.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
        });
    }

    // Role-based Recent Activity Logic
    let recentTransactions = [];
    if (req.user.role === 'Admin') {
      recentTransactions = await Transaction.find({ isDeleted: false })
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('createdBy', 'name email role');
    } else if (req.user.role === 'Analyst') {
      recentTransactions = await Transaction.find({ isDeleted: false })
        .sort({ date: -1 })
        .limit(10)
        .populate('createdBy', 'name email role');
    } else if (req.user.role === 'Viewer') {
      recentTransactions = await Transaction.find({ isDeleted: false, userId: req.user.id })
        .sort({ date: -1 })
        .limit(10)
        .populate('createdBy', 'name email role');
    }

    let activeUsersCount = 0;
    let insights = [];

    if (req.user.role === 'Admin') {
      activeUsersCount = await User.countDocuments({ isActive: true });
    } else if (req.user.role === 'Analyst') {
      // Generate some basic textual insights
      if (totalExpenses > topSpendingCategory * 0.5) {
        insights.push(`Warning: Over 50% of spending was in ${topSpendingCategory}.`);
      }
      if (totalExpenses > totalIncome && totalIncome > 0) {
         insights.push(`Expenses exceeded income across the selected period.`);
      } else {
         insights.push(`Healthy margin: Net balance is positive.`);
      }
      if (weeklyTrends.length > 1) {
         const lastWk = weeklyTrends[0].expense;
         const prevWk = weeklyTrends[1].expense;
         if (lastWk > prevWk && prevWk > 0) {
             const pct = Math.round(((lastWk - prevWk) / prevWk) * 100);
             insights.push(`Expenses increased by ${pct}% over the last week comparison.`);
         } else if (lastWk < prevWk && prevWk > 0) {
             const pct = Math.round(((prevWk - lastWk) / prevWk) * 100);
             insights.push(`Great job! Expenses dropped by ${pct}% over the last week comparison.`);
         }
      }
    }

    res.status(200).json({
      success: true,
      data: {
        totalIncome,
        totalExpenses,
        netBalance: totalIncome - totalExpenses,
        topSpendingCategory,
        categoryGraphData,
        monthlyGraphData,
        weeklyTrends, 
        recentTransactions,
        activeUsersCount,
        insights
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getDashboardSummary };
