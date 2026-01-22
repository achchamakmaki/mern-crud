const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Variables d'environnement avec fallback pour le développement
const PORT = process.env.PORT || 3001;
const username = process.env.USERNAME;
const password = process.env.PASSWORD;
const dbName = process.env.DBNAME;

// Connexion MongoDB avec gestion d'erreur
const mongoURI = `mongodb+srv://${username}:${password}@cluster0.5ifvpsl.mongodb.net/${dbName}?retryWrites=true&w=majority`;

mongoose
  .connect(mongoURI)
  .then(() => console.log("Connecté à MongoDB Atlas ✅"))
  .catch((err) => {
    console.error("Erreur de connexion MongoDB :", err.message);
    process.exit(1); // arrête le serveur si DB inaccessible
  });

// Import du modèle
const UserModel = require("./models/Users.js");

// ────────────────────────────────────────────────
// ROUTES
// ────────────────────────────────────────────────

// 1. GET tous les utilisateurs
app.get("/users", async (req, res) => {
  try {
    const users = await UserModel.find().sort({ createdAt: -1 }); // optionnel: tri récent → ancien
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
});

// 2. POST créer un utilisateur
app.post("/createUser", async (req, res) => {
  try {
    const { name, age, email } = req.body;

    if (!name || !age || !email) {
      return res.status(400).json({ message: "Tous les champs sont obligatoires" });
    }

    const newUser = new UserModel({ name, age, email });
    await newUser.save();

    res.status(201).json(newUser); // 201 = Created
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: "Erreur lors de la création", error: err.message });
  }
});

// 3. PUT modifier un utilisateur
app.put("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, age, email } = req.body;

    const updatedUser = await UserModel.findByIdAndUpdate(
      id,
      { name, age, email },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    res.json(updatedUser);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: "ID invalide ou erreur de validation" });
  }
});

// 4. DELETE supprimer un utilisateur
app.delete("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const deletedUser = await UserModel.findByIdAndDelete(id);

    if (!deletedUser) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    res.json({ 
      message: "Utilisateur supprimé avec succès",
      deletedId: id 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// Lancement du serveur
app.listen(PORT, () => {
  console.log(`Serveur démarré → http://localhost:${PORT}`);
});