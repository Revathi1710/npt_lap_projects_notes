import express, { Request, Response } from "express";

const app = express();
app.use(express.json());

interface Product {
  id: number;
  name: string;
  price: number;
}

const products: Product[] = [
  { id: 1, name: "Pen", price: 10 },
  { id: 2, name: "Book", price: 100 },
];

app.get("/products", (req: Request, res: Response) => {
  res.json(products);
});

app.get("/products/:id",(req:Request,res:Response)=>{
    const id=Number(req.params.id);
    const product=products.find(p=>p.id===id)
     if (!product) {
    res.status(404).json({ message: "Product not found" });
    return;
  }

  res.json(product);
})
app.post("/products", (req: Request, res: Response) => {
  const body: Omit<Product, "id"> = req.body;

  const newProduct: Product = {
    id: products.length + 1,
    name: body.name,
    price: body.price,
  };

  products.push(newProduct);
  res.status(201).json({ message: "Product added", product: newProduct });
});
app.put("/products/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const body: Partial<Omit<Product, "id">> = req.body;

  const product = products.find(p => p.id === id);

  if (!product) {
    res.status(404).json({ message: "Product not found" });
    return;
  }

  if (body.name !== undefined) product.name = body.name;
  if (body.price !== undefined) product.price = body.price;

  res.json(product);
});

app.delete("/products/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const index = products.findIndex(p => p.id === id);

  if (!index) {
    res.status(404).json({ message: "Product not found" });
    return;
  }
  products.splice(index, 1)
  
});
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});