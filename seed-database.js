"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const typeorm_1 = require("typeorm");
const category_entity_1 = require("./backend/src/modules/categories/entities/category.entity");
const event_entity_1 = require("./backend/src/modules/events/entities/event.entity");
const event_image_entity_1 = require("./backend/src/modules/events/entities/event-image.entity");
const user_entity_1 = require("./backend/src/modules/users/entities/user.entity");
const AppDataSource = new typeorm_1.DataSource({
    type: 'postgres',
    url: 'postgresql://postgres.wqamqvphsrqiudbiynpn:archibold2008@aws-0-us-east-1.pooler.supabase.com:5432/postgres',
    synchronize: false,
    entities: [category_entity_1.Category, event_entity_1.Event, event_image_entity_1.EventImage, user_entity_1.User],
    ssl: { rejectUnauthorized: false },
});
async function seed() {
    await AppDataSource.initialize();
    console.log('Connected to database');
    const categoryRepo = AppDataSource.getRepository(category_entity_1.Category);
    const eventRepo = AppDataSource.getRepository(event_entity_1.Event);
    const imageRepo = AppDataSource.getRepository(event_image_entity_1.EventImage);
    // Create categories
    const categories = [
        {
            name: 'Conciertos',
            description: 'Eventos musicales en vivo de diversos géneros',
        },
        {
            name: 'Talleres',
            description: 'Actividades educativas y prácticas para aprender nuevas habilidades',
        },
        {
            name: 'Deportes',
            description: 'Eventos deportivos, torneos y actividades físicas',
        },
        {
            name: 'Teatro y Artes',
            description: 'Obras de teatro, danza, performances y artes escénicas',
        },
        {
            name: 'Tecnología',
            description: 'Conferencias, hackathons y meetups tecnológicos',
        },
        {
            name: 'Gastronomía',
            description: 'Ferias gastronómicas, catas y experiencias culinarias',
        },
    ];
    console.log('Creating categories...');
    const createdCategories = [];
    for (const cat of categories) {
        const existing = await categoryRepo.findOne({ where: { name: cat.name } });
        if (!existing) {
            const created = categoryRepo.create(cat);
            await categoryRepo.save(created);
            createdCategories.push(created);
            console.log(`Created category: ${cat.name}`);
        }
        else {
            createdCategories.push(existing);
            console.log(`Category exists: ${cat.name}`);
        }
    }
    // Create events
    const events = [
        {
            name: 'Festival de Verano 2024',
            description: 'El festival más grande del año con artistas nacionales e internacionales. 3 días de música continua en el parque central.',
            date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
            location: 'Parque Central, Ciudad',
            price: 89.99,
            capacity: 5000,
            category: createdCategories.find(c => c.name === 'Conciertos'),
            images: ['https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800'],
        },
        {
            name: 'Concierto de Jazz Nocturno',
            description: 'Una noche íntima con los mejores músicos de jazz de la ciudad. Ambiente relajado con copa de bienvenida.',
            date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days
            location: 'Teatro Municipal',
            price: 45.00,
            capacity: 300,
            category: createdCategories.find(c => c.name === 'Conciertos'),
            images: ['https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=800'],
        },
        {
            name: 'Taller de Pintura al Óleo',
            description: 'Aprende técnicas básicas y avanzadas de pintura al óleo. Materiales incluidos. No se requiere experiencia previa.',
            date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
            location: 'Centro Cultural La Casa del Arte',
            price: 120.00,
            capacity: 20,
            category: createdCategories.find(c => c.name === 'Talleres'),
            images: ['https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800'],
        },
        {
            name: 'Bootcamp de Programación React',
            description: 'Intensivo de 3 días para aprender React desde cero hasta nivel intermedio. Incluye certificado y proyecto final.',
            date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days
            location: 'Coworking TechHub',
            price: 299.00,
            capacity: 30,
            category: createdCategories.find(c => c.name === 'Tecnología'),
            images: ['https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800'],
        },
        {
            name: 'Torneo de Fútbol 5v5',
            description: 'Torneo amateur de fútbol 5. Inscripción por equipos. Premios para los 3 primeros puestos. Árbitros certificados.',
            date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days
            location: 'Complejo Deportivo Los Olivos',
            price: 150.00,
            capacity: 16,
            category: createdCategories.find(c => c.name === 'Deportes'),
            images: ['https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=800'],
        },
        {
            name: 'Yoga al Amanecer en la Playa',
            description: 'Sesión de yoga guiada al amanecer con vista al mar. Todos los niveles bienvenidos. Trae tu esterilla.',
            date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days
            location: 'Playa del Sol',
            price: 0,
            capacity: 50,
            category: createdCategories.find(c => c.name === 'Deportes'),
            images: ['https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800'],
        },
        {
            name: 'Hamlet - Teatro Clásico',
            description: 'La obra maestra de Shakespeare interpretada por la compañía nacional de teatro. Versión contemporánea.',
            date: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), // 20 days
            location: 'Gran Teatro Nacional',
            price: 65.00,
            capacity: 800,
            category: createdCategories.find(c => c.name === 'Teatro y Artes'),
            images: ['https://images.unsplash.com/photo-1503095396549-807759245b35?w=800'],
        },
        {
            name: 'Feria Gastronómica Internacional',
            description: 'Más de 50 puestos de comida de todo el mundo. Shows de cocina en vivo, catas de vino y talleres infantiles.',
            date: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000), // 25 days
            location: 'Recinto Ferial ExpoCity',
            price: 15.00,
            capacity: 3000,
            category: createdCategories.find(c => c.name === 'Gastronomía'),
            images: ['https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800'],
        },
        {
            name: 'Meetup Developers: IA Generativa',
            description: 'Charlas y networking sobre las últimas tendencias en IA generativa. Ponentes de empresas tech líderes.',
            date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days
            location: 'Oficinas Google Cloud',
            price: 0,
            capacity: 100,
            category: createdCategories.find(c => c.name === 'Tecnología'),
            images: ['https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800'],
        },
        {
            name: 'Taller de Cerámica Artesanal',
            description: 'Crea tus propias piezas de cerámica con técnicas tradicionales. Horneado incluido. Llevarás 3 piezas a casa.',
            date: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000), // 12 days
            location: 'Taller ArteBarro',
            price: 85.00,
            capacity: 12,
            category: createdCategories.find(c => c.name === 'Talleres'),
            images: ['https://images.unsplash.com/photo-1578654154834-77c7a5e0b2a6?w=800'],
        },
    ];
    console.log('Creating events...');
    for (const evt of events) {
        if (!evt.category)
            continue;
        const existing = await eventRepo.findOne({ where: { name: evt.name } });
        if (!existing) {
            const { images, category, ...eventData } = evt;
            const createdEvent = eventRepo.create({
                ...eventData,
                category,
                categoryId: category.id,
            });
            await eventRepo.save(createdEvent);
            // Add images
            for (const imgUrl of images) {
                const image = imageRepo.create({
                    url: imgUrl,
                    order: 0,
                    event: createdEvent,
                    eventId: createdEvent.id,
                });
                await imageRepo.save(image);
            }
            console.log(`Created event: ${evt.name}`);
        }
        else {
            console.log(`Event exists: ${evt.name}`);
        }
    }
    console.log('Seed completed!');
    await AppDataSource.destroy();
}
seed().catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
});
