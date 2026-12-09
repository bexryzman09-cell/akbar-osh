// ключ — точный русский текст, который присылает сервер или api.js
const UZ = {
    "Не удалось отправить письмо. Проверьте email": "Xat yuborilmadi. Email manzilini tekshiring.",
    "Не удалось связаться с сервером. Проверьте интернет и попробуйте ещё раз.": "Server bilan aloqa yo'q. Internetni tekshirib, qayta urinib ko'ring.",
    "Нет связи с сервером. Запущен ли server?": "Server bilan aloqa yo'q. Keyinroq urinib ko'ring.",
};

export const trErr = (msg, lang) => (lang === "uz" ? UZ[msg] || msg : msg);