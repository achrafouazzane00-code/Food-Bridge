package ma.emsi.PIGCA.administrateur.service;

import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    public void envoyerEmailValidation(String destinataire, String nom) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(destinataire);
        message.setSubject("Food Bridge — Votre compte a été validé ✅");
        message.setText(
                "Bonjour " + nom + ",\n\n" +
                        "Nous avons le plaisir de vous informer que votre compte Food Bridge a été validé par notre équipe.\n\n" +
                        "Vous pouvez maintenant vous connecter et accéder à toutes les fonctionnalités de la plateforme.\n\n" +
                        "Bienvenue dans la communauté Food Bridge !\n\n" +
                        "L'équipe Food Bridge"
        );
        mailSender.send(message);
    }

    public void envoyerEmailRefus(String destinataire, String nom) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(destinataire);
        message.setSubject("Food Bridge — Votre demande d'inscription");
        message.setText(
                "Bonjour " + nom + ",\n\n" +
                        "Après examen de votre dossier, nous sommes dans l'obligation de vous informer que votre demande d'inscription a été refusée.\n\n" +
                        "Pour plus d'informations, veuillez contacter notre équipe.\n\n" +
                        "Cordialement,\n" +
                        "L'équipe Food Bridge"
        );
        mailSender.send(message);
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
        mailSender.send(message);
    }
}
