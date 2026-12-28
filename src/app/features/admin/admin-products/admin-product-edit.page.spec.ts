import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { AdminProductEditPage } from './admin-product-edit.page';

describe('AdminProductEditPage', () => {
  let component: AdminProductEditPage;
  let fixture: ComponentFixture<AdminProductEditPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminProductEditPage],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminProductEditPage);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
