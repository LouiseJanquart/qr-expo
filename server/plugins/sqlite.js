import Database from "better-sqlite3";
import { resolve } from "path";

export default defineNitroPlugin((nitroApp) => {
  // Crée ou ouvre le fichier de la base de données à la racine du projet
  const dbPath = resolve(process.cwd(), "database.db");
  const db = new Database(dbPath);

  // Crée la table pour stocker les pièces si elle n'existe pas encore
  db.exec(`
    CREATE TABLE IF NOT EXISTS pieces (
      id INTEGER PRIMARY KEY,
      is_taken INTEGER DEFAULT 0,
      adopter_name TEXT,
      city TEXT
    )
  `);

  // On compte combien de pièces on a en base
  const count = db.prepare("SELECT COUNT(*) as total FROM pieces").get();

  // Si la base est vide (0 pièces), on génère automatiquement les 100 emplacements
  if (count.total === 0) {
    const insert = db.prepare("INSERT INTO pieces (id) VALUES (?)");
    const insertMany = db.transaction((total) => {
      for (let i = 1; i <= total; i++) {
        insert.run(i);
      }
    });
    insertMany(100);
    console.log("⚡ Base de données initialisée avec succès avec 100 pièces !");
  }

  nitroApp.db = db;
});
