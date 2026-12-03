
import React, { useEffect, useState } from "react";
import API from "./services/api";
import "./App.css";

function App() {
    const [customers, setCustomers] = useState([]);
    const [search, setSearch] = useState("");
    const [form, setForm] = useState({
        customer_id: "",
        customer_name: "",
        email: "",
        phone: "",
        city: "",
        lead_source: "Website",
        status: "New Lead",
        created_date: new Date().toISOString().slice(0, 10),
        assigned_to: "",
        deal_value: ""
    });

    const [editId, setEditId] = useState(null);

    // Get all customers
    const fetchCustomers = async () => {
        try {
            const response = await API.get("/customers");
            setCustomers(response.data.customers);
        } catch (error) {
            console.log("Fetch Error:", error);
        }
    };

    useEffect(() => {
        fetchCustomers();
    }, []);

    // Handle input changes
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    // Add or update customer
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const customerData = {
                ...form,
                deal_value: Number(form.deal_value)
            };

            if (editId) {
                await API.put(`/customers/${editId}`, customerData);
                alert("Customer updated successfully");
            } else {
                await API.post("/customers", customerData);
                alert("Customer added successfully");
            }

            resetForm();
            fetchCustomers();

        } catch (error) {
            alert(error.response?.data?.error || "Operation failed");
        }
    };

    // Edit customer
    const handleEdit = (customer) => {
        setEditId(customer._id);

        setForm({
            customer_id: customer.customer_id,
            customer_name: customer.customer_name,
            email: customer.email,
            phone: customer.phone,
            city: customer.city,
            lead_source: customer.lead_source,
            status: customer.status,
            created_date: customer.created_date?.slice(0, 10),
            assigned_to: customer.assigned_to,
            deal_value: customer.deal_value
        });
    };

    // Delete customer
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this customer?")) {
            return;
        }

        try {
            await API.delete(`/customers/${id}`);
            alert("Customer deleted successfully");
            fetchCustomers();
        } catch (error) {
            alert("Delete failed");
        }
    };

    // Reset form
    const resetForm = () => {
        setEditId(null);

        setForm({
            customer_id: "",
            customer_name: "",
            email: "",
            phone: "",
            city: "",
            lead_source: "Website",
            status: "New Lead",
            created_date: new Date().toISOString().slice(0, 10),
            assigned_to: "",
            deal_value: ""
        });
    };

    // Search customers
    const filteredCustomers = customers.filter((customer) =>
        customer.customer_name.toLowerCase().includes(search.toLowerCase()) ||
        customer.email.toLowerCase().includes(search.toLowerCase())
    );

    const totalValue = customers.reduce(
        (total, customer) => total + Number(customer.deal_value || 0),
        0
    );

    return (
        <div className="container">
            <header>
                <h1>CRM Dashboard</h1>
                <p>Customer Relationship Management System</p>
            </header>

            <div className="dashboard">
                <div className="card">
                    <h3>Total Customers</h3>
                    <h2>{customers.length}</h2>
                </div>

                <div className="card">
                    <h3>New Leads</h3>
                    <h2>
                        {customers.filter(c => c.status === "New Lead").length}
                    </h2>
                </div>

                <div className="card">
                    <h3>Converted</h3>
                    <h2>
                        {customers.filter(c => c.status === "Converted").length}
                    </h2>
                </div>

                <div className="card">
                    <h3>Total Deal Value</h3>
                    <h2>₹{totalValue.toLocaleString("en-IN")}</h2>
                </div>
            </div>

            <section className="form-section">
                <h2>{editId ? "Edit Customer" : "Add Customer"}</h2>

                <form onSubmit={handleSubmit}>
                    <input
                        name="customer_id"
                        placeholder="Customer ID"
                        value={form.customer_id}
                        onChange={handleChange}
                        required
                        disabled={Boolean(editId)}
                    />

                    <input
                        name="customer_name"
                        placeholder="Customer Name"
                        value={form.customer_name}
                        onChange={handleChange}
                        required
                    />

                    <input
                        name="email"
                        type="email"
                        placeholder="Email"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />

                    <input
                        name="phone"
                        placeholder="Phone"
                        value={form.phone}
                        onChange={handleChange}
                        required
                    />

                    <input
                        name="city"
                        placeholder="City"
                        value={form.city}
                        onChange={handleChange}
                        required
                    />

                    <select
                        name="lead_source"
                        value={form.lead_source}
                        onChange={handleChange}
                    >
                        <option>Website</option>
                        <option>Referral</option>
                        <option>Social Media</option>
                        <option>Advertisement</option>
                    </select>

                    <select
                        name="status"
                        value={form.status}
                        onChange={handleChange}
                    >
                        <option>New Lead</option>
                        <option>Active</option>
                        <option>Contacted</option>
                        <option>Converted</option>
                        <option>Lost</option>
                    </select>

                    <input
                        name="assigned_to"
                        placeholder="Assigned To"
                        value={form.assigned_to}
                        onChange={handleChange}
                        required
                    />

                    <input
                        name="deal_value"
                        type="number"
                        placeholder="Deal Value"
                        value={form.deal_value}
                        onChange={handleChange}
                        required
                    />

                    <button type="submit">
                        {editId ? "Update Customer" : "Add Customer"}
                    </button>

                    {editId && (
                        <button type="button" onClick={resetForm}>
                            Cancel
                        </button>
                    )}
                </form>
            </section>

            <section className="table-section">
                <h2>Customer List</h2>

                <input
                    className="search"
                    placeholder="Search by customer name or email..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <div className="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Customer ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>City</th>
                                <th>Status</th>
                                <th>Deal Value</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredCustomers.map((customer) => (
                                <tr key={customer._id}>
                                    <td>{customer.customer_id}</td>
                                    <td>{customer.customer_name}</td>
                                    <td>{customer.email}</td>
                                    <td>{customer.city}</td>
                                    <td>{customer.status}</td>
                                    <td>
                                        ₹{Number(customer.deal_value).toLocaleString("en-IN")}
                                    </td>
                                    <td>
                                        <button
                                            onClick={() => handleEdit(customer)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="delete"
                                            onClick={() => handleDelete(customer._id)}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {filteredCustomers.length === 0 && (
                        <p>No customers found.</p>
                    )}
                </div>
            </section>
        </div>
    );
}

export default App;
