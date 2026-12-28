import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import DashboardHeader from './DashboardHeader';
import {
  bloodBankSampleData,
  formatCompactINR,
  formatINR,
  incomeByModuleSampleData,
  kpiSampleData,
  kpiSparklineSampleData,
  medicinesStockSampleData,
  monthlyExpensesSampleData,
  recentActivityFieldsSampleData,
  staffAttendanceSampleData,
  yearlyFinanceSampleData,
} from './dashboardSampleData';
import '../styles/SuperAdminDashboard.css';

// Existing dashboard data — values unchanged.
const appointments = [
  { id: 'APT-1041', time: '09:30 AM', patientName: 'Aarav Patil', doctorName: 'Dr. Neha Kulkarni', type: 'OPD Consultation', status: 'Confirmed' },
  { id: 'APT-1042', time: '10:00 AM', patientName: 'Sunita Deshmukh', doctorName: 'Dr. Rohan Joshi', type: 'Follow-up', status: 'Waiting' },
  { id: 'APT-1043', time: '10:45 AM', patientName: 'Mohit Sharma', doctorName: 'Dr. Priya Nair', type: 'Cardiology', status: 'Completed' },
  { id: 'APT-1044', time: '11:15 AM', patientName: 'Kavita More', doctorName: 'Dr. Sameer Phadke', type: 'Gynecology', status: 'Confirmed' },
  { id: 'APT-1045', time: '12:00 PM', patientName: 'Imran Shaikh', doctorName: 'Dr. Anil Pawar', type: 'Neurology', status: 'Cancelled' },
  { id: 'APT-1046', time: '12:30 PM', patientName: 'Riya Kulkarni', doctorName: 'Dr. Meera Iyer', type: 'Pediatrics', status: 'Waiting' },
];

const weeklyRevenue = [
  { day: 'Mon', revenue: 185000 },
  { day: 'Tue', revenue: 224000 },
  { day: 'Wed', revenue: 198000 },
  { day: 'Thu', revenue: 262000 },
  { day: 'Fri', revenue: 284500 },
  { day: 'Sat', revenue: 246000 },
  { day: 'Sun', revenue: 161500 },
];

const recentActivities = [
  { id: 1, activity: 'New patient registered', detail: 'Aarav Patil (P-20481) was registered at reception.', time: '5 min ago', tone: 'green' },
  { id: 2, activity: 'Appointment booked', detail: 'OPD appointment booked with Dr. Neha Kulkarni.', time: '18 min ago', tone: 'blue' },
  { id: 3, activity: 'Patient admitted', detail: 'Mohit Sharma admitted to IPD (Bed B-204).', time: '35 min ago', tone: 'orange' },
  { id: 4, activity: 'Lab report completed', detail: 'CBC report completed for Sunita Deshmukh.', time: '1h ago', tone: 'purple' },
  { id: 5, activity: 'Payment received', detail: '₹4,500 payment received for invoice INV-3088.', time: '1h ago', tone: 'red' },
];

// Existing single-value metrics, preserved from the original stats.
const totalBeds = 120;
const availableBeds = 38;
const occupiedBeds = totalBeds - availableBeds;
const occupancyPct = ((occupiedBeds / totalBeds) * 100).toFixed(1);
const todaysAppointmentTotal = 128;

const COLORS = {
  text: '#0F172A',
  muted: '#64748B',
  green: '#22A06B',
  red: '#E02424',
  teal: '#00A99D',
  amber: '#F29D12',
  border: '#E5E9F0',
};

const SPARKLINE_FILLS = {
  green: '#DCF3E8',
  red: '#FCE3E3',
};

