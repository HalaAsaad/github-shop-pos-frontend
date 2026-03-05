import api from "./api";

const TOKEN_KEY = "token";

// Dummy data for testing
const DUMMY_DATA = {
  users: [
    {
      id: "1",
      name: "Admin User",
      email: "admin@shoppos.com",
      role: "ADMIN",
      shopId: null,
      isActive: true,
    },
    {
      id: "2",
      name: "Owner Ahmed",
      email: "owner@shoppos.com",
      role: "OWNER",
      shopId: "1",
      isActive: true,
    },
    {
      id: "3",
      name: "Employee Mohamed",
      email: "employee@shoppos.com",
      role: "EMPLOYEE",
      shopId: "1",
      isActive: true,
    },
    {
      id: "4",
      name: "Owner Sarah",
      email: "sarah@shoppos.com",
      role: "OWNER",
      shopId: "2",
      isActive: true,
    },
    {
      id: "5",
      name: "Inactive Owner",
      email: "inactive@shoppos.com",
      role: "OWNER",
      shopId: "3",
      isActive: false,
    },
  ],
  shops: [
    {
      id: "1",
      name: "Main Store",
      address: "123 Main Street, Downtown",
      phone: "+1234567890",
      ownerId: "2",
      ownerName: "Owner Ahmed",
    },
    {
      id: "2",
      name: "Branch Store",
      address: "456 Second Avenue, Uptown",
      phone: "+0987654321",
      ownerId: "4",
      ownerName: "Owner Sarah",
    },
  ],
  categories: [
    {
      id: "1",
      shopId: "1",
      name: "Electronics",
      description: "Electronic devices and gadgets",
      color: "#1976d2",
    },
    {
      id: "2",
      shopId: "1",
      name: "Accessories",
      description: "Phone and computer accessories",
      color: "#dc004e",
    },
    {
      id: "3",
      shopId: "1",
      name: "Audio",
      description: "Headphones, speakers, and audio equipment",
      color: "#2e7d32",
    },
    {
      id: "4",
      shopId: "2",
      name: "Mobile Phones",
      description: "Smartphones and feature phones",
      color: "#ed6c02",
    },
    {
      id: "5",
      shopId: "2",
      name: "Tablets",
      description: "Tablets and e-readers",
      color: "#9c27b0",
    },
  ],
  products: [
    {
      id: "1",
      shopId: "1",
      categoryId: "1",
      name: "Laptop Pro",
      category: "Electronics",
      costPrice: 800,
      sellingPrice: 1200,
      quantity: 25,
      image: "https://via.placeholder.com/100?text=Laptop",
    },
    {
      id: "2",
      shopId: "1",
      categoryId: "2",
      name: "Wireless Mouse",
      category: "Accessories",
      costPrice: 15,
      sellingPrice: 35,
      quantity: 150,
      image: "https://via.placeholder.com/100?text=Mouse",
    },
    {
      id: "3",
      shopId: "1",
      categoryId: "2",
      name: "USB-C Cable",
      category: "Accessories",
      costPrice: 5,
      sellingPrice: 15,
      quantity: 8,
      image: "https://via.placeholder.com/100?text=Cable",
    },
    {
      id: "4",
      shopId: "1",
      categoryId: "1",
      name: 'Monitor 27"',
      category: "Electronics",
      costPrice: 200,
      sellingPrice: 350,
      quantity: 0,
      image: "https://via.placeholder.com/100?text=Monitor",
    },
    {
      id: "5",
      shopId: "1",
      categoryId: "1",
      name: "Keyboard Mechanical",
      category: "Electronics",
      costPrice: 50,
      sellingPrice: 100,
      quantity: 45,
      image: "https://via.placeholder.com/100?text=Keyboard",
    },
    {
      id: "6",
      shopId: "1",
      categoryId: "3",
      name: "Webcam HD",
      category: "Audio",
      costPrice: 30,
      sellingPrice: 60,
      quantity: 5,
      image: "https://via.placeholder.com/100?text=Webcam",
    },
    {
      id: "7",
      shopId: "1",
      categoryId: "3",
      name: "Headphones",
      category: "Audio",
      costPrice: 40,
      sellingPrice: 80,
      quantity: 30,
      image: "https://via.placeholder.com/100?text=Headphones",
    },
    {
      id: "8",
      shopId: "1",
      categoryId: "2",
      name: "Mouse Pad",
      category: "Accessories",
      costPrice: 3,
      sellingPrice: 10,
      quantity: 200,
      image: "https://via.placeholder.com/100?text=MousePad",
    },
    {
      id: "9",
      shopId: "2",
      categoryId: "4",
      name: "Smartphone X",
      category: "Mobile Phones",
      costPrice: 500,
      sellingPrice: 750,
      quantity: 15,
      image: "https://via.placeholder.com/100?text=Phone",
    },
    {
      id: "10",
      shopId: "2",
      categoryId: "4",
      name: "Phone Case",
      category: "Mobile Phones",
      costPrice: 8,
      sellingPrice: 20,
      quantity: 100,
      image: "https://via.placeholder.com/100?text=Case",
    },
    // More Electronics products
    {
      id: "11",
      shopId: "1",
      categoryId: "1",
      name: "Desktop PC",
      category: "Electronics",
      costPrice: 600,
      sellingPrice: 950,
      quantity: 12,
      image: "https://via.placeholder.com/100?text=Desktop",
    },
    {
      id: "12",
      shopId: "1",
      categoryId: "1",
      name: "All-in-One PC",
      category: "Electronics",
      costPrice: 700,
      sellingPrice: 1100,
      quantity: 8,
      image: "https://via.placeholder.com/100?text=AIO",
    },
    {
      id: "13",
      shopId: "1",
      categoryId: "1",
      name: "Gaming Console",
      category: "Electronics",
      costPrice: 350,
      sellingPrice: 500,
      quantity: 20,
      image: "https://via.placeholder.com/100?text=Console",
    },
    {
      id: "14",
      shopId: "1",
      categoryId: "1",
      name: 'Tablet 10"',
      category: "Electronics",
      costPrice: 250,
      sellingPrice: 400,
      quantity: 30,
      image: "https://via.placeholder.com/100?text=Tablet",
    },
    {
      id: "15",
      shopId: "1",
      categoryId: "1",
      name: "Smart Watch",
      category: "Electronics",
      costPrice: 100,
      sellingPrice: 200,
      quantity: 50,
      image: "https://via.placeholder.com/100?text=Watch",
    },
    {
      id: "16",
      shopId: "1",
      categoryId: "1",
      name: "Bluetooth Speaker",
      category: "Electronics",
      costPrice: 30,
      sellingPrice: 60,
      quantity: 100,
      image: "https://via.placeholder.com/100?text=Speaker",
    },
    {
      id: "17",
      shopId: "1",
      categoryId: "1",
      name: "Power Bank 20000mAh",
      category: "Electronics",
      costPrice: 25,
      sellingPrice: 50,
      quantity: 80,
      image: "https://via.placeholder.com/100?text=PowerBank",
    },
    {
      id: "18",
      shopId: "1",
      categoryId: "1",
      name: "Wireless Charger",
      category: "Electronics",
      costPrice: 15,
      sellingPrice: 35,
      quantity: 60,
      image: "https://via.placeholder.com/100?text=Charger",
    },
    // More Accessories products
    {
      id: "19",
      shopId: "1",
      categoryId: "2",
      name: "Laptop Stand",
      category: "Accessories",
      costPrice: 20,
      sellingPrice: 45,
      quantity: 40,
      image: "https://via.placeholder.com/100?text=Stand",
    },
    {
      id: "20",
      shopId: "1",
      categoryId: "2",
      name: "USB Hub 4-Port",
      category: "Accessories",
      costPrice: 10,
      sellingPrice: 25,
      quantity: 75,
      image: "https://via.placeholder.com/100?text=USBHub",
    },
    {
      id: "21",
      shopId: "1",
      categoryId: "2",
      name: "HDMI Cable 2m",
      category: "Accessories",
      costPrice: 8,
      sellingPrice: 20,
      quantity: 100,
      image: "https://via.placeholder.com/100?text=HDMI",
    },
    {
      id: "22",
      shopId: "1",
      categoryId: "2",
      name: "Screen Protector",
      category: "Accessories",
      costPrice: 5,
      sellingPrice: 15,
      quantity: 200,
      image: "https://via.placeholder.com/100?text=Protector",
    },
    {
      id: "23",
      shopId: "1",
      categoryId: "2",
      name: "Phone Holder",
      category: "Accessories",
      costPrice: 8,
      sellingPrice: 18,
      quantity: 90,
      image: "https://via.placeholder.com/100?text=Holder",
    },
    {
      id: "24",
      shopId: "1",
      categoryId: "2",
      name: "Laptop Bag",
      category: "Accessories",
      costPrice: 25,
      sellingPrice: 55,
      quantity: 35,
      image: "https://via.placeholder.com/100?text=Bag",
    },
    {
      id: "25",
      shopId: "1",
      categoryId: "2",
      name: "Webcam Cover",
      category: "Accessories",
      costPrice: 2,
      sellingPrice: 8,
      quantity: 300,
      image: "https://via.placeholder.com/100?text=Cover",
    },
    {
      id: "26",
      shopId: "1",
      categoryId: "2",
      name: "Cable Organizer",
      category: "Accessories",
      costPrice: 5,
      sellingPrice: 12,
      quantity: 150,
      image: "https://via.placeholder.com/100?text=Organizer",
    },
    // More Audio products
    {
      id: "27",
      shopId: "1",
      categoryId: "3",
      name: "Bluetooth Earbuds",
      category: "Audio",
      costPrice: 25,
      sellingPrice: 55,
      quantity: 60,
      image: "https://via.placeholder.com/100?text=Earbuds",
    },
    {
      id: "28",
      shopId: "1",
      categoryId: "3",
      name: "Gaming Headset",
      category: "Audio",
      costPrice: 45,
      sellingPrice: 90,
      quantity: 25,
      image: "https://via.placeholder.com/100?text=Headset",
    },
    {
      id: "29",
      shopId: "1",
      categoryId: "3",
      name: "Portable Speaker",
      category: "Audio",
      costPrice: 35,
      sellingPrice: 70,
      quantity: 40,
      image: "https://via.placeholder.com/100?text=PortableSpeaker",
    },
    {
      id: "30",
      shopId: "1",
      categoryId: "3",
      name: "Soundbar",
      category: "Audio",
      costPrice: 80,
      sellingPrice: 150,
      quantity: 15,
      image: "https://via.placeholder.com/100?text=Soundbar",
    },
    {
      id: "31",
      shopId: "1",
      categoryId: "3",
      name: "Microphone USB",
      category: "Audio",
      costPrice: 40,
      sellingPrice: 85,
      quantity: 20,
      image: "https://via.placeholder.com/100?text=Mic",
    },
    {
      id: "32",
      shopId: "1",
      categoryId: "3",
      name: "Audio Cable 3.5mm",
      category: "Audio",
      costPrice: 5,
      sellingPrice: 12,
      quantity: 150,
      image: "https://via.placeholder.com/100?text=AudioCable",
    },
    {
      id: "33",
      shopId: "1",
      categoryId: "3",
      name: "DAC Amplifier",
      category: "Audio",
      costPrice: 60,
      sellingPrice: 120,
      quantity: 10,
      image: "https://via.placeholder.com/100?text=DAC",
    },
    // More Mobile Phones products
    {
      id: "34",
      shopId: "2",
      categoryId: "4",
      name: "Smartphone Pro",
      category: "Mobile Phones",
      costPrice: 700,
      sellingPrice: 1000,
      quantity: 10,
      image: "https://via.placeholder.com/100?text=PhonePro",
    },
    {
      id: "35",
      shopId: "2",
      categoryId: "4",
      name: "Smartphone Lite",
      category: "Mobile Phones",
      costPrice: 300,
      sellingPrice: 450,
      quantity: 25,
      image: "https://via.placeholder.com/100?text=PhoneLite",
    },
    {
      id: "36",
      shopId: "2",
      categoryId: "4",
      name: 'Tablet Pro 11"',
      category: "Mobile Phones",
      costPrice: 500,
      sellingPrice: 750,
      quantity: 12,
      image: "https://via.placeholder.com/100?text=TabletPro",
    },
    {
      id: "37",
      shopId: "2",
      categoryId: "4",
      name: "Screen Guard",
      category: "Mobile Phones",
      costPrice: 10,
      sellingPrice: 25,
      quantity: 100,
      image: "https://via.placeholder.com/100?text=ScreenGuard",
    },
    {
      id: "38",
      shopId: "2",
      categoryId: "4",
      name: "Back Cover",
      category: "Mobile Phones",
      costPrice: 12,
      sellingPrice: 30,
      quantity: 80,
      image: "https://via.placeholder.com/100?text=BackCover",
    },
    {
      id: "39",
      shopId: "2",
      categoryId: "4",
      name: "Charging Cable",
      category: "Mobile Phones",
      costPrice: 8,
      sellingPrice: 20,
      quantity: 120,
      image: "https://via.placeholder.com/100?text=ChargeCable",
    },
    {
      id: "40",
      shopId: "2",
      categoryId: "4",
      name: "Wall Charger",
      category: "Mobile Phones",
      costPrice: 15,
      sellingPrice: 35,
      quantity: 70,
      image: "https://via.placeholder.com/100?text=WallCharger",
    },
  ],
  employees: [
    {
      id: "3",
      name: "Employee Mohamed",
      email: "employee@shoppos.com",
      role: "EMPLOYEE",
      shopId: "1",
    },
    {
      id: "5",
      name: "Cashier Ali",
      email: "ali@shoppos.com",
      role: "EMPLOYEE",
      shopId: "1",
    },
    {
      id: "6",
      name: "Sales Fatima",
      email: "fatima@shoppos.com",
      role: "EMPLOYEE",
      shopId: "2",
    },
  ],
  sales: [
    {
      id: "1",
      shopId: "1",
      invoiceNumber: "INV-2024-001",
      sellerName: "Employee Mohamed",
      items: [
        { productId: "1", productName: "Laptop Pro", quantity: 1, price: 1200 },
        {
          productId: "2",
          productName: "Wireless Mouse",
          quantity: 2,
          price: 35,
        },
      ],
      subtotal: 1270,
      discount: 0,
      total: 1270,
      paymentMethod: "cash",
      createdAt: new Date("2024-01-15T10:30:00").toISOString(),
    },
    {
      id: "2",
      shopId: "1",
      invoiceNumber: "INV-2024-002",
      sellerName: "Cashier Ali",
      items: [
        {
          productId: "5",
          productName: "Keyboard Mechanical",
          quantity: 1,
          price: 100,
        },
        { productId: "7", productName: "Headphones", quantity: 1, price: 80 },
      ],
      subtotal: 180,
      discount: 10,
      total: 170,
      paymentMethod: "card",
      createdAt: new Date("2024-01-15T14:20:00").toISOString(),
    },
    {
      id: "3",
      shopId: "1",
      invoiceNumber: "INV-2024-003",
      sellerName: "Employee Mohamed",
      items: [
        { productId: "8", productName: "Mouse Pad", quantity: 5, price: 10 },
      ],
      subtotal: 50,
      discount: 0,
      total: 50,
      paymentMethod: "cash",
      createdAt: new Date("2024-01-16T09:15:00").toISOString(),
    },
    {
      id: "4",
      shopId: "2",
      invoiceNumber: "INV-2024-004",
      sellerName: "Sales Fatima",
      items: [
        {
          productId: "9",
          productName: "Smartphone X",
          quantity: 1,
          price: 750,
        },
        { productId: "10", productName: "Phone Case", quantity: 1, price: 20 },
      ],
      subtotal: 770,
      discount: 20,
      total: 750,
      paymentMethod: "credit",
      createdAt: new Date("2024-01-16T11:45:00").toISOString(),
    },
  ],
  stockHistory: [
    {
      id: "1",
      productId: "1",
      type: "in",
      quantity: 30,
      reason: "Initial Stock",
      note: "First shipment",
      date: new Date("2024-01-01").toISOString(),
    },
    {
      id: "2",
      productId: "1",
      type: "out",
      quantity: 5,
      reason: "Sale",
      note: "Sold 5 units",
      date: new Date("2024-01-10").toISOString(),
    },
    {
      id: "3",
      productId: "2",
      type: "in",
      quantity: 200,
      reason: "Restock",
      note: "Monthly restock",
      date: new Date("2024-01-05").toISOString(),
    },
    {
      id: "4",
      productId: "3",
      type: "in",
      quantity: 50,
      reason: "Initial Stock",
      note: "",
      date: new Date("2024-01-01").toISOString(),
    },
    {
      id: "5",
      productId: "3",
      type: "out",
      quantity: 42,
      reason: "Sale",
      note: "High demand",
      date: new Date("2024-01-12").toISOString(),
    },
  ],
  subscriptionSettings: {
    monthlyAmount: 500,
    currency: "SYP",
    dueDay: 1, // Day of month when payment is due
  },
  payments: [
    {
      id: "1",
      shopId: "1",
      ownerId: "2",
      ownerName: "Owner Ahmed",
      shopName: "Main Store",
      month: "2024-01",
      amount: 500,
      status: "approved", // pending, paid, approved, rejected
      dueDate: new Date("2024-01-01").toISOString(),
      paidDate: new Date("2024-01-05").toISOString(),
      receiptImage: "receipt_001.jpg",
      approvedBy: "1",
      approvedDate: new Date("2024-01-06").toISOString(),
      notes: "",
    },
    {
      id: "2",
      shopId: "1",
      ownerId: "2",
      ownerName: "Owner Ahmed",
      shopName: "Main Store",
      month: "2024-02",
      amount: 500,
      status: "approved",
      dueDate: new Date("2024-02-01").toISOString(),
      paidDate: new Date("2024-02-03").toISOString(),
      receiptImage: "receipt_002.jpg",
      approvedBy: "1",
      approvedDate: new Date("2024-02-04").toISOString(),
      notes: "",
    },
    {
      id: "3",
      shopId: "2",
      ownerId: "4",
      ownerName: "Owner Sarah",
      shopName: "Branch Store",
      month: "2024-01",
      amount: 500,
      status: "approved",
      dueDate: new Date("2024-01-01").toISOString(),
      paidDate: new Date("2024-01-10").toISOString(),
      receiptImage: "receipt_003.jpg",
      approvedBy: "1",
      approvedDate: new Date("2024-01-11").toISOString(),
      notes: "",
    },
    {
      id: "4",
      shopId: "2",
      ownerId: "4",
      ownerName: "Owner Sarah",
      shopName: "Branch Store",
      month: "2024-02",
      amount: 500,
      status: "rejected",
      dueDate: new Date("2024-02-01").toISOString(),
      paidDate: new Date("2024-02-05").toISOString(),
      receiptImage: "receipt_004.jpg",
      rejectedBy: "1",
      rejectedDate: new Date("2024-02-06").toISOString(),
      rejectionReason:
        "Receipt image is unclear. Please upload a clearer photo.",
      notes: "",
    },
    {
      id: "5",
      shopId: "1",
      ownerId: "2",
      ownerName: "Owner Ahmed",
      shopName: "Main Store",
      month: "2024-03",
      amount: 500,
      status: "pending",
      dueDate: new Date("2024-03-01").toISOString(),
      paidDate: new Date("2024-03-02").toISOString(),
      receiptImage: "receipt_005.jpg",
      notes: "Payment for March 2024",
    },
  ],
};

