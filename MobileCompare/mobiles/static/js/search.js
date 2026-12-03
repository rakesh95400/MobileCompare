
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const productContainer = document.getElementById("productContainer");
const loader = document.getElementById("loader");
const errorBox = document.getElementById("error");
const resultCount = document.getElementById("resultCount");

let timer;



function getPrice(product) {

    if (typeof product.extracted_price === "number") {
        return product.extracted_price;
    }

    if (product.extracted_price) {
        return Number(product.extracted_price);
    }

    if (product.price) {
        const cleaned = String(product.price).replace(/[^0-9.]/g, "");
        return Number(cleaned);
    }

    return NaN;
}


function renderComparison(products) {

    const comparison = document.getElementById("comparison");

    comparison.innerHTML = "";

    const stores = [
        {
            name: "Amazon",
            match: /amazon/i
        },
        {
            name: "Flipkart",
            match: /flipkart/i
        }
    ];

    let offers = [];

    stores.forEach(store => {

        const matchingProducts = products.filter(product =>
            store.match.test(product.source || "")
            && Number.isFinite(getPrice(product))
            && getPrice(product) > 0
        );

        if (matchingProducts.length > 0) {

            const bestOffer = matchingProducts.reduce((best, current) =>
                getPrice(current) < getPrice(best) ? current : best
            );

            offers.push({
                name: store.name,
                price: getPrice(bestOffer),
                link: bestOffer.product_link || "#"
            });

        } else {

            offers.push({
                name: store.name,
                price: null,
                link: "#"
            });

        }

    });

    const availableOffers = offers.filter(offer =>
        offer.price !== null
    );

    const lowestPrice = availableOffers.length
        ? Math.min(...availableOffers.map(offer => offer.price))
        : null;

    offers.forEach(offer => {

        const card = document.createElement("div");
        card.className = "compare-card";

        if (offer.price !== null && offer.price === lowestPrice) {
            card.classList.add("best-deal");
        }

        const heading = document.createElement("h3");
        heading.textContent = offer.name;

        card.appendChild(heading);

        if (offer.price !== null) {

            if (offer.price === lowestPrice) {
                const label = document.createElement("span");
                label.className = "best-label";
                label.textContent = "Lowest available price";
                card.appendChild(label);
            }

            const price = document.createElement("div");
            price.className = "compare-price";
            price.textContent = "₹" + offer.price.toLocaleString("en-IN");

            const status = document.createElement("p");
            status.className = "store-status";
            status.textContent = "Price found in shopping results";

            card.append(price, status);

            if (offer.link !== "#") {
                const link = document.createElement("a");
                link.href = offer.link;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.textContent = "View Deal";

                card.appendChild(link);
            }

        } else {

            const status = document.createElement("p");
            status.className = "store-status";
            status.textContent = "No matching offer found";
            card.appendChild(status);

        }

        comparison.appendChild(card);

    });

}



async function searchProducts() {

    const query = searchInput.value.trim();

    if (query.length < 3) {
        return;
    }

    loader.hidden = false;
    errorBox.textContent = "";
    productContainer.innerHTML = "";
    resultCount.textContent = "Fetching shopping results...";

    try {

        const response = await fetch(
            `/api/search/?q=${encodeURIComponent(query)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Search failed");
        }

        const products = data.results || [];

        resultCount.textContent =
            `${products.length} products found for ${query}`;

        if (products.length === 0) {
            productContainer.innerHTML =
                "<p>No products found. Try another mobile.</p>";
            return;
        }
        renderComparison(products);

        products.forEach(product => {

            const title = product.title || "Mobile Phone";

            const price = product.price ||
                (product.extracted_price
                    ? "₹" + product.extracted_price.toLocaleString("en-IN")
                    : "Price unavailable");

            const image = product.thumbnail || "";

            const store = product.source || "Online Store";

            const link = product.product_link || "#";

            const card = document.createElement("div");
            card.className = "product-card";

            const img = document.createElement("img");
            img.src = image;
            img.alt = title;
            img.loading = "lazy";
            img.onerror = () => img.style.display = "none";

            const heading = document.createElement("h3");
            heading.textContent = title;

            const priceElement = document.createElement("div");
            priceElement.className = "product-price";
            priceElement.textContent = price;

            const storeElement = document.createElement("p");
            storeElement.className = "store-name";
            storeElement.textContent = "Store: " + store;

            const buyLink = document.createElement("a");
            buyLink.className = "buy-btn";
            buyLink.textContent = "View Deal";

            if (link !== "#") {
                buyLink.href = link;
                buyLink.target = "_blank";
                buyLink.rel = "noopener noreferrer";
            }

            card.append(
                img,
                heading,
                priceElement,
                storeElement,
                buyLink
            );

            productContainer.appendChild(card);
        });

    } catch (error) {

        errorBox.textContent = error.message;
        resultCount.textContent = "Unable to load products";

    } finally {

        loader.hidden = true;

    }
}

// Search button
searchBtn.addEventListener("click", searchProducts);

// Automatic search while typing
searchInput.addEventListener("input", () => {

    clearTimeout(timer);

    if (searchInput.value.trim().length < 3) {
        productContainer.innerHTML = "";
        resultCount.textContent = "Type at least 3 characters";
        return;
    }

    timer = setTimeout(searchProducts, 900);

});

// Enter key
searchInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        clearTimeout(timer);
        searchProducts();
    }

});
