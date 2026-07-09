// ---------------------------------
// Boilerplate Code to Set Up Server
// ---------------------------------

import express from "express";
import pg from "pg";
import config from "./config.js";

const db = new pg.Pool({
  connectionString: config.databaseUrl,
  ssl: true,
});

const app = express();
app.use(express.json());

const port = 3000;
app.listen(port, () => {
  console.log(`Server is listening on port ${port}`);
});

// ---------------------------------
// Helper Functions
// ---------------------------------

// 1. getAllAnimals()
// Retrieves all animals from the database
async function getAllAnimals() {
  const result = await db.query("SELECT * FROM animals");
  return result.rows;
}

// 2. getOneAnimalByName(name)
// Retrieves a single animal by its name
async function getOneAnimalByName(name) {
  const result = await db.query("SELECT * FROM animals WHERE name = $1", [
    name,
  ]);
  return result.rows[0];
}

// 3. getOneAnimalById(id)
// Retrieves a single animal by its id
async function getOneAnimalById(id) {
  const result = await db.query("SELECT * FROM animals WHERE id = $1", [id]);
  return result.rows[0];
}

// 4. getNewestAnimal()
// Retrieves the most recently added animal
async function getNewestAnimal() {
  const result = await db.query(
    "SELECT * FROM animals ORDER BY id DESC LIMIT 1",
  );
  return result.rows[0];
}

// 5. getAllMammals()
// Retrieves all animals with category 'mammal'
async function getAllMammals() {
  const result = await db.query(
    "SELECT * FROM animals WHERE category = 'mammal'",
  );
  return result.rows;
}

// 6. getAnimalsByCategory(category)
// Retrieves all animals by a given category
async function getAnimalsByCategory(category) {
  const result = await db.query("SELECT * FROM animals WHERE category = $1", [
    category,
  ]);
  return result.rows;
}

// 7. deleteOneAnimal(id)
// Deletes an animal by its id number
async function deleteOneAnimal(id) {
  await db.query("DELETE FROM animals WHERE id = $1", [id]);
}

// 8. addOneAnimal(name, category, can_fly, lives_in)
// Adds a new animal to the database
async function addOneAnimal(name, category, can_fly, lives_in) {
  await db.query(
    "INSERT INTO animals (name, category, can_fly, lives_in) VALUES ($1, $2, $3, $4)",
    [name, category, can_fly, lives_in],
  );
}

// 9. updateOneAnimalName(id, newName)
// Updates the name of an existing animal by its id
async function updateOneAnimalName(id, newName) {
  await db.query("UPDATE animals SET name = $1 WHERE id = $2", [newName, id]);
}

// 10. updateOneAnimalCategory(id, newCategory)
// Updates the category of an existing animal by its id
async function updateOneAnimalCategory(id, newCategory) {
  await db.query("UPDATE animals SET category = $1 WHERE id = $2", [
    newCategory,
    id,
  ]);
}

// ---------------------------------
// API Endpoints (without error handling)
// ---------------------------------

// 1. GET /get-all-animals
app.get("/get-all-animals", async (req, res) => {
  const animals = await getAllAnimals();
  res.json(animals);
});

// 2. GET /get-one-animal-by-name/:name
app.get("/get-one-animal-by-name/:name", async (req, res) => {
  const name = req.params.name;
  const animal = await getOneAnimalByName(name);
  res.json(animal);
});

// 3. GET /get-one-animal-by-id/:id
app.get("/get-one-animal-by-id/:id", async (req, res) => {
  const id = req.params.id;
  const animal = await getOneAnimalById(id);
  res.json(animal);
});

// 4. GET /get-newest-animal
app.get("/get-newest-animal", async (req, res) => {
  const animal = await getNewestAnimal();
  res.json(animal);
});

// 5. GET /get-all-mammals
app.get("/get-all-mammals", async (req, res) => {
  const mammals = await getAllMammals();
  res.json(mammals);
});

// 6. GET /get-animals-by-category/:category
app.get("/get-animals-by-category/:category", async (req, res) => {
  const category = req.params.category;
  const animals = await getAnimalsByCategory(category);
  res.json(animals);
});

// 7. POST /delete-one-animal/:id
app.post("/delete-one-animal/:id", async (req, res) => {
  await deleteOneAnimal(req.params.id);
  res.send(`Success! Animal with id ${req.params.id} was deleted!`);
});

// 8. POST /add-one-animal
app.post("/add-one-animal", async (req, res) => {
  const { name, category, can_fly, lives_in } = req.body;
  await addOneAnimal(name, category, can_fly, lives_in);
  res.send(`Success! ${req.body.name} was added!`);
});

// 9. POST /update-one-animal-name
app.post("/update-one-animal-name", async (req, res) => {
  const { id, newName } = req.body;
  await updateOneAnimalName(id, newName);
  res.send("Success! The animal's name was updated!");
});

// 10. POST /update-one-animal-category
app.post("/update-one-animal-category", async (req, res) => {
  const { id, newCategory } = req.body;
  await updateOneAnimalCategory(id, newCategory);
  res.send("Success! The animal's category was updated!");
});

// ---------------------------------
// API Endpoints (with error handling)
// ---------------------------------

app.post("/update-one-animal-name-with-error-handling", async (req, res) => {
  try {
    const { id, newName } = req.body;

    // 400 Bad Request: missing fields
    if (!id || !newName) {
      return res.status(400).send("Error: Missing required fields");
    }

    // Attempt to update
    const updatedAnimal = await updateOneAnimalName(id, newName);

    // 404 Not Found: no animal with that id
    if (!updatedAnimal) {
      return res.status(404).send(`Error: No animal found with id ${id}`);
    }

    res.send(`Success! The animal's name was updated to '${newName}'.`);
  } catch (error) {
    // 500 Internal Server Error: unique constraint violation
    if (error.code === "23505") {
      return res.status(500).send("Internal Server Error: Name already exists");
    }

    // Other 500 errors
    console.error(error);
    res.status(500).send("Internal Server Error");
  }
});
