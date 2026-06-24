/* eslint-disable react-hooks/set-state-in-effect */
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell, Building2, CheckCircle2, ChevronLeft, ChevronRight, Clock, Eye,
  HeartHandshake, LayoutDashboard, LogOut, MapPin, Package, Phone, Save,
  Search, ShieldCheck, SlidersHorizontal, User, Users, X, XCircle
} from "lucide-react";
import api from "../api/axios";
import { clearAuthToken, decodeJwtPayload } from "../api/authToken";
import AppFooter from "../components/AppFooter";

const C = {
  red: "#BC372E",
  redDeep: "#8E1F1B",
  beige: "#F5EDE0",
  beigeDeep: "#E8DAC2",
  cream: "#FBF7F0",
  white: "#FFFFFF",
  black: "#0E0E10",
  ink: "#1C1C1F",
  muted: "#6B6B72",
  line: "rgba(14,14,16,0.08)",
  green: "#3E8E5A",
  amber: "#D89B2A",
  blue: "#3B6FB3",
};

const NAV = [
  { id: "dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { id: "associations", label: "Associations", icon: Building2 },
  { id: "aides", label: "Mes aides", icon: HeartHandshake },
  { id: "profil", label: "Mon profil", icon: User },
];

const decodeToken = () => {
  return decodeJwtPayload() || {};
};

const getUserId = (profile) => profile?.idUtilisateur || profile?.id || decodeToken()?.idUtilisateur || decodeToken()?.id;
const fullName = (profile) => [profile?.prenom, profile?.nom].filter(Boolean).join(" ") || "Beneficiaire";
const aideId = (a) => a.idAide || a.id || "-";
const statusOf = (a) => a.statut || "PREPAREE";
const linesOf = (a) => a.lignes || a.lignesAide || [];
const isDelivered = (s) => s === "LIVREE";
const isActive = (s) => ["PREPAREE", "EN_LIVRAISON"].includes(s);
const matchSearch = (item, query) => !query || JSON.stringify(item ?? {}).toLowerCase().includes(query.toLowerCase());

const situationMessages = {
  SANS_ABRI: "Vos aides prioritaires et les associations proches sont centralisees ici.",
  FAIBLE_REVENU: "Suivez vos aides alimentaires, vos demandes et les associations qui peuvent vous accompagner.",
  REFUGIE: "Votre espace simplifie le suivi des aides et les contacts avec les associations.",
  AUTRE: "Bienvenue dans votre espace Food Bridge, pense pour suivre les aides avec clarte.",
};

export default function BeneficiaireDashboard() {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [active, setActive] = useState("dashboard");
  const [profile, setProfile] = useState(null);
  const [aides, setAides] = useState([]);
  const [associations, setAssociations] = useState([]);
  const [selectedAide, setSelectedAide] = useState(null);
  const [form, setForm] = useState({ nom: "", prenom: "", telephone: "", adresse: "", ville: "" });
  const [ancienMotDePasse, setAncienMotDePasse] = useState("");
  const [nouveauMotDePasse, setNouveauMotDePasse] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    aideSearch: "",
    aideStatus: "all",
    associationSearch: "",
    associationFilter: "all",
  });

  const updateFilter = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const me = await api.get("/utilisateur/me");
      const currentProfile = me.data;
      const idBeneficiaire = getUserId(currentProfile);
      setProfile(currentProfile);
      setForm({
        nom: currentProfile.nom || "",
        prenom: currentProfile.prenom || "",
        telephone: currentProfile.telephone || "",
        adresse: currentProfile.adresse || "",
        ville: currentProfile.ville || "",
      });

      if (!idBeneficiaire) throw new Error("Identifiant beneficiaire introuvable");
      const [aidesRes, associationsRes] = await Promise.allSettled([
        api.get(`/aides/mes-aides/${idBeneficiaire}`),
        api.get("/beneficiaires/associations"),
      ]);
      setAides(aidesRes.status === "fulfilled" && Array.isArray(aidesRes.value.data) ? aidesRes.value.data : []);
      setAssociations(associationsRes.status === "fulfilled" && Array.isArray(associationsRes.value.data) ? associationsRes.value.data : []);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data || err.message || "Impossible de charger le tableau de bord beneficiaire");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const id = "fb-beneficiaire-fonts";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/css2?family=Mrs+Saint+Delafield&family=Poppins:wght@300;400;500;600;700;800&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  const stats = useMemo(() => {
    const activeAides = aides.filter((a) => isActive(statusOf(a))).length;
    const delivered = aides.filter((a) => isDelivered(statusOf(a))).length;
    const products = aides.reduce((sum, aide) => sum + linesOf(aide).length, 0);
    const linked = associations.filter((a) => a.beneficiaireInscrit).length;
    return { total: aides.length, active: activeAides, delivered, products, linked };
  }, [aides, associations]);

  const filteredAides = useMemo(() => aides.filter((aide) => {
    const status = statusOf(aide);
    const byStatus = filters.aideStatus === "all" || status === filters.aideStatus;
    return byStatus && matchSearch(aide, filters.aideSearch);
  }), [aides, filters.aideSearch, filters.aideStatus]);

  const filteredAssociations = useMemo(() => associations.filter((association) => {
    const byStatus = filters.associationFilter === "all"
      || (filters.associationFilter === "linked" && association.beneficiaireInscrit)
      || (filters.associationFilter === "available" && !association.beneficiaireInscrit);
    return byStatus && matchSearch(association, filters.associationSearch);
  }), [associations, filters.associationFilter, filters.associationSearch]);

  const openDetail = async (aide) => {
    try {
      const res = await api.get(`/aides/${aideId(aide)}`);
      setSelectedAide(res.data);
    } catch {
      setSelectedAide(aide);
    }
  };

  const declarerAideRecue = async (aide) => {
    try {
      setError("");
      await api.put(`/aides/${aideId(aide)}/recu`);
      setMessage("Reception de l'aide confirmee");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data || "Impossible de confirmer la reception");
    }
  };

  const saveProfile = async () => {
    try {
      setSaving(true);
      const body = { ...form };
      if (nouveauMotDePasse) {
        body.ancienMotDePasse = ancienMotDePasse;
        body.nouveauMotDePasse = nouveauMotDePasse;
      }
      await api.put("/utilisateur/me", body);
      setProfile((prev) => ({ ...prev, ...form }));
      setAncienMotDePasse("");
      setNouveauMotDePasse("");
      setMessage("Profil mis a jour avec succes");
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data || "Erreur lors de la mise a jour du profil");
    } finally {
      setSaving(false);
    }
  };

  const demanderAssociation = async (association) => {
    try {
      setError("");
      await api.post(`/beneficiaires/associations/${association.idAssociation}/demander`);
      setMessage("Demande envoyee a l'association");
      await loadData();
      setActive("aides");
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data || "Impossible d'envoyer la demande");
    }
  };

  const logout = () => {
    clearAuthToken();
    navigate("/");
  };

  const sidebarW = collapsed ? 78 : 248;

  return (
    <div style={S.page}>
      <aside style={{ ...S.sidebar, width: sidebarW }}>
        <div style={S.brandLine}>
          <div style={S.brandText}>Food Bridge</div>
        </div>
        <nav style={S.nav}>
          {NAV.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setActive(id)} style={{ ...S.navBtn, ...(active === id ? S.navBtnActive : {}), justifyContent: collapsed ? "center" : "flex-start" }} title={collapsed ? label : ""}>
              <Icon size={19} />
              {!collapsed && <span>{label}</span>}
              {!collapsed && id === "aides" && stats.active > 0 && <span style={S.navBadge}>{stats.active}</span>}
            </button>
          ))}
        </nav>
        <button style={S.collapseBtn} onClick={() => setCollapsed((v) => !v)}>
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </aside>

      <main style={{ ...S.main, marginLeft: sidebarW }}>
        <header style={S.topbar}>
          <div>
            <div style={S.kicker}>Espace beneficiaire</div>
            <h1 style={S.title}>{activeTitle(active)}</h1>
          </div>
          <div style={S.topActions}>
            <button style={S.profilePill} onClick={() => setActive("profil")} title="Ouvrir mon profil">
              <span style={S.miniAvatar}>{initials(profile)}</span>
              <span>{fullName(profile)}</span>
            </button>
            <span style={typePill(profile?.typeBeneficiaire)}><Users size={14} /> {profile?.typeBeneficiaire || "BENEFICIAIRE"}</span>
            <button style={S.iconBtn} title="Notifications"><Bell size={18} /></button>
            <button style={S.logoutBtn} onClick={logout}><LogOut size={16} /> Deconnexion</button>
          </div>
        </header>

        {(message || error) && (
          <div style={{ ...S.alert, ...(error ? S.alertError : S.alertOk) }}>
            {error ? <XCircle size={18} /> : <CheckCircle2 size={18} />}
            <span>{error || message}</span>
            <button style={S.alertClose} onClick={() => { setError(""); setMessage(""); }}>x</button>
          </div>
        )}

        {loading ? (
          <StateBox label="Chargement du tableau de bord beneficiaire..." />
        ) : (
          <>
            {active === "dashboard" && (
              <DashboardTab
                stats={stats}
                aides={aides}
                associations={associations}
                profile={profile}
                onDetail={openDetail}
                onReceived={declarerAideRecue}
                onNavigate={setActive}
              />
            )}
            {active === "associations" && (
              <AssociationsTab
                associations={filteredAssociations}
                filters={filters}
                updateFilter={updateFilter}
                onRequest={demanderAssociation}
              />
            )}
            {active === "aides" && (
              <AidesTab
                aides={filteredAides}
                filters={filters}
                updateFilter={updateFilter}
                onDetail={openDetail}
                onReceived={declarerAideRecue}
              />
            )}
            {active === "profil" && (
              <ProfileTab
                profile={profile}
                form={form}
                setForm={setForm}
                ancienMotDePasse={ancienMotDePasse}
                setAncienMotDePasse={setAncienMotDePasse}
                nouveauMotDePasse={nouveauMotDePasse}
                setNouveauMotDePasse={setNouveauMotDePasse}
                saving={saving}
                onSave={saveProfile}
              />
            )}
          </>
        )}
        <AppFooter style={{ margin: "24px -26px -26px", width: "calc(100% + 52px)" }} />
      </main>
      {selectedAide && <AideModal aide={selectedAide} onClose={() => setSelectedAide(null)} onReceived={declarerAideRecue} />}
    </div>
  );
}

