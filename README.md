# \# Gestion hospitalière (MERN)

# 

# Application de prise de rendez-vous médicaux avec trois rôles : patient, médecin et admin.

# 

# \## Liens

# \- Front : https://VOTRE-SITE.vercel.app

# \- API : https://VOTRE-API.onrender.com/api/health

# 

# \## Technologies

# MongoDB Atlas, Mongoose, Express, React (Vite), Node.js, JWT, bcrypt, Redux Toolkit, Axios.

# 

# \## Les 5 modèles

# \- User

# \- Profile (1:1 avec User)

# \- Service (N:N avec les médecins)

# \- RendezVous (patient, médecin, service)

# \- Consultation (liée à un rendez-vous)

# 

# \## Installation

# 1\. `npm install`

# 2\. Créer `.env` à partir de `.env.example` et ajouter `VITE\_API\_URL=http://localhost:5000/api`

# 3\. `node server/seedAdmin.js`

# 4\. `npm run server`, puis `npm run dev` dans un second terminal

