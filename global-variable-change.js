// 全局变量可以修改
let seasoning = "酱油";

function cook(food){
    console.log("用" + seasoning + "炒" + food);
}

console.log("=== 第一轮：用酱油 ===");
cook("鸡蛋");
cook("青菜");

console.log("\n=== 换调料：改成盐 ===");
seasoning = "盐";  // 修改全局变量

cook("土豆");
cook("白菜");

console.log("\n=== 再换调料：改成醋 ===");
seasoning = "醋";  // 再次修改

cook("黄瓜");
cook("萝卜");

console.log("\n=== 最终调料：" + seasoning + " ===");
