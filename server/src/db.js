const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const { monasteriesData } = require('../prisma/seed');

let prisma;
let isPostgresAvailable = false;

try {
  prisma = new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error']
  });
} catch (err) {
  console.warn("PrismaClient initialization warning:", err.message);
}

// In-Memory store for graceful standalone development / testing when Postgres is not running
const inMemoryStore = {
  users: [],
  monasteries: [],
  archiveItems: [],
  virtualTours: [],
  festivals: []
};

// Seed in-memory store synchronously
async function initInMemoryStore() {
  if (inMemoryStore.monasteries.length > 0) return;

  const adminHash = bcrypt.hashSync("Admin123!", 10);
  const visitorHash = bcrypt.hashSync("Visitor123!", 10);

  inMemoryStore.users.push(
    {
      id: "usr_admin",
      email: "admin@monastery360.org",
      password: adminHash,
      name: "Heritage Administrator",
      role: "ADMIN",
      createdAt: new Date()
    },
    {
      id: "usr_visitor",
      email: "visitor@monastery360.org",
      password: visitorHash,
      name: "Tashi Namgyal",
      role: "VISITOR",
      createdAt: new Date()
    }
  );

  for (let i = 0; i < monasteriesData.length; i++) {
    const m = monasteriesData[i];
    const mId = `mon_${m.slug}`;
    const monRecord = {
      id: mId,
      name: m.name,
      slug: m.slug,
      sect: m.sect,
      era: m.era,
      latitude: m.latitude,
      longitude: m.longitude,
      address: m.address,
      timings: m.timings,
      description: m.description,
      history: m.history,
      images: m.images,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    inMemoryStore.monasteries.push(monRecord);

    for (let f = 0; f < m.festivals.length; f++) {
      inMemoryStore.festivals.push({
        id: `fest_${m.slug}_${f}`,
        name: m.festivals[f].name,
        date: m.festivals[f].date,
        description: m.festivals[f].description,
        monasteryId: mId
      });
    }

    for (let t = 0; t < m.virtualTours.length; t++) {
      inMemoryStore.virtualTours.push({
        id: `tour_${m.slug}_${t}`,
        monasteryId: mId,
        panoramaUrl: m.virtualTours[t].panoramaUrl,
        hotspots: m.virtualTours[t].hotspots,
        createdAt: new Date()
      });
    }

    for (let a = 0; a < m.archiveItems.length; a++) {
      inMemoryStore.archiveItems.push({
        id: `arch_${m.slug}_${a}`,
        title: m.archiveItems[a].title,
        category: m.archiveItems[a].category,
        description: m.archiveItems[a].description,
        fileUrl: m.archiveItems[a].fileUrl,
        fileType: m.archiveItems[a].fileType,
        monasteryId: mId,
        createdAt: new Date()
      });
    }
  }
}

initInMemoryStore();

async function checkDatabaseConnection() {
  if (!prisma) return false;
  try {
    await prisma.$queryRaw`SELECT 1`;
    isPostgresAvailable = true;
    console.log("Connected to PostgreSQL via Prisma successfully.");
    return true;
  } catch (err) {
    isPostgresAvailable = false;
    console.log("PostgreSQL not reached, using verified in-memory fallback store:", err.message);
    return false;
  }
}

// Universal database client that proxies to Prisma when PostgreSQL is connected,
// or fallback in-memory store otherwise.
const db = {
  prisma,
  isPostgresAvailable: () => isPostgresAvailable,
  checkConnection: checkDatabaseConnection,

  user: {
    findUnique: async ({ where }) => {
      if (isPostgresAvailable) {
        return prisma.user.findUnique({ where });
      }
      return inMemoryStore.users.find(u => 
        (where.id && u.id === where.id) || (where.email && u.email === where.email)
      ) || null;
    },
    create: async ({ data }) => {
      if (isPostgresAvailable) {
        return prisma.user.create({ data });
      }
      const newUser = {
        id: `usr_${Date.now()}`,
        email: data.email,
        password: data.password,
        name: data.name,
        role: data.role || "VISITOR",
        createdAt: new Date()
      };
      inMemoryStore.users.push(newUser);
      return newUser;
    }
  },

  monastery: {
    findMany: async (args = {}) => {
      if (isPostgresAvailable) {
        return prisma.monastery.findMany(args);
      }
      let results = [...inMemoryStore.monasteries];
      const where = args.where;
      if (where) {
        if (where.sect) {
          results = results.filter(m => m.sect.toLowerCase() === where.sect.toLowerCase());
        }
        if (where.address && where.address.contains) {
          const districtFilter = where.address.contains.toLowerCase();
          results = results.filter(m => m.address.toLowerCase().includes(districtFilter));
        }
        if (where.OR) {
          results = results.filter(m => {
            return where.OR.some(clause => {
              if (clause.name?.contains) {
                return m.name.toLowerCase().includes(clause.name.contains.toLowerCase());
              }
              if (clause.description?.contains) {
                return m.description.toLowerCase().includes(clause.description.contains.toLowerCase());
              }
              return false;
            });
          });
        }
      }
      return results;
    },
    findUnique: async ({ where, include }) => {
      if (isPostgresAvailable) {
        return prisma.monastery.findUnique({ where, include });
      }
      const item = inMemoryStore.monasteries.find(m => 
        (where.slug && m.slug === where.slug) || (where.id && m.id === where.id)
      );
      if (!item) return null;

      const res = { ...item };
      if (include) {
        if (include.virtualTours) {
          res.virtualTours = inMemoryStore.virtualTours.filter(t => t.monasteryId === item.id);
        }
        if (include.festivals) {
          res.festivals = inMemoryStore.festivals.filter(f => f.monasteryId === item.id);
        }
        if (include.archiveItems) {
          res.archiveItems = inMemoryStore.archiveItems.filter(a => a.monasteryId === item.id);
        }
      }
      return res;
    },
    create: async ({ data }) => {
      if (isPostgresAvailable) {
        return prisma.monastery.create({ data });
      }
      const newItem = {
        id: `mon_${Date.now()}`,
        name: data.name,
        slug: data.slug,
        description: data.description,
        history: data.history,
        sect: data.sect,
        era: data.era,
        latitude: parseFloat(data.latitude),
        longitude: parseFloat(data.longitude),
        address: data.address,
        timings: data.timings,
        images: data.images || [],
        createdAt: new Date(),
        updatedAt: new Date()
      };
      inMemoryStore.monasteries.push(newItem);
      return newItem;
    },
    update: async ({ where, data }) => {
      if (isPostgresAvailable) {
        return prisma.monastery.update({ where, data });
      }
      const idx = inMemoryStore.monasteries.findIndex(m => 
        (where.id && m.id === where.id) || (where.slug && m.slug === where.slug)
      );
      if (idx === -1) throw new Error("Monastery not found");
      const updated = {
        ...inMemoryStore.monasteries[idx],
        ...data,
        updatedAt: new Date()
      };
      inMemoryStore.monasteries[idx] = updated;
      return updated;
    },
    delete: async ({ where }) => {
      if (isPostgresAvailable) {
        return prisma.monastery.delete({ where });
      }
      const idx = inMemoryStore.monasteries.findIndex(m => 
        (where.id && m.id === where.id) || (where.slug && m.slug === where.slug)
      );
      if (idx === -1) throw new Error("Monastery not found");
      const [removed] = inMemoryStore.monasteries.splice(idx, 1);
      // Cascade delete relations
      inMemoryStore.festivals = inMemoryStore.festivals.filter(f => f.monasteryId !== removed.id);
      inMemoryStore.virtualTours = inMemoryStore.virtualTours.filter(t => t.monasteryId !== removed.id);
      inMemoryStore.archiveItems = inMemoryStore.archiveItems.filter(a => a.monasteryId !== removed.id);
      return removed;
    }
  },

  archiveItem: {
    findMany: async ({ where = {}, include } = {}) => {
      if (isPostgresAvailable) {
        return prisma.archiveItem.findMany({ where, include });
      }
      let items = [...inMemoryStore.archiveItems];
      if (where.monasteryId) {
        items = items.filter(a => a.monasteryId === where.monasteryId);
      }
      if (where.category) {
        items = items.filter(a => a.category === where.category);
      }
      if (include && include.monastery) {
        items = items.map(a => ({
          ...a,
          monastery: inMemoryStore.monasteries.find(m => m.id === a.monasteryId)
        }));
      }
      return items;
    },
    create: async ({ data, include }) => {
      if (isPostgresAvailable) {
        return prisma.archiveItem.create({ data, include });
      }
      const item = {
        id: `arch_${Date.now()}`,
        title: data.title,
        category: data.category,
        description: data.description,
        fileUrl: data.fileUrl,
        fileType: data.fileType || "image/jpeg",
        monasteryId: data.monasteryId,
        createdAt: new Date()
      };
      inMemoryStore.archiveItems.push(item);
      if (include && include.monastery) {
        item.monastery = inMemoryStore.monasteries.find(m => m.id === item.monasteryId);
      }
      return item;
    }
  },

  virtualTour: {
    findMany: async ({ where } = {}) => {
      if (isPostgresAvailable) {
        return prisma.virtualTour.findMany({ where });
      }
      if (where && where.monasteryId) {
        return inMemoryStore.virtualTours.filter(t => t.monasteryId === where.monasteryId);
      }
      return inMemoryStore.virtualTours;
    }
  },

  festival: {
    findMany: async ({ where, orderBy } = {}) => {
      if (isPostgresAvailable) {
        return prisma.festival.findMany({ where, orderBy });
      }
      let items = [...inMemoryStore.festivals];
      if (where && where.monasteryId) {
        items = items.filter(f => f.monasteryId === where.monasteryId);
      }
      return items;
    }
  }
};

module.exports = db;
