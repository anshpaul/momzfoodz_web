import mongoose, { Schema, Document, models } from "mongoose";

export interface ICartItem extends Document {
  foodItemId: mongoose.Schema.Types.ObjectId;
  quantity: number;
  price: number;
}

const CartItemSchema: Schema = new Schema({
  foodItemId: { type: mongoose.Schema.Types.ObjectId, ref: "FoodItem", required: true },
  quantity: { type: Number, required: true, default: 1 },
  price: { type: Number, required: true },
});

export interface ICart extends Document {
  userId: mongoose.Schema.Types.ObjectId;
  items: ICartItem[];
  totalAmount: number;
  createdAt: Date;
  updatedAt: Date;
}

const CartSchema: Schema = new Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [CartItemSchema],
    totalAmount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Cart = models.Cart || mongoose.model<ICart>("Cart", CartSchema);

export default Cart;