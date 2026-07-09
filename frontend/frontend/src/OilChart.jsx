import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

function OilChart() {
  const [chartData, setChartData] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const [days, setDays] = useState(30);
  const [series, setSeries] = useState("RWTC");
  const [chartType, setChartType] = useState("line");

  useEffect(() => {
    setLoading(true);

    fetch(
      `http://127.0.0.1:8000/oil-prices?days=${days}&series=${series}`
    )
      .then((response) => response.json())
      .then((result) => {
        setStats(result);

        setChartData({
          labels: result.data.map((item) => item.date),
          datasets: [
            {
              label: `${result.series} Oil Price ($/barrel)`,
              data: result.data.map((item) => item.price),
              borderColor: "blue",
              backgroundColor: "rgba(0,0,255,0.2)",
              borderWidth: 2,
              tension: 0.3,
              fill: true,
            },
          ],
        });

        setLoading(false);
      })
      .catch((error) => {
        console.error(error);
        setLoading(false);
      });
  }, [days, series]);

  if (loading) {
    return <h2>Loading data...</h2>;
  }

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: true,
        text: `${stats.series} Oil Prices (Last ${days} Days)`,
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: "Date",
        },
      },
      y: {
        title: {
          display: true,
          text: "Price ($/barrel)",
        },
      },
    },
  };

  return (
    <div style={{ maxWidth: "1100px", margin: "30px auto" }}>
      <h1>Oil Price Dashboard</h1>

      <div
        style={{
          display: "flex",
          gap: "20px",
          marginBottom: "25px",
          flexWrap: "wrap",
        }}
      >
        <div>
          <label><b>Oil Type</b></label>
          <br />
          <select
            value={series}
            onChange={(e) => setSeries(e.target.value)}
          >
            <option value="RWTC">WTI</option>
            <option value="RBRTE">Brent</option>
          </select>
        </div>

        <div>
          <label><b>Period</b></label>
          <br />
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
          >
            <option value={30}>Last 30 Days</option>
            <option value={90}>Last 90 Days</option>
            <option value={180}>Last 180 Days</option>
            <option value={365}>Last 365 Days</option>
          </select>
        </div>

        <div>
          <label><b>Chart Type</b></label>
          <br />
          <select
            value={chartType}
            onChange={(e) => setChartType(e.target.value)}
          >
            <option value="line">Line Chart</option>
            <option value="bar">Bar Chart</option>
          </select>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          gap: "20px",
          flexWrap: "wrap",
          marginBottom: "30px",
        }}
      >
        <div
          style={{
            border: "1px solid #ddd",
            borderRadius: "8px",
            padding: "15px",
            minWidth: "180px",
          }}
        >
          <h3>Current Price</h3>
          <p>${stats.currentPrice}</p>
        </div>

        <div
          style={{
            border: "1px solid #ddd",
            borderRadius: "8px",
            padding: "15px",
            minWidth: "180px",
          }}
        >
          <h3>Minimum Price</h3>
          <p>${stats.minPrice}</p>
        </div>

        <div
          style={{
            border: "1px solid #ddd",
            borderRadius: "8px",
            padding: "15px",
            minWidth: "180px",
          }}
        >
          <h3>Maximum Price</h3>
          <p>${stats.maxPrice}</p>
        </div>

        <div
          style={{
            border: "1px solid #ddd",
            borderRadius: "8px",
            padding: "15px",
            minWidth: "180px",
          }}
        >
          <h3>Average Price</h3>
          <p>${stats.averagePrice}</p>
        </div>

        <div
          style={{
            border: "1px solid #ddd",
            borderRadius: "8px",
            padding: "15px",
            minWidth: "180px",
          }}
        >
          <h3>Records</h3>
          <p>{stats.count}</p>
        </div>
      </div>

      {chartType === "line" ? (
        <Line data={chartData} options={options} />
      ) : (
        <Bar data={chartData} options={options} />
      )}
    </div>
  );
}

export default OilChart;