import { logError, logWarning } from '../logError';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('logError', () => {
  it('writes the error to the console with where it happened', () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    const error = new Error('Loading the cars failed');

    logError('cars query', error);

    expect(consoleError).toHaveBeenCalledWith('[cars query]', error);
  });
});

describe('logWarning', () => {
  it('writes a problem the app recovered from to the console with where it happened', () => {
    const consoleWarn = jest.spyOn(console, 'warn').mockImplementation(() => {});

    logWarning('fetchCars', 'Skipped 1 invalid car: #3 unknown bodyType "van"');

    expect(consoleWarn).toHaveBeenCalledWith(
      '[fetchCars] Skipped 1 invalid car: #3 unknown bodyType "van"',
    );
  });
});
