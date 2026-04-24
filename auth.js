// Users
function getUsers() {
  try {
    return JSON.parse(localStorage.getItem('r7shop_users')) || [];
  } catch (error) {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem('r7shop_users', JSON.stringify(users));
}

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('r7shop_currentUser')) || null;
  } catch (error) {
    return null;
  }
}

function setCurrentUser(user) {
  localStorage.setItem('r7shop_currentUser', JSON.stringify(user));
}

function clearCurrentUser() {
  localStorage.removeItem('r7shop_currentUser');
}

// Listings
function getListings() {
  try {
    const listings = JSON.parse(localStorage.getItem('r7shop_listings')) || [];
    let updated = false;
    const normalized = listings.map(item => {
      if (!item.id) {
        item.id = `listing-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        updated = true;
      }
      return item;
    });
    if (updated) {
      saveListings(normalized);
    }
    return normalized;
  } catch (error) {
    return [];
  }
}

function saveListings(listings) {
  localStorage.setItem('r7shop_listings', JSON.stringify(listings));
}

// Cart
function getCart() {
  try {
    return JSON.parse(localStorage.getItem('r7shop_cart')) || [];
  } catch (error) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem('r7shop_cart', JSON.stringify(cart));
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.remove('hidden');
  window.clearTimeout(toast.timeoutId);
  toast.timeoutId = window.setTimeout(() => {
    toast.classList.add('hidden');
  }, 1800);
}

function renderHomepageListings() {
  const homepageListingFeed = document.getElementById('homepageListingFeed');
  if (!homepageListingFeed) return;
  
  const searchInput = document.getElementById('searchInput');
  const categoryFilter = document.getElementById('categoryFilter');
  const sortSelect = document.getElementById('sortSelect');
  
  let listings = getListings();
  if (!listings.length) {
    homepageListingFeed.innerHTML = '<p class="empty-results">Hozircha bozor e\'lonlari yo\'q. Iltimos e\'lon bering yoki keyinroq qayta urinib ko\'ring.</p>';
    return;
  }

  // Qidiruv
  const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
  if (query) {
    listings = listings.filter(listing =>
      listing.title.toLowerCase().includes(query) ||
      listing.description.toLowerCase().includes(query) ||
      listing.seller.toLowerCase().includes(query)
    );
  }

  // Kategoriya filtri
  const category = categoryFilter ? categoryFilter.value : 'all';
  if (category !== 'all') {
    listings = listings.filter(listing => listing.category === category);
  }

  // Saralash
  const sort = sortSelect ? sortSelect.value : 'newest';
  if (sort === 'price-low') {
    listings.sort((a, b) => a.price - b.price);
  } else if (sort === 'price-high') {
    listings.sort((a, b) => b.price - a.price);
  } else {
    listings.sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  if (!listings.length) {
    homepageListingFeed.innerHTML = '<p class="empty-results">Qidiruvga mos e\'lonlar topilmadi.</p>';
    return;
  }

  homepageListingFeed.innerHTML = listings.map(listing => `
    <article class="product-card listing-card" data-id="${listing.id}">
      <img src="${listing.images && listing.images.length > 0 ? listing.images[0] : 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80'}" alt="${listing.title}" />
      <div class="product-info">
        <h3>${listing.title}</h3>
        <div class="product-meta">
          <strong>$${listing.price.toFixed(2)}</strong>
          <span>${listing.category}</span>
        </div>
        <button class="button primary view-details" data-id="${listing.id}">Batafsil</button>
      </div>
    </article>
  `).join('');
}

function addListingToCart(listingId) {
  const listing = getListings().find(item => item.id === listingId);
  if (!listing) return;
  const cart = getCart();
  const existing = cart.find(item => item.id === listingId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...listing, quantity: 1 });
  }
  saveCart(cart);
  showToast('Mahsulot savatga qo\'shildi!');
}

function updateAuthLinks() {
  const user = getCurrentUser();
  const authLinks = document.querySelectorAll('.auth-link');
  const logoutLink = document.getElementById('logoutLink');
  if (logoutLink) {
    if (user) {
      logoutLink.classList.remove('hidden');
      authLinks.forEach(link => link.classList.add('hidden'));
    } else {
      logoutLink.classList.add('hidden');
      authLinks.forEach(link => link.classList.remove('hidden'));
    }
  }
}

function logoutUser(event) {
  event.preventDefault();
  clearCurrentUser();
  updateAuthLinks();
  window.location.href = 'index.html';
}

function registerUser(event) {
  event.preventDefault();
  const authMessage = document.getElementById('authMessage');
  const name = document.getElementById('registerName').value.trim();
  const email = document.getElementById('registerEmail').value.trim().toLowerCase();
  const password = document.getElementById('registerPassword').value.trim();
  const confirm = document.getElementById('registerConfirm').value.trim();

  if (!name || !email || !password || !confirm) {
    if (authMessage) authMessage.textContent = 'Iltimos barcha maydonlarni to\'ldiring.';
    if (authMessage) authMessage.className = 'auth-message error';
    return;
  }

  if (password !== confirm) {
    if (authMessage) authMessage.textContent = 'Parollar mos kelmadi.';
    if (authMessage) authMessage.className = 'auth-message error';
    return;
  }

  const users = getUsers();
  if (users.find(u => u.email === email)) {
    if (authMessage) authMessage.textContent = 'Shu email bilan account allaqachon mavjud.';
    if (authMessage) authMessage.className = 'auth-message error';
    return;
  }

  users.push({ name, email, password });
  saveUsers(users);
  if (authMessage) authMessage.textContent = 'Ro\'yxatdan muvaffaqiyatli o\'tdingiz! Kirishingiz mumkin.';
  if (authMessage) authMessage.className = 'auth-message success';
  setTimeout(() => window.location.href = 'login.html', 1500);
}

function loginUser(event) {
  event.preventDefault();
  const authMessage = document.getElementById('authMessage');
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const password = document.getElementById('loginPassword').value.trim();

  if (!email || !password) {
    if (authMessage) authMessage.textContent = 'Email va parolni kiriting.';
    if (authMessage) authMessage.className = 'auth-message error';
    return;
  }

  const user = getUsers().find(u => u.email === email && u.password === password);
  if (!user) {
    if (authMessage) authMessage.textContent = 'Email yoki parol noto\'g\'ri.';
    if (authMessage) authMessage.className = 'auth-message error';
    return;
  }

  setCurrentUser({ name: user.name, email: user.email });
  if (authMessage) authMessage.textContent = 'Xush kelibsiz, ' + user.name + '!';
  if (authMessage) authMessage.className = 'auth-message success';
  setTimeout(() => window.location.href = 'sell.html', 1500);
}

function handleSellForm(event) {
  event.preventDefault();
  const authMessage = document.getElementById('authMessage');
  const user = getCurrentUser();
  if (!user) {
    if (authMessage) authMessage.textContent = 'Avval kirishingiz kerak.';
    if (authMessage) authMessage.className = 'auth-message error';
    return;
  }

  const title = document.getElementById('itemTitle').value.trim();
  const category = document.getElementById('itemCategory').value;
  const price = parseFloat(document.getElementById('itemPrice').value);
  const description = document.getElementById('itemDescription').value.trim();
  const imageInput = document.getElementById('itemImages');

  if (!title || !category || !price || !description) {
    if (authMessage) authMessage.textContent = 'Iltimos barcha majburiy maydonlarni to\'ldiring.';
    if (authMessage) authMessage.className = 'auth-message error';
    return;
  }

  if (!imageInput.files || imageInput.files.length === 0) {
    const images = ['https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80'];
    saveListing({
      seller: user.name,
      email: user.email,
      title,
      category,
      price,
      images,
      description,
      date: new Date().toISOString()
    });
    if (authMessage) authMessage.textContent = 'E\'loningiz saqlandi. Rahmat!';
    if (authMessage) authMessage.className = 'auth-message success';
    event.target.reset();
    return;
  }

  if (imageInput.files.length > 6) {
    if (authMessage) authMessage.textContent = 'Maksimal 6 ta rasm yuklashingiz mumkin.';
    if (authMessage) authMessage.className = 'auth-message error';
    return;
  }

  // Fayllarni tekshirish
  for (let i = 0; i < imageInput.files.length; i++) {
    const file = imageInput.files[i];
    if (!file.type.match('image/(jpeg|jpg|png)')) {
      if (authMessage) authMessage.textContent = 'Faqat JPG yoki PNG rasmlar qabul qilinadi.';
      if (authMessage) authMessage.className = 'auth-message error';
      return;
    }
    if (file.size > 5 * 1024 * 1024) { // 5MB
      if (authMessage) authMessage.textContent = 'Har bir rasm 5MB dan oshmasligi kerak.';
      if (authMessage) authMessage.className = 'auth-message error';
      return;
    }
  }

  const images = [];
  let processed = 0;
  const total = imageInput.files.length;

  for (let i = 0; i < total; i++) {
    const file = imageInput.files[i];
    const reader = new FileReader();
    reader.onload = function(e) {
      images.push(e.target.result);
      processed++;
      if (processed === total) {
        saveListing({
          seller: user.name,
          email: user.email,
          title,
          category,
          price,
          images,
          description,
          date: new Date().toISOString()
        });
        if (authMessage) authMessage.textContent = 'E\'loningiz saqlandi. Rahmat!';
        if (authMessage) authMessage.className = 'auth-message success';
        event.target.reset();
      }
    };
    reader.onerror = function() {
      if (authMessage) authMessage.textContent = 'Rasm yuklashda xatolik yuz berdi.';
      if (authMessage) authMessage.className = 'auth-message error';
    };
    reader.readAsDataURL(file);
  }
}

function saveListing(listing) {
  try {
    const listings = getListings();
    const listingWithId = {
      id: listing.id || `listing-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      ...listing
    };
    listings.unshift(listingWithId);
    saveListings(listings);
    renderHomepageListings();
  } catch (error) {
    console.error(error);
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  const registerForm = document.getElementById('registerForm');
  const loginForm = document.getElementById('loginForm');
  const sellForm = document.getElementById('sellForm');
  const searchInput = document.getElementById('searchInput');
  const categoryFilter = document.getElementById('categoryFilter');
  const sortSelect = document.getElementById('sortSelect');
  const homepageListingFeed = document.getElementById('homepageListingFeed');
  const logoutLink = document.getElementById('logoutLink');

  renderHomepageListings();
  updateAuthLinks();

  if (registerForm) {
    registerForm.addEventListener('submit', registerUser);
  }

  if (loginForm) {
    loginForm.addEventListener('submit', loginUser);
  }

  if (sellForm) {
    sellForm.addEventListener('submit', handleSellForm);
  }

  if (searchInput) {
    searchInput.addEventListener('input', () => renderHomepageListings());
  }

  if (categoryFilter) {
    categoryFilter.addEventListener('change', () => renderHomepageListings());
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', () => renderHomepageListings());
  }

  if (homepageListingFeed) {
    homepageListingFeed.addEventListener('click', event => {
      const detailsButton = event.target.closest('.view-details');
      if (detailsButton) {
        const listingId = detailsButton.dataset.id;
        window.location.href = `listing.html?id=${listingId}`;
      }
    });
  }

  if (logoutLink) {
    logoutLink.addEventListener('click', logoutUser);
  }
});
