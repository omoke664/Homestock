import { useState } from 'react';
import { useApi } from '@/react-app/hooks/useApi';
import { useMode } from '@/react-app/hooks/useMode';
import { BarChart3, Download, Loader2, Sparkles, FileText, Package, Receipt, TrendingUp } from 'lucide-react';

export default function Reports() {
  const { apiCall } = useApi();
  const { isPersonalMode, isHouseholdMode } = useMode();
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [report, setReport] = useState<any>(null);
  const [reportType, setReportType] = useState<'inventory' | 'financial' | 'bills'>('inventory');

  const handleGenerateReport = async (withAI: boolean = false) => {
    if (withAI) {
      setAiLoading(true);
    } else {
      setLoading(true);
    }
    
    try {
      const endpoint = withAI ? '/api/reports/generate-ai' : '/api/reports/generate';
      const data = await apiCall(endpoint, {
        method: 'POST',
        body: JSON.stringify({ type: reportType }),
      });
      setReport(data);
    } catch (error) {
      console.error('Failed to generate report:', error);
    } finally {
      if (withAI) {
        setAiLoading(false);
      } else {
        setLoading(false);
      }
    }
  };

  const getReportIcon = (type: string) => {
    switch (type) {
      case 'inventory': return Package;
      case 'financial': return TrendingUp;
      case 'bills': return Receipt;
      default: return FileText;
    }
  };

  const formatReportData = (report: any) => {
    if (!report || !report.data) return null;

    switch (report.type) {
      case 'inventory':
        return {
          title: 'Inventory Report',
          summary: `Total items: ${report.data.summary?.total || 0}`,
          details: report.data.items || []
        };
      case 'financial':
        const income = report.data.transactions?.filter((t: any) => t.type === 'income').reduce((sum: number, t: any) => sum + t.amount, 0) || 0;
        const expenses = report.data.transactions?.filter((t: any) => t.type === 'expense').reduce((sum: number, t: any) => sum + t.amount, 0) || 0;
        return {
          title: 'Financial Report',
          summary: `Income: $${income.toFixed(2)}, Expenses: $${expenses.toFixed(2)}, Net: $${(income - expenses).toFixed(2)}`,
          details: report.data.transactions || []
        };
      case 'bills':
        const unpaid = report.data.bills?.filter((b: any) => !b.is_paid).length || 0;
        const total = report.data.bills?.reduce((sum: number, b: any) => sum + b.amount, 0) || 0;
        return {
          title: 'Bills Report',
          summary: `${unpaid} unpaid bills, Total amount: $${total.toFixed(2)}`,
          details: report.data.bills || []
        };
      default:
        return null;
    }
  };

  const reportTypes = [
    { value: 'inventory', label: 'Inventory Report', icon: Package, description: 'Overview of all items and their status' },
    { value: 'financial', label: 'Financial Report', icon: TrendingUp, description: 'Income, expenses, and balance summary', personalOnly: true },
    { value: 'bills', label: 'Bills Report', icon: Receipt, description: 'Bills status and payment tracking', householdOnly: true }
  ];

  const availableReports = reportTypes.filter(type => {
    if (type.personalOnly && !isPersonalMode) return false;
    if (type.householdOnly && !isHouseholdMode) return false;
    return true;
  });

  const formattedReport = report ? formatReportData(report) : null;
  const ReportIcon = getReportIcon(reportType);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
        <p className="mt-2 text-gray-600">Generate insights and reports from your data</p>
      </div>

      {/* Report Type Selection */}
      <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Select Report Type</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {availableReports.map((type) => (
            <button
              key={type.value}
              onClick={() => setReportType(type.value as 'inventory' | 'financial' | 'bills')}
              className={`p-4 rounded-xl text-left transition-all ${
                reportType === type.value
                  ? 'bg-blue-100 border-2 border-blue-500'
                  : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
              }`}
            >
              <div className="flex items-center space-x-3 mb-2">
                <type.icon className={`h-6 w-6 ${reportType === type.value ? 'text-blue-600' : 'text-gray-600'}`} />
                <h3 className={`font-medium ${reportType === type.value ? 'text-blue-900' : 'text-gray-900'}`}>
                  {type.label}
                </h3>
              </div>
              <p className="text-sm text-gray-600">{type.description}</p>
              {type.personalOnly && (
                <span className="inline-block mt-2 text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full">
                  Personal Only
                </span>
              )}
              {type.householdOnly && (
                <span className="inline-block mt-2 text-xs bg-purple-50 text-purple-600 px-2 py-1 rounded-full">
                  Household Only
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Generate Reports */}
      <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Generate Report</h2>
        <div className="flex space-x-4">
          <button
            onClick={() => handleGenerateReport(false)}
            disabled={loading || aiLoading}
            className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <BarChart3 className="h-4 w-4" />}
            <span>Generate Basic Report</span>
          </button>

          <button
            onClick={() => handleGenerateReport(true)}
            disabled={loading || aiLoading}
            className="bg-gradient-to-r from-purple-500 to-pink-600 text-white px-6 py-3 rounded-lg hover:from-purple-600 hover:to-pink-700 transition-all flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            <span>Generate AI Report</span>
          </button>
        </div>
        
        <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-sm text-amber-700">
            <strong>AI Reports:</strong> Currently using placeholder data. Connect to your self-hosted LLM endpoint 
            at <code className="bg-amber-100 px-1 rounded">http://localhost:8000/model</code> for real AI insights.
          </p>
        </div>
      </div>

      {/* Report Results */}
      {formattedReport && (
        <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <ReportIcon className="h-6 w-6 text-blue-600" />
              <div>
                <h2 className="text-xl font-semibold text-gray-900">{formattedReport.title}</h2>
                <p className="text-sm text-gray-600">Generated on {new Date(report.generated_at).toLocaleString()}</p>
              </div>
            </div>
            
            <button
              onClick={() => {
                const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${report.type}_report_${new Date().toISOString().split('T')[0]}.json`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-all flex items-center space-x-2"
            >
              <Download className="h-4 w-4" />
              <span>Export</span>
            </button>
          </div>

          {/* Report Summary */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h3 className="font-medium text-blue-900 mb-2">Summary</h3>
            <p className="text-blue-700">{formattedReport.summary}</p>
          </div>

          {/* AI Insights (if AI report) */}
          {report.type.includes('_ai') && report.data.ai_summary && (
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-6">
              <div className="flex items-center space-x-2 mb-2">
                <Sparkles className="h-5 w-5 text-purple-600" />
                <h3 className="font-medium text-purple-900">AI Insights</h3>
              </div>
              <p className="text-purple-700 mb-3">{report.data.ai_summary}</p>
              
              {report.data.recommendations && (
                <div>
                  <h4 className="font-medium text-purple-900 mb-2">Recommendations:</h4>
                  <ul className="list-disc list-inside space-y-1">
                    {report.data.recommendations.map((rec: string, index: number) => (
                      <li key={index} className="text-purple-700 text-sm">{rec}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Detailed Data */}
          {formattedReport.details.length > 0 && (
            <div>
              <h3 className="font-medium text-gray-900 mb-4">Detailed Data</h3>
              <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
                <div className="space-y-2">
                  {formattedReport.details.slice(0, 10).map((item: any, index: number) => (
                    <div key={index} className="bg-white p-3 rounded border text-sm">
                      <pre className="text-gray-700 whitespace-pre-wrap">
                        {JSON.stringify(item, null, 2)}
                      </pre>
                    </div>
                  ))}
                  {formattedReport.details.length > 10 && (
                    <p className="text-gray-500 text-center py-2">
                      ... and {formattedReport.details.length - 10} more items
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Feature Information */}
      {!report && (
        <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Available Reports</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-2">Basic Reports</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Raw data exports</li>
                <li>• Statistical summaries</li>
                <li>• Trend analysis</li>
                <li>• Custom filtering</li>
              </ul>
            </div>
            
            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-2">AI-Powered Reports</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Intelligent insights</li>
                <li>• Personalized recommendations</li>
                <li>• Predictive analysis</li>
                <li>• Natural language summaries</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
