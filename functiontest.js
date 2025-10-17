let intwelcome = "welcome to my website";
function dailyroutine(myName){
    console.log(intwelcome);
    console.log(myName + "打开灯");
    console.log(myName + "打开空调");
    console.log(myName + "打开冰箱");  
}

dailyroutine("jin");
dailyroutine("cheng");

// === 第一组：用盐做菜 ===
let salt = "盐";

function cookWithSalt(food){
    console.log("先加" + salt);
    console.log("再炒" + food);
}

cookWithSalt("鸡蛋");
cookWithSalt("青菜");

// === 第二组：用酱油做菜 ===
let soySauce = "酱油";

function cookWithSoySauce(food){
    console.log("先加" + soySauce);
    console.log("再炒" + food);
}

cookWithSoySauce("鸡蛋");
cookWithSoySauce("青菜");