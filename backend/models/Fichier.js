import mongoose from "mongoose";

const fichierSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },

    nom: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      enum: [
        "radio",
        "analyse",
        "ordonnance",
        "document",
      ],
      required: true,
    },

    url: {
      type: String,
      required: true,
    },

    publicId: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model(
  "Fichier",
  fichierSchema
);