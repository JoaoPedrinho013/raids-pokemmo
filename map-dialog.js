const mapLink = document.querySelector("[data-map-dialog]");
const mapDialog = document.getElementById(mapLink.getAttribute("aria-controls"));

if (typeof mapDialog.showModal === "function") {
  mapLink.addEventListener("click", (event) => {
    event.preventDefault();
    mapDialog.showModal();
  });
}
