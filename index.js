const express = require("express");
const cors = require("cors");

require("dotenv").config()

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

const app = express();

const port = process.env.PORT || 5000;



// middleware--

app.use(cors());
app.use(express.json());

// mongodb-->


const uri =
  `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@himelcluster.fxzuftr.mongodb.net/?appName=HimelCluster`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

app.get("/", (req, res) => {
  res.send("this server is running");
});

async function run() {
  try {
    await client.connect();

    const db = client.db("books_db");
    const booksCollection = db.collection("books");

    app.post("/books", async (req, res) => {
      const newBook = req.body;
      const result = await booksCollection.insertOne(newBook);
      res.send(result);
    });

    app.delete("/books/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await booksCollection.deleteOne(query);
      res.send(result);
    });

    app.get("/books", async (req, res) => {
      const cursor = booksCollection.find();
      const result = await cursor.toArray();
      res.send(result);
    });

    app.get("/popularBooks", async (req, res) => {
      const cursor = booksCollection.find().sort({priority:1}).limit(3);
      const result = await cursor.toArray();
      res.send(result);
    });



// app.get("/books/:id", async (req, res) => {
//   const id = req.params.id;
  
//   if (!ObjectId.isValid(id)) {
      
//       console.error("Invalid ObjectId format received:", id);
    
//       return res.status(400).send({ message: "Invalid ID format" });
//   }

//   try {
//     const query = { _id: new ObjectId(id) };
//     const result = await booksCollection.findOne(query);
    
//     if (!result) {
//         return res.status(404).send({ message: "Book not found" });
//     }
    
//     res.send(result);
    
//   } catch (error) {
//     console.error("Error fetching single book from DB:", error);
//     res.status(500).send({ message: "Internal server error" });
//   }
// });

  app.get("/books/:id", async (req, res) => {
    if (!booksCollection) return res.status(503).send({ message: "DB not connected" });
    const id = req.params.id;
    
    if (!ObjectId.isValid(id)) {
        console.error("Invalid ObjectId format received:", id);
        return res.status(400).send({ message: "Invalid ID format" });
    }

    try {
        const query = { _id: new ObjectId(id) };
        const result = await booksCollection.findOne(query);
        
        if (!result) {
            return res.status(404).send({ message: "Book not found" });
        }
        
        res.send(result);
        
    } catch (error) {
        console.error("Error fetching single book from DB:", error);
        res.status(500).send({ message: "Internal server error" });
    }
});

    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
  }
}

run().catch(console.dir);

app.listen(port, () => {
  console.log(`this server is running on port : ${port}`);
});
