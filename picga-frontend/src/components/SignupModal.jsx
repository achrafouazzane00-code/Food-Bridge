import { useState } from 'react';
import axios from 'axios';
import donateurImg from '../assets/donateur.png';
import associationImg from '../assets/association.jpg';
import beneficiaireImg from '../assets/beneficiaire.jpg';
import livreurImg from '../assets/livreur.jpg';
import { decodeJwtPayload, setAuthToken } from '../api/authToken';

const roleRoutes = {
  ADMINISTRATEUR: '/admin',
  ASSOCIATION: '/association-dashboard',
  LIVREUR: '/livreur',
  BENEFICIAIRE: '/beneficiaire',
  DONATEUR: '/dashboard',
};

export default function SignupModal({ isOpen, onClose, initialRole = null }) {
  const [step, setStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState(null);
  const [forceRoleChoice, setForceRoleChoice] = useState(false);
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState('');
  const [telephone, setTelephone] = useState('');
  const [adresse, setAdresse] = useState('');
  const [codePostal, setCodePostal] = useState('');
  const [ville, setVille] = useState('');
  const [typeDonateur, setTypeDonateur] = useState('');
  const [nomAssociation, setNomAssociation] = useState('');
  const [siret, setSiret] = useState('');
  const [numPermis, setNumPermis] = useState('');
  const [vehicule, setVehicule] = useState('');
  const [capaciteCharge, setCapaciteCharge] = useState('');
  const [typeBeneficiaire, setTypeBeneficiaire] = useState('INDIVIDU');
  const [nombrePersonnes, setNombrePersonnes] = useState('1');
  const [nomOrganisation, setNomOrganisation] = useState('');
  const [situationSociale, setSituationSociale] = useState('FAIBLE_REVENU');
  const [descriptionBesoins, setDescriptionBesoins] = useState('');
  const [succes, setSucces] = useState('');

  const roles = [
    { value: 'DONATEUR', label: 'Donateur', icon: '🎁', desc: 'Je donne des surplus alimentaires', disabled: false },
    { value: 'ASSOCIATION', label: 'Association', icon: '🏢', desc: 'Je collecte et distribue les dons', disabled: false },
    { value: 'LIVREUR', label: 'Livreur', icon: '🚚', desc: 'Je transporte les dons', disabled: false },
    { value: 'BENEFICIAIRE', label: 'Beneficiaire', icon: '🤲', desc: 'Je demande une aide alimentaire', disabled: false },
  ];

  const roleImages = {
    DONATEUR: donateurImg,
    ASSOCIATION: associationImg,
    LIVREUR: livreurImg,
    BENEFICIAIRE: beneficiaireImg,
  };

  if (!isOpen) return null;
  const currentRole = selectedRole || initialRole;
  const currentStep = initialRole && !selectedRole && !forceRoleChoice ? 2 : step;

  const handleClose = () => {
    setStep(1);
    setSelectedRole(null);
    setForceRoleChoice(false);
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur('');
    setSucces('');

    try {
      const payload = {
        nom,
        prenom,
        email,
        telephone,
        adresse,
        codePostal,
        ville,
        motDePasse,
        role: currentRole,
        ...(currentRole === 'DONATEUR' && { typeDonateur }),
        ...(currentRole === 'ASSOCIATION' && { nomAssociation, siret }),
        ...(currentRole === 'LIVREUR' && { numPermis, vehicule, capaciteCharge: parseFloat(capaciteCharge) }),
        ...(currentRole === 'BENEFICIAIRE' && {
          typeBeneficiaire,
          nombrePersonnes: parseInt(nombrePersonnes || '1', 10),
          nomOrganisation,
          situationSociale,
          descriptionBesoins,
        }),
      };

      const response = await axios.post('http://localhost:8085/api/utilisateur/inscription', payload);
      setSucces(response.data);

      const loginResponse = await axios.post('http://localhost:8085/auth/login', { email, motDePasse });
      const token = loginResponse.data.token;
      setAuthToken(token);
      const jwtPayload = decodeJwtPayload(token);
      window.location.href = roleRoutes[jwtPayload.role] || '/dashboard';
    } catch (err) {
      setErreur(err.response?.data?.message || err.response?.data || "Une erreur est survenue lors de l'inscription");
    }
  };

  const inputStyle = {
    padding: '12px 14px',
    borderRadius: '10px',
    border: '1px solid #d2d2d7',
    fontSize: '14px',
    color: '#1d1d1f',
    background: '#ffffff',
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.6)',
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }} onClick={handleClose}>
      <div onClick={(e) => e.stopPropagation()} style={{
        width: currentStep === 1 ? '760px' : '470px',
        background: 'white', borderRadius: '24px',
        padding: '40px', position: 'relative',
        maxHeight: '90vh', overflowY: 'auto',
        boxShadow: '0 30px 80px rgba(0,0,0,0.3)',
        transition: 'width 0.3s ease'
      }}>
        <button onClick={handleClose} style={{
          position: 'absolute', top: '16px', right: '16px',
          width: '34px', height: '34px', borderRadius: '50%', border: 'none',
          background: 'rgba(0,0,0,0.55)', color: 'white', fontSize: '16px',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          x
        </button>

        {currentStep === 1 && (
          <>
            <div style={{ textAlign: 'center', marginBottom: '36px' }}>
              <div style={{ fontFamily: "'Mrs Saint Delafield', cursive", fontSize: '40px', color: '#bc372e' }}>
                Food Bridge
              </div>
              <p style={{ fontSize: '15px', color: '#6e6e73', marginTop: '8px' }}>
                Choisissez votre role pour vous inscrire
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
              {roles.map((r) => (
                <div
                  key={r.value}
                  onClick={() => !r.disabled && (setSelectedRole(r.value), setForceRoleChoice(false), setStep(2))}
                  style={{
                    position: 'relative',
                    minHeight: '170px',
                    border: '1px solid rgba(255,255,255,0.28)', borderRadius: '18px',
                    padding: '18px 16px', textAlign: 'center',
                    cursor: r.disabled ? 'not-allowed' : 'pointer',
                    opacity: r.disabled ? 0.4 : 1,
                    transition: 'transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease',
                    backgroundImage: `linear-gradient(180deg, rgba(10,15,30,0.08), rgba(10,15,30,0.46)), url(${roleImages[r.value]})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    color: '#fff',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'center',
                    boxShadow: '0 18px 38px -28px rgba(0,0,0,.45)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#bc372e';
                    e.currentTarget.style.transform = 'translateY(-5px)';
                    e.currentTarget.style.boxShadow = '0 28px 54px -30px rgba(0,0,0,.6), 0 0 0 1px rgba(188,55,46,.18)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.28)';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 18px 38px -28px rgba(0,0,0,.45)';
                  }}
                >
                  <div style={{
                    width: '100%',
                    padding: '12px 10px',
                    borderRadius: '14px',
                    background: 'rgba(255,255,255,0.12)',
                    backdropFilter: 'blur(3px)',
                    WebkitBackdropFilter: 'blur(3px)',
                    border: '1px solid rgba(255,255,255,0.12)'
                  }}>
                    <div style={{ fontSize: '18px', fontWeight: 700, textShadow: '0 2px 12px rgba(0,0,0,.35)' }}>{r.label}</div>
                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,.8)', marginTop: 4 }}>{r.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {currentStep === 2 && (
          <>
            <button onClick={() => { setSelectedRole(null); setForceRoleChoice(true); setStep(1); }} style={{
              background: 'none', border: 'none', color: '#bc372e',
              fontSize: '13px', cursor: 'pointer', marginBottom: '16px', padding: 0
            }}>
              ← Changer de role
            </button>

            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#1d1d1f' }}>
                Inscription - {roles.find(r => r.value === currentRole)?.label}
              </h3>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <input placeholder="Nom" value={nom} onChange={(e) => setNom(e.target.value)} style={inputStyle} required />
              <input placeholder="Prenom" value={prenom} onChange={(e) => setPrenom(e.target.value)} style={inputStyle} required />
              <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle} required />
              <input placeholder="Telephone" value={telephone} onChange={(e) => setTelephone(e.target.value)} style={inputStyle} />
              <input placeholder="Adresse" value={adresse} onChange={(e) => setAdresse(e.target.value)} style={inputStyle} />
              <div style={{ display: 'flex', gap: '10px' }}>
                <input placeholder="Code postal" value={codePostal} onChange={(e) => setCodePostal(e.target.value)} style={{ ...inputStyle, flex: 1 }} />
                <input placeholder="Ville" value={ville} onChange={(e) => setVille(e.target.value)} style={{ ...inputStyle, flex: 1 }} />
              </div>
              <input type="password" placeholder="Mot de passe" value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} style={inputStyle} required />

              {currentRole === 'DONATEUR' && (
                <select value={typeDonateur} onChange={(e) => setTypeDonateur(e.target.value)} style={inputStyle} required>
                  <option value="">Type de donateur</option>
                  <option value="Particulier">Particulier</option>
                  <option value="Supermarché">Supermarche</option>
                  <option value="Restaurant">Restaurant</option>
                  <option value="Commerce">Commerce</option>
                  <option value="autre">Autre</option>
                </select>
              )}

              {currentRole === 'ASSOCIATION' && (
                <>
                  <input placeholder="Nom de l'association" value={nomAssociation} onChange={(e) => setNomAssociation(e.target.value)} style={inputStyle} required />
                  <input placeholder="Numero SIRET" value={siret} onChange={(e) => setSiret(e.target.value)} style={inputStyle} required />
                </>
              )}

              {currentRole === 'LIVREUR' && (
                <>
                  <input placeholder="Numero de permis" value={numPermis} onChange={(e) => setNumPermis(e.target.value)} style={inputStyle} required />
                  <select value={vehicule} onChange={(e) => setVehicule(e.target.value)} style={inputStyle} required>
                    <option value="">Type de vehicule</option>
                    <option value="Moto">Moto</option>
                    <option value="Triporteur">Triporteur</option>
                    <option value="Camionette_légère">Camionnette legere</option>
                    <option value="Camionette_à_Frigot">Camionnette frigorifique</option>
                    <option value="Camion">Camion</option>
                    <option value="Camion_à_remorque">Camion a remorque</option>
                    <option value="Voiture">Voiture</option>
                  </select>
                  <input type="number" placeholder="Capacite de charge (kg)" value={capaciteCharge} onChange={(e) => setCapaciteCharge(e.target.value)} style={inputStyle} required />
                </>
              )}

              {currentRole === 'BENEFICIAIRE' && (
                <>
                  <select value={typeBeneficiaire} onChange={(e) => setTypeBeneficiaire(e.target.value)} style={inputStyle}>
                    <option value="INDIVIDU">Individu</option>
                    <option value="FAMILLE">Famille</option>
                    <option value="ASSOCIATION">Organisation</option>
                  </select>
                  <input type="number" min="1" placeholder="Nombre de personnes" value={nombrePersonnes} onChange={(e) => setNombrePersonnes(e.target.value)} style={inputStyle} />
                  <input placeholder="Nom organisation (optionnel)" value={nomOrganisation} onChange={(e) => setNomOrganisation(e.target.value)} style={inputStyle} />
                  <select value={situationSociale} onChange={(e) => setSituationSociale(e.target.value)} style={inputStyle}>
                    <option value="SANS_ABRI">Sans abri</option>
                    <option value="FAIBLE_REVENU">Faible revenu</option>
                    <option value="REFUGIE">Refugie</option>
                    <option value="AUTRE">Autre</option>
                  </select>
                  <textarea placeholder="Description des besoins" value={descriptionBesoins} onChange={(e) => setDescriptionBesoins(e.target.value)} style={{ ...inputStyle, minHeight: 92, resize: 'vertical' }} />
                </>
              )}

              {erreur && <p style={{ color: '#bc372e', fontSize: '13px' }}>{erreur}</p>}
              {succes && <p style={{ color: '#1d9e75', fontSize: '13px' }}>{succes}</p>}

              <button type="submit" style={{
                padding: '13px', background: '#bc372e', color: 'white',
                border: 'none', borderRadius: '10px', fontWeight: 600,
                fontSize: '14px', cursor: 'pointer', marginTop: '6px'
              }}>
                Creer mon compte
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