function DashboardTab({ stats, aides, associations, profile, onDetail, onReceived, onNavigate }) {
  const recent = aides.slice(0, 4);
  const nextAide = aides.find((a) => statusOf(a) === "EN_LIVRAISON") || aides.find((a) => statusOf(a) === "PREPAREE");
  const linkedAssociations = associations.filter((a) => a.beneficiaireInscrit);
  const welcome = situationMessages[profile?.situationSociale] || situationMessages.AUTRE;

  return (
    <div style={S.stack}>
      <section style={S.hero}>
        <div style={S.heroText}>
          <div style={{ ...S.kicker, color: "rgba(255,255,255,.82)" }}>Accompagnement alimentaire</div>
          <h2 style={S.heroTitle}>Bonjour {fullName(profile)}</h2>
          <p style={S.heroCopy}>{welcome}</p>
          <div style={S.heroActions}>
            <button style={S.whiteBtn} onClick={() => onNavigate("associations")}><Building2 size={16} /> Voir associations</button>
            <button style={S.darkBtn} onClick={() => onNavigate("aides")}><HeartHandshake size={16} /> Mes aides</button>
          </div>
        </div>
        <div style={S.heroPanel}>
          <div style={S.panelLabel}>Prochaine etape</div>
          {nextAide ? (
            <>
              <strong>Aide #{aideId(nextAide)}</strong>
              <span style={statusPill(statusOf(nextAide))}>{formatStatus(statusOf(nextAide))}</span>
              <div style={S.mutedLight}>{linesOf(nextAide).length} produit(s) prevu(s)</div>
            </>
          ) : (
            <>
              <strong>Aucune aide active</strong>
              <div style={S.mutedLight}>Demandez a rejoindre une association pour etre accompagne.</div>
            </>
          )}
        </div>
      </section>

      <section style={S.statsGrid}>
        <StatCard icon={HeartHandshake} label="Total aides" value={stats.total} color={C.red} />
        <StatCard icon={Clock} label="Aides en cours" value={stats.active} color={C.blue} />
        <StatCard icon={CheckCircle2} label="Aides livrees" value={stats.delivered} color={C.green} />
        <StatCard icon={Package} label="Produits prevus" value={stats.products} color={C.amber} />
      </section>

      <section style={S.dashboardGrid}>
        <div style={S.card}>
          <CardHeader title="Aides recentes" subtitle="Suivi rapide des dernieres aides creees pour vous." />
          {recent.length === 0 ? <StateBox label="Aucune aide alimentaire pour le moment." compact /> : (
            <div style={S.recentList}>
              {recent.map((a) => (
                <AideRow key={aideId(a)} aide={a} onDetail={onDetail} onReceived={onReceived} compact />
              ))}
            </div>
          )}
        </div>
        <div style={S.card}>
          <CardHeader title="Associations rattachees" subtitle="Vos points de contact pour les prochaines aides." />
          {linkedAssociations.length === 0 ? <StateBox label="Aucune association rattachee pour le moment." compact /> : (
            <div style={S.recentList}>
              {linkedAssociations.slice(0, 4).map((association) => (
                <AssociationMini key={association.idAssociation} association={association} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function AidesTab({ aides, filters, updateFilter, onDetail, onReceived }) {
  return (
    <section style={S.card}>
      <CardHeader title="Mes aides alimentaires" subtitle="Recherchez, filtrez et confirmez la reception de vos aides." />
      <Tools
        search={filters.aideSearch}
        onSearch={(value) => updateFilter("aideSearch", value)}
        filter={filters.aideStatus}
        onFilter={(value) => updateFilter("aideStatus", value)}
        options={[
          { value: "all", label: "Tous les statuts" },
          { value: "PREPAREE", label: "Preparee" },
          { value: "EN_LIVRAISON", label: "En livraison" },
          { value: "LIVREE", label: "Livree" },
        ]}
      />
      {aides.length === 0 ? <StateBox label="Aucune aide alimentaire trouvee." compact /> : (
        <div style={S.aideGrid}>
          {aides.map((aide) => (
            <AideCard key={aideId(aide)} aide={aide} onDetail={onDetail} onReceived={onReceived} />
          ))}
        </div>
      )}
    </section>
  );
}

function AssociationsTab({ associations, filters, updateFilter, onRequest }) {
  return (
    <section style={S.card}>
      <CardHeader title="Associations disponibles" subtitle="Chaque association active peut vous accompagner avec des aides alimentaires." />
      <Tools
        search={filters.associationSearch}
        onSearch={(value) => updateFilter("associationSearch", value)}
        filter={filters.associationFilter}
        onFilter={(value) => updateFilter("associationFilter", value)}
        options={[
          { value: "all", label: "Toutes" },
          { value: "available", label: "A rejoindre" },
          { value: "linked", label: "Deja rattachees" },
        ]}
      />
      {associations.length === 0 ? <StateBox label="Aucune association ne correspond aux filtres." compact /> : (
        <div style={S.associationGrid}>
          {associations.map((a) => (
            <div key={a.idAssociation} style={S.associationCard}>
              <div style={S.associationBanner}>
                <span style={S.associationLogo}>{initialsFromName(a.nomAssociation || "Association")}</span>
                <span style={statusPill(a.beneficiaireInscrit ? "LIVREE" : "PREPAREE")}>{a.beneficiaireInscrit ? "Rattache" : "Disponible"}</span>
              </div>
              <h3 style={S.associationTitle}>{a.nomAssociation || "Association"}</h3>
              <div style={S.infoLine}><MapPin size={14} /> {a.adresse || a.ville || "Adresse non renseignee"}</div>
              <div style={S.infoLine}><Phone size={14} /> {a.telephone || "Telephone non renseigne"}</div>
              <div style={S.infoLine}><ShieldCheck size={14} /> Association active</div>
              {a.beneficiaireInscrit ? (
                <button style={S.secondaryBtn} disabled><CheckCircle2 size={15} /> Deja inscrit</button>
              ) : (
                <button style={S.primaryWide} onClick={() => onRequest(a)}><HeartHandshake size={16} /> Demander a rejoindre</button>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function ProfileTab({ profile, form, setForm, ancienMotDePasse, setAncienMotDePasse, nouveauMotDePasse, setNouveauMotDePasse, saving, onSave }) {
  return (
    <section style={S.profileGrid}>
      <div style={S.profileCard}>
        <div style={S.profileCover} />
        <div style={S.avatarLarge}>{initials(profile)}</div>
        <h2 style={{ ...S.cardTitle, textAlign: "center" }}>{fullName(profile)}</h2>
        <p style={{ ...S.cardSub, textAlign: "center" }}>{profile?.email || "Email non renseigne"}</p>
        <div style={{ display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
          <span style={typePill(profile?.typeBeneficiaire)}>{profile?.typeBeneficiaire || "BENEFICIAIRE"}</span>
          <span style={statusPill(profile?.statutValidation || "PREPAREE")}>{profile?.statutValidation || "Validation"}</span>
        </div>
        <InfoGrid profile={profile} />
      </div>
      <div style={S.card}>
        <CardHeader title="Modifier le profil" subtitle="Gardez vos coordonnees a jour pour faciliter les livraisons et les contacts." />
        <div style={S.formGrid}>
          {["nom", "prenom", "telephone", "adresse", "ville"].map((field) => (
            <Input key={field} label={field} value={form[field] || ""} onChange={(value) => setForm((p) => ({ ...p, [field]: value }))} />
          ))}
        </div>
        <div style={S.passwordBox}>
          <Input label="Ancien mot de passe" type="password" value={ancienMotDePasse} onChange={setAncienMotDePasse} />
          <Input label="Nouveau mot de passe" type="password" value={nouveauMotDePasse} onChange={setNouveauMotDePasse} />
        </div>
        <button style={S.primaryWide} onClick={onSave} disabled={saving}><Save size={16} /> {saving ? "Enregistrement..." : "Enregistrer les modifications"}</button>
      </div>
    </section>
  );
}

function AideCard({ aide, onDetail, onReceived }) {
  const status = statusOf(aide);
  return (
    <div style={S.aideCard}>
      <div style={S.aideCardTop}>
        <div style={S.rowIcon}><Package size={18} /></div>
        <span style={statusPill(status)}>{formatStatus(status)}</span>
      </div>
      <h3 style={S.associationTitle}>Aide #{aideId(aide)}</h3>
      <div style={S.muted}>{formatDate(aide.dateCreation)} - {linesOf(aide).length} produit(s)</div>
      <Timeline status={status} />
      <div style={S.cardActions}>
        <button style={S.secondaryBtn} onClick={() => onDetail(aide)}><Eye size={15} /> Detail</button>
        {status === "EN_LIVRAISON" && <button style={S.primaryBtn} onClick={() => onReceived(aide)}><CheckCircle2 size={15} /> J'ai recu</button>}
      </div>
    </div>
  );
}

function AideRow({ aide, onDetail, onReceived, compact }) {
  const status = statusOf(aide);
  return (
    <div style={S.recentRow}>
      <div style={S.rowIcon}><Package size={18} /></div>
      <div>
        <strong>Aide #{aideId(aide)}</strong>
        <div style={S.muted}>{formatDate(aide.dateCreation)} - {linesOf(aide).length} produit(s)</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
        <span style={statusPill(status)}>{formatStatus(status)}</span>
        {!compact && <button style={S.secondaryBtn} onClick={() => onDetail(aide)}><Eye size={15} /> Detail</button>}
        {status === "EN_LIVRAISON" && <button style={S.primaryBtn} onClick={() => onReceived(aide)}><CheckCircle2 size={15} /> Recu</button>}
      </div>
    </div>
  );
}

function AssociationMini({ association }) {
  return (
    <div style={S.recentRow}>
      <div style={S.rowIcon}><Building2 size={18} /></div>
      <div>
        <strong>{association.nomAssociation || "Association"}</strong>
        <div style={S.muted}>{association.ville || association.telephone || "Contact non renseigne"}</div>
      </div>
      <span style={statusPill("LIVREE")}>Rattache</span>
    </div>
  );
}

function AideModal({ aide, onClose, onReceived }) {
  const lignes = linesOf(aide);
  const status = statusOf(aide);
  return (
    <div style={S.modalBackdrop} onClick={onClose}>
      <div style={S.modal} onClick={(e) => e.stopPropagation()}>
        <div style={S.modalHead}>
          <div>
            <h2 style={S.cardTitle}>Detail aide #{aideId(aide)}</h2>
            <p style={S.cardSub}>{formatDate(aide.dateCreation)}</p>
          </div>
          <button style={S.iconBtn} onClick={onClose}><X size={18} /></button>
        </div>
        <div style={S.modalSummary}>
          <span style={statusPill(status)}>{formatStatus(status)}</span>
          <span style={S.muted}>{aide.nomAssociation || "Association non renseignee"}</span>
          <span style={S.muted}>{aide.nomLivreur ? `Livreur: ${aide.nomLivreur}` : "Livreur non affecte"}</span>
        </div>
        <Timeline status={status} />
        {lignes.length === 0 ? <StateBox label="Aucune ligne produit dans cette aide." compact /> : (
          <div style={S.modalLines}>
            {lignes.map((l, i) => (
              <div key={l.idLigneAide || `${l.nomProduit}-${i}`} style={S.lineRow}>
                <div style={S.rowIcon}><Package size={18} /></div>
                <div>
                  <strong>{l.nomProduit || "Produit"}</strong>
                  <div style={S.muted}>{l.quantite || 0} {l.unite || ""}</div>
                </div>
              </div>
            ))}
          </div>
        )}
        {status === "EN_LIVRAISON" && (
          <button style={{ ...S.primaryWide, marginTop: 16 }} onClick={() => onReceived(aide)}><CheckCircle2 size={16} /> Declarer l'aide recue</button>
        )}
      </div>
    </div>
  );
}

function Tools({ search, onSearch, filter, onFilter, options }) {
  return (
    <div style={S.tools}>
      <label style={S.searchBox}>
        <Search size={16} />
        <input value={search} onChange={(e) => onSearch(e.target.value)} placeholder="Rechercher..." style={S.searchInput} />
      </label>
      <label style={S.selectBox}>
        <SlidersHorizontal size={16} />
        <select value={filter} onChange={(e) => onFilter(e.target.value)} style={S.selectInput}>
          {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>
    </div>
  );
}

function Timeline({ status }) {
  const steps = [
    ["PREPAREE", "Preparee"],
    ["EN_LIVRAISON", "Livraison"],
    ["LIVREE", "Recue"],
  ];
  const current = Math.max(0, steps.findIndex(([key]) => key === status));
  return (
    <div style={S.timeline}>
      {steps.map(([key, label], index) => (
        <div key={key} style={S.timelineStep}>
          <span style={{ ...S.timelineDot, ...(index <= current ? S.timelineDotActive : {}) }} />
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

function InfoGrid({ profile }) {
  const rows = [
    ["Telephone", profile?.telephone],
    ["Adresse", profile?.adresse],
    ["Ville", profile?.ville],
    ["Type", profile?.typeBeneficiaire],
    ["Situation", profile?.situationSociale],
    ["Personnes", profile?.nombrePersonnes],
    ["Besoins", profile?.descriptionBesoins],
  ];
  return <div style={S.infoGrid}>{rows.map(([k, v]) => <div key={k} style={S.infoCell}><span>{k}</span><strong>{v || "-"}</strong></div>)}</div>;
}

function Input({ label, value, onChange, type = "text" }) {
  return (
    <label style={S.field}>
      <span>{label}</span>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} style={S.input} />
    </label>
  );
}

function CardHeader({ title, subtitle }) {
  return (
    <div style={S.cardHead}>
      <div>
        <h2 style={S.cardTitle}>{title}</h2>
        {subtitle && <p style={S.cardSub}>{subtitle}</p>}
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div style={S.statCard}>
      <div style={{ ...S.statIcon, background: color }}><Icon size={20} /></div>
      <div style={S.statValue}>{value}</div>
      <div style={S.statLabel}>{label}</div>
    </div>
  );
}

function StateBox({ label, compact }) {
  return <div style={{ ...S.stateBox, ...(compact ? { minHeight: 130 } : {}) }}>{label}</div>;
}

function initials(profile) {
  return `${profile?.prenom?.[0] || ""}${profile?.nom?.[0] || ""}`.toUpperCase() || "BN";
}

function initialsFromName(name) {
  return String(name).split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "AS";
}

function activeTitle(active) {
  const titles = {
    dashboard: "Tableau de bord",
    associations: "Associations",
    aides: "Mes aides alimentaires",
    profil: "Mon profil",
  };
  return titles[active] || "Tableau de bord";
}

function formatDate(date) {
  if (!date) return "Date non precisee";
  return new Date(date).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
}

function formatStatus(status) {
  const labels = {
    PREPAREE: "Preparee",
    EN_LIVRAISON: "En livraison",
    LIVREE: "Livree",
    EN_ATTENTE: "En attente",
    VALIDE: "Valide",
  };
  return labels[status] || String(status || "-").replaceAll("_", " ");
}

function typePill(type) {
  const isFamily = type === "FAMILLE";
  const color = isFamily ? C.blue : C.red;
  return {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "6px 10px",
    borderRadius: 999,
    background: isFamily ? "rgba(59,111,179,.12)" : "rgba(188,55,46,.12)",
    color,
    fontSize: 12,
    fontWeight: 800,
    border: `1px solid ${color}22`,
    whiteSpace: "nowrap",
  };
}

function statusPill(status) {
  const normalized = String(status || "").toUpperCase();
  const palette = {
    PREPAREE: [C.amber, "rgba(216,155,42,.14)"],
    EN_LIVRAISON: [C.blue, "rgba(59,111,179,.12)"],
    LIVREE: [C.green, "rgba(62,142,90,.12)"],
    VALIDE: [C.green, "rgba(62,142,90,.12)"],
    EN_ATTENTE: [C.amber, "rgba(216,155,42,.14)"],
  };
  const [color, bg] = palette[normalized] || [C.muted, "rgba(0,0,0,.06)"];
  return {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "6px 10px",
    borderRadius: 999,
    background: bg,
    color,
    fontSize: 12,
    fontWeight: 800,
    border: `1px solid ${color}22`,
    whiteSpace: "nowrap",
  };
}

const S = {
  page: {
    minHeight: "100vh",
    background: `radial-gradient(900px 420px at -10% -10%, rgba(188,55,46,.18), transparent 55%),
                 radial-gradient(900px 420px at 110% 10%, rgba(232,218,194,.9), transparent 55%),
                 linear-gradient(135deg, ${C.cream}, ${C.beige})`,
    color: C.ink,
    fontFamily: "'Poppins', system-ui, sans-serif",
  },
  sidebar: { position: "fixed", inset: "0 auto 0 0", background: "rgba(255,255,255,.9)", borderRight: `1px solid ${C.line}`, padding: 18, boxSizing: "border-box", transition: "width .25s", zIndex: 5, backdropFilter: "blur(18px)" },
  brandLine: { display: "flex", alignItems: "center", height: 52, overflow: "hidden" },
  brandText: { fontFamily: "'Mrs Saint Delafield', cursive", fontSize: 40, color: C.red, lineHeight: 1, whiteSpace: "nowrap", textShadow: "0 2px 8px rgba(188,55,46,.18)" },
  nav: { display: "flex", flexDirection: "column", gap: 8, marginTop: 24 },
  navBtn: { border: "none", background: "transparent", display: "flex", alignItems: "center", gap: 11, minHeight: 43, borderRadius: 13, padding: "0 12px", color: C.muted, cursor: "pointer", fontWeight: 700, transition: "transform .2s ease, background .2s ease" },
  navBtnActive: { background: `linear-gradient(135deg, ${C.red}, ${C.redDeep})`, color: C.white, boxShadow: "0 12px 24px -16px rgba(188,55,46,.8)" },
  navBadge: { marginLeft: "auto", minWidth: 22, height: 22, borderRadius: 999, display: "grid", placeItems: "center", background: C.white, color: C.red, fontSize: 11, fontWeight: 900 },
  collapseBtn: { position: "absolute", bottom: 18, right: 18, width: 38, height: 38, borderRadius: 12, border: `1px solid ${C.line}`, background: C.white, cursor: "pointer" },
  main: { padding: 26, transition: "margin-left .25s", minHeight: "100vh", boxSizing: "border-box" },
  topbar: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 18, marginBottom: 18 },
  kicker: { color: C.red, fontSize: 12, fontWeight: 800, textTransform: "uppercase", letterSpacing: 1 },
  title: { margin: "4px 0 0", fontSize: 29, lineHeight: 1.1, fontWeight: 800 },
  topActions: { display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" },
  profilePill: { border: `1px solid ${C.line}`, borderRadius: 999, background: C.white, padding: "5px 12px 5px 5px", display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer", color: C.ink, fontWeight: 800 },
  miniAvatar: { width: 30, height: 30, borderRadius: 999, display: "grid", placeItems: "center", background: C.red, color: C.white, fontSize: 12, fontWeight: 900 },
  iconBtn: { width: 40, height: 40, borderRadius: 13, border: `1px solid ${C.line}`, background: C.white, display: "grid", placeItems: "center", cursor: "pointer" },
  logoutBtn: { border: "none", borderRadius: 13, background: C.black, color: C.white, padding: "11px 14px", display: "inline-flex", gap: 8, alignItems: "center", cursor: "pointer", fontWeight: 700 },
  alert: { display: "flex", alignItems: "center", gap: 10, padding: 13, borderRadius: 14, marginBottom: 16, fontWeight: 700 },
  alertOk: { background: "rgba(62,142,90,.12)", color: C.green },
  alertError: { background: "rgba(188,55,46,.12)", color: C.red },
  alertClose: { marginLeft: "auto", border: "none", background: "transparent", cursor: "pointer", color: "inherit", fontWeight: 900 },
  stack: { display: "flex", flexDirection: "column", gap: 16 },
  hero: { position: "relative", display: "grid", gridTemplateColumns: "minmax(0, 1fr) 280px", gap: 18, alignItems: "stretch", padding: 24, borderRadius: 24, background: `linear-gradient(135deg, ${C.redDeep}, ${C.red})`, color: C.white, boxShadow: "0 24px 52px -30px rgba(188,55,46,.65)", overflow: "hidden" },
  heroText: { position: "relative", zIndex: 1 },
  heroTitle: { margin: "6px 0 4px", fontSize: 30, lineHeight: 1.1, fontWeight: 800 },
  heroCopy: { margin: "0 0 18px", maxWidth: 760, color: "rgba(255,255,255,.86)", lineHeight: 1.6 },
  heroActions: { display: "flex", gap: 10, flexWrap: "wrap" },
  heroPanel: { background: "rgba(255,255,255,.14)", border: "1px solid rgba(255,255,255,.25)", borderRadius: 18, padding: 16, display: "flex", flexDirection: "column", gap: 9, backdropFilter: "blur(10px)" },
  panelLabel: { fontSize: 11, textTransform: "uppercase", letterSpacing: 1, color: "rgba(255,255,255,.72)", fontWeight: 800 },
  mutedLight: { color: "rgba(255,255,255,.72)", fontSize: 12 },
  whiteBtn: { border: "none", borderRadius: 13, background: C.white, color: C.redDeep, padding: "11px 14px", display: "inline-flex", gap: 8, alignItems: "center", cursor: "pointer", fontWeight: 800 },
  darkBtn: { border: "none", borderRadius: 13, background: C.black, color: C.white, padding: "11px 14px", display: "inline-flex", gap: 8, alignItems: "center", cursor: "pointer", fontWeight: 800 },
  statsGrid: { display: "grid", gridTemplateColumns: "repeat(4, minmax(160px, 1fr))", gap: 14 },
  statCard: { background: "rgba(255,255,255,.9)", border: `1px solid ${C.line}`, borderRadius: 18, padding: 18, boxShadow: "0 18px 40px -28px rgba(0,0,0,.24)", transition: "transform .2s ease" },
  statIcon: { width: 42, height: 42, borderRadius: 14, display: "grid", placeItems: "center", color: C.white, marginBottom: 12 },
  statValue: { fontSize: 30, fontWeight: 800 },
  statLabel: { color: C.muted, fontSize: 13, marginTop: 3 },
  dashboardGrid: { display: "grid", gridTemplateColumns: "1.1fr .9fr", gap: 16, alignItems: "start" },
  card: { background: "rgba(255,255,255,.92)", border: `1px solid ${C.line}`, borderRadius: 20, padding: 20, boxShadow: "0 18px 44px -30px rgba(0,0,0,.22)" },
  cardHead: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 12 },
  cardTitle: { margin: 0, fontSize: 20, fontWeight: 800 },
  cardSub: { margin: "5px 0 0", color: C.muted, fontSize: 13, lineHeight: 1.5 },
  tools: { display: "grid", gridTemplateColumns: "minmax(180px, 1fr) 210px", gap: 10, margin: "14px 0 16px" },
  searchBox: { minHeight: 42, borderRadius: 13, border: `1px solid ${C.line}`, background: C.white, display: "flex", alignItems: "center", gap: 8, padding: "0 12px", color: C.muted },
  searchInput: { border: "none", outline: "none", width: "100%", fontFamily: "inherit", fontWeight: 600, color: C.ink, background: "transparent" },
  selectBox: { minHeight: 42, borderRadius: 13, border: `1px solid ${C.line}`, background: C.white, display: "flex", alignItems: "center", gap: 8, padding: "0 12px", color: C.muted },
  selectInput: { border: "none", outline: "none", width: "100%", fontFamily: "inherit", fontWeight: 700, color: C.ink, background: "transparent" },
  aideGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 },
  aideCard: { border: `1px solid ${C.line}`, borderRadius: 18, background: `linear-gradient(180deg, ${C.white}, ${C.cream})`, padding: 16, display: "flex", flexDirection: "column", gap: 12, boxShadow: "0 14px 30px -24px rgba(0,0,0,.25)" },
  aideCardTop: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 },
  cardActions: { display: "flex", gap: 8, flexWrap: "wrap", marginTop: "auto" },
  associationGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 12 },
  associationCard: { display: "flex", flexDirection: "column", gap: 10, padding: 16, border: `1px solid ${C.line}`, borderRadius: 18, background: C.white, boxShadow: "0 14px 30px -24px rgba(0,0,0,.25)" },
  associationBanner: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 },
  associationLogo: { width: 48, height: 48, borderRadius: 15, background: `linear-gradient(135deg, ${C.red}, ${C.redDeep})`, color: C.white, display: "grid", placeItems: "center", fontWeight: 900 },
  associationTitle: { margin: "0 0 4px", fontSize: 16, fontWeight: 800 },
  infoLine: { display: "flex", alignItems: "center", gap: 8, color: C.muted, fontSize: 12, lineHeight: 1.4 },
  recentList: { display: "flex", flexDirection: "column", gap: 10 },
  recentRow: { display: "grid", gridTemplateColumns: "42px 1fr auto", alignItems: "center", gap: 12, padding: 12, border: `1px solid ${C.line}`, borderRadius: 14, background: C.white },
  rowIcon: { width: 42, height: 42, borderRadius: 13, display: "grid", placeItems: "center", background: C.beige, color: C.red },
  muted: { color: C.muted, fontSize: 12, lineHeight: 1.45 },
  primaryBtn: { border: "none", borderRadius: 12, background: `linear-gradient(135deg, ${C.red}, ${C.redDeep})`, color: C.white, padding: "9px 12px", display: "inline-flex", gap: 7, alignItems: "center", justifyContent: "center", cursor: "pointer", fontWeight: 800 },
  secondaryBtn: { border: `1px solid ${C.line}`, borderRadius: 12, background: C.white, color: C.ink, padding: "9px 12px", display: "inline-flex", gap: 7, alignItems: "center", justifyContent: "center", cursor: "pointer", fontWeight: 800 },
  primaryWide: { width: "100%", border: "none", borderRadius: 13, background: `linear-gradient(135deg, ${C.red}, ${C.redDeep})`, color: C.white, padding: 13, display: "flex", justifyContent: "center", alignItems: "center", gap: 8, cursor: "pointer", fontWeight: 800 },
  profileGrid: { display: "grid", gridTemplateColumns: "minmax(280px, 420px) minmax(360px, 1fr)", gap: 16, alignItems: "start" },
  profileCard: { position: "relative", overflow: "hidden", background: "rgba(255,255,255,.92)", border: `1px solid ${C.line}`, borderRadius: 20, padding: 20, boxShadow: "0 18px 44px -30px rgba(0,0,0,.22)" },
  profileCover: { position: "absolute", inset: "0 0 auto 0", height: 92, background: `linear-gradient(135deg, ${C.red}, ${C.redDeep})` },
  avatarLarge: { position: "relative", width: 112, height: 112, borderRadius: 999, margin: "24px auto 14px", display: "grid", placeItems: "center", background: C.white, color: C.red, fontSize: 32, fontWeight: 900, border: "5px solid #fff", boxShadow: "0 14px 30px -18px rgba(0,0,0,.4)" },
  infoGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 },
  infoCell: { padding: 11, borderRadius: 12, background: C.white, border: `1px solid ${C.line}`, display: "flex", flexDirection: "column", gap: 4, minWidth: 0 },
  formGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },
  field: { display: "flex", flexDirection: "column", gap: 6, color: C.muted, fontSize: 11, fontWeight: 800, textTransform: "uppercase" },
  input: { minHeight: 42, borderRadius: 12, border: `1px solid ${C.line}`, padding: "0 12px", color: C.ink, fontSize: 13, fontWeight: 600, background: C.white, fontFamily: "inherit" },
  passwordBox: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 14, padding: 14, background: "rgba(14,14,16,.035)", borderRadius: 16 },
  stateBox: { minHeight: 260, display: "grid", placeItems: "center", borderRadius: 20, background: "rgba(255,255,255,.72)", border: `1px dashed ${C.line}`, color: C.muted, fontWeight: 700, textAlign: "center", padding: 16 },
  timeline: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, margin: "4px 0" },
  timelineStep: { display: "flex", alignItems: "center", gap: 6, color: C.muted, fontSize: 11, fontWeight: 800 },
  timelineDot: { width: 10, height: 10, borderRadius: 999, background: "rgba(0,0,0,.12)" },
  timelineDotActive: { background: C.red, boxShadow: "0 0 0 4px rgba(188,55,46,.1)" },
  modalBackdrop: { position: "fixed", inset: 0, background: "rgba(14,14,16,.45)", display: "grid", placeItems: "center", zIndex: 30, padding: 20 },
  modal: { width: "min(660px, 100%)", maxHeight: "86vh", overflowY: "auto", background: C.white, borderRadius: 22, padding: 20, boxShadow: "0 30px 70px -30px rgba(0,0,0,.5)" },
  modalHead: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 12 },
  modalSummary: { display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", padding: 12, borderRadius: 14, background: C.cream, marginBottom: 12 },
  modalLines: { display: "flex", flexDirection: "column", gap: 10, marginTop: 12 },
  lineRow: { display: "grid", gridTemplateColumns: "42px 1fr", gap: 12, alignItems: "center", padding: 12, borderRadius: 14, border: `1px solid ${C.line}`, background: C.cream },
};
