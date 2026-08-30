import { Workflow, CheckCircle, AlertOctagon, Activity, Zap } from 'lucide-react';

export default function MetricGrid({ stats }) {
  const cards = [
    {
      title: 'Total Workflows',
      value: stats?.totalWorkflows || 0,
      sub: `${stats?.activeWorkflows || 0} currently active`,
      icon: Workflow,
      color: 'bg-sky-50 text-sky-600 border-sky-200'
    },
    {
      title: 'Total Executions',
      value: stats?.totalExecutions || 0,
      sub: 'All-time runs',
      icon: Activity,
      color: 'bg-indigo-50 text-indigo-600 border-indigo-200'
    },
    {
      title: 'Success Rate',
      value: `${stats?.successRate || 100}%`,
      sub: `${stats?.completedExecutions || 0} completed`,
      icon: CheckCircle,
      color: 'bg-emerald-50 text-emerald-600 border-emerald-200'
    },
    {
      title: 'Failed Runs',
      value: stats?.failedExecutions || 0,
      sub: 'Recovered or escalated',
      icon: AlertOctagon,
      color: 'bg-rose-50 text-rose-600 border-rose-200'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((c, i) => {
        const Icon = c.icon;
        return (
          <div key={i} className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{c.title}</span>
              <div className={`p-2 rounded-lg border ${c.color}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold text-slate-900 mb-1">{c.value}</div>
            <div className="text-xs text-slate-500">{c.sub}</div>
          </div>
        );
      })}
    </div>
  );
}

