import { useState, useEffect } from "react";
import axios from "axios";

export default function DonsList({ token, profil }) {
    const [dons, setDons] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios.get("http://localhost:8085/api/don/mes-dons", {
            headers: { Authorization: `Bearer ${token}` }
        })
        .then(res => setDons(res.data))
        .catch(() => setDons([]))
        .finally(() => setLoading(false));
    }, []);

    const getStatutStyle = (statut) => {
        const map = {
            "En_attente_de_validation": { bg: "rgba(245,158,11,0.1)", color: "#F59E0B", label: "En attente" },
            "Validé": { bg: "rgba(16,185,129,0.1)", color: "#10B981", label: "Validé" },
            "Refusé": { bg: "rgba(239,68,68,0.1)", color: "#EF4444", label: "Refusé" },
            "Adopté": { bg: "rgba(59,130,246,0.1)", color: "#3B82F6", label: "Adopté" },
            "En_livraison": { bg: "rgba(139,92,246,0.1)", color: "#8B5CF6", label: "En livraison" },
            "En_validation_sanitaire": { bg: "rgba(245,158,11,0.1)", color: "#F59E0B", label: "Validation sanitaire" },
            "Validé_par_sanitaire": { bg: "rgba(16,185,129,0.1)", color: "#10B981", label: "Validé sanitaire" },
            "Refusé_par_sanitaire": { bg: "rgba(239,68,68,0.1)", color: "#EF4444", label: "Refusé sanitaire" },
            "Livré": { bg: "rgba(16,185,129,0.1)", color: "#10B981", label: "Livré ✅" }
        };
        return map[statut] || { bg: "#F3F4F6", color: "#6B7280", label: statut };
    };

    if (loading) return (
        <div style={{padding: "40px", textAlign: "center", color: "#9CA3AF"}}>
            Chargement...
        </div>
    );

    return (
        <div style={{background: "#fff", borderRadius: "24px", padding: "24px", border: "1px solid #F9FAFB"}}>
            <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px"}}>
                <h3 style={{fontSize: "20px", fontWeight: "600", margin: 0}}>Mes Dons</h3>
                <span style={{fontSize: "13px", color: "#9CA3AF"}}>{dons.length} don{dons.length > 1 ? "s" : ""}</span>
            </div>

            {dons.length === 0 ? (
                <div style={{textAlign: "center", padding: "60px 0"}}>
                    <p style={{fontSize: "40px", margin: "0 0 12px 0"}}>🍎</p>
                    <p style={{fontSize: "16px", fontWeight: "600", color: "#111827", margin: "0 0 4px 0"}}>Aucun don publié</p>
                    <p style={{fontSize: "14px", color: "#9CA3AF", margin: 0}}>Publiez votre premier don depuis l'onglet "Nouveau don"</p>
                </div>
            ) : (
                <table style={{width: "100%", borderCollapse: "collapse"}}>
                    <thead>
                        <tr>
                            {["Type", "Quantité", "Localisation", "Date péremption", "Statut"].map(h => (
                                <th key={h} style={{
                                    borderBottom: "1px solid #F3F4F6",
                                    color: "#9CA3AF", fontSize: "12px",
                                    fontWeight: "600", textTransform: "uppercase",
                                    paddingBottom: "12px", textAlign: "left",
                                    letterSpacing: "0.5px"
                                }}>{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {dons.map(don => {
                            const statutStyle = getStatutStyle(don.statut);
                            return (
                                <tr key={don.idDon}>
                                    <td style={{padding: "16px 0", borderBottom: "1px solid #F9FAFB", fontSize: "14px", fontWeight: "500"}}>
                                        {don.typeAliment?.replace("_", " ")}
                                    </td>
                                    <td style={{padding: "16px 0", borderBottom: "1px solid #F9FAFB", fontSize: "14px", color: "#6B7280"}}>
                                        {don.quantite} {don.unite}
                                    </td>
                                    <td style={{padding: "16px 0", borderBottom: "1px solid #F9FAFB", fontSize: "14px", color: "#6B7280"}}>
                                        {don.localisation}
                                    </td>
                                    <td style={{padding: "16px 0", borderBottom: "1px solid #F9FAFB", fontSize: "14px", color: "#6B7280"}}>
                                        {new Date(don.datePeremption).toLocaleDateString("fr-FR")}
                                    </td>
                                    <td style={{padding: "16px 0", borderBottom: "1px solid #F9FAFB"}}>
                                        <span style={{
                                            padding: "4px 12px", borderRadius: "9999px",
                                            fontSize: "12px", fontWeight: "600",
                                            background: statutStyle.bg, color: statutStyle.color
                                        }}>
                                            {statutStyle.label}
                                        </span>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            )}
        </div>
    );
}