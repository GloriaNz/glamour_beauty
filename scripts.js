
/* =====================================
   1. DONNÉES DES PRODUITS
===================================== */

const products = [
    {
        id: 1,
        name: "Soin éclat visage",
        description: "Une peau douce et lumineuse.",
        price: 25,
        category: "soins",
        image: "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=600"
    },
    {
        id: 2,
        name: "Collection maquillage",
        description: "Révélez votre élégance naturelle.",
        price: 35,
        category: "maquillage",
        image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600"
    },
    {
        id: 3,
        name: "Rituel beauté",
        description: "Un moment de douceur au quotidien.",
        price: 30,
        category: "soins",
        image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=600"
    },
    {
        id: 4,
        name: "Sérum hydratant",
        description: "Un soin quotidien pour votre peau.",
        price: 22,
        category: "soins",
        image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=600"
    },
    {
        id: 5,
        name: "Essentiel parfum",
        description: "Une touche parfumée et raffinée.",
        price: 45,
        category: "parfums",
        image: "https://images.unsplash.com/photo-1594035910387-fea47794261f?w=600"
    },
    {
        id: 6,
        name: "Palette beauté",
        description: "Des couleurs pour toutes vos envies.",
        price: 28,
        category: "maquillage",
        image: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=600"
    }
];


/* =====================================
   2. RÉCUPÉRER LES ÉLÉMENTS HTML
===================================== */

const productsContainer = document.getElementById("products-container");
const searchInput = document.getElementById("product-search");
const categoryFilter = document.getElementById("category-filter");
const noProductsMessage = document.getElementById("no-products");

const cartCount = document.getElementById("cart-count");
const cartItemsContainer = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");

const cartPanel = document.getElementById("cart-panel");
const cartOverlay = document.getElementById("cart-overlay");


/* =====================================
   3. SAUVEGARDE DANS LE NAVIGATEUR
===================================== */

function loadStorage(key, fallback) {
    try {
        const savedData = localStorage.getItem(key);
        return savedData ? JSON.parse(savedData) : fallback;
    } catch (error) {
        console.error("Erreur de lecture du stockage :", error);
        return fallback;
    }
}

let cart = loadStorage("glamour-cart", []);
let favorites = loadStorage("glamour-favorites", []);

function saveCart() {
    localStorage.setItem("glamour-cart", JSON.stringify(cart));
}

function saveFavorites() {
    localStorage.setItem("glamour-favorites", JSON.stringify(favorites));
}


/* =====================================
   4. AFFICHER LES PRODUITS
===================================== */

function formatPrice(price) {
    return price.toFixed(2).replace(".", ",") + " $";
}

function displayProducts(list) {
    productsContainer.innerHTML = "";

    noProductsMessage.hidden = list.length !== 0;

    list.forEach(product => {
        const isFavorite = favorites.includes(product.id);

        const card = document.createElement("article");
        card.className = "product-card";

        card.innerHTML = `
            <button
                class="favorite-button ${isFavorite ? "active" : ""}"
                data-favorite="${product.id}"
                aria-label="Ajouter ${product.name} aux favoris">
                ${isFavorite ? "♥" : "♡"}
            </button>

            <img src="${product.image}" alt="${product.name}" loading="lazy">

            <h3>${product.name}</h3>

            <p>${product.description}</p>

            <strong class="product-price">
                ${formatPrice(product.price)}
            </strong>

            <button class="add-to-cart" data-add="${product.id}">
                Ajouter au panier
            </button>
        `;

        productsContainer.appendChild(card);
    });
}


/* =====================================
   5. RECHERCHER ET FILTRER
===================================== */

function filterProducts() {
    const searchText = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;

    const filteredProducts = products.filter(product => {
        const matchesName = product.name.toLowerCase().includes(searchText);
        const matchesCategory =
            selectedCategory === "all" ||
            product.category === selectedCategory;

        return matchesName && matchesCategory;
    });

    displayProducts(filteredProducts);
}

searchInput.addEventListener("input", filterProducts);
categoryFilter.addEventListener("change", filterProducts);


/* =====================================
   6. GESTION DES FAVORIS
===================================== */

productsContainer.addEventListener("click", event => {
    const favoriteButton = event.target.closest("[data-favorite]");

    if (!favoriteButton) return;

    const productId = Number(favoriteButton.dataset.favorite);

    if (favorites.includes(productId)) {
        favorites = favorites.filter(id => id !== productId);
    } else {
        favorites.push(productId);
    }

    saveFavorites();
    filterProducts();
});


