package ma.emsi.PIGCA.utilisateur.entity;

import jakarta.persistence.*;
import lombok.*;
import ma.emsi.PIGCA.common.enums.RoleUtilisateur;
import ma.emsi.PIGCA.common.enums.StatutUtilisateur;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDate;
import java.util.Collection;
import java.util.Collections;
import java.util.List;

@Entity
@Table(name="utilisateurs")
@Inheritance(strategy=InheritanceType.JOINED)
@DiscriminatorColumn(name="type_utilisateur")
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public abstract class UtilisateurEntity implements UserDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idUtilisateur;

    @Column(nullable=false, length=200)
    private String nom;

    @Column(nullable=false, length=200)
    private String prenom;

    @Column(nullable=false, length=300, unique=true)
    private String email;

    @Column(nullable=false)
    private String telephone;

    @Column(nullable=false, length=200)
    private String adresse;

    @Column(nullable=false)
    private String codePostal;

    @Column(nullable=false)
    private String ville;

    @Column(nullable=false)
    private String motDePasse;

    @Column(nullable=false)
    private LocalDate dateInscription;

    @Column(nullable=false)
    @Enumerated(EnumType.STRING)
    private StatutUtilisateur statut;

    @Column(nullable=false)
    @Enumerated(EnumType.STRING)
    private RoleUtilisateur role;

    @Override
    public String getUsername() {
        return this.email;
    }

    @Override
    public String getPassword() {
        return this.motDePasse;
    }

    public Collection<? extends GrantedAuthority> getAuthorities() {

        if (role == null){
            return Collections.emptyList();
        }
        return List.of(new SimpleGrantedAuthority("ROLE_"+role.name()));
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }
    @Override
    public boolean isAccountNonLocked() {
        return true;
    }
    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }
    @Override
    public boolean isEnabled() {
        return statut.equals(StatutUtilisateur.Actif);
    }
}
