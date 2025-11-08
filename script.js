const accessKey = "KTW7EA28RxH0pVKMJvxagj8xQ-dt1QtV1PGjulpvwEE";

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const randomBtn = document.getElementById("randomBtn");
const methodSelect = document.getElementById("methodSelect");
const showMoreBtn = document.getElementById("showMoreBtn");
const gallery = document.getElementById("gallery");

// State
let mode = "random";      // 'random' or 'search'
let query = "";
let page = 1;

//  Utility to pick fetch method 
function getMethod() {
  return methodSelect.value; // 'async' | 'promise' | 'xhr'
}

//  Display helper: accepts array of image objects 
function displayImages(images) {
  if (!images || images.length === 0) {
    if (gallery.innerHTML === "") {
      gallery.innerHTML = "<p>No images found.</p>";
    }
    return;
  }

  images.forEach(img => {
    // create wrapper so we can set fixed size via CSS
    const wrapper = document.createElement("div");
    wrapper.className = "gallery-item";

    // clickable link to Unsplash photo page
    const link = document.createElement("a");
    link.href = img.links.html;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    const imageEl = document.createElement("img");
    imageEl.src = img.urls.small;
    imageEl.alt = img.alt_description || "Unsplash image";
    imageEl.title = `${img.user && img.user.name ? img.user.name : "Unsplash"}`;

    link.appendChild(imageEl);
    wrapper.appendChild(link);
    gallery.appendChild(wrapper);
  });
}

//  Clear gallery and show loader text 
function startLoading(message = "Loading...") {
    gallery.innerHTML = "";

  gallery.innerHTML = `<p>${message}</p>`;
}

//  Fetch Implementations 

// 1) XHR: works for both endpoints (returns either array or {results: [...]})
function fetchWithXHR(url, append = false) {
    gallery.innerHTML = "";

  startLoading("Loading (XHR)...");
  const xhr = new XMLHttpRequest();
  xhr.open("GET", url);
  xhr.onload = () => {
    if (xhr.status >= 200 && xhr.status < 300) {
      try {
        const data = JSON.parse(xhr.responseText);
        const images = data.results || data;
        if (!append) gallery.innerHTML = "";
        displayImages(images);
      } catch (e) {
        gallery.innerHTML = "<p>Error parsing XHR response.</p>";
        console.error(e);
      }
    } else {
      gallery.innerHTML = `<p>XHR Error: ${xhr.status}</p>`;
    }
  };
  xhr.onerror = () => {
    gallery.innerHTML = "<p>Network error (XHR).</p>";
  };
  xhr.send();
}

// 2) Fetch with Promises
function fetchWithPromises(url, append = false) {
    gallery.innerHTML = "";

  startLoading("Loading (Fetch Promises)...");
  fetch(url)
    .then(res => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then(data => {
      const images = data.results || data;
      if (!append) gallery.innerHTML = "";
      displayImages(images);
    })
    .catch(err => {
      gallery.innerHTML = `<p>Fetch (Promises) error: ${err.message}</p>`;
      console.error(err);
    });
}

// 3) Fetch with async/await
async function fetchWithAsync(url, append = false) {
    gallery.innerHTML = "";

  startLoading("Loading (Async/Await)...");
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const images = data.results || data;
    if (!append) gallery.innerHTML = "";
    displayImages(images);
  } catch (err) {
    gallery.innerHTML = `<p>Fetch (Async) error: ${err.message}</p>`;
    console.error(err);
  }
}

//  High-level helpers for random / search 

function loadRandom(reset = true) {
  // Unsplash random endpoint (count 10)
  const url = `https://api.unsplash.com/photos/random?count=12&client_id=${accessKey}`;

  const method = getMethod();
  if (reset) gallery.innerHTML = "";
  if (method === "xhr") return fetchWithXHR(url, !reset);
  if (method === "promise") return fetchWithPromises(url, !reset);
  return fetchWithAsync(url, !reset); // default async
}

function loadSearch(reset = true) {
  if (reset) {
    page = 1;
  }
  const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&page=${page}&per_page=12&client_id=${accessKey}`;

  const method = getMethod();
  if (reset) gallery.innerHTML = "";
  if (method === "xhr") return fetchWithXHR(url, !reset);
  if (method === "promise") return fetchWithPromises(url, !reset);
  return fetchWithAsync(url, !reset);
}

//  UI events 

// Search button
searchBtn.addEventListener("click", () => {
  const q = searchInput.value.trim();
  if (!q) return;
  query = q;
  mode = "search";
  page = 1;
  gallery.innerHTML = "";
  loadSearch(true);
});

// Enter key triggers search
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") searchBtn.click();
});

// Random button
randomBtn.addEventListener("click", () => {
  mode = "random";
  query = "";
  page = 1;
  gallery.innerHTML = "";
  loadRandom(true);
});

// Show more: if search -> next page; if random -> fetch another batch
showMoreBtn.addEventListener("click", () => {
  if (mode === "search") {
    page++;
      gallery.innerHTML = "";

    loadSearch(false);
  } else {
      gallery.innerHTML = "";

    loadRandom(false); // append more random images
  }
});

// Optional keyboard shortcut: 'r' for random (works anywhere)
document.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "r") {
    randomBtn.click();
  }
});

//  Start: load 10 random photos with selected method 
window.addEventListener("load", () => {
  // initial mode random
  loadRandom(true);
});