// -------------------------------------------
// JavaScript Function 练习示例
// -------------------------------------------

// 定义一个普通函数（计算加法）
function add(a, b) {
  return a + b;
}

// 定义一个函数（判断奇偶）
function isEven(number) {
  if (number % 2 === 0) {
    return "偶数";
  } else {
    return "奇数";
  }
}

// 定义一个函数（显示问候）
function greet(name) {
  console.log("你好，" + name + "！欢迎学习 JavaScript！");
}

// 调用函数（运行它们）
console.log("2 + 3 =", add(2, 3));
console.log("10 是", isEven(10));
console.log("7 是", isEven(7));
greet("Jincheng");

// 箭头函数示例（现代写法）
const multiply = (x, y) => x * y;
console.log("5 × 6 =", multiply(5, 6));
