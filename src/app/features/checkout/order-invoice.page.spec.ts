import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { OrderInvoicePage } from './order-invoice.page';

describe('OrderInvoicePage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderInvoicePage],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(OrderInvoicePage);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
