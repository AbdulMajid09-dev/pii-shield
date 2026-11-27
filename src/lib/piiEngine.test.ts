import { describe, expect, it } from 'vitest';
import {
  analyzeAndRedact,
  DEFAULT_CATEGORY_TOGGLES,
  passesLuhn,
  passesVerhoeff,
  SAMPLE_NOISY_DATA,
} from './piiEngine';

describe('piiEngine', () => {
  it('validates Luhn and Verhoeff checksums accurately', () => {
    expect(passesLuhn('4532015112830366')).toBe(true);
    expect(passesLuhn('5425233430109903')).toBe(true);
    expect(passesLuhn('378282246310005')).toBe(true);
    expect(passesLuhn('4532015112830367')).toBe(false);
    expect(passesLuhn('0000000000000000')).toBe(false);

    // Check Verhoeff against known valid/invalid numbers
    expect(passesVerhoeff('234123412346')).toBe(true);
    expect(passesVerhoeff('234123412345')).toBe(false);
  });

  it('detects all 6 PII categories in SAMPLE_NOISY_DATA without overlaps', () => {
    const res = analyzeAndRedact(SAMPLE_NOISY_DATA, 'full', DEFAULT_CATEGORY_TOGGLES);
    expect(res.audit.countsByCategory.email).toBeGreaterThanOrEqual(5);
    expect(res.audit.countsByCategory.phone).toBeGreaterThanOrEqual(5);
    expect(res.audit.countsByCategory.ip).toBeGreaterThanOrEqual(5);
    expect(res.audit.countsByCategory.pan).toBeGreaterThanOrEqual(4);
    expect(res.audit.countsByCategory.aadhaar).toBeGreaterThanOrEqual(3);
    expect(res.audit.countsByCategory.creditCard).toBeGreaterThanOrEqual(4);

    // Ensure raw sensitive strings are gone in full mode
    expect(res.sanitizedText).not.toContain('aarav.mehta@finvault.in');
    expect(res.sanitizedText).not.toContain('ABCDE1234F');
    expect(res.sanitizedText).not.toContain('4532-0151-1283-0366');
    expect(res.sanitizedText).not.toContain('4512 8934 7621');
    expect(res.sanitizedText).not.toContain('192.168.14.88');
  });

  it('produces readable partial masks preserving structure', () => {
    const input =
      'Email: aarav.mehta@finvault.in | PAN: ABCDE1234F | Aadhaar: 4512 8934 7621 | Card: 4532-0151-1283-0366 | IP: 192.168.14.88 | Phone: +91 98765 43210';
    const res = analyzeAndRedact(input, 'partial', DEFAULT_CATEGORY_TOGGLES);

    expect(res.sanitizedText).toContain('aa***@f***.in');
    expect(res.sanitizedText).toContain('AB••••••4F');
    expect(res.sanitizedText).toContain('•••• •••• 7621');
    expect(res.sanitizedText).toContain('••••-••••-••••-0366');
    expect(res.sanitizedText).toContain('192.168.•••.•••');
    expect(res.sanitizedText).toContain('+•• ••••• •3210');
  });

  it('produces consistent pseudonymization across repeated occurrences and formats', () => {
    const input = [
      'User1: aarav@example.com, +91 98765 43210, ABCDE1234F',
      'User2: priya@example.com, +1 415 555 0198, BGLPS4821K',
      'Repeat1: AARAV@EXAMPLE.COM, 9876543210, ABCDE1234F',
    ].join('\n');

    const res = analyzeAndRedact(input, 'pseudonym', DEFAULT_CATEGORY_TOGGLES);
    const lines = res.sanitizedText.split('\n');

    expect(lines[0]).toBe('User1: [EMAIL_01], [PHONE_01], [PAN_01]');
    expect(lines[1]).toBe('User2: [EMAIL_02], [PHONE_02], [PAN_02]');
    expect(lines[2]).toBe('Repeat1: [EMAIL_01], [PHONE_01], [PAN_01]');
    expect(res.audit.totalMatches).toBe(9);
    expect(res.audit.uniqueEntities).toBe(6);
  });

  it('respects individual category toggles', () => {
    const input = 'Email: test@acme.com IP: 10.0.0.1 PAN: ABCDE1234F';
    const res = analyzeAndRedact(input, 'full', {
      ...DEFAULT_CATEGORY_TOGGLES,
      email: true,
      ip: false,
      pan: false,
      phone: false,
      aadhaar: false,
      creditCard: false,
    });

    expect(res.sanitizedText).toBe('Email: [REDACTED:EMAIL] IP: 10.0.0.1 PAN: ABCDE1234F');
    expect(res.audit.totalMatches).toBe(1);
  });

  it('does not misclassify 12-digit Indian 91+mobile numbers as Aadhaar when Verhoeff fails', () => {
    const input = 'Phone: 919876543210';
    const res = analyzeAndRedact(input, 'full', DEFAULT_CATEGORY_TOGGLES);
    expect(res.matches).toHaveLength(1);
    expect(res.matches[0].category).toBe('phone');
  });

  it('produces 0 PII detections for non-Luhn 16-digit hyphenated numbers across all categories', () => {
    const inputs = [
      '1234-5678-1234-5678',
      'Ref: 2345-6789-1234-5679',
      'Token: 9876-5432-1098-7654',
    ];
    for (const input of inputs) {
      const res = analyzeAndRedact(input, 'full', DEFAULT_CATEGORY_TOGGLES);
      expect(res.matches).toHaveLength(0);
      expect(res.audit.totalMatches).toBe(0);
      expect(res.sanitizedText).toBe(input);
    }
  });
});