// Mock API delay
const mockDelay = (ms = 500) =>
  new Promise((resolve) => setTimeout(resolve, ms));

// Mock authentication
const mockUsers = [
  {
    id: "1",
    name: "Admin User",
    email: "admin@shoppos.com",
    phoneNumber: "",
    password: "password123",
    role: "ADMIN",
    isActive: true,
  },
  {
    id: "2",
    name: "Owner Ahmed",
    email: "owner@shoppos.com",
    phoneNumber: "+1234567890",
    password: "password123",
    role: "OWNER",
    shopId: "1",
    isActive: true,
  },
  {
    id: "3",
    name: "Employee Mohamed",
    email: "employee@shoppos.com",
    phoneNumber: "+9876543210",
    password: "password123",
    role: "EMPLOYEE",
    shopId: "1",
    isActive: true,
  },
  {
    id: "5",
    name: "Inactive Owner",
    email: "inactive@shoppos.com",
    phoneNumber: "",
    password: "password123",
    role: "OWNER",
    shopId: "3",
    isActive: false,
  },
];

export const authService = {
  setToken: (token) => {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      localStorage.removeItem(TOKEN_KEY);
      delete api.defaults.headers.common["Authorization"];
    }
  },

  getToken: () => {
    return localStorage.getItem(TOKEN_KEY);
  },

  login: async (emailOrPhone, password) => {
    await mockDelay();
    const user = mockUsers.find(
      (u) =>
        (u.email === emailOrPhone || u.phoneNumber === emailOrPhone) &&
        u.password === password
    );

    if (!user) {
      throw {
        response: { data: { message: "Invalid email/phone or password" } },
      };
    }

    if (!user.isActive) {
      throw {
        response: {
          data: { message: "Account is inactive. Please contact admin." },
        },
      };
    }

    const token = btoa(
      JSON.stringify({
        id: user.id,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
        shopId: user.shopId,
        isActive: user.isActive,
      })
    );

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        phoneNumber: user.phoneNumber,
        name: user.name,
        role: user.role,
        shopId: user.shopId,
        isActive: user.isActive,
      },
    };
  },

  register: async (userData) => {
    await mockDelay(1000);

    const existingUser = mockUsers.find(
      (u) =>
        u.email === userData.email ||
        (userData.phoneNumber && u.phoneNumber === userData.phoneNumber)
    );
    if (existingUser) {
      throw {
        response: {
          data: { message: "Email or phone number already registered" },
        },
      };
    }

    const newUser = {
      id: String(mockUsers.length + 1),
      name: userData.name,
      email: userData.email,
      phoneNumber: userData.phoneNumber || "",
      role: userData.role || "OWNER",
      shopId: userData.shopId || String(DUMMY_DATA.shops.length + 1),
    };

    mockUsers.push({ ...newUser, password: userData.password });

    if (userData.shop) {
      const newShop = {
        id: String(DUMMY_DATA.shops.length + 1),
        name: userData.shop.name,
        address: userData.shop.address || "",
        phone: userData.shop.phone || "",
        ownerId: newUser.id,
        ownerName: userData.name,
      };
      DUMMY_DATA.shops.push(newShop);
      newUser.shopId = newShop.id;
    }

    return { success: true, user: newUser };
  },

  logout: async () => {
    await mockDelay();
  },

  getCurrentUser: async () => {
    await mockDelay();
    const token = authService.getToken();
    if (!token) throw { response: { data: { message: "Not authenticated" } } };

    try {
      const decoded = JSON.parse(atob(token));
      return mockUsers.find((u) => u.id === decoded.id);
    } catch {
      throw { response: { data: { message: "Invalid token" } } };
    }
  },

  refreshToken: async () => {
    await mockDelay();
    const token = authService.getToken();
    return { token };
  },
};

