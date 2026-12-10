'use client';

import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';

interface CategoryData {
  name: string;
  color: string;
  icon: string;
  total: number;
}

interface MonthlyComparison {
  month: string;
  income: number;
  expense: number;
}

interface LineData {
  label: string;
  value: number;
}

interface ChartComponentProps {
  type: 'doughnut' | 'bar' | 'line';
  data?: CategoryData[];
  total?: number;
  monthlyData?: MonthlyComparison[];
  lineData?: LineData[];
  height?: number;
}

export default function ChartComponent({
  type,
  data = [],
  total,
  monthlyData = [],
  lineData = [],
  height = 300,
}: ChartComponentProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    if (type === 'doughnut') {
      const labels = data.length > 0 ? data.map((d) => d.name) : ['Belum Ada Data'];
      const values = data.length > 0 ? data.map((d) => Number(d.total)) : [1];
      const colors = data.length > 0 ? data.map((d) => d.color || '#E5E7EB') : ['#E5E7EB'];

      chartRef.current = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels,
          datasets: [
            {
              data: values,
              backgroundColor: colors,
              borderWidth: 2,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                padding: 16,
                font: { size: 12 },
                usePointStyle: true,
              },
            },
            tooltip: {
              callbacks: {
                label: (context) => {
                  const value = Number(context.parsed);
                  const pct = total ? Math.round((value / total) * 100) : 0;
                  return `Rp ${new Intl.NumberFormat('id-ID').format(value)} (${pct}%)`;
                },
              },
            },
          },
          cutout: '60%',
        },
      });
    } else if (type === 'bar') {
      const months = monthlyData.map((m) => m.month);
      const incomes = monthlyData.map((m) => Number(m.income));
      const expenses = monthlyData.map((m) => Number(m.expense));

      chartRef.current = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: months,
          datasets: [
            {
              label: 'Pemasukan',
              data: incomes,
              backgroundColor: 'rgba(16, 185, 129, 0.7)',
              borderRadius: 4,
            },
            {
              label: 'Pengeluaran',
              data: expenses,
              backgroundColor: 'rgba(239, 68, 68, 0.7)',
              borderRadius: 4,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                padding: 16,
                font: { size: 12 },
                usePointStyle: true,
              },
            },
            tooltip: {
              callbacks: {
                label: (context) => {
                  const value = Number(context.parsed.y ?? 0);
                  return `Rp ${new Intl.NumberFormat('id-ID').format(value)}`;
                },
              },
            },
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: (value) =>
                  `Rp ${new Intl.NumberFormat('id-ID').format(typeof value === 'number' ? value : 0)}`,
              },
            },
          },
        },
      });
    } else if (type === 'line') {
      const labels = lineData.map((d) => d.label);
      const values = lineData.map((d) => Number(d.value));

      // Create gradient
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, 'rgba(16, 185, 129, 0.3)');
      gradient.addColorStop(1, 'rgba(16, 185, 129, 0.02)');

      chartRef.current = new Chart(ctx, {
        type: 'line',
        data: {
          labels,
          datasets: [
            {
              label: 'Pengeluaran',
              data: values,
              borderColor: '#10b981',
              backgroundColor: gradient,
              borderWidth: 2.5,
              fill: true,
              tension: 0.4,
              pointBackgroundColor: '#10b981',
              pointBorderColor: '#fff',
              pointBorderWidth: 2,
              pointRadius: 4,
              pointHoverRadius: 6,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: false,
            },
            tooltip: {
              callbacks: {
                label: (context) => {
                  const value = Number(context.parsed.y ?? 0);
                  return `Rp ${new Intl.NumberFormat('id-ID').format(value)}`;
                },
              },
            },
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: (value) => {
                  const num = typeof value === 'number' ? value : 0;
                  if (num >= 1000000) return `Rp ${(num / 1000000).toFixed(1)}jt`;
                  if (num >= 1000) return `Rp ${(num / 1000).toFixed(0)}rb`;
                  return `Rp ${num}`;
                },
              },
              grid: {
                color: 'rgba(0, 0, 0, 0.05)',
              },
            },
            x: {
              grid: {
                display: false,
              },
            },
          },
          interaction: {
            intersect: false,
            mode: 'index',
          },
        },
      });
    }

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [type, data, total, monthlyData, lineData, height]);

  return (
    <div className="chart-container" style={{ height: `${height}px` }}>
      <canvas ref={canvasRef} />
    </div>
  );
}
