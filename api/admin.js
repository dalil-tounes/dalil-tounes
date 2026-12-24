import { neon } from '@neondatabase/serverless';

export default async function handler(req, res) {
  if (req.headers['x-admin-key'] !== process.env.ADMINKEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const sql = neon(process.env.DATABASE_URL);

  try {
    if (req.method === 'GET') {
      const pending = await sql`
        SELECT c.id, c.nom, c.telephone, c.adresse, c.ville,
               c.gouvernorat, c.description, c.code_client,
               s.nom_ar AS specialite
        FROM clients c
        LEFT JOIN specialites s ON s.id = c.specialite_id
        WHERE c.statut = 'en_attente'
        ORDER BY c.id
      `;
      return res.status(200).json({ pending });
    }

    if (req.method === 'POST') {
      const { id, action } = req.body;
      const statut = action === 'approve' ? 'validé' : 'refusé';
      const rows = await sql`
        UPDATE clients SET statut = ${statut}
        WHERE id = ${id}
        RETURNING id, nom, statut
      `;
      return res.status(200).json({ ok: true, client: rows[0] });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
