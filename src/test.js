list.innerHTML = "";              // 매번 싹 지우고
const li = document.createElement("li");
list.appendChild(li);
document.getElementById("count").textContent = books.length;
render();                          // 바꿀 때마다 직접 다시 그림

// 1.function?
// 2.return