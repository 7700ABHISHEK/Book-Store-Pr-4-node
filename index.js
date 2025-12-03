import express from "express";
import connectDB from "./config/db.js";
import BookModel from "./models/bookModel.js";

const app = express();
const PORT = 8000;

app.set("view engine", "ejs")
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

connectDB()

app.listen(PORT, (error) => {
    if (error) {
        console.log(error);
    }
    console.log(`Server is running on port http://localhost:${PORT}`);
})

app.get("/", async (req, res) => {
    try {
        const newBook = await BookModel.find({})
        return res.render("index", { newBook });
    } catch (error) {
        console.log(error);
    }
})

app.get("/addBook", (req, res) => {
    res.render("addBook")
})

app.post("/addBook", async (req, res) => {
    const book = req.body;
    const price = Number(book.price)
    const discountEligible = book.discountEligible;

    book.discountEligible = discountEligible == "Yes" ? true : false;

    if (book.price <= 0) {
        res.send("Price Cannot be Zero or Negative...");
    } else {
        try {
            const newBook = new BookModel(book);
            await newBook.save();
            res.redirect("/");
        } catch (error) {
            console.log(error);
        }
    }
})

app.get("/deleteBook", async (req, res) => {
    const bookId = req.query.id;
    try {
        await BookModel.findByIdAndDelete(bookId)
        res.redirect("/");
    } catch (error) {
        console.log(error);
    }
})

app.get("/editBook", async (req, res) => {
    const bookId = req.query.id;

    try {
        const book = await BookModel.findById(bookId)
        res.render("editBook", { book });
    } catch (error) {
        console.log(error);
    }
})

app.post("/editBook", async (req, res) => {
    const bookBody = req.body;
    const bookId = req.query.id;

    bookBody.discountEligible = bookBody.discountEligible == "Yes" ? true : false;

    if (Number(bookBody.price) <= 0) {
        res.send("Price Cannot be Zero or Negative...");
    } else {
        try {
            const editBook = await BookModel.findByIdAndUpdate(bookId, bookBody);
            res.redirect("/");
        } catch (error) {
            console.log(error);
        }
    }
})