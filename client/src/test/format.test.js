import { describe, it, expect } from 'vitest';
import {
  categoryLabel,
  formatDateLong,
  formatDateShort,
  formatPrice,
  isActiveStatus,
  statusLabel,
  statusTone,
} from '../lib/format.js';

describe('Utilidades de formato', () => {
  it('formatea precios en pesos colombianos', () => {
    const formatted = formatPrice(45000);
    expect(formatted).toContain('45');
    expect(formatted).toMatch(/\$/);
  });

  it('formatea fechas en español', () => {
    expect(formatDateLong('2026-12-15')).toMatch(/diciembre/);
    expect(formatDateShort('2026-12-15')).toMatch(/dic/);
  });

  it('traduce categorías y estados', () => {
    expect(categoryLabel('peluqueria')).toBe('Peluquería y estética');
    expect(statusLabel('pending')).toBe('Pendiente');
    expect(statusTone('confirmed')).toBe('confirmada');
    expect(statusTone('attended')).toBe('atendida');
  });

  it('reconoce estados activos', () => {
    expect(isActiveStatus('pending')).toBe(true);
    expect(isActiveStatus('confirmed')).toBe(true);
    expect(isActiveStatus('cancelled')).toBe(false);
  });
});
