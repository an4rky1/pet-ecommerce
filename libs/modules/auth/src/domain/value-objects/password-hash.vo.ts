export class PasswordHash {
  constructor(readonly value: string) {
    if (!value || value.length < 10) {
      throw new Error('Password hash must be at least 10 characters');
    }
  }

  equals(other: PasswordHash): boolean {
    return this.value === other.value;
  }
}
