interface Product {
  id: number;
  name: string;
  price: number;
  inStock: boolean;
  discount?: number;
}

const products: Product[] = [
  { id: 1, name: "Car", price: 20000, inStock: true, discount: 55 },
  { id: 2, name: "Bike", price: 10000, inStock: true },
  { id: 3, name: "Cycle", price: 5000, inStock: false, discount: 10 },
  { id: 4, name: "Scooter", price: 15000, inStock: true },
];

function getFinalPrice(p: Product): number {
  if (p.discount) {
    return p.price - (p.price * p.discount) / 100;
  }
  return p.price;
}

// products la ovvondrukkum final price print
products.forEach(p => {
  console.log(p.name, getFinalPrice(p));
});

// inStock products mattum
const available = products.filter(p => p.inStock);
console.log(available.map(p => p.name));