// İlk yöneticiyi oluşturur ya da var olan hesabı yönetici yapar.
// Kullanım (PowerShell):
//   $env:ADMIN_EMAIL = "you@example.com"; $env:ADMIN_PASSWORD = "<en az 12 karakter>"
//   npm run create-admin
//   Remove-Item env:ADMIN_PASSWORD
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";

const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || "";
if (!email || password.length < 12) {
  console.error("ADMIN_EMAIL ve en az 12 karakterlik ADMIN_PASSWORD ortam değişkenlerini ayarlayın.");
  process.exit(1);
}
const dir = path.resolve(process.env.DATA_DIR || "./data");
const file = path.join(dir, "store.db");
if (!fs.existsSync(file)) {
  console.error(`Veritabanı yok (${file}). Önce siteyi bir kez çalıştırın: npm run dev, sonra bir sayfa açın.`);
  process.exit(1);
}
const db = new DatabaseSync(file);
const hash = bcrypt.hashSync(password, 12);
const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
if (existing) {
  db.prepare("UPDATE users SET role = 'admin', password_hash = ? WHERE id = ?").run(hash, existing.id);
  console.log(`Var olan hesap yönetici yapıldı ve şifresi güncellendi: ${email}`);
} else {
  db.prepare("INSERT INTO users (email, name, password_hash, role) VALUES (?, 'Admin', ?, 'admin')").run(email, hash);
  console.log(`Yönetici oluşturuldu: ${email}`);
}
