export default function AppFooter({ fullBleed = false, style = {} }) {
  return (
    <footer style={{
      background: '#bc372e',
      color: 'white',
      padding: '64px 48px 32px',
      width: fullBleed ? '100vw' : '100%',
      marginLeft: fullBleed ? 'calc(-50vw + 50%)' : 0,
      marginRight: fullBleed ? 'calc(-50vw + 50%)' : 0,
      boxSizing: 'border-box',
      ...style,
    }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '40px',
        maxWidth: '1200px',
        margin: '0 auto 48px'
      }}>
        <div>
          <div style={{
            fontFamily: "'Mrs Saint Delafield', cursive",
            fontSize: '40px',
            color: 'white',
            marginBottom: '12px'
          }}>
            Food Bridge
          </div>
          <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.75)', lineHeight: 1.6 }}>
            Le pont entre generosite et dignite. Connecter donateurs, associations,
            livreurs et beneficiaires pour lutter contre le gaspillage alimentaire.
          </p>
        </div>

        <div>
          <h4 style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '1px', marginBottom: '16px' }}>
            NAVIGATION
          </h4>
          {['Accueil', 'Qui sommes-nous', 'Workflow', 'Sponsors'].map(link => (
            <div key={link} style={{ marginBottom: '10px' }}>
              <a href="#" style={{ color: 'rgba(255,255,255,0.75)', fontSize: '13px', textDecoration: 'none' }}>
                {link}
              </a>
            </div>
          ))}
        </div>

        <div>
          <h4 style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '1px', marginBottom: '16px' }}>
            CONTACT
          </h4>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.75)', marginBottom: '10px' }}>
            achraf.ouazzane00@gmail.com
          </div>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.75)', marginBottom: '10px' }}>
            +212 615 914 461
          </div>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.75)' }}>
            Rabat, Maroc
          </div>
        </div>

        <div>
          <h4 style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '1px', marginBottom: '16px' }}>
            PROJET
          </h4>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.75)', marginBottom: '10px' }}>
            Projet de Fin d'Etudes
          </div>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.75)' }}>
            EMSI Rabat - 2025/2026
          </div>
        </div>
      </div>

      <div style={{
        borderTop: '1px solid rgba(255,255,255,0.2)',
        paddingTop: '24px',
        textAlign: 'center'
      }}>
        <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>
          © 2026 Food Bridge - Tous droits reserves. Developpe par Achraf Ouazzane et Zineb Younsi.
        </p>
      </div>
    </footer>
  );
}
