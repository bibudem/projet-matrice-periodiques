"use strict";

/**
 * Authentification SIMULÉE pour le développement local (sans Azure).
 *
 * Activée uniquement si AUTH_SIMULEE=true ET NODE_ENV !== 'production' (voir server.js),
 * et seulement pour les requêtes venant de la machine locale.
 * Reproduit la session créée par le callback Azure (routes/userUdem.js) :
 *   req.logIn(claims) + req.session.token + req.session.passport.user[token] = JSON des claims,
 * afin que authMiddleware, /user-udem et le frontend fonctionnent sans modification.
 */
const express = require("express");
const crypto = require("crypto");
const router = express.Router();

// Groupes reconnus par auth/callback.js
const PROFILS = {
  admin: {
    libelle: "Gestionnaire (Admin)",
    given_name: "Admin", family_name: "Local",
    upn: "admin.local@umontreal.ca",
    groups: ["bib-aut-matrice-dev-gestionnaires"],
  },
  lecteur: {
    libelle: "Bibliothécaire (Lecteur / Viewer)",
    given_name: "Lecteur", family_name: "Local",
    upn: "lecteur.local@umontreal.ca",
    groups: ["bib-aut-matrice-dev-lecteurs"],
  },
  refuse: {
    libelle: "Utilisateur sans accès (test du refus)",
    given_name: "Externe", family_name: "Local",
    upn: "externe.local@umontreal.ca",
    groups: [],
  },
};

function estLocal(req) {
  const ip = req.socket.remoteAddress || "";
  return ip === "127.0.0.1" || ip === "::1" || ip === "::ffff:127.0.0.1";
}

router.use((req, res, next) => {
  if (!estLocal(req)) {
    return res.status(403).send("Authentification simulée réservée à la machine locale.");
  }
  next();
});

// Remplace /auth/login : page de choix du profil
router.get("/login", (req, res) => {
  const liens = Object.entries(PROFILS)
    .map(([cle, p]) => `<li><a href="/api/auth/simuler?profil=${cle}">${p.libelle}</a><br><small>${p.upn}</small></li>`)
    .join("");
  res.send(`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Connexion simulée</title>
<style>body{font-family:sans-serif;max-width:480px;margin:60px auto}li{margin:14px 0}a{font-size:1.1em}
.avert{background:#fff3cd;border:1px solid #e0c36c;padding:10px;border-radius:4px}</style></head><body>
<h2>Connexion simulée (dev local)</h2>
<p class="avert">Azure est contourné. Ce mode n'existe qu'en local (AUTH_SIMULEE=true).</p>
<ul>${liens}</ul></body></html>`);
});

router.get("/simuler", (req, res, next) => {
  const profil = PROFILS[req.query.profil];
  if (!profil) {
    return res.redirect("/api/auth/login");
  }
  // Mêmes claims que le id_token Azure lu par auth/callback.js (email : utilisé par sushi/update-statistique)
  const { libelle, ...claims } = profil;
  const user = { ...claims, name: `${claims.given_name} ${claims.family_name}`, email: claims.upn };

  req.logIn(user, (err) => {
    if (err) {
      return next(err);
    }
    const token = req.session.token || crypto.randomBytes(32).toString("hex");
    req.session.token = token;
    req.session.passport.user[token] = JSON.stringify(user);
    console.log(`[auth:simulee] Connexion simulée : ${user.upn} (${req.query.profil})`);
    return res.redirect("/accueil");
  });
});

module.exports = router;
