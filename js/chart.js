// charts.js - Chart.js visualizations for JelantahChain

// Store chart instances for cleanup
let chartInstances = {
  transaction: null,
  quality: null,
  carbon: null,
  sales: null
};

// Initialize charts when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
  // Wait for page to be fully ready
  setTimeout(() => {
    initializeCharts();
  }, 300);
});

// Chart initialization
function initializeCharts() {
  try {
    createTransactionChart();
    createQualityChart();
    createCarbonImpactChart();
    createSalesTrendChart();
    console.log('✅ Charts initialized successfully');
  } catch (error) {
    console.error('❌ Error initializing charts:', error);
  }
}

// Transaction Volume Chart
function createTransactionChart() {
  const ctx = document.getElementById('transactionChart');
  if (!ctx) {
    console.warn('Transaction chart canvas not found');
    return;
  }

  // Destroy existing chart
  if (chartInstances.transaction) {
    chartInstances.transaction.destroy();
  }

  const transactions = JSON.parse(localStorage.getItem('jelantah_transactions') || '[]');
  
  let labels, transactionCounts, volumes;
  
  if (transactions.length === 0) {
    // Sample data if no transactions
    labels = ['Jan 2025', 'Feb 2025', 'Mar 2025', 'Apr 2025'];
    transactionCounts = [5, 8, 12, 15];
    volumes = [250, 400, 600, 750];
  } else {
    // Group transactions by month
    const monthlyData = {};
    transactions.forEach(tx => {
      const date = new Date(tx.date);
      const monthYear = date.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' });
      
      if (!monthlyData[monthYear]) {
        monthlyData[monthYear] = {
          count: 0,
          volume: 0
        };
      }
      
      monthlyData[monthYear].count++;
      monthlyData[monthYear].volume += parseFloat(tx.quantity || 0);
    });

    labels = Object.keys(monthlyData);
    transactionCounts = labels.map(label => monthlyData[label].count);
    volumes = labels.map(label => monthlyData[label].volume);
  }

  chartInstances.transaction = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Jumlah Transaksi',
          data: transactionCounts,
          backgroundColor: 'rgba(54, 162, 235, 0.8)',
          borderColor: 'rgba(54, 162, 235, 1)',
          borderWidth: 2,
          borderRadius: 5
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: 'Jumlah Transaksi',
            font: {
              size: 12,
              weight: 'bold'
            }
          },
          ticks: {
            font: {
              size: 10
            }
          }
        },
        x: {
          ticks: {
            font: {
              size: 10
            }
          }
        }
      },
      plugins: {
        title: {
          display: true,
          text: 'Volume Transaksi Bulanan',
          font: {
            size: 14,
            weight: 'bold'
          },
          padding: {
            bottom: 10
          }
        },
        legend: {
          display: true,
          labels: {
            font: {
              size: 11
            }
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return `${context.dataset.label}: ${context.parsed.y}`;
            },
            afterLabel: function(context) {
              const index = context.dataIndex;
              return `Volume: ${volumes[index]?.toFixed(1) || 0}L`;
            }
          }
        }
      }
    }
  });
}

// Product Quality Distribution Chart
function createQualityChart() {
  const ctx = document.getElementById('qualityChart');
  if (!ctx) {
    console.warn('Quality chart canvas not found');
    return;
  }

  // Destroy existing chart
  if (chartInstances.quality) {
    chartInstances.quality.destroy();
  }

  const products = JSON.parse(localStorage.getItem('jelantah_products') || '[]');
  
  const qualityRanges = {
    'Excellent (90-100)': 0,
    'Good (80-89)': 0,
    'Fair (70-79)': 0,
    'Poor (<70)': 0
  };

  if (products.length === 0) {
    // Sample data
    qualityRanges['Excellent (90-100)'] = 3;
    qualityRanges['Good (80-89)'] = 5;
    qualityRanges['Fair (70-79)'] = 2;
    qualityRanges['Poor (<70)'] = 1;
  } else {
    products.forEach(product => {
      const score = product.qualityScore || 80;
      if (score >= 90) qualityRanges['Excellent (90-100)']++;
      else if (score >= 80) qualityRanges['Good (80-89)']++;
      else if (score >= 70) qualityRanges['Fair (70-79)']++;
      else qualityRanges['Poor (<70)']++;
    });
  }

  chartInstances.quality = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: Object.keys(qualityRanges),
      datasets: [{
        data: Object.values(qualityRanges),
        backgroundColor: [
          'rgba(75, 192, 192, 0.8)',
          'rgba(54, 162, 235, 0.8)',
          'rgba(255, 206, 86, 0.8)',
          'rgba(255, 99, 132, 0.8)'
        ],
        borderColor: [
          'rgba(75, 192, 192, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(255, 99, 132, 1)'
        ],
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: {
          display: true,
          text: 'Distribusi Kualitas Produk',
          font: {
            size: 14,
            weight: 'bold'
          },
          padding: {
            bottom: 10
          }
        },
        legend: {
          position: 'bottom',
          labels: {
            font: {
              size: 10
            },
            padding: 10,
            boxWidth: 12
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const label = context.label || '';
              const value = context.parsed || 0;
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const percentage = ((value / total) * 100).toFixed(1);
              return `${label}: ${value} (${percentage}%)`;
            }
          }
        }
      }
    }
  });
}