const cardIcons = {
  appointments: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 2v4" /><path d="M16 2v4" />
      <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M3 10h18" />
      <path d="m9 16 2 2 4-5" />
    </svg>
  ),
  bed: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 20v-8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8" />
      <path d="M5 10V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4" /><path d="M3 18h18" />
    </svg>
  ),
  medicine: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
      <path d="m8.5 8.5 7 7" />
    </svg>
  ),
  blood: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2.5s-6 6.4-6 10.2a6 6 0 1 0 12 0c0-3.8-6-10.2-6-10.2Z" />
      <path d="M9 13.5h6" /><path d="M12 10.5v6" />
    </svg>
  ),
};

const moduleIcons = {
  opd: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" /><path d="M9 12h6" /><path d="M12 9v6" />
    </svg>
  ),
  ipd: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 4v16" /><path d="M2 8h18a2 2 0 0 1 2 2v10" />
      <path d="M2 17h20" /><path d="M6 8v9" />
    </svg>
  ),
  pharmacy: cardIcons.medicine,
  pathology: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 2v7.31" /><path d="M14 9.3V2" /><path d="M8.5 2h7" />
      <path d="M14 9.3a6.5 6.5 0 1 1-4 0" /><path d="M5.52 16h12.96" />
    </svg>
  ),
  radiology: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3" /><path d="M12 3v3" /><path d="M12 18v3" />
      <path d="M3 12h3" /><path d="M18 12h3" />
      <path d="M5.6 5.6 7.8 7.8" /><path d="m16.2 16.2 2.2 2.2" />
    </svg>
  ),
  blood: cardIcons.blood,
  ambulance: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 10H6" /><path d="M8 8v4" /><path d="M3 7h11v8H3z" />
      <path d="M14 10h4l3 3v2h-7v-5Z" /><circle cx="7.5" cy="17.5" r="1.5" /><circle cx="17.5" cy="17.5" r="1.5" />
    </svg>
  ),
  other: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1.2" /><rect x="14" y="3" width="7" height="7" rx="1.2" />
      <rect x="14" y="14" width="7" height="7" rx="1.2" /><rect x="3" y="14" width="7" height="7" rx="1.2" />
    </svg>
  ),
  expense: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2.5" />
      <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
    </svg>
  ),
};

function CardLink({ children }) {
  return <button type="button" className="card-link">{children}</button>;
}

function SectionTitle({ children, className = '' }) {
  return <h3 className={`section-title ${className}`}>{children}</h3>;
}

function MiniCard({ icon, title, link, children, className = '' }) {
  return (
    <article className={`dash-card mini-card ${className}`}>
      <div className="mini-card-head">
        <span className="mini-card-icon">{icon}</span>
        <SectionTitle>{title}</SectionTitle>
        <span className="mini-card-head-link"><CardLink>{link}</CardLink></span>
      </div>
      <div className="mini-card-body">{children}</div>
    </article>
  );
}

function KpiCard({ label, value, subtext, tone, series }) {
  const color = COLORS[tone] || COLORS.green;
  const points = series.map((v) => ({ v }));

  return (
    <article className="dash-card kpi-card">
      <p className="kpi-label">{label}</p>
      <p className="kpi-value">{value}</p>
      <p className={`kpi-subtext is-${tone}`}>{subtext}</p>
      <div className="kpi-sparkline" aria-hidden="true">
        <ResponsiveContainer width="100%" height={30}>
          <AreaChart data={points} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
            <Area
              type="linear"
              dataKey="v"
              stroke={color}
              strokeWidth={2}
              fill={SPARKLINE_FILLS[tone] || SPARKLINE_FILLS.green}
              fillOpacity={1}
              dot={false}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </article>
  );
}

function bloodTileTone(units) {
  if (units <= 2) return 'low';
  if (units <= 5) return 'medium';
  return 'normal';
}

