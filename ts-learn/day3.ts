type Role  ="admin" | "user" | "guest";

function canDelete(role :Role) :boolean{
    return role === "admin";
      
}

function formatId(id: number | string) : string {
    if(typeof id === "string"){
              return id.toUpperCase();
               
    }
    else{
        return `ID-${id}`
    }
}
console.log(canDelete("admin"));   // true
console.log(canDelete("user"));    // false
console.log(formatId(101));        // ID-101
console.log(formatId("abc"));    


interface Order {
  id: number;
  status: "pending" | "shipped" | "delivered";
}
const orders :Order []=[
    {id:1,status:"pending"},
    {id:2,status:"shipped"},
    {id:3,status:"delivered"},
]

const delivered=orders.filter((o=>o.status==='delivered'));

console.log(delivered);
