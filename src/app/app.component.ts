import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

type Page =
  | 'home'
  | 'shop'
  | 'product'
  | 'cart'
  | 'checkout'
  | 'order'
  | 'account'
  | 'blog'
  | 'contact'
  | 'wishlist'
  | 'login'
  | 'register';

type ProductCategory = 'Skincare' | 'Makeup' | 'Hair Care';
type ProductTab = 'description' | 'ingredients' | 'reviews' | 'qa';
type PaymentMethod = 'card' | 'paypal';

interface ProductReview {
  author: string;
  rating: number;
  text: string;
}

interface ProductQuestion {
  question: string;
  answer: string;
}

interface Product {
  id: number;
  name: string;
  brand: string;
  category: ProductCategory;
  price: number;
  rating: number;
  image: string;
  images: string[];
  description: string;
  size: string;
  badge?: string;
  ingredients: string[];
  reviews: ProductReview[];
  qa: ProductQuestion[];
}

interface CartItem extends Product {
  quantity: number;
}

interface AppUser {
  fullName: string;
  email: string;
}

interface StoredUser extends AppUser {
  password: string;
}

interface CheckoutForm {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
  cardNumber: string;
  cardExpiry: string;
  cardCvc: string;
  note: string;
}

interface ContactForm {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  subscribe: boolean;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  private readonly usersStorageKey = 'lunaBeautyUsers';
  private readonly currentUserStorageKey = 'lunaBeautyCurrentUser';
  private readonly emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  page: Page = 'home';

  menuOpen = false;
  cartDrawerOpen = false;

  searchTerm = '';
  categoryFilter: ProductCategory | 'All' = 'All';
  priceFilter = 120;
  ratingFilter = 0;
  sortFilter = 'default';

  selectedProduct: Product | null = null;
  selectedImageIndex = 0;
  activeProductTab: ProductTab = 'description';

  currentUser: AppUser | null = this.loadCurrentUser();

  loginForm = {
    email: '',
    password: ''
  };

  registerForm = {
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  };

  checkoutForm: CheckoutForm = {
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    paymentMethod: 'card',
    cardNumber: '',
    cardExpiry: '',
    cardCvc: '',
    note: ''
  };

  contactForm: ContactForm = {
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    subscribe: false
  };

  contactErrors: string[] = [];
  contactSuccess = '';

  newsletterEmail = '';
  newsletterMessage = '';

  discountCode = '';
  discountApplied = false;
  discountMessage = '';

  toastMessage = '';

  authErrors: string[] = [];
  checkoutErrors: string[] = [];

  orderNumber = '';
  lastOrderTotal = 0;
  lastOrderItemsCount = 0;

  wishlistIds: number[] = [];
  cart: CartItem[] = [];

