// ORBIT BUTTON DIAGNOSTIC

document.addEventListener("DOMContentLoaded", () => {
  console.log("ORBIT JavaScript loaded");

  const getStarted = document.getElementById("getStarted");
  const loginBtn = document.getElementById("loginBtn");
  const backHome = document.getElementById("backHome");
  const switchAuth = document.getElementById("switchAuth");

  function show(id) {
    ["homeView", "authView", "editorView", "publicView"]
      .forEach(view => {
        document.getElementById(view)?.classList.add("hidden");
      });

    document.getElementById(id)?.classList.remove("hidden");
  }

  getStarted?.addEventListener("click", () => {
    show("authView");
  });

  loginBtn?.addEventListener("click", () => {
    show("authView");
  });

  backHome?.addEventListener("click", () => {
    show("homeView");
  });

  switchAuth?.addEventListener("click", () => {
    const title = document.getElementById("authTitle");

    if (title) {
      title.textContent =
        title.textContent === "Create account"
          ? "Welcome back"
          : "Create account";
    }
  });

  console.log("ORBIT buttons initialized");
});
