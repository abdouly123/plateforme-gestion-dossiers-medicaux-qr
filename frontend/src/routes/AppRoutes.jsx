import { Routes, Route, Navigate } from "react-router-dom";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Dashboard from "../pages/Dashboard";
import Patients from "../pages/Patients";
import AddPatient from "../pages/AddPatient";
import PatientDetail from "../pages/PatientDetail";
import EditPatient from "../pages/EditPatient";
import PatientDossier from "../pages/PatientDossier";
import CreateDossier from "../pages/CreateDossier";
import DossierConsultations from "../pages/DossierConsultations";
import DossierFichiers from "../pages/DossierFichiers";
import Scanner from "../pages/Scanner";
import ProtectedRoute from "../components/ProtectedRoute";

function AppRoutes() {
  return (
    <Routes>
      {/* ============================================ */}
      {/* PUBLIC ROUTES */}
      {/* ============================================ */}
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* ============================================ */}
      {/* PROTECTED ROUTES */}
      {/* ============================================ */}

      {/* Dashboard */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* ✅ SCANNER QR */}
      <Route
        path="/scanner"
        element={
          <ProtectedRoute>
            <Scanner />
          </ProtectedRoute>
        }
      />

      {/* ============================================ */}
      {/* PATIENTS ROUTES */}
      {/* ============================================ */}

      {/* Liste patients */}
      <Route
        path="/patients"
        element={
          <ProtectedRoute>
            <Patients />
          </ProtectedRoute>
        }
      />

      {/* Ajouter patient */}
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

      {/* ============================================ */}
      {/* DOSSIER ROUTES */}
      {/* ============================================ */}

      {/* ✅ CRÉER DOSSIER */}
      <Route
        path="/patients/:patientId/dossier"
        element={
          <ProtectedRoute>
            <CreateDossier />
          </ProtectedRoute>
        }
      />

      {/* ✅ VOIR DOSSIER */}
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

      {/* ✅ FICHIERS */}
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
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;