export const userService = {
  getAllUsers: async (params = {}) => {
    await mockDelay();
    return DUMMY_DATA.users;
  },

  getUserById: async (id) => {
    await mockDelay();
    const user = DUMMY_DATA.users.find((u) => u.id === id);
    if (!user) throw { response: { data: { message: "User not found" } } };
    return user;
  },

  createUser: async (userData) => {
    await mockDelay();
    const newUser = {
      id: String(DUMMY_DATA.users.length + 1),
      isActive: true,
      ...userData,
    };
    DUMMY_DATA.users.push(newUser);
    return newUser;
  },

  updateUser: async (id, userData) => {
    await mockDelay();
    const index = DUMMY_DATA.users.findIndex((u) => u.id === id);
    if (index === -1)
      throw { response: { data: { message: "User not found" } } };

    DUMMY_DATA.users[index] = { ...DUMMY_DATA.users[index], ...userData };
    return DUMMY_DATA.users[index];
  },

  toggleUserStatus: async (id) => {
    await mockDelay();
    const index = DUMMY_DATA.users.findIndex((u) => u.id === id);
    if (index === -1)
      throw { response: { data: { message: "User not found" } } };

    DUMMY_DATA.users[index].isActive = !DUMMY_DATA.users[index].isActive;
    return DUMMY_DATA.users[index];
  },

  deleteUser: async (id) => {
    await mockDelay();
    const index = DUMMY_DATA.users.findIndex((u) => u.id === id);
    if (index === -1)
      throw { response: { data: { message: "User not found" } } };

    DUMMY_DATA.users.splice(index, 1);
    return { success: true };
  },

  getEmployeesByShop: async (shopId, params = {}) => {
    await mockDelay();
    const employees = DUMMY_DATA.employees.filter((e) => e.shopId === shopId);
    // Merge with user data to get phoneNumber
    return employees.map((emp) => {
      const user = DUMMY_DATA.users.find((u) => u.id === emp.id);
      return {
        ...emp,
        phoneNumber: user?.phoneNumber || "",
        isActive: user?.isActive !== false,
      };
    });
  },

  createEmployee: async (shopId, userData) => {
    await mockDelay();
    const newEmployee = {
      id: String(DUMMY_DATA.employees.length + 1),
      shopId,
      role: "EMPLOYEE",
      isActive: true,
      ...userData,
    };
    DUMMY_DATA.employees.push(newEmployee);

    // Also add to users array with phoneNumber
    const newUser = {
      id: newEmployee.id,
      name: userData.name,
      email: userData.email || "",
      phoneNumber: userData.phoneNumber || "",
      role: "EMPLOYEE",
      shopId,
      isActive: true,
    };
    DUMMY_DATA.users.push(newUser);

    return newEmployee;
  },

  toggleEmployeeStatus: async (shopId, employeeId) => {
    await mockDelay();
    const index = DUMMY_DATA.employees.findIndex(
      (e) => e.id === employeeId && e.shopId === shopId
    );
    if (index === -1)
      throw { response: { data: { message: "Employee not found" } } };

    DUMMY_DATA.employees[index].isActive =
      !DUMMY_DATA.employees[index].isActive;
    return DUMMY_DATA.employees[index];
  },
};

