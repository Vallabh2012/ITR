import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  qty: { type: Number, required: true, min: 1 }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: { type: [orderItemSchema], required: true },
  shipping: {
    name: { type: String, required: true },
    address: { type: String, required: true }
  },
  total: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['created', 'paid', 'shipped', 'delivered', 'cancelled'], default: 'created' }
}, { timestamps: true });

export default mongoose.model('Order', orderSchema);