/* =====================================
   7. AJOUTER AU PANIER
===================================== */

function addToCart(productId) {
    const product = products.find(item => item.id === productId);

    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: productId,
            quantity: 1
        });
    }

    saveCart();
    updateCart();

    alert(product.name + " a été ajouté au panier !");
}

productsContainer.addEventListener("click", event => {
    const addButton = event.target.closest("[data-add]");

    if (!addButton) return;

    const productId = Number(addButton.dataset.add);
    addToCart(productId);
});


/* =====================================
   8. AFFICHER LE PANIER
===================================== */

function updateCart() {
    cartItemsContainer.innerHTML = "";

    let total = 0;
    let totalQuantity = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = "<p>Votre panier est vide.</p>";
    }

    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);

        if (!product) return;

        const subtotal = product.price * item.quantity;

        total += subtotal;
        totalQuantity += item.quantity;

        const cartItem = document.createElement("div");
        cartItem.className = "cart-item";

        cartItem.innerHTML = `
            <div class="cart-item-info">
                <strong>${product.name}</strong>
                <p>${formatPrice(product.price)} l'unité</p>

                <div class="quantity-controls">
                    <button data-decrease="${product.id}">−</button>
                    <span>${item.quantity}</span>
                    <button data-increase="${product.id}">+</button>
                </div>
            </div>

            <div>
                <strong>${formatPrice(subtotal)}</strong>
                <br>
                <button class="remove-item" data-remove="${product.id}">
                    Supprimer
                </button>
            </div>
        `;

        cartItemsContainer.appendChild(cartItem);
    });

    cartCount.textContent = totalQuantity;
    cartTotal.textContent = formatPrice(total);

    saveCart();
}


/* =====================================
   9. MODIFIER LES QUANTITÉS
===================================== */

cartItemsContainer.addEventListener("click", event => {
    const increaseButton = event.target.closest("[data-increase]");
    const decreaseButton = event.target.closest("[data-decrease]");
    const removeButton = event.target.closest("[data-remove]");

    if (increaseButton) {
        const id = Number(increaseButton.dataset.increase);
        const item = cart.find(product => product.id === id);

        if (item) item.quantity += 1;
    }

    if (decreaseButton) {
        const id = Number(decreaseButton.dataset.decrease);
        const item = cart.find(product => product.id === id);

        if (item) {
            item.quantity -= 1;

            if (item.quantity <= 0) {
                cart = cart.filter(product => product.id !== id);
            }
        }
    }

    if (removeButton) {
        const id = Number(removeButton.dataset.remove);
        cart = cart.filter(product => product.id !== id);
    }

    updateCart();
});


/* =====================================
   10. OUVRIR ET FERMER LE PANIER
===================================== */

function openCart() {
    cartPanel.classList.add("open");
    cartPanel.setAttribute("aria-hidden", "false");
    cartOverlay.hidden = false;
}

function closeCart() {
    cartPanel.classList.remove("open");
    cartPanel.setAttribute("aria-hidden", "true");
    cartOverlay.hidden = true;
}

document.getElementById("open-cart").addEventListener("click", openCart);
document.getElementById("close-cart").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);


/* =====================================
   11. MENU MOBILE
===================================== */

const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("active");

    menuToggle.setAttribute("aria-expanded", isOpen);
    menuToggle.textContent = isOpen ? "×" : "☰";
});

navLinks.addEventListener("click", event => {
    if (event.target.closest("a")) {
        navLinks.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.textContent = "☰";
    }
});


/* =====================================
   12. FORMULAIRE DE CONTACT
===================================== */

const contactForm = document.getElementById("contact-form");
const contactFeedback = document.getElementById("contact-feedback");

contactForm.addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("customer-name").value.trim();

    contactFeedback.textContent =
        "Merci " + name + " ! Le formulaire est valide. " +
        "La réception réelle des messages sera configurée avec un serveur.";

    contactForm.reset();
});


/* =====================================
   13. BOUTON DE COMMANDE
===================================== */

document.getElementById("checkout-button").addEventListener("click", () => {
    if (cart.length === 0) {
        alert("Votre panier est vide.");
        return;
    }

    alert(
        "Votre panier est prêt ! " +
        "La prochaine étape sera de connecter un système de commande réel."
    );
});


/* =====================================
   14. INITIALISATION
===================================== */

displayProducts(products);
updateCart();

console.log("Glamour Beauty est prête !");
