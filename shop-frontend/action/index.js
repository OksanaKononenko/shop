// ==========================================
// 1. ГЛОБАЛЬНІ ЗМІННІ
// ==========================================
let allProducts = [];
// Ініціалізація кошика з localStorage
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// ==========================================
// 2. СТАРТ ПРОГРАМИ (Коли сторінка завантажилась)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    // Відмальовуємо кошик одразу при старті
    renderCart();
    updateCartCounter();
    
    // Завантажуємо товари
    fetchProducts();

    // Вішаємо слухачі подій (кліки)
    setupEventListeners();
});

// ==========================================
// 3. РОБОТА З ТОВАРАМИ (API)
// ==========================================
function fetchProducts() {
    const container = document.getElementById('products-container');
    
    fetch('http://localhost:3000/api/products')
        .then(res => res.json())
        .then(products => {
            allProducts = products;
            renderProducts(products);
            fillCategories(products);
        })
        .catch(err => {
            console.error(err);
            // Додав фейкові дані для тестування, якщо сервер вимкнений
            container.innerHTML = '<p style="color:orange;">Сервер недоступний. Показую тестові товари:</p>';
            allProducts = [
                { id: 1, name: "Ноутбук", price: 25000, category: "Електроніка", stock: 3, image: "" },
                { id: 2, name: "Мишка", price: 850, category: "Електроніка", stock: 5, image: "" },
                { id: 3, name: "Книга JS", price: 400, category: "Книги", stock: 10, image: "" }
            ];
            renderProducts(allProducts);
            fillCategories(allProducts);
        });
}

function renderProducts(products) {
    const container = document.getElementById('products-container');
    container.innerHTML = '';

    if (products.length === 0) {
        container.innerHTML = '<p>Немає товарів</p>';
        return;
    }

    products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';

        // ВИПРАВЛЕНО: Тепер дані беруться з об'єкта product, а не захардкоджені!
        card.innerHTML = `
            <p style="color: gray; font-size: 12px;">${product.category}</p>
            <img 
                src="${product.image ? product.image : 'https://dummyimage.com/150x150/cccccc/000000.png&text=No+Photo'}" 
                onerror="this.onerror=null; this.src='https://dummyimage.com/150x150/cccccc/000000.png&text=No+Photo';"
                alt="${product.name}">
            <h3>${product.name}</h3>
            <p>Ціна: ${product.price} грн</p>
           
            <p style="font-size: 12px; color: ${product.stock > 0 ? 'green' : 'red'}">В наявності: ${product.stock} шт.</p>
            <button class="buy-btn"
                data-id="${product.id}" 
                data-name="${product.name}"                        
                data-price="${product.price}"
                data-stock="${product.stock}">
                ${product.stock > 0 ? 'Купити' : 'Немає в наявності'}
            </button>
        `;
        container.appendChild(card);
    });
}

function fillCategories(products) {
    const filter = document.getElementById('category-filter');
    // Очищаємо перед заповненням (залишаємо тільки "Всі категорії")
    filter.innerHTML = '<option value="all">Всі категорії</option>';
    
    const categories = [...new Set(products.map(p => p.category))];
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        filter.appendChild(option);
    });
}

// ==========================================
// 4. ЛОГІКА КОШИКА
// ==========================================
function addToCart(product) {
    const existingProduct = cart.find(item => item.id == product.id); // Використовуємо == бо з dataset приходить рядок
    
    if (existingProduct) {
        if (existingProduct.quantity >= product.stock) {
            alert(`🚫 Вибачте, товар "${product.name}" закінчився! Доступно лише ${product.stock} шт.`);
            return;
        }
        existingProduct.quantity += 1;
    } else {
        if (product.stock > 0) {
            cart.push(product);
        } else {
            alert(`🚫 Вибачте, товар "${product.name}" повністю розпродано!`);
            return;
        }
    }
    
    saveCart();
    renderCart();
    updateCartCounter();
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function renderCart() {
    const cartContainer = document.getElementById('cart-items-container');
    const totalPriceElement = document.getElementById('cart-total-price');
    
    cartContainer.innerHTML = '';

    if (cart.length === 0) {
        cartContainer.innerHTML = '<p>Ваш кошик наразі порожній 😔</p>';
        totalPriceElement.textContent = '0';
        return; 
    }

    let totalSum = 0; 

    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        totalSum +=  itemTotal ;
        totalSum = Math.round(totalSum * 100) / 100;  // Округлення до 2 знаків після коми/ щоб число  не ставало рядком, можна   помножити число, заокруглити його і поділити назад
        cartContainer.innerHTML += `
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #eee; padding: 10px 0;">
                <div>
                    <strong>${item.name}</strong>
                    <div style="display: flex; align-items: center; gap: 10px; margin-top: 8px;">
                        <button class="decrease-btn" data-index="${index}" style="cursor:pointer; padding: 2px 10px; background: #ddd; border: none; border-radius: 4px;">-</button>
                        <span style="font-weight: bold;">${item.quantity} шт.</span>
                        <button class="increase-btn" data-index="${index}" style="cursor:pointer; padding: 2px 10px; background: #ddd; border: none; border-radius: 4px;">+</button>
                    </div>
                </div>
                <div style="text-align: right;">
                    <strong>${itemTotal} грн</strong><br>
                 
                    <button class="remove-btn" data-index="${index}" style="margin-top: 5px; color: red; cursor: pointer; background: none; border: none;">
                        ❌ Видалити
                    </button>
                </div>
            </div>
        `;
    });

    totalPriceElement.textContent = totalSum;
}

