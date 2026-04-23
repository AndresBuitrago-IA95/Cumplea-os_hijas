import mysql from "mysql2/promise";

async function cleanDatabase() {
  try {
    console.log("🧹 Limpiando la base de datos...");
    
    const connection = await mysql.createConnection(process.env.DATABASE_URL);
    
    // Delete all companions first (foreign key constraint)
    await connection.execute("DELETE FROM companions");
    console.log("✅ Acompañantes eliminados");
    
    // Delete all RSVPs
    await connection.execute("DELETE FROM rsvps");
    console.log("✅ RSVPs eliminados");
    
    await connection.end();
    console.log("🎉 Base de datos limpia y lista para nuevas confirmaciones");
  } catch (error) {
    console.error("❌ Error al limpiar la base de datos:", error);
    process.exit(1);
  }
}

cleanDatabase();
