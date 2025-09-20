// lib/db.js
import { Pool } from "pg"

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "loginekranı",
  password: "123456",
  port: 5432,
})

export default pool
