import { neon } from '@netlify/neon';

const sql = neon(); // Utilise automatiquement NETLIFY_DATABASE_URL

export default async (req) => {
  try {
    // Crée la table si elle n'existe pas encore
    await sql`
      CREATE TABLE IF NOT EXISTS accounts (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE,
        data JSONB DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `;

    // GET : récupérer tous les comptes
    if (req.method === 'GET') {
      const accounts = await sql`
        SELECT id, name, email, data, created_at
        FROM accounts
        ORDER BY created_at DESC;
      `;
      return Response.json(accounts);
    }

    // POST : créer ou mettre à jour un compte
    if (req.method === 'POST') {
      const body = await req.json();
      const { id, name, email = null, data = {} } = body;

      if (!id || !name) {
        return Response.json(
          { error: 'id et name sont requis.' },
          { status: 400 }
        );
      }

      const [account] = await sql`
        INSERT INTO accounts (id, name, email, data)
        VALUES (${id}, ${name}, ${email}, ${JSON.stringify(data)}::jsonb)
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          email = EXCLUDED.email,
          data = EXCLUDED.data
        RETURNING id, name, email, data, created_at;
      `;

      return Response.json(account, { status: 201 });
    }

    return Response.json({ error: 'Méthode non autorisée' }, { status: 405 });
  } catch (error) {
    console.error('Erreur Netlify DB :', error);
    return Response.json(
      { error: 'Erreur serveur base de données' },
      { status: 500 }
    );
  }
};