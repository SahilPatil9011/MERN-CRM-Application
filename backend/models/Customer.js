
const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
    {
        customer_id: {
            type: String,
            required: true,
            unique: true
        },

        customer_name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },

        phone: {
            type: String,
            required: true
        },

        city: {
            type: String,
            required: true
        },

        lead_source: {
            type: String,
            required: true
        },

        status: {
            type: String,
            required: true
        },

        created_date: {
            type: Date,
            required: true
        },

        assigned_to: {
            type: String,
            required: true
        },

        deal_value: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

const Customer = mongoose.model("Customer", customerSchema);

module.exports = Customer;
