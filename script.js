const api = {
  async getProducts(){ const r = await fetch('/api/products'); return r.json(); },
  async register(payload){ const r = await fetch('/api/auth/register',{method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload)}); return r.json(); },
  async login(payload){ const r = await fetch('/api/auth/login',{method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload)}); return r.json(); },
  async createOrder(token, payload){ const r = await fetch('/api/orders',{method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+token}, body: JSON.stringify(payload)}); return r.json(); },
  async myOrders(token){ const r = await fetch('/api/orders/me',{headers:{'Authorization':'Bearer '+token}}); return r.json(); },
};

const state = {
  cart: JSON.parse(localStorage.getItem('cart')||'[]'),
  token: localStorage.getItem('token')||'',
  user: JSON.parse(localStorage.getItem('user')||'null'),
};

function saveCart(){ localStorage.setItem('cart', JSON.stringify(state.cart)); updateCartCount(); }

function updateCartCount(){
  const count = state.cart.reduce((a,i)=>a+i.qty,0);
  document.getElementById('cartCount').textContent = count;
}

function renderProducts(products){
  const container = document.getElementById('products');
  container.innerHTML = '';
  products.forEach(p => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <img src="${p.image || 'https://picsum.photos/seed/'+p._id+'/400/300'}" alt="${p.title}">
      <h3>${p.title}</h3>
      <p>${p.description||''}</p>
      <strong>$${p.price.toFixed(2)}</strong>
      <button>Add to cart</button>
    `;
    card.querySelector('button').addEventListener('click', ()=>{
      const existing = state.cart.find(i=>i.productId===p._id);
      if (existing) existing.qty += 1; else state.cart.push({ productId: p._id, title: p.title, price: p.price, qty: 1 });
      saveCart();
    });
    container.appendChild(card);
  });
}

function renderAuthState(){
  const loginBtn = document.getElementById('loginBtn');
  const registerBtn = document.getElementById('registerBtn');
  const logoutBtn = document.getElementById('logoutBtn');
  const userInfo = document.getElementById('userInfo');
  if (state.token){
    loginBtn.style.display='none'; registerBtn.style.display='none'; logoutBtn.style.display='inline-block';
    userInfo.textContent = state.user ? 'Hello, '+state.user.name : '';
  } else {
    loginBtn.style.display='inline-block'; registerBtn.style.display='inline-block'; logoutBtn.style.display='none';
    userInfo.textContent = '';
  }
}

function openCart(){
  const modal = document.getElementById('cartModal');
  const itemsEl = document.getElementById('cartItems');
  itemsEl.innerHTML='';
  let total = 0;
  state.cart.forEach(i => {
    total += i.price * i.qty;
    const row = document.createElement('div');
    row.innerHTML = `<span>${i.title} x ${i.qty}</span><span>$${(i.price*i.qty).toFixed(2)}</span>`;
    itemsEl.appendChild(row);
  });
  document.getElementById('cartTotal').textContent = 'Total: $'+ total.toFixed(2);
  modal.style.display='flex';
}

function closeCart(){ document.getElementById('cartModal').style.display='none'; }

async function placeOrder(){
  const name = document.getElementById('shipName').value.trim();
  const address = document.getElementById('shipAddress').value.trim();
  const msg = document.getElementById('checkoutMsg');
  msg.textContent = '';

  if (!state.token){ msg.textContent = 'Please login first.'; return; }
  if (!name || !address){ msg.textContent = 'Enter shipping details.'; return; }
  if (state.cart.length === 0){ msg.textContent = 'Your cart is empty.'; return; }

  const payload = { 
    items: state.cart.map(i => ({ productId: i.productId, qty: i.qty })),
    shipping: { name, address }
  };
  const res = await api.createOrder(state.token, payload);
  if (res && res._id){
    msg.textContent = 'Order placed: #' + res._id;
    state.cart = []; saveCart();
  } else {
    msg.textContent = (res && res.error) ? res.error : 'Order failed';
  }
}

async function loginFlow(){
  const email = prompt('Email:');
  const password = prompt('Password:');
  if (!email || !password) return;
  const res = await api.login({ email, password });
  if (res.token){
    state.token = res.token; state.user = res.user;
    localStorage.setItem('token', state.token);
    localStorage.setItem('user', JSON.stringify(state.user));
    renderAuthState();
    alert('Logged in!');
  } else {
    alert(res.error || 'Login failed');
  }
}

async function registerFlow(){
  const name = prompt('Name:');
  const email = prompt('Email:');
  const password = prompt('Password:');
  if (!name || !email || !password) return;
  const res = await api.register({ name, email, password });
  if (res && res.id){
    alert('Registered. Now login.');
  } else {
    alert(res.error || 'Registration failed');
  }
}

function logout(){
  state.token = ''; state.user = null;
  localStorage.removeItem('token'); localStorage.removeItem('user');
  renderAuthState();
}

document.getElementById('viewCartBtn').addEventListener('click', openCart);
document.getElementById('closeCartBtn').addEventListener('click', closeCart);
document.getElementById('checkoutBtn').addEventListener('click', placeOrder);
document.getElementById('loginBtn').addEventListener('click', loginFlow);
document.getElementById('registerBtn').addEventListener('click', registerFlow);
document.getElementById('logoutBtn').addEventListener('click', logout);

(async function init(){
  renderAuthState();
  updateCartCount();
  const products = await api.getProducts();
  renderProducts(products);
})();
