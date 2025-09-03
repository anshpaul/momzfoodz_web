import mongoose, { Schema, Document, models } from "mongoose";

export interface IOrderItem extends Document {
  foodItemId: mongoose.Schema.Types.ObjectId;
  quantity: number;
  price: number;
}

const OrderItemSchema: Schema = new Schema({
  foodItemId: { type: mongoose.Schema.Types.ObjectId, ref: "FoodItem", required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
});

export interface IOrder extends Document {
  userId: mongoose.Schema.Types.ObjectId;
  restaurantId: mongoose.Schema.Types.ObjectId;
  items: IOrderItem[];
  totalAmount: number;
  status: string;
  deliveryAddress: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema: Schema = new Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: "Restaurant", required: true },
    items: [OrderItemSchema],
    totalAmount: { type: Number, required: true },
    status: { 
      type: String, 
      required: true, 
      enum: ["pending", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"],
      default: "pending"
    },
    deliveryAddress: { type: String, required: true },
  },
  { timestamps: true }
);

const Order = models.Order || mongoose.model<IOrder>("Order", OrderSchema);

export default Order;