export const shopService = {
  getAllShops: async (params = {}) => {
    await mockDelay();
    return DUMMY_DATA.shops;
  },

  getShopById: async (id) => {
    await mockDelay();
    const shop = DUMMY_DATA.shops.find((s) => s.id === id);
    if (!shop) throw { response: { data: { message: "Shop not found" } } };
    return shop;
  },

  getMyShop: async () => {
    await mockDelay();
    const token = authService.getToken();
    if (!token) throw { response: { data: { message: "Not authenticated" } } };

    try {
      const decoded = JSON.parse(atob(token));
      const shop = DUMMY_DATA.shops.find((s) => s.ownerId === decoded.id);
      return shop || null;
    } catch {
      throw { response: { data: { message: "Invalid token" } } };
    }
  },

  createShop: async (shopData) => {
    await mockDelay();
    const newShop = {
      id: String(DUMMY_DATA.shops.length + 1),
      ...shopData,
    };
    DUMMY_DATA.shops.push(newShop);
    return newShop;
  },

  updateShop: async (id, shopData) => {
    await mockDelay();
    const index = DUMMY_DATA.shops.findIndex((s) => s.id === id);
    if (index === -1)
      throw { response: { data: { message: "Shop not found" } } };

    DUMMY_DATA.shops[index] = { ...DUMMY_DATA.shops[index], ...shopData };
    return DUMMY_DATA.shops[index];
  },

  deleteShop: async (id) => {
    await mockDelay();
    const index = DUMMY_DATA.shops.findIndex((s) => s.id === id);
    if (index === -1)
      throw { response: { data: { message: "Shop not found" } } };

    DUMMY_DATA.shops.splice(index, 1);
    return { success: true };
  },
};

export const categoryService = {
  getAllCategories: async (shopId, params = {}) => {
    await mockDelay();
    return DUMMY_DATA.categories.filter((c) => c.shopId === shopId);
  },

  getCategoryById: async (shopId, id) => {
    await mockDelay();
    const category = DUMMY_DATA.categories.find(
      (c) => c.id === id && c.shopId === shopId
    );
    if (!category)
      throw { response: { data: { message: "Category not found" } } };
    return category;
  },

  createCategory: async (shopId, categoryData) => {
    await mockDelay();
    const newCategory = {
      id: String(DUMMY_DATA.categories.length + 1),
      shopId,
      ...categoryData,
    };
    DUMMY_DATA.categories.push(newCategory);
    return newCategory;
  },

  updateCategory: async (shopId, id, categoryData) => {
    await mockDelay();
    const index = DUMMY_DATA.categories.findIndex(
      (c) => c.id === id && c.shopId === shopId
    );
    if (index === -1)
      throw { response: { data: { message: "Category not found" } } };

    DUMMY_DATA.categories[index] = {
      ...DUMMY_DATA.categories[index],
      ...categoryData,
    };
    return DUMMY_DATA.categories[index];
  },

  deleteCategory: async (shopId, id) => {
    await mockDelay();
    const index = DUMMY_DATA.categories.findIndex(
      (c) => c.id === id && c.shopId === shopId
    );
    if (index === -1)
      throw { response: { data: { message: "Category not found" } } };

    // Check if category has products
    const hasProducts = DUMMY_DATA.products.some((p) => p.categoryId === id);
    if (hasProducts) {
      throw {
        response: { data: { message: "Cannot delete category with products" } },
      };
    }

    DUMMY_DATA.categories.splice(index, 1);
    return { success: true };
  },

  getCategoriesWithProductCount: async (shopId) => {
    await mockDelay();
    const categories = DUMMY_DATA.categories.filter((c) => c.shopId === shopId);
    return categories.map((cat) => ({
      ...cat,
      productCount: DUMMY_DATA.products.filter((p) => p.categoryId === cat.id)
        .length,
    }));
  },
};

export const productService = {
  getAllProducts: async (shopId, params = {}) => {
    await mockDelay();
    return DUMMY_DATA.products.filter((p) => p.shopId === shopId);
  },

  getProductById: async (shopId, id) => {
    await mockDelay();
    const product = DUMMY_DATA.products.find(
      (p) => p.id === id && p.shopId === shopId
    );
    if (!product)
      throw { response: { data: { message: "Product not found" } } };
    return product;
  },

  createProduct: async (shopId, productData) => {
    await mockDelay();
    const category = DUMMY_DATA.categories.find(
      (c) => c.id === productData.categoryId
    );
    const newProduct = {
      id: String(DUMMY_DATA.products.length + 1),
      shopId,
      categoryId: productData.categoryId,
      category: category?.name || productData.category || "",
      quantity: productData.initialQuantity || 0,
      image:
        productData.image || "https://via.placeholder.com/100?text=Product",
      ...productData,
    };
    DUMMY_DATA.products.push(newProduct);
    return newProduct;
  },

  updateProduct: async (shopId, id, productData) => {
    await mockDelay();
    const index = DUMMY_DATA.products.findIndex(
      (p) => p.id === id && p.shopId === shopId
    );
    if (index === -1)
      throw { response: { data: { message: "Product not found" } } };

    const category = DUMMY_DATA.categories.find(
      (c) => c.id === productData.categoryId
    );
    DUMMY_DATA.products[index] = {
      ...DUMMY_DATA.products[index],
      ...productData,
      categoryId:
        productData.categoryId || DUMMY_DATA.products[index].categoryId,
      category: category?.name || DUMMY_DATA.products[index].category,
    };
    return DUMMY_DATA.products[index];
  },

  deleteProduct: async (shopId, id) => {
    await mockDelay();
    const index = DUMMY_DATA.products.findIndex(
      (p) => p.id === id && p.shopId === shopId
    );
    if (index === -1)
      throw { response: { data: { message: "Product not found" } } };

    DUMMY_DATA.products.splice(index, 1);
    return { success: true };
  },

  searchProducts: async (shopId, query, params = {}) => {
    await mockDelay();
    return DUMMY_DATA.products.filter(
      (p) =>
        p.shopId === shopId &&
        p.name.toLowerCase().includes(query.toLowerCase())
    );
  },

  getLowStockProducts: async (shopId, threshold = 10) => {
    await mockDelay();
    return DUMMY_DATA.products.filter(
      (p) => p.shopId === shopId && p.quantity <= threshold
    );
  },
};

