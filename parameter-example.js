// ===== 方式1：用全局变量 =====
console.log("=== 方式1：用全局变量 ===");
let soySauce = "酱油";

function cookWithSoySauce(food){
    console.log("先加" + soySauce);
    console.log("再炒" + food);
    console.log("---");
}

cookWithSoySauce("鸡蛋");
cookWithSoySauce("青菜");

// ===== 方式2：全部用参数 =====
console.log("\n=== 方式2：全部用参数 ===");

function cook(seasoning, food){
    console.log("先加" + seasoning);
    console.log("再炒" + food);
    console.log("---");
}

cook("酱油", "鸡蛋");
cook("盐", "青菜");
cook("醋", "土豆丝");
cook("辣椒", "肉丝");
