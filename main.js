const btn = document.querySelector("#theme-toggle");
console.log(btn);

const lightbox = document.querySelector("#lightbox");
const lightboxImg = document.querySelector("#lightbox-img");

let galleryContainer = null;
let jsonPath = "";

if (document.querySelector("#gallery-container")) {
    galleryContainer = document.querySelector("#gallery-container");
    jsonPath = "comics.json";
} else if (document.querySelector("#sketch-container")) {
    galleryContainer = document.querySelector("#sketch-container");
    jsonPath = "sketches.json";
} else if (document.querySelector("#finished-container")) {
    galleryContainer = document.querySelector("#finished-container");
    jsonPath = "finished.json";
} else if (document.querySelector("#photos-container")) {
    galleryContainer = document.querySelector("#photos-container");
    jsonPath = "photos.json";
}


if (galleryContainer) {
    // 去请求对应的 JSON 文件
    fetch(jsonPath)
        .then(response => response.json())
        .then(data => {
            // 把数据变成 HTML 塞进去
            data.forEach(item => {
                const html = `
                    <figure>
                        <img src="${item.src}" alt="${item.title}" loading="lazy">
                        <figcaption>
                            <h3>${item.title}</h3>
                            <p>${item.date} | ${item.desc}</p>
                        </figcaption>
                    </figure>
                `;
                galleryContainer.innerHTML += html; 
            });

            const allImages = galleryContainer.querySelectorAll("img");
            allImages.forEach(img => {
                img.addEventListener('click', () => {
                    lightbox.style.display = 'flex'; 
                    lightboxImg.src = img.src; 
                });
            });
        })
        .catch(error => {
            console.error("加载数据出错啦：", error);
        });
}  

if (lightbox) {
    lightbox.addEventListener('click', () => {
    lightbox.style.display = 'none';
    });
}

document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && lightbox) {
        lightbox.style.display = "none";
    }
});



if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
}

function syncThemeLabel() {
    if (!btn) return;
    btn.textContent = document.body.classList.contains("dark")
        ? "切换亮色模式"
        : "切换暗黑模式";
}
syncThemeLabel();

if (btn) {
    btn.addEventListener("click", function () {
        console.log("被点击了");
        document.body.classList.toggle("dark");
        const isDark = document.body.classList.contains("dark");
        localStorage.setItem("theme", isDark ? "dark" : "light");
        syncThemeLabel();
    });
}

const featuredGrid = document.querySelector("#featured-grid");

if (featuredGrid) {
    Promise.all([
        fetch("finished.json").then(r => r.json()),
        fetch("sketches.json").then(r => r.json()),
        fetch("comics.json").then(r => r.json())
    ])
    .then(([finished, sketches, comics]) => {
        const f = finished.slice(-2).reverse();
        const s = sketches.slice(-2).reverse();
        const c = comics.slice(-2).reverse();
        const items = [f[0], s[0], c[0], f[1], s[1], c[1]];

        featuredGrid.innerHTML = items.map(item => `
            <figure>
                <img src="${item.src}" alt="${item.desc}" loading="lazy">
                <figcaption>
                    <h3>${item.desc}</h3>
                    <p>${item.date}</p>
                </figcaption>
            </figure>
        `).join("");
    })
    .catch(err => console.error("精选作品加载失败：", err));
}
