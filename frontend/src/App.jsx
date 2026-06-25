import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Statistics from './pages/Statistics';
import Patients from './pages/Patients';
import AddPatient from './pages/AddPatient';
import PatientDetail from './pages/PatientDetail';
import EditPatient from './pages/EditPatient';
import PatientDossier from './pages/PatientDossier';
import CreateDossier from './pages/CreateDossier';
import DossierConsultations from './pages/DossierConsultations';
import DossierFichiers from './pages/DossierFichiers';
import Scanner from './pages/Scanner';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* ============================================ */}
        {/* PUBLIC ROUTES */}
        {/* ============================================ */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* ============================================ */}
        {/* PROTECTED ROUTES */}
        {/* ============================================ */}

        {/* Dashboard */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Statistics */}
        <Route
          path="/statistics"
          element={
            <ProtectedRoute>
              <Statistics />
            </ProtectedRoute>
          }
        />

        {/* ============================================ */}
        {/* PATIENTS ROUTES */}
        {/* ============================================ */}

        {/* Liste des patients */}
        <Route
          path="/patients"
          element={
            <ProtectedRoute>
              <Patients />
            </ProtectedRoute>
          }
        />

        {/* Ajouter un patient */}
        <Route
          path="/patients/nouveau"
          element={
            <ProtectedRoute>
              <AddPatient />
            </ProtectedRoute>
          }
        />

        {/* Détail patient */}
        <Route
          path="/patients/:id"
          element={
            <ProtectedRoute>
              <PatientDetail />
            </ProtectedRoute>
          }
        />

        {/* Éditer patient */}
        <Route
          path="/patients/:id/edit"
          element={
            <ProtectedRoute>
              <EditPatient />
            </ProtectedRoute>
          }
        />

        {/* ✅ CRÉER DOSSIER MÉDICAL */}
        <Route
          path="/patients/:patientId/dossier"
          element={
            <ProtectedRoute>
              <CreateDossier />
            </ProtectedRoute>
          }
        />

        {/* ✅ VOIR DOSSIER MÉDICAL */}
        <Route
          path="/patients/:id/dossier-view"
          element={
            <ProtectedRoute>
              <PatientDossier />
            </ProtectedRoute>
          }
        />

        {/* ✅ CONSULTATIONS */}
        <Route
          path="/patients/:patientId/consultations"
          element={
            <ProtectedRoute>
              <DossierConsultations />
            </ProtectedRoute>
          }
        />

        {/* ✅ FICHIERS MÉDICAUX */}
        <Route
          path="/patients/:patientId/fichiers"
          element={
            <ProtectedRoute>
              <DossierFichiers />
            </ProtectedRoute>
          }
        />

        {/* ============================================ */}
        {/* 404 - CATCH ALL */}
        {/* ============================================ */}
        <Route path="/scanner" element={<ProtectedRoute><Scanner /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;