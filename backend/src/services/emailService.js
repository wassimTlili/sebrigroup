import transporter from '../config/email.js';

export async function sendInvoiceCreated(facture, client) {
  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to: client.email,
      subject: `Facture ${facture.numeroFacture} - Sebri Group`,
      html: `
        <h2>Nouvelle Facture</h2>
        <p>Bonjour ${client.nom},</p>
        <p>Une nouvelle facture a ete creee :</p>
        <ul>
          <li><strong>Numero :</strong> ${facture.numeroFacture}</li>
          <li><strong>Quantite :</strong> ${facture.quantiteSable} tonnes</li>
          <li><strong>Prix unitaire :</strong> ${facture.prixUnitaire} TND</li>
          <li><strong>Total :</strong> ${facture.total} TND</li>
        </ul>
        <p>Cordialement,<br>Sebri Group</p>
      `,
    });
  } catch (err) {
    console.error('Email error (invoice created):', err.message);
  }
}

export async function sendDeliveryCompleted(livraison, facture, client) {
  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to: client.email,
      subject: `Livraison completee - Facture ${facture.numeroFacture}`,
      html: `
        <h2>Livraison Completee</h2>
        <p>Bonjour ${client.nom},</p>
        <p>Votre livraison a ete effectuee :</p>
        <ul>
          <li><strong>Quantite livree :</strong> ${livraison.quantiteLivree} tonnes</li>
          <li><strong>Adresse :</strong> ${livraison.adresseLivraison}</li>
          <li><strong>Date :</strong> ${new Date(livraison.dateLivraison).toLocaleDateString('fr-FR')}</li>
        </ul>
        <p>Cordialement,<br>Sebri Group</p>
      `,
    });
  } catch (err) {
    console.error('Email error (delivery completed):', err.message);
  }
}

export async function sendAdminNotification(subject, body) {
  try {
    if (!process.env.SMTP_USER) return;
    await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to: process.env.SMTP_USER,
      subject: `[Sebri Admin] ${subject}`,
      html: body,
    });
  } catch (err) {
    console.error('Email error (admin notification):', err.message);
  }
}
