import { useState, useEffect } from 'react';
import { X, Save, Sliders, Trash2 } from 'lucide-react';

export default function NodeConfigPanel({ node, onClose, onUpdateNode, onDeleteNode }) {
  const [label, setLabel] = useState('');
  const [provider, setProvider] = useState('');
  const [configJson, setConfigJson] = useState('{}');

  useEffect(() => {
    if (node) {
      setLabel(node.data?.label || '');
      setProvider(node.data?.provider || '');
      setConfigJson(JSON.stringify(node.data?.config || {}, null, 2));
    }
  }, [node]);

  if (!node) return null;

  const handleSave = () => {
    try {
      const parsedConfig = JSON.parse(configJson);
      onUpdateNode(node.id, {
        label,
        provider,
        config: parsedConfig
      });
      onClose();
    } catch (err) {
      alert('Invalid JSON in node configuration: ' + err.message);
    }
  };

  return (
    <div className="w-80 bg-white border-l border-slate-200 p-4 flex flex-col justify-between shadow-xl z-20">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
          <div className="flex items-center space-x-2">
            <Sliders className="w-4 h-4 text-sky-600" />
            <h3 className="font-semibold text-slate-900 text-sm">Node Configuration</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 text-xs">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Node Label</label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-sky-500 text-slate-900"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Provider / Type</label>
            <input
              type="text"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-sky-500 text-slate-900 font-mono"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Configuration (JSON)</label>
            <textarea
              rows={8}
              value={configJson}
              onChange={(e) => setConfigJson(e.target.value)}
              className="w-full p-2.5 border border-slate-300 rounded-lg font-mono text-[11px] bg-slate-50 focus:outline-none focus:border-sky-500 text-slate-900"
            />
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-200 flex items-center justify-between space-x-2">
        <button
          onClick={() => onDeleteNode(node.id)}
          className="px-3 py-2 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg hover:bg-rose-100 font-medium text-xs flex items-center space-x-1"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Delete</span>
        </button>

        <button
          onClick={handleSave}
          className="flex-1 px-3 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 font-medium text-xs flex items-center justify-center space-x-1 shadow-xs"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Save Changes</span>
        </button>
      </div>
    </div>
  );
}

