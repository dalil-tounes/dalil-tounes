import { neon } from '@neondatabase/serverless';

const USERS = {
  admin:  { pass: 'bousla-74',  name: 'الأدمن', admin: true },
  mbarka: { pass: 'yasmin-47',  name: 'مباركة' },
  dhaw:   { pass: 'zitouna-82', name: 'ضو' },
  hadda:  { pass: 'bhar-63',    name: 'حدّة' }
};

const STATUTS = ['en_attente','validé','pas_reponse','numero_faux','deplace','refuse','ferme'];

export default async function handler(req, res) {
  const user = USERS[String(req.headers['x-user'] || '').toLowerCase()];
  if (!user || user.pass !== req.headers['x-pass']) {
    return res.status(401).json({ error: 'الدخول مرفوض' });
  }

  try {
    const sql = neon(process.env.DATABASE_URL);

    await sql`ALTER TABLE clients ADD COLUMN IF NOT EXISTS delegation TEXT`;
    await sql`ALTER TABLE clients ADD COLUMN IF NOT EXISTS imada TEXT`;
    await sql`ALTER TABLE clients ADD COLUMN IF NOT EXISTS note_saisie TEXT`;
    await sql`
      CREATE TABLE IF NOT EXISTS saisie_log (
        id SERIAL PRIMARY KEY,
        client_id INTEGER,
        worker TEXT,
        resultat TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )`;

    if (req.method === 'GET') {
      const clients = await sql`
        SELECT c.id, c.nom, c.telephone, c.adresse, c.ville, c.gouvernorat,
               c.delegation, c.imada, c.description, c.statut, c.note_saisie,
               c.code_client, s.nom_ar AS specialite
        FROM clients c
        LEFT JOIN specialites s ON s.id = c.specialite_id
        ORDER BY c.id DESC`;
      const log = await sql`
        SELECT client_id, worker, resultat, created_at
        FROM saisie_log ORDER BY id DESC LIMIT 500`;
      return res.status(200).json({ ok: true, me: user.name, admin: !!user.admin, clients, log });
    }

    if (req.method === 'PATCH') {
      const { id, telephone, adresse, ville, gouvernorat, delegation, imada, note_saisie, statut } = req.body;
      if (!id) return res.status(400).json({ error: 'id ناقص' });
      if (statut && !STATUTS.includes(statut)) return res.status(400).json({ error: 'حالة غير معروفة' });

      const rows = await sql`
        UPDATE clients SET
          telephone = COALESCE(${telephone ?? null}, telephone),
          adresse = COALESCE(${adresse ?? null}, adresse),
          ville = COALESCE(${ville ?? null}, ville),
          gouvernorat = COALESCE(${gouvernorat ?? null}, gouvernorat),
          delegation = COALESCE(${delegation ?? null}, delegation),
          imada = COALESCE(${imada ?? null}, imada),
          note_saisie = COALESCE(${note_saisie ?? null}, note_saisie),
          statut = COALESCE(${statut ?? null}, statut)
        WHERE id = ${id}
        RETURNING id, statut`;

      if (statut) {
        await sql`INSERT INTO saisie_log (client_id, worker, resultat)
                  VALUES (${id}, ${user.name}, ${statut})`;
      }
      return res.status(200).json({ ok: true, client: rows[0] });
    }

    if (req.method === 'DELETE') {
      if (!user.admin) return res.status(403).json({ error: 'الفسخ للأدمن برك' });
      await sql`DELETE FROM clients WHERE id = ${req.body.id}`;
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Méthode non autorisée' });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
