package ma.emsi.PIGCA.administrateur.service;

import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private static final Logger LOGGER = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    @Value("${spring.mail.password:}")
    private String mailPassword;

    public boolean envoyerEmailValidation(String destinataire, String nom) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(destinataire);
        message.setSubject("Food Bridge - Votre compte a ete valide");
        message.setText(
                "Bonjour " + nom + ",\n\n" +
                        "Votre compte Food Bridge a ete valide par notre equipe.\n\n" +
                        "Vous pouvez maintenant vous connecter et acceder a la plateforme.\n\n" +
                        "Bienvenue dans la communaute Food Bridge !\n\n" +
                        "L'equipe Food Bridge"
        );
        return envoyer(message, destinataire);
    }

    public boolean envoyerEmailRefus(String destinataire, String nom) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(destinataire);
        message.setSubject("Food Bridge - Votre demande d'inscription");
        message.setText(
                "Bonjour " + nom + ",\n\n" +
                        "Apres examen de votre dossier, votre demande d'inscription a ete refusee.\n\n" +
                        "Pour plus d'informations, veuillez contacter notre equipe.\n\n" +
                        "Cordialement,\n" +
                        "L'equipe Food Bridge"
        );
        return envoyer(message, destinataire);
    }

    public void envoyerEmailOffreAcceptee(String destinataire, String nomLivreur, Long idCollecte) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(destinataire);
        message.setSubject("PIGCA - Votre offre de livraison a ete acceptee");
        message.setText(
                "Bonjour " + nomLivreur + ",\n\n" +
                        "Votre offre pour la collecte #" + idCollecte + " a ete acceptee par l'association.\n\n" +
                        "Connectez-vous a votre tableau de bord livreur pour lancer la livraison.\n\n" +
                        "Merci pour votre engagement humanitaire.\n\n" +
                        "L'equipe PIGCA"
        );
        envoyer(message, destinataire);
    }

    private boolean envoyer(SimpleMailMessage message, String destinataire) {
        if (mailUsername == null || mailUsername.isBlank() || mailPassword == null || mailPassword.isBlank()) {
            LOGGER.warn("Email non envoye a {} : MAIL_USERNAME ou MAIL_PASSWORD absent", destinataire);
            return false;
        }

        message.setFrom(mailUsername);
        try {
            mailSender.send(message);
            return true;
        } catch (MailException exception) {
            LOGGER.error("Echec de l'envoi de l'email a {}", destinataire, exception);
            return false;
        }
    }
}