  products: Product[] = [
    {
      id: 1,
      name: 'Beauty of Joseon Relief Sun: Rice + Probiotics SPF50+',
      brand: 'Beauty of Joseon',
      category: 'Skincare',
      price: 16.90,
      rating: 4.9,
      image: 'assets/products/beauty-of-joseon-relief-sun.jpg',
      images: ['assets/products/beauty-of-joseon-relief-sun.jpg'],
      size: '50 ml',
      badge: 'SPF50+',
      description:
        'Корейски слънцезащитен крем с лека текстура, оризов екстракт и пробиотици. Подходящ за ежедневна употреба, без тежко или мазно усещане върху кожата.',
      ingredients: ['Оризов екстракт', 'Пробиотици', 'Хидратиращи агенти', 'UV филтри'],
      reviews: [
        { author: 'Мария', rating: 5, text: 'Лек е и не оставя бял филм. Много добър под грим.' },
        { author: 'Елица', rating: 5, text: 'Любимият ми SPF за всеки ден.' }
      ],
      qa: [
        { question: 'Подходящ ли е за чувствителна кожа?', answer: 'Да, текстурата е лека и е подходяща за ежедневна употреба.' },
        { question: 'Може ли под грим?', answer: 'Да, попива добре и работи добре като последна стъпка преди грим.' }
      ]
    },
    {
      id: 2,
      name: 'COSRX Advanced Snail 96 Mucin Power Essence',
      brand: 'COSRX',
      category: 'Skincare',
      price: 22.90,
      rating: 4.8,
      image: 'assets/products/cosrx-snail-96-essence.jpg',
      images: ['assets/products/cosrx-snail-96-essence.jpg'],
      size: '100 ml',
      badge: 'Bestseller',
      description:
        'Лека есенция с 96% snail mucin filtrate. Хидратира, омекотява и подпомага по-свежия, гладък и еластичен вид на кожата.',
      ingredients: ['Snail mucin filtrate', 'Sodium hyaluronate', 'Allantoin', 'Panthenol'],
      reviews: [
        { author: 'Деница', rating: 5, text: 'Кожата ми изглежда по-хидратирана още след първата седмица.' },
        { author: 'Нора', rating: 4, text: 'Много икономичен продукт, попива добре.' }
      ],
      qa: [
        { question: 'Кога се нанася?', answer: 'След тонер и преди крем.' },
        { question: 'Подходяща ли е за суха кожа?', answer: 'Да, особено ако се комбинира с хидратиращ крем.' }
      ]
    },
    {
      id: 3,
      name: 'Anua Heartleaf 77% Soothing Toner',
      brand: 'Anua',
      category: 'Skincare',
      price: 21.90,
      rating: 4.8,
      image: 'assets/products/anua-heartleaf-77-toner.jpg',
      images: ['assets/products/anua-heartleaf-77-toner.jpg'],
      size: '250 ml',
      badge: 'Calming',
      description:
        'Успокояващ тонер със 77% Heartleaf екстракт. Подходящ за чувствителна кожа, зачервявания и възстановяване на баланса след почистване.',
      ingredients: ['Heartleaf extract', 'Betaine', 'Panthenol', 'Centella asiatica'],
      reviews: [
        { author: 'Габриела', rating: 5, text: 'Много нежен тонер, кожата ми се успокоява бързо.' },
        { author: 'Силвия', rating: 4, text: 'Добър за сутрин и вечер.' }
      ],
      qa: [
        { question: 'Има ли аромат?', answer: 'Формулата е лека и е насочена към чувствителна кожа.' },
        { question: 'За мазна кожа става ли?', answer: 'Да, не е тежък и попива бързо.' }
      ]
    },
    {
      id: 4,
      name: 'SKIN1004 Hyalu-Cica Water-Fit Sun Serum SPF50+',
      brand: 'SKIN1004',
      category: 'Skincare',
      price: 18.90,
      rating: 4.7,
      image: 'assets/products/skin1004-hyalu-cica-sun-serum.jpg',
      images: ['assets/products/skin1004-hyalu-cica-sun-serum.jpg'],
      size: '50 ml',
      badge: 'Lightweight',
      description:
        'Корейски слънцезащитен серум с центела и хиалуронова киселина. Лек, немазен и удобен за ежедневна употреба под грим.',
      ingredients: ['Centella asiatica', 'Hyaluronic acid', 'Niacinamide', 'UV filters'],
      reviews: [
        { author: 'Ани', rating: 5, text: 'Най-лекият SPF, който съм ползвала.' },
        { author: 'Пламена', rating: 4, text: 'Попива бързо и не лепне.' }
      ],
      qa: [
        { question: 'Оставя ли бял филм?', answer: 'При нормално количество не оставя тежък бял филм.' },
        { question: 'Подходящ ли е за лято?', answer: 'Да, леката текстура е удобна за топло време.' }
      ]
    },
    {
      id: 5,
      name: 'rom&nd Juicy Lasting Tint',
      brand: 'rom&nd',
      category: 'Makeup',
      price: 12.90,
      rating: 4.7,
      image: 'assets/products/romand-juicy-lasting-tint.jpg',
      images: ['assets/products/romand-juicy-lasting-tint.jpg'],
      size: '5.5 g',
      badge: 'Tint',
      description:
        'Корейски lip tint с glossy ефект и наситен цвят. Оставя красив stain върху устните и е подходящ за естествен K-beauty грим.',
      ingredients: ['Гланцови полимери', 'Оцветяващи пигменти', 'Хидратиращи агенти'],
      reviews: [
        { author: 'Ралица', rating: 5, text: 'Цветът е много красив и издържа добре.' },
        { author: 'Ива', rating: 4, text: 'Много приятна текстура, не е тежък.' }
      ],
      qa: [
        { question: 'Лепне ли?', answer: 'Има glossy ефект, но текстурата е комфортна.' },
        { question: 'Оставя ли цвят след изтриване?', answer: 'Да, оставя лек stain върху устните.' }
      ]
    },
    {
      id: 6,
      name: 'CLIO Kill Lash Superproof Mascara',
      brand: 'CLIO',
      category: 'Makeup',
      price: 16.90,
      rating: 4.7,
      image: 'assets/products/clio-kill-lash-mascara.jpg',
      images: ['assets/products/clio-kill-lash-mascara.jpg'],
      size: '7 g',
      badge: 'Waterproof',
      description:
        'Водоустойчива корейска спирала за извиване, издължаване и дефиниране на миглите. Подходяща за дълготраен clean makeup look.',
      ingredients: ['Восъци', 'Черни пигменти', 'Фиксиращи полимери'],
      reviews: [
        { author: 'Калина', rating: 5, text: 'Не се размазва и държи миглите извити.' },
        { author: 'Моника', rating: 4, text: 'Добра за ежедневен грим.' }
      ],
      qa: [
        { question: 'Водоустойчива ли е?', answer: 'Да, формулата е superproof.' },
        { question: 'Трудно ли се премахва?', answer: 'Най-добре се премахва с двуфазен дегримьор или cleansing balm.' }
      ]
    },
    {
      id: 7,
      name: 'LANEIGE Neo Cushion Matte SPF46 PA++',
      brand: 'LANEIGE',
      category: 'Makeup',
      price: 29.90,
      rating: 4.6,
      image: 'assets/products/laneige-neo-cushion-matte.jpg',
      images: ['assets/products/laneige-neo-cushion-matte.jpg'],
      size: '15 g',
      badge: 'Cushion',
      description:
        'Корейски cushion foundation с matte blur завършек и SPF защита. Подходящ за равномерен тен и леко, модерно покритие.',
      ingredients: ['Пигменти', 'SPF филтри', 'Фиксиращи агенти', 'Хидратиращи агенти'],
      reviews: [
        { author: 'Виктория', rating: 5, text: 'Много красив завършек и удобна опаковка.' },
        { author: 'Лора', rating: 4, text: 'Стои естествено, но покрива добре.' }
      ],
      qa: [
        { question: 'Има ли SPF?', answer: 'Да, продуктът е със SPF46 PA++.' },
        { question: 'Подходящ ли е за мазна кожа?', answer: 'Matte завършекът е добър избор за по-лъщяща кожа.' }
      ]
    },
    {
      id: 8,
      name: 'ETUDE Dear Darling Water Tint',
      brand: 'ETUDE',
      category: 'Makeup',
      price: 7.90,
      rating: 4.5,
      image: 'assets/products/etude-dear-darling-water-tint.jpg',
      images: ['assets/products/etude-dear-darling-water-tint.jpg'],
      size: '9 g',
      badge: 'Lip Tint',
      description:
        'Лек воден tint за устни с бързо абсорбираща се текстура и свеж цвят. Подходящ за natural Korean makeup стил.',
      ingredients: ['Водна база', 'Оцветяващи пигменти', 'Плодови екстракти'],
      reviews: [
        { author: 'Стефи', rating: 4, text: 'Много лек и свеж цвят.' },
        { author: 'Надя', rating: 5, text: 'Перфектен за ежедневен грим.' }
      ],
      qa: [
        { question: 'Силен ли е цветът?', answer: 'Може да се наслагва според желания ефект.' },
        { question: 'Подходящ ли е за сухи устни?', answer: 'Добре е да се нанесе балсам преди него.' }
      ]
    },
    {
      id: 9,
      name: 'Mise En Scene Perfect Serum Original',
      brand: 'Mise En Scene',
      category: 'Hair Care',
      price: 13.90,
      rating: 4.7,
      image: 'assets/products/mise-en-scene-perfect-serum.jpg',
      images: ['assets/products/mise-en-scene-perfect-serum.jpg'],
      size: '80 ml',
      badge: 'Shine',
      description:
        'Корейски серум за коса с масла за блясък, мекота и контрол на хвърчащите краища. Подходящ за суха и третирана коса.',
      ingredients: ['Арганово масло', 'Кокосово масло', 'Масло от камелия', 'Серумна база'],
      reviews: [
        { author: 'Милена', rating: 5, text: 'Косата става много мека и блестяща.' },
        { author: 'Яна', rating: 4, text: 'Малко количество стига за краищата.' }
      ],
      qa: [
        { question: 'Нанася ли се на суха или мокра коса?', answer: 'Може и на влажна, и на суха коса, основно по дължините.' },
        { question: 'Омазнява ли?', answer: 'Използвай малко количество, за да не утежнява.' }
      ]
    },
    {
      id: 10,
      name: 'LADOR Perfect Hair Fill-Up',
      brand: 'LADOR',
      category: 'Hair Care',
      price: 8.90,
      rating: 4.6,
      image: 'assets/products/lador-perfect-hair-fill-up.jpg',
      images: ['assets/products/lador-perfect-hair-fill-up.jpg'],
      size: '4 x 13 ml',
      badge: 'Repair',
      description:
        'Корейска ампула за увредена коса с кератин, колаген и протеини. Помага за по-гладък, мек и възстановен вид на косата.',
      ingredients: ['Кератин', 'Колаген', 'Протеини', 'Хидратиращи агенти'],
      reviews: [
        { author: 'Ева', rating: 5, text: 'След употреба косата изглежда като след салон.' },
        { author: 'Петя', rating: 4, text: 'Много добър продукт за сухи краища.' }
      ],
      qa: [
        { question: 'Колко често се използва?', answer: 'Обикновено 1-2 пъти седмично според състоянието на косата.' },
        { question: 'Подходящо ли е за боядисана коса?', answer: 'Да, особено ако косата е суха или третирана.' }
      ]
    },
    {
      id: 11,
      name: 'KUNDAL Honey & Macadamia Shampoo',
      brand: 'KUNDAL',
      category: 'Hair Care',
      price: 14.90,
      rating: 4.6,
      image: 'assets/products/kundal-honey-macadamia-shampoo.jpg',
      images: ['assets/products/kundal-honey-macadamia-shampoo.jpg'],
      size: '500 ml',
      badge: 'Nourish',
      description:
        'Подхранващ корейски шампоан с мед и макадамия. Почиства нежно и оставя косата по-мека, гладка и ароматна.',
      ingredients: ['Мед', 'Макадамия', 'Почистващи агенти', 'Ароматна композиция'],
      reviews: [
        { author: 'Теодора', rating: 4, text: 'Мирише много приятно и косата е мека.' },
        { author: 'Симона', rating: 5, text: 'Добър избор за ежедневна грижа.' }
      ],
      qa: [
        { question: 'За какъв тип коса е?', answer: 'Подходящ е за нормална към суха коса.' },
        { question: 'Има ли силен аромат?', answer: 'Да, KUNDAL продуктите са известни с приятен аромат.' }
      ]
    },
    {
      id: 12,
      name: 'AROMATICA Rosemary Scalp Scaling Shampoo',
      brand: 'AROMATICA',
      category: 'Hair Care',
      price: 19.90,
      rating: 4.7,
      image: 'assets/products/aromatica-rosemary-scalp-shampoo.jpg',
      images: ['assets/products/aromatica-rosemary-scalp-shampoo.jpg'],
      size: '400 ml',
      badge: 'Scalp Care',
      description:
        'Корейски шампоан за скалп с розмарин. Помага за по-добро почистване на скалпа, свежо усещане и грижа за слаба или омазняваща се коса.',
      ingredients: ['Розмарин', 'Почистващи агенти', 'Билкови екстракти', 'Освежаващи съставки'],
      reviews: [
        { author: 'Анелия', rating: 5, text: 'Скалпът ми се усеща много свеж след измиване.' },
        { author: 'Десислава', rating: 4, text: 'Добър шампоан за омазняващи се корени.' }
      ],
      qa: [
        { question: 'Подходящ ли е за мазен скалп?', answer: 'Да, насочен е към по-добро почистване и свежо усещане.' },
        { question: 'Изсушава ли дължините?', answer: 'Добре е да се комбинира с балсам или маска по дължините.' }
      ]
    }
  ];

