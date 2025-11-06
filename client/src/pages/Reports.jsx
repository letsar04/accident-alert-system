import { useEffect, useState } from "react";
import api from "../api/axiosInstance";

export default function Reports() {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    api.get("/reports")
      .then((res) => setReports(res.data))
      .catch(() => alert("Erreur lors du chargement"));
  }, []);

  return (
    <div>
      <h2>Rapports d’accidents</h2>
      <ul>
        {reports.map((r) => (
          <li key={r.id}>
            <strong>{r.severity}</strong> – {r.description} ({r.gps_lat}, {r.gps_long})
          </li>
        ))}
      </ul>
    </div>
  );
}
