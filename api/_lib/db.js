const { neon } = require('@neondatabase/serverless');

let sqlClient = null;

function getSql() {
    if (!sqlClient) {
        const connectionString =
            process.env.DATABASE_URL ||
            process.env.POSTGRES_URL ||
            process.env.POSTGRES_URL_NON_POOLING;
        if (!connectionString) {
            throw new Error(
                'No database connection string found. Set DATABASE_URL (or connect Vercel Postgres/Neon to this project).'
            );
        }
        sqlClient = neon(connectionString);
    }
    return sqlClient;
}

async function ensureSchema() {
    const sql = getSql();
    await sql`
        CREATE TABLE IF NOT EXISTS content_sections (
            section_key TEXT PRIMARY KEY,
            data JSONB NOT NULL,
            updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
    `;
}

async function getSection(sectionKey) {
    const sql = getSql();
    await ensureSchema();
    const rows = await sql`SELECT data FROM content_sections WHERE section_key = ${sectionKey}`;
    return rows.length > 0 ? rows[0].data : null;
}

async function setSection(sectionKey, data) {
    const sql = getSql();
    await ensureSchema();
    await sql`
        INSERT INTO content_sections (section_key, data, updated_at)
        VALUES (${sectionKey}, ${JSON.stringify(data)}::jsonb, now())
        ON CONFLICT (section_key)
        DO UPDATE SET data = ${JSON.stringify(data)}::jsonb, updated_at = now()
    `;
}

// Atomic increment so concurrent visits never lose a count to a race between
// two read-then-write requests.
async function incrementVisitCount() {
    const sql = getSql();
    await ensureSchema();
    const rows = await sql`
        INSERT INTO content_sections (section_key, data, updated_at)
        VALUES ('stats', jsonb_build_object('visitCount', 1), now())
        ON CONFLICT (section_key)
        DO UPDATE SET
            data = jsonb_set(
                content_sections.data,
                '{visitCount}',
                to_jsonb(COALESCE((content_sections.data->>'visitCount')::int, 0) + 1)
            ),
            updated_at = now()
        RETURNING data
    `;
    return rows[0].data;
}

module.exports = { getSql, ensureSchema, getSection, setSection, incrementVisitCount };
