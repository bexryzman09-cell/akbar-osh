import { PLOV_PICS } from "./images.js";

const n = (ru, uz) => ({ ru, uz });

export const MENU_CATS = [
    { id: "plov", ru: "Плов", uz: "Osh", emoji: "🍚" },
    { id: "salad", ru: "Салаты", uz: "Salatlar", emoji: "🥗" },
    { id: "drink", ru: "Напитки", uz: "Ichimliklar", emoji: "🥤" },
    { id: "extra", ru: "Дополнительно", uz: "Qo'shimcha", emoji: "🍉" },
];

// img — путь к фото (например "/img/s1.jpg" из public/img). Нет фото — покажется эмодзи.
export const MENU = [
    // Плов
    { id: "m1", cat: "plov", name: n("Белый плов", "Oppoq Palov"), price: 50000, img: PLOV_PICS[0] },
    { id: "m2", cat: "plov", name: n("Острый плов", "Achchiq Palov"), price: 45000, img: PLOV_PICS[1] },
    { id: "m3", cat: "plov", name: n("Софи ош", "Sofi Osh"), price: 60000, img: PLOV_PICS[2] },
    { id: "m4", cat: "plov", name: n("Ташкентский плов", "Tashkent Palov"), price: 65000, img: PLOV_PICS[3] },
    { id: "m5", cat: "plov", name: n("Чайханский плов", "Choyxona Palov"), price: 55000, img: PLOV_PICS[4] },
    { id: "m6", cat: "plov", name: n("Плов", "Palov"), price: 50000, img: PLOV_PICS[1] },
    { id: "m7", cat: "plov", name: n("Шаппик плов", "Shappik Palov"), price: 55000, img: PLOV_PICS[3] },
    // Салаты
    { id: "s1", cat: "salad", name: n("Ачичук", "Achchiq-chuchuk"), price: 15000 },
    { id: "s2", cat: "salad", name: n("Свежий салат", "Sveji salat"), price: 15000 },
    { id: "s3", cat: "salad", name: n("Чакки салат", "Chakki salat"), price: 25000 },
    { id: "s4", cat: "salad", name: n("Окрошка", "Okroshka salat"), price: 8000 },
    { id: "s5", cat: "salad", name: n("Капустный салат", "Karam"), price: 10000 },
    { id: "s6", cat: "salad", name: n("Овощное ассорти", "Sabzavot assorti"), price: 25000 },
    { id: "s7", cat: "salad", name: n("Солёное ассорти", "Tuzlama assorti"), price: 20000 },
    // Напитки
    { id: "d1", cat: "drink", name: n("Coca-Cola 0.5 л", "Coca-Cola 0.5 l"), price: 10000 },
    { id: "d2", cat: "drink", name: n("Fanta 0.5 л", "Fanta 0.5 l"), price: 10000 },
    { id: "d3", cat: "drink", name: n("Pepsi 0.5 л", "Pepsi 0.5 l"), price: 10000 },
    { id: "d4", cat: "drink", name: n("Sprite 0.5 л", "Sprite 0.5 l"), price: 10000 },
    { id: "d5", cat: "drink", name: n("Айран 0.5 л", "Ayron 0.5 l"), price: 8000 },
    { id: "d6", cat: "drink", name: n("Компот 0.5 л", "Kompot 0.5 l"), price: 8000 },
    { id: "d7", cat: "drink", name: n("Лимонный чай", "Limonli choy"), price: 20000, e: "🍋" },
    { id: "d8", cat: "drink", name: n("Фруктовый чай", "Mevali choy"), price: 25000, e: "🍵" },
    // Дополнительно
    { id: "e1", cat: "extra", name: n("Нон", "Non"), price: 3000, e: "🫓" },
    { id: "e2", cat: "extra", name: n("Лимон", "Limon"), price: 10000, e: "🍋" },
    { id: "e3", cat: "extra", name: n("Арбуз", "Tarvuz"), price: 25000, e: "🍉" },
    { id: "e4", cat: "extra", name: n("Дыня", "Qovun"), price: 25000, e: "🍈" },
    { id: "e5", cat: "extra", name: n("Фруктовое ассорти", "Mevalar assortisi"), price: 120000, e: "🍇" },
];