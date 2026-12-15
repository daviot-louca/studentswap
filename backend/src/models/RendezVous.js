import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

/*
 * Rendez-vous de remise pour une proposition acceptée.
 * Le vendeur choisit l'adresse, la date et l'heure.
 *
 * planifie = fixé par le vendeur, en attente des deux confirmations
 * confirme = les deux ont confirmé leur présence
 * annule   = annulé à temps, ou pas confirmé par les deux
 * termine  = objet remis et reçu
 * absence  = une personne n'est pas venue (lapin)
 */
const RendezVous = sequelize.define(
  "RendezVous",
  {
    Id_rendez_vous: {
      type: DataTypes.UUID,
      primaryKey: true,
      allowNull: false,
      defaultValue: DataTypes.UUIDV4,
    },

    Id_propositions_troc: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    // Ancien système de points Swap (rendez-vous historiques)
    Id_points_swap: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    // Adresse de la remise, saisie par le vendeur
    adresse: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    debut: {
      type: DataTypes.DATE,
      allowNull: false,
    },

    fin: {
      type: DataTypes.DATE,
      allowNull: false,
    },

    statut: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: "planifie",
    },

    confirme_demandeur_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    confirme_proprietaire_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    remis_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // Chacun confirme que l'autre est venu au rendez-vous
    rencontre_demandeur_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    rencontre_proprietaire_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    annule_raison: {
      type: DataTypes.STRING(30),
      allowNull: true,
    },

    Id_user_absent: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    absence_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    rappel_confirmation_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    rappel_jour_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },

    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "rendez_vous",
    timestamps: false,
  },
);

export default RendezVous;
