import mongoose, { Schema, Document, models } from "mongoose";

export interface IFoodItem extends Document {
  name: string;
  description: string;
  price: number;
  image: string;
  restaurantId: mongoose.Schema.Types.ObjectId;
  category: string;
  isSpecial: boolean;
  rating: number;
  createdAt: Date;
  updatedAt: Date;
}

const FoodItemSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: String, required: true },
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: "Restaurant", required: true },
    category: { type: String, required: true, enum: ["Breakfast", "Lunch", "Dinner", "Snacks"] },
    isSpecial: { type: Boolean, default: false },
    rating: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const FoodItem = models.FoodItem || mongoose.model<IFoodItem>("FoodItem", FoodItemSchema);

export default FoodItem;