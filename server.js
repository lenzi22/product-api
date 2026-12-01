
const express = require('express');

const app = express();

app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
    console.log(req.method + " " + req.url);
    next();
});

const PORT = 3000;

// Temporary products database
let products = [
    {
        id: 1,
        name: "Laptop",
        price: 1500,
        category: "Electronics"
    },
    {
        id: 2,
        name: "Office Chair",
        price: 250,
        category: "Furniture"
    },
    {
        id: 3,
        name: "Notebook",
        price: 5,
        category: "Stationery"
    }
];

let nextProductId = 4;

// Reusable error response helper
function sendError(res, statusCode, message) {
    return res.status(statusCode).json({
        error: message
    });
}

// Validate product details
function requireProductFields(req, res, next) {
    const name = req.body.name;
    const price = req.body.price;
    const category = req.body.category;

    if (!name || typeof name !== 'string' ||
        typeof price !== 'number' || price < 0 ||
        !category || typeof category !== 'string') {

        return sendError(
            res,
            400,
            "Name, valid price, and category are required"
        );
    }

    next();
}

// Get all products
app.get('/products', (req, res) => {
    res.status(200).json(products);
});

// Get a single product by ID
app.get('/products/:id', (req, res) => {
    const productId = Number(req.params.id);

    const product = products.find((item) => item.id === productId);

    if (!product) {
        return sendError(res, 404, "Product not found");
    }

    res.status(200).json(product);
});

// Add a new product
app.post('/products', requireProductFields, (req, res) => {
    const newProduct = {
        id: nextProductId,
        name: req.body.name,
        price: req.body.price,
        category: req.body.category
    };

    products.push(newProduct);
    nextProductId++;

    res.status(201).json(newProduct);
});

// Delete a product by ID
app.delete('/products/:id', (req, res) => {
    const productId = Number(req.params.id);

    const productIndex = products.findIndex((item) => item.id === productId);

    if (productIndex === -1) {
        return sendError(res, 404, "Product not found");
    }

    const deletedProduct = products.splice(productIndex, 1);

    res.status(200).json({
        message: "Product deleted successfully",
        product: deletedProduct[0]
    });
});

// Start the server
app.listen(PORT, () => {
    console.log("Product API running on port " + PORT);
});
