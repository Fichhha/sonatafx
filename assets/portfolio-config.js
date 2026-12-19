// Настройки портфолио. Стоимость, сроки, контакты и отзывы редактируются здесь.
window.SONATAFX = {
  services: {
    editing: { price: 'от 2 000 ₽', term: 'от 1 дня' },
    ai:      { price: 'от 3 000 ₽', term: 'от 2 дней' },
    web:     { price: 'цена по запросу', term: 'по договорённости' }
  },
  telegram: '@waqsn',
  kwork: 'https://kwork.ru/user/sonatafx',
  youtube: 'https://youtube.com/@sonata_fx',
  replyTime: 'дня', // Например, срок в родительном падеже. Пусто — строка скрыта.
  avatar: 'assets/avatar.webp', // Необязательно: при отсутствии файла остаётся фирменный знак.
  // Только дословные отзывы, переданные владельцем: { name, date, order, text, rating }.
  // Дата необязательна. Первые четыре показываются сразу; остальные — по кнопке.
  reviews: []
};
