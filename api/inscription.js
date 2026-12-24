import { neon } from '@neondatabase/serverless';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'POST only' });
  }

  try {
    const { nom, specialite_id, telephone, adresse, ville, gouvernorat, description } = req.body;

    if (!nom || !specialite_id || !telephone || !ville || !gouvernorat) {
      return res.status(400).json({ error: 'Champs obligatoires manquants' });
    }

    const sql = neon(process.env.DATABASE_URL);
    const code_client = 'WEB-' + Date.now().toString().slice(-8);

    const rows = await sql`
      INSERT INTO clients
        (nom, specialite_id, telephone, adresse, ville, gouvernorat, description, statut, code_client)
      VALUES
        (${nom}, ${specialite_id}, ${telephone}, ${adresse || null}, ${ville}, ${gouvernorat}, ${description || null}, 'en_attente', ${code_client})
      RETURNING id, nom, statut, code_client
    `;

    res.status(201).json({ ok: true, client: rows[0] });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
