export class Email {
  readonly value: string;

  constructor(value: string) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      throw new Error(`Invalid email format: ${value}`);
    }
    this.value = value;
  }

  toString(): string {
    return this.value;
  }
}

export class PhoneNumber {
  readonly value: string;

  constructor(value: string) {
    if (!/^\+?[1-9]\d{1,14}$/.test(value)) {
      throw new Error(`Invalid phone number format: ${value}`);
    }
    this.value = value;
  }

  toString(): string {
    return this.value;
  }
}

export class TemplateId {
  readonly value: string;

  constructor(value: string) {
    if (value.length < 2) {
      throw new Error('Template ID must be at least 2 characters');
    }
    this.value = value;
  }

  toString(): string {
    return this.value;
  }
}
