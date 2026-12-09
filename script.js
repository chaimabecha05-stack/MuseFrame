
// 1. Get the search input
const searchInput = document.getElementById("searchInput");

// 2. Get the category dropdown
const categoryFilter = document.getElementById("categoryFilter");

// 3. Get all product cards
const productCards = document.querySelectorAll(".product-card");

// 4. Create the filtering function

function filterProducts() {

    const searchValue = searchInput.value.toLowerCase();
    const selectedCategory = categoryFilter.value;
    const selectedSort = document.getElementById("sortFilter").value;

    // Convert product cards into an array
    const sortedCards = Array.from(productCards);

    // Sort products
    if (selectedSort === "price-low") {

        sortedCards.sort((a, b) => {
            const priceA = parseFloat(a.querySelector(".product-price").textContent);
            const priceB = parseFloat(b.querySelector(".product-price").textContent);
            return priceA - priceB;
        });

    } else if (selectedSort === "price-high") {

        sortedCards.sort((a, b) => {
            const priceA = parseFloat(a.querySelector(".product-price").textContent);
            const priceB = parseFloat(b.querySelector(".product-price").textContent);
            return priceB - priceA;
        });

    } else if (selectedSort === "name") {

        sortedCards.sort((a, b) => {
            const nameA = a.querySelector("h3").textContent;
            const nameB = b.querySelector("h3").textContent;
            return nameA.localeCompare(nameB);
        });

    }

    // Update product order
    const productGrid = document.querySelector(".product-grid");

    sortedCards.forEach(card => {
        productGrid.appendChild(card);
    });

    // Apply search and category filters
    sortedCards.forEach(card => {

        const productName = card.querySelector("h3").textContent.toLowerCase();
        const productCategory = card.dataset.category;

        const matchesSearch = productName.includes(searchValue);

        const matchesCategory =
            selectedCategory === "all" ||
            productCategory === selectedCategory;

        if (matchesSearch && matchesCategory) {
            card.style.display = "";
        } else {
            card.style.display = "none";
        }

    });

}


// Activate search and category filtering
searchInput.addEventListener("input", filterProducts);
categoryFilter.addEventListener("change", filterProducts);
document.getElementById("sortFilter").addEventListener("change", filterProducts);

// 5. Detect customer actions

let cart = JSON.parse(localStorage.getItem("museframeCart")) || [];

const cartCountElement = document.getElementById("cart-count");
const cartItemsContainer = document.getElementById("cart-items");
const addToCartButtons = document.querySelectorAll(".add-to-cart");
const cartNotification = document.getElementById("cart-notification");


// Connect every Add to Cart button
addToCartButtons.forEach(button => {

    button.addEventListener("click", () => {

        const product = button.closest(".product-card");

        const productName = product.querySelector("h3").textContent;

        const productPrice = parseFloat(
            product.querySelector(".product-price").textContent
        );

        // Check if the product already exists
        const existingProduct = cart.find(
            item => item.name === productName
        );

        if (existingProduct) {

            existingProduct.quantity++;

        } else {

            cart.push({
    name: productName,
    price: productPrice,
    quantity: 1,
    image: product.querySelector(".product-image img").src
});
        }

        // Update cart counter
let totalItems = 0;

cart.forEach(item => {
    totalItems += item.quantity;
});

cartCountElement.textContent = totalItems;

// Save cart in localStorage
localStorage.setItem("museframeCart", JSON.stringify(cart));

        // Display cart contents
        displayCart();

        // Show notification
        cartNotification.textContent = productName + " added to cart!";

        cartNotification.classList.add("show");

        setTimeout(() => {
            cartNotification.classList.remove("show");
        }, 2500);

        console.log(cart);

    });

});


