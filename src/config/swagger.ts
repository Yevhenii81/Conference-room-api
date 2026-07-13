import swaggerJsdoc from 'swagger-jsdoc';

/**
 * Конфігурація OpenAPI 3.0.
 * Опис ендпоінтів генерується з JSDoc-коментарів (@openapi) у файлах routes/*.
 */
export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Conference Room Booking API',
      version: '1.0.0',
      description:
        'API для управління конференц-залами, пошуку доступних залів, бронювання та ' +
        'розрахунку вартості оренди залежно від часу доби та обраних послуг.',
    },
    servers: [{ url: '/', description: 'Поточний сервер' }],
    tags: [
      { name: 'Rooms', description: 'Управління конференц-залами' },
      { name: 'Bookings', description: 'Бронювання залів' },
      { name: 'Reports', description: 'Звіти та аналітика для бізнесу' },
    ],
    components: {
      schemas: {
        Service: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string', example: 'Проєктор' },
            price: { type: 'number', example: 500 },
          },
        },
        CreateRoomInput: {
          type: 'object',
          required: ['name', 'capacity', 'basePricePerHour'],
          properties: {
            name: { type: 'string', example: 'Зал А' },
            capacity: { type: 'integer', example: 50 },
            basePricePerHour: { type: 'number', example: 2000 },
            services: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string', example: 'Проєктор' },
                  price: { type: 'number', example: 500 },
                },
              },
            },
          },
        },
        UpdateRoomInput: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            capacity: { type: 'integer' },
            basePricePerHour: { type: 'number', example: 2500 },
            addServices: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string', example: 'Звук' },
                  price: { type: 'number', example: 700 },
                },
              },
            },
            removeServiceIds: {
              type: 'array',
              items: { type: 'string', format: 'uuid' },
            },
          },
        },
        CreateBookingInput: {
          type: 'object',
          required: ['roomId', 'date', 'startTime', 'durationHours'],
          properties: {
            roomId: { type: 'string', format: 'uuid' },
            date: { type: 'string', example: '2024-09-01' },
            startTime: { type: 'string', example: '10:00' },
            durationHours: { type: 'number', example: 4 },
            selectedServiceIds: {
              type: 'array',
              items: { type: 'string', format: 'uuid' },
            },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.ts', './dist/routes/*.js'],
});
