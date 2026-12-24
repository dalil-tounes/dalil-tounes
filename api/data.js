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

    res.status(200).json({ categories, specialites });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
