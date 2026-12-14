
const canvas = document.getElementById("network");
const ctx = canvas.getContext("2d");

let particles = [];
let width, height;

function resizeCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;

    const count = Math.min(90, Math.floor(width / 15));

    particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45
    }));
}

function animateNetwork() {
    ctx.clearRect(0, 0, width, height);

    particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = "#c66bff";
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#a94dff";
        ctx.fill();
        ctx.shadowBlur = 0;

        particles.slice(i + 1).forEach(other => {
            const dx = p.x - other.x;
            const dy = p.y - other.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 145) {
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(other.x, other.y);
                ctx.strokeStyle =
                    `rgba(126, 105, 255, ${1 - distance / 145})`;
                ctx.lineWidth = 0.6;
                ctx.stroke();
            }
        });
    });

    requestAnimationFrame(animateNetwork);
}

resizeCanvas();
animateNetwork();

window.addEventListener("resize", resizeCanvas);

// 3D project card mouse interaction
document.querySelectorAll(".tilt").forEach(card => {
    card.addEventListener("mousemove", event => {
        const rect = card.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const rotateY = ((x / rect.width) - 0.5) * 12;
        const rotateX = ((y / rect.height) - 0.5) * -12;

        card.style.transform =
            `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
    });

    card.addEventListener("mouseleave", () => {
        card.style.transform =
            "perspective(800px) rotateX(0) rotateY(0)";
    });
});

// ===== API INTEGRATION =====

const loadPostsButton = document.getElementById("loadPosts");
const postsContainer = document.getElementById("postsContainer");
const apiStatus = document.getElementById("apiStatus");

loadPostsButton.addEventListener("click", async function () {

    apiStatus.textContent = "Loading developer posts...";
    postsContainer.innerHTML = "";

    loadPostsButton.disabled = true;

    try {
        const response = await fetch(
            "https://jsonplaceholder.typicode.com/posts?_limit=6"
        );

        if (!response.ok) {
            throw new Error("API request failed");
        }

        const posts = await response.json();

        posts.forEach(post => {

            const card = document.createElement("div");
            card.className = "col-12 col-md-6 col-lg-4 post-card";

            const heading = document.createElement("h3");
            heading.textContent = post.title;

            const description = document.createElement("p");
            description.textContent = post.body;

            const user = document.createElement("small");
            user.textContent = "Developer Post #" + post.id;

            card.appendChild(heading);
            card.appendChild(description);
            card.appendChild(user);

            postsContainer.appendChild(card);
        });

        apiStatus.textContent =
            "Successfully loaded " + posts.length + " posts!";

    } catch (error) {

        apiStatus.textContent =
            "Unable to load posts. Please try again.";

        console.error(error);

    } finally {
        loadPostsButton.disabled = false;
    }
});

// ===== CONTACT FORM VALIDATION =====

const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");

contactForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("message").value.trim();

    if (name.length < 2) {
        formStatus.textContent = "Please enter a valid name.";
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        formStatus.textContent = "Please enter a valid email address.";
        return;
    }

    if (message.length < 10) {
        formStatus.textContent = "Message must contain at least 10 characters.";
        return;
    }

    formStatus.textContent = "Your form has been validated successfully!";

    contactForm.reset();

});
