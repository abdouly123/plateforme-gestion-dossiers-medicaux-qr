import { useState, useEffect } from 'react';
import API from '../services/api';
import Navbar from '../components/Navbar';

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

import {
  UserGroupIcon,
  DocumentTextIcon,
  CalendarIcon,
  QrCodeIcon,
  ArrowUpIcon,
  ArrowDownIcon
} from '@heroicons/react/24/outline';

const COLORS = [
  '#4F46E5',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#8B5CF6',
  '#EC4899'
];
const StatCard = ({ icon: Icon, title, value, color, trend }) => (
  <div className="bg-white rounded-lg shadow-lg p-6">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-gray-600 text-sm font-medium">{title}</p>
        <p className="text-4xl font-bold text-gray-900 mt-2">{value}</p>
        {trend !== undefined && (
          <p
            className={`text-sm mt-2 flex items-center gap-1 ${
              trend >= 0 ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {trend >= 0 ? (
              <ArrowUpIcon className="h-4 w-4" />
            ) : (
              <ArrowDownIcon className="h-4 w-4" />
            )}
            {Math.abs(trend)}% ce mois
          </p>
        )}
      </div>
      <div className={`${color} p-4 rounded-lg`}>
        <Icon className="h-8 w-8 text-white" />
      </div>
    </div>
  </div>
);

export default function Statistics() {
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalDossiers: 0,
    totalConsultations: 0,
    totalQRCodes: 0,
    patientsParMois: [],
    consultationsParMois: [],
    repartitionSexe: [],
    groupesSanguins: [],
    activiteRecente: [],
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const abortController = new AbortController();

    const fetchStatistics = async () => {
      setLoading(true);
      try {
        const { data } = await API.get('/dashboard/stats', {
          signal: abortController.signal,
        });
        if (data.success) {
          setStats(data.data);
        } else {
          throw new Error(data.message || 'Erreur API');
        }
      } catch (error) {
        if (error.name !== 'CanceledError') {
          console.error('❌ Erreur fetch statistiques:', error);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchStatistics();
    return () => abortController.abort();
  }, []);

  return (
    <>
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900">
            📊 Statistiques & Rapports
          </h1>

          <p className="mt-2 text-lg text-gray-600">
            Vue d'ensemble de votre plateforme médicale
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <StatCard
            icon={UserGroupIcon}
            title="Patients"
            value={loading ? '...' : stats.totalPatients}
            color="bg-blue-500"
            trend={12}
          />

          <StatCard
            icon={DocumentTextIcon}
            title="Dossiers Médicaux"
            value={loading ? '...' : stats.totalDossiers}
            color="bg-green-500"
            trend={8}
          />

          <StatCard
            icon={CalendarIcon}
            title="Consultations"
            value={loading ? '...' : stats.totalConsultations}
            color="bg-purple-500"
            trend={15}
          />

          <StatCard
            icon={QrCodeIcon}
            title="QR Codes"
            value={loading ? '...' : stats.totalQRCodes}
            color="bg-orange-500"
            trend={5}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              👥 Patients par mois
            </h3>

            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={stats.patientsParMois}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mois" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />

                <Line
                  type="monotone"
                  dataKey="patients"
                  stroke="#4F46E5"
                  strokeWidth={2}
                  dot={{ fill: '#4F46E5', r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              📅 Consultations par mois
            </h3>

            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.consultationsParMois}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mois" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />

                <Bar dataKey="consultations" fill="#10B981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              👤 Répartition par sexe
            </h3>

            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats.repartitionSexe || []}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {(stats.repartitionSexe || []).map((_, index) => (
                    <Cell
                      key={`sexe-cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              🩸 Groupes sanguins
            </h3>

            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats.groupesSanguins || []}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {(stats.groupesSanguins || []).map((_, index) => (
                    <Cell
                      key={`groupe-cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            📈 Activité récente
          </h3>

          {stats.activiteRecente && stats.activiteRecente.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">
                      Patient
                    </th>

                    <th className="text-left py-3 px-4 font-semibold text-gray-900">
                      Type
                    </th>

                    <th className="text-left py-3 px-4 font-semibold text-gray-900">
                      Date
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {stats.activiteRecente.map((item, index) => (
                    <tr
                      key={index}
                      className="border-b border-gray-100 hover:bg-gray-50"
                    >
                      <td className="py-3 px-4 text-gray-900">
                        {item.nom}
                      </td>

                      <td className="py-3 px-4">
                        <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                          {item.type}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-gray-600">
                        {item.date}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-600 text-center py-8">
              Aucune activité récente
            </p>
          )}
        </div>
      </div>
    </>
  );
}