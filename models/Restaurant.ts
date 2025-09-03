import mongoose, { Schema, Document, models } from "mongoose";

export interface IRestaurant extends Document {
  name: string;
  description: string;
  address: string;
  location: string;
  image: string;
  userId: mongoose.Schema.Types.ObjectId;
  rating: number;
  cuisine: string[];
  isApproved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const RestaurantSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    address: { type: String, required: true },
    location: { type: String, required: true },
    image: { type: String, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    rating: { type: Number, default: 0 },
    cuisine: [{ type: String }],
    isApproved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Restaurant = models.Restaurant || mongoose.model<IRestaurant>("Restaurant", RestaurantSchema);

export default Restaurant;