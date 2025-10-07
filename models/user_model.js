const mongoose = require('mongoose');
const { Schema } = mongoose;

const userSchema = new Schema({
    email: { type: String, unique: true, required: true },
    role: { type: Boolean, required: true },     // ต้องส่งค่า
    status: { type: Boolean, required: true },   // ต้องส่งค่า
    password: { type: String, required: true },
    name: { type: String, required: true },
    age: { type: Number }
}, {
    timestamps: true
});

module.exports = mongoose.model('users', userSchema);