export const inventoryService = {
  getStockHistory: async (shopId, productId, params = {}) => {
    await mockDelay();
    return DUMMY_DATA.stockHistory.filter((h) => h.productId === productId);
  },

  adjustStock: async (shopId, productId, adjustmentData) => {
    await mockDelay();
    const product = DUMMY_DATA.products.find(
      (p) => p.id === productId && p.shopId === shopId
    );
    if (!product)
      throw { response: { data: { message: "Product not found" } } };

    if (adjustmentData.adjustmentType === "in") {
      product.quantity += adjustmentData.quantity;
    } else {
      product.quantity = Math.max(
        0,
        product.quantity - adjustmentData.quantity
      );
    }

    DUMMY_DATA.stockHistory.push({
      id: String(DUMMY_DATA.stockHistory.length + 1),
      productId,
      type: adjustmentData.adjustmentType,
      quantity: adjustmentData.quantity,
      reason: adjustmentData.reason,
      note: adjustmentData.note,
      date: new Date().toISOString(),
    });

    return { success: true, newQuantity: product.quantity };
  },

  getInventorySummary: async (shopId) => {
    await mockDelay();
    const products = DUMMY_DATA.products.filter((p) => p.shopId === shopId);
    return {
      totalProducts: products.length,
      totalValue: products.reduce(
        (sum, p) => sum + p.costPrice * p.quantity,
        0
      ),
      lowStockItems: products.filter((p) => p.quantity <= 10 && p.quantity > 0)
        .length,
      outOfStockItems: products.filter((p) => p.quantity <= 0).length,
    };
  },
};

export const saleService = {
  getAllSales: async (shopId, params = {}) => {
    await mockDelay();
    let sales = DUMMY_DATA.sales.filter((s) => s.shopId === shopId);

    if (params.fromDate) {
      sales = sales.filter(
        (s) => new Date(s.createdAt) >= new Date(params.fromDate)
      );
    }
    if (params.toDate) {
      sales = sales.filter(
        (s) => new Date(s.createdAt) <= new Date(params.toDate)
      );
    }

    return sales;
  },

  getSaleById: async (shopId, id) => {
    await mockDelay();
    const sale = DUMMY_DATA.sales.find(
      (s) => s.id === id && s.shopId === shopId
    );
    if (!sale) throw { response: { data: { message: "Sale not found" } } };
    return sale;
  },

  createSale: async (shopId, saleData) => {
    await mockDelay();

    for (const item of saleData.items) {
      const product = DUMMY_DATA.products.find(
        (p) => p.id === item.productId && p.shopId === shopId
      );
      if (!product)
        throw {
          response: {
            data: { message: `Product ${item.productId} not found` },
          },
        };
      if (product.quantity < item.quantity) {
        throw {
          response: {
            data: { message: `Insufficient stock for ${product.name}` },
          },
        };
      }
    }

    saleData.items.forEach((item) => {
      const product = DUMMY_DATA.products.find(
        (p) => p.id === item.productId && p.shopId === shopId
      );
      if (product) {
        product.quantity -= item.quantity;
      }
    });

    const newSale = {
      id: String(DUMMY_DATA.sales.length + 1),
      shopId,
      invoiceNumber: `INV-2024-${String(DUMMY_DATA.sales.length + 1).padStart(
        3,
        "0"
      )}`,
      sellerName: "Current User",
      subtotal: saleData.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      ),
      discount: saleData.discount || 0,
      ...saleData,
      createdAt: new Date().toISOString(),
    };

    DUMMY_DATA.sales.push(newSale);
    return newSale;
  },

  deleteSale: async (shopId, id) => {
    await mockDelay();
    const index = DUMMY_DATA.sales.findIndex(
      (s) => s.id === id && s.shopId === shopId
    );
    if (index === -1)
      throw { response: { data: { message: "Sale not found" } } };

    DUMMY_DATA.sales.splice(index, 1);
    return { success: true };
  },

  getSaleByInvoiceNumber: async (shopId, invoiceNumber) => {
    await mockDelay();
    const sale = DUMMY_DATA.sales.find(
      (s) => s.invoiceNumber === invoiceNumber && s.shopId === shopId
    );
    if (!sale) throw { response: { data: { message: "Sale not found" } } };
    return sale;
  },

  getDailySales: async (shopId, date) => {
    await mockDelay();
    const targetDate = new Date(date);
    return DUMMY_DATA.sales.filter(
      (s) =>
        s.shopId === shopId &&
        new Date(s.createdAt).toDateString() === targetDate.toDateString()
    );
  },

  getSalesReport: async (shopId, params = {}) => {
    await mockDelay();
    const sales = DUMMY_DATA.sales.filter((s) => s.shopId === shopId);
    return {
      totalSales: sales.length,
      totalRevenue: sales.reduce((sum, s) => sum + s.total, 0),
      averageSale:
        sales.length > 0
          ? sales.reduce((sum, s) => sum + s.total, 0) / sales.length
          : 0,
    };
  },
};

