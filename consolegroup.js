console.group("test");
console.log("hello");
console.log("world");
console.groupEnd();
console.count("click");
console.countReset("click");
console.count("click");
console.count("click");
console.count("click");
let score = 50;
console.assert(score >= 50, "不及格");

function a(){b();}
function b(){console.trace("调用路径")}
a();
