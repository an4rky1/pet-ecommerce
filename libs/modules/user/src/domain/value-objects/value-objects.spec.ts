import { Test, TestingModule } from '@nestjs/testing';
import { UserId } from '../value-objects/user-id.vo';
import { Email } from '../value-objects/email.vo';

describe('User Value Objects Integration', () => {
  describe('UserId', () => {
    it('should generate UUID by default', () => {
      const id = new UserId();
      expect(id.value).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
    });

    it('should accept provided value', () => {
      const id = new UserId('custom-uuid');
      expect(id.value).toBe('custom-uuid');
    });

    it('should compare equality', () => {
      const id1 = new UserId('same');
      const id2 = new UserId('same');
      expect(id1.equals(id2)).toBe(true);
    });
  });

  describe('Email', () => {
    it('should accept valid email', () => {
      const email = new Email('user@example.com');
      expect(email.value).toBe('user@example.com');
    });

    it('should reject invalid email', () => {
      expect(() => new Email('invalid')).toThrow();
    });

    it('should compare case-insensitive', () => {
      const e1 = new Email('Test@Example.COM');
      const e2 = new Email('test@example.com');
      expect(e1.equals(e2)).toBe(true);
    });
  });
});
