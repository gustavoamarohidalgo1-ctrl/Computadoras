import * as SQLite from 'expo-sqlite';
import { Order } from '../context/CartContext';

let db: SQLite.SQLiteDatabase | null = null;

export interface DBOrderRow {
  id: string;
  date: string;
  total: number;
  items: string;
}

export interface DBFavoriteRow {
  id: string;
}

export interface DBReviewRow {
  id: string;
  productId: string;
  username: string;
  rating: number;
  comment: string;
  date: string;
}

export interface DBAchievementRow {
  id: string;
  date: string;
}

export const initDB = async () => {
  if (db) return;
  
  db = await SQLite.openDatabaseAsync('store.db');

  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY NOT NULL,
      date TEXT NOT NULL,
      total REAL NOT NULL,
      items TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS favorites (
      id TEXT PRIMARY KEY NOT NULL
    );
    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY NOT NULL,
      productId TEXT NOT NULL,
      username TEXT NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      date TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS achievements (
      id TEXT PRIMARY KEY NOT NULL,
      date TEXT NOT NULL
    );
  `);
};

export const getOrdersFromDB = async (): Promise<Order[]> => {
  if (!db) await initDB();
  const allRows = await db!.getAllAsync<DBOrderRow>('SELECT * FROM orders ORDER BY date DESC');
  
  return allRows.map((row) => ({
    id: row.id,
    date: row.date,
    total: row.total,
    items: JSON.parse(row.items),
  }));
};

export const saveOrderToDB = async (order: Order) => {
  if (!db) await initDB();
  
  const itemsString = JSON.stringify(order.items);
  await db!.runAsync(
    'INSERT INTO orders (id, date, total, items) VALUES (?, ?, ?, ?)',
    [order.id, order.date, order.total, itemsString]
  );
};

export const getFavoritesFromDB = async (): Promise<string[]> => {
  if (!db) await initDB();
  const allRows = await db!.getAllAsync<DBFavoriteRow>('SELECT id FROM favorites');
  return allRows.map(row => row.id);
};

export const addFavoriteToDB = async (id: string) => {
  if (!db) await initDB();
  await db!.runAsync('INSERT OR IGNORE INTO favorites (id) VALUES (?)', [id]);
};

export const removeFavoriteFromDB = async (id: string) => {
  if (!db) await initDB();
  await db!.runAsync('DELETE FROM favorites WHERE id = ?', [id]);
};

export const getReviewsFromDB = async (productId: string): Promise<DBReviewRow[]> => {
  if (!db) await initDB();
  return await db!.getAllAsync<DBReviewRow>('SELECT * FROM reviews WHERE productId = ? ORDER BY date DESC', [productId]);
};

export const saveReviewToDB = async (review: DBReviewRow) => {
  if (!db) await initDB();
  await db!.runAsync(
    'INSERT INTO reviews (id, productId, username, rating, comment, date) VALUES (?, ?, ?, ?, ?, ?)',
    [review.id, review.productId, review.username, review.rating, review.comment, review.date]
  );
};

export const getAchievementsFromDB = async (): Promise<string[]> => {
  if (!db) await initDB();
  const rows = await db!.getAllAsync<DBAchievementRow>('SELECT id FROM achievements');
  return rows.map(r => r.id);
};

export const saveAchievementToDB = async (id: string) => {
  if (!db) await initDB();
  await db!.runAsync('INSERT OR IGNORE INTO achievements (id, date) VALUES (?, ?)', [id, new Date().toISOString()]);
};

// --- BACKUP & RESTORE ---

export const exportFullBackup = async () => {
  if (!db) await initDB();
  const orders = await db!.getAllAsync<DBOrderRow>('SELECT * FROM orders');
  const favorites = await db!.getAllAsync<DBFavoriteRow>('SELECT * FROM favorites');
  const reviews = await db!.getAllAsync<DBReviewRow>('SELECT * FROM reviews');
  const achievements = await db!.getAllAsync<DBAchievementRow>('SELECT * FROM achievements');

  return { orders, favorites, reviews, achievements };
};

export const importFullBackup = async (data: any) => {
  if (!db) await initDB();
  
  await db!.withTransactionAsync(async () => {
    // Clear all
    await db!.runAsync('DELETE FROM orders');
    await db!.runAsync('DELETE FROM favorites');
    await db!.runAsync('DELETE FROM reviews');
    await db!.runAsync('DELETE FROM achievements');

    // Restore orders
    if (data.orders) {
      for (const o of data.orders) {
        await db!.runAsync('INSERT INTO orders (id, date, total, items) VALUES (?, ?, ?, ?)', [o.id, o.date, o.total, o.items]);
      }
    }
    // Restore favorites
    if (data.favorites) {
      for (const f of data.favorites) {
        await db!.runAsync('INSERT INTO favorites (id) VALUES (?)', [f.id]);
      }
    }
    // Restore reviews
    if (data.reviews) {
      for (const r of data.reviews) {
        await db!.runAsync('INSERT INTO reviews (id, productId, username, rating, comment, date) VALUES (?, ?, ?, ?, ?, ?)', [r.id, r.productId, r.username, r.rating, r.comment, r.date]);
      }
    }
    // Restore achievements
    if (data.achievements) {
      for (const a of data.achievements) {
        await db!.runAsync('INSERT INTO achievements (id, date) VALUES (?, ?)', [a.id, a.date]);
      }
    }
  });
};

export const clearOrdersDB = async () => {
  if (!db) await initDB();
  await db!.runAsync('DELETE FROM orders');
};
