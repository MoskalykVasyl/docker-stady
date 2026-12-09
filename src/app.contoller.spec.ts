import { AppController } from './app.controller';

describe('AppController', () => {
  let controller: AppController;

  beforeEach(() => {
    controller = new AppController();
  });

  it('hello() повертає повідомлення', () => {
    expect(controller.hello()).toHaveProperty('message');
  });

  it('helloName() підставляє ім’я', () => {
    expect(controller.helloName('Vasyl')).toEqual({
      message: 'Привіт, Vasyl!',
    });
  });

  it('health() повертає status: ok', () => {
    expect(controller.health()).toMatchObject({ status: 'ok' });
  });
});