function SuperAdminDashboard() {
  const totalIncome = yearlyFinanceSampleData.reduce((sum, item) => sum + item.income, 0);
  const totalExpense = yearlyFinanceSampleData.reduce((sum, item) => sum + item.expense, 0);
  const netIncome = totalIncome - totalExpense;
  const monthlyTotal = incomeByModuleSampleData.reduce((sum, item) => sum + item.income, 0);

  return (
    <div className="dashboard-page">
      <DashboardHeader />

      <div className="dashboard-content">
        <div className="page-heading">
          <h2 className="page-heading-title">Dashboard</h2>
          <p className="page-breadcrumb">Home &gt; Dashboard</p>
        </div>

        {/* ROW 1: KPI cards */}
        <section className="kpi-grid" aria-label="Key performance indicators">
          <KpiCard
            label="TOTAL REVENUE (MTD)"
            value={formatINR(kpiSampleData.revenue.mtd)}
            subtext={`+${kpiSampleData.revenue.changePct}% vs last month`}
            tone="green"
            series={weeklyRevenue.map((item) => item.revenue)}
          />
          <KpiCard
            label="BED OCCUPANCY"
            value={`${occupancyPct}%`}
            subtext={`${occupiedBeds} of ${totalBeds} beds · ${availableBeds} available`}
            tone="green"
            series={kpiSparklineSampleData.occupancy}
          />
          <KpiCard
            label="TODAY'S APPOINTMENTS"
            value={String(todaysAppointmentTotal)}
            subtext={`${kpiSampleData.appointments.confirmed} confirmed · ${kpiSampleData.appointments.pending} pending`}
            tone="green"
            series={kpiSparklineSampleData.appointments}
          />
          <KpiCard
            label="OUTSTANDING BILLS"
            value={formatINR(kpiSampleData.outstandingBills.amount)}
            subtext={`${kpiSampleData.outstandingBills.unpaid} unpaid · ${kpiSampleData.outstandingBills.overdue} overdue`}
            tone="red"
            series={kpiSparklineSampleData.bills}
          />
        </section>

        {/* ROW 2: Operational summary cards */}
        <section className="row2-grid" aria-label="Today's operational summary">
          <MiniCard icon={cardIcons.appointments} title="TODAY APPOINTMENT" link="View" className="mini-card--blue">
            <div className="appointment-mini-list">
              {appointments.slice(0, 3).map((appointment) => (
                <div className="appointment-mini-row" key={appointment.id}>
                  <span className="appointment-mini-time">{appointment.time}</span>
                  <span className="appointment-mini-info">
                    <strong>{appointment.patientName}</strong>
                    <span>{appointment.doctorName}</span>
                  </span>
                  <span className={`appointment-mini-status status-${appointment.status.toLowerCase()}`}>
                    {appointment.status}
                  </span>
                </div>
              ))}
            </div>
          </MiniCard>

          <MiniCard icon={cardIcons.bed} title="BED OCCUPANCY" link="View" className="mini-card--teal">
            <div className="bed-occupancy-body">
              <div className="bed-occupancy-value">
                <strong>{occupiedBeds}</strong><span>/ {totalBeds} beds</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill progress-fill--teal" style={{ width: `${occupancyPct}%` }} />
              </div>
              <div className="bed-occupancy-meta">
                <span className="is-green">{occupancyPct}% occupied</span>
                <span>{availableBeds} available</span>
              </div>
              <div className="bed-occupancy-extra">General, ICU &amp; specialty wards</div>
            </div>
          </MiniCard>

          <MiniCard icon={cardIcons.medicine} title="MEDICINES STOCK" link="Manage" className="mini-card--amber">
            <div className="stock-list">
              <div className="stock-row">
                <span className="stock-label">Low stock items</span>
                <strong className="is-amber">{medicinesStockSampleData.lowStock}</strong>
              </div>
              <div className="stock-row">
                <span className="stock-label">Critical stock</span>
                <strong className="is-red">{medicinesStockSampleData.critical}</strong>
              </div>
              <div className="stock-row">
                <span className="stock-label">Expiring in 30 days</span>
                <strong className="is-amber">{medicinesStockSampleData.expiringIn30Days}</strong>
              </div>
            </div>
          </MiniCard>

          <MiniCard icon={cardIcons.blood} title="BLOOD BANK" link="Inventory" className="mini-card--teal-border">
            <div className="blood-bank-body">
              <div className="blood-tile-grid">
                {bloodBankSampleData.groups.map(({ group, units }) => (
                  <div className={`blood-tile is-${bloodTileTone(units)}`} key={group}>
                    <span className="blood-group">{group}</span>
                    <strong className="blood-units">{units}</strong>
                  </div>
                ))}
              </div>
              <div className="blood-bank-foot">
                Today <strong>{bloodBankSampleData.today}</strong>
                <span className="blood-bank-sep">·</span>
                This week <strong>{bloodBankSampleData.thisWeek}</strong>
              </div>
            </div>
          </MiniCard>
        </section>

        {/* ROW 3: Finance charts */}
        <section className="row3-grid" aria-label="Financial overview">
          <article className="dash-card chart-card">
            <div className="card-head-row card-head-row--chart">
              <div className="chart-heading">
                <SectionTitle className="chart-title">Yearly Income &amp; Expense</SectionTitle>
                <span className="chart-head-note">12-month trend</span>
              </div>
            </div>
            <div className="finance-totals">
              <div className="finance-total-item">
                <span>Income</span>
                <strong className="is-green">{formatINR(totalIncome)}</strong>
              </div>
              <div className="finance-total-item">
                <span>Expense</span>
                <strong className="is-red">{formatINR(totalExpense)}</strong>
              </div>
              <div className="finance-total-item">
                <span>Net</span>
                <strong className={netIncome >= 0 ? 'is-green' : 'is-red'}>{formatINR(netIncome)}</strong>
              </div>
            </div>
            <div className="yearly-chart">
              <ResponsiveContainer width="100%" height={200}>
                <ComposedChart data={yearlyFinanceSampleData} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="income-area-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={COLORS.green} stopOpacity={0.18} />
                      <stop offset="100%" stopColor={COLORS.green} stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: COLORS.muted }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={formatCompactINR} tick={{ fontSize: 10, fill: COLORS.muted }} axisLine={false} tickLine={false} width={56} />
                  <Tooltip formatter={(value) => formatINR(value)} contentStyle={{ borderRadius: 6, border: `1px solid ${COLORS.border}`, fontSize: 12 }} />
                  <Area type="monotone" dataKey="income" name="Income" stroke={COLORS.green} strokeWidth={2} fill="url(#income-area-fill)" dot={false} />
                  <Line type="monotone" dataKey="expense" name="Expense" stroke={COLORS.red} strokeWidth={2} strokeDasharray="5 4" dot={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            <div className="chart-legend">
              <span className="legend-item"><span className="legend-swatch legend-swatch--income" />Income</span>
              <span className="legend-item"><span className="legend-swatch legend-swatch--expense" />Expense</span>
            </div>
          </article>

          <article className="dash-card donut-card">
            <div className="card-head-row card-head-row--chart">
              <SectionTitle className="chart-title">Monthly Income Overview</SectionTitle>
            </div>
            <div className="donut-layout">
              <div className="donut-wrap">
                <ResponsiveContainer width={190} height={190}>
                  <PieChart>
                    <Pie
                      data={incomeByModuleSampleData}
                      dataKey="income"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={62}
                      outerRadius={86}
                      paddingAngle={1}
                      stroke="none"
                      isAnimationActive={false}
                    >
                      {incomeByModuleSampleData.map((item) => (
                        <Cell key={item.name} fill={item.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatINR(value)} contentStyle={{ borderRadius: 6, border: `1px solid ${COLORS.border}`, fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center">
                  <span>Total</span>
                  <strong>{formatINR(monthlyTotal)}</strong>
                </div>
              </div>
              <ul className="donut-legend">
                {incomeByModuleSampleData.map((item) => (
                  <li key={item.name}>
                    <span className="donut-legend-name">
                      <span className="donut-dot" style={{ background: item.color }} />
                      {item.name}
                    </span>
                    <span className="donut-legend-pct">{((item.income / monthlyTotal) * 100).toFixed(1)}%</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </section>

        {/* ROW 4: Recent Activity */}
        <section className="dash-card table-card" aria-label="Recent activity">
          <div className="card-head-row">
            <SectionTitle>RECENT ACTIVITY</SectionTitle>
          </div>
          <div className="table-scroll">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Action</th>
                  <th>Detail</th>
                  <th>Module</th>
                  <th className="num">Amount</th>
                  <th className="num">Time</th>
                </tr>
              </thead>
              <tbody>
                {recentActivities.map((activity) => {
                  const extra = recentActivityFieldsSampleData[activity.id];
                  return (
                    <tr key={activity.id}>
                      <td className="cell-strong">{extra.user}</td>
                      <td className="cell-strong">{activity.activity}</td>
                      <td className="cell-detail">{activity.detail}</td>
                      <td><span className="module-pill">{extra.module}</span></td>
                      <td className="num">{extra.amount ? formatINR(extra.amount) : '—'}</td>
                      <td className="num cell-muted">{activity.time}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* ROW 5: Staff Attendance & Income by Module */}
        <section className="row5-grid" aria-label="Staff attendance and income by module">
          <article className="dash-card table-card">
            <div className="card-head-row">
              <SectionTitle>STAFF ATTENDANCE</SectionTitle>
            </div>
            <div className="table-scroll">
              <table className="dash-table">
                <thead>
                  <tr>
                    <th>Role</th>
                    <th className="num">Total</th>
                    <th className="num">Present</th>
                    <th className="num">Attendance</th>
                  </tr>
                </thead>
                <tbody>
                  {staffAttendanceSampleData.map((row) => {
                    const pct = ((row.present / row.total) * 100).toFixed(1);
                    return (
                      <tr key={row.role}>
                        <td className="cell-strong">{row.role}</td>
                        <td className="num">{row.total}</td>
                        <td className="num">
                          {row.present === 0 ? (
                            <span className="present-zero">0</span>
                          ) : (
                            row.present
                          )}
                        </td>
                        <td className="num">
                          <div className="attendance-cell">
                            <div className="progress-track progress-track--sm">
                              <div
                                className={`progress-fill ${row.present === 0 ? 'progress-fill--red' : 'progress-fill--teal'}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span>{pct}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </article>

          <article className="dash-card table-card">
            <div className="card-head-row">
              <SectionTitle>INCOME BY MODULE</SectionTitle>
            </div>
            <div className="table-scroll">
              <table className="dash-table">
                <thead>
                  <tr>
                    <th>Module</th>
                    <th className="num">Income</th>
                    <th className="num">Share</th>
                    <th className="num">Last Month</th>
                  </tr>
                </thead>
                <tbody>
                  {incomeByModuleSampleData.map((item) => (
                    <tr key={item.name}>
                      <td>
                        <span className="module-cell">
                          <span className="module-cell-icon" style={{ color: item.color, background: `${item.color}14` }}>
                            {moduleIcons[item.icon]}
                          </span>
                          <span className="cell-strong">{item.name}</span>
                        </span>
                      </td>
                      <td className="num">{formatINR(item.income)}</td>
                      <td className="num cell-muted">{((item.income / monthlyTotal) * 100).toFixed(1)}%</td>
                      <td className="num cell-muted">{formatINR(item.lastMonth)}</td>
                    </tr>
                  ))}
                  <tr className="expense-row">
                    <td>
                      <span className="module-cell">
                        <span className="module-cell-icon module-cell-icon--expense">{moduleIcons.expense}</span>
                        <span>Expenses</span>
                      </span>
                    </td>
                    <td className="num is-red">{formatINR(monthlyExpensesSampleData.expense)}</td>
                    <td className="num cell-muted">—</td>
                    <td className="num">{formatINR(monthlyExpensesSampleData.lastMonthExpense)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </article>
        </section>
      </div>
    </div>
  );
}

export default SuperAdminDashboard;