  get filteredProducts(): Product[] {
    let result = this.products.filter(
      product =>
        `${product.name} ${product.brand} ${product.category}`
          .toLowerCase()
          .includes(this.searchTerm.toLowerCase()) &&
        (this.categoryFilter === 'All' || product.category === this.categoryFilter) &&
        product.price <= Number(this.priceFilter) &&
        product.rating >= Number(this.ratingFilter)
    );

    if (this.sortFilter === 'low') {
      result = [...result].sort((a, b) => a.price - b.price);
    }

    if (this.sortFilter === 'high') {
      result = [...result].sort((a, b) => b.price - a.price);
    }

    if (this.sortFilter === 'rating') {
      result = [...result].sort((a, b) => b.rating - a.rating);
    }

    return result;
  }

  get wishlistProducts(): Product[] {
    return this.products.filter(product => this.wishlistIds.includes(product.id));
  }

  get wishlistCount(): number {
    return this.wishlistIds.length;
  }

  get cartCount(): number {
    return this.cart.reduce((sum, item) => sum + item.quantity, 0);
  }

  get cartTotal(): number {
    return this.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  get shippingCost(): number {
    if (this.cartTotal <= 0 || this.cartTotal >= 50) {
      return 0;
    }

    return 4.99;
  }

  get discountAmount(): number {
    if (!this.discountApplied) {
      return 0;
    }

    return this.cartTotal * 0.10;
  }

  get grandTotal(): number {
    return Math.max(this.cartTotal - this.discountAmount + this.shippingCost, 0);
  }

  go(page: Page): void {
    this.page = page;
    this.menuOpen = false;
    this.authErrors = [];
    this.checkoutErrors = [];
    this.contactErrors = [];

    if (page === 'checkout' && this.currentUser) {
      this.checkoutForm.fullName ||= this.currentUser.fullName;
      this.checkoutForm.email ||= this.currentUser.email;
    }

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  filterCategory(category: ProductCategory): void {
    this.categoryFilter = category;
    this.go('shop');
  }

  openProduct(product: Product): void {
    this.selectedProduct = product;
    this.selectedImageIndex = 0;
    this.activeProductTab = 'description';
    this.go('product');
  }

  selectProductImage(index: number): void {
    this.selectedImageIndex = index;
  }

  nextProductImage(): void {
    if (!this.selectedProduct) {
      return;
    }

    this.selectedImageIndex =
      (this.selectedImageIndex + 1) % this.selectedProduct.images.length;
  }

  previousProductImage(): void {
    if (!this.selectedProduct) {
      return;
    }

    this.selectedImageIndex =
      (this.selectedImageIndex - 1 + this.selectedProduct.images.length) %
      this.selectedProduct.images.length;
  }

  setProductTab(tab: ProductTab): void {
    this.activeProductTab = tab;
  }

  getSelectedProductImage(): string {
    if (!this.selectedProduct) {
      return 'assets/luna-logo.jpeg';
    }

    return (
      this.selectedProduct.images[this.selectedImageIndex] ||
      this.selectedProduct.image ||
      'assets/luna-logo.jpeg'
    );
  }

  toggleWishlist(product: Product): void {
    if (this.isWishlisted(product)) {
      this.wishlistIds = this.wishlistIds.filter(id => id !== product.id);
      return;
    }

    this.wishlistIds = [...this.wishlistIds, product.id];
  }

  isWishlisted(product: Product): boolean {
    return this.wishlistIds.includes(product.id);
  }

  addToCart(product: Product): void {
    const item = this.cart.find(cartItem => cartItem.id === product.id);

    if (item) {
      item.quantity++;
    } else {
      this.cart.push({
        ...product,
        quantity: 1
      });
    }

    this.cartDrawerOpen = true;
  }

  removeFromCart(id: number): void {
    this.cart = this.cart.filter(item => item.id !== id);
  }

  qty(id: number, change: number): void {
    const item = this.cart.find(cartItem => cartItem.id === id);

    if (!item) {
      return;
    }

    item.quantity += change;

    if (item.quantity <= 0) {
      this.removeFromCart(id);
    }
  }

  proceedToCheckout(): void {
    if (this.cart.length === 0) {
      this.checkoutErrors = ['Количката е празна. Добавете продукт преди checkout.'];
      this.go('cart');
      return;
    }

    this.go('checkout');
  }

  placeOrder(): void {
    this.checkoutErrors = this.validateCheckout();

    if (this.checkoutErrors.length > 0) {
      return;
    }

    this.orderNumber = `LB-${Date.now().toString().slice(-6)}`;
    this.lastOrderTotal = this.grandTotal;
    this.lastOrderItemsCount = this.cartCount;
    this.cart = [];
    this.discountApplied = false;
    this.discountCode = '';
    this.discountMessage = '';
    this.showToast('Поръчката е направена успешно.');

    this.checkoutForm = {
      fullName: this.currentUser?.fullName || '',
      email: this.currentUser?.email || '',
      phone: '',
      address: '',
      city: '',
      postalCode: '',
      paymentMethod: 'card',
      cardNumber: '',
      cardExpiry: '',
      cardCvc: '',
      note: ''
    };

    this.go('order');
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.categoryFilter = 'All';
    this.priceFilter = 120;
    this.ratingFilter = 0;
    this.sortFilter = 'default';
  }

  applyDiscount(): void {
    if (this.cart.length === 0) {
      this.discountMessage = 'Добавете продукт в количката преди да използвате код.';
      this.showToast(this.discountMessage);
      return;
    }

    const code = this.discountCode.trim().toUpperCase();

    if (!code) {
      this.discountMessage = 'Въведете промо код.';
      return;
    }

    if (code !== 'LUNA10') {
      this.discountApplied = false;
      this.discountMessage = 'Невалиден промо код.';
      this.showToast('Промо кодът е невалиден.');
      return;
    }

    this.discountApplied = true;
    this.discountMessage = 'Код LUNA10 е приложен успешно. Получавате 10% отстъпка.';
    this.showToast('Промо код LUNA10 е приложен.');
  }

  removeDiscount(): void {
    this.discountApplied = false;
    this.discountCode = '';
    this.discountMessage = 'Промо кодът е премахнат.';
    this.showToast('Промо кодът е премахнат.');
  }

  sendContactMessage(): void {
    this.contactSuccess = '';
    this.contactErrors = this.validateContact();

    if (this.contactErrors.length > 0) {
      return;
    }

    const ticketNumber = `LB-TICKET-${Date.now().toString().slice(-5)}`;

    this.contactSuccess =
      `Съобщението е изпратено успешно. Номер на заявка: ${ticketNumber}. Ще се свържем с вас до 24 часа.`;

    if (this.contactForm.subscribe) {
      this.newsletterEmail = this.contactForm.email;
      this.newsletterMessage = 'Имейлът е добавен към newsletter списъка.';
    }

    this.contactForm = {
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: '',
      subscribe: false
    };

    this.showToast('Contact form е изпратена успешно.');
  }

  subscribeNewsletter(): void {
    const email = this.newsletterEmail.trim();

    if (!email) {
      this.newsletterMessage = 'Въведете имейл адрес.';
      return;
    }

    if (!this.emailPattern.test(email)) {
      this.newsletterMessage = 'Моля, въведете валиден имейл адрес.';
      return;
    }

    this.newsletterMessage = `Успешно се абонирахте с ${email}.`;
    this.newsletterEmail = '';
    this.showToast('Абонаментът е успешен.');
  }

  fakeAction(message: string): void {
    this.showToast(message);
  }

  login(): void {
    this.authErrors = this.validateLogin();

    if (this.authErrors.length > 0) {
      return;
    }

    const users = this.loadUsers();
    const foundUser = users.find(
      user =>
        user.email.toLowerCase() === this.loginForm.email.trim().toLowerCase() &&
        user.password === this.loginForm.password
    );

    if (!foundUser) {
      this.authErrors = ['Грешен имейл или парола.'];
      return;
    }

    this.currentUser = {
      fullName: foundUser.fullName,
      email: foundUser.email
    };

    this.saveCurrentUser(this.currentUser);

    this.loginForm = {
      email: '',
      password: ''
    };

    this.go('account');
  }

  register(): void {
    this.authErrors = this.validateRegister();

    if (this.authErrors.length > 0) {
      return;
    }

    const users = this.loadUsers();

    const newUser: StoredUser = {
      fullName: this.registerForm.fullName.trim(),
      email: this.registerForm.email.trim().toLowerCase(),
      password: this.registerForm.password
    };

    users.push(newUser);
    this.saveUsers(users);

    this.currentUser = {
      fullName: newUser.fullName,
      email: newUser.email
    };

    this.saveCurrentUser(this.currentUser);

    this.registerForm = {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: ''
    };

    this.go('account');
  }

  logout(): void {
    this.currentUser = null;
    localStorage.removeItem(this.currentUserStorageKey);
    this.go('home');
  }

  useFallbackImage(event: Event): void {
    const image = event.target as HTMLImageElement;

    if (!image.src.includes('luna-logo.jpeg')) {
      image.src = 'assets/luna-logo.jpeg';
    }
  }

  private showToast(message: string): void {
    this.toastMessage = message;

    window.setTimeout(() => {
      if (this.toastMessage === message) {
        this.toastMessage = '';
      }
    }, 3000);
  }

  private validateLogin(): string[] {
    const errors: string[] = [];
    const email = this.loginForm.email.trim();

    if (!email) {
      errors.push('Имейлът е задължителен.');
    } else if (!this.emailPattern.test(email)) {
      errors.push('Моля, въведете валиден имейл адрес.');
    }

    if (!this.loginForm.password) {
      errors.push('Паролата е задължителна.');
    }

    return errors;
  }

  private validateRegister(): string[] {
    const errors: string[] = [];
    const fullName = this.registerForm.fullName.trim();
    const email = this.registerForm.email.trim().toLowerCase();
    const password = this.registerForm.password;

    if (fullName.length < 2) {
      errors.push('Името трябва да е поне 2 символа.');
    }

    if (!email) {
      errors.push('Имейлът е задължителен.');
    } else if (!this.emailPattern.test(email)) {
      errors.push('Моля, въведете валиден имейл адрес.');
    }

    if (!password) {
      errors.push('Паролата е задължителна.');
    } else {
      if (password.length < 8) {
        errors.push('Паролата трябва да е поне 8 символа.');
      }

      if (!/[A-Z]/.test(password)) {
        errors.push('Паролата трябва да съдържа поне една главна буква.');
      }

      if (!/[a-z]/.test(password)) {
        errors.push('Паролата трябва да съдържа поне една малка буква.');
      }

      if (!/[0-9]/.test(password)) {
        errors.push('Паролата трябва да съдържа поне една цифра.');
      }
    }

    if (password !== this.registerForm.confirmPassword) {
      errors.push('Паролите не съвпадат.');
    }

    const users = this.loadUsers();
    const emailExists = users.some(user => user.email.toLowerCase() === email);

    if (emailExists) {
      errors.push('Вече има регистриран потребител с този имейл.');
    }

    return errors;
  }

  private validateContact(): string[] {
    const errors: string[] = [];

    if (this.contactForm.name.trim().length < 2) {
      errors.push('Въведете име поне 2 символа.');
    }

    if (!this.emailPattern.test(this.contactForm.email.trim())) {
      errors.push('Въведете валиден имейл адрес.');
    }

    if (!/^\+?[0-9\s-]{7,15}$/.test(this.contactForm.phone.trim())) {
      errors.push('Въведете валиден телефонен номер.');
    }

    if (this.contactForm.subject.trim().length < 3) {
      errors.push('Темата трябва да е поне 3 символа.');
    }

    if (this.contactForm.message.trim().length < 10) {
      errors.push('Съобщението трябва да е поне 10 символа.');
    }

    return errors;
  }

  private validateCheckout(): string[] {
    const errors: string[] = [];

    if (this.cart.length === 0) {
      errors.push('Количката е празна.');
    }

    if (this.checkoutForm.fullName.trim().length < 2) {
      errors.push('Въведете име и фамилия.');
    }

    if (!this.emailPattern.test(this.checkoutForm.email.trim())) {
      errors.push('Въведете валиден имейл за поръчката.');
    }

    if (!/^\+?[0-9\s-]{7,15}$/.test(this.checkoutForm.phone.trim())) {
      errors.push('Въведете валиден телефонен номер.');
    }

    if (this.checkoutForm.address.trim().length < 5) {
      errors.push('Адресът трябва да е поне 5 символа.');
    }

    if (this.checkoutForm.city.trim().length < 2) {
      errors.push('Въведете град.');
    }

    if (this.checkoutForm.postalCode.trim().length < 3) {
      errors.push('Въведете пощенски код.');
    }

    if (this.checkoutForm.paymentMethod === 'card') {
      const cardNumber = this.checkoutForm.cardNumber.replace(/\s/g, '');

      if (!/^\d{13,19}$/.test(cardNumber)) {
        errors.push('Картовият номер трябва да съдържа между 13 и 19 цифри.');
      }

      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(this.checkoutForm.cardExpiry.trim())) {
        errors.push('Валидността на картата трябва да е във формат MM/YY.');
      }

      if (!/^\d{3,4}$/.test(this.checkoutForm.cardCvc.trim())) {
        errors.push('CVC кодът трябва да е 3 или 4 цифри.');
      }
    }

    return errors;
  }

  private loadUsers(): StoredUser[] {
    const defaultUsers: StoredUser[] = [
      {
        fullName: 'Demo User',
        email: 'demo@lunabeauty.com',
        password: 'Demo1234'
      }
    ];

    const rawUsers = localStorage.getItem(this.usersStorageKey);

    if (!rawUsers) {
      return defaultUsers;
    }

    try {
      return JSON.parse(rawUsers) as StoredUser[];
    } catch {
      return defaultUsers;
    }
  }

  private saveUsers(users: StoredUser[]): void {
    localStorage.setItem(this.usersStorageKey, JSON.stringify(users));
  }

  private loadCurrentUser(): AppUser | null {
    const rawUser = localStorage.getItem(this.currentUserStorageKey);

    if (!rawUser) {
      return null;
    }

    try {
      return JSON.parse(rawUser) as AppUser;
    } catch {
      return null;
    }
  }

  private saveCurrentUser(user: AppUser): void {
    localStorage.setItem(this.currentUserStorageKey, JSON.stringify(user));
  }
}
