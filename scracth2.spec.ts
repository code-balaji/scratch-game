import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Scracth2 } from './scracth2';

describe('Scracth2', () => {
  let component: Scracth2;
  let fixture: ComponentFixture<Scracth2>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Scracth2]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Scracth2);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
