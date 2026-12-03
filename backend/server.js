
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const csv = require("csv-parser");
const fs = require("fs");
const path = require("path");

require("dotenv").config();

const Customer = require("./models/Customer");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// ----------------------------------
// 1. Import Customers from CSV
// ----------------------------------

app.post("/api/customers/import", async (req, res) => {
    try {
        const customers = [];
        const filePath = path.join(__dirname, "customers.csv");

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                message: "CSV file not found"
            });
        }

        const stream = fs.createReadStream(filePath).pipe(csv());

        stream.on("data", (row) => {
            customers.push({
                ...row,
                deal_value: Number(row.deal_value) || 0,
                created_date: new Date(row.created_date)
            });
        });

        stream.on("end", async () => {
            try {
                if (customers.length === 0) {
                    return res.status(400).json({
                        message: "CSV file is empty"
                    });
                }

                // Insert new customers or update existing ones
                const operations = customers.map((customer) => ({
                    updateOne: {
                        filter: { customer_id: customer.customer_id },
                        update: { $set: customer },
                        upsert: true
                    }
                }));

                const result = await Customer.bulkWrite(operations);

                res.status(201).json({
                    message: "Customers imported successfully",
                    totalRows: customers.length,
                    inserted: result.upsertedCount,
                    updated: result.modifiedCount
                });

            } catch (error) {
                res.status(500).json({
                    message: "Database import failed",
                    error: error.message
                });
            }
        });

        stream.on("error", (error) => {
            res.status(500).json({
                message: "CSV reading failed",
                error: error.message
            });
        });

    } catch (error) {
        res.status(500).json({
            message: "Import failed",
            error: error.message
        });
    }
});

// ----------------------------------
// 2. Get All Customers
// ----------------------------------

app.get("/api/customers", async (req, res) => {
    try {
        const customers = await Customer.find().sort({ createdAt: -1 });

        res.status(200).json({
            total: customers.length,
            customers
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch customers",
            error: error.message
        });
    }
});

// ----------------------------------
// 3. Get Customer by ID
// ----------------------------------

app.get("/api/customers/:id", async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id);

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.status(200).json(customer);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch customer",
            error: error.message
        });
    }
});

// ----------------------------------
// 4. Add New Customer
// ----------------------------------

app.post("/api/customers", async (req, res) => {
    try {
        const customer = await Customer.create(req.body);

        res.status(201).json({
            message: "Customer added successfully",
            customer
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to add customer",
            error: error.message
        });
    }
});

// ----------------------------------
// 5. Update Customer
// ----------------------------------

app.put("/api/customers/:id", async (req, res) => {
    try {
        const customer = await Customer.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.status(200).json({
            message: "Customer updated successfully",
            customer
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to update customer",
            error: error.message
        });
    }
});

// ----------------------------------
// 6. Delete Customer
// ----------------------------------

app.delete("/api/customers/:id", async (req, res) => {
    try {
        const customer = await Customer.findByIdAndDelete(req.params.id);

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.status(200).json({
            message: "Customer deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete customer",
            error: error.message
        });
    }
});

// ----------------------------------
// 7. Home Route
// ----------------------------------

app.get("/", (req, res) => {
    res.send("CRM Backend is Running");
});

// ----------------------------------
// 8. MongoDB Connection
// ----------------------------------

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully");

        app.listen(process.env.PORT || 5000, () => {
            console.log(
                `Server is running on port ${process.env.PORT || 5000}`
            );
        });
    })
    .catch((error) => {
        console.log("MongoDB Connection Error:", error.message);
    });
