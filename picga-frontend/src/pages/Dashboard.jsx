import { useNavigate } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import welcome from '../assets/welcome.mp4';
import DonsList from "../components/DonList";
import AppFooter from "../components/AppFooter";
import { clearAuthToken, getAuthToken } from "../api/authToken";
import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from "recharts";

export default function Dashboard() {
    // ==========================================
    // 1. LE CODE DE L'ÉCRAN BIENVENUE (ISOLÉ)
    // ==========================================
    const [isVisualLoading, setIsVisualLoading] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsVisualLoading(false);
        }, 4000);
        return () => clearTimeout(timer);
    }, []);

    // ==========================================
    // 2. VOTRE CODE PRINCIPAL (STRICTEMENT INTACT)
    // ==========================================
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("dashboard");
    const [profil, setProfil] = useState(null);
    const [classement, setClassement] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formProfil, setFormProfil] = useState({});
    const [ancienMotDePasse, setAncienMotDePasse] = useState("");
    const [nouveauMotDePasse, setNouveauMotDePasse] = useState("");
    const [msgProfil, setMsgProfil] = useState("");
    const [newDon, setNewDon] = useState({ typeAliment: "", quantite: "", unite: "", datePeremption: "", localisation: "", description: "", etatAliment: "", urlPhoto1: "" });
    const [msgDon, setMsgDon] = useState("");
    // ÉTAT POUR LE CARROUSEL DE PHOTOS
    const [currentSlide, setCurrentSlide] = useState(0);
    const photosCarrousel = [
        "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=1200&auto=format&fit=crop", // Photo 1: Distribution de repas
        "https://images.unsplash.com/photo-1593113598332-cd288d649433?q=80&w=1200&auto=format&fit=crop", // Photo 2: Bénévoles / Solidarité
        "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1200&auto=format&fit=crop"  // Photo 3: Collecte alimentaire
    ];

    const nextSlide = useCallback(() => {
        setCurrentSlide((prev) => (prev === photosCarrousel.length - 1 ? 0 : prev + 1));
    }, [photosCarrousel.length]);

    const prevSlide = () => {
        setCurrentSlide((prev) => (prev === 0 ? photosCarrousel.length - 1 : prev - 1));
    };

    // Défilement automatique du carrousel toutes les 5 secondes (Optionnel)
    useEffect(() => {
        if (activeTab === "dashboard" && !isVisualLoading && !loading) {
            const interval = setInterval(nextSlide, 5000);
            return () => clearInterval(interval);
        }
    }, [activeTab, isVisualLoading, loading, nextSlide]);


    useEffect(() => {
        const token = getAuthToken();
        if (!token) {
            navigate("/");
            return;
        }
        const headers = { Authorization: `Bearer ${token}` };

        Promise.allSettled([
            axios.get("http://localhost:8085/api/utilisateur/me", { headers }),
            axios.get("http://localhost:8085/api/utilisateur/classement", { headers })
        ])
        .then(([meRes, classementRes]) => {
            if (meRes.status === "fulfilled") {
                setProfil(meRes.value.data);
            } else if (meRes.reason?.response?.status === 401 || meRes.reason?.response?.status === 403) {
                clearAuthToken();
                navigate("/");
                return;
            }

            setClassement(
                classementRes.status === "fulfilled" && Array.isArray(classementRes.value.data)
                    ? classementRes.value.data
                    : []
            );
        })
        .finally(() => setLoading(false));
    }, [navigate]);

    const getNiveau = (score) => {
        if (score >= 350) return { label: "Or", emoji: "🥇" };
        if (score >= 150) return { label: "Argent", emoji: "🥈" };
        if (score >= 50) return { label: "Bronze", emoji: "🥉" };
        return { label: "Débutant", emoji: "🌱" };
    };

    const handleLogout = () => {
        clearAuthToken();
        navigate("/");
    };

    const data = [
        { mois: "Jan", dons: 4 },
        { mois: "Fév", dons: 8 },
        { mois: "Mar", dons: 12 },
        { mois: "Avr", dons: 9 },
        { mois: "Mai", dons: 15 },
        { mois: "Juin", dons: 18 }
    ];
    const totalDons = Number(profil?.totalDons || 0);
    const donsValides = Number(profil?.donsValides || 0);
    const donsEnAttente = Number(profil?.donsEnAttente || 0);
    const donsDistribues = Number(profil?.donsDistribues || 0);
    const scoreReputation = Number(profil?.scoreReputation || 0);
    const validationRate = totalDons > 0 ? Math.round((donsValides / totalDons) * 100) : 0;
    const distributionRate = totalDons > 0 ? Math.round((donsDistribues / totalDons) * 100) : 0;
    const niveau = getNiveau(scoreReputation);

    const styles = {
        container: {
            minHeight: "100vh",
            background: "linear-gradient(135deg,#F5EFE6 0%,#E8DCC8 60%,#D6C2A1 100%)",
            padding: "32px 32px 0px 32px",
            fontFamily: "system-ui, -apple-system, sans-serif",
            color: "#111827",
            boxSizing: "border-box",
            overflowX: "hidden"
        },
        header: {
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "40px"
        },
        logo: {
            fontFamily: "'Mrs Saint Delafield', cursive",
            color: "#bc372e",
            fontSize: "40px",
            fontWeight: 300,
            margin: 0,
            lineHeight: 1
        },
        navPillContainer: {
            background: "rgba(255, 255, 255, 0.8)",
            backdropFilter: "blur(8px)",
            padding: "6px",
            borderRadius: "9999px",
            border: "1px solid #F3F4F6",
            display: "flex",
            gap: "4px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.05)"
        },
        userInfo: {
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            justifyContent: "left"
        },
        userName: {
            fontSize: "14px",
            fontWeight: "600",
            color: "#111827",
            margin: 0,
            lineHeight: "1.2"
        },
        userRole: {
            fontSize: "12px",
            color: "#6B7280",
            margin: 0,
            textAlign: "left"
        },
        navBtn: (isActive) => ({
            background: isActive ? "#030712" : "transparent",
            color: isActive ? "#FFFFFF" : "#6B7280",
            border: "none",
            padding: "8px 16px",
            borderRadius: "9999px",
            fontSize: "14px",
            fontWeight: "500",
            cursor: "pointer",
            transition: "all 0.2s"
        }),
        rightActions: {
            display: "flex",
            alignItems: "center",
            gap: "16px"
        },
        notificationBtn: {
            background: "#FFFFFF",
            border: "1px solid #E5E7EB",
            borderRadius: "9999px",
            width: "40px",
            height: "40px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            position: "relative",
            fontSize: "18px",
            boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
            transition: "background 0.2s"
        },
        notifBadge: {
            position: "absolute",
            top: "2px",
            right: "2px",
            background: "#BC372E",
            width: "8px",
            height: "8px",
            borderRadius: "50%"
        },
        actionBtn: {
            background: "#030712",
            color: "#FFFFFF",
            border: "none",
            padding: "10px 20px",
            borderRadius: "9999px",
            fontSize: "14px",
            fontWeight: "500",
            cursor: "pointer",
            boxShadow: "0 1px 2px rgba(0,0,0,0.05)"
        },
        title: {
            fontSize: "30px",
            fontWeight: "600",
            letterSpacing: "-0.5px",
            marginBottom: "24px",
            margin: "0 0 24px 0"
        },
        dashboardHead: {
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "18px",
            marginBottom: "24px",
            flexWrap: "wrap"
        },
        addDonationBtn: {
            border: "none",
            borderRadius: "16px",
            padding: "14px 22px",
            background: "linear-gradient(135deg, #BC372E 0%, #A32A22 100%)",
            color: "#fff",
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            fontSize: "14px",
            fontWeight: "800",
            cursor: "pointer",
            boxShadow: "0 16px 34px -18px rgba(188,55,46,.85), inset 0 2px 0 rgba(255,255,255,.22)",
            transition: "transform .22s ease, box-shadow .22s ease"
        },
        bentoGrid: {
            display: "grid",
            gridTemplateColumns: "repeat(12, minmax(0, 1fr))",
            gap: "24px"
        },
        leftColumn: {
            gridColumn: "span 8 / span 8",
            display: "flex",
            flexDirection: "column",
            gap: "24px"
        },
        rightColumn: {
            gridColumn: "span 4 / span 4"
        },
        statsGrid: {
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
            gap: "16px"
        },
        statsActionRow: {
            display: "flex",
            alignItems: "stretch",
            gap: "16px",
            width: "100%"
        },
        addDonationStatsBtn: {
            width: "190px",
            minHeight: "100%",
            justifyContent: "center",
            flexDirection: "column",
            textAlign: "center",
            lineHeight: 1.25,
            flexShrink: 0
        },
        card: {
            background: "#FFFFFF",
            borderRadius: "24px",
            padding: "24px",
            border: "1px solid #F9FAFB",
            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.01), 0 2px 4px -1px rgba(0, 0, 0, 0.01)"
        },
        cardTitle: {
            fontSize: "12px",
            fontWeight: "500",
            color: "#9CA3AF",
            textTransform: "uppercase",
            letterSpacing: "0.5px",
            margin: 0
        },
        cardValue: {
            fontSize: "36px",
            fontWeight: "700",
            letterSpacing: "-1px",
            margin: "8px 0 0 0"
        },
        graphHeader: {
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "24px"
        },
        badgeInfo: {
            fontSize: "12px",
            background: "#F3F4F6",
            color: "#4B5563",
            padding: "4px 12px",
            borderRadius: "9999px",
            fontWeight: "500"
        },
        impactPage: {
            display: "flex",
            flexDirection: "column",
            gap: "24px",
            paddingBottom: "32px"
        },
        impactHero: {
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) 220px",
            gap: "28px",
            alignItems: "center",
            padding: "34px",
            borderRadius: "24px",
            background: "linear-gradient(135deg, #FFFFFF 0%, #F5EFE6 62%, rgba(188,55,46,.10) 100%)",
            border: "1px solid rgba(188,55,46,.12)",
            boxShadow: "0 24px 60px -38px rgba(0,0,0,.25)"
        },
        impactEyebrow: {
            color: "#BC372E",
            fontSize: "12px",
            fontWeight: "800",
            textTransform: "uppercase",
            letterSpacing: "1.4px",
            marginBottom: "10px"
        },
        impactTitle: {
            margin: 0,
            color: "#111827",
            fontSize: "34px",
            lineHeight: 1.12,
            fontWeight: "750",
            letterSpacing: "-0.5px"
        },
        impactSubtitle: {
            margin: "14px 0 0",
            maxWidth: "760px",
            color: "#6B7280",
            fontSize: "15px",
            lineHeight: 1.7,
            fontWeight: "450"
        },
        impactScore: {
            minHeight: "180px",
            borderRadius: "22px",
            display: "grid",
            placeItems: "center",
            alignContent: "center",
            background: "linear-gradient(135deg, #BC372E, #8A1F18)",
            color: "#fff",
            boxShadow: "0 18px 40px -24px rgba(188,55,46,.82), inset 0 2px 0 rgba(255,255,255,.24)",
            animation: "impactPulse 3.2s ease-in-out infinite"
        },
        impactScoreValue: {
            fontSize: "54px",
            lineHeight: 1,
            fontWeight: "800"
        },
        impactScoreLabel: {
            marginTop: "10px",
            fontSize: "13px",
            fontWeight: "700",
            opacity: .9
        },
        impactStatsGrid: {
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
            gap: "16px"
        },
        impactStatCard: {
            background: "#fff",
            borderRadius: "20px",
            padding: "22px",
            border: "1px solid rgba(188,55,46,.10)",
            boxShadow: "0 14px 38px -28px rgba(0,0,0,.22)"
        },
        impactStatIcon: {
            width: "42px",
            height: "6px",
            borderRadius: "999px",
            marginBottom: "18px"
        },
        impactStatValue: {
            color: "#111827",
            fontSize: "38px",
            lineHeight: 1,
            fontWeight: "800",
            letterSpacing: "-1px"
        },
        impactStatLabel: {
            marginTop: "9px",
            color: "#111827",
            fontSize: "14px",
            fontWeight: "700"
        },
        impactStatHint: {
            marginTop: "4px",
            color: "#6B7280",
            fontSize: "12px",
            fontWeight: "500"
        },
        impactGrid: {
            display: "grid",
            gridTemplateColumns: "minmax(320px, .9fr) minmax(420px, 1.1fr)",
            gap: "24px",
            alignItems: "stretch"
        },
        impactPanel: {
            background: "rgba(255,255,255,.92)",
            borderRadius: "24px",
            padding: "26px",
            border: "1px solid rgba(188,55,46,.10)",
            boxShadow: "0 18px 48px -34px rgba(0,0,0,.25)"
        },
        impactPanelHead: {
            display: "flex",
            justifyContent: "space-between",
            gap: "16px",
            alignItems: "flex-start",
            marginBottom: "22px"
        },
        impactPanelTitle: {
            margin: 0,
            color: "#111827",
            fontSize: "20px",
            fontWeight: "800",
            letterSpacing: "-0.2px"
        },
        impactPanelSub: {
            margin: "5px 0 0",
            color: "#6B7280",
            fontSize: "13px",
            lineHeight: 1.5
        },
        impactBadge: {
            display: "inline-flex",
            alignItems: "center",
            minHeight: "30px",
            padding: "0 12px",
            borderRadius: "999px",
            background: "rgba(188,55,46,.08)",
            color: "#BC372E",
            fontSize: "12px",
            fontWeight: "800",
            whiteSpace: "nowrap"
        },
        impactProgressRow: {
            marginTop: "18px"
        },
        impactProgressTop: {
            display: "flex",
            justifyContent: "space-between",
            marginBottom: "8px",
            color: "#374151",
            fontSize: "13px",
            fontWeight: "700"
        },
        impactProgressTrack: {
            height: "10px",
            borderRadius: "999px",
            background: "#F1E8DE",
            overflow: "hidden"
        },
        impactProgressFill: {
            height: "100%",
            borderRadius: "999px",
            transition: "width .9s cubic-bezier(.16,1,.3,1)"
        }
    };

    if (isVisualLoading) {
        return (
            <div style={{
                position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh",
                display: "flex", alignItems: "center", justifyContent: "center",
                backgroundColor: "#000000", zIndex: 99999
            }}>
                <video autoPlay muted loop playsInline style={{
                    position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                    objectFit: 'cover', zIndex: 0
                }}>
                    <source src={welcome} type="video/mp4" />
                </video>
            </div>
        );
    }

    if (loading) {
        return <div style={{ minHeight: "100vh", backgroundColor: "#000000" }}></div>;
    }

    return (
        <div style={styles.container}>
            {/* HEADER */}
            <div style={styles.header}>
                <h1 style={styles.logo}>Food Bridge</h1>

                <div style={styles.navPillContainer}>
                    <button style={styles.navBtn(activeTab === "dashboard")} onClick={() => setActiveTab("dashboard")}>
                        <i className="fi fi-rr-home" style={{ marginRight: "8px", verticalAlign: "middle" }}></i> Tableau de bord
                    </button>
                    <button style={styles.navBtn(activeTab === "dons")} onClick={() => setActiveTab("dons")}>
                        <i className="fi fi-rr-gift" style={{ marginRight: "8px", verticalAlign: "middle" }}></i> Mes dons
                    </button>
                    <button style={styles.navBtn(activeTab === "nouveau")} onClick={() => setActiveTab("nouveau")}>
                        <i className="fi fi-rr-plus" style={{ marginRight: "8px", verticalAlign: "middle" }}></i> Nouveau
                    </button>
                    <button style={styles.navBtn(activeTab === "impact")} onClick={() => setActiveTab("impact")}>
                        <i className="fi fi-rr-stats" style={{ marginRight: "8px", verticalAlign: "middle" }}></i> Impact
                    </button>
                </div>

                <div style={styles.rightActions}>
                    <button style={styles.notificationBtn} onClick={() => alert("Pas de nouvelles notifications")}>
                        <i className="fi fi-rr-bell" style={{ fontSize: "18px" }}></i>
                        <span style={styles.notifBadge}></span>
                    </button>

                    <div
                        onClick={() => setActiveTab("profil")}
                        style={{
                            width: "40px", height: "40px", borderRadius: "50%", background: "#BC372E",
                            display: "flex", alignItems: "center", justifyContent: "center", color: "#fff",
                            fontSize: "14px", fontWeight: "700", flexShrink: 0, cursor: "pointer",
                            overflow: "hidden", border: "2px solid #fff", boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
                        }}
                    >
                        {profil.photoProfile
                            ? <img src={`http://localhost:8085${profil.photoProfile}`} alt="Profil" style={{width: "100%", height: "100%", objectFit: "cover"}} onError={(e) => { e.target.style.display = "none"; }} />
                            : `${profil.prenom[0]}${profil.nom[0]}`
                        }
                    </div>

                    <div style={styles.userInfo}>
                        <p style={styles.userName}>{profil.prenom} {profil.nom}</p>
                        <p style={styles.userRole}>{profil.role}</p>
                    </div>

                    <button onClick={handleLogout} style={styles.actionBtn}>
                        Déconnexion
                    </button>
                </div>
            </div>

            {/* CONTENU D'ONGLET */}
            {activeTab === "dashboard" && (
                <>
                    <div style={styles.dashboardHead}>
                        <h2 style={{ ...styles.title, margin: 0 }}>Vue d'ensemble</h2>
                    </div>
                    <div style={styles.bentoGrid}>
                        <div style={styles.leftColumn}>
                            {/* GRILLE DES STATS */}
                            <div style={styles.statsActionRow}>
                            <div style={{ ...styles.statsGrid, flex: "1 1 auto" }}>
                                <div style={styles.card}>
                                    <h3 style={styles.cardTitle}>Total des dons</h3>
                                    <p style={styles.cardValue}>{totalDons}</p>
                                </div>
                                <div style={styles.card}>
                                    <h3 style={styles.cardTitle}>Validés</h3>
                                    <p style={{...styles.cardValue, color: "#10B981"}}>{donsValides}</p>
                                </div>
                                <div style={styles.card}>
                                    <h3 style={styles.cardTitle}>En attente</h3>
                                    <p style={{...styles.cardValue, color: "#F59E0B"}}>{donsEnAttente}</p>
                                </div>
                                <div style={styles.card}>
                                    <h3 style={styles.cardTitle}>Distribués</h3>
                                    <p style={{...styles.cardValue, color: "#3B82F6"}}>{donsDistribues}</p>
                                </div>
                            </div>
                            {/* 📐 CONTENEUR ALIGNANT LE CARROUSEL ET LE GRAPHIC CÔTE À CÔTE */}
                            <button
                                type="button"
                                style={{ ...styles.addDonationBtn, ...styles.addDonationStatsBtn }}
                                onClick={() => setActiveTab("nouveau")}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = "translateY(-3px)";
                                    e.currentTarget.style.boxShadow = "0 20px 42px -18px rgba(188,55,46,.95), inset 0 2px 0 rgba(255,255,255,.24)";
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = "translateY(0)";
                                    e.currentTarget.style.boxShadow = styles.addDonationBtn.boxShadow;
                                }}
                            >
                                <span style={{ fontSize: "24px", lineHeight: 1 }}>+</span>
                                Ajouter un nouveau don
                            </button>
                            </div>
                            <div style={{ display: "flex", gap: "24px", width: "100%", alignItems: "stretch" }}>

                                {/* 🎯 CARROUSEL DE PHOTOS */}
                                <div style={{
                                    ...styles.card,
                                    padding: 0,
                                    position: "relative",
                                    height: "380px", // Aligné sur la hauteur globale du graphique chic
                                    overflow: "hidden",
                                    flex: "1 1 35%" // Prend environ 35% de la largeur disponible
                                }}>
                                    {/* Image active */}
                                    <img
                                        src={photosCarrousel[currentSlide]}
                                        alt={`Slide ${currentSlide}`}
                                        style={{ width: "100%", height: "100%", objectFit: "cover", transition: "all 0.5s ease-in-out" }}
                                    />

                                    {/* Voile dégradé sombre texturé */}
                                    <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", background: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 60%)" }} />

                                    {/* Texte indicatif sur les photos */}
                                    <div style={{ position: "absolute", bottom: "20px", left: "24px", color: "#FFFFFF" }}>
                                        <span style={{ fontSize: "10px", fontWeight: "700", textTransform: "uppercase", background: "#BC372E", padding: "4px 8px", borderRadius: "6px", letterSpacing: "0.5px" }}>Actions Terrain</span>
                                        <h4 style={{ margin: "6px 0 0 0", fontSize: "16px", fontWeight: "600" }}>Ensemble, réduisons le gaspillage alimentaire 🤝</h4>
                                    </div>

                                    {/* Bouton Précédent */}
                                    <button onClick={prevSlide} style={{ position: "absolute", top: "50%", left: "16px", transform: "translateY(-50%)", width: "36px", height: "36px", borderRadius: "50%", background: "rgba(255,255,255,0.8)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", boxShadow: "0 2px 8px rgba(0,0,0,0.15)" }}>
                                        ‹
                                    </button>

                                    {/* Bouton Suivant */}
                                    <button onClick={nextSlide} style={{ position: "absolute", top: "50%", right: "16px", transform: "translateY(-50%)", width: "36px", height: "36px", borderRadius: "50%", background: "rgba(255,255,255,0.8)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", boxShadow: "0 2px 8px rgba(0,0,0,0.15)" }}>
                                        ›
                                    </button>

                                    {/* Indicateurs (Points du bas) */}
                                    <div style={{ position: "absolute", bottom: "20px", right: "24px", display: "flex", gap: "6px" }}>
                                        {photosCarrousel.map((_, index) => (
                                            <div
                                                key={index}
                                                onClick={() => setCurrentSlide(index)}
                                                style={{ width: "8px", height: "8px", borderRadius: "50%", background: currentSlide === index ? "#BC372E" : "rgba(255,255,255,0.5)", cursor: "pointer", transition: "background 0.3s" }}
                                            />
                                        ))}
                                    </div>
                                </div>

                                {/* 📈 GRAPHIC D'ÉVOLUTION CHIC & MODERNE */}
                                <div style={{
                                    ...styles.card,
                                    background: "#FFFFFF",
                                    borderRadius: "24px",
                                    padding: "28px",
                                    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.02), 0 8px 16px -4px rgba(0, 0, 0, 0.01), inset 0px 1px 0px #FFFFFF",
                                    border: "1px solid rgba(0, 0, 0, 0.03)",
                                    flex: "1 1 65%", // Prend les 65% restants pour laisser de la place aux courbes
                                    boxSizing: "border-box"
                                }}>
                                    <div style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        marginBottom: "20px"
                                    }}>
                                        <div>
                                            <h3 style={{ fontSize: "18px", fontWeight: "700", letterSpacing: "-0.3px", margin: 0, color: "#111827" }}>
                                                Évolution des dons
                                            </h3>
                                            <p style={{ margin: "4px 0 0 0", fontSize: "12px", color: "#6B7280", fontWeight: "400" }}>
                                                Suivi de l'engagement et des volumes collectés
                                            </p>
                                        </div>
                                        <span style={{
                                            fontSize: "12px",
                                            background: "rgba(188, 55, 46, 0.06)",
                                            color: "#BC372E",
                                            padding: "6px 14px",
                                            borderRadius: "9999px",
                                            fontWeight: "600",
                                            letterSpacing: "0.2px"
                                        }}>
                                            6 derniers mois
                                        </span>
                                    </div>

                                    <div style={{ height: "260px", width: "100%" }}>
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart data={data} margin={{ top: 15, right: 15, left: -20, bottom: 5 }}>
                                                <defs>
                                                    <linearGradient id="colorDons" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#BC372E" stopOpacity={0.2} />
                                                        <stop offset="95%" stopColor="#BC372E" stopOpacity={0.0} />
                                                    </linearGradient>
                                                </defs>

                                                <CartesianGrid stroke="#F3F4F6" vertical={false} strokeDasharray="4 4" />

                                                <XAxis
                                                    dataKey="mois"
                                                    tickLine={false}
                                                    axisLine={false}
                                                    stroke="#9CA3AF"
                                                    style={{ fontSize: '12px', fontWeight: '500' }}
                                                    dy={10}
                                                />

                                                <YAxis
                                                    tickLine={false}
                                                    axisLine={false}
                                                    stroke="#9CA3AF"
                                                    style={{ fontSize: '12px', fontWeight: '500' }}
                                                    dx={-5}
                                                />

                                                <Tooltip
                                                    contentStyle={{
                                                        borderRadius: '14px',
                                                        border: '1px solid rgba(0,0,0,0.04)',
                                                        boxShadow: '0 10px 30px rgba(0,0,0,0.06)',
                                                        padding: '12px 16px',
                                                        background: '#FFFFFF'
                                                    }}
                                                    itemStyle={{ color: '#111827', fontWeight: '600', fontSize: '13px' }}
                                                    labelStyle={{ color: '#9CA3AF', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', marginBottom: '4px', letterSpacing: '0.5px' }}
                                                />

                                                <Line type="monotone" dataKey="dons" stroke="none" fill="url(#colorDons)" activeDot={false} />
                                                <Line type="monotone" dataKey="dons" stroke="#BC372E" strokeWidth={3.5} dot={{ r: 5, fill: "#FFFFFF", stroke: "#BC372E", strokeWidth: 2.5 }} activeDot={{ r: 7, fill: "#BC372E", stroke: "#FFFFFF", strokeWidth: 3 }} />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                            </div>
                        </div>

                        {/* COLONNE CLASSEMENT DROITE */}
                        <div style={{
                            ...styles.rightColumn, ...styles.card, height: "fit-content", display: "flex",
                            flexDirection: "column", gap: "24px", boxSizing: "border-box", background: "rgba(255, 255, 255, 0.5)",
                            backdropFilter: "blur(20px)", border: "1px solid rgba(255, 255, 255, 0.7)",
                            boxShadow: "0 20px 40px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.02)", transform: "perspective(1000px) rotateX(1deg)"
                        }}>
                            <style>{`
                                @keyframes slideInRight {
                                    from { opacity: 0; transform: translateX(30px) scale(0.98); }
                                    to { opacity: 1; transform: translateX(0) scale(1); }
                                }
                                .leaderboard-3d-card {
                                    opacity: 0;
                                    animation: slideInRight 1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.02), 0 1px 2px rgba(0, 0, 0, 0.01);
                                    transition: all 1s cubic-bezier(0.16, 1, 0.3, 1);
                                }
                                .leaderboard-3d-card:hover {
                                    transform: translateY(-4px) scale(1.02) perspective(1000px) rotateX(2deg);
                                    box-shadow: 0 16px 32px rgba(0, 0, 0, 0.06), 0 2px 8px rgba(0, 0, 0, 0.02);
                                }
                                .podium-item {
                                    opacity: 0;
                                    animation: slideInRight 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                                    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.04);
                                    transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
                                }
                                .podium-item:hover {
                                    transform: translateY(-6px) perspective(1000px) rotateX(4deg);
                                    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08);
                                }
                            `}</style>

                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                <span style={{ color: "#BC372E", fontSize: "16px" }}>✦</span>
                                <h3 style={{ fontSize: "16px", fontWeight: "600", letterSpacing: "-0.3px", color: "#111827", margin: 0 }}>
                                    Classement Général
                                </h3>
                            </div>

                            {classement.length > 0 && (
                                <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: "10px", padding: "16px 0 8px 0", borderBottom: "1px solid rgba(0, 0, 0, 0.04)" }}>
                                    {classement[1] && (() => {
                                        const d = classement[1];
                                        const isMe = d.idUtilisateur === profil?.idUtilisateur;
                                        return (
                                            <div className="podium-item" style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", background: isMe ? "rgba(188,55,46,0.05)" : "#FFFFFF", padding: "12px 8px", borderRadius: "16px", border: "2px solid #C0C0C0", textAlign: "center" }}>
                                                <span style={{ fontSize: "10px", fontWeight: "800", color: "#7F8C8D", letterSpacing: "0.5px" }}>2ND</span>
                                                <div style={{ overflow: "hidden", width: "32px", height: "32px", borderRadius: "50%", background: "#4B5563", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: "600", margin: "6px 0" }}>
                                                    {d.photoProfile ? <img src={`http://localhost:8085${d.photoProfile}`} alt="Profil" style={{width: "100%", height: "100%", objectFit: "cover"}} /> : `${d.prenom[0].toUpperCase()}${d.nom[0].toUpperCase()}`}
                                                </div>
                                                <p style={{ fontSize: "11px", fontWeight: "600", margin: 0, width: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.prenom}</p>
                                                <p style={{ fontSize: "12px", fontWeight: "700", color: "#4B5563", margin: "4px 0 0 0" }}>{d.scoreReputation} <span style={{fontSize: "9px", fontWeight: "400"}}>pts</span></p>
                                            </div>
                                        );
                                    })()}

                                    {classement[0] && (() => {
                                        const d = classement[0];
                                        const isMe = d.idUtilisateur === profil?.idUtilisateur;
                                        return (
                                            <div className="podium-item" style={{ flex: 1.1, display: "flex", flexDirection: "column", alignItems: "center", background: isMe ? "rgba(188,55,46,0.07)" : "#FFFFFF", padding: "20px 8px 14px 8px", borderRadius: "18px", border: "2px solid #D4AF37", transform: "translateY(-10px)", textAlign: "center" }}>
                                                <span style={{ fontSize: "11px", fontWeight: "900", color: "#AA7C11", letterSpacing: "0.5px" }}>👑 TOP 1</span>
                                                <div style={{ overflow: "hidden", width: "38px", height: "38px", borderRadius: "50%", background: "#BC372E", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: "700", margin: "8px 0" }}>
                                                    {d.photoProfile ? <img src={`http://localhost:8085${d.photoProfile}`} alt="Profil" style={{width: "100%", height: "100%", objectFit: "cover"}} /> : `${d.prenom[0].toUpperCase()}${d.nom[0].toUpperCase()}`}
                                                </div>
                                                <p style={{ fontSize: "12px", fontWeight: "700", margin: 0, width: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.prenom}</p>
                                                <p style={{ fontSize: "14px", fontWeight: "800", color: "#BC372E", margin: "4px 0 0 0" }}>{d.scoreReputation} <span style={{fontSize: "10px", fontWeight: "400"}}>pts</span></p>
                                            </div>
                                        );
                                    })()}

                                    {classement[2] && (() => {
                                        const d = classement[2];
                                        const isMe = d.idUtilisateur === profil?.idUtilisateur;
                                        return (
                                            <div className="podium-item" style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", background: isMe ? "rgba(188,55,46,0.05)" : "#FFFFFF", padding: "10px 8px", borderRadius: "16px", border: "2px solid #CD7F32", textAlign: "center" }}>
                                                <span style={{ fontSize: "10px", fontWeight: "800", color: "#A0522D", letterSpacing: "0.5px" }}>3RD</span>
                                                <div style={{ overflow: "hidden", width: "30px", height: "30px", borderRadius: "50%", background: "#9CA3AF", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: "600", margin: "6px 0" }}>
                                                    {d.photoProfile ? <img src={`http://localhost:8085${d.photoProfile}`} alt="Profil" style={{width: "100%", height: "100%", objectFit: "cover"}} /> : `${d.prenom[0].toUpperCase()}${d.nom[0].toUpperCase()}`}
                                                </div>
                                                <p style={{ fontSize: "11px", fontWeight: "600", margin: 0, width: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.prenom}</p>
                                                <p style={{ fontSize: "12px", fontWeight: "700", color: "#CD7F32", margin: "4px 0 0 0" }}>{d.scoreReputation} <span style={{fontSize: "9px", fontWeight: "400"}}>pts</span></p>
                                            </div>
                                        );
                                    })()}
                                </div>
                            )}

                            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                {classement.slice(3).map((d, index) => {
                                    const isMe = d.idUtilisateur === profil?.idUtilisateur;
                                    const rank = index + 4;
                                    return (
                                        <div key={d.idUtilisateur} className="leaderboard-3d-card" style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 16px", borderRadius: "16px", background: isMe ? "rgba(188, 55, 46, 0.05)" : "#FFFFFF", border: isMe ? "1px solid rgba(188, 55, 46, 0.15)" : "1px solid rgba(0, 0, 0, 0.01)", animationDelay: `${index * 50 + 250}ms` }}>
                                            <span style={{ fontSize: "12px", fontWeight: "700", color: "#9CA3AF", width: "20px" }}>#{rank}</span>
                                            <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: isMe ? "#BC372E" : "#111827", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", fontSize: "11px", fontWeight: "600", flexShrink: 0 }}>
                                                {d.photoProfile ? <img src={`http://localhost:8085${d.photoProfile}`} alt="Profil" style={{width: "100%", height: "100%", objectFit: "cover"}} /> : `${d.prenom[0].toUpperCase()}${d.nom[0].toUpperCase()}`}
                                            </div>
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <p style={{ fontSize: "13px", fontWeight: isMe ? "600" : "500", color: "#111827", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                                    {d.prenom} {d.nom} {isMe && <span style={{ fontSize: "10px", color: "#BC372E", fontWeight: "normal" }}>(Vous)</span>}
                                                </p>
                                            </div>
                                            <div style={{ textAlign: "right", flexShrink: 0 }}>
                                                <span style={{ fontSize: "14px", fontWeight: "700", color: isMe ? "#BC372E" : "#111827" }}>
                                                    {d.scoreReputation} <span style={{ fontSize: "10px", fontWeight: "400", color: "#6B7280" }}>pts</span>
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* AUTRES ONGLETS (DONS, NOUVEAU, IMPACT, PROFIL) ET FOOTER RESTENT STRICTEMENT IDENTIQUES */}
            {activeTab === "dons" && (
                <DonsList token={getAuthToken()} profil={profil} />
            )}

            {activeTab === "nouveau" && (
                <div style={styles.card}>
                    <h3 style={{fontSize: "20px", fontWeight: "600", marginBottom: "24px"}}>🍎 Publier un don</h3>

                    <div style={{display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "16px"}}>

                        {/* TYPE ALIMENT */}
                        <div>
                            <p style={{fontSize: "12px", color: "#9CA3AF", fontWeight: "600", margin: "0 0 6px 0", textTransform: "uppercase"}}>Type d'aliment *</p>
                            <select
                                value={newDon.typeAliment}
                                onChange={(e) => setNewDon(prev => ({...prev, typeAliment: e.target.value}))}
                                style={{width: "100%", padding: "12px 16px", borderRadius: "12px", border: "1px solid #E5E7EB", fontSize: "14px", outline: "none", background: "#F9FAFB", boxSizing: "border-box"}}
                            >
                                <option value="">Sélectionner...</option>
                                <option value="Fruits">Fruits</option>
                                <option value="Legumes">Légumes</option>
                                <option value="Produits_letiers">Produits laitiers</option>
                                <option value="Viandes">Viandes</option>
                                <option value="Autres">Autres</option>
                            </select>
                        </div>

                        {/* ETAT ALIMENT */}
                        <div>
                            <p style={{fontSize: "12px", color: "#9CA3AF", fontWeight: "600", margin: "0 0 6px 0", textTransform: "uppercase"}}>État de l'aliment *</p>
                            <input
                                placeholder="Ex: Frais, Emballé, Congelé..."
                                value={newDon.etatAliment}
                                onChange={(e) => setNewDon(prev => ({...prev, etatAliment: e.target.value}))}
                                style={{width: "100%", padding: "12px 16px", borderRadius: "12px", border: "1px solid #E5E7EB", fontSize: "14px", outline: "none", background: "#F9FAFB", boxSizing: "border-box"}}
                            />
                        </div>

                        {/* QUANTITE */}
                        <div>
                            <p style={{fontSize: "12px", color: "#9CA3AF", fontWeight: "600", margin: "0 0 6px 0", textTransform: "uppercase"}}>Quantité *</p>
                            <input
                                type="number" min="0.1" step="0.1"
                                placeholder="Ex: 5"
                                value={newDon.quantite}
                                onChange={(e) => setNewDon(prev => ({...prev, quantite: e.target.value}))}
                                style={{width: "100%", padding: "12px 16px", borderRadius: "12px", border: "1px solid #E5E7EB", fontSize: "14px", outline: "none", background: "#F9FAFB", boxSizing: "border-box"}}
                            />
                        </div>

                        {/* UNITE */}
                        <div>
                            <p style={{fontSize: "12px", color: "#9CA3AF", fontWeight: "600", margin: "0 0 6px 0", textTransform: "uppercase"}}>Unité *</p>
                            <select
                                value={newDon.unite}
                                onChange={(e) => setNewDon(prev => ({...prev, unite: e.target.value}))}
                                style={{width: "100%", padding: "12px 16px", borderRadius: "12px", border: "1px solid #E5E7EB", fontSize: "14px", outline: "none", background: "#F9FAFB", boxSizing: "border-box"}}
                            >
                                <option value="">Sélectionner...</option>
                                <option value="Kg">Kg</option>
                                <option value="L">Litre</option>
                                <option value="Panier">Panier</option>
                                <option value="Box">Box</option>
                                <option value="Sachet">Sachet</option>
                                <option value="Unite">Unité</option>
                            </select>
                        </div>

                        {/* DATE PEREMPTION */}
                        <div>
                            <p style={{fontSize: "12px", color: "#9CA3AF", fontWeight: "600", margin: "0 0 6px 0", textTransform: "uppercase"}}>Date de péremption *</p>
                            <input
                                type="date"
                                value={newDon.datePeremption}
                                min={new Date().toISOString().split("T")[0]}
                                onChange={(e) => setNewDon(prev => ({...prev, datePeremption: e.target.value}))}
                                style={{width: "100%", padding: "12px 16px", borderRadius: "12px", border: "1px solid #E5E7EB", fontSize: "14px", outline: "none", background: "#F9FAFB", boxSizing: "border-box"}}
                            />
                        </div>

                        {/* LOCALISATION */}
                        <div>
                            <p style={{fontSize: "12px", color: "#9CA3AF", fontWeight: "600", margin: "0 0 6px 0", textTransform: "uppercase"}}>Localisation *</p>
                            <input
                                placeholder="Ex: Casablanca, Maarif"
                                value={newDon.localisation}
                                onChange={(e) => setNewDon(prev => ({...prev, localisation: e.target.value}))}
                                style={{width: "100%", padding: "12px 16px", borderRadius: "12px", border: "1px solid #E5E7EB", fontSize: "14px", outline: "none", background: "#F9FAFB", boxSizing: "border-box"}}
                            />
                        </div>

                        {/* DESCRIPTION - pleine largeur */}
                        <div style={{gridColumn: "span 2"}}>
                            <p style={{fontSize: "12px", color: "#9CA3AF", fontWeight: "600", margin: "0 0 6px 0", textTransform: "uppercase"}}>Description</p>
                            <textarea
                                placeholder="Décrivez votre don..."
                                value={newDon.description}
                                onChange={(e) => setNewDon(prev => ({...prev, description: e.target.value}))}
                                rows={3}
                                style={{width: "100%", padding: "12px 16px", borderRadius: "12px", border: "1px solid #E5E7EB", fontSize: "14px", outline: "none", background: "#F9FAFB", resize: "vertical", boxSizing: "border-box"}}
                            />
                        </div>

                        {/* URL PHOTO 1 */}
                        <div style={{gridColumn: "span 2"}}>
                            <p style={{fontSize: "12px", color: "#9CA3AF", fontWeight: "600", margin: "0 0 6px 0", textTransform: "uppercase"}}>URL Photo *</p>
                            <input
                                placeholder="https://..."
                                value={newDon.urlPhoto1}
                                onChange={(e) => setNewDon(prev => ({...prev, urlPhoto1: e.target.value}))}
                                style={{width: "100%", padding: "12px 16px", borderRadius: "12px", border: "1px solid #E5E7EB", fontSize: "14px", outline: "none", background: "#F9FAFB", boxSizing: "border-box"}}
                            />
                        </div>

                    </div>

                    {/* MESSAGE ERREUR/SUCCÈS */}
                    {msgDon && (
                        <p style={{
                            marginTop: "16px", padding: "12px 16px", borderRadius: "12px", fontSize: "14px",
                            background: msgDon.includes("succès") ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)",
                            color: msgDon.includes("succès") ? "#10B981" : "#EF4444"
                        }}>{msgDon}</p>
                    )}

                    {/* BOUTON PUBLIER */}
                    <button
                        onClick={() => {
                            if (!newDon.typeAliment || !newDon.quantite || !newDon.unite || !newDon.datePeremption || !newDon.localisation || !newDon.urlPhoto1) {
                                setMsgDon("Veuillez remplir tous les champs obligatoires *");
                                return;
                            }
                            const token = getAuthToken();
                            axios.post("http://localhost:8085/api/don", {
                                typeAliment: newDon.typeAliment,
                                quantite: parseFloat(newDon.quantite),
                                unite: newDon.unite,
                                datePeremption: newDon.datePeremption,
                                localisation: newDon.localisation,
                                latitude: 0.0,
                                longitude: 0.0,
                                description: newDon.description,
                                etatAliment: newDon.etatAliment,
                                urlPhoto1: newDon.urlPhoto1
                            }, {
                                headers: { Authorization: `Bearer ${token}` }
                            })
                            .then(() => {
                                setMsgDon("Don publié avec succès ✅");
                                setNewDon({ typeAliment: "", quantite: "", unite: "", datePeremption: "", localisation: "", description: "", etatAliment: "", urlPhoto1: "" });
                                setProfil(prev => ({...prev, totalDons: prev.totalDons + 1, donsEnAttente: prev.donsEnAttente + 1}));
                                setTimeout(() => setMsgDon(""), 3000);
                            })
                            .catch(err => {
                                setMsgDon(err.response?.data || "Erreur lors de la publication");
                            });
                        }}
                        style={{
                            marginTop: "20px", width: "100%",
                            background: "#BC372E", color: "#fff",
                            border: "none", padding: "14px",
                            borderRadius: "12px", fontSize: "15px",
                            fontWeight: "600", cursor: "pointer"
                        }}
                    >
                        Publier le don
                    </button>
                </div>
            )}

            {activeTab === "impact" && (
                <div style={styles.impactPage}>
                    <style>{`
                        @keyframes impactRise {
                            from { opacity: 0; transform: translateY(18px) scale(.98); }
                            to { opacity: 1; transform: translateY(0) scale(1); }
                        }
                        @keyframes impactPulse {
                            0%, 100% { transform: scale(1); box-shadow: 0 18px 36px -24px rgba(188,55,46,.7); }
                            50% { transform: scale(1.03); box-shadow: 0 24px 54px -24px rgba(188,55,46,.85); }
                        }
                        .impact-card {
                            animation: impactRise .65s cubic-bezier(.16,1,.3,1) both;
                            transition: transform .28s ease, box-shadow .28s ease, border-color .28s ease;
                        }
                        .impact-card:hover {
                            transform: translateY(-6px);
                            box-shadow: 0 24px 60px -34px rgba(0,0,0,.28);
                            border-color: rgba(188,55,46,.22);
                        }
                    `}</style>

                    <section style={styles.impactHero} className="impact-card">
                        <div>
                            <div style={styles.impactEyebrow}>Impact donateur</div>
                            <h2 style={styles.impactTitle}>Bonjour {profil.prenom}, voici la trace concrete de votre generosite.</h2>
                            <p style={styles.impactSubtitle}>
                                Chaque don valide renforce la chaine Food Bridge : moins de gaspillage, plus de repas utiles,
                                et une solidarite visible pour les associations.
                            </p>
                        </div>
                        <div style={styles.impactScore}>
                            <div style={styles.impactScoreValue}>{scoreReputation}</div>
                            <div style={styles.impactScoreLabel}>{niveau.emoji} Niveau {niveau.label}</div>
                        </div>
                    </section>

                    <section style={styles.impactStatsGrid}>
                        {[
                            { label: "Total des dons", value: totalDons, color: "#BC372E", hint: "dons declares" },
                            { label: "Dons valides", value: donsValides, color: "#10B981", hint: `${validationRate}% de validation` },
                            { label: "En attente", value: donsEnAttente, color: "#F59E0B", hint: "a verifier par l'admin" },
                            { label: "Distribues", value: donsDistribues, color: "#3B82F6", hint: `${distributionRate}% deja distribues` },
                        ].map((item, index) => (
                            <div key={item.label} style={{ ...styles.impactStatCard, animationDelay: `${index * 90}ms` }} className="impact-card">
                                <div style={{ ...styles.impactStatIcon, background: item.color }} />
                                <div style={styles.impactStatValue}>{item.value}</div>
                                <div style={styles.impactStatLabel}>{item.label}</div>
                                <div style={styles.impactStatHint}>{item.hint}</div>
                            </div>
                        ))}
                    </section>

                    <section style={styles.impactGrid}>
                        <div style={styles.impactPanel} className="impact-card">
                            <div style={styles.impactPanelHead}>
                                <div>
                                    <h3 style={styles.impactPanelTitle}>Progression solidaire</h3>
                                    <p style={styles.impactPanelSub}>Statut des dons depuis votre inscription.</p>
                                </div>
                                <span style={styles.impactBadge}>Score {scoreReputation} pts</span>
                            </div>

                            {[
                                { label: "Validation admin", value: validationRate, color: "#10B981" },
                                { label: "Distribution terrain", value: distributionRate, color: "#3B82F6" },
                                { label: "Dons en traitement", value: totalDons > 0 ? Math.round((donsEnAttente / totalDons) * 100) : 0, color: "#F59E0B" },
                            ].map(row => (
                                <div key={row.label} style={styles.impactProgressRow}>
                                    <div style={styles.impactProgressTop}>
                                        <span>{row.label}</span>
                                        <strong>{row.value}%</strong>
                                    </div>
                                    <div style={styles.impactProgressTrack}>
                                        <div style={{ ...styles.impactProgressFill, width: `${row.value}%`, background: row.color }} />
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div style={styles.impactPanel} className="impact-card">
                            <div style={styles.impactPanelHead}>
                                <div>
                                    <h3 style={styles.impactPanelTitle}>Evolution de vos dons</h3>
                                    <p style={styles.impactPanelSub}>Vue indicative sur les 6 derniers mois.</p>
                                </div>
                                <span style={styles.impactBadge}>6 mois</span>
                            </div>
                            <div style={{ height: 260 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={data} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
                                        <CartesianGrid stroke="#F1E8DE" vertical={false} strokeDasharray="4 4" />
                                        <XAxis dataKey="mois" tickLine={false} axisLine={false} stroke="#9CA3AF" />
                                        <YAxis tickLine={false} axisLine={false} stroke="#9CA3AF" />
                                        <Tooltip
                                            contentStyle={{
                                                borderRadius: "14px",
                                                border: "1px solid rgba(188,55,46,.12)",
                                                boxShadow: "0 18px 34px rgba(0,0,0,.08)",
                                                background: "#fff"
                                            }}
                                        />
                                        <Line type="monotone" dataKey="dons" stroke="#BC372E" strokeWidth={4} dot={{ r: 5, fill: "#fff", stroke: "#BC372E", strokeWidth: 2 }} activeDot={{ r: 8, fill: "#BC372E", stroke: "#fff", strokeWidth: 3 }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </section>
                </div>
            )}

            {activeTab === "profil" && (
                <div style={{ display: "flex", justifyContent: "center", alignItems: "stretch", gap: "32px", minHeight: "70vh", padding: "40px 20px", boxSizing: "border-box" }}>
                    {/* PANNEAU GAUCHE : BADGE */}
                    <div style={{ width: "400px", padding: "32px 24px", borderRadius: "24px", background: "linear-gradient(135deg, #FFFFFF 0%, #F3F4F6 100%)", boxShadow: "0px 1px 2px rgba(0, 0, 0, 0.05), 0px 4px 16px rgba(0, 0, 0, 0.08), 0px 24px 48px rgba(188, 55, 46, 0.06), inset 0px 2px 0px rgba(255, 255, 255, 0.8), inset 0px -4px 8px rgba(0, 0, 0, 0.03)", border: "1px solid rgba(255, 255, 255, 0.7)", textAlign: "center", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                        <div>
                            <div style={{ width: "60px", height: "6px", background: "#E5E7EB", borderRadius: "3px", margin: "-16px auto 20px auto", boxShadow: "inset 0px 1px 2px rgba(0,0,0,0.1)" }} />
                            <h3 style={{ fontSize: "18px", fontWeight: "800", marginBottom: "24px", color: "#BC372E", letterSpacing: "1px", textTransform: "uppercase" }}>Badge Membre</h3>
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "24px" }}>
                                <div style={{ width: "100px", height: "100px", borderRadius: "50%", background: "linear-gradient(135deg, #BC372E 0%, #8A1F18 100%)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "32px", fontWeight: "700", overflow: "hidden", boxShadow: "0px 8px 16px rgba(188, 55, 46, 0.25), inset 0px 4px 4px rgba(255,255,255,0.2)", border: "4px solid #FFFFFF", marginBottom: "16px" }}>
                                    {profil.photoProfile ? <img src={`http://localhost:8085${profil.photoProfile}`} alt="Profil" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : `${profil.prenom[0]}${profil.nom[0]}`}
                                </div>
                                <div>
                                    <p style={{ fontSize: "22px", fontWeight: "800", margin: "0 0 4px 0", color: "#111827" }}>{profil.prenom} {profil.nom}</p>
                                    <p style={{ fontSize: "13px", color: "#6B7280", margin: "0 0 12px 0", fontWeight: "500" }}>{profil.email}</p>
                                    <span style={{ background: "linear-gradient(135deg, #BC372E 0%, #A32A22 100%)", color: "#FFFFFF", padding: "6px 16px", borderRadius: "9999px", fontSize: "12px", fontWeight: "700", boxShadow: "0px 4px 12px rgba(188, 55, 46, 0.2)" }}>
                                        {getNiveau(profil.scoreReputation).emoji} {getNiveau(profil.scoreReputation).label} — {profil.scoreReputation} pts
                                    </span>
                                </div>
                            </div>
                            <div
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={(e) => {
                                    e.preventDefault();
                                    const file = e.dataTransfer.files[0];
                                    if (file && file.type.startsWith("image/")) {
                                        const formData = new FormData();
                                        formData.append("photo", file);
                                        const token = getAuthToken();
                                        axios.post("http://localhost:8085/api/utilisateur/upload-photo", formData, { headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" } })
                                        .then(res => setProfil(prev => ({ ...prev, photoProfile: res.data.photoProfile })))
                                        .catch(() => alert("Erreur lors de l'upload"));
                                    }
                                }}
                                style={{ border: "2px dashed rgba(188,55,46,0.2)", borderRadius: "14px", padding: "10px", textAlign: "center", cursor: "pointer", background: "rgba(188,55,46,0.01)", marginBottom: "20px" }}
                            >
                                <p style={{ fontSize: "12px", fontWeight: "600", color: "#BC372E", margin: 0 }}>📸 Glissez une nouvelle photo pour la mettre à jour</p>
                            </div>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", textAlign: "left" }}>
                                {[
                                    { label: "Prénom", value: profil.prenom, fullWidth: false },
                                    { label: "Nom", value: profil.nom, fullWidth: false },
                                    { label: "Téléphone", value: profil.telephone, fullWidth: false },
                                    { label: "Type", value: profil.typeDonateur, fullWidth: false },
                                    { label: "Ville", value: profil.ville, fullWidth: true },
                                    { label: "Adresse", value: profil.adresse, fullWidth: true },
                                    { label: "Membre depuis", value: new Date(profil.dateInscription).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }), fullWidth: true }
                                ].map(({ label, value, fullWidth }) => (
                                    <div key={label} style={{ padding: "10px 12px", background: "#FFFFFF", borderRadius: "12px", border: "1px solid #E5E7EB", boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.01)", gridColumn: fullWidth ? "span 2" : "span 1" }}>
                                        <p style={{ fontSize: "9px", color: "#9CA3AF", fontWeight: "700", margin: "0 0 2px 0", textTransform: "uppercase", letterSpacing: "0.5px" }}>{label}</p>
                                        <p style={{ fontSize: "13px", fontWeight: "600", color: "#111827", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{value || "—"}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* PANNEAU DROIT : FORMULAIRE */}
                    <div style={{ width: "480px", padding: "32px 24px", borderRadius: "24px", background: "linear-gradient(135deg, #FFFFFF 0%, #F3F4F6 100%)", boxShadow: "0px 1px 2px rgba(0, 0, 0, 0.05), 0px 4px 16px rgba(0, 0, 0, 0.08), 0px 24px 48px rgba(0, 0, 0, 0.05), inset 0px 2px 0px rgba(255, 255, 255, 0.8), inset 0px -4px 8px rgba(0, 0, 0, 0.03)", border: "1px solid rgba(255, 255, 255, 0.7)", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                            <div style={{ textAlign: "left" }}>
                                <h3 style={{ fontSize: "18px", fontWeight: "800", margin: "0 0 4px 0", color: "#111827", letterSpacing: "0.5px", textTransform: "uppercase" }}>Modifier les informations</h3>
                                <p style={{ fontSize: "13px", color: "#6B7280", margin: 0 }}>Mettez à jour vos données personnelles et votre mot de passe</p>
                            </div>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                                {[
                                    { label: "Prénom", key: "prenom", fullWidth: false },
                                    { label: "Nom", key: "nom", fullWidth: false },
                                    { label: "Téléphone", key: "telephone", fullWidth: false },
                                    { label: "Ville", key: "ville", fullWidth: false },
                                    { label: "Adresse", key: "adresse", fullWidth: true },
                                    { label: "Code postal", key: "codePostal", fullWidth: true }
                                ].map(({ label, key, fullWidth }) => (
                                    <div key={key} style={{ gridColumn: fullWidth ? "span 2" : "span 1" }}>
                                        <p style={{ fontSize: "10px", color: "#6B7280", fontWeight: "700", margin: "0 0 6px 4px", textTransform: "uppercase", letterSpacing: "0.5px" }}>{label}</p>
                                        <input value={formProfil[key] || ""} onChange={(e) => setFormProfil(prev => ({ ...prev, [key]: e.target.value }))} onFocus={() => { if (Object.keys(formProfil).length === 0) { setFormProfil({ nom: profil.nom, prenom: profil.prenom, telephone: profil.telephone, adresse: profil.adresse, codePostal: profil.codePostal || "", ville: profil.ville }); } }} style={{ width: "100%", padding: "12px 14px", borderRadius: "12px", border: "1px solid #E5E7EB", fontSize: "14px", fontWeight: "500", outline: "none", boxSizing: "border-box", background: "#FFFFFF", color: "#111827", transition: "all 0.2s", boxShadow: "inset 0px 2px 4px rgba(0, 0, 0, 0.03), 0px 1px 2px rgba(0, 0, 0, 0.02)" }} />
                                    </div>
                                ))}
                            </div>
                            <div style={{ padding: "16px", background: "rgba(17, 24, 39, 0.02)", borderRadius: "16px", border: "1px solid #E5E7EB", boxShadow: "inset 0px 2px 4px rgba(0,0,0,0.02)" }}>
                                <p style={{ fontSize: "12px", fontWeight: "700", color: "#111827", margin: "0 0 12px 0", textTransform: "uppercase", letterSpacing: "0.5px" }}>Sécurité <span style={{ color: "#9CA3AF", fontWeight: "500", textTransform: "none" }}>(Optionnel)</span></p>
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                                    <div>
                                        <p style={{ fontSize: "10px", color: "#6B7280", fontWeight: "600", margin: "0 0 4px 2px" }}>Ancien mot de passe</p>
                                        <input type="password" value={ancienMotDePasse} onChange={(e) => setAncienMotDePasse(e.target.value)} style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1px solid #E5E7EB", fontSize: "13px", outline: "none", boxSizing: "border-box", background: "#FFFFFF", boxShadow: "inset 0px 1px 3px rgba(0,0,0,0.02)" }} />
                                    </div>
                                    <div>
                                        <p style={{ fontSize: "10px", color: "#6B7280", fontWeight: "600", margin: "0 0 4px 2px" }}>Nouveau mot de passe</p>
                                        <input type="password" value={nouveauMotDePasse} onChange={(e) => setNouveauMotDePasse(e.target.value)} style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1px solid #E5E7EB", fontSize: "13px", outline: "none", boxSizing: "border-box", background: "#FFFFFF", boxShadow: "inset 0px 1px 3px rgba(0,0,0,0.02)" }} />
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div style={{ marginTop: "20px" }}>
                            {msgProfil && <p style={{ padding: "12px 14px", borderRadius: "12px", fontSize: "13px", fontWeight: "600", marginBottom: "12px", textAlign: "center", background: msgProfil.includes("succès") ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)", color: msgProfil.includes("succès") ? "#10B981" : "#EF4444", boxShadow: "0px 2px 4px rgba(0,0,0,0.02)" }}>{msgProfil}</p>}
                            <button onClick={() => { const token = getAuthToken(); const body = { ...formProfil }; if (nouveauMotDePasse) { body.ancienMotDePasse = ancienMotDePasse; body.nouveauMotDePasse = nouveauMotDePasse; } axios.put("http://localhost:8085/api/utilisateur/me", body, { headers: { Authorization: `Bearer ${token}` } }).then(() => { setProfil(prev => ({ ...prev, ...formProfil })); setAncienMotDePasse(""); setNouveauMotDePasse(""); setMsgProfil("Profil mis à jour avec succès ✅"); setTimeout(() => setMsgProfil(""), 3000); }).catch(err => setMsgProfil(err.response?.data || "Erreur lors de la mise à jour")); }} style={{ background: "linear-gradient(135deg, #BC372E 0%, #A32A22 100%)", color: "#fff", border: "none", padding: "14px", borderRadius: "12px", fontSize: "14px", fontWeight: "700", cursor: "pointer", width: "100%", textTransform: "uppercase", letterSpacing: "0.5px", boxShadow: "0px 4px 12px rgba(188, 55, 46, 0.3), inset 0px 2px 0px rgba(255,255,255,0.2)", transition: "transform 0.2s" }} onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-2px)"} onMouseLeave={(e) => e.currentTarget.style.transform = "none"}>Enregistrer les modifications</button>
                        </div>
                    </div>
                </div>
            )}

            {/* FOOTER */}
            <AppFooter fullBleed />
            <footer style={{ display: 'none' }} aria-hidden="true">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '40px', maxWidth: '1200px', margin: '0 auto 48px' }}>
                    <div>
                        <div style={{ fontFamily: "'Mrs Saint Delafield', cursive", fontSize: '40px', marginBottom: '12px' }}>Food Bridge</div>
                        <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.75)', lineHeight: 1.6 }}>Le pont entre générosité et dignité. Connecter donateurs, associations, livreurs et bénéficiaires pour lutter contre le gaspillage alimentaire.</p>
                    </div>
                    <div>
                        <h4 style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '1px', marginBottom: '16px' }}>NAVIGATION</h4>
                        {['Accueil', 'Qui sommes-nous', 'Workflow', 'Sponsors'].map(link => (
                            <div key={link} style={{ marginBottom: '10px' }}><a href="#" style={{ color: 'rgba(255,255,255,0.75)', fontSize: '13px', textDecoration: 'none' }}>{link}</a></div>
                        ))}
                    </div>
                    <div>
                        <h4 style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '1px', marginBottom: '16px' }}>CONTACT</h4>
                        <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.75)', marginBottom: '10px' }}>achraf.ouazzane00@gmail.com</div>
                        <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.75)', marginBottom: '10px' }}>+212 615 914 461</div>
                        <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.75)' }}>Rabat, Maroc</div>
                    </div>
                    <div>
                        <h4 style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '1px', marginBottom: '16px' }}>PROJET</h4>
                        <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.75)', marginBottom: '10px' }}>Projet de Fin d'Études</div>
                        <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.75)' }}>EMSI Rabat — 2025/2026</div>
                    </div>
                </div>
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '24px', textAlign: 'center' }}>
                    <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>© 2026 Food Bridge — Tous droits réservés. Développé par Achraf Ouazzane et Zineb Younsi.</p>
                </div>
            </footer>
        </div>
    );
}
