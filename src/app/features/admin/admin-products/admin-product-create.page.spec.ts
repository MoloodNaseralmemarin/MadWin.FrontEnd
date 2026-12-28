import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminProductCreatePage } from './admin-product-create.page';

describe('AdminProductCreatePage', () => {
  let component: AdminProductCreatePage;
  let fixture: ComponentFixture<AdminProductCreatePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminProductCreatePage],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminProductCreatePage);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
