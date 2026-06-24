package ma.emsi.PIGCA.security.service;

import ma.emsi.PIGCA.utilisateur.entity.UtilisateurEntity;
import ma.emsi.PIGCA.utilisateur.repository.UtilisateurRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class CustomUserService implements UserDetailsService {

    //injection repo
    private final UtilisateurRepository utilisateurRepository;
    public CustomUserService(UtilisateurRepository utilisateurRepository) {
        this.utilisateurRepository = utilisateurRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        UtilisateurEntity userExistant = utilisateurRepository.findByEmail(email);

        if (userExistant == null) {
            throw new UsernameNotFoundException(email);
        }
        return userExistant;
    }

}
