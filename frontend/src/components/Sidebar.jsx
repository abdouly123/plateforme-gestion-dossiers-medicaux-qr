import {
  Link,
} from "react-router-dom";

function Sidebar() {
  return (
    <div className="w-64 bg-blue-900 text-white min-h-screen p-5">
      <h1 className="text-2xl font-bold mb-10">
        MediQR
      </h1>

      <ul className="space-y-4">
        <li>
          <Link to="/dashboard">
            Dashboard
          </Link>
        </li>

        <li>
          <Link to="/patients">
            Patients
          </Link>
        </li>

        <li>
          <Link to="/scanner">
            Scanner QR
          </Link>
        </li>
      </ul>
    </div>
  );
}

export default Sidebar;