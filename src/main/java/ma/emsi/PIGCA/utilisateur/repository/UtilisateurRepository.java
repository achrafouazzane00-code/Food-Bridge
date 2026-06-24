package ma.emsi.PIGCA.utilisateur.repository;

import ma.emsi.PIGCA.common.enums.RoleUtilisateur;
import ma.emsi.PIGCA.common.enums.StatutUtilisateur;
import ma.emsi.PIGCA.utilisateur.entity.UtilisateurEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface UtilisateurRepository extends JpaRepository<UtilisateurEntity, Long> {
    public UtilisateurEntity findByEmail(String email);
    List<UtilisateurEntity> findByStatut(StatutUtilisateur statut);
    long countByRole(RoleUtilisateur role);
    @Query("SELECT COUNT(u) FROM UtilisateurEntity u WHERE u.role = :role AND u.dateInscription = :date")
    long countByRoleAndDate(@Param("role") RoleUtilisateur role, @Param("date") LocalDate date);
}
