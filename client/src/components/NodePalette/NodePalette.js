import { Zap, Mail, MessageSquare, Table, Bot, Sliders } from 'lucide-react';

export default function NodePalette({ onAddNode }) {
  const nodeTemplates = [
    {
      type: 'triggerNode',
      label: 'Manual / Webhook Trigger',
      provider: 'webhook',
      icon: Zap,
      color: 'bg-amber-50 border-amber-200 text-amber-700',
      description: 'Initiates workflow upon HTTP call or schedule'
    },
    {
      type: 'actionNode',
      label: 'Gmail Send Email',
      provider: 'gmail',
      icon: Mail,
      color: 'bg-rose-50 border-rose-200 text-rose-700',
      description: 'Sends email notification via OAuth'
    },
    {
      type: 'actionNode',
      label: 'Slack Post Message',
      provider: 'slack',
      icon: MessageSquare,
      color: 'bg-purple-50 border-purple-200 text-purple-700',
      description: 'Posts message to Slack channel'
    },
    {
      type: 'actionNode',
      label: 'Discord Send Embed',
      provider: 'discord',
      icon: MessageSquare,
      color: 'bg-indigo-50 border-indigo-200 text-indigo-700',
      description: 'Posts embed message to Discord channel'
    },
    {
      type: 'actionNode',
      label: 'Google Sheet Append',
      provider: 'google-sheets',
      icon: Table,
      color: 'bg-emerald-50 border-emerald-200 text-emerald-700',
      description: 'Appends data row to Google Spreadsheet'
    },
    {
      type: 'aiNode',
      label: 'AI Content Analyzer',
      provider: 'gemini',
      icon: Bot,
      color: 'bg-sky-50 border-sky-200 text-sky-700',
      description: 'Executes OpenRouter / Gemini LLM reasoning'
    },
    {
      type: 'transformNode',
      label: 'Transform & Filter',
      provider: 'transform',
      icon: Sliders,
      color: 'bg-slate-100 border-slate-300 text-slate-700',
      description: 'Maps or formats node data outputs'
    }
  ];

  return (
    <div className="w-64 bg-white border-r border-slate-200 p-4 flex flex-col space-y-3 overflow-y-auto">
      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
        <h3 className="font-semibold text-slate-800 text-sm">Node Palette</h3>
        <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">Drag or Click</span>
      </div>

      <div className="space-y-2">
        {nodeTemplates.map((template, idx) => {
          const Icon = template.icon;
          return (
            <div
              key={idx}
              onClick={() => onAddNode(template)}
              className={`p-3 rounded-lg border text-left cursor-pointer transition-all hover:shadow-xs ${template.color}`}
            >
              <div className="flex items-center space-x-2 font-semibold text-xs mb-1">
                <Icon className="w-4 h-4 shrink-0" />
                <span>{template.label}</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-tight">{template.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

