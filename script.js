// Smooth navigation and scroll effects
document.addEventListener("DOMContentLoaded", function () {
  // Add scroll effect to navbar
  const navbar = document.querySelector(".navbar");
  window.addEventListener("scroll", function () {
    if (window.scrollY > 50) {
      navbar.style.boxShadow = "0 4px 16px rgba(0, 0, 0, 0.1)";
    } else {
      navbar.style.boxShadow = "0 2px 8px rgba(0, 0, 0, 0.05)";
    }
  });

  // Active nav link highlighting
  const navLinks = document.querySelectorAll(".nav-menu a");
  window.addEventListener("scroll", function () {
    const sections = document.querySelectorAll("section");
    let current = "";

    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      if (scrollY >= sectionTop - 200) {
        current = section.getAttribute("id");
      }
    });

    navLinks.forEach((link) => {
      link.style.color = "var(--text-secondary)";
      if (link.getAttribute("href").slice(1) === current) {
        link.style.color = "var(--primary)";
      }
    });
  });

  // Add animation to cards on scroll
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -100px 0px",
  };

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = "1";
        entry.target.style.transform = "translateY(0)";
      }
    });
  }, observerOptions);

  // Observe cards
  const cards = document.querySelectorAll(".interest-card, .project-card, .skill-item");
  cards.forEach((card) => {
    card.style.opacity = "0";
    card.style.transform = "translateY(20px)";
    card.style.transition = "opacity 0.5s ease, transform 0.5s ease";
    observer.observe(card);
  });
});

// Update contact information
document.addEventListener("DOMContentLoaded", function () {
  // You can update these with your actual contact information
  const contactLinks = {
    email: "your.email@gmail.com",
    whatsapp: "https://wa.me/your-number",
    linkedin: "https://linkedin.com/in/your-profile",
    github: "https://github.com/your-profile",
  };

  // You can modify the contact links if needed
});
