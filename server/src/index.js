// ---------------------------------
// Boilerplate Code to Set Up Server
// ---------------------------------

// import Node modules
import express from "express";
import pg from "pg"; // pg stands for PostgreSQL - connecting to database

// import configuration file
import config from "./config.js";

// connect to our PostgreSQL database, db for short
const db = new pg.Pool({
  connectionString: config.databaseUrl,
  ssl: true,
});

const app = express(); // creating an instance of the express module

app.use(express.json()); // This server will receive and respond in JSON format

const port = 3000; // Setting which port to listen to to receive requests

//defining our port, then turning on our server to listen for requests
app.listen(port, () => {
  console.log(`Server is listening on port ${port}`);
});

// ---------------------------------
// Helper Functions
// ---------------------------------

// 1. getAllAnimals()
async function getAllAnimals() {
  const result = await db.query("SELECT * FROM animals");
  return result.rows;
}

// 2. getOneAnimalByName(name)
async function getOneAnimalByName(name) {
    const result = await db.query(
     "SELECT * FROM animals WHERE name = $1", [name]
    );
    return result.rows[0]
}

// 3. getOneAnimalById(id)

// 4. getNewestAnimal()

// 5. 🌟 BONUS CHALLENGE — getAllMammals()

// 6. 🌟 BONUS CHALLENGE — getAnimalsByCategory(category)

// 7. deleteOneAnimal(id)

// 8. addOneAnimal(name, category, can_fly, lives_in)

// 9. updateOneAnimalName(id, newName)

// 10. updateOneAnimalCategory(id, newCategory)

// 11. 🌟 BONUS CHALLENGE — addManyAnimals(animals)

// ---------------------------------
// API Endpoints
// ---------------------------------

// 1. GET /get-all-animals
app.get("/get-all-animals", async (req, res) => {
  const animals = await getAllAnimals();
  res.json(animals)
});

// 2. GET /get-one-animal-by-name/:name
app.get("/get-one-animal-by-name/:name", async (req, res) => {
    const name = req.params.name;
    const animal = await getOneAnimalByName(name);
    res.json(animal)
})

// 3. GET /get-one-animal-by-id/:id

// 4. GET /get-newest-animal

// 5. 🌟 BONUS CHALLENGE — GET /get-all-mammals

// 6. 🌟 BONUS CHALLENGE — GET /get-animals-by-category/:category

// 7. POST /delete-one-animal/:id

// 8. POST /add-one-animal

// 9. POST /update-one-animal-name

// 10. POST /update-one-animal-category

// 11. 🌟 BONUS CHALLENGE — POST /add-many-animals