export const paymentService = {
  // Subscription settings (admin only)
  getSubscriptionSettings: async () => {
    await mockDelay();
    return DUMMY_DATA.subscriptionSettings;
  },

  updateSubscriptionSettings: async (settings) => {
    await mockDelay();
    DUMMY_DATA.subscriptionSettings = {
      ...DUMMY_DATA.subscriptionSettings,
      ...settings,
    };
    return DUMMY_DATA.subscriptionSettings;
  },

  // Get payments for owner's shop
  getOwnerPayments: async (shopId) => {
    await mockDelay();
    return DUMMY_DATA.payments.filter((p) => p.shopId === shopId);
  },

  // Get all payments (admin)
  getAllPayments: async (params = {}) => {
    await mockDelay();
    let payments = [...DUMMY_DATA.payments];

    if (params.status) {
      payments = payments.filter((p) => p.status === params.status);
    }
    if (params.shopId) {
      payments = payments.filter((p) => p.shopId === params.shopId);
    }
    if (params.month) {
      payments = payments.filter((p) => p.month === params.month);
    }

    return payments.sort((a, b) => new Date(b.dueDate) - new Date(a.dueDate));
  },

  // Get pending payments count for admin dashboard
  getPendingPaymentsCount: async () => {
    await mockDelay();
    return DUMMY_DATA.payments.filter((p) => p.status === "pending").length;
  },

  // Get owner's payment stats
  getOwnerPaymentStats: async (shopId) => {
    await mockDelay();
    const payments = DUMMY_DATA.payments.filter((p) => p.shopId === shopId);
    const approved = payments.filter((p) => p.status === "approved").length;
    const pending = payments.filter((p) => p.status === "pending").length;
    const rejected = payments.filter((p) => p.status === "rejected").length;
    const totalPaid = payments
      .filter((p) => p.status === "approved")
      .reduce((sum, p) => sum + p.amount, 0);

    return {
      totalPayments: payments.length,
      approved,
      pending,
      rejected,
      totalPaid,
      hasPendingPayment: pending > 0,
      hasRejectedPayment: rejected > 0,
    };
  },

  // Submit payment with receipt
  submitPayment: async (shopId, paymentData) => {
    await mockDelay();
    const owner = mockUsers.find((u) => u.shopId === shopId);
    const shop = DUMMY_DATA.shops.find((s) => s.id === shopId);

    const newPayment = {
      id: String(DUMMY_DATA.payments.length + 1),
      shopId,
      ownerId: owner?.id || "",
      ownerName: owner?.name || "",
      shopName: shop?.name || "",
      status: "pending",
      ...paymentData,
    };

    DUMMY_DATA.payments.push(newPayment);
    return newPayment;
  },

  // Approve payment (admin)
  approvePayment: async (paymentId) => {
    await mockDelay();
    const index = DUMMY_DATA.payments.findIndex((p) => p.id === paymentId);
    if (index === -1)
      throw { response: { data: { message: "Payment not found" } } };

    DUMMY_DATA.payments[index] = {
      ...DUMMY_DATA.payments[index],
      status: "approved",
      approvedBy: "1",
      approvedDate: new Date().toISOString(),
      rejectionReason: "",
    };

    return DUMMY_DATA.payments[index];
  },

  // Reject payment (admin)
  rejectPayment: async (paymentId, reason) => {
    await mockDelay();
    const index = DUMMY_DATA.payments.findIndex((p) => p.id === paymentId);
    if (index === -1)
      throw { response: { data: { message: "Payment not found" } } };

    DUMMY_DATA.payments[index] = {
      ...DUMMY_DATA.payments[index],
      status: "rejected",
      rejectedBy: "1",
      rejectedDate: new Date().toISOString(),
      rejectionReason: reason,
    };

    return DUMMY_DATA.payments[index];
  },

  // Get current month payment for a shop
  getCurrentMonthPayment: async (shopId) => {
    await mockDelay();
    const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
    return (
      DUMMY_DATA.payments.find(
        (p) => p.shopId === shopId && p.month === currentMonth
      ) || null
    );
  },

  // Generate monthly payments for all shops (admin utility)
  generateMonthlyPayments: async () => {
    await mockDelay();
    const currentMonth = new Date().toISOString().slice(0, 7);
    const generated = [];

    DUMMY_DATA.shops.forEach((shop) => {
      const existingPayment = DUMMY_DATA.payments.find(
        (p) => p.shopId === shop.id && p.month === currentMonth
      );

      if (!existingPayment) {
        const newPayment = {
          id: String(DUMMY_DATA.payments.length + 1),
          shopId: shop.id,
          ownerId: shop.ownerId,
          ownerName: shop.ownerName,
          shopName: shop.name,
          month: currentMonth,
          amount: DUMMY_DATA.subscriptionSettings.monthlyAmount,
          status: "pending",
          dueDate: new Date().toISOString(),
          notes: `Payment for ${currentMonth}`,
        };
        DUMMY_DATA.payments.push(newPayment);
        generated.push(newPayment);
      }
    });

    return generated;
  },
};

// Add dummy customers data
if (!DUMMY_DATA.customers) {
  DUMMY_DATA.customers = [
    {
      id: "1",
      shopId: "1",
      name: "Ahmed Hassan",
      phone: "+963912345678",
      email: "ahmed@example.com",
      address: "123 Damascus Street",
      creditLimit: 50000,
      createdAt: new Date("2024-01-01").toISOString(),
    },
    {
      id: "2",
      shopId: "1",
      name: "Fatima Ali",
      phone: "+963987654321",
      email: "fatima@example.com",
      address: "456 Aleppo Avenue",
      creditLimit: 30000,
      createdAt: new Date("2024-01-05").toISOString(),
    },
    {
      id: "3",
      shopId: "2",
      name: "Mohammed Omar",
      phone: "+963911223344",
      email: "mohammed@example.com",
      address: "789 Homs Road",
      creditLimit: 40000,
      createdAt: new Date("2024-01-10").toISOString(),
    },
  ];
}

if (!DUMMY_DATA.creditLedger) {
  DUMMY_DATA.creditLedger = [
    {
      id: "1",
      shopId: "1",
      customerId: "1",
      customerName: "Ahmed Hassan",
      saleId: "1",
      invoiceNumber: "INV-2024-001",
      type: "sale",
      amount: 1270,
      paidAmount: 500,
      remainingAmount: 770,
      status: "partial",
      dueDate: new Date("2024-02-15").toISOString(),
      notes: "First credit sale",
      createdAt: new Date("2024-01-15").toISOString(),
    },
    {
      id: "2",
      shopId: "1",
      customerId: "2",
      customerName: "Fatima Ali",
      saleId: "2",
      invoiceNumber: "INV-2024-002",
      type: "sale",
      amount: 170,
      paidAmount: 0,
      remainingAmount: 170,
      status: "unpaid",
      dueDate: new Date("2024-02-20").toISOString(),
      notes: "",
      createdAt: new Date("2024-01-16").toISOString(),
    },
    {
      id: "3",
      shopId: "1",
      customerId: "1",
      customerName: "Ahmed Hassan",
      type: "payment",
      amount: 300,
      referenceId: "1",
      referenceType: "payment",
      notes: "Partial payment received",
      createdAt: new Date("2024-01-20").toISOString(),
    },
  ];
}

