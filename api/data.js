import { neon } from '@neondatabase/serverless';

export default async function handler(req, res) {
  try {
    const sql = neon(process.env.DATABASE_URL);

    const categories = await sql`
      SELECT id, nom_ar, nom_fr, icon
      FROM categories
      ORDER BY id
    `;

    const specialites = await sql`
      SELECT id, categorie_principale_id, categorie_secondaire_id,
             nom_ar, nom_fr, description, synonymes, icon
      FROM specialites
      ORDER BY id
    `;

    const clients = await sql`
      SELECT c.id, c.nom, c.specialite_id, c.telephone,
             c.adresse, c.ville, c.gouvernorat, c.description,
             COALESCE(ROUND(AVG(r.note)::numeric, 1), 0)::float AS average_rating
      FROM clients c
      LEFT JOIN reviews r ON r.client_id = c.id
      GROUP BY c.id
      ORDER BY c.id
    `;

    res.status(200).json({ categories, specialites, clients });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}import { neon } from '@neondatabase/serverless';

export default async function handler(req, res) {
  try {
    const sql = neon(process.env.DATABASE_URL);

    const categories = await sql`
      SELECT id, nom_ar, nom_fr, icon
      FROM categories
      ORDER BY id
    `;

    const specialites = await sql`
      SELECT id, categorie_principale_id, categorie_secondaire_id,
             nom_ar, nom_fr, description, synonymes, icon
      FROM specialites
      ORDER BY id
    `;

    res.status(200).json({ categories, specialites });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
