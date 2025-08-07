import React from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { Operations } from '../types';

ChartJS.register(ArcElement, Tooltip, Legend);

interface OperationsChartProps {
  operations: Operations | null;
  loading: boolean;
}

const OperationsChart: React.FC<OperationsChartProps> = ({ operations, loading }) => {
  if (loading) {
    return (
      <div className="h-80 bg-slate-100 rounded-lg animate-pulse flex items-center justify-center">
        <div className="text-slate-500">Loading chart...</div>
      </div>
    );
  }

  if (!operations) {
    return (
      <div className="h-80 flex items-center justify-center text-slate-500">
        No data available
      </div>
    );
  }

  const filteredOperations = Object.entries(operations).filter(([_, count]) => count > 0);

  if (filteredOperations.length === 0) {
    return (
      <div className="h-80 flex items-center justify-center text-slate-500">
        No operations classified yet
      </div>
    );
  }

  const data = {
    labels: filteredOperations.map(([category, _]) => category),
    datasets: [
      {
        data: filteredOperations.map(([_, count]) => count),
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',   // Blue
          'rgba(16, 185, 129, 0.8)',   // Green
          'rgba(249, 115, 22, 0.8)',   // Orange
          'rgba(139, 92, 246, 0.8)',   // Purple
          'rgba(236, 72, 153, 0.8)',   // Pink
          'rgba(34, 197, 94, 0.8)',    // Emerald
        ],
        borderColor: [
          'rgba(59, 130, 246, 1)',
          'rgba(16, 185, 129, 1)',
          'rgba(249, 115, 22, 1)',
          'rgba(139, 92, 246, 1)',
          'rgba(236, 72, 153, 1)',
          'rgba(34, 197, 94, 1)',
        ],
        borderWidth: 2
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right' as const,
        labels: {
          padding: 20,
          usePointStyle: true,
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        callbacks: {
          label: function(context: any) {
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((context.raw / total) * 100).toFixed(1);
            return `${context.label}: ${context.raw} (${percentage}%)`;
          }
        }
      }
    },
    cutout: '40%'
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 h-80">
        <Doughnut data={data} options={options} />
      </div>
      
      <div className="space-y-3">
        <h3 className="font-semibold text-slate-900 mb-4">Operation Summary</h3>
        {filteredOperations.map(([category, count], index) => (
          <div key={category} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{
                  backgroundColor: data.datasets[0].backgroundColor[index]
                }}
              ></div>
              <span className="text-sm font-medium text-slate-700">{category}</span>
            </div>
            <span className="text-sm font-bold text-slate-900">{count}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OperationsChart;