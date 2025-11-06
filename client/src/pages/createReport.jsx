import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosInstance";
import { useAuthStore } from "../store/authStore";

// helper to decode JWT payload without external lib (base64url)
function decodeJwt(token) {
  try {
    const payload = token.split('.')[1];
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + (4 - (base64.length % 4)) % 4, '=');
    const json = decodeURIComponent(atob(padded).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
    return JSON.parse(json);
  } catch (e) {
    console.error('Failed to decode token', e);
    return null;
  }
}

export default function CreateReport() {
  const navigate = useNavigate();
  const { user, token } = useAuthStore();
  
  // Redirection si non authentifié
  useEffect(() => {
    if (!token) {
      navigate('/login');
    }
  }, [token, navigate]);

  const [data, setData] = useState({
    gps_lat: "",
    gps_long: "",
    severity: "",
    description: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 🔹 Récupération automatique des coordonnées GPS
  useEffect(() => {
    if (!navigator.geolocation) {
      setError("La géolocalisation n'est pas supportée par ce navigateur.");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setData((prev) => ({
          ...prev,
          gps_lat: position.coords.latitude,
          gps_long: position.coords.longitude,
        }));
        setLoading(false);
      },
      (err) => {
        setError("Impossible de récupérer votre position.");
        setLoading(false);
        console.error(err);
      }
    );
  }, []);

  const handleChange = (e) =>
    setData({ ...data, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      alert("Vous devez être connecté pour créer un rapport");
      navigate('/login');
      return;
    }
    try {
      // Normaliser et typer correctement les champs avant envoi
      const severityMap = {
        mineur: 'faible',
        faible: 'faible',
        moderee: 'modérée',
        modérée: 'modérée',
        moyenne: 'modérée',
        moyen: 'modérée',
        majeur: 'sévère',
        sévère: 'sévère',
        severe: 'sévère',
        critique: 'critique',
        high: 'critique',
        medium: 'modérée',
        low: 'faible'
      };

      const rawSeverity = (data.severity || '').toString().toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
      const normalizedSeverity = severityMap[rawSeverity] || data.severity;

      // server uses req.user extracted from the Authorization token, so don't send user_id from client
      const reportData = {
        gps_lat: Number.parseFloat(data.gps_lat),
        gps_long: Number.parseFloat(data.gps_long),
        severity: normalizedSeverity,
        description: data.description || ''
      };

      const res = await api.post('/reports', reportData);
      alert("✅ Rapport ajouté avec succès !");
      setData({ gps_lat: "", gps_long: "", severity: "", description: "" });
      console.log('Report created:', res.data);
    } catch (err) {
      console.error('Create report error:', err);
      const serverMsg = err?.response?.data?.message || err?.response?.data || err.message;
      alert(`❌ Erreur lors de l’envoi du rapport: ${serverMsg}`);
    }
  };

  if (loading) return <p>📍 Récupération de votre position GPS...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <div className="max-w-md mx-auto mt-8 p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6">Créer un rapport</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label>Latitude :</label>
          <input name="gps_lat" value={data.gps_lat} readOnly />
        </div>
        <div>
          <label>Longitude :</label>
          <input name="gps_long" value={data.gps_long} readOnly />
        </div>
        <div>
          <label>Gravité :</label>
          <select
            name="severity"
            onChange={handleChange}
            value={data.severity}
            required
          >
            <option value="">Sélectionner la gravité</option>
            <option value="faible">Faible</option>
            <option value="modérée">Modérée</option>
            <option value="sévère">Sévère</option>
            <option value="critique">Critique</option>
          </select>
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Description :</label>
          <textarea
            name="description"
            placeholder="Décrivez brièvement l'accident..."
            onChange={handleChange}
            value={data.description}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            rows="4"
          />
        </div>
        <button 
          type="submit"
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          📤 Envoyer le rapport
        </button>
      </form>
    </div>
  );
}
