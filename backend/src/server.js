import express from "express";
import { ENV } from "./config/env.js";
import {sql, and, eq} from "drizzle-orm";
import { db } from "./config/db.js";
import { favoritesTable } from "./db/schema.js";


const app = express();
const PORT = ENV.PORT || 5050;

app.use(express.json());


app.get("/api/health", async (req, res) => {
  try {
    const result = await db.execute(sql`SELECT NOW()`);
    const rows = Array.isArray(result) ? result : result.rows;

    res.json({
      success: true,
      message: "Server and Neon DB are healthy",
      dbTime: rows?.[0]?.now || new Date().toISOString(),
    });
  } catch (error) {
    console.error("Database connection error:", error);
    res.status(500).json({ success: false, message: "Database connection failed" });
  }
});

  app.post("/api/favorites", async (req, res) => {
    try{
        const {
            userId,
            recipeId,
            title,
            image,
            cookTime,
            servings
        } = req.body;

        const newFavorite = await db.insert(favoritesTable).values({
            userId,
            recipeId,
            title,
            image,
            cookTime,
            servings
        }).returning();

        res.status(201).json(newFavorite[0]);
    } catch (error) {
        console.error("Error adding favorite:", error);
        res.status(500).json({ success: false, message: "Error adding favorite" });
    }
});

app.delete("/api/favorites/:userId/:recipeId", async (req, res) => {

    try {
        const { userId, recipeId} = req.params;

        await db.delete(favoritesTable).where(
            and(eq(favoritesTable.userId, (userId)), eq(favoritesTable.recipeId, parseInt(recipeId)))
        );

        res.status(200).json({ success: true, message: "Favorite deleted successfully" });
        
    } 
    catch (error) {
        console.error("Error deleting favorite:", error);
        res.status(500).json({ success: false, message: "Error deleting favorite" });
    }
});

app.get("/api/favorites/:userId", async (req, res) => {
    try{
        const { userId } = req.params;

        const userFavorites = await db.select().from(favoritesTable).where(eq(favoritesTable.userId, userId));

        res.status(200).json(userFavorites);

    } catch (error) {
        console.error("Error fetching favorites:", error);
        res.status(500).json({ success: false, message: "Error fetching favorites" }); 
    }
})

app.listen(PORT, () => {
    console.log(`Server is running on port: ${PORT}`);
});