export const customerService = {
  getAllCustomers: async (shopId) => {
    await mockDelay();
    return DUMMY_DATA.customers.filter((c) => c.shopId === shopId);
  },

  getCustomerById: async (shopId, id) => {
    await mockDelay();
    const customer = DUMMY_DATA.customers.find(
      (c) => c.id === id && c.shopId === shopId
    );
    if (!customer)
      throw { response: { data: { message: "Customer not found" } } };
    return customer;
  },

  createCustomer: async (shopId, customerData) => {
    await mockDelay();
    const newCustomer = {
      id: String(DUMMY_DATA.customers.length + 1),
      shopId,
      ...customerData,
      createdAt: new Date().toISOString(),
    };
    DUMMY_DATA.customers.push(newCustomer);
    return newCustomer;
  },

  updateCustomer: async (shopId, id, customerData) => {
    await mockDelay();
    const index = DUMMY_DATA.customers.findIndex(
      (c) => c.id === id && c.shopId === shopId
    );
    if (index === -1)
      throw { response: { data: { message: "Customer not found" } } };

    DUMMY_DATA.customers[index] = {
      ...DUMMY_DATA.customers[index],
      ...customerData,
    };
    return DUMMY_DATA.customers[index];
  },

  deleteCustomer: async (shopId, id) => {
    await mockDelay();
    const index = DUMMY_DATA.customers.findIndex(
      (c) => c.id === id && c.shopId === shopId
    );
    if (index === -1)
      throw { response: { data: { message: "Customer not found" } } };

    DUMMY_DATA.customers.splice(index, 1);
    return { success: true };
  },

  getCustomerLedger: async (shopId, customerId) => {
    await mockDelay();
    return DUMMY_DATA.creditLedger.filter(
      (e) => e.shopId === shopId && e.customerId === customerId
    ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  getCustomerStats: async (shopId, customerId) => {
    await mockDelay();
    const entries = DUMMY_DATA.creditLedger.filter(
      (e) => e.shopId === shopId && e.customerId === customerId
    );

    const totalSales = entries
      .filter((e) => e.type === "sale")
      .reduce((sum, e) => sum + e.amount, 0);
    const totalPaid = entries
      .filter((e) => e.type === "payment")
      .reduce((sum, e) => sum + e.amount, 0);
    const totalRemaining = entries
      .filter((e) => e.type === "sale")
      .reduce((sum, e) => sum + e.remainingAmount, 0);

    const customer = DUMMY_DATA.customers.find(
      (c) => c.id === customerId && c.shopId === shopId
    );

    return {
      totalSales,
      totalPaid,
      totalRemaining,
      creditLimit: customer?.creditLimit || 0,
      availableCredit: (customer?.creditLimit || 0) - totalRemaining,
      entriesCount: entries.length,
    };
  },
};

export const creditLedgerService = {
  getAllLedgerEntries: async (shopId, params = {}) => {
    await mockDelay();
    let entries = DUMMY_DATA.creditLedger.filter((e) => e.shopId === shopId);

    if (params.customerId) {
      entries = entries.filter((e) => e.customerId === params.customerId);
    }
    if (params.status) {
      entries = entries.filter((e) => e.status === params.status);
    }
    if (params.type) {
      entries = entries.filter((e) => e.type === params.type);
    }

    return entries.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  getLedgerByCustomer: async (shopId, customerId) => {
    await mockDelay();
    return DUMMY_DATA.creditLedger.filter(
      (e) => e.shopId === shopId && e.customerId === customerId
    ).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  },

  createCreditSale: async (shopId, entryData) => {
    await mockDelay();
    const customer = DUMMY_DATA.customers.find(
      (c) => c.id === entryData.customerId && c.shopId === shopId
    );

    if (!customer) {
      throw { response: { data: { message: "Customer not found" } } };
    }

    // Check credit limit
    const currentDebt = DUMMY_DATA.creditLedger.filter(
      (e) => e.shopId === shopId && e.customerId === entryData.customerId && e.type === "sale"
    ).reduce((sum, e) => sum + e.remainingAmount, 0);

    if (currentDebt + entryData.amount > customer.creditLimit) {
      throw {
        response: {
          data: {
            message: `Credit limit exceeded. Available: ${customer.creditLimit - currentDebt}`,
          },
        },
      };
    }

    const newEntry = {
      id: String(DUMMY_DATA.creditLedger.length + 1),
      shopId,
      type: "sale",
      status: entryData.paidAmount > 0 ? "partial" : "unpaid",
      ...entryData,
      createdAt: new Date().toISOString(),
    };

    DUMMY_DATA.creditLedger.push(newEntry);

    // Update the related sale with credit info
    if (entryData.saleId) {
      const sale = DUMMY_DATA.sales.find((s) => s.id === entryData.saleId);
      if (sale) {
        sale.paymentStatus = newEntry.status;
        sale.customerId = entryData.customerId;
        sale.customerName = entryData.customerName;
      }
    }

    return newEntry;
  },

  recordPayment: async (shopId, paymentData) => {
    await mockDelay();
    const customer = DUMMY_DATA.customers.find(
      (c) => c.id === paymentData.customerId && c.shopId === shopId
    );

    if (!customer) {
      throw { response: { data: { message: "Customer not found" } } };
    }

    const paymentEntry = {
      id: String(DUMMY_DATA.creditLedger.length + 1),
      shopId,
      customerId: paymentData.customerId,
      customerName: customer.name,
      type: "payment",
      amount: paymentData.amount,
      paymentMethod: paymentData.paymentMethod || "cash",
      notes: paymentData.notes || "",
      createdAt: new Date().toISOString(),
    };

    DUMMY_DATA.creditLedger.push(paymentEntry);

    // Update related sale entries
    const outstandingEntries = DUMMY_DATA.creditLedger.filter(
      (e) =>
        e.shopId === shopId &&
        e.customerId === paymentData.customerId &&
        e.type === "sale" &&
        e.remainingAmount > 0
    ).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    let remainingPayment = paymentData.amount;

    for (const entry of outstandingEntries) {
      if (remainingPayment <= 0) break;

      const paymentAmount = Math.min(remainingPayment, entry.remainingAmount);
      entry.paidAmount += paymentAmount;
      entry.remainingAmount -= paymentAmount;
      remainingPayment -= paymentAmount;

      // Update status
      if (entry.remainingAmount <= 0) {
        entry.status = "paid";
      } else {
        entry.status = "partial";
      }

      // Update related sale
      if (entry.saleId) {
        const sale = DUMMY_DATA.sales.find((s) => s.id === entry.saleId);
        if (sale) {
          sale.paymentStatus = entry.status;
        }
      }
    }

    return paymentEntry;
  },

  getCustomerOutstandingDebts: async (shopId) => {
    await mockDelay();
    const customers = DUMMY_DATA.customers.filter((c) => c.shopId === shopId);

    return customers.map((customer) => {
      const entries = DUMMY_DATA.creditLedger.filter(
        (e) => e.shopId === shopId && e.customerId === customer.id && e.type === "sale"
      );

      const totalDebt = entries.reduce((sum, e) => sum + e.remainingAmount, 0);
      const overdueEntries = entries.filter(
        (e) => new Date(e.dueDate) < new Date() && e.remainingAmount > 0
      ).length;

      return {
        ...customer,
        totalDebt,
        overdueEntries,
        availableCredit: customer.creditLimit - totalDebt,
      };
    }).filter((c) => c.totalDebt > 0);
  },

  getLedgerStats: async (shopId) => {
    await mockDelay();
    const entries = DUMMY_DATA.creditLedger.filter((e) => e.shopId === shopId);

    const sales = entries.filter((e) => e.type === "sale");
    const payments = entries.filter((e) => e.type === "payment");

    const totalSales = sales.reduce((sum, e) => sum + e.amount, 0);
    const totalPaid = payments.reduce((sum, e) => sum + e.amount, 0);
    const totalOutstanding = sales.reduce((sum, e) => sum + e.remainingAmount, 0);
    const overdue = sales
      .filter((e) => new Date(e.dueDate) < new Date() && e.remainingAmount > 0)
      .reduce((sum, e) => sum + e.remainingAmount, 0);

    return {
      totalSales,
      totalPaid,
      totalOutstanding,
      overdue,
      salesCount: sales.length,
      paymentsCount: payments.length,
    };
  },
};

// Analytics Service
export const analyticsService = {
  // Get dashboard stats
  getDashboardStats: async (shopId) => {
    await mockDelay();
    const sales = DUMMY_DATA.sales.filter((s) => s.shopId === shopId);
    const products = DUMMY_DATA.products.filter((p) => p.shopId === shopId);

    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString();

    const todaySales = sales.filter(
      (s) => new Date(s.createdAt).toDateString() === today
    );
    const yesterdaySales = sales.filter(
      (s) => new Date(s.createdAt).toDateString() === yesterday
    );

    const todayRevenue = todaySales.reduce((sum, s) => sum + s.total, 0);
    const yesterdayRevenue = yesterdaySales.reduce((sum, s) => sum + s.total, 0);

    const lowStockProducts = products.filter((p) => p.quantity <= 10 && p.quantity > 0);
    const outOfStockProducts = products.filter((p) => p.quantity <= 0);

    const totalProfit = sales.reduce(
      (sum, s) => sum + s.total - s.items.reduce((itemSum, item) => {
        const product = DUMMY_DATA.products.find(p => p.id === item.productId);
        return itemSum + (product?.costPrice || 0) * item.quantity;
      }, 0),
      0
    );

    return {
      todayRevenue,
      yesterdayRevenue,
      todayOrders: todaySales.length,
      yesterdayOrders: yesterdaySales.length,
      revenueChange: yesterdayRevenue > 0 
        ? ((todayRevenue - yesterdayRevenue) / yesterdayRevenue * 100).toFixed(1)
        : 0,
      ordersChange: yesterdaySales.length > 0
        ? ((todaySales.length - yesterdaySales.length) / yesterdaySales.length * 100).toFixed(1)
        : 0,
      totalProducts: products.length,
      lowStockCount: lowStockProducts.length,
      outOfStockCount: outOfStockProducts.length,
      totalProfit,
      totalRevenue: sales.reduce((sum, s) => sum + s.total, 0),
    };
  },

  // Get low stock products
  getLowStockProducts: async (shopId, limit = 10) => {
    await mockDelay();
    const products = DUMMY_DATA.products.filter(
      (p) => p.shopId === shopId && p.quantity <= 10
    ).sort((a, b) => a.quantity - b.quantity);

    return products.slice(0, limit).map((p) => ({
      ...p,
      stockStatus: p.quantity <= 0 ? 'out' : p.quantity <= 5 ? 'critical' : 'low',
    }));
  },

  // Get top selling products
  getTopSellingProducts: async (shopId, limit = 10, days = 30) => {
    await mockDelay();
    const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const sales = DUMMY_DATA.sales.filter(
      (s) => s.shopId === shopId && new Date(s.createdAt) >= cutoffDate
    );

    const productSales = {};

    sales.forEach((sale) => {
      sale.items.forEach((item) => {
        if (!productSales[item.productId]) {
          productSales[item.productId] = {
            productId: item.productId,
            productName: item.productName,
            quantitySold: 0,
            revenue: 0,
            image: DUMMY_DATA.products.find(p => p.id === item.productId)?.image || '',
          };
        }
        productSales[item.productId].quantitySold += item.quantity;
        productSales[item.productId].revenue += item.price * item.quantity;
      });
    });

    return Object.values(productSales)
      .sort((a, b) => b.quantitySold - a.quantitySold)
      .slice(0, limit);
  },

  // Get sales by category
  getSalesByCategory: async (shopId, days = 30) => {
    await mockDelay();
    const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const sales = DUMMY_DATA.sales.filter(
      (s) => s.shopId === shopId && new Date(s.createdAt) >= cutoffDate
    );

    const categorySales = {};

    sales.forEach((sale) => {
      sale.items.forEach((item) => {
        const product = DUMMY_DATA.products.find((p) => p.id === item.productId);
        const category = product?.category || 'Uncategorized';

        if (!categorySales[category]) {
          categorySales[category] = {
            name: category,
            sales: 0,
            revenue: 0,
            quantity: 0,
          };
        }
        categorySales[category].sales += item.price * item.quantity;
        categorySales[category].quantity += item.quantity;
      });
    });

    const total = Object.values(categorySales).reduce((sum, c) => sum + c.sales, 0);

    return Object.values(categorySales).map((c) => ({
      ...c,
      percentage: total > 0 ? ((c.sales / total) * 100).toFixed(1) : 0,
    }));
  },

  // Get hourly sales (for heatmap)
  getHourlySales: async (shopId, days = 7) => {
    await mockDelay();
    const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const sales = DUMMY_DATA.sales.filter(
      (s) => s.shopId === shopId && new Date(s.createdAt) >= cutoffDate
    );

    const hourlyData = Array(24).fill(null).map((_, hour) => ({
      hour,
      label: `${hour.toString().padStart(2, '0')}:00`,
      sales: 0,
      orders: 0,
      revenue: 0,
    }));

    sales.forEach((sale) => {
      const hour = new Date(sale.createdAt).getHours();
      hourlyData[hour].sales += sale.total;
      hourlyData[hour].orders += 1;
    });

    return hourlyData;
  },

  // Get daily sales for chart
  getDailySales: async (shopId, days = 30) => {
    await mockDelay();
    const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const sales = DUMMY_DATA.sales.filter(
      (s) => s.shopId === shopId && new Date(s.createdAt) >= cutoffDate
    );

    const dailyData = {};

    sales.forEach((sale) => {
      const date = new Date(sale.createdAt).toISOString().split('T')[0];
      if (!dailyData[date]) {
        dailyData[date] = {
          date,
          sales: 0,
          orders: 0,
          profit: 0,
        };
      }
      dailyData[date].sales += sale.total;
      dailyData[date].orders += 1;
      dailyData[date].profit += sale.total - sale.items.reduce((sum, item) => {
        const product = DUMMY_DATA.products.find(p => p.id === item.productId);
        return sum + (product?.costPrice || 0) * item.quantity;
      }, 0);
    });

    return Object.values(dailyData).sort((a, b) => a.date.localeCompare(b.date));
  },

  // Get profit margins
  getProfitMargins: async (shopId, days = 30) => {
    await mockDelay();
    const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const sales = DUMMY_DATA.sales.filter(
      (s) => s.shopId === shopId && new Date(s.createdAt) >= cutoffDate
    );

    const margins = sales.map((sale) => {
      const costTotal = sale.items.reduce((sum, item) => {
        const product = DUMMY_DATA.products.find(p => p.id === item.productId);
        return sum + (product?.costPrice || 0) * item.quantity;
      }, 0);

      const profit = sale.total - costTotal;
      const margin = costTotal > 0 ? (profit / costTotal) * 100 : 0;

      return {
        saleId: sale.id,
        invoiceNumber: sale.invoiceNumber,
        revenue: sale.total,
        cost: costTotal,
        profit,
        margin,
        date: sale.createdAt,
      };
    });

    const avgMargin = margins.length > 0
      ? margins.reduce((sum, m) => sum + m.margin, 0) / margins.length
      : 0;

    const totalRevenue = margins.reduce((sum, m) => sum + m.revenue, 0);
    const totalCost = margins.reduce((sum, m) => sum + m.cost, 0);
    const totalProfit = margins.reduce((sum, m) => sum + m.profit, 0);

    return {
      margins,
      avgMargin: avgMargin.toFixed(1),
      totalRevenue,
      totalCost,
      totalProfit,
    };
  },

  // Get customer purchase history
  getCustomerPurchaseHistory: async (shopId, customerId = null, limit = 10) => {
    await mockDelay();
    let sales = DUMMY_DATA.sales.filter((s) => s.shopId === shopId);

    if (customerId) {
      sales = sales.filter((s) => s.customerId === customerId);
    }

    const customerPurchases = {};

    sales.forEach((sale) => {
      if (sale.customerId && sale.customerName) {
        if (!customerPurchases[sale.customerId]) {
          customerPurchases[sale.customerId] = {
            customerId: sale.customerId,
            customerName: sale.customerName,
            totalOrders: 0,
            totalSpent: 0,
            lastPurchase: sale.createdAt,
            email: DUMMY_DATA.customers.find(c => c.id === sale.customerId)?.email || '',
            phone: DUMMY_DATA.customers.find(c => c.id === sale.customerId)?.phone || '',
          };
        }
        customerPurchases[sale.customerId].totalOrders += 1;
        customerPurchases[sale.customerId].totalSpent += sale.total;
        if (new Date(sale.createdAt) > new Date(customerPurchases[sale.customerId].lastPurchase)) {
          customerPurchases[sale.customerId].lastPurchase = sale.createdAt;
        }
      }
    });

    return Object.values(customerPurchases)
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, limit);
  },

  // Get weekly sales comparison
  getWeeklyComparison: async (shopId) => {
    await mockDelay();
    const now = new Date();
    const currentWeekStart = new Date(now.setDate(now.getDate() - now.getDay()));
    const previousWeekStart = new Date(currentWeekStart);
    previousWeekStart.setDate(previousWeekStart.getDate() - 7);

    const currentWeekSales = DUMMY_DATA.sales.filter(
      (s) => s.shopId === shopId && new Date(s.createdAt) >= currentWeekStart
    );
    const previousWeekSales = DUMMY_DATA.sales.filter(
      (s) =>
        s.shopId === shopId &&
        new Date(s.createdAt) >= previousWeekStart &&
        new Date(s.createdAt) < currentWeekStart
    );

    const currentRevenue = currentWeekSales.reduce((sum, s) => sum + s.total, 0);
    const previousRevenue = previousWeekSales.reduce((sum, s) => sum + s.total, 0);

    return {
      currentWeekRevenue: currentRevenue,
      previousWeekRevenue: previousRevenue,
      change: previousRevenue > 0
        ? ((currentRevenue - previousRevenue) / previousRevenue * 100).toFixed(1)
        : 0,
      currentWeekOrders: currentWeekSales.length,
      previousWeekOrders: previousWeekSales.length,
    };
  },
};