// Carbon Impact Chart
function createCarbonImpactChart() {
  const ctx = document.getElementById('carbonChart');
  if (!ctx) {
    console.warn('Carbon chart canvas not found');
    return;
  }

  // Destroy existing chart
  if (chartInstances.carbon) {
    chartInstances.carbon.destroy();
  }

  const transactions = JSON.parse(localStorage.getItem('jelantah_transactions') || '[]');
  let totalOil = transactions.reduce((sum, tx) => sum + parseFloat(tx.quantity || 0), 0);
  
  // Use sample data if no transactions
  if (totalOil === 0) {
    totalOil = 150; // Sample 150 liters
  }
  
  // Environmental impact calculations
  const carbonReduction = totalOil * 2.5; // kg CO2 per liter
  const waterSaved = totalOil * 15; // liters of water per liter of oil
  const landSaved = totalOil * 0.1; // square meters

  chartInstances.carbon = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Pengurangan CO₂', 'Air Terhemat', 'Lahan Terhemat'],
      datasets: [{
        label: 'Dampak Lingkungan',
        data: [carbonReduction, waterSaved, landSaved],
        backgroundColor: [
          'rgba(76, 175, 80, 0.8)',
          'rgba(54, 162, 235, 0.8)',
          'rgba(255, 159, 64, 0.8)'
        ],
        borderColor: [
          'rgba(76, 175, 80, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 159, 64, 1)'
        ],
        borderWidth: 2,
        borderRadius: 5
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: 'Jumlah',
            font: {
              size: 12,
              weight: 'bold'
            }
          },
          ticks: {
            font: {
              size: 10
            }
          }
        },
        x: {
          ticks: {
            font: {
              size: 10
            }
          }
        }
      },
      plugins: {
        title: {
          display: true,
          text: 'Dampak Lingkungan Positif',
          font: {
            size: 14,
            weight: 'bold'
          },
          padding: {
            bottom: 10
          }
        },
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              let unit = '';
              if (context.label === 'Pengurangan CO₂') unit = ' kg CO₂';
              else if (context.label === 'Air Terhemat') unit = ' liter';
              else if (context.label === 'Lahan Terhemat') unit = ' m²';
              return context.parsed.y.toFixed(1) + unit;
            }
          }
        }
      }
    }
  });
}

// Sales Trend Chart
function createSalesTrendChart() {
  const ctx = document.getElementById('salesTrendChart');
  if (!ctx) {
    console.warn('Sales chart canvas not found');
    return;
  }

  // Destroy existing chart
  if (chartInstances.sales) {
    chartInstances.sales.destroy();
  }

  const transactions = JSON.parse(localStorage.getItem('jelantah_transactions') || '[]');
  
  // Last 7 days sales data
  const last7Days = [];
  const labels = [];
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    last7Days.push(date);
    labels.push(date.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' }));
  }

  let salesData;
  
  if (transactions.length === 0) {
    // Sample data
    salesData = [50000, 75000, 60000, 90000, 120000, 100000, 85000];
  } else {
    const dailySales = {};
    
    last7Days.forEach(date => {
      const dateStr = date.toISOString().split('T')[0];
      dailySales[dateStr] = 0;
    });

    transactions.forEach(tx => {
      const txDate = new Date(tx.date).toISOString().split('T')[0];
      if (dailySales.hasOwnProperty(txDate)) {
        dailySales[txDate] += parseFloat(tx.totalPrice || 0);
      }
    });

    salesData = Object.values(dailySales);
  }

  chartInstances.sales = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'Pendapatan Harian',
        data: salesData,
        backgroundColor: 'rgba(153, 102, 255, 0.2)',
        borderColor: 'rgba(153, 102, 255, 1)',
        borderWidth: 3,
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: 'rgba(153, 102, 255, 1)',
        pointBorderColor: '#fff',
        pointBorderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: 'Pendapatan (Rp)',
            font: {
              size: 12,
              weight: 'bold'
            }
          },
          ticks: {
            font: {
              size: 10
            },
            callback: function(value) {
              if (value >= 1000000) {
                return 'Rp' + (value / 1000000).toFixed(1) + 'Jt';
              } else if (value >= 1000) {
                return 'Rp' + (value / 1000).toFixed(0) + 'Rb';
              }
              return 'Rp' + value;
            }
          }
        },
        x: {
          ticks: {
            font: {
              size: 10
            }
          }
        }
      },
      plugins: {
        title: {
          display: true,
          text: 'Trend Penjualan 7 Hari Terakhir',
          font: {
            size: 14,
            weight: 'bold'
          },
          padding: {
            bottom: 10
          }
        },
        legend: {
          display: true,
          labels: {
            font: {
              size: 11
            }
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return 'Pendapatan: Rp ' + context.parsed.y.toLocaleString('id-ID');
            }
          }
        }
      }
    }
  });
}

// Refresh charts function
function refreshCharts() {
  console.log('🔄 Refreshing charts...');
  
  // Destroy all existing charts
  Object.keys(chartInstances).forEach(key => {
    if (chartInstances[key]) {
      chartInstances[key].destroy();
      chartInstances[key] = null;
    }
  });
  
  // Reinitialize charts
  setTimeout(() => {
    initializeCharts();
  }, 100);
}

// Make charts responsive on window resize
window.addEventListener('resize', function() {
  // Charts automatically resize with Chart.js responsive option
  console.log('📱 Window resized, charts adjusting...');
});

// Export functions for use in other files
if (typeof window !== 'undefined') {
  window.initializeCharts = initializeCharts;
  window.refreshCharts = refreshCharts;
}