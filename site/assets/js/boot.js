// 画面が出る前に、表示設定を反映する / apply display settings before first paint
(function () {
  var r = document.documentElement;
  r.classList.add("js");
  try {
    if (localStorage.getItem("santa.snow") === "0") r.classList.add("nosnow");
    if (localStorage.getItem("santa.size") === "l") r.classList.add("big");
  } catch (e) {}
})();