// 6. Display shopping cart
function displayCart() {

    cartItemsContainer.innerHTML = "";

    let total = 0;

    // Calculate total quantity of artworks
    let totalItems = 0;

    if (cart.length === 0) {

        cartItemsContainer.innerHTML = `
            <p class="empty-cart">
                Your cart is currently empty.
            </p>
        `;

    }

    cart.forEach((item, index) => {

        total += item.price * item.quantity;
        totalItems += item.quantity;

        const cartItem = document.createElement("div");

        cartItem.classList.add("cart-item");

        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="cart-item-image">

            <div class="cart-item-details">
                <h3>${item.name}</h3>
                <p>${item.price} TND</p>

                <div class="quantity-controls">
                    <button class="quantity-minus" data-index="${index}">−</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-plus" data-index="${index}">+</button>
                </div>
            </div>

            <div class="cart-item-actions">
                <strong>${item.price * item.quantity} TND</strong>
                <button class="remove-item" data-index="${index}">
                    Remove
                </button>
            </div>
        `;

        cartItemsContainer.appendChild(cartItem);

    });

    // Update total and counter
    document.getElementById("cart-total").textContent = total + " TND";

    cartCountElement.textContent = totalItems;
    localStorage.setItem("museframeCart", JSON.stringify(cart));

    // Increase quantity
    document.querySelectorAll(".quantity-plus").forEach(button => {
        button.addEventListener("click", () => {
            const index = Number(button.dataset.index);
            cart[index].quantity++;
            displayCart();
        });
    });

    // Decrease quantity
    document.querySelectorAll(".quantity-minus").forEach(button => {
        button.addEventListener("click", () => {
            const index = Number(button.dataset.index);

            cart[index].quantity--;

            if (cart[index].quantity === 0) {
                cart.splice(index, 1);
            }

            displayCart();
        });
    });

    // Remove artwork
    document.querySelectorAll(".remove-item").forEach(button => {
        button.addEventListener("click", () => {
            const index = Number(button.dataset.index);

            cart.splice(index, 1);

            displayCart();
        });
    });

}
// 7. Open and close the shopping cart


/* 7. OPEN AND CLOSE THE SHOPPING CART */

const cartLink = document.querySelector(".cart-link");
const backToShopButton = document.getElementById("back-to-shop");

cartLink.addEventListener("click", function(event) {

    event.preventDefault();

    document.body.classList.remove("details-open", "favorites-open");
    document.body.classList.add("cart-open");

    window.scrollTo({ top: 0, behavior: "smooth" });

});

backToShopButton.addEventListener("click", function() {

    document.body.classList.remove("cart-open");

    window.scrollTo({ top: 0, behavior: "smooth" });

});

// Load the saved cart when the website opens
displayCart();

/* 8. CHECKOUT SYSTEM */

const checkoutButton = document.getElementById("checkout-button");
const checkoutContainer = document.getElementById("checkout-form-container");
const checkoutForm = document.getElementById("checkout-form");
const orderConfirmation = document.getElementById("order-confirmation");
const confirmationDetails = document.getElementById("confirmation-details");
const returnToShopButton = document.getElementById("return-to-shop");

// Show checkout form
checkoutButton.addEventListener("click", function() {

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    checkoutContainer.style.display = "block";
    checkoutContainer.scrollIntoView({ behavior: "smooth" });
});

// Place the order
checkoutForm.addEventListener("submit", function(event) {

    event.preventDefault();

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const customerName = document.getElementById("customer-name").value;
    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    confirmationDetails.textContent =
        "Thank you, " + customerName +
        ". Your total is " + total + " TND.";

    // Clear the cart
    cart = [];
    localStorage.removeItem("museframeCart");

    displayCart();

    // Hide checkout and show confirmation
    checkoutContainer.style.display = "none";
    document.querySelector(".cart-summary").style.display = "none";
    document.getElementById("cart-items").style.display = "none";
    orderConfirmation.style.display = "block";

    orderConfirmation.scrollIntoView({ behavior: "smooth" });

    checkoutForm.reset();
});

// Return to shopping
returnToShopButton.addEventListener("click", function() {

    orderConfirmation.style.display = "none";
    document.querySelector(".cart-summary").style.display = "block";
    document.getElementById("cart-items").style.display = "block";

    document.body.classList.remove("cart-open");
});

/* 9. PRODUCT DETAILS */

const detailsSection = document.getElementById("product-details");
const backToProducts = document.getElementById("back-to-products");

const detailsImage = document.getElementById("details-image");
const detailsName = document.getElementById("details-name");
const detailsCategory = document.getElementById("details-category");
const detailsPrice = document.getElementById("details-price");
const detailsDescription = document.getElementById("details-description");

const detailsAddButton = document.getElementById("details-add-to-cart");

let selectedProduct = null;

// Open product details when clicking an artwork image or title
document.querySelectorAll(".product-card").forEach(card => {

    const image = card.querySelector(".product-image img");
    const name = card.querySelector("h3");

    function openDetails() {

        selectedProduct = {
            name: name.textContent,
            price: parseFloat(card.querySelector(".product-price").textContent),
            image: image.src,
            category: card.dataset.category
        };

        detailsImage.src = selectedProduct.image;
        detailsName.textContent = selectedProduct.name;
        detailsCategory.textContent = selectedProduct.category;
        detailsPrice.textContent = selectedProduct.price + " TND";

        detailsDescription.textContent =
            "Discover this unique artwork from the MuseFrame collection. " +
            "A beautiful piece designed to bring creativity and elegance to your space.";

        document.body.classList.remove("cart-open");
        document.body.classList.add("details-open");

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    image.style.cursor = "pointer";
    name.style.cursor = "pointer";

    image.addEventListener("click", openDetails);
    name.addEventListener("click", openDetails);
});

// Add selected artwork to cart
detailsAddButton.addEventListener("click", function() {

    if (!selectedProduct) return;

    const existingProduct = cart.find(
        item => item.name === selectedProduct.name
    );

    if (existingProduct) {
        existingProduct.quantity++;
    } else {
        cart.push({
            ...selectedProduct,
            quantity: 1
        });
    }

    localStorage.setItem("museframeCart", JSON.stringify(cart));

    displayCart();

    cartNotification.textContent =
        selectedProduct.name + " added to cart!";

    cartNotification.classList.add("show");

    setTimeout(() => {
        cartNotification.classList.remove("show");
    }, 2500);
});

// Return to shop
backToProducts.addEventListener("click", function() {
    document.body.classList.remove("details-open");
    window.scrollTo({ top: 0, behavior: "smooth" });
});
/* 10. FAVORITES / WISHLIST */

let favorites = JSON.parse(
    localStorage.getItem("museframeFavorites")
) || [];

const favoriteButtons = document.querySelectorAll(".favorite-button");

// Update the appearance of a favorite button
function updateFavoriteButton(button, productName) {

    const isFavorite = favorites.includes(productName);

    button.classList.toggle("is-favorite", isFavorite);

    button.textContent = isFavorite
        ? "♥ Added to Favorites"
        : "♡ Add to Favorites";
}

// Connect every favorite button
favoriteButtons.forEach(button => {

    const productCard = button.closest(".product-card");
    const productName = productCard.querySelector("h3").textContent;

    updateFavoriteButton(button, productName);

    button.addEventListener("click", function() {

        if (favorites.includes(productName)) {

            favorites = favorites.filter(
                name => name !== productName
            );

        } else {

            favorites.push(productName);

        }

        localStorage.setItem(
            "museframeFavorites",
            JSON.stringify(favorites)
        );

        updateFavoriteButton(button, productName);

    });

});
/* FAVORITES PAGE */

const favoritesLinks = document.querySelectorAll(".favorites-link");const favoritesGrid = document.getElementById("favorites-grid");
const emptyFavorites = document.getElementById("empty-favorites");
const backFromFavorites = document.getElementById("back-from-favorites");

function displayFavorites() {
    favoritesGrid.innerHTML = "";
document.getElementById("favorites-count").textContent = favorites.length;
    if (favorites.length === 0) {
        emptyFavorites.style.display = "block";
    } else {
        emptyFavorites.style.display = "none";
    }

    favorites.forEach(productName => {
        const originalCard = Array.from(productCards).find(card =>
            card.querySelector("h3").textContent === productName
        );

        if (!originalCard) return;

        const image = originalCard.querySelector(".product-image img").src;
        const price = originalCard.querySelector(".product-price").textContent;
        const category = originalCard.dataset.category;

        const favoriteItem = document.createElement("div");
        favoriteItem.classList.add("favorite-item");

       favoriteItem.innerHTML = `
    <img src="${image}" alt="${productName}">
    <h3>${productName}</h3>
    <p>${price}</p>
    <small>${category}</small>

    <button class="view-favorite">View Details</button>
    <button class="remove-favorite">♥ Remove from Favorites</button>
`;
        favoriteItem.querySelector(".view-favorite").addEventListener("click", function() {
    document.body.classList.remove("favorites-open", "cart-open");

    originalCard.querySelector(".product-image img").click();
});
        favoriteItem.querySelector(".remove-favorite").addEventListener("click", function() {
            favorites = favorites.filter(name => name !== productName);

            localStorage.setItem("museframeFavorites", JSON.stringify(favorites));

            const originalButton = Array.from(favoriteButtons).find(button =>
                button.closest(".product-card").querySelector("h3").textContent === productName
            );

            if (originalButton) {
                updateFavoriteButton(originalButton, productName);
            }

            displayFavorites();
        });

        favoritesGrid.appendChild(favoriteItem);
    });
}

favoritesLinks.forEach(link => {
    link.addEventListener("click", function(event) {
        event.preventDefault();

        document.body.classList.remove("cart-open", "details-open");
        document.body.classList.add("favorites-open");

        displayFavorites();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });
});
backFromFavorites.addEventListener("click", function() {
    document.body.classList.remove("favorites-open");

    window.scrollTo({ top: 0, behavior: "smooth" });
});
/* CLEAR ALL FAVORITES */

/* CLEAR ALL FAVORITES - CUSTOM MODAL */

const clearFavoritesButton = document.getElementById("clear-favorites");
const clearConfirmation = document.getElementById("clear-confirmation");
const cancelClearButton = document.getElementById("cancel-clear");
const confirmClearButton = document.getElementById("confirm-clear");

clearFavoritesButton.addEventListener("click", function() {
    if (favorites.length === 0) {
        return;
    }

    clearConfirmation.style.display = "flex";
});

cancelClearButton.addEventListener("click", function() {
    clearConfirmation.style.display = "none";
});

confirmClearButton.addEventListener("click", function() {
    favorites = [];

    localStorage.setItem("museframeFavorites", JSON.stringify(favorites));

    favoriteButtons.forEach(button => {
        const productName = button.closest(".product-card").querySelector("h3").textContent;
        updateFavoriteButton(button, productName);
    });

    displayFavorites();

    clearConfirmation.style.display = "none";
});
/* HOME, SHOP AND ABOUT NAVIGATION */

const homeLink = document.querySelector(".home-link");
const shopLink = document.querySelector(".shop-link");
const aboutLink = document.querySelector(".about-link");

function returnToMainPage() {
    document.body.classList.remove(
        "cart-open",
        "details-open",
        "favorites-open"
    );

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

homeLink.addEventListener("click", function(event) {
    event.preventDefault();
    returnToMainPage();
});

shopLink.addEventListener("click", function(event) {
    event.preventDefault();
    returnToMainPage();

    document.querySelector(".shop-section").scrollIntoView({
        behavior: "smooth"
    });
});

aboutLink.addEventListener("click", function(event) {
    event.preventDefault();
    returnToMainPage();

    document.querySelector(".about-section").scrollIntoView({
        behavior: "smooth"
    });
});

