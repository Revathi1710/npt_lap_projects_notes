function add(a: number, b: number): number {
  return a + b;
}

function multiply(a: number, b: number): number {
  return a * b;
}

function greet(name: string): string {
  return `Hello ${name}`;
}

function isAdult(age: number): boolean {
  return age >= 18;
}

console.log(add(10, 20));          // 30
console.log(multiply(10, 29));     // 290
console.log(greet("Revathi"));     // Hello Revathi
console.log(isAdult(19));          // true