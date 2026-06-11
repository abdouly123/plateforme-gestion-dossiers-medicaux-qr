import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function StatsChart() {
  const data = [
    {
      name: "Patients",
      total: 120,
    },

    {
      name: "Dossiers",
      total: 320,
    },

    {
      name: "Médecins",
      total: 12,
    },
  ];

  return (
    <ResponsiveContainer
      width="100%"
      height={300}
    >
      <BarChart data={data}>
        <XAxis dataKey="name" />

        <YAxis />

        <Tooltip />

        <Bar dataKey="total" />
      </BarChart>
    </ResponsiveContainer>
  );
}

export default StatsChart;