function updateCartCounter() {
    const counterElement = document.getElementById('cart-counter');
    if (!counterElement) return; 
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    counterElement.textContent = totalItems;
}

// ==========================================
// 5. ДЕЛЕГУВАННЯ ПОДІЙ (Кліки)
// ==========================================
function setupEventListeners() {
    // Клік по кнопці "Оновити товари"
    document.getElementById('get-products').addEventListener('click', fetchProducts);

    // Зміна категорії
    document.getElementById('category-filter').addEventListener('change', (e) => {
        const value = e.target.value;
        if (value === 'all') {
            renderProducts(allProducts);
        } else {
            const filtered = allProducts.filter(p => p.category === value);
            renderProducts(filtered);
        }
    });

    // Клік по кнопці "Купити" на товарах
    document.getElementById('products-container').addEventListener('click', function(event) {
        if (event.target.classList.contains('buy-btn')) {
            const button = event.target;
            
            const newProduct = {
                id: button.dataset.id,
                name: button.dataset.name,
                price: Number(button.dataset.price),
                stock: Number(button.dataset.stock),
                quantity: 1
            };

            if(newProduct.stock <= 0) return; // Захист від кліку по товару якого немає

            addToCart(newProduct);
        }
    });

    // Кліки всередині кошика (Видалити, Плюс, Мінус)
    document.getElementById('cart-items-container').addEventListener('click', function(event) {
        const index = event.target.dataset.index;

        if (event.target.classList.contains('remove-btn')) {
            // Видалити товар
            cart.splice(index, 1);
        } 
        else if (event.target.classList.contains('increase-btn')) {
            // Збільшити кількість
            if (cart[index].quantity < cart[index].stock) {
                cart[index].quantity += 1;
            } else {
                alert("Максимальна кількість на складі!");
            }
        } 
        else if (event.target.classList.contains('decrease-btn')) {
            // Зменшити кількість
            if (cart[index].quantity > 1) {
                cart[index].quantity -= 1;
            } else {
                // Якщо товар 1 і натискають мінус - пропонуємо видалити
                if(confirm("Видалити товар з кошика?")) {
                    cart.splice(index, 1);
                }
            }
        }

        // Якщо відбулась будь-яка з цих подій - оновлюємо дані
        if(event.target.tagName === 'BUTTON') {
            saveCart();
            renderCart();
            updateCartCounter();
        }
    });
}

// Знаходимо твою кнопку за ID
const checkoutBtn = document.getElementById('checkout-btn');

checkoutBtn.addEventListener('click', function(event) {
    event.preventDefault(); // Зупиняємо стандартний перехід за посиланням

    // Перевіряємо, чи є користувач (зазвичай це токен в localStorage)
    const isLoggedIn = localStorage.getItem('userToken');

    if (!isLoggedIn) {
        // Якщо не авторизований — кидаємо на сторінку входу
        alert('Будь ласка, увійдіть в особистий кабінет для оформлення замовлення.');
        window.location.href = './login.html'; 
    } else {
        // Якщо авторизований — переходимо до сторінки оплати/оформлення
        window.location.href = './checkout.html';
    }
});

document.addEventListener("DOMContentLoaded", () => {
    // Знаходимо наші елементи
    const cartSection = document.getElementById("cart-section");
    const openCartBtn = document.getElementById("open-cart-btn");
    const closeCartBtn = document.getElementById("close-cart-btn");

    // Подія: коли клікаємо "Відкрити кошик"
    openCartBtn.addEventListener("click", () => {
        cartSection.classList.add("open"); // Додаємо клас, і кошик виїжджає
    });

    // Подія: коли клікаємо на хрестик "Закрити"
    closeCartBtn.addEventListener("click", () => {
        cartSection.classList.remove("open"); // Забираємо клас, і кошик ховається
    });
});