export const QUIZ_QUESTIONS = [
  {
    question: "What is the time complexity of binary search?",
    options: ["O(n)", "O(log n)", "O(n^2)", "O(n log n)"],
    answer: 1,
  },
  {
    question: "Which data structure uses LIFO principle?",
    options: ["Queue", "Stack", "Heap", "Tree"],
    answer: 1,
  },
  {
    question: "What does CSS selector `.class` match?",
    options: ["ID", "Class", "Tag", "Attribute"],
    answer: 1,
  },
  {
    question: "Which hook is used for side effects in React?",
    options: ["useState", "useEffect", "useContext", "useReducer"],
    answer: 1,
  },
  {
    question: "What is the output of `typeof null` in JavaScript?",
    options: ["null", "undefined", "object", "boolean"],
    answer: 2,
  },
  {
    question: "Which HTTP status code means 'Not Found'?",
    options: ["200", "301", "404", "500"],
    answer: 2,
  },
  {
    question: "What is a closure in JavaScript?",
    options: ["A function inside another function", "A loop construct", "A data type", "A CSS property"],
    answer: 0,
  },
  {
    question: "Which SQL clause filters records?",
    options: ["ORDER BY", "WHERE", "GROUP BY", "HAVING"],
    answer: 1,
  },
  {
    question: "What does DNS stand for?",
    options: ["Domain Name System", "Digital Network Service", "Data Node Security", "Dynamic Name Server"],
    answer: 0,
  },
  {
    question: "Which sorting algorithm has O(n^2) worst case?",
    options: ["Merge Sort", "Quick Sort", "Bubble Sort", "Heap Sort"],
    answer: 2,
  },
  {
    question: "What is the purpose of `git merge`?",
    options: ["Delete a branch", "Combine branches", "Create a commit", "Push to remote"],
    answer: 1,
  },
  {
    question: "Which protocol is used for secure web communication?",
    options: ["HTTP", "FTP", "HTTPS", "TCP"],
    answer: 2,
  },
  {
    question: "What is the virtual DOM in React?",
    options: ["The real browser DOM", "A lightweight copy of the DOM", "A database", "A styling engine"],
    answer: 1,
  },
  {
    question: "Which of these is a NoSQL database?",
    options: ["MySQL", "PostgreSQL", "MongoDB", "SQLite"],
    answer: 2,
  },
  {
    question: "What does API stand for?",
    options: ["Application Programming Interface", "Advanced Program Integration", "Application Process Instruction", "Automatic Program Interface"],
    answer: 0,
  },
];

export const BUG_SNIPPETS = [
  {
    code: `function sum(a, b) {
  return a - b;
}`,
    bug: "sum should add, not subtract",
    fix: "return a + b;",
    language: "JavaScript",
  },
  {
    code: `for (let i = 0; i <= 10; i--) {
  console.log(i);
}`,
    bug: "Loop condition never becomes false (infinite loop)",
    fix: "Change i-- to i++",
    language: "JavaScript",
  },
  {
    code: `const nums = [1, 2, 3, 4, 5];
const doubled = nums.map((n) => {
  return n * 2;
});
console.log(doubled);
// Expected: [2, 4, 6, 8, 10]`,
    bug: "No bug — this code is correct",
    fix: "None needed",
    language: "JavaScript",
  },
  {
    code: `const obj = { name: "Alice" };
console.log(obj.age.length);`,
    bug: "Cannot read property 'length' of undefined",
    fix: "Check if obj.age exists before accessing .length",
    language: "JavaScript",
  },
  {
    code: `int main() {
  int x = 5;
  if (x = 10) {
    printf("x is 10");
  }
  return 0;
}`,
    bug: "Assignment (=) used instead of comparison (==) in if condition",
    fix: "Change 'x = 10' to 'x == 10'",
    language: "C",
  },
  {
    code: `function greet(name) {
  console.log("Hello, " + name);
}
greet();`,
    bug: "Missing argument — name will be undefined",
    fix: "Pass a name argument: greet('Alice')",
    language: "JavaScript",
  },
  {
    code: `const arr = [1, 2, 3, 4, 5];
arr.length = 0;
console.log(arr);`,
    bug: "No bug — this empties the array correctly",
    fix: "None needed",
    language: "JavaScript",
  },
  {
    code: `const getData = async () => {
  const res = await fetch('/api/data');
  const data = res.json();
  return data;
};`,
    bug: "Missing 'await' before res.json()",
    fix: "const data = await res.json();",
    language: "JavaScript",
  },
  {
    code: `for (var i = 0; i < 5; i++) {
  setTimeout(() => console.log(i), 100);
}
// Expected: 0 1 2 3 4`,
    bug: "var has function scope — will print 5 five times",
    fix: "Use 'let' instead of 'var'",
    language: "JavaScript",
  },
  {
    code: `# Python
def multiply(a, b):
    return a * b

print(multiply(3))
# Expected output?`,
    bug: "Missing second argument",
    fix: "Call multiply(3, 4) instead",
    language: "Python",
  },
];

export const TYPING_SNIPPETS = [
  `function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}`,
  `const doubled = numbers.map((n) => n * 2);
const evens = numbers.filter((n) => n % 2 === 0);
const sum = numbers.reduce((a, b) => a + b, 0);`,
  `class Node {
  constructor(val) {
    this.val = val;
    this.next = null;
  }
}`,
  `app.get("/api/users", async (req, res) => {
  const users = await User.find();
  res.json(users);
});`,
  `def binary_search(arr, target):
    low, high = 0, len(arr) - 1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
  `import { useState, useEffect } from "react";

export default function Timer() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setCount((c) => c + 1), 1000);
    return () => clearInterval(id);
  }, []);
  return <p>{count} seconds</p>;
}`,
  `SELECT u.name, COUNT(o.id) as orders
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
GROUP BY u.id, u.name
HAVING COUNT(o.id) > 5
ORDER BY orders DESC;`,
  `docker run -d --name myapp \\
  -p 3000:3000 \\
  -e NODE_ENV=production \\
  myapp:latest`,
  `const quickSort = (arr) => {
  if (arr.length <= 1) return arr;
  const pivot = arr[0];
  const left = arr.slice(1).filter((x) => x < pivot);
  const right = arr.slice(1).filter((x) => x >= pivot);
  return [...quickSort(left), pivot, ...quickSort(right)];
};`,
  `@keyframes slideIn {
  from { transform: translateX(-100%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}`,
];
