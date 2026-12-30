function firstItem<T>(arr:T[]):T | undefined{
        return arr[0];
}

console.log(firstItem([1,2,3]));
console.log(firstItem(["HELLO",2,3]));


interface Product{
    id :number,
    name:string,
    price:number
}

const products:Product[]=[
    {id:1,name:"car",price:5000},
     {id:2,name:"bike",price:15000},
      {id:3,name:"bicycle",price:2000},
]

const allproduct=products.map((p)=>p.name)

console.log(allproduct);

type ProductUpdate=Partial<Product>;
type ProductPreview=Pick<Product ,"id" | "name">;
type ProductNoId=Omit<Product,"id">;

// 1. Partial: ellaa fields um venaam
function updateProduct(id: number, changes: ProductUpdate): void {
  console.log(`Updating ${id}`, changes);
}

updateProduct(1, { price: 6000 });              // ✅ price mattum
updateProduct(2, { name: "scooter", price: 9000 }); // ✅
updateProduct(3, { color: "red" });             // ❌ color Product la illa wrong

// 2. Pick: id, name mattum
const preview: ProductPreview = { id: 1, name: "car" };    // ✅
console.log(preview);

const bad: ProductPreview = { id: 1, name: "car", price: 5000 }; // ❌ price illa

// 3. Omit: id thavira
const newProduct: ProductNoId = { name: "bus", price: 50000 };   // ✅
const bad2: ProductNoId = { id: 4, name: "bus", price: 50000 };  // ❌ id vendaam