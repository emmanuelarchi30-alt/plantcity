"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const pg_1 = __importDefault(require("pg"));
const { Pool } = pg_1.default;
const pool = new Pool({
    connectionString: 'postgresql://postgres.wqamqvphsrqiudbiynpn:archibold2008@aws-0-us-east-1.pooler.supabase.com:5432/postgres',
    ssl: { rejectUnauthorized: false },
});
async function seed() {
    const client = await pool.connect();
    console.log('Connected to database');
    try {
        // Create categories
        const categories = [
            { name: 'Conciertos', description: 'Eventos musicales en vivo de diversos géneros' },
            { name: 'Talleres', description: 'Actividades educativas y prácticas para aprender nuevas habilidades' },
            { name: 'Deportes', description: 'Eventos deportivos, torneos y actividades físicas' },
            { name: 'Teatro y Artes', description: 'Obras de teatro, danza, performances y artes escénicas' },
            { name: 'Tecnología', description: 'Conferencias, hackathons y meetups tecnológicos' },
            { name: 'Gastronomía', description: 'Ferias gastronómicas, catas y experiencias culinarias' },
        ];
        console.log('Creating categories...');
        const categoryIds = {};
        for (const cat of categories) {
            const result = await client.query(`INSERT INTO categories (name, description) VALUES ($1, $2) 
         ON CONFLICT (name) DO UPDATE SET description = $2 
         RETURNING id`, [cat.name, cat.description]);
            categoryIds[cat.name] = result.rows[0].id;
            console.log(`Category: ${cat.name} -> ${result.rows[0].id}`);
        }
        // Create events
        const events = [
            {
                name: 'Festival de Verano 2024',
                description: 'El festival más grande del año con artistas nacionales e internacionales. 3 días de música continua en el parque central.',
                date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
                location: 'Parque Central, Ciudad',
                price: 89.99,
                capacity: 5000,
                categoryId: categoryIds['Conciertos'],
                imageUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800',
            },
            {
                name: 'Concierto de Jazz Nocturno',
                description: 'Una noche íntima con los mejores músicos de jazz de la ciudad. Ambiente relajado con copa de bienvenida.',
                date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
                location: 'Teatro Municipal',
                price: 45.00,
                capacity: 300,
                categoryId: categoryIds['Conciertos'],
                imageUrl: 'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=800',
            },
            {
                name: 'Taller de Pintura al Óleo',
                description: 'Aprende técnicas básicas y avanzadas de pintura al óleo. Materiales incluidos. No se requiere experiencia previa.',
                date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                location: 'Centro Cultural La Casa del Arte',
                price: 120.00,
                capacity: 20,
                categoryId: categoryIds['Talleres'],
                imageUrl: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800',
            },
            {
                name: 'Bootcamp de Programación React',
                description: 'Intensivo de 3 días para aprender React desde cero hasta nivel intermedio. Incluye certificado y proyecto final.',
                date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
                location: 'Coworking TechHub',
                price: 299.00,
                capacity: 30,
                categoryId: categoryIds['Tecnología'],
                imageUrl: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800',
            },
            {
                name: 'Torneo de Fútbol 5v5',
                description: 'Torneo amateur de fútbol 5. Inscripción por equipos. Premios para los 3 primeros puestos. Árbitros certificados.',
                date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
                location: 'Complejo Deportivo Los Olivos',
                price: 150.00,
                capacity: 16,
                categoryId: categoryIds['Deportes'],
                imageUrl: 'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=800',
            },
            {
                name: 'Yoga al Amanecer en la Playa',
                description: 'Sesión de yoga guiada al amanecer con vista al mar. Todos los niveles bienvenidos. Trae tu esterilla.',
                date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
                location: 'Playa del Sol',
                price: 0,
                capacity: 50,
                categoryId: categoryIds['Deportes'],
                imageUrl: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800',
            },
            {
                name: 'Hamlet - Teatro Clásico',
                description: 'La obra maestra de Shakespeare interpretada por la compañía nacional de teatro. Versión contemporánea.',
                date: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(),
                location: 'Gran Teatro Nacional',
                price: 65.00,
                capacity: 800,
                categoryId: categoryIds['Teatro y Artes'],
                imageUrl: 'https://images.unsplash.com/photo-1503095396549-807759245b35?w=800',
            },
            {
                name: 'Feria Gastronómica Internacional',
                description: 'Más de 50 puestos de comida de todo el mundo. Shows de cocina en vivo, catas de vino y talleres infantiles.',
                date: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString(),
                location: 'Recinto Ferial ExpoCity',
                price: 15.00,
                capacity: 3000,
                categoryId: categoryIds['Gastronomía'],
                imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800',
            },
            {
                name: 'Meetup Developers: IA Generativa',
                description: 'Charlas y networking sobre las últimas tendencias en IA generativa. Ponentes de empresas tech líderes.',
                date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
                location: 'Oficinas Google Cloud',
                price: 0,
                capacity: 100,
                categoryId: categoryIds['Tecnología'],
                imageUrl: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800',
            },
            {
                name: 'Taller de Cerámica Artesanal',
                description: 'Crea tus propias piezas de cerámica con técnicas tradicionales. Horneado incluido. Llevarás 3 piezas a casa.',
                date: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString(),
                location: 'Taller ArteBarro',
                price: 85.00,
                capacity: 12,
                categoryId: categoryIds['Talleres'],
                imageUrl: 'https://images.unsplash.com/photo-1578654154834-77c7a5e0b2a6?w=800',
            },
        ];
        console.log('Creating events...');
        for (const evt of events) {
            const eventResult = await client.query(`INSERT INTO events (name, description, date, location, price, capacity, category_id) 
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (name) DO NOTHING
         RETURNING id`, [evt.name, evt.description, evt.date, evt.location, evt.price, evt.capacity, evt.categoryId]);
            if (eventResult.rows.length > 0) {
                const eventId = eventResult.rows[0].id;
                await client.query(`INSERT INTO event_images (url, "order", event_id) VALUES ($1, 0, $2)`, [evt.imageUrl, eventId]);
                console.log(`Created event: ${evt.name} -> ${eventId}`);
            }
            else {
                console.log(`Event exists: ${evt.name}`);
            }
        }
        console.log('Seed completed successfully!');
    }
    catch (error) {
        console.error('Seed error:', error);
    }
    finally {
        client.release();
        await pool.end();
    }
}